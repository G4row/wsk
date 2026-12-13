#!/usr/bin/env node
/* Makes the Graphite and Paper copies of the linked style sheets (core/design.js, CALM list):
     core/theme.css  ->  core/theme.graphite.css, core/theme.paper.css   (and the same for the others)
   Every Matrix colour in a declaration is swapped with the same table the pages use (WSKDesign.mapColor),
   and terminal font names with WSKDesign.mapFont. @font-face and @import are left as they are.
   Run from the repository root after changing core/design.js or one of the listed sheets:
     node tools/build_design_css.js            (writes the copies)
     node tools/build_design_css.js --check    (only says whether they are up to date; exit 1 if not) */
'use strict';
const fs = require('fs');
const path = require('path');
const vm = require('vm');

const ROOT = path.resolve(__dirname, '..');
const CHECK = process.argv.includes('--check');

/* load core/design.js with a tiny page stand-in, to use its own colour table */
function loadDesign() {
  const noop = () => {};
  const el = () => ({ setAttribute: noop, getAttribute: () => null, hasAttribute: () => false, appendChild: noop, style: {}, dataset: {}, content: '' });
  const root = el();
  const document = {
    documentElement: root, currentScript: null, readyState: 'complete', head: el(),
    addEventListener: noop, querySelector: () => null, querySelectorAll: () => [], getElementById: () => null, createElement: el, write: noop
  };
  const window = { addEventListener: noop, localStorage: { getItem: () => null, setItem: noop } };
  const ctx = { window, document, localStorage: window.localStorage, console, setTimeout, clearTimeout };
  vm.createContext(ctx);
  vm.runInContext(fs.readFileSync(path.join(ROOT, 'core/design.js'), 'utf8'), ctx, { filename: 'core/design.js' });
  const D = ctx.window.WSKDesign;
  if (!D || !D.mapColor || !D.mapFont || !D.calmCss) throw new Error('core/design.js did not give mapColor, mapFont and calmCss');
  return D;
}

/* Walks the CSS text; only declaration values change. Comments and strings are kept as they are. */
function convert(css, theme, D) {
  let out = '', i = 0;
  const n = css.length;
  const stack = [];                       // for each open "{": 'decl' | 'group' | 'keep'
  let prelude = '';                       // text since the last ; { or } at this level (selector or at-rule)
  function copyComment() { const e = css.indexOf('*/', i + 2); const end = e < 0 ? n : e + 2; out += css.slice(i, end); i = end; }
  function readValue() {                  // a declaration value up to ; or } (strings and brackets respected)
    let v = '', depth = 0;
    while (i < n) {
      const c = css[i];
      if (c === '/' && css[i + 1] === '*') { const e = css.indexOf('*/', i + 2); const end = e < 0 ? n : e + 2; v += css.slice(i, end); i = end; continue; }
      if (c === '"' || c === "'") { let j = i + 1; while (j < n && css[j] !== c) { if (css[j] === '\\') j++; j++; } v += css.slice(i, j + 1); i = j + 1; continue; }
      if (c === '(') depth++;
      if (c === ')') depth--;
      if (depth <= 0 && (c === ';' || c === '}')) break;
      v += c; i++;
    }
    return v;
  }
  function mapValue(prop, v) {
    let to = D.mapColor(v, theme);
    if (prop === 'font-family' && /VT323|WSKT VT|JetBrains|WSKT Mono|monospace/i.test(to) && !/var\(/.test(to)) {
      const imp = /\s*!important\s*$/i.exec(to);
      const fam = imp ? to.slice(0, imp.index) : to;
      const lead = /^\s*/.exec(fam)[0];
      to = lead + D.mapFont(fam.trim()) + (imp ? imp[0] : '');
    }
    return to;
  }
  while (i < n) {
    const c = css[i];
    const top = stack[stack.length - 1];
    if (c === '/' && css[i + 1] === '*') { copyComment(); continue; }
    if (top === 'decl') {
      /* inside a declaration block: "prop: value;" pairs */
      const m = /^(\s*)(--[\w-]+|-?[a-zA-Z][\w-]*)(\s*):/.exec(css.slice(i, i + 200));
      if (m) {
        out += m[0]; i += m[0].length;
        const v = readValue();
        out += mapValue(m[2].toLowerCase(), v);
        continue;
      }
      if (c === '}') { stack.pop(); out += c; i++; prelude = ''; continue; }
      if (c === '{') { stack.push('decl'); out += c; i++; continue; }   // nested rule (rare): treat the same
      out += c; i++; continue;
    }
    if (top === 'keep') {                 // @font-face and the like: copied as they are
      if (c === '"' || c === "'") { let j = i + 1; while (j < n && css[j] !== c) { if (css[j] === '\\') j++; j++; } out += css.slice(i, j + 1); i = j + 1; continue; }
      if (c === '{') stack.push('keep');
      if (c === '}') stack.pop();
      out += c; i++; continue;
    }
    /* top level or inside @media / @supports: selectors and at-rules */
    if (c === '"' || c === "'") { let j = i + 1; while (j < n && css[j] !== c) { if (css[j] === '\\') j++; j++; } out += css.slice(i, j + 1); prelude += css.slice(i, j + 1); i = j + 1; continue; }
    if (c === '{') {
      const p = prelude.trim().toLowerCase();
      if (/^@(media|supports|container|layer|document)\b/.test(p)) stack.push('group');
      else if (/^@(font-face|keyframes|-webkit-keyframes|page|property|counter-style)\b/.test(p)) stack.push(/keyframes/.test(p) ? 'group' : 'keep');
      else stack.push('decl');
      out += c; i++; prelude = ''; continue;
    }
    if (c === '}') { stack.pop(); out += c; i++; prelude = ''; continue; }
    if (c === ';') { out += c; i++; prelude = ''; continue; }   // end of @import / @charset: kept
    out += c; prelude += c; i++;
  }
  return out;
}

function main() {
  const D = loadDesign();
  let stale = 0, written = 0;
  for (const rel of D.calmCss) {
    const src = path.join(ROOT, rel);
    const css = fs.readFileSync(src, 'utf8');
    for (const theme of ['graphite', 'paper']) {
      const dst = src.replace(/\.css$/, '.' + theme + '.css');
      const head = '/* ' + theme[0].toUpperCase() + theme.slice(1) + ' copy of ' + path.basename(rel) +
        ', made by tools/build_design_css.js from it and core/design.js. Do not edit: change the original and run the tool again. */\n';
      const body = head + convert(css, theme, D);
      const old = fs.existsSync(dst) ? fs.readFileSync(dst, 'utf8') : null;
      if (old === body) continue;
      if (CHECK) { stale++; console.log('out of date: ' + path.relative(ROOT, dst)); continue; }
      fs.writeFileSync(dst, body);
      written++;
      console.log('wrote ' + path.relative(ROOT, dst));
    }
  }
  if (CHECK) { console.log(stale ? stale + ' copies out of date' : 'all copies up to date'); process.exit(stale ? 1 : 0); }
  console.log(written ? written + ' copies written' : 'all copies were already up to date');
}
main();
