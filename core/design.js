/* =====================================================================
   WSK Toolbox — design (theme): Matrix (default), Graphite (calm grey) or Paper (off-white, dark text).
   Load it FIRST in <head>: it puts data-theme on <html> before the page is drawn.
     WSKDesign.get()            'matrix' | 'graphite' | 'paper'
     WSKDesign.set(t)           switch, remember on this device, fire 'wsk:themechange' on document
     WSKDesign.col(hex)         a colour drawn by a script (charts, maps): its Graphite / Paper twin when that design is on
     WSKDesign.picker({lang})   the design button + list for a sign-in screen (own CSS, wskd-)
     WSKDesign.icon(t) · .text(k, lang) · .list
   Pages style them with html[data-theme="graphite"] / [data-theme="paper"] … rules.
   A page written for Matrix only loads it with data-auto: then, in Graphite / Paper, core/design.css is added and
   every Matrix colour and font in its styles, inline styles, SVG and canvas drawing is swapped for the design's own
   (data-auto = the page reloads on a change of design · data-auto="live" = it changes in place).
   ===================================================================== */
(function () {
  'use strict';
  var LIST = ['matrix', 'graphite', 'paper'];
  var KEY = 'wskt_theme';
  var BG = { matrix: '#020602', graphite: '#1b1e23', paper: '#eeebe5' };
  var root = document.documentElement;
  var ME = document.currentScript;
  var AUTO = ME && ME.hasAttribute('data-auto') ? (ME.getAttribute('data-auto') === 'live' ? 'live' : 'reload') : '';
  var CSS_URL = ME && ME.src ? ME.src.replace(/design\.js(\?.*)?$/, 'design.css') : '';
  /* Linked style sheets with ready-made Graphite / Paper copies (name.graphite.css, name.paper.css, made by
     tools/build_design_css.js). A page opened as a file (file://) cannot read its linked sheets, so their colours
     could not be swapped in place: the copy is loaded instead. Rebuild the copies after changing one of these. */
  var CALM = ['core/theme.css', 'wsk/style.css', 'rep2/css/style.css', 'whf/css/style.css'];
  var APP_URL = CSS_URL ? CSS_URL.replace(/core\/design\.css$/, '') : '';
  var CALM_RX = /\.(graphite|paper)\.css(\?|#|$)/;
  function read() {
    var v = null;
    try { v = localStorage.getItem(KEY); } catch (e) { /* blocked */ }
    return LIST.indexOf(v) > -1 ? v : 'matrix';
  }
  var cur = read();
  root.setAttribute('data-theme', cur);
  function meta() {
    var m = document.querySelector('meta[name="theme-color"]');
    if (m) m.setAttribute('content', BG[cur]);
  }
  meta();
  document.addEventListener('DOMContentLoaded', meta);

  function set(t, keep) {
    if (LIST.indexOf(t) < 0 || t === cur) return;
    cur = t;
    root.setAttribute('data-theme', t);
    if (!keep) { try { localStorage.setItem(KEY, t); } catch (e) { /* blocked */ } }
    meta();
    sync();
    document.dispatchEvent(new CustomEvent('wsk:themechange', { detail: { theme: t } }));
  }
  window.addEventListener('storage', function (e) { if (e.key === KEY) set(read(), true); });   // changed in another tab

  /* Matrix colour (as written in the scripts) -> Graphite / Paper colour */
  var MAPS = {};
  MAPS.graphite = {
    '#ff5a4f': '#e07d72', '#ffb3ab': '#f0b0a8', '#2f8a4a': '#5f9e7c', '#1a5c2c': '#35473d', '#0b3a19': '#2b3037', '#4da3ff': '#6fa8dc', '#031407': '#22262c', '#5fbf7a': '#8fbfa3', '#5fd0ff': '#7fb8d8', '#082a13': '#262b31', '#c6f36d': '#b5cf7f', '#6fcf8a': '#8e96a1', '#2a5a37': '#3c4a43', '#8cc4ff': '#8ab4d8', '#020a04': '#22262c', '#04200d': '#262b31', '#b9a6ff': '#a99ad6', '#013d10': '#2b3037', '#020a03': '#22262c', '#3fa35f': '#6fae8a', '#7fd99a': '#9fcfb4', '#2f9e52': '#6fae8a', '#ffd9d5': '#f0c4be', '#7cc8ff': '#8ab4d8', '#14201a': '#22262c', '#ff3c32': '#e07d72',
    '#00ff41': '#7cc49d', '#b6ffc8': '#d6dae0', '#e6ffec': '#f2f4f6', '#ffd166': '#d8b45f', '#7d8f82': '#8e96a1', '#c8ffd4': '#e2e6ea', '#bfffd2': '#aab2bc',
    '#8fe8a8': '#bcc2ca', '#7fdc97': '#9fcfb4', '#7dffb0': '#9fd8b8', '#a6f0bb': '#bcc2ca', '#5fd47f': '#8e96a1',
    '#3f8f57': '#5d6672', '#1f7a3a': '#41584b', '#24553a': '#3c4a43', '#1d4a2a': '#3a4049', '#1c3a24': '#2e333a',
    '#0f4d22': '#2e333a', '#0e5a2a': '#35473d', '#0e3a1b': '#30363d', '#0b1f10': '#2a2f36', '#062b11': '#262b31',
    '#041508': '#282d34', '#030c05': '#22262c', '#020602': '#1b1e23', '#010702': '#1f2328', '#010401': '#1d2126',
    '#0c2440': '#24303c',
    '#ffd23f': '#d8b45f', '#ffe9a3': '#e6d39f', '#fff3c4': '#eee2c2', '#c9b25a': '#ad9a62', '#3a3410': '#3a3628', '#8a7a2a': '#8c7d4f',
    '#ff6b5e': '#e07d72', '#ff6a3d': '#d9776a', '#ff4d6d': '#d9707f',
    '#9ad7ff': '#8ab4d8', '#4fc3ff': '#6fa8dc', '#7df9ff': '#7fc8cf', '#9aa8ff': '#959fd6',
    '#ff9f43': '#d9935a', '#c792ff': '#a98fd0', '#b18cff': '#a08dd0', '#ff6b9d': '#d48aa6', '#ff5fd2': '#cc8ac0', '#f2f2a0': '#e2dfa0',
    'rgba(0,255,65,.08)': 'rgba(124,196,157,.10)', 'rgba(0,255,65,.16)': 'rgba(124,196,157,.18)',
    'rgba(255,210,63,.8)': 'rgba(216,180,95,.55)'
  };
  MAPS.paper = {
    '#ff5a4f': '#b23b2b', '#ffb3ab': '#8e2f22', '#2f8a4a': '#3f8f66', '#1a5c2c': '#cfe0d5', '#0b3a19': '#dcd6cb', '#4da3ff': '#2f73b5', '#031407': '#f8f6f2', '#5fbf7a': '#3f8f66', '#5fd0ff': '#2a6f99', '#082a13': '#ebe7df', '#c6f36d': '#5d7a1e', '#6fcf8a': '#68655e', '#2a5a37': '#c7d3cb', '#8cc4ff': '#2b679c', '#020a04': '#f8f6f2', '#04200d': '#ebe7df', '#b9a6ff': '#6a55b0', '#013d10': '#dcd6cb', '#020a03': '#f8f6f2', '#3fa35f': '#2f7d55', '#7fd99a': '#3f8f66', '#2f9e52': '#2f7d55', '#ffd9d5': '#8e2f22', '#7cc8ff': '#2b679c', '#14201a': '#f1eee8', '#ff3c32': '#b23b2b',
    '#00ff41': '#26704b', '#b6ffc8': '#1e1d1b', '#e6ffec': '#111110', '#ffd166': '#8f6300', '#7d8f82': '#7a776f', '#c8ffd4': '#2b2a27', '#bfffd2': '#3e3c38',
    '#8fe8a8': '#5f5c55', '#7fdc97': '#5f9a7a', '#7dffb0': '#3f9a6a', '#a6f0bb': '#3e3c38', '#5fd47f': '#68655e',
    '#3f8f57': '#a19c92', '#1f7a3a': '#9fbfac', '#24553a': '#c7d3cb', '#1d4a2a': '#d6d1c7', '#1c3a24': '#e2ded6',
    '#0f4d22': '#e2ded6', '#0e5a2a': '#cfe0d5', '#0e3a1b': '#dcd6cb', '#0b1f10': '#e2ded6', '#062b11': '#ebe7df',
    '#041508': '#f1eee8', '#030c05': '#f8f6f2', '#020602': '#f8f6f2', '#010702': '#f8f6f2', '#010401': '#fbfaf6',
    '#0c2440': '#d5dde6',
    '#ffd23f': '#8f6300', '#ffe9a3': '#7a5a10', '#fff3c4': '#5a4300', '#c9b25a': '#8a7440', '#3a3410': '#e6dcc4', '#8a7a2a': '#b8a77a',
    '#ff6b5e': '#b23b2b', '#ff6a3d': '#b8452e', '#ff4d6d': '#b3364f',
    '#9ad7ff': '#2b679c', '#4fc3ff': '#2f73b5', '#7df9ff': '#1f8a94', '#9aa8ff': '#4b5fb8',
    '#ff9f43': '#c0622a', '#c792ff': '#7a4fb8', '#b18cff': '#7350b0', '#ff6b9d': '#b5456e', '#ff5fd2': '#a8429a', '#f2f2a0': '#8a8420',
    'rgba(0,255,65,.08)': 'rgba(38,112,75,.10)', 'rgba(0,255,65,.16)': 'rgba(38,112,75,.16)',
    'rgba(255,210,63,.8)': 'rgba(143,99,0,.3)'
  };
  function col(h) { var m = MAPS[cur]; return m && h ? (m[String(h).toLowerCase()] || h) : h; }

  /* any colour text (CSS value, inline style, SVG attribute, canvas style): Matrix colours -> this design's */
  var RX = /#([0-9a-f]{6}|[0-9a-f]{3})(?![0-9a-z])|rgba?\(\s*(\d{1,3})\s*,\s*(\d{1,3})\s*,\s*(\d{1,3})\s*(?:,\s*([\d.]+%?)\s*)?\)/gi;
  function hx(n) { return ('0' + (+n).toString(16)).slice(-2); }
  function rgbOf(h) { h = h.replace('#', ''); return [0, 2, 4].map(function (i) { return parseInt(h.substr(i, 2), 16); }).join(','); }
  function mapStr(v, t) {
    var m = MAPS[t || cur];
    if (!m || typeof v !== 'string' || (v.indexOf('#') < 0 && v.indexOf('rgb') < 0)) return v;
    return v.replace(RX, function (all, h, r, g, b, a) {
      if (h) {
        h = h.toLowerCase();
        if (h.length === 3) h = h[0] + h[0] + h[1] + h[1] + h[2] + h[2];
        return m['#' + h] || all;
      }
      var to = m['#' + hx(r) + hx(g) + hx(b)];
      if (!to || to.charAt(0) !== '#') return all;
      return a == null ? to : 'rgba(' + rgbOf(to) + ',' + a + ')';
    });
  }
  var SANS_F = 'Inter, system-ui, -apple-system, "Segoe UI", Roboto, "DejaVu Sans", sans-serif';
  function mapFont(v) {                                  // terminal fonts -> the calm sans (titles a bit smaller, like VT323)
    if (!/VT323|WSKT VT|JetBrains|WSKT Mono|monospace/i.test(v)) return v;
    return /VT323|WSKT VT/i.test(v) ? '"WSK Calm Display", ' + SANS_F : SANS_F;
  }

  /* ---------- the automatic look (data-auto pages) ---------- */
  var ORIG = typeof WeakMap === 'function' ? new WeakMap() : null;      // rule.style / element -> its Matrix values
  var seen = [];
  function remember(o, k, v, pr) { var r = ORIG.get(o); if (!r) { r = {}; ORIG.set(o, r); } if (!(k in r)) r[k] = [v, pr || '']; return r[k]; }
  function styleDecl(st) {                               // one CSSStyleDeclaration of a rule
    var r = ORIG.get(st), keys = [], i;
    for (i = 0; i < st.length; i++) keys.push(st[i]);
    if (r) Object.keys(r).forEach(function (k) { if (keys.indexOf(k) < 0) keys.push(k); });
    keys.forEach(function (k) {
      var o = r && r[k], v = o ? o[0] : st.getPropertyValue(k), pr = o ? o[1] : st.getPropertyPriority(k);
      if (!v) return;
      var to = cur === 'matrix' ? v : (k === 'font-family' ? mapFont(v) : mapStr(v));
      if (!o && to === v) return;
      remember(st, k, v, pr);
      if (st.getPropertyValue(k) !== to) st.setProperty(k, to, pr);
    });
  }
  function rules(list) {
    for (var i = 0; i < list.length; i++) {
      var r = list[i];
      if (r.style) styleDecl(r.style);
      if (r.cssRules) rules(r.cssRules);
    }
  }
  function sheets() {
    for (var i = 0; i < document.styleSheets.length; i++) {
      var sh = document.styleSheets[i], list = null;
      if (sh.href && (sh.href === CSS_URL || CALM_RX.test(sh.href))) continue;   // design.css, and the ready-made copies
      try { list = sh.cssRules; } catch (e) { list = null; }        // another site's sheet: not readable, left alone
      if (list) rules(list);
    }
  }
  var ATTRS = ['style', 'fill', 'stroke', 'stop-color', 'color'];
  function el1(e) {
    if (!e.getAttribute) return;
    for (var i = 0; i < ATTRS.length; i++) {
      var k = ATTRS[i], o = ORIG.get(e), base = o && o[k] ? o[k][0] : e.getAttribute(k);
      if (base == null || (base.indexOf('#') < 0 && base.indexOf('rgb') < 0 && !(k === 'style' && /VT323|JetBrains|WSKT|monospace/i.test(base)))) continue;
      var to = cur === 'matrix' ? base : mapStr(k === 'style' ? base.replace(/font-family\s*:\s*([^;]+)/gi, function (a, f) { return 'font-family: ' + mapFont(f); }) : base);
      if (to === base && !(o && o[k])) continue;
      remember(e, k, base);
      if (e.getAttribute(k) !== to) e.setAttribute(k, to);
    }
  }
  function tree(n) {
    if (!n || n.nodeType !== 1) return;
    el1(n);
    var all = n.querySelectorAll('[style],[fill],[stroke],[stop-color],[color]');
    for (var i = 0; i < all.length; i++) el1(all[i]);
  }
  var mo = null, busy = false;
  function observe() {
    if (mo || typeof MutationObserver !== 'function') return;
    mo = new MutationObserver(function (list) {
      if (busy) return;
      busy = true;
      try {
        list.forEach(function (m) {
          if (m.type === 'attributes') {
            var o = ORIG.get(m.target);
            if (o && o[m.attributeName] && m.target.getAttribute(m.attributeName) !== mapStr(o[m.attributeName][0])) delete o[m.attributeName];   // the page changed it: new base
            el1(m.target);
          } else {
            for (var i = 0; i < m.addedNodes.length; i++) {
              var a = m.addedNodes[i];
              if (a.nodeName === 'LINK') swapLink(a);
              if (a.nodeName === 'STYLE' || a.nodeName === 'LINK') { if (a.sheet) sheetLater(); else a.addEventListener('load', sheetLater); }
              else tree(a);
            }
          }
        });
      } finally { busy = false; }
    });
    mo.observe(root, { subtree: true, childList: true, attributes: true, attributeFilter: ATTRS });
  }
  var sl = 0;
  function sheetLater() { clearTimeout(sl); sl = setTimeout(sheets, 0); }
  function canvas() {                                    // canvas drawing uses the design's colours too
    var P = window.CanvasRenderingContext2D && CanvasRenderingContext2D.prototype;
    if (!P || P.__wskd) return;
    P.__wskd = true;
    ['fillStyle', 'strokeStyle', 'shadowColor'].forEach(function (k) {
      var d = Object.getOwnPropertyDescriptor(P, k);
      if (!d || !d.set) return;
      Object.defineProperty(P, k, { configurable: true, enumerable: d.enumerable, get: d.get, set: function (v) { d.set.call(this, typeof v === 'string' ? mapStr(v) : v); } });
    });
    var G = window.CanvasGradient && CanvasGradient.prototype;
    if (G && G.addColorStop) { var add = G.addColorStop; G.addColorStop = function (o, c) { return add.call(this, o, typeof c === 'string' ? mapStr(c) : c); }; }
  }
  function cssLink() {
    if (!CSS_URL || document.getElementById('wskd-auto')) return;
    if (document.readyState === 'loading' && ME && ME.src) {       // while the page is read: blocks drawing, so no flash of Matrix
      document.write('<link id="wskd-auto" rel="stylesheet" href="' + CSS_URL.replace(/"/g, '%22') + '">');
      return;
    }
    var l = document.createElement('link');
    l.id = 'wskd-auto'; l.rel = 'stylesheet'; l.href = CSS_URL;
    (document.head || root).appendChild(l);
  }
  function swapLink(l) {                                 // a linked sheet: its copy for this design, or back to the original
    if (!APP_URL || !l || l.nodeName !== 'LINK' || !/(^|\s)stylesheet(\s|$)/i.test(l.rel || '')) return;
    var orig = l.getAttribute('data-wskd-orig') || l.href;
    if (!orig || orig.indexOf(APP_URL) !== 0) return;
    var rel = orig.slice(APP_URL.length).replace(/[?#].*$/, '');
    if (CALM.indexOf(rel) < 0) return;
    var want = cur === 'matrix' ? orig : APP_URL + rel.replace(/\.css$/, '.' + cur + '.css');
    if (!l.hasAttribute('data-wskd-orig')) l.setAttribute('data-wskd-orig', orig);
    if (l.href !== want) l.href = want;
  }
  function links() {
    var ls = document.querySelectorAll('link[rel~="stylesheet"]');
    for (var i = 0; i < ls.length; i++) swapLink(ls[i]);
  }
  function apply() {                                     // the whole page in the current design
    busy = true;
    try { links(); sheets(); if (document.body) tree(document.body); } finally { busy = false; }
  }
  if (AUTO && ORIG) {
    cssLink();
    canvas();
    if (cur !== 'matrix' && typeof MutationObserver === 'function') {   // while the page is read: swap each linked sheet as it appears
      var early = new MutationObserver(function (list) {
        list.forEach(function (m) { for (var i = 0; i < m.addedNodes.length; i++) if (m.addedNodes[i].nodeName === 'LINK') swapLink(m.addedNodes[i]); });
      });
      early.observe(root, { childList: true, subtree: true });
      links();
      document.addEventListener('DOMContentLoaded', function () { early.disconnect(); links(); });
    }
    if (cur !== 'matrix' || AUTO === 'live') {
      if (cur !== 'matrix') sheetLater();
      document.addEventListener('DOMContentLoaded', function () { apply(); observe(); });
      window.addEventListener('load', function () { if (cur !== 'matrix') apply(); });
    }
    document.addEventListener('wsk:themechange', function () {
      if (AUTO === 'reload') { location.reload(); return; }
      apply();
    });
  }

  var ICON = {
    matrix: '<svg viewBox="0 0 14 14" fill="currentColor" aria-hidden="true"><rect x="1" y="1" width="3" height="3"/><rect x="5.5" y="1" width="3" height="3"/><rect x="10" y="1" width="3" height="3"/><rect x="1" y="5.5" width="3" height="3"/><rect x="10" y="5.5" width="3" height="3"/><rect x="1" y="10" width="3" height="3"/><rect x="5.5" y="10" width="3" height="3"/><rect x="10" y="10" width="3" height="3"/></svg>',
    graphite: '<svg viewBox="0 0 14 14" aria-hidden="true"><circle cx="7" cy="7" r="5.6" fill="none" stroke="currentColor" stroke-width="1.4"/><path d="M7 1.4a5.6 5.6 0 0 1 0 11.2z" fill="currentColor"/></svg>',
    paper: '<svg viewBox="0 0 14 14" aria-hidden="true"><path d="M3 1.5h5.6L11 3.9v8.6H3z" fill="none" stroke="currentColor" stroke-width="1.3" stroke-linejoin="round"/><path d="M5 7h4M5 9.5h4" fill="none" stroke="currentColor" stroke-width="1.2" stroke-linecap="round"/></svg>'
  };
  var NAME = { matrix: 'Matrix', graphite: 'Graphite', paper: 'Paper' };
  var TXT = {
    hr: { label: 'Dizajn', hint: 'Vrijedi za prijavu i sve module. Pamti se na ovom uređaju.', matrix: 'zeleni terminal', graphite: 'mirni sivi', paper: 'svijetli papir' },
    en: { label: 'Design', hint: 'Applies to the sign-in and every module. Remembered on this device.', matrix: 'green terminal', graphite: 'calm grey', paper: 'light paper' },
    nl: { label: 'Ontwerp', hint: 'Geldt voor het inloggen en alle modules. Onthouden op dit apparaat.', matrix: 'groene terminal', graphite: 'rustig grijs', paper: 'licht papier' },
    pl: { label: 'Wygląd', hint: 'Dotyczy logowania i wszystkich modułów. Zapamiętany na tym urządzeniu.', matrix: 'zielony terminal', graphite: 'spokojny szary', paper: 'jasny papier' },
    pt: { label: 'Design', hint: 'Aplica-se ao início de sessão e a todos os módulos. Fica guardado neste dispositivo.', matrix: 'terminal verde', graphite: 'cinzento calmo', paper: 'papel claro' },
    et: { label: 'Kujundus', hint: 'Kehtib sisselogimisele ja kõigile moodulitele. Jäetakse selles seadmes meelde.', matrix: 'roheline terminal', graphite: 'rahulik hall', paper: 'hele paber' },
    es: { label: 'Diseño', hint: 'Se aplica al inicio de sesión y a todos los módulos. Se recuerda en este dispositivo.', matrix: 'terminal verde', graphite: 'gris tranquilo', paper: 'papel claro' },
    it: { label: 'Aspetto', hint: "Vale per l'accesso e per tutti i moduli. Viene ricordato su questo dispositivo.", matrix: 'terminale verde', graphite: 'grigio calmo', paper: 'carta chiara' }
  };
  function text(k, lang) { var d = TXT[lang] || TXT.en; return d[k] != null ? d[k] : TXT.en[k]; }
  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }

  /* every list on the page ([data-wd] buttons) shows the current design */
  function sync() {
    var bs = document.querySelectorAll('[data-wd]');
    for (var i = 0; i < bs.length; i++) {
      var on = bs[i].getAttribute('data-wd') === cur;
      bs[i].setAttribute('aria-checked', String(on));
      var bx = bs[i].querySelector('.bx');
      if (bx) bx.textContent = on ? '[✓]' : '[ ]';
    }
  }
  /* the rows of a design list: [✓] icon Name (sub) */
  function rows(lang, sub) {
    return LIST.map(function (t) {
      var on = t === cur;
      return '<button type="button" role="menuitemradio" aria-checked="' + on + '" data-wd="' + t + '"><b class="bx" aria-hidden="true">' + (on ? '[✓]' : '[ ]') + '</b>' +
        '<span class="ti">' + ICON[t] + '</span><span class="tn"><span>' + NAME[t] + '</span>' + (sub ? '<small>' + esc(text(t, lang)) + '</small>' : '') + '</span></button>';
    }).join('');
  }

  /* ---------- the design button of a sign-in screen ---------- */
  var F = '"WSKT Mono","JetBrains Mono",ui-monospace,Menlo,Consolas,monospace';
  var SANS = 'Inter,system-ui,-apple-system,"Segoe UI",Roboto,"DejaVu Sans",sans-serif';
  var PAL = {
    graphite: { text: '#d6dae0', white: '#f2f4f6', soft: '#bcc2ca', muted: '#8e96a1', panel: '#22262c', line: '#3a4049', dim: '#2e333a', hov: '#2c3239', hovB: '#4a515b', acc: '#7cc49d', sh: '0 10px 30px rgba(0,0,0,.45)' },
    paper: { text: '#1e1d1b', white: '#111110', soft: '#3e3c38', muted: '#68655e', panel: '#fbfaf7', line: '#ccc6bb', dim: '#e2ded6', hov: '#ebe7df', hovB: '#b9b2a6', acc: '#26704b', sh: '0 10px 30px rgba(60,50,30,.18)' }
  };
  function calm(t) {                                   // the button + list in a calm design
    var G = 'html[data-theme="' + t + '"] ', c = PAL[t];
    return G + '.wskd-pick{font-family:' + SANS + ';color:' + c.text + '}' +
      G + '.wskd-pick button:focus-visible{outline-color:' + c.acc + '}' +
      G + '.wskd-pick .wskd-ib{background:' + c.panel + ';border-color:' + c.line + ';border-radius:8px;color:' + c.soft + '}' +
      G + '.wskd-pick .wskd-ib:hover,' + G + '.wskd-pick .wskd-ib[aria-expanded="true"]{background:' + c.hov + ';border-color:' + c.hovB + ';color:' + c.white + '}' +
      G + '.wskd-menu{background:' + c.panel + ';border-color:' + c.line + ';border-radius:10px;box-shadow:' + c.sh + '}' +
      G + '.wskd-lbl{letter-spacing:.06em;text-transform:none;color:' + c.muted + '}' +
      G + '.wskd-list button{border-top-color:' + c.dim + ';color:' + c.soft + '}' +
      G + '.wskd-list button[aria-checked="true"],' + G + '.wskd-list button:hover{background:' + c.hov + ';color:' + c.white + '}' +
      G + '.wskd-pick .bx{color:' + c.acc + '}' +
      G + '.wskd-pick .tn small,' + G + '.wskd-hint{color:' + c.muted + '}' +
      G + '.wskd-hint{border-top-color:' + c.dim + '}';
  }
  var CSS =
    '.wskd-pick,.wskd-pick *{box-sizing:border-box}' +
    '.wskd-pick{position:relative;font:400 13px/1.2 ' + F + ';color:#b6ffc8;text-align:left}' +
    '.wskd-pick button{all:unset;box-sizing:border-box;cursor:pointer;font-family:inherit}' +
    '.wskd-pick button:focus-visible{outline:2px solid #00ff41;outline-offset:2px}' +
    '.wskd-pick .wskd-ib{width:38px;height:38px;display:grid;place-items:center;background:rgba(3,12,5,.88);border:1px solid #1f7a3a;color:#7d8f82}' +
    '.wskd-pick .wskd-ib:hover,.wskd-pick .wskd-ib[aria-expanded="true"]{border-color:#00ff41;background:#062b11;color:#b6ffc8}' +
    '.wskd-pick .wskd-ib svg{width:18px;height:18px}' +
    '.wskd-menu{position:absolute;right:0;top:calc(100% + 6px);width:250px;max-width:calc(100vw - 16px);z-index:2147481000;display:flex;flex-direction:column;' +
      'background:#010401;border:1px solid #00ff41;box-shadow:0 10px 30px rgba(0,0,0,.85);overflow:hidden}' +
    '.wskd-menu[hidden]{display:none}' +
    '.wskd-lbl{padding:10px 12px 8px;font-size:11px;font-weight:600;letter-spacing:.16em;text-transform:uppercase;color:#5fd47f}' +
    '.wskd-list button{display:flex;align-items:center;gap:10px;width:100%;min-height:52px;padding:8px 12px;border-top:1px solid #0f4d22;color:#a6f0bb;font-size:14px}' +
    '.wskd-list button[aria-checked="true"]{background:#062b11;color:#e6ffec}' +
    '.wskd-list button:hover{background:#062b11;color:#e6ffec}' +
    '.wskd-pick .bx{flex:none;font:700 13px ' + F + ';color:#00ff41}' +
    '.wskd-pick .ti{flex:none;display:grid;place-items:center;width:16px;height:16px}.wskd-pick .ti svg{width:16px;height:16px;display:block}' +
    '.wskd-pick .tn{display:flex;flex-direction:column;gap:2px}.wskd-pick .tn > span{font-weight:700}' +
    '.wskd-pick .tn small{font-size:11px;color:#5fd47f}' +
    '.wskd-hint{margin:0;padding:10px 12px;border-top:1px solid #0f4d22;font-size:11px;line-height:1.45;color:#5fd47f}' +
    calm('graphite') + calm('paper');
  function style() {
    if (document.getElementById('wskd-css')) return;
    var s = document.createElement('style');
    s.id = 'wskd-css';
    s.textContent = CSS;
    (document.head || root).appendChild(s);
  }
  function picker(o) {
    o = o || {};
    var lang = o.lang || 'en';
    style();
    var el = document.createElement('div');
    el.className = 'wskd-pick';
    el.innerHTML = '<button type="button" class="wskd-ib" aria-haspopup="true" aria-expanded="false" aria-label="' + esc(text('label', lang)) + '" title="' + esc(text('label', lang)) + '">' + ICON.graphite + '</button>' +
      '<div class="wskd-menu" role="menu" aria-label="' + esc(text('label', lang)) + '" hidden><span class="wskd-lbl">' + esc(text('label', lang)) + '</span>' +
      '<div class="wskd-list">' + rows(lang, true) + '</div><p class="wskd-hint">' + esc(text('hint', lang)) + '</p></div>';
    var b = el.querySelector('.wskd-ib'), p = el.querySelector('.wskd-menu');
    function show(on) {
      p.hidden = !on; b.setAttribute('aria-expanded', String(on));
      if (!on) return;
      p.style.right = '';
      var r = p.getBoundingClientRect(), W = root.clientWidth;
      if (r.left < 8) p.style.right = (r.left - 8) + 'px';
    }
    b.addEventListener('click', function () { show(p.hidden); });
    p.addEventListener('click', function (e) {
      var x = e.target.closest('[data-wd]');
      if (!x) return;
      set(x.getAttribute('data-wd'));
      show(false);
      b.focus();
    });
    document.addEventListener('click', function (e) { if (!el.contains(e.target)) show(false); }, true);
    document.addEventListener('keydown', function (e) { if (e.key === 'Escape' && !p.hidden) { show(false); b.focus(); } });
    return el;
  }

  window.WSKDesign = {
    list: LIST.slice(),
    get: function () { return cur; },
    set: function (t) { set(t); },
    col: col,
    mapColor: mapStr,
    mapFont: mapFont,
    calmCss: CALM.slice(),
    icon: function (t) { return ICON[t] || ''; },
    name: function (t) { return NAME[t] || t; },
    text: text,
    rows: rows,
    sync: sync,
    picker: picker
  };
})();
