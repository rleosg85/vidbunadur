"""Útgáfa 0.10, viðmót: gátlistar (stutta leiðin), einfalt viðmót sem sjálfgefið, og bókin til prentunar."""
import io, json, subprocess
views = io.open('scripts/patch/p10_views.js', encoding='utf-8').read()
pairs = [
 # svæði og flipar
 ["  var VIEWS = ['heim', 'til', 'listinn', 'yfirlit', 'rof', 'netid', 'vetur', 'meira'];",
  "  var VIEWS = ['heim', 'gat', 'bok', 'til', 'listinn', 'yfirlit', 'rof', 'netid', 'vetur', 'meira'];"],
 ["  var TABS = ['heim', 'til', 'listinn', 'yfirlit', 'rof', 'netid', 'meira'];\n",
  "  var TABS = ['heim', 'til', 'listinn', 'yfirlit', 'rof', 'netid', 'meira'];\n  /* Einfalt viðmót: gátlistar, það sem er til, rof og bókin. Hin svæðin eru áfram til og opnast af slóð eða úr Meira. */\n  var TABS_S = ['gat', 'til', 'rof', 'bok', 'meira'];\n"],
 ["  var VIEW_NAMES = { heim: 'Forsíða', yfirlit: 'Staðan',", "  var VIEW_NAMES = { gat: 'Gátlistar', bok: 'Bókin', heim: 'Forsíða', yfirlit: 'Staðan',"],
 # í einfalda viðmótinu er byrjað á fyrstu þremur dögunum
 ["  /* Sjálfgefið þrep er þrír mánuðir: fyrsta raunprófið er 90 dagar. */\n  function horizon() { var h = VB.num(prefs().hz); return h >= 1 && h <= 4 ? h : 3; }",
  "  /* Sjálfgefið þrep er þrír mánuðir í öllu kerfinu: fyrsta raunprófið er 90 dagar. Einfalda viðmótið á sitt eigið þrep (qz) og byrjar\n"
  "     á fyrstu þremur dögunum, líka hjá þeim sem hafa þegar valið lengra þrep í öllu kerfinu. */\n"
  "  function hzKey() { return simple() ? 'qz' : 'hz'; }\n"
  "  function horizon() { var h = VB.num(prefs()[hzKey()]); return h >= 1 && h <= 4 ? h : (simple() ? 1 : 3); }"],
 ["    hz: function (el) { setPref('hz', +el.dataset.v); render(); },", "    hz: function (el) { setPref(hzKey(), +el.dataset.v); render(); },"],
 ["if (it.t > horizon()) setPref('hz', it.t);", "if (it.t > horizon()) setPref(hzKey(), it.t);"],
 ["      if (+f.elements.t.value > horizon()) setPref('hz', +f.elements.t.value);", "      if (+f.elements.t.value > horizon()) setPref(hzKey(), +f.elements.t.value);"],
 # umgjörð fylgir viðmótinu
 ["    var tabs = TABS.map(function (v) {", "    var sm = simple(); S.ui.cm = sm ? 1 : 0;\n    var tabs = (sm ? TABS_S : TABS).map(function (v) {"],
 ["      '<header class=\"bar\"><div class=\"bar-in\"><a class=\"brand\" href=\"#heim\">' + BRAND + 'Viðbúnaðarkerfið</a>' +",
  "      '<header class=\"bar\"><div class=\"bar-in\"><a class=\"brand\" href=\"#' + (sm ? 'gat' : 'heim') + '\">' + BRAND + 'Viðbúnaðarkerfið</a>' +"],
 ["  function render() {\n    S.dirty = false;\n", "  function render() {\n    S.dirty = false;\n    if (S.ui.cm !== (simple() ? 1 : 0)) { chrome(); paintSaveFail(); }      /* viðmótið breyttist, hér eða á öðru tæki */\n"],
 ["    S.view = VIEWS.indexOf(v) >= 0 ? v : 'heim';", "    S.view = VIEWS.indexOf(v) >= 0 ? v : (simple() ? 'gat' : 'heim');"],
 ["  var VIEW = { heim: vHeim, yfirlit: vYfirlit,", "  var VIEW = { gat: vGat, bok: vBok, heim: vHeim, yfirlit: vYfirlit,"],
 # forsíðan: stutta leiðin fremst
 ["    h += '<section aria-label=\"Staðan í þremur spurningum\"><div class=\"doors\">' +", "    h += quickDoor();\n    h += '<section aria-label=\"Staðan í þremur spurningum\"><div class=\"doors\">' +"],
 ["  function vHeim() {\n", "  function quickDoor() {\n    var hz = horizon(), c = ctx(), L = qTier(hz, c), k = VB.quickCount(L.all, rawRec, c, today()), nm = TIER_LONG[hz - 1];\n"
  "    return '<section class=\"qdoor\" aria-labelledby=\"h-qd\"><div><h2 id=\"h-qd\">' + icon('obj-list-checks') + 'Stutta leiðin</h2><p>Gátlistinn „' + esc(nm) + '“: ' + qSum(k) + ' Einn smellur á línu og ekkert að telja.</p></div>' +\n"
  "      '<div class=\"row\"><a class=\"btn p\" href=\"#gat\">Opna gátlistana</a><a class=\"btn\" href=\"#bok\">' + icon('obj-book-open') + 'Bókin til prentunar</a><button type=\"button\" class=\"btn\" data-act=\"vmode\" data-v=\"1\">Einfalt viðmót</button></div></section>';\n  }\n  function vHeim() {\n"],
 # Meira: gátlistar, bókin og val um viðmót
 ["    h += '<section class=\"stack\" aria-label=\"Fleiri svæði\"><ul class=\"navl\"><li><a href=\"#vetur\">",
  "    h += '<section class=\"stack\" aria-label=\"Fleiri svæði\"><p class=\"row\" id=\"mode-row\"><strong>Viðmót</strong><button type=\"button\" class=\"btn s\" data-act=\"vmode\" data-v=\"1\" aria-pressed=\"' + simple() + '\">Einfalt</button><button type=\"button\" class=\"btn s\" data-act=\"vmode\" data-v=\"0\" aria-pressed=\"' + !simple() + '\">Allt kerfið</button></p>' +\n"
  "      '<ul class=\"navl\"><li><a href=\"#gat\"><strong>Gátlistar</strong><span>Stutta leiðin: einn smellur á línu, ekkert að telja.</span></a></li>' +\n"
  "      '<li><a href=\"#bok\"><strong>Bókin</strong><span>Gátlistarnir og það helsta sem þarf að kunna, til prentunar.</span></a></li>' +\n"
  "      (simple() ? '<li><a href=\"#heim\"><strong>Forsíða alls kerfisins</strong><span>Talning, staðan á hverjum stað og listinn í heild.</span></a></li>' : '') + '<li><a href=\"#vetur\">"],
 # magntexti: hak úr gátlista sést líka í listanum
 ["      if (a.q == null) return 'Viðmið ' + VB.fmtQty(a.T) + u;",
  "      if (a.q == null) return 'Viðmið ' + VB.fmtQty(a.T) + u + (a.r && VB.num(a.r.sd) > 0 && VB.markOf(a.r) !== 'n' ? ', hakað við fyrir ' + dayWord(VB.num(a.r.sd)) : '');"],
 # opin eldri þrep haldast opin
 ["      if (t.classList.contains('ref')) S.ui.refOpen = t.open;", "      if (t.classList.contains('q-prev')) (S.ui.qp = S.ui.qp || {})[t.dataset.t] = t.open;\n      if (t.classList.contains('ref')) S.ui.refOpen = t.open;"],
 # aðgerðir
 ["  var ACT = {\n", "  var ACT = {\n"
  "    /* Einfalt viðmót eða allt kerfið. Valið er geymt með gögnunum og fylgir notandanum milli tækja. */\n"
  "    vmode: function (el) { var v = +el.dataset.v ? 1 : 0, to = v ? 'gat' : 'heim'; setPref('sm', v); S.ui.keepScroll = false; if (S.view === to) { render(); window.scrollTo(0, 0); } else go(to); },\n"
  "    qlist: function (el) { S.ui.gl = el.dataset.v; S.ui.qi = null; render(); },\n"
  "    qinfo: function (el) { var id = el.dataset.id; S.ui.qi = S.ui.qi === id ? null : id; render(); var n = byId('ql-' + id), b = n && n.querySelector('.ql-i'); if (b) b.focus({ preventScroll: true }); },\n"
  "    /* Bókin eða stakur listi: ein HTML-skrá til prentunar. */\n"
  "    book: function (el) {\n"
  "      var only = el.dataset.v || '', name = (only ? 'gatlisti-' + only : 'vidbunadarbokin') + '-' + stamp() + '.html';\n"
  "      buildBook(only).then(function (html) { return saveFile(name, html); })\n"
  "        .then(function (ok) { toast(ok ? (only ? 'Listinn er sóttur. Opnaðu skrána og prentaðu.' : 'Bókin er sótt. Opnaðu skrána og prentaðu.') : 'Niðurhal er ekki í boði hér.'); })\n"
  "        .catch(saveFailed);\n"
  "    },\n"
  "    bkset: function (el) { S.ui.bk = { ad: +el.dataset.ad, ch: +el.dataset.ch }; render(); },\n"
  "    rvdone: function () { put('meta', 'rv', { d: today(), t: '' }); render(); toast('Yfirferð skráð ' + fmtDate(today()) + '.'); },\n"
  "    rvclear: function () { put('meta', 'rv', VB.assign({ d: null }, rvRaw(), { t: '' })); render(); },\n"],
 ["  var CHG = {\n", "  var CHG = {\n"
  "    /* Hak í gátlista: sama færsla og merkingin „til“ í Listanum. Þar sem magn er talið ræður það. */\n"
  "    qk: function (el) {\n"
  "      var it = itemById(el.dataset.id); if (!it) return;\n"
  "      var c = ctx(), r = rawRec(it), cur = VB.quickState(it, r, c, today()), nr = VB.quickTick(it, r, c, cur.st !== 'on', today(), Date.now(), qPlace(it));\n"
  "      if (!nr) { S.ui.qi = it.id; render(); toast('Hér ræður talið magn. Breyttu því í listanum.'); return; }\n"
  "      put(docOf(it), it.id, nr); render();\n"
  "      var n = byId('ql-' + it.id), i = n && n.querySelector('input'); if (i) i.focus({ preventScroll: true });\n"
  "    },\n"
  "    qrv: function (el) {\n"
  "      var rv = VB.assign({ d: null, t: '' }, rvRaw()), ids = String(rv.t || '').split(' ').filter(Boolean), i = ids.indexOf(el.dataset.id);\n"
  "      if (el.checked && i < 0) ids.push(el.dataset.id); else if (!el.checked && i >= 0) ids.splice(i, 1);\n"
  "      rv.t = ids.join(' '); put('meta', 'rv', rv); render();\n"
  "      var n = document.querySelector('[data-chg=\"qrv\"][data-id=\"' + el.dataset.id + '\"]'); if (n) n.focus({ preventScroll: true });\n"
  "    },\n"
  "    /* Fjöldinn í hópnum, beint úr gátlistunum. Síðan teiknast upp þegar farið er úr reitunum. */\n"
  "    qhh: function (el) { var h = VB.assign({ ad: null, ch: null }, hhRaw()); h[el.dataset.f] = el.value === '' ? null : Math.max(0, Math.round(VB.num(el.value))); put('meta', 'hh', h); S.dirty = true; },\n"
  "    bk: function (el) { var o = bookOpt(), u = { ad: o.ad, ch: o.ch }; u[el.dataset.f] = Math.max(0, Math.round(VB.num(el.value))); S.ui.bk = u; var o2 = bookOpt(), m = byId('bk-m'), f = byId('bk-for'); if (m) { m.disabled = !o2.own; m.checked = o2.marks; } if (f) f.textContent = bookFor(); },\n"
  "    bkm: function (el) { S.ui.bkm = el.checked; var f = byId('bk-for'); if (f) f.textContent = bookFor(); },\n"],
 # nýju svæðin sjálf
 ["  /* ---------- Yfirlit ---------- */\n  function dot(s) {", views + "\n  /* ---------- Yfirlit ---------- */\n  function dot(s) {"],
]
subprocess.run(['python3', 'scripts/patch/rep.py', 'src/app.js'], input=json.dumps(pairs).encode(), check=True)
