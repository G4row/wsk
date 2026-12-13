/* =====================================================================
   WSK Training — one-file version (built by tools/build_training_html.py)
   Takes the place of core/bridge.js. The Training module and the Excel code
   are the same as in the WSK Toolbox, so the saved file is the same master Excel:
     · not signed in → sign-in here: language, name, the master Excel
     · signed in     → Training straight away, with the toolbox chip + ≡ menu
                        ([SAVE EXCEL] [IMPORT EXCEL] [CLEAN CACHE] Sign out)
     · every change of the Training goes into the master Excel (IndexedDB) like in the toolbox
     · design (core/design.js): Matrix, Graphite or Paper, from the button on the sign-in or ≡ → Design
   ===================================================================== */
(function () {
  'use strict';
  var K = WSKApps.K, LANGS = WSKApps.LANGS.sector;     // all eight languages
  function lsGet(k) { try { return localStorage.getItem(k); } catch (e) { return null; } }
  function lsSet(k, v) { try { localStorage.setItem(k, v); } catch (e) { /* blocked */ } }
  var lang = lsGet('wskt_lang');
  if (LANGS.indexOf(lang) < 0) {
    var nav = String(navigator.language || '').slice(0, 2).toLowerCase();
    lang = LANGS.indexOf(nav) > -1 ? nav : (lang && lang !== 'en' && /^(hr|bs|sr)$/.test(lang) ? 'hr' : 'en');
  }
  var T = {
    en: { kicker: 'WAREHOUSE_SWISS_KNIFE', title: 'Training', language: 'Language', name: 'Your name', name_ph: 'Name', name_err: 'Enter your name.',
      excel: 'Master Excel', pick: 'Tap to choose the master Excel', pick_hint: 'The same file as in the WSK Toolbox (WSK_master_… .xlsx)',
      reading: 'Reading…', read_ok: 'Sheets: {s} · Training tasks: {n}', read_last: 'last shift: {d}', read_err: "Can't read this file. Choose an .xlsx.",
      not_master: 'This is not a WSK master Excel (none of its sheets are known).', remove: 'Remove',
      start: 'Start', no_file: 'Without an Excel you start with a new, empty master Excel.', working: 'Loading…',
      note: 'Data stays in this browser. Save it with ≡ → [SAVE EXCEL]: the file opens in the WSK Toolbox as it is.',
      cfg: 'Target, time and Excel log', skip: 'tap to skip', site: 'WSK Training' },
    nl: { kicker: 'WAREHOUSE_SWISS_KNIFE', title: 'Training', language: 'Taal', name: 'Je naam', name_ph: 'Naam', name_err: 'Vul je naam in.',
      excel: 'Master Excel', pick: 'Tik om de master Excel te kiezen', pick_hint: 'Hetzelfde bestand als in de WSK Toolbox (WSK_master_… .xlsx)',
      reading: 'Lezen…', read_ok: 'Bladen: {s} · Training-taken: {n}', read_last: 'laatste dienst: {d}', read_err: 'Dit bestand kan niet worden gelezen. Kies een .xlsx.',
      not_master: 'Dit is geen WSK master Excel (geen bekende bladen).', remove: 'Verwijderen',
      start: 'Start', no_file: 'Zonder Excel begin je met een nieuwe, lege master Excel.', working: 'Laden…',
      note: 'Gegevens blijven in deze browser. Sla ze op met ≡ → [SAVE EXCEL]: het bestand opent zo in de WSK Toolbox.',
      cfg: 'Target, tijd en Excel-log', skip: 'tik om over te slaan', site: 'WSK Training' },
    hr: { kicker: 'WAREHOUSE_SWISS_KNIFE', title: 'Trening', language: 'Jezik', name: 'Tvoje ime', name_ph: 'Ime', name_err: 'Upiši ime.',
      excel: 'Master Excel', pick: 'Dodirni za odabir master Excela', pick_hint: 'Ista datoteka kao u WSK Toolboxu (WSK_master_… .xlsx)',
      reading: 'Čitam…', read_ok: 'Listova: {s} · Zadataka u Treningu: {n}', read_last: 'zadnja smjena: {d}', read_err: 'Ne mogu pročitati ovu datoteku. Odaberi .xlsx.',
      not_master: 'Ovo nije WSK master Excel (nijedan list nije poznat).', remove: 'Ukloni',
      start: 'Start', no_file: 'Bez Excela počinješ s novim, praznim master Excelom.', working: 'Učitavam…',
      note: 'Podaci ostaju u ovom pregledniku. Spremi ih preko ≡ → [SAVE EXCEL]: datoteka se takva otvara u WSK Toolboxu.',
      cfg: 'Target, vrijeme i Excel log', skip: 'dodirni za preskok', site: 'WSK Training' },
    pl: {
      kicker: "WAREHOUSE_SWISS_KNIFE",
      title: "Trening",
      language: "Język",
      name: "Twoje imię",
      name_ph: "Imię",
      name_err: "Wpisz swoje imię.",
      excel: "Główny Excel",
      pick: "Dotknij, aby wybrać główny Excel",
      pick_hint: "Ten sam plik co w WSK Toolbox (WSK_master_… .xlsx)",
      reading: "Czytam…",
      read_ok: "Arkusze: {s} · Zadania Treningu: {n}",
      read_last: "ostatnia zmiana: {d}",
      read_err: "Nie można odczytać tego pliku. Wybierz .xlsx.",
      not_master: "To nie jest główny Excel WSK (żaden z jego arkuszy nie jest znany).",
      remove: "Usuń",
      start: "Start",
      no_file: "Bez Excela zaczynasz z nowym, pustym głównym Excelem.",
      working: "Wczytuję…",
      note: "Dane zostają w tej przeglądarce. Zapisz je przez ≡ → [SAVE EXCEL]: plik otwiera się w WSK Toolbox bez zmian.",
      cfg: "Cel, czas i log Excela",
      skip: "dotknij, aby pominąć",
      site: "WSK Trening"
    },
    pt: {
      kicker: "WAREHOUSE_SWISS_KNIFE",
      title: "Treino",
      language: "Idioma",
      name: "O seu nome",
      name_ph: "Nome",
      name_err: "Introduza o seu nome.",
      excel: "Excel principal",
      pick: "Toque para escolher o Excel principal",
      pick_hint: "O mesmo ficheiro que na WSK Toolbox (WSK_master_… .xlsx)",
      reading: "A ler…",
      read_ok: "Folhas: {s} · Tarefas do Treino: {n}",
      read_last: "último turno: {d}",
      read_err: "Não é possível ler este ficheiro. Escolha um .xlsx.",
      not_master: "Este não é um Excel principal WSK (nenhuma das suas folhas é conhecida).",
      remove: "Remover",
      start: "Começar",
      no_file: "Sem Excel começa com um Excel principal novo e vazio.",
      working: "A carregar…",
      note: "Os dados ficam neste navegador. Guarde-os com ≡ → [SAVE EXCEL]: o ficheiro abre na WSK Toolbox tal como está.",
      cfg: "Objetivo, tempo e registo Excel",
      skip: "toque para saltar",
      site: "WSK Treino"
    },
    et: {
      kicker: "WAREHOUSE_SWISS_KNIFE",
      title: "Training",
      language: "Keel",
      name: "Sinu nimi",
      name_ph: "Nimi",
      name_err: "Sisesta oma nimi.",
      excel: "Peamine Excel",
      pick: "Puuduta, et valida peamine Excel",
      pick_hint: "Sama fail mis WSK Toolboxis (WSK_master_… .xlsx)",
      reading: "Loen…",
      read_ok: "Lehed: {s} · Trainingu ülesanded: {n}",
      read_last: "viimane vahetus: {d}",
      read_err: "Seda faili ei saa lugeda. Vali .xlsx.",
      not_master: "See pole WSK peamine Excel (ükski selle leht pole tuttav).",
      remove: "Eemalda",
      start: "Alusta",
      no_file: "Ilma Excelita alustad uue, tühja peamise Exceliga.",
      working: "Laadin…",
      note: "Andmed jäävad sellesse brauserisse. Salvesta need ≡ → [SAVE EXCEL]: fail avaneb WSK Toolboxis muutmata kujul.",
      cfg: "Eesmärk, aeg ja Exceli logi",
      skip: "puuduta vahelejätmiseks",
      site: "WSK Training"
    },
    es: {
      kicker: "WAREHOUSE_SWISS_KNIFE",
      title: "Training",
      language: "Idioma",
      name: "Tu nombre",
      name_ph: "Nombre",
      name_err: "Introduce tu nombre.",
      excel: "Excel principal",
      pick: "Toca para elegir el Excel principal",
      pick_hint: "El mismo archivo que en WSK Toolbox (WSK_master_… .xlsx)",
      reading: "Leyendo…",
      read_ok: "Hojas: {s} · Tareas de Training: {n}",
      read_last: "último turno: {d}",
      read_err: "No se puede leer este archivo. Elige un .xlsx.",
      not_master: "Este no es un Excel principal de WSK (no se reconoce ninguna de sus hojas).",
      remove: "Quitar",
      start: "Empezar",
      no_file: "Sin Excel empiezas con un Excel principal nuevo y vacío.",
      working: "Cargando…",
      note: "Los datos se quedan en este navegador. Guárdalos con ≡ → [SAVE EXCEL]: el archivo se abre tal cual en WSK Toolbox.",
      cfg: "Objetivo, tiempo y registro Excel",
      skip: "toca para saltar",
      site: "WSK Training"
    },
    it: {
      kicker: "WAREHOUSE_SWISS_KNIFE",
      title: "Training",
      language: "Lingua",
      name: "Il tuo nome",
      name_ph: "Nome",
      name_err: "Inserisci il tuo nome.",
      excel: "Excel principale",
      pick: "Tocca per scegliere l'Excel principale",
      pick_hint: "Lo stesso file del WSK Toolbox (WSK_master_… .xlsx)",
      reading: "Lettura…",
      read_ok: "Fogli: {s} · Attività del Training: {n}",
      read_last: "ultimo turno: {d}",
      read_err: "Impossibile leggere questo file. Scegli un .xlsx.",
      not_master: "Questo non è un Excel principale WSK (nessuno dei suoi fogli è riconosciuto).",
      remove: "Rimuovi",
      start: "Avvia",
      no_file: "Senza Excel inizi con un Excel principale nuovo e vuoto.",
      working: "Caricamento…",
      note: "I dati restano in questo browser. Salvali con ≡ → [SAVE EXCEL]: il file si apre nel WSK Toolbox così com'è.",
      cfg: "Obiettivo, tempo e registro Excel",
      skip: "tocca per saltare",
      site: "WSK Training"
    }
  };
  function tx(k, v) {
    var s = (T[lang] && T[lang][k] != null) ? T[lang][k] : T.en[k];
    if (v) s = s.replace(/\{(\w+)\}/g, function (m, p) { return v[p] != null ? v[p] : m; });
    return s;
  }
  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
  function css(text) { var st = document.createElement('style'); st.textContent = text; document.head.appendChild(st); }

  var sess = WSKStore.session();

  /* =================== not signed in: the sign-in =================== */
  if (!sess) {
    document.documentElement.classList.add('wskt-gate');
    css('html.wskt-gate #scrHome,html.wskt-gate #scrApp,html.wskt-gate #toast{display:none!important}' +
      '#wsktLogin{position:relative;z-index:1;min-height:100vh;display:flex;flex-direction:column;padding:12px 0 20px}' +
      '#wsktLogin .lg-corner{display:flex;justify-content:flex-end;gap:8px;width:min(560px,calc(100% - 24px));margin:0 auto 12px}' +
      '#wsktLogin .lang-row{grid-template-columns:repeat(4,minmax(0,1fr))}#wsktLogin .lang-row button:nth-child(4n+1){border-left:0}#wsktLogin .lang-row button:nth-child(n+5){border-top:1px solid var(--line)}' +
      '#wsktLogin .file-box .msg{margin:2px 0 0}');
    var parsed = null, busy = false, pickers = {};
    var corner = function () {                                   // the design button, top right of the sign-in
      var c = document.createElement('div');
      c.className = 'lg-corner';
      if (window.WSKDesign) c.appendChild(pickers[lang] || (pickers[lang] = WSKDesign.picker({ lang: lang })));
      return c;
    };
    var render = function () {
      var el = document.getElementById('wsktLogin');
      var nm = el ? (document.getElementById('lgName') || {}).value || '' : '';
      if (!el) { el = document.createElement('section'); el.id = 'wsktLogin'; document.body.insertBefore(el, document.body.firstChild); }
      document.documentElement.lang = lang;
      document.title = 'WSK · ' + tx('title');
      el.innerHTML = '<div class="home">' +
        '<div class="home-head"><span class="kicker">' + tx('kicker') + '</span><h1 class="display">' + esc(tx('title')) + '<span class="cursor"></span></h1><span class="cmd">$ wsk --training</span></div>' +
        '<div class="field"><span class="lbl">' + esc(tx('language')) + '</span><div class="lang-row" role="group" aria-label="' + esc(tx('language')) + '">' +
          LANGS.map(function (l) { return '<button type="button" data-lg="' + l + '" aria-pressed="' + (l === lang) + '">' + l.toUpperCase() + '</button>'; }).join('') + '</div></div>' +
        '<div class="field"><label class="lbl" for="lgName">' + esc(tx('name')) + '</label>' +
          '<input type="text" id="lgName" value="' + esc(nm) + '" placeholder="' + esc(tx('name_ph')) + '" autocomplete="username" maxlength="40" enterkeyhint="go" list="lgUsers">' +
          '<datalist id="lgUsers">' + users().map(function (u) { return '<option value="' + esc(u) + '"></option>'; }).join('') + '</datalist>' +
          '<p class="msg err" id="lgNameMsg"></p></div>' +
        '<div class="field"><span class="lbl">' + esc(tx('excel')) + '</span>' +
          '<label class="drop" id="lgDrop"><input type="file" id="lgFile" class="sr" accept=".xlsx,.xlsm,.xls,.ods,application/vnd.openxmlformats-officedocument.spreadsheetml.sheet">' +
          '<span class="ico">⇪</span><span>' + esc(tx('pick')) + '</span><span class="hint">' + esc(tx('pick_hint')) + '</span></label>' +
          '<div id="lgInfo">' + info() + '</div></div>' +
        '<button type="button" class="btn btn-primary btn-block big" id="lgGo">' + esc(tx('start')) + ' →</button>' +
        '<p class="hint" style="margin-top:12px;text-align:center">' + esc(parsed && parsed.ok ? tx('note') : tx('no_file') + ' ' + tx('note')) + '</p>' +
      '</div>';
      el.insertBefore(corner(), el.firstChild);
    };
    var users = function () {
      var u = parsed && parsed.ok && parsed.p.tables.Users ? parsed.p.tables.Users.rows : [];
      return u.map(function (r) { return r.Name; }).filter(Boolean);
    };
    var info = function () {
      if (!parsed) return '';
      var head = '<div class="file-box"><div class="file-head"><b>' + esc(parsed.name) + '</b><button type="button" class="link danger" id="lgClear">' + esc(tx('remove')) + '</button></div>';
      if (parsed.busy) return head + '<p class="msg">' + esc(tx('reading')) + '</p></div>';
      if (!parsed.ok) return head + '<p class="msg err">' + esc(parsed.err) + '</p></div>';
      var tasks = parsed.p.tables.Tasks ? parsed.p.tables.Tasks.rows.filter(function (r) { return r.Origin === 'SECTOR' || r.Origin === 'LOG'; }) : [];
      var last = tasks.map(function (r) { return String(r.ShiftDay || '').slice(0, 10); }).filter(Boolean).sort().pop();
      return head + '<p class="msg ok">✓ ' + esc(tx('read_ok', { s: parsed.p.found + parsed.p.extra, n: tasks.length })) + (last ? ' · ' + esc(tx('read_last', { d: last.split('-').reverse().join('-') })) : '') + '</p></div>';
    };
    var readFile = function (f) {
      if (!f) return;
      parsed = { name: f.name, busy: true };
      document.getElementById('lgInfo').innerHTML = info();
      WSKStore.parseFile(f).then(function (p) {
        parsed = p.found ? { name: f.name, ok: true, p: p } : { name: f.name, ok: false, err: tx('not_master') };
      }).catch(function () { parsed = { name: f.name, ok: false, err: tx('read_err') }; })
        .then(render);
    };
    var go = function () {
      if (busy) return;
      var inp = document.getElementById('lgName'), name = (inp.value || '').trim().replace(/\s+/g, ' ');
      if (!name) { inp.classList.add('invalid'); inp.focus(); document.getElementById('lgNameMsg').textContent = tx('name_err'); return; }
      if (parsed && (parsed.busy || !parsed.ok)) return;
      busy = true;
      var b = document.getElementById('lgGo'); b.disabled = true; b.textContent = tx('working');
      lsSet('wskt_lang', lang);
      WSKStore.signIn(name, parsed && parsed.ok ? parsed.p : null)
        .then(function () { location.reload(); })
        .catch(function (e) { busy = false; b.disabled = false; b.textContent = tx('start') + ' →'; document.getElementById('lgNameMsg').textContent = String(e && e.message || e); });
    };
    document.addEventListener('click', function (e) {
      var l = e.target.closest('[data-lg]');
      if (l) { lang = l.getAttribute('data-lg'); lsSet('wskt_lang', lang); render(); return; }
      if (e.target.closest('#lgGo')) { go(); return; }
      if (e.target.closest('#lgClear')) { e.preventDefault(); parsed = null; render(); }
    });
    document.addEventListener('change', function (e) { if (e.target.id === 'lgFile') readFile(e.target.files && e.target.files[0]); });
    document.addEventListener('input', function (e) { if (e.target.id === 'lgName') { e.target.classList.remove('invalid'); document.getElementById('lgNameMsg').textContent = ''; } });
    document.addEventListener('keydown', function (e) { if (e.key === 'Enter' && e.target.id === 'lgName') { e.preventDefault(); go(); } });
    document.addEventListener('dragover', function (e) { var d = e.target.closest && e.target.closest('#lgDrop'); if (d) { e.preventDefault(); d.classList.add('over'); } });
    document.addEventListener('dragleave', function (e) { var d = e.target.closest && e.target.closest('#lgDrop'); if (d) d.classList.remove('over'); });
    document.addEventListener('drop', function (e) {
      var d = e.target.closest && e.target.closest('#lgDrop');
      if (!d) return;
      e.preventDefault(); d.classList.remove('over');
      readFile(e.dataTransfer && e.dataTransfer.files && e.dataTransfer.files[0]);
    });
    document.addEventListener('DOMContentLoaded', function () {
      render();
      var rain = document.getElementById('rain');                 // the Training's own matrix rain behind the sign-in (Matrix only)
      function rainOn() { if (rain && window.G4Rain) { rain.hidden = false; G4Rain.start(rain); } }
      rainOn();
      document.addEventListener('wsk:themechange', rainOn);
    });
    return;
  }

  /* =================== signed in: Training, like in the toolbox =================== */
  window.WSKT_EMBED = { user: sess.user, userId: sess.userId, app: 'sector', root: '', rep2User: '',
    ready: function (fn) { if (isReady) setTimeout(fn, 0); else readyQ.push(fn); } };
  var readyQ = [], isReady = false;
  function fireReady() { if (isReady) return; isReady = true; readyQ.splice(0).forEach(function (f) { try { f(); } catch (e) { console.error(e); } }); }

  // the language chosen at sign-in, before the Training reads its own setting
  try {
    var o = JSON.parse(lsGet(K.sector) || 'null');
    if (!o || typeof o !== 'object') o = {};
    if (o.lang !== lang) { o.lang = lang; localStorage.setItem(K.sector, JSON.stringify(o)); }
  } catch (e) { /* ignore */ }

  // every save of the Training also goes into the master Excel (same as core/bridge.js)
  var timer = 0, off = false;
  function flush() { timer = 0; if (!off) WSKApps.mirror('sector'); }
  function schedule() { if (off) return; clearTimeout(timer); timer = setTimeout(flush, 400); }
  window.WSKT_SYNC = {
    flush: function () { if (timer) { clearTimeout(timer); flush(); } return WSKApps.idle(); },
    suspend: function () { off = true; clearTimeout(timer); timer = 0; },
    resume: function () { off = false; }
  };
  WSKStore.onChange(function (m) { if (m && m.wipe) { off = true; location.reload(); } });     // [CLEAN CACHE] in another tab
  var setI = Storage.prototype.setItem, remI = Storage.prototype.removeItem;
  Storage.prototype.setItem = function (k, v) {
    setI.call(this, k, v);
    try { if (this === window.localStorage && String(k) === K.sector) schedule(); } catch (e) { /* ignore */ }
  };
  Storage.prototype.removeItem = function (k) {
    remI.call(this, k);
    try { if (this === window.localStorage && String(k) === K.sector) schedule(); } catch (e) { /* ignore */ }
  };
  window.addEventListener('pagehide', function () { if (timer) { clearTimeout(timer); flush(); } });

  // the chip + ≡ take the place of the Training's own name and language (as in the toolbox)
  var ICON = '<circle cx="12" cy="13.5" r="7.5"/><path d="M12 9.5v4l2.8 1.8M9.5 2.5h5M12 2.5V6M18.5 6.5l1.5-1.5"/>';
  css('#topbar .who,#topbar .lang-mini{display:none!important}' +
    '#topbar>.tb-left{flex:1 1 0;min-width:0}#topbar>#wskt-bar{order:1}#topbar>.tb-acts{order:2}' +
    '@media (min-width:520px){#topbar>#wskt-bar{order:3}}' +
    '.home .field:has(.lang-row),.home .field:has(#fName){display:none!important}' +
    'html.wskt-cover body>*:not(#wskt-intro){visibility:hidden!important}' +
    '#wskt-intro{position:fixed;inset:0;z-index:2147483000;background:#020602;display:grid;place-items:center;transition:opacity .3s;cursor:pointer;font-family:"JetBrains Mono",monospace}' +
    '#wskt-intro.out{opacity:0;pointer-events:none}' +
    '#wskt-intro canvas{position:absolute;inset:0;width:100%;height:100%}' +
    '#wskt-intro .c{position:relative;display:flex;flex-direction:column;align-items:center;gap:14px;padding:20px;text-align:center;background:radial-gradient(closest-side,rgba(2,6,2,.92),rgba(2,6,2,.55) 70%,transparent)}' +
    '#wskt-intro .i{width:96px;height:96px;display:grid;place-items:center;color:#00ff41;border:1px solid #00ff41;background:rgba(2,6,2,.9);box-shadow:0 0 30px rgba(0,255,65,.25)}' +
    '#wskt-intro .i svg{width:56px;height:56px}' +
    '#wskt-intro h1{margin:0;font:400 clamp(2rem,9vw,3.2rem)/1 VT323,monospace;color:#e6ffec;text-shadow:0 0 16px rgba(0,255,65,.4)}' +
    '#wskt-intro h1:after{content:"";display:inline-block;width:.5em;height:.8em;margin-left:.12em;background:#00ff41;vertical-align:-.05em;animation:wskt-b 1s steps(1) infinite}' +
    '@keyframes wskt-b{50%{opacity:0}}' +
    '#wskt-intro .s{font-size:11px;color:#5fd47f;letter-spacing:.14em;text-transform:uppercase}' +
    /* Graphite / Paper: no rain, the icon and the name come up calmly, a thin line fills */
    '#wskt-intro.g{--i-bg:#1b1e23;--i-box:#22262c;--i-line:#3a4049;--i-acc:#7cc49d;--i-t:#f2f4f6;--i-m:#8e96a1;--i-tr:#2e333a;--i-sh:rgba(0,0,0,.35)}' +
    '#wskt-intro.p{--i-bg:#eeebe5;--i-box:#f8f6f2;--i-line:#ccc6bb;--i-acc:#26704b;--i-t:#111110;--i-m:#68655e;--i-tr:#e2ded6;--i-sh:rgba(60,50,30,.12)}' +
    '#wskt-intro.calm{background:var(--i-bg);font-family:Inter,system-ui,-apple-system,"Segoe UI",Roboto,"DejaVu Sans",sans-serif}' +
    '#wskt-intro.calm .c{gap:16px;background:none}' +
    '#wskt-intro.calm .i{border-radius:20px;border-color:var(--i-line);background:var(--i-box);color:var(--i-acc);box-shadow:0 8px 30px var(--i-sh);animation:wskt-gi .5s cubic-bezier(.2,.7,.2,1) both}' +
    '#wskt-intro.calm h1{font:650 2.1rem/1.1 Inter,system-ui,-apple-system,"Segoe UI",Roboto,"DejaVu Sans",sans-serif;letter-spacing:-.02em;color:var(--i-t);text-shadow:none;animation:wskt-gt .5s .12s cubic-bezier(.2,.7,.2,1) both}' +
    '#wskt-intro.calm h1:after{display:none}' +
    '#wskt-intro .bar{display:none}' +
    '#wskt-intro.calm .bar{display:block;width:120px;height:3px;border-radius:2px;background:var(--i-tr);overflow:hidden}' +
    '#wskt-intro.calm .bar i{display:block;width:100%;height:100%;background:var(--i-acc);transform-origin:left;animation:wskt-gb 1.2s .15s ease-out both}' +
    '#wskt-intro.calm .s{font-size:12px;letter-spacing:.02em;text-transform:none;color:var(--i-m);animation:wskt-gt .5s .25s both}' +
    '@keyframes wskt-gi{from{opacity:0;transform:scale(.92)}to{opacity:1;transform:none}}' +
    '@keyframes wskt-gt{from{opacity:0;transform:translateY(6px)}to{opacity:1;transform:none}}' +
    '@keyframes wskt-gb{from{transform:scaleX(0)}to{transform:scaleX(1)}}' +
    '@media (prefers-reduced-motion:reduce){#wskt-intro.calm *{animation:none!important}}');

  var show = true;
  try { show = !sessionStorage.getItem('wskt_intro_sector'); } catch (e) { /* ignore */ }
  if (show) document.documentElement.classList.add('wskt-cover');
  function intro() {                                 // the opening animation, once per visit: matrix rain / calm Graphite or Paper
    var th = window.WSKDesign ? WSKDesign.get() : 'matrix', g = th !== 'matrix';
    var el = document.createElement('div');
    el.id = 'wskt-intro';
    if (g) el.className = 'calm ' + (th === 'paper' ? 'p' : 'g');
    el.innerHTML = (g ? '' : '<canvas aria-hidden="true"></canvas>') + '<div class="c"><div class="i"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' + ICON + '</svg></div>' +
      '<h1>' + (g ? esc(tx('title')) : 'TRAINING') + '</h1><div class="bar" aria-hidden="true"><i></i></div><div class="s">' + esc(tx('skip')) + '</div></div>';
    document.body.appendChild(el);
    if (!g && window.WSKRain) WSKRain.start(el.querySelector('canvas'));
    var done = false;
    function close() {
      if (done) return;
      done = true;
      try { sessionStorage.setItem('wskt_intro_sector', '1'); } catch (e) { /* ignore */ }
      document.documentElement.classList.remove('wskt-cover');
      el.classList.add('out');
      setTimeout(function () { if (window.WSKRain) WSKRain.stop(); el.remove(); window.dispatchEvent(new Event('resize')); fireReady(); }, 320);
    }
    el.addEventListener('click', close);
    setTimeout(close, window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches ? 400 : 1400);
  }
  function appTop() { var a = document.getElementById('scrApp'); return a && !a.hidden ? document.getElementById('topbar') : null; }
  document.addEventListener('DOMContentLoaded', function () {
    WSKMenu.mount(appTop, {
      user: sess.user, site: tx('site'), langs: LANGS, themes: true,   // all eight languages; ≡ → Design
      extra: { items: [{ label: tx('cfg'), run: function () { var w = document.querySelector('#topbar .who'); if (w) w.click(); } }] },
      onExit: function () { try { sessionStorage.removeItem('wskt_intro_sector'); } catch (e) { /* ignore */ } location.reload(); }
    });
    if (show) intro(); else setTimeout(fireReady, 0);
  });
})();
