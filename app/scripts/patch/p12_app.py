#!/usr/bin/env python3
"""Útgáfa 0.12: „Virkja mitt viðbúnaðarkerfi“ (fyrsta uppsetning heimilis), eitt næsta verk, þarfir heimilisins á
gátlistanum, hvað virkar á hverjum stað þegar rafmagn fer, og efnisútgáfan sýnileg í appinu og bókinni.
Keyrt á frumskrá 0.11 (src/app.js). Hvert par verður að finnast nákvæmlega einu sinni, annars er ekkert skrifað."""
import io, pathlib, sys
ROOT = pathlib.Path(__file__).resolve().parents[2]
p = ROOT / 'src/app.js'
s = io.open(p, encoding='utf-8').read()
views = io.open(ROOT / 'scripts/patch/p12_views.js', encoding='utf-8').read()

PAIRS = [
 # 1. Ný síða: uppsetningin. Hún er ekki flipi, heldur opnast úr gátlistunum, Meira og Rof.
 ["  var VIEWS = ['heim', 'gat', 'bok', 'til', 'listinn', 'yfirlit', 'rof', 'netid', 'vetur', 'meira'];",
  "  var VIEWS = ['heim', 'gat', 'bok', 'til', 'listinn', 'yfirlit', 'rof', 'netid', 'vetur', 'meira', 'byrja'];"],
 ["  var VIEW_NAMES = { gat: 'Gátlistar', bok: 'Bókin', ",
  "  var VIEW_NAMES = { byrja: 'Uppsetning', gat: 'Gátlistar', bok: 'Bókin', "],
 ["  var VIEW = { gat: vGat, bok: vBok, ", "  var VIEW = { byrja: vByrja, gat: vGat, bok: vBok, "],
 ["  function vGat() {\n", views + "\n  function vGat() {\n"],
 # 2. Gátlistar: nýtt tæki fær boð um uppsetningu, aðrir sjá forsendur sínar. Eitt næsta verk undir inngangi.
 ["'</p>' +\n      (p ? '' : '<div class=\"card q-hh\"><p><strong>Hve mörg eruð þið?</strong> Magnið á listunum reiknast af því. Það sem þú skráir er vistað hjá þér, og aðrir sem opna síðuna sjá það ekki.</p><div class=\"fields\">' +\n"
  "        '<div class=\"f\"><label for=\"q-ad\">Fullorðnir</label><input type=\"number\" inputmode=\"numeric\" min=\"0\" id=\"q-ad\" data-chg=\"qhh\" data-f=\"ad\" value=\"' + (hhRaw().ad == null ? '' : esc(hhRaw().ad)) + '\"></div>' +\n"
  "        '<div class=\"f\"><label for=\"q-ch\">Börn</label><input type=\"number\" inputmode=\"numeric\" min=\"0\" id=\"q-ch\" data-chg=\"qhh\" data-f=\"ch\" value=\"' + (hhRaw().ch == null ? '' : esc(hhRaw().ch)) + '\"></div></div></div>') + '</section>';",
  "'</p>' + setupLead(p) + '</section>' + (hasData() ? taskCard() : '');"],
 ["      if (L.first.length) h += '<div><h3 class=\"q-h\">' + (VB.quickCount(L.first, rawRec, c, td).n === 10 ? 'Tíu atriði fyrst' : 'Byrjaðu hér') + '</h3><p class=\"hint\">Það sem skiptir mestu. Byrjaðu hér ef tíminn er naumur.</p></div>' + qUl(L.first, c);",
  "      var shown = {}; L.all.forEach(function (it) { shown[it.id] = 1; }); for (var t2 = 1; t2 < hz; t2++) qGear(t2, c).forEach(function (it) { shown[it.id] = 1; });\n"
  "      if (L.first.length) h += '<div><h3 class=\"q-h\">' + (VB.quickCount(L.first, rawRec, c, td).n === 10 ? 'Tíu atriði fyrst' : 'Byrjaðu hér') + '</h3><p class=\"hint\">Það sem skiptir mestu. Byrjaðu hér ef tíminn er naumur.</p></div>' + qUl(L.first, c);\n"
  "      h += needSection(c, shown);"],
 # 3. Aðgerðir uppsetningarinnar og næsta verks.
 ["    qlist: function (el) { S.ui.gl = el.dataset.v; S.ui.qi = null; render(); },",
  "    qlist: function (el) { S.ui.gl = el.dataset.v; S.ui.qi = null; render(); },\n"
  "    sustart: function () { if (!setupRaw()) putSetup({ s: 0 }); S.ui.suBase = null; if (S.view === 'byrja') render(); else go('byrja'); },\n"
  "    sustep: function (el) {\n"
  "      putSetup({ s: +el.dataset.v });\n"
  "      if (el.tagName === 'A') return;\n"
  "      if (S.view !== 'byrja') { go('byrja'); return; }\n"
  "      render(); window.scrollTo(0, 0); var hd = byId('su-h'); if (hd) hd.focus({ preventScroll: true });\n"
  "    },\n"
  "    sudone: function () { putSetup({ s: 3, d: setupRec().d || today() }); render(); window.scrollTo(0, 0); var hd = byId('su-h'); if (hd) hd.focus({ preventScroll: true }); },\n"
  "    suset: function (el) {\n"
  "      var f = el.dataset.f, v = el.dataset.v, ch = {};\n"
  "      if (f === 'tier') { var pf = VB.assign({}, prefs()); pf.qz = +v; pf.hz = +v; put('meta', 'prefs', pf); putSetup({}); }\n"
  "      else { ch[f] = v; putSetup(ch); if (f === 'b' && v) placePut('B', { dv: v === 'y' ? 1 : 0 }); }\n"
  "      render(); var b = document.querySelector('[data-act=\"suset\"][data-f=\"' + f + '\"][data-v=\"' + v + '\"]'); if (b) b.focus({ preventScroll: true });\n"
  "    },\n"
  "    sutog: function (el) {\n"
  "      var f = el.dataset.f, ch = {}; ch[f] = togCode(setupRec()[f], el.dataset.v); putSetup(ch); render();\n"
  "      var b = document.querySelector('[data-act=\"sutog\"][data-f=\"' + f + '\"][data-v=\"' + el.dataset.v + '\"]'); if (b) b.focus({ preventScroll: true });\n"
  "    },\n"
  "    /* Hvað virkar á stað þegar rafmagn fer. Sama svar úr uppsetningu, næsta verki og Hópi. */\n"
  "    pq: function (el) {\n"
  "      var ch = {}, inCard = !!el.closest('.nexttask'); ch[el.dataset.q] = el.dataset.v; placePut(el.dataset.id, ch);\n"
  "      if (S.view === 'byrja' && !setupRaw()) putSetup({});\n"
  "      render();\n"
  "      if (inCard) { var h2 = byId('h-nt'); if (h2) { h2.setAttribute('tabindex', '-1'); h2.focus({ preventScroll: true }); } toast('Svarið er skráð.'); return; }\n"
  "      var b = document.querySelector('[data-act=\"pq\"][data-id=\"' + el.dataset.id + '\"][data-q=\"' + el.dataset.q + '\"][data-v=\"' + el.dataset.v + '\"]'); if (b) b.focus({ preventScroll: true });\n"
  "    },\n"
  "    tskip: function (el) { S.ui.tskip = S.ui.tskip || {}; S.ui.tskip[el.dataset.id] = 1; render(); var h2 = byId('h-nt'); if (h2) { h2.setAttribute('tabindex', '-1'); h2.focus({ preventScroll: true }); } },\n"
  "    golist: function () { S.ui.gl = 'threp'; },"],
 ["    qhh: function (el) {",
  "    /* Svör í uppsetningunni. Tölur og texti teiknast upp þegar farið er úr reitnum, val strax. */\n"
  "    su: function (el) {\n"
  "      var f = el.dataset.f, v = el.value, n = v === '' ? null : Math.max(0, Math.round(VB.num(v))), hh;\n"
  "      if (!setupRaw()) putSetup({});\n"
  "      if (f === 'ad' || f === 'as' || f === 'rs') { hh = VB.assign({ ad: null, ch: null }, hhRaw()); hh[f] = n; put('meta', 'hh', hh); }\n"
  "      else if (f.indexOf('ag.') === 0) {\n"
  "        var ag = VB.assign({}, setupRec().ag || {}); ag[f.slice(3)] = n; putSetup({ ag: ag });\n"
  "        var tot = VB.bandTotal(ag); if (tot != null) { hh = VB.assign({ ad: null, ch: null }, hhRaw()); hh.ch = tot; put('meta', 'hh', hh); }\n"
  "      }\n"
  "      else if (f.indexOf('pn.') === 0) { var pid = f.slice(3), d = VB.DEFAULT_PLACES.filter(function (x) { return x.id === pid; })[0]; placePut(pid, { n: String(v).trim() || (d ? d.n : pid) }); }\n"
  "      else if (f.indexOf('sl.') === 0) placePut(f.slice(3), { sl: n });\n"
  "      else if (f.indexOf('ty.') === 0) placePut(f.slice(3), { ty: v });\n"
  "      else if (f.indexOf('ac.') === 0) placePut(f.slice(3), { ac: v });\n"
  "      else if (f === 'c') placePut('C', { dv: el.checked ? 1 : 0 });\n"
  "      if (el.tagName === 'SELECT' || el.type === 'checkbox') render(); else S.dirty = true;\n"
  "    },\n"
  "    qhh: function (el) {"],
 # 4. Breyting á stað í Hópi heldur öllu öðru sem staðurinn hefur, líka svörunum um rafmagnsrof.
 ["      var rec = { n: cur ? cur.n : '', nt: cur ? cur.nt || '' : '', vd: cur ? cur.vd || null : null, dv: cur && cur.dv ? 1 : 0 };",
  "      var rec = VB.assign({}, cur || { n: '', nt: '', vd: null }); delete rec.id; delete rec.u; rec.dv = cur && cur.dv ? 1 : 0;"],
 # 5. Hópur: hvað virkar á hverjum stað þegar rafmagn fer.
 ["'<div class=\"checks\"><label><input type=\"checkbox\" id=\"pd-' + id + '\" data-chg=\"place\" data-id=\"' + id + '\" data-f=\"dv\"' + (p.dv ? ' checked' : '') + '>Hér er dvalið í rofi</label></div>' +",
  "'<div class=\"checks\"><label><input type=\"checkbox\" id=\"pd-' + id + '\" data-chg=\"place\" data-id=\"' + id + '\" data-f=\"dv\"' + (p.dv ? ' checked' : '') + '>Hér er dvalið í rofi</label></div>' +\n"
  "          (p.dv ? '<div class=\"pl-out\"><p class=\"su-ql\">Þegar rafmagn fer</p>' + VB.OUTAGE_Q.map(function (q) { return '<div class=\"su-q\"><span class=\"su-ql\">' + q.n + '</span>' + outageSeg(p, q) + '</div>'; }).join('') + '</div>' : '') +"],
 # 6. Rof: uppsetningin bíður ef hún var opin.
 ["    var ev = activeEvent(), h = '<p class=\"banner\" role=\"note\"><strong>Bein hætta eða rýmingarfyrirmæli?</strong> Komið fólki í skjól. Hringið í 112 ef samband næst. Farangur má bíða.</p>';",
  "    var ev = activeEvent(), h = '<p class=\"banner\" role=\"note\"><strong>Bein hætta eða rýmingarfyrirmæli?</strong> Komið fólki í skjól. Hringið í 112 ef samband næst. Farangur má bíða.</p>';\n"
  "    if (setupOpen()) h += '<p class=\"note su-wait\" role=\"note\">Uppsetningin bíður og svörin eru vistuð. <a href=\"#byrja\">Halda áfram með uppsetninguna</a></p>';"],
 # 7. Meira: forsendur heimilisins og efnisútgáfan.
 ["      '<li><a href=\"#bok\"><strong>Bókin</strong><span>Gátlistarnir og það helsta sem þarf að kunna, til prentunar.</span></a></li>' +",
  "      '<li><a href=\"#bok\"><strong>Bókin</strong><span>Gátlistarnir og það helsta sem þarf að kunna, til prentunar.</span></a></li>' +\n"
  "      '<li><a href=\"#byrja\"><strong>Forsendur heimilisins</strong><span>' + (setupRaw() && setupRaw().d ? esc(setupSentenceNow()) : 'Virkja mitt viðbúnaðarkerfi: hverja, hvar og hve lengi.') + '</span></a></li>' +"],
 ["      '<p class=\"prose\">Útgáfa ' + VB.VERSION + '. ' + its.length + ' atriði",
  "      '<p class=\"prose\" id=\"ver\">Útgáfa ' + VB.VERSION + '. Efnisútgáfa ' + esc((SEED.efni || {}).v || 'óskráð') + '. ' + its.length + ' atriði"],
 # 8. Afrit þegar vistun bregst: textinn til að afrita ef niðurhal er ekki í boði.
 ["        else copyBox(data, 'Niðurhal er ekki í boði hér. Afritaðu textann og vistaðu hann sem ' + name);\n      }).catch(saveFailed);",
  "        else copyBox(data, 'Niðurhal er ekki í boði hér. Afritaðu textann og vistaðu hann sem ' + name);\n"
  "      }).catch(function (e) { if (noDownload(e && e.code)) copyBox(data, 'Niðurhal er ekki í boði hér. Afritaðu textann og vistaðu hann sem ' + name); else saveFailed(e); });"],
 # 9. Bókin: auðkenni á hverri línu og efnisútgáfan á forsíðu, neðst á hverri síðu og á síðunni sjálfri.
 ["          return '<tr><td class=\"bx\">' + box(st(it, c))", "          return '<tr data-id=\"' + esc(it.id) + '\"><td class=\"bx\">' + box(st(it, c))"],
 ["        return '<li>' + box(st(it, c)) + '<span class=\"ga\">'", "        return '<li data-id=\"' + esc(it.id) + '\">' + box(st(it, c)) + '<span class=\"ga\">'"],
 ["          return '<li>' + box(st(it, c)) + '<span class=\"tp\">'", "          return '<li data-id=\"' + esc(it.id) + '\">' + box(st(it, c)) + '<span class=\"tp\">'"],
 ["        return '<tr><td class=\"art\">' + art(it) + '</td><td class=\"nm\">' + esc(it.n) + '</td>' + (n ? ''",
  "        return '<tr data-id=\"' + esc(it.id) + '\"><td class=\"art\">' + art(it) + '</td><td class=\"nm\">' + esc(it.n) + '</td>' + (n ? ''"],
 ["'Prentað ' + esc(fmtDate(td)) + ' úr Viðbúnaðarkerfinu ' + VB.VERSION + '.</p>' +",
  "'Prentað ' + esc(fmtDate(td)) + ' úr Viðbúnaðarkerfinu ' + VB.VERSION + ', efnisútgáfa ' + esc(EFNI_V) + '. Nýjasta útgáfan: viðbúnaður.is.</p>' +"],
 ["'@page{size:A4;margin:14mm 14mm 17mm;@bottom-left{content:\"Viðbúnaðarbókin\";",
  "'@page{size:A4;margin:14mm 14mm 17mm;@bottom-left{content:\"Viðbúnaðarbókin, efnisútgáfa ' + EFNI_V + '\";"],
 ["'</style>\\n</head>\\n<body>\\n' + visual.sprite", "'</style>\\n</head>\\n<body data-efni=\"' + esc(EFNI_V) + '\">\\n' + visual.sprite"],
 ["'<style>' + b.css + BOOK_SCREEN_CSS + '</style><div class=\"bkroot\">'", "'<style>' + b.css + BOOK_SCREEN_CSS + '</style><div class=\"bkroot\" data-efni=\"' + esc(EFNI_V) + '\">'"],
 ["  var BOOK_REFS = ['1', '2', '11', '14', '15'];", "  var BOOK_REFS = ['1', '2', '11', '14', '15'];\n  var EFNI_V = (SEED.efni || {}).v || 'óskráð';"],
]
for old, new in PAIRS:
    n = s.count(old)
    if n != 1:
        sys.exit('p12_app: par fannst %d sinnum: %s' % (n, old[:120].replace('\n', ' ')))
    s = s.replace(old, new)
io.open(p, 'w', encoding='utf-8').write(s)
print('p12_app: %d pör, app.js %d bæti' % (len(PAIRS), len(s.encode('utf-8'))))
