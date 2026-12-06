/* Viðbúnaðarkerfið – kjarni. Hrein föll án DOM svo hægt sé að prófa þau sér. */
(function (root) {
  'use strict';

  var APP_ID = 'vidbunadarkerfid';
  var SCHEMA = 1;
  var VERSION = '0.15';

  var TIERS = [
    { id: 1, n: '72 klst.' },
    { id: 2, n: '2 vikur' },
    { id: 3, n: '3 mánuðir' },
    { id: 4, n: '1 ár+' }
  ];

  /* Hvað „lokið“ heitir eftir tegund og hvaða sönnun þarf (kafli 8 í rýni ChatGPT). */
  var TYPES = {
    'Birgðir': { done: 'Staðfest', proof: 'Raunmagn, eining, staður og nothæfi. Talið og dagsett.' },
    'Búnaður': { done: 'Prófað', proof: 'Próf í þeirri notkun sem treyst er á, með afköstum og aðföngum.' },
    'Færni': { done: 'Sýnt', proof: 'Nafngreint hlutverk, viðvera og dagsett sýning á verkinu.' },
    'Áætlun': { done: 'Æft', proof: 'Ábyrgðaraðili, gildar forsendur, aðgengilegt eintak og æfing með þeim sem framkvæma hana.' }
  };
  var TYPE_ORDER = ['Birgðir', 'Búnaður', 'Færni', 'Áætlun'];

  var STATUS = {
    ready: 'Tilbúið',
    have: 'Til, óprófað',
    partial: 'Í vinnslu eða til að hluta',
    review: 'Þarf yfirferð',
    gap: 'Vantar',
    unknown: 'Óyfirfarið',
    na: 'Á ekki við'
  };
  /* Röð í mælum, neðan frá. */
  var STATUS_ORDER = ['ready', 'have', 'partial', 'review', 'gap', 'unknown'];

  var DEFAULT_PLACES = [
    { id: 'A', n: 'Heimili (A)' },
    { id: 'BILL', n: 'Bíll' },
    { id: 'B', n: 'Móttökustaður (B)' },
    { id: 'C', n: 'Nærskjól (C)' },
    { id: 'LAN', n: 'Hjá öðrum (aðgangur)' }
  ];

  var ROLES = [
    { id: 'bg', n: 'Barnagæsla' },
    { id: 'sh', n: 'Samhæfing og skilaboð' },
    { id: 'ab', n: 'Akstur og burður' },
    { id: 'mg', n: 'Matargerð' },
    { id: 'vo', n: 'Vatnsöflun' },
    { id: 'vh', n: 'Viðhald og viðgerðir' },
    { id: 'sk', n: 'Skjól og gisting' },
    { id: 'sp', n: 'Skyndihjálp' }
  ];

  var SERVICES = [
    { id: 'rafmagn', n: 'Rafmagn' },
    { id: 'internet', n: 'Internet' },
    { id: 'simi', n: 'Sími og SMS' },
    { id: 'utvarp', n: 'FM-útvarp' },
    { id: 'hiti', n: 'Hitaveita' },
    { id: 'vatn', n: 'Kalt vatn' },
    { id: 'frav', n: 'Frárennsli' },
    { id: 'vegir', n: 'Vegir' }
  ];
  var SERVICE_STATES = [
    { id: '?', n: 'Óþekkt' },
    { id: 'e', n: 'Eðlileg' },
    { id: 's', n: 'Skert' },
    { id: 'o', n: 'Óörugg' },
    { id: 'u', n: 'Úti' }
  ];

  var MODES = [
    { id: 1, n: 'Einn fullorðinn með börnin' },
    { id: 2, n: 'Tveir fullorðnir' },
    { id: 3, n: 'Fleiri heimili og bíll' }
  ];

  /* Aðgerðablaðið „Þegar rafmagn fer“ (vinnublað 1 frá ChatGPT). */
  var STEPS = [
    { id: 's1', n: 'Fólkið fyrst: telja alla og skipta ábyrgð',
      d: 'Er einhver í hættu, slasaður eða kaldur? Hver er með hvert barn? Sá sem er einn með börn velur aðeins verk sem samræmast umönnun þeirra.' },
    { id: 's2', n: 'Finna ljós, pappírsblað og upplýsingar',
      d: 'Prófa FM-útvarp. Skrá hvað er vitað um rafmagn, internet, síma, hitaveitu og vatn. Merkja óstaðfestar upplýsingar.' },
    { id: 's3', n: 'Vernda vatn, lyf og mat',
      d: 'Halda kæli og frysti lokuðum. Telja öruggt vatn. Fylla hrein ílát ef vatnið er drykkjarhæft. Geyma vafasaman mat utan áætlunar.' },
    { id: 's4', n: 'Úthluta raforku og meta hitann',
      d: 'Prófa hleðslubanka og velja nauðsynlegt álag. Nota eldsneytisrafstöð aðeins í öruggri útiaðstöðu fjarri opum og loftinntökum.' },
    { id: 's5', n: 'Ákveða hvort dvelja eigi, færa sig í nærskjól eða fara á B',
      d: 'Staðfesta móttakanda og færð. Við yfirvofandi hættu má bregðast fyrr við. Rof sem varir lengur en þrjá daga kallar á nýtt mat.' },
    { id: 's6', n: 'Hefja sameiginlegan rekstur ef rofið stendur áfram',
      d: 'Fara yfir heilsu, hvíld, öryggi, næsta fund og hvaða birgðir eða hæfni vantar fyrir næsta tímabil.' }
  ];

  /* Verk sem koma til greina eftir því hverjir eru á staðnum. ok[i] á við MODES[i].
     Reglan: ekkert verk má krefjast þess að börn séu skilin eftir eftirlitslaus. */
  var WORKS = [
    { id: 'w1', n: 'Safna fólkinu saman, kveikja ljós og hlusta á FM-útvarp', ok: [1, 1, 1], why: ['', '', ''] },
    { id: 'w2', n: 'Telja vatn og fylla hrein ílát heima', ok: [1, 1, 1], why: ['Ef vatnið er drykkjarhæft og börnin eru með.', '', ''] },
    { id: 'w3', n: 'Tengja forgangsálag við hleðslubanka eða rafhlöðu', ok: [1, 1, 1], why: ['', '', ''] },
    { id: 'w4', n: 'Sækja vatn utan heimilis', ok: [0, 1, 1],
      why: ['Fellur út. Enginn getur gætt barnanna á meðan.', 'Annar sækir, hinn er hjá börnunum.', 'Skipta verkum milli heimila.'] },
    { id: 'w5', n: 'Gangsetja rafstöð', ok: [0, 1, 1],
      why: ['Fellur út. Verkið er unnið úti með báðar hendur og börnin væru eftirlitslaus.',
        'Aðeins úti, fjarri gluggum, dyrum og loftinntökum. Hinn er hjá börnunum.',
        'Aðeins úti, fjarri gluggum, dyrum og loftinntökum.'] },
    { id: 'w6', n: 'Elda úti á prímus eða gasgrilli', ok: [0, 1, 1],
      why: ['Fellur út nema börnin séu örugg í sjónmáli. Kaldur málsverður í staðinn.',
        'Annar eldar úti, hinn er hjá börnunum. Aldrei inni.',
        'Aldrei inni, í kjallara eða bílskúr.'] },
    { id: 'w7', n: 'Fara fótgangandi í nærskjól', ok: [1, 1, 1],
      why: ['Burðartaskan fer aðeins með ef hún tefur ekki för með börnin.', '', ''] },
    { id: 'w8', n: 'Hlaða aukafarmi í bíl', ok: [0, 1, 1],
      why: ['Fellur út. Aðeins fólk, bílstólar og burðartaska.', 'Annar hleður, hinn er hjá börnunum.', ''] },
    { id: 'w9', n: 'Aka á móttökustað B', ok: [1, 1, 1],
      why: ['Aðeins með börnin í réttum bílstólum og eftir að móttaka og færð eru staðfest.',
        'Staðfesta móttöku, færð og eldsneyti fyrst.',
        'Einn sinnir börnunum, annar staðfestir móttöku á B og kannar leiðir.'] },
    { id: 'w10', n: 'Sambandsfundur með öðrum heimilum', ok: [1, 1, 1],
      why: ['Aðeins ef börnin komast með á fundarstaðinn.', 'Annar fer, hinn er hjá börnunum.', ''] }
  ];

  var MONTHS = ['janúar', 'febrúar', 'mars', 'apríl', 'maí', 'júní', 'júlí', 'ágúst', 'september', 'október', 'nóvember', 'desember'];

  /* Skjöl í geymslunni. Hvert skjal er safn færslna {lykill: færsla} og hver færsla ber tímastimpil u. */
  function itemDocId(cat) { return 'i' + (cat < 10 ? '0' : '') + cat; }
  /* plans og orders (0.15): áætlanir úr reiknivélinni, pantanir og móttökur. Eldri útgáfur hunsa þau skjöl og eyða þeim ekki. */
  var DOC_IDS = ['meta', 'custom', 'people', 'events', 'bal', 'drills', 'moves', 'edits', 'plans', 'orders'];
  var NCATS = 15;
  (function () { for (var c = 1; c <= NCATS; c++) DOC_IDS.push(itemDocId(c)); })();

  function has(o, k) { return Object.prototype.hasOwnProperty.call(o, k); }
  function num(v) { var n = typeof v === 'number' ? v : parseFloat(String(v == null ? '' : v).replace(',', '.')); return isFinite(n) ? n : 0; }
  function pad2(n) { return (n < 10 ? '0' : '') + n; }
  function ymd(d) { d = d || new Date(); return d.getFullYear() + '-' + pad2(d.getMonth() + 1) + '-' + pad2(d.getDate()); }
  function assign(t) { for (var i = 1; i < arguments.length; i++) { var s = arguments[i]; if (s) for (var k in s) if (has(s, k)) t[k] = s[k]; } return t; }

  /* Íslensk fleirtala: 1, 21, 31 … (nema 11) taka eintölu. */
  function plural(n, one, many) { return (n % 10 === 1 && n % 100 !== 11) ? one : many; }
  function fmtNum(n, dec) {
    if (!isFinite(n)) return '';
    var f = dec == null ? (Math.abs(n) < 100 && n % 1 !== 0 ? 1 : 0) : dec;
    var s = n.toFixed(f).split('.');
    s[0] = s[0].replace(/\B(?=(\d{3})+(?!\d))/g, '.');
    return s.join(',');
  }

  /* ---------- Staða atriðis ---------- */

  function blankRec() { return { o: 'n', p: 'n', pd: null, q: null, un: '', pl: '', nt: '', rv: null, u: 0 }; }
  /* Valkvæð svið á færslu: qp {staður: magn}, tq eigið viðmið, wk eigin notkun á viku, pr forgangur 1–3,
     ov = 1 þegar notandi merkti sjálfur eftir að magn var skráð. */

  /* Hvaða merking er virk: n óyfirfarið, m vantar, p að hluta, h til, v staðfest/prófað, x á ekki við, u ónothæft, r þarf yfirferð. */
  function markOf(r) {
    if (!r || !r.o || r.o === 'n') return 'n';
    if (r.o === 'x') return 'x';
    if (r.p === 'u') return 'u';
    if (r.o === 'm') return 'm';
    if (r.o === 'p') return 'p';
    if (r.p === 'v') return 'v';
    if (r.p === 'r') return 'r';
    return 'h';
  }

  function statusOf(r, today) {
    var m = markOf(r);
    if (m === 'n') return 'unknown';
    if (m === 'x') return 'na';
    if (m === 'm' || m === 'u') return 'gap';
    if (m === 'p') return 'partial';
    if (m === 'r') return 'review';
    if (m === 'v') return (r.rv && today && r.rv < today) ? 'review' : 'ready';
    return 'have';
  }

  /* Ný færsla eftir að notandi ýtir á merkingu. Sama merking aftur hreinsar stöðuna.
     cur er merkingin sem notandinn sér núna. Hún getur vikið frá þeirri geymdu þegar skráð magn ræður stöðunni. */
  function applyMark(rec, v, today, now, cur) {
    var r = assign(blankRec(), rec || {});
    if (v !== 'n' && (cur != null ? cur : markOf(r)) === v) v = 'n';
    if (v === 'm') { r.o = 'm'; r.p = 'n'; r.pd = null; }
    else if (v === 'p') { r.o = 'p'; r.p = 'n'; r.pd = null; }
    else if (v === 'h') { r.o = 'h'; r.p = 'n'; r.pd = null; }
    else if (v === 'v') { r.o = 'h'; r.p = 'v'; r.pd = today; }
    else if (v === 'x') { r.o = 'x'; r.p = 'n'; r.pd = null; }
    else if (v === 'u') { r.o = 'h'; r.p = 'u'; r.pd = today; }
    else if (v === 'r') { r.o = 'h'; r.p = 'r'; }
    else { r.o = 'n'; r.p = 'n'; r.pd = null; }
    if (v !== 'h' && v !== 'v' && v !== 'r' && r.sd != null) r.sd = null;      /* hak úr gátlista fylgir aðeins því sem er til */
    r.ov = v === 'n' ? 0 : 1;
    r.u = now;
    return r;
  }

  function emptyCounts() { return { ready: 0, have: 0, partial: 0, review: 0, gap: 0, unknown: 0, na: 0, total: 0 }; }

  /* Samantekt fyrir valið þrep (þrepið nær líka yfir þau sem á undan koma). recOf(item) skilar færslu eða null. */
  function summarize(items, recOf, horizon, today) {
    var all = emptyCounts(), byCat = {}, rows = [];
    for (var i = 0; i < items.length; i++) {
      var it = items[i];
      if (it.t > horizon) continue;
      var r = recOf(it), st = statusOf(r, today);
      var c = byCat[it.c] || (byCat[it.c] = emptyCounts());
      c[st]++; c.total++; all[st]++; all.total++;
      rows.push({ it: it, st: st, pr: prOf(r) });
    }
    return { all: all, byCat: byCat, rows: rows };
  }

  function prOf(r) { var p = r ? num(r.pr) : 0; return p >= 1 && p <= 3 ? p : 0; }
  /* Það sem þarf athygli: eigin forgangur fyrst, þá göt, lægsta þrep og röð flokka.
     Óyfirfarið atriði kemst aðeins á listann ef það hefur forgang. */
  var ATTENTION_RANK = { gap: 0, partial: 1, unknown: 2, review: 3, have: 4 };
  function attention(rows) {
    var out = [];
    for (var i = 0; i < rows.length; i++) {
      var x = rows[i];
      if (has(ATTENTION_RANK, x.st) && (x.st !== 'unknown' || x.pr)) out.push(x);
    }
    out.sort(function (a, b) {
      return ((a.pr || 9) - (b.pr || 9)) || (ATTENTION_RANK[a.st] - ATTENTION_RANK[b.st]) || (a.it.t - b.it.t) || (a.it.c - b.it.c) || (a.it.id < b.it.id ? -1 : 1);
    });
    return out;
  }

  function isLitre(un) { return /^(l|ltr|lítr|litr)/i.test(String(un || '').trim()); }

  /* ---------- Nothæft drykkjarvatn ----------
     Ein skilgreining fyrir yfirlit, greiningu á hverjum stað, bók og áætlun (úttekt 6. desember, W1 og W2).
     Aðeins forði drykkjarvatns telst: sjálfgefið forði þarfarinnar „vatn“ í grunnlistanum (DRINK_STORE).
     Magn sem er merkt ónothæft þar sem það er telst ekki, og vatn til annarra nota (eldamennsku, þrifa) telst ekki til drykkjar.
     Hvort tveggja er áfram á skrá og er skilað sér: bad, badPlaces og other. Með opts.place er aðeins einn staður talinn. */
  var DRINK_STORE = ['V01-1-01'];
  /* Það sem tekur við þegar viðmið er talið í takmarkaðan fjölda daga (q[4]) en þrepið er lengra (úttekt D1). */
  var CAP_NEXT = { 'V01-1-01': 'staðfesta vatnsleið: ból, hreinsun og mæld afköst', 'X09-einnotableyjur': 'aðra lausn, til dæmis taubleyjur' };
  function capNote(it, ctx) {
    var q = it && it.q, H = num(ctx && ctx.days) || HORIZON_DAYS[0];
    if (!q || q[3] || !q[4] || H <= q[4]) return '';
    return 'Markmið fyrir ' + q[4] + ' daga. Dagana ' + (q[4] + 1) + ' til ' + H + ' þarf ' + (CAP_NEXT[it.id] || 'aðra leið') + '.';
  }
  function drinkWater(items, recOf, opts) {
    var store = (opts && opts.store) || DRINK_STORE, P = opts && opts.place;
    var out = { litres: 0, places: {}, bad: 0, badPlaces: {}, badNames: [], other: 0, otherNames: [], counted: false, gap: false };
    for (var i = 0; i < items.length; i++) {
      var it = items[i], r = recOf(it); if (!r) continue;
      var mk = markOf(r), q = qtyOf(r), pq, k, v;
      if (mk === 'x') continue;
      if (store.indexOf(it.id) < 0) {
        if (it.c !== 1 || it.k !== 'Birgðir' || q == null || mk === 'm' || mk === 'u' || !isLitre(r.un || unitOf(it, r))) continue;
        pq = placeQty(r); v = 0;
        for (k in pq) if (has(pq, k) && (!P || k === P) && !badAt(r, k)) v += num(pq[k]);
        if (v > 0) { out.other += v; out.otherNames.push(it.n); }
        continue;
      }
      if (q == null) { if (mk === 'm' || mk === 'u') out.gap = true; continue; }
      out.counted = true; pq = placeQty(r);
      for (k in pq) if (has(pq, k)) {
        v = num(pq[k]); if (!(v > 0) || (P && k !== P)) continue;
        if (badAt(r, k)) { out.bad += v; out.badPlaces[k] = (out.badPlaces[k] || 0) + v; if (out.badNames.indexOf(it.n) < 0) out.badNames.push(it.n); }
        else { out.litres += v; out.places[k] = (out.places[k] || 0) + v; }
      }
    }
    function r3(x) { return Math.round(x * 1000) / 1000; }
    out.litres = r3(out.litres); out.bad = r3(out.bad); out.other = r3(out.other);
    for (var a in out.places) if (has(out.places, a)) out.places[a] = r3(out.places[a]);
    for (var b in out.badPlaces) if (has(out.badPlaces, b)) out.badPlaces[b] = r3(out.badPlaces[b]);
    return out;
  }
  /* Vatnsdagar: nothæfir lítrar af drykkjarvatni deilt með 3 L á mann á dag (lágmarksviðmið Rauða krossins).
     Án opts.place er það sem er nothæft á öllum stöðum lagt saman; places segir hve mikið er á hverjum stað. */
  function waterDays(items, recOf, persons, today, opts) {
    var dw = drinkWater(items, recOf, opts), perDay = WATER_L * num(persons), out = { perDay: perDay, days: perDay > 0 ? dw.litres / perDay : null };
    for (var k in dw) if (has(dw, k)) out[k] = dw[k];
    return out;
  }

  /* Keðjan innan flokks: staða hvers undirflokks á völdu þrepi. Veikasti hlekkurinn ræður. */
  function chain(items, recOf, horizon, today, cat, groups) {
    var by = {};
    for (var i = 0; i < items.length; i++) {
      var it = items[i];
      if (it.c !== cat || it.t > horizon || !it.g) continue;
      var c = by[it.g] || (by[it.g] = emptyCounts());
      c[statusOf(recOf(it), today)]++; c.total++;
    }
    return groups.map(function (g) { return { id: g.id, n: g.n, short: g.short, k: by[g.id] || emptyCounts() }; });
  }

  /* Aðferðir til að gera vatn drykkjarhæft, óháð þrepi: 2 = tilbúin, 1 = til en óprófuð, 0 = engin. */
  var METHODS = [
    { id: 'suda', n: 'suða' }, { id: 'sia', n: 'síun' }, { id: 'efni', n: 'sótthreinsiefni' },
    { id: 'uv', n: 'útfjólublátt ljós' }, { id: 'eiming', n: 'eiming eða öfug osmósa' }
  ];
  function methods(items, recOf, today) {
    var best = {};
    for (var i = 0; i < items.length; i++) {
      var it = items[i];
      if (!it.meth) continue;
      var st = statusOf(recOf(it), today);
      var r = st === 'ready' ? 2 : (st === 'have' || st === 'partial' || st === 'review') ? 1 : 0;
      if (r > (best[it.meth] || 0)) best[it.meth] = r;
    }
    return METHODS.map(function (m) { return { id: m.id, n: m.n, rank: best[m.id] || 0 }; });
  }


  /* ---------- Viðmið um magn og samanburður við það sem er til ----------
     Viðmið atriðis: q = [tala, á hvern, eining, fastir dagar, hámarksdagar].
     Á hvern: h heimili, p mann, a fullorðinn, b barn; pd, ad, bd og hd eru á dag og margfaldast með dagafjölda þrepsins.
     ed er matur á dag: á fullorðinn, og barn telst hluti af fullorðnum (ctx.cf, sjálfgefið 0,7). */
  var HORIZON_DAYS = [3, 14, 90, 365];
  var KCAL_DAY = 2100, KCAL_WORK = 3000, CHILD_FACTOR = 0.7, MEAL_KCAL = 700, WATER_L = 3;
  /* Reikniviðmið um orku á fullorðinn á dag: tala heimilisins ef hún er skráð (ctx.kc), annars 2.100 kcal. */
  function kcalDay(ctx) { var k = ctx ? num(ctx.kc) : 0; return k >= 800 && k <= 6000 ? Math.round(k) : KCAL_DAY; }
  var PER_TEXT = { h: 'á heimili', p: 'á mann', a: 'á fullorðinn', b: 'á barn', pd: 'á mann á dag', ad: 'á fullorðinn á dag', bd: 'á barn á dag', hd: 'á heimili á dag', ed: 'á fullorðinn á dag' };

  function fmtQty(n) {
    if (!isFinite(n)) return '';
    var a = Math.abs(n), d = a >= 100 || n % 1 === 0 ? 0 : a >= 10 ? 1 : 2;
    var s = n.toFixed(d);
    if (d) s = s.replace(/0+$/, '').replace(/\.$/, '');
    var p = s.split('.');
    p[0] = p[0].replace(/\B(?=(\d{3})+(?!\d))/g, '.');
    return p.join(',');
  }
  function roundUp(x) { if (x <= 0) return 0; return x < 10 ? Math.ceil(x * 10 - 1e-9) / 10 : Math.ceil(x - 1e-9); }
  function isDaily(per) { return per.length === 2; }

  function childFactor(ctx) { var f = ctx ? ctx.cf : null; f = (f == null || f === '') ? CHILD_FACTOR : num(f); return f > 0 && f <= 1.5 ? f : CHILD_FACTOR; }
  /* Fullorðinsígildi í mat: barn telst hluti af fullorðnum. */
  function eaters(ctx) { return num(ctx && ctx.ad) + num(ctx && ctx.ch) * childFactor(ctx); }
  /* Samsetning hópsins: einingar leggjast saman. as er fjöldi fullorðinna sem þurfa aðstoð, aldrei fleiri en fullorðnir í einingunni. */
  function groupTotals(units) {
    var t = { ad: 0, ch: 0, as: 0 };
    (units || []).forEach(function (u) {
      var ad = Math.max(0, Math.round(num(u.ad))), ch = Math.max(0, Math.round(num(u.ch)));
      t.ad += ad; t.ch += ch; t.as += Math.min(ad, Math.max(0, Math.round(num(u.as))));
    });
    return t;
  }
  /* Hverjir bera verkin: fullorðnir sem þurfa ekki aðstoð. Börn og þeir sem þurfa aðstoð þurfa umönnun. */
  function workforce(ad, ch, as) {
    ad = Math.max(0, num(ad)); ch = Math.max(0, num(ch)); as = Math.min(ad, Math.max(0, num(as)));
    return { able: ad - as, care: ch + as };
  }
  function baseOf(per, ctx) {
    var c = per.charAt(0), ad = num(ctx && ctx.ad), ch = num(ctx && ctx.ch);
    return c === 'h' ? 1 : c === 'p' ? ad + ch : c === 'a' ? ad : c === 'e' ? eaters(ctx) : ch;
  }
  function spanDays(it, ctx) {
    var days = num(ctx && ctx.days) || HORIZON_DAYS[0], q = it && it.q;
    if (q) { if (q[3]) days = q[3]; else if (q[4]) days = Math.min(days, q[4]); }
    return days;
  }
  /* sh: fjöldi aðskilinna nota sem eyða hvert sínu af sama forða. Vikunotkunin gildir þá um hvert þeirra. */
  function sepUses(r) { var n = r ? Math.round(num(r.sh)) : 0; return n >= 2 && n <= 4 ? n : 1; }
  function ownRate(r) { return (r && r.wk != null && r.wk !== '' && num(r.wk) > 0) ? num(r.wk) / 7 * sepUses(r) : null; }
  /* Það sem hópurinn notar á dag: eigin vikunotkun ef hún er skráð, annars dagsviðmið listans. null ef hvorugt er til. */
  function dailyNeed(it, ctx, r) {
    var own = ownRate(r); if (own != null) return own;
    var q = it && it.q; if (!q || !isDaily(q[1])) return null;
    var base = baseOf(q[1], ctx);
    return base ? num(q[0]) * base : null;
  }
  /* Viðmið fyrir þetta heimili á völdu þrepi. ctx = {ad, ch, days, cf}. Eigið viðmið gengur fyrir, þá eigin vikunotkun, þá listinn.
     null ef ekkert viðmið er til eða fjöldann vantar. */
  function target(it, ctx, r) {
    if (r && r.tq != null && r.tq !== '') return num(r.tq);
    var own = ownRate(r); if (own != null) return roundUp(own * spanDays(it, ctx));
    var q = it && it.q; if (!q) return null;
    var base = baseOf(q[1], ctx);
    if (!base) return null;
    return roundUp(num(q[0]) * base * (isDaily(q[1]) ? spanDays(it, ctx) : 1));
  }
  /* Viðmiðið í orðum, óháð heimili: „500 g á mann á dag“. */
  function targetText(it) {
    var q = it && it.q; if (!q) return '';
    var n = num(q[0]), un = q[2];
    if (n < 1 && un === 'kg') { n = n * 1000; un = 'g'; }
    else if (n < 1 && un === 'L') { n = n * 1000; un = 'ml'; }
    return fmtQty(Math.round(n * 1000) / 1000) + ' ' + un + ' ' + PER_TEXT[q[1]] + (q[3] ? ' í ' + q[3] + ' daga' : q[4] ? ', talið í mest ' + q[4] + ' daga' : '');
  }
  function unitOf(it, r) { return (it && it.q && it.q[2]) || (it && it.un) || (r && r.un) || ''; }

  /* Magn eftir stöðum. Eldri færslur höfðu eitt magn og einn stað. */
  function placeQty(r) {
    if (!r) return {};
    if (r.qp && typeof r.qp === 'object') return r.qp;
    var o = {};
    if (r.q != null && r.q !== '') o[r.pl || 'A'] = num(r.q);
    return o;
  }
  /* Staðirnir þar sem atriðið er: þar sem magn er skráð, annars sá staður sem valinn var á atriðinu. */
  function placesOf(r) {
    if (!r) return [];
    var pq = placeQty(r), out = [];
    for (var k in pq) if (has(pq, k) && num(pq[k]) > 0) out.push(k);
    if (!out.length && r.pl && qtyOf(r) == null) out.push(r.pl);
    return out;
  }
  function qtyOf(r) {
    if (!r) return null;
    if (r.qp && typeof r.qp === 'object') {
      var s = 0, any = false;
      for (var k in r.qp) if (has(r.qp, k)) { s += num(r.qp[k]); any = true; }
      return any ? Math.round(s * 1000) / 1000 : null;
    }
    return (r.q == null || r.q === '') ? null : num(r.q);
  }
  /* Færsla með magni breytt í færslu með nýju magni á einum stað. Skráð magn tekur við af handmerkingu. */
  function setPlaceQty(rec, place, value, unit) {
    var r = assign(blankRec(), rec || {}), qp = assign({}, placeQty(r));
    var before = num(qp[place]);
    if (value === '' || value == null) delete qp[place]; else qp[place] = Math.max(0, num(value));
    if (r.bp && r.bp[place] && (!(num(qp[place]) > 0) || !(before > 0))) r = setBad(r, place, false);   /* ekkert þar lengur, eða nýtt magn á tómum stað */
    if (r.vp && r.vp[place] && num(qp[place]) !== before) r = setVerified(r, place, false);               /* ný tala er óstaðfest þar til hún er staðfest */
    var any = false; for (var k in qp) if (has(qp, k)) any = true;
    r.qp = any ? qp : null; r.pl = '';
    r.q = any ? qtyOf({ qp: qp }) : null;
    if (unit && !r.un) r.un = unit;
    r.ov = 0;
    return r;
  }

  /* ---------- Nýtanlegt magn ----------
     Ein regla fyrir stöðu, greiningu, innkaup, samantekt og prent: skráð magn telst, nema það sé merkt ónothæft.
     Merkingin er annaðhvort á atriðinu öllu (u) eða á einum stað (bp). Skráða magnið stendur áfram í eignayfirlitinu. */
  function badAt(r, P) { return !!r && (markOf(r) === 'u' || !!(r.bp && r.bp[P])); }
  function usableAt(r, P) { return badAt(r, P) ? 0 : atPlace(r, P); }
  function usableQty(r) {
    var q = qtyOf(r); if (q == null) return null;
    if (markOf(r) === 'u') return 0;
    if (!r.bp) return q;
    var pq = placeQty(r), s = 0;
    for (var k in pq) if (has(pq, k) && !r.bp[k]) s += num(pq[k]);
    return Math.round(s * 1000) / 1000;
  }
  function setBad(rec, place, on) {
    var r = assign(blankRec(), rec || {}), bp = assign({}, r.bp || {}), any = false, k;
    if (on) bp[place] = 1; else delete bp[place];
    for (k in bp) if (has(bp, k)) any = true;
    r.bp = any ? bp : null;
    return r;
  }

  /* Staðfesting á einum stað (vp), fyrir atriði sem eru talin á hverjum stað fyrir sig (pp): ból og mæld afköst.
     Staðfesting á einum stað segir ekkert um annan. Dagsetningin er geymd með. */
  function setVerified(rec, place, on, today) {
    var r = assign(blankRec(), rec || {}), vp = assign({}, r.vp || {}), any = false, k;
    if (on) vp[place] = today || 1; else delete vp[place];
    for (k in vp) if (has(vp, k)) any = true;
    r.vp = any ? vp : null;
    return r;
  }
  function verifiedAt(r, P, today) { return !!(r && r.vp && r.vp[P]) && !(r.rv && today && r.rv < today); }
  /* 2 staðfest hér, 1 skráð hér en óstaðfest, 0 ekki hér, -1 ekkert skráð, -2 til en óstaðsett, null á ekki við.
     Eldri færsla án talna: merking á atriðinu gildir aðeins á þeim eina stað sem það var sett á. */
  function ppRank(r, P, today) {
    if (!r) return -1;
    var mk = markOf(r);
    if (mk === 'x') return null;
    if (qtyOf(r) == null) {
      if (mk === 'n') return -1;
      if (mk === 'm' || mk === 'u') return 0;
      if (!r.pl) return -2;
      if (r.pl !== P) return 0;
      return statusOf(r, today) === 'ready' ? 2 : 1;
    }
    if (!(atPlace(r, P) > 0) || badAt(r, P)) return 0;
    return verifiedAt(r, P, today) ? 2 : 1;
  }

  /* Virk færsla: þegar bæði viðmið og skráð magn liggja fyrir ræður nýtanlega magnið stöðunni,
     nema notandinn hafi merkt sjálfur eftir að magnið var skráð (ov). Án viðmiðs telst skráð magn „til“.
     Ef allt skráð magn er merkt ónothæft þar sem það er, er atriðið ónothæft. */
  function effRec(it, r, ctx) {
    if (!r) return r;
    var q = qtyOf(r), mk = markOf(r);
    if (q == null || mk === 'x' || mk === 'u') return r;
    var uq = usableQty(r);
    if (q > 0 && uq <= 0) return assign({}, r, { o: 'h', p: 'u' });
    if (it && it.pp) {                          /* talið á hverjum stað: tilbúið þegar hver staður með tölu er staðfestur */
      var pq = placeQty(r), any = false, all = true, k;
      for (k in pq) if (has(pq, k) && num(pq[k]) > 0) { any = true; if (!(r.vp && r.vp[k])) all = false; }
      return any ? assign({}, r, { o: 'h', p: all ? 'v' : 'n' }) : assign({}, r, { o: 'm', p: 'n' });
    }
    if (r.ov) return r;
    var T = target(it, ctx, r);
    if (T == null || T <= 0) return ((mk === 'n' || mk === 'm') && uq > 0) ? assign({}, r, { o: 'h', p: 'n' }) : r;
    if (uq <= 0) return assign({}, r, { o: 'm', p: 'n' });
    if (uq < T) return assign({}, r, { o: 'p', p: 'n' });
    if (mk === 'v' || mk === 'r') return r;
    return assign({}, r, { o: 'h', p: 'n' });
  }

  /* ---------- Gátlistar: stutta leiðin ----------
     Lína í gátlista er atriði úr listanum, og hak er merkingin „til“ á sömu færslu og alls staðar annars staðar.
     Á birgðum sem eyðast á dag geymir færslan líka sd: dagana sem notandinn hefur hakað við að magnið dugi í.
     Talið magn gengur alltaf fyrir hakinu. Hak er mat en ekki talning og gefur enga daga í greiningunni. */
  function quickDaily(it) { return !!(it && it.q && isDaily(it.q[1])); }
  /* Línur um börn falla út þegar hópurinn er skráður og engin börn eru í honum. */
  function quickKeep(it, ctx) {
    if (!it) return false;
    var known = ctx && (num(ctx.ad) + num(ctx.ch) > 0);
    return !(known && !num(ctx.ch) && (it.c === 9 || (it.q && it.q[1].charAt(0) === 'b')));
  }
  function quickList(ids, byId, ctx) {
    var out = [];
    (ids || []).forEach(function (id) { var it = byId(id); if (quickKeep(it, ctx)) out.push(it); });
    return out;
  }
  /* Birgðir þreps: það sem eyðist á dag, frá og með þrepi atriðisins. */
  function quickStock(quick, byId, tier, ctx) {
    return quickList((quick && quick.stock) || [], byId, ctx).filter(function (it) { return it.t <= tier; });
  }
  /* Línur þreps. all er listinn í heild: birgðir og svo búnaður og ráðstafanir sem raðað er á þrepið.
     Á fyrsta þrepi fara tíu atriði fremst (first), og stock og gear eru það sem þá er eftir. */
  function quickLines(quick, byId, tier, ctx) {
    var stock = quickStock(quick, byId, tier, ctx), gear = quickList(((quick && quick.gear) || {})[tier] || [], byId, ctx), all = stock.concat(gear);
    var want = {}, first = [];
    if (tier === 1) ((quick && quick.first) || []).forEach(function (x) { want[x.id] = 1; });
    ((quick && quick.first) || []).forEach(function (x) { if (want[x.id]) all.forEach(function (it) { if (it.id === x.id) first.push(it); }); });
    function rest(it) { return !want[it.id]; }
    return { first: first, stock: stock.filter(rest), gear: gear.filter(rest), all: all };
  }
  /* Magn í gátlista og bók: heilar tölur þar sem einingin er stykki, og grömm eða millilítrar undir einum. */
  var WHOLE_UNITS = { 'stk.': 'stk.', 'sett': 'sett', 'kort': 'kort', 'leyfi': 'leyfi', 'rúllur': 'rúlla', 'pakkar': 'pakki', 'pör': 'par', 'máltíðir': 'máltíð', 'dagskammtar': 'dagskammtur' };
  function quickQty(T, un) {
    if (T == null || T === '' || !isFinite(T)) return '';
    T = num(T); un = un || '';
    if (WHOLE_UNITS[un]) { T = Math.ceil(T - 1e-9); un = plural(T, WHOLE_UNITS[un], un); }
    else if (T > 0 && T < 1 && (un === 'kg' || un === 'L')) { T = Math.round(T * 1000); un = un === 'kg' ? 'g' : 'ml'; }
    return fmtQty(T) + (un ? ' ' + un : '');
  }
  /* Staða línu. st: on komið, part að hluta eða fyrir færri daga en þrepið, off ekki komið, na á ekki við.
     via er qty þegar talið magn ræður, og days eru dagarnir sem hakað er við þegar þeir ná ekki þrepinu. */
  function quickState(it, r, ctx, today) {
    var mk = markOf(r);
    if (mk === 'x') return { st: 'na' };
    if (qtyOf(r) != null) {
      var s = statusOf(effRec(it, r, ctx), today);
      return { st: s === 'ready' || s === 'have' || s === 'review' ? 'on' : s === 'partial' ? 'part' : 'off', via: 'qty' };
    }
    if (mk === 'h' || mk === 'v' || mk === 'r') {
      if (quickDaily(it) && num(r.sd) > 0 && num(r.sd) < spanDays(it, ctx)) return { st: 'part', days: num(r.sd) };
      return { st: 'on' };
    }
    return { st: mk === 'p' ? 'part' : 'off' };
  }
  /* Hak sett eða tekið af. Skilar nýrri færslu, eða null þegar talið magn ræður: þá breytir hakið engu.
     place er staðurinn sem ómerkt atriði fer á, svo það teljist einhvers staðar. */
  function quickTick(it, rec, ctx, on, today, now, place) {
    var r = assign(blankRec(), rec || {});
    if ((it && it.pp) || qtyOf(r) != null) return null;
    if (on) {
      if (markOf(r) !== 'v') { r.p = 'n'; r.pd = null; }
      r.o = 'h';
      if (quickDaily(it)) r.sd = Math.max(num(r.sd), spanDays(it, ctx));
      if (!r.pl && place) r.pl = place;
      r.ov = 1;
    } else { r.o = 'n'; r.p = 'n'; r.pd = null; r.sd = null; r.ov = 0; }
    r.u = now;
    return r;
  }
  /* Hve margar línur eru komnar. Það sem á ekki við telst ekki með. */
  function quickCount(list, rawOf, ctx, today) {
    var k = { on: 0, part: 0, off: 0, n: 0 };
    (list || []).forEach(function (it) { var s = quickState(it, rawOf(it), ctx, today).st; if (s === 'na') return; k[s]++; k.n++; });
    return k;
  }

  /* ---------- Útgáfa 0.12: fyrsta uppsetning heimilis og eitt næsta verk ----------
     Svörin eru forsendur, ekki staðfesting. Ekkert hér gefur birgðir, daga eða getu á stað. */
  /* Hvað virkar á stað þegar rafmagn fer: p virkar og hefur verið prófað, e á að virka en er óprófað, n virkar ekki, '' óþekkt. */
  var OUTAGE_Q = [
    { k: 'ow', n: 'Vatn', t: { '': 'Staðfestu hvaða vatn er aðgengilegt %s þegar rafmagn fer', e: 'Prófaðu vatnið %s án rafmagns', n: 'Ákveddu hvaðan vatn kemur %s þegar rafmagn fer' } },
    { k: 'oh', n: 'Hiti', t: { '': 'Staðfestu hvaða hiti er %s þegar rafmagn fer', e: 'Prófaðu upphitun %s án rafmagns', n: 'Ákveddu hvernig fólki er haldið heitu %s án rafmagns' } },
    { k: 'oe', n: 'Rafmagn eða hleðsla', t: { '': 'Staðfestu hvort rafmagn eða hleðsla fæst %s í rofi', e: 'Prófaðu varaafl eða hleðslu %s' } }
  ];
  var OUTAGE_V = [['p', 'Virkar, prófað'], ['e', 'Á að virka, óprófað'], ['n', 'Virkar ekki'], ['', 'Veit ekki']];
  /* „heima“ fyrir A, „á B“ fyrir sjálfgefna staði, annars heitið sjálft. */
  function placeAt(p) {
    if (!p) return '';
    if (p.id === 'A') return 'heima';
    var d = DEFAULT_PLACES.filter(function (x) { return x.id === p.id; })[0];
    return 'á ' + (!p.n || (d && d.n === p.n) ? p.id : '„' + p.n + '“');
  }
  function outageVal(v) { return v === 'p' || v === 'e' || v === 'n' ? v : ''; }
  /* Verk um athugun á stöðum: óþekkt, óprófað eða vantar. Það sem hefur verið prófað og virkar gefur ekkert verk. */
  function placeTasks(places) {
    var out = [];
    OUTAGE_Q.forEach(function (q, qi) {
      (places || []).forEach(function (p) {
        var v = outageVal(p[q.k]), t = q.t[v];
        if (v === 'p' || !t) return;
        out.push({ id: 'pl:' + p.id + ':' + q.k, kind: 'place', place: p.id, q: q.k, v: v, qi: qi, text: t.replace('%s', placeAt(p)) });
      });
    });
    return out;
  }
  /* Eitt næsta verk í senn. Á fyrsta þrepi ganga tíu atriði fyrst fyrir. Á lengri þrepum ræður geta staðanna mestu,
     svo vatn og hiti á stöðum koma fyrst. opt: { tier, places, first, needs, rest, stateOf(it), skip: {id: 1} } */
  function nextTasks(opt) {
    var skip = (opt && opt.skip) || {}, stateOf = opt.stateOf, out = [], seen = {};
    function items(list, why) {
      return (list || []).filter(function (it) { var s = stateOf(it); return s !== 'on' && s !== 'na'; })
        .map(function (it) { return { id: 'it:' + it.id, kind: 'item', it: it, why: why }; });
    }
    var pl = placeTasks(opt.places), core = pl.filter(function (t) { return t.q !== 'oe'; }), power = pl.filter(function (t) { return t.q === 'oe'; });
    var first = items(opt.first, 'first'), needs = items(opt.needs, 'need'), rest = items(opt.rest, 'rest');
    var order = num(opt.tier) > 1 ? core.concat(needs, first, power, rest) : first.concat(needs, core, power, rest);
    order.forEach(function (t) { if (!seen[t.id] && !skip[t.id]) { seen[t.id] = 1; out.push(t); } });
    return out;
  }
  /* Forsendurnar í einni setningu. o: { ad, ch, ag: { u, y, e }, places: [{id, n}], tier, sc, dv } */
  var SCEN_WORDS = { raf: 'rafmagn', net: 'net', vat: 'vatn', adf: 'aðföng' };
  var TIER_WORDS = ['fyrstu þrír dagarnir', 'tvær vikur', 'þrír mánuðir', 'ár og lengur'];
  function joinIs(a) { return a.length < 2 ? a.join('') : a.slice(0, -1).join(', ') + ' og ' + a[a.length - 1]; }
  function setupSentence(o) {
    var parts = [], who = [], ag = o.ag || {}, banded = ag.u != null || ag.y != null || ag.e != null;
    if (o.ad != null) who.push(num(o.ad) + ' ' + plural(num(o.ad), 'fullorðinn', 'fullorðnir'));
    if (banded) {
      [['u', 'ungbarn', 'ungbörn'], ['y', 'ungt barn', 'ung börn'], ['e', 'eldra barn', 'eldri börn']].forEach(function (b) {
        var n = num(ag[b[0]]); if (n > 0) who.push(n + ' ' + plural(n, b[1], b[2]));
      });
    } else if (o.ch != null && num(o.ch) > 0) who.push(num(o.ch) + ' ' + plural(num(o.ch), 'barn', 'börn'));
    parts.push(who.length ? joinIs(who) : 'Fjöldi óákveðinn');
    var pl = (o.places || []).map(function (p) { return p.id === 'A' || p.id === 'B' || p.id === 'C' ? p.id : p.n || p.id; });
    if (pl.length) parts.push(joinIs(pl));
    if (o.tier >= 1 && o.tier <= 4) parts.push(TIER_WORDS[o.tier - 1]);
    var sc = String(o.sc || '').split(' ').filter(function (x) { return SCEN_WORDS[x]; }).map(function (x) { return SCEN_WORDS[x]; });
    var dv = { h: 'dvöl heima', b: 'brottför', hb: 'dvöl heima eða brottför' }[o.dv] || '';
    if (sc.length || dv) parts.push((sc.length ? joinIs(sc) + ' ' + (sc.length > 1 ? 'rofin' : sc[0] === 'net' || sc[0] === 'vatn' || sc[0] === 'rafmagn' ? 'rofið' : 'rofin') : '') + (sc.length && dv ? ', ' : '') + dv);
    return parts.join(' · ') + '.';
  }
  /* Börn eftir aldursbilum: summa þeirra bila sem eru skráð, null ef ekkert er skráð. */
  function bandTotal(ag) {
    ag = ag || {}; var any = false, n = 0;
    ['u', 'y', 'e'].forEach(function (k) { if (ag[k] != null && ag[k] !== '') { any = true; n += Math.max(0, Math.round(num(ag[k]))); } });
    return any ? n : null;
  }

  /* Samanburður: það sem er til á móti viðmiði, fyrir öll atriði á þrepinu. rawOf(it) skilar geymdri færslu.
     q er skráð magn, use nýtanlegt magn, og miss það sem vantar upp á viðmiðið af nýtanlegu magni. */
  function compare(items, rawOf, ctx, horizon, today) {
    var out = [];
    for (var i = 0; i < items.length; i++) {
      var it = items[i]; if (it.t > horizon) continue;
      var r = rawOf(it), T = target(it, ctx, r), q = qtyOf(r), use = usableQty(r), st = statusOf(effRec(it, r, ctx), today);
      var miss = T != null ? Math.max(0, Math.round((T - (use || 0)) * 1000) / 1000) : null;
      if (st === 'ready' || st === 'have' || st === 'review') { if (T == null || q == null) miss = T != null ? 0 : null; }
      out.push({ it: it, T: T, q: q, use: use, miss: miss, st: st, un: unitOf(it, r) });
    }
    return out;
  }
  /* Það sem vantar upp á í birgðum og búnaði: göt og hlutabirgðir. Óyfirfarin atriði eru óvissa, ekki innkaup. */
  function shortfalls(rows) {
    return rows.filter(function (x) {
      return (x.st === 'gap' || x.st === 'partial') && (x.it.k === 'Birgðir' || x.it.k === 'Búnaður');
    });
  }
  /* Orka í einni einingu af mat. Atriði með orkugildi í listanum, og matur sem er talinn í máltíðum: þriðjungur úr 2.100 kcal degi. */
  function kcalOf(it, r) {
    if (it.kc) return it.kc;
    return (it.c === 2 && it.k === 'Birgðir' && /^máltíð/i.test(String(unitOf(it, r)).trim())) ? MEAL_KCAL : 0;
  }
  /* Orka í skráðum, nýtanlegum geymslumat og hve lengi hún dugar hópnum. persons er fjöldi fullorðinsígilda, kc reikniviðmið á dag.
     lost er orkan í því sem er skráð en merkt ónothæft. */
  function foodDays(items, rawOf, persons, kc) {
    var kcal = 0, lost = 0, n = 0;
    for (var i = 0; i < items.length; i++) {
      var it = items[i], r = rawOf(it), k = kcalOf(it, r); if (!k) continue;
      var q = qtyOf(r); if (!q || markOf(r) === 'x') continue;
      var u = usableQty(r);
      n++; kcal += u * k; lost += (q - u) * k;
    }
    var per = (num(kc) > 0 ? num(kc) : KCAL_DAY) * num(persons);
    return { kcal: kcal, lost: lost, counted: n, days: per > 0 ? kcal / per : null };
  }
  /* Karfan: orkan sem fæst ef öll viðmið þrepsins um mat eru fyllt. rawOf má sleppa og þá gildir listinn óbreyttur.
     Tilbúnar máltíðir eru taldar sér: þær eru viðbót fyrir fyrstu dagana, ekki hluti af daglegri geymsluvöru. */
  function basket(items, ctx, hz, rawOf) {
    var days = HORIZON_DAYS[hz - 1], c = assign({}, ctx, { days: days }), kcal = 0, meals = 0, n = 0, eat = eaters(c);
    for (var i = 0; i < items.length; i++) {
      var it = items[i]; if (it.t > hz) continue;
      var r = rawOf ? rawOf(it) : null; if (r && markOf(r) === 'x') continue;
      var k = kcalOf(it, r); if (!k) continue;
      var T = target(it, c, r); if (T == null) continue;
      kcal += T * k; n++; if (!it.kc) meals += T * k;
    }
    var div = eat * days;
    return { days: days, n: n, kcal: Math.round(kcal), meals: Math.round(meals), staple: Math.round(kcal - meals),
      perDay: div ? kcal / div : null, staplePerDay: div ? (kcal - meals) / div : null };
  }
  /* Daglegt uppgjör á vatni: afgangur fyrri dags, plús innflæði dagsins, mínus dagsþörf. Ein lína á dag þar til skortur verður. */
  function waterLedger(stock, inflow, need, max) {
    var out = [], left = num(stock), i;
    for (i = 1; i <= (max || 14); i++) {
      var have = left + num(inflow);
      if (have < num(need) - 1e-9) { out.push({ day: i, left: Math.round(have * 100) / 100, short: true }); break; }
      left = have - num(need); out.push({ day: i, left: Math.round(left * 100) / 100, short: false });
    }
    return out;
  }
  function csvCell(v) { var s = String(v == null ? '' : v); return /[";\n]/.test(s) ? '"' + s.replace(/"/g, '""') + '"' : s; }
  function csv(rows) { return '﻿' + rows.map(function (r) { return r.map(csvCell).join(';'); }).join('\r\n') + '\r\n'; }

  /* ---------- Breytingar notandans á grunnlistanum ----------
     Grunnlistinn er óbreyttur í kerfinu. Breytingar eru geymdar sér, aðeins þau svið sem víkja frá honum,
     svo upprunalegi textinn er alltaf til og uppfærslur á listanum skila sér í það sem ekki var hreyft við. */
  var EDIT_FIELDS = ['n', 'm', 'v', 't', 'k', 'c', 'g', 'kc'];
  function sameQ(a, b) { return JSON.stringify(a || []) === JSON.stringify(b || []); }
  function mergeItem(base, e) {
    if (!e || e.x) return base;
    var it = assign({}, base), ch = false;
    EDIT_FIELDS.forEach(function (f) { if (has(e, f) && e[f] != null && e[f] !== base[f]) { it[f] = e[f]; ch = true; } });
    if (has(e, 'q') && e.q && !sameQ(e.q, base.q)) { if (e.q.length) it.q = e.q.slice(); else delete it.q; ch = true; }
    if (!ch) return base;
    it.ed = 1;
    if (it.c !== base.c) it.c0 = base.c;     /* staðan er áfram geymd með upprunalega flokknum */
    return it;
  }
  /* Breytingafærsla eftir að eitt svið er vistað. Svið sem er eins og í grunnlistanum fellur út. null ef ekkert víkur frá honum. */
  function setEdit(base, e, field, value) {
    var out = assign({}, e || {}), k, any = false;
    delete out.x; delete out.u;
    if (field === 'q') { if (sameQ(value, base.q)) delete out.q; else out.q = value && value.length ? value : []; }
    else if (value == null || value === base[field] || (value === '' && !base[field])) delete out[field];
    else out[field] = value;
    if (field === 'c') { if (has(out, 'c')) out.g = ''; else delete out.g; }   /* nýr flokkur: undirflokkur er valinn upp á nýtt */
    for (k in out) if (has(out, k)) any = true;
    return any ? out : null;
  }

  /* ---------- Hvað brestur fyrst? ----------
     Hver nauðsyn er metin á einum stað, eins og allur hópurinn dvelji þar: hve marga daga dugar það sem er þar núna.
     st: ok dugar út þrepið, untested myndi duga en byggir á óprófuðu eða óstaðfestu, short þrýtur innan þrepsins, none vantar,
     unknown ótalið eða óyfirfarið. Aðeins það sem er staðfest gefur daga: óstaðfest leið lengir aldrei þekkta endingu.
     Skráð, nýtanlegt magn er staðreyndin sem talið er með. Það sem er merkt ónothæft telst ekki, og það sem á ekki við er ekki með.
     Eldsneyti telst aðeins með tæki sem brennir því og er á staðnum (pairs). Sami forði í tveimur nauðsynjum er ein birgðatala.
     Vatn umfram geymt vatn telst aðeins þegar ból, hreinsun og mæld afköst í lítrum á dag eru öll staðfest á sama stað (src, cap). */
  function atPlace(r, P) { var pq = placeQty(r); return has(pq, P) ? num(pq[P]) : 0; }
  /* 2 staðfest á staðnum, 1 til þar en óprófað, 0 ekki þar eða ónothæft þar, -1 óyfirfarið, -2 til en óstaðsett, null á ekki við. */
  function presence(it, raw, ctx, P, today) {
    if (it && it.pp) return ppRank(raw, P, today);
    var st = statusOf(effRec(it, raw, ctx), today);
    if (st === 'na') return null;
    if (st === 'unknown') return -1;
    if (st === 'gap') return 0;
    var ps = placesOf(raw);
    if (!ps.length) return -2;
    if (ps.indexOf(P) < 0 || badAt(raw, P)) return 0;
    return st === 'ready' ? 2 : 1;
  }
  var PRES_ORDER = [2, 1, -2, -1, 0];
  function better(a, b) { return b === null || PRES_ORDER.indexOf(a) < PRES_ORDER.indexOf(b); }
  function dayWord(n) { return n + ' ' + plural(n, 'dag', 'daga'); }
  function methodName(id) { for (var i = 0; i < METHODS.length; i++) if (METHODS[i].id === id) return METHODS[i].n; return id; }

  function needsAt(defs, items, rawOf, ctx, P, today) {
    var H = num(ctx && ctx.days) || HORIZON_DAYS[0], persons = num(ctx && ctx.ad) + num(ctx && ctx.ch), byId = {}, out = [], uses = {}, i;
    for (i = 0; i < items.length; i++) byId[items[i].id] = items[i];

    /* Virk merking: það sem handmerking eða skráð magn segir núna. */
    function markAt(it) { return markOf(effRec(it, rawOf(it), ctx)); }
    function best(ids) {
      var rank = null, names = [];
      (ids || []).forEach(function (id) {
        var it = byId[id]; if (!it) return;
        var p = presence(it, rawOf(it), ctx, P, today); if (p === null) return;
        if (p === rank) names.push(it.n);
        else if (better(p, rank)) { rank = p; names = [it.n]; }
      });
      return { rank: rank, names: names };
    }
    function badNote(names) { return names.length ? ' Merkt ónothæft og ekki talið með: ' + names.join(', ') + '.' : ''; }
    /* Eldsneyti og tækin sem brenna því. Prófuð tæki ganga fyrir, annars þau sem eru til á staðnum en óprófuð. */
    function pairState(d) {
      var pr = d.pairs.map(function (p) { return { fuel: p[0], rank: best(p[1]).rank }; });
      var tested = pr.filter(function (p) { return p.rank === 2; });
      var usable = tested.length ? tested : pr.filter(function (p) { return p.rank === 1; }), fuels = [];
      usable.forEach(function (p) { if (fuels.indexOf(p.fuel) < 0) fuels.push(p.fuel); });
      return { pr: pr, fuels: fuels, untested: !tested.length };
    }
    /* Dagar sem rekstrarvara dugar á staðnum: {d} dagar, {u} ástæða óvissu, null á ekki við.
       Aðskilin not af sama forða (sh) leggjast saman, en aðeins þau sem tæki er til fyrir á staðnum. */
    function daysOf(id) {
      var it = byId[id]; if (!it) return null;
      var raw = rawOf(it), mk = markAt(it);
      if (mk === 'x') return null;
      var q = qtyOf(raw);
      if (q == null) return (mk === 'm' || mk === 'u') ? { d: 0, n: it.n } : { u: 'ótalið', n: it.n };
      if (badAt(raw, P)) return { d: 0, n: it.n, bad: atPlace(raw, P) > 0 };
      var need = dailyNeed(it, ctx, raw);
      if (!need) return { u: 'notkun ómæld', n: it.n };
      var sh = sepUses(raw), act = (uses[id] || []).length;
      if (sh > 1 && ownRate(raw) != null && act >= 1 && act < sh) need = need / sh * act;
      return { d: atPlace(raw, P) / need, n: it.n };
    }
    /* sum: eldsneyti sem leggst saman. Annars ræður sú vara sem fyrst þrýtur. */
    function combine(ids, sum) {
      var known = [], unk = [], bad = [], any = false;
      (ids || []).forEach(function (id) { var x = daysOf(id); if (!x) return; any = true; if (x.bad) bad.push(x.n); if (x.u) unk.push(x); else known.push(x); });
      if (!any) return null;
      var d = null, first = '';
      if (known.length) {
        if (sum) { d = 0; known.forEach(function (x) { d += x.d; }); }
        else known.forEach(function (x) { if (d === null || x.d < d) { d = x.d; first = x.n; } });
      }
      return { d: d, unk: unk, first: first, sum: !!sum, bad: bad };
    }

    function water(d, row) {
      var need = WATER_L * persons, rank = null, names = [];
      /* Sama skilgreining og í yfirlitinu: drinkWater á þessum eina stað. */
      var dw = drinkWater(items, function (it) { return effRec(it, rawOf(it), ctx); }, { store: d.store, place: P });
      var lit = dw.litres, counted = dw.counted, gap = dw.gap, bad = dw.badNames;
      var sd = counted ? lit / need : (gap ? 0 : null), bn = badNote(bad);
      var stored = sd == null ? 'Geymt vatn er ótalið.' : sd >= H ? 'Geymt vatn dugar út þrepið.' : sd > 0 ? 'Geymt vatn dugar í ' + dayWord(Math.floor(sd)) + '.' : 'Ekkert nýtanlegt geymt vatn er á staðnum.';
      /* Fyrsti dagur án vatns og dagarnir sem eftir eru af þrepinu, þegar ekkert staðfest innflæði er (úttekt W4). */
      var rest = '';
      if (sd != null && sd > 0 && sd < H) { var fs = Math.floor(sd) + 1, left = H - Math.floor(sd); rest = ' Fyrsti dagur án drykkjarvatns er dagur ' + fs + '. Dagana ' + fs + ' til ' + H + ' (' + dayWord(left) + ') þarf staðfesta vatnsleið.'; }
      row.w0 = { firstShort: sd != null && sd < H ? Math.floor(sd) + 1 : null, other: dw.other };
      row.w = { stock: counted ? lit : null, need: need, inflow: 0 };
      if (sd != null && sd >= H) { row.st = 'ok'; row.days = sd; row.t = stored + bn; return; }
      items.forEach(function (it) {
        if (!it.meth) return;
        var p = presence(it, rawOf(it), ctx, P, today), nm = methodName(it.meth); if (p === null) return;
        if (p === rank) { if (names.indexOf(nm) < 0) names.push(nm); }
        else if (better(p, rank)) { rank = p; names = [nm]; }
      });
      /* Innflæði: ból, hreinsun og mæld afköst þurfa öll að vera staðfest á þessum stað. Talan er lítrar á dag, ekki hak. */
      var src = best(d.src), capIt = d.cap && byId[d.cap[0]], capRaw = capIt ? rawOf(capIt) : null;
      var c = capIt ? usableAt(capRaw, P) : 0, cr = capIt ? presence(capIt, capRaw, ctx, P, today) : null;
      var mTxt = rank === 2 ? ' Prófuð hreinsun er á staðnum: ' + names.join(', ') + '.' : rank === 1 ? ' Hreinsibúnaður er á staðnum en óprófaður.'
        : rank === -2 ? ' Hreinsibúnaður er til en ekki skráður á stað.' : ' Engin hreinsiaðferð er skráð á staðnum.';
      var sTxt = src.rank === 2 ? '' : src.rank === 1 ? ' Vatnsból er skráð á staðnum en óstaðfest.' : src.rank === -2 ? ' Vatnsból er á skrá en ekki sett á stað.' : ' Ekkert vatnsból er staðfest á staðnum.';
      var cTxt = (c > 0 && cr === 2) ? '' : !(c > 0) ? ' Afköst óstaðfest á staðnum: engin mæling í lítrum á dag er skráð þar.'
        : (capRaw.vp && capRaw.vp[P]) ? ' Afköst óstaðfest á staðnum: yfirferðardagur mælingarinnar er liðinn.'
        : ' Afköst óstaðfest á staðnum: ' + fmtQty(c) + ' L á dag eru skráðir en mælingin er ekki staðfest þar.';
      function bal(inflow) { return inflow >= need ? Infinity : (sd == null ? null : lit / (need - inflow)); }
      if (rank === 2 && src.rank === 2 && c > 0 && cr === 2) {
        var dd = bal(c), flow = ' Staðfest innflæði á staðnum er ' + fmtQty(c) + ' L á dag á móti ' + fmtQty(need) + ' L dagsþörf (' + names.join(', ') + ').';
        var sup = (d.sup && best(d.sup).rank !== 2) ? ' Dagleg vatnsvinna með afleysingu er óæfð á staðnum.' : '';
        row.w.inflow = c;
        if (dd === Infinity) { row.days = Infinity; row.st = 'ok'; row.t = stored + flow + ' Innflæðið nær þörfinni út þrepið miðað við þessar forsendur.' + sup + bn; return; }
        if (dd == null) { row.t = stored + flow + ' Innflæðið nær ekki þörfinni og því ræðst endingin af geymda vatninu.' + sup + bn; return; }
        row.days = dd;
        if (dd >= H) { row.st = 'ok'; row.t = stored + flow + ' Saman duga þau út þrepið.' + sup + bn; return; }
        row.st = 'short';
        row.t = (lit > 0 ? 'Geymt vatn og staðfest innflæði duga í ' + dayWord(Math.floor(dd)) + ': skortur á ' + (Math.floor(dd) + 1) + '. degi.'
          : 'Ekkert nýtanlegt geymt vatn er á staðnum og innflæðið nær ekki dagsþörfinni.') + flow + sup + bn;
        return;
      }
      var would = (rank >= 1 && src.rank >= 1 && c > 0 && cr >= 1) ? bal(c) : null;
      if (would != null && would >= H) {
        row.st = 'untested'; row.days = would;
        row.t = stored + rest + ' Vatnsleið er skráð á staðnum og gæti dugað út þrepið, ' + fmtQty(c) + ' L á dag, en hún er óstaðfest.' + (rank === 2 ? '' : mTxt) + sTxt + cTxt + bn;
        return;
      }
      var none = !(rank === 2 || rank === 1 || rank === -2) && !(src.rank === 2 || src.rank === 1 || src.rank === -2) && !(c > 0);
      row.t = stored + rest + (none ? ' Engin vatnsleið er skráð á staðnum: ból, hreinsun og mæld afköst vantar.' : mTxt + sTxt + cTxt) + bn;
      if (sd == null) return;
      row.days = sd; row.st = sd > 0 ? 'short' : 'none';
    }

    function food(d, row) {
      var kc = 0, n = 0, lost = [], per = kcalDay(ctx), need = per * eaters(ctx);
      items.forEach(function (it) {
        var raw = rawOf(it), k = kcalOf(it, raw); if (!k) return;
        if (qtyOf(raw) == null || markAt(it) === 'x') return;
        n++;
        if (badAt(raw, P)) { if (atPlace(raw, P) > 0) lost.push(it.n); return; }
        kc += atPlace(raw, P) * k;
      });
      if (!n) { row.t = 'Enginn geymslumatur er talinn.'; return; }
      var dd = need ? kc / need : 0;
      row.days = dd; row.st = dd >= H ? 'ok' : dd > 0 ? 'short' : 'none'; row.kcal = kc;
      row.t = (dd >= H ? 'Talinn geymslumatur dugar út þrepið miðað við ' + fmtQty(per) + ' kcal á fullorðinn á dag.'
        : dd > 0 ? 'Talinn geymslumatur dugar í ' + dayWord(Math.floor(dd)) + ' miðað við ' + fmtQty(per) + ' kcal á fullorðinn á dag.'
        : 'Enginn nýtanlegur geymslumatur er talinn á staðnum.') + badNote(lost);
    }

    /* Skilar false ef nauðsynin á ekki við þennan hóp. */
    function generic(d, row) {
      var eq = d.eq ? best(d.eq) : null, untested = false, coverNote = '';
      if (d.per) {
        var have = 0, counted = false, gap = false, any = false, pbad = [];
        d.per.forEach(function (id) {
          var it = byId[id]; if (!it) return;
          var raw = rawOf(it), mk = markAt(it); if (mk === 'x') return;
          any = true;
          if (qtyOf(raw) != null) { counted = true; have += usableAt(raw, P); if (badAt(raw, P) && atPlace(raw, P) > 0) pbad.push(it.n); }
          else if (mk === 'm' || mk === 'u') gap = true;
        });
        var viaEq = !!eq && eq.rank !== null;
        if (!any && !viaEq) return false;
        if (counted) {
          if (have >= persons) { row.st = 'ok'; row.days = Infinity; row.t = fmtQty(have) + ' á staðnum fyrir ' + persons + ' í hópnum.' + badNote(pbad); }
          else { row.st = have > 0 ? 'short' : 'none'; row.days = 0; row.t = (have > 0 ? fmtQty(have) + ' á staðnum en ' + persons + ' í hópnum.' : 'Ekkert nýtanlegt á staðnum.') + badNote(pbad); }
          return true;
        }
        /* Ótalið: þá ræður búnaðurinn sem er skráður á staðnum, ef einhver er. */
        if (!viaEq || eq.rank < 1) { if (gap) { row.st = 'none'; row.days = 0; row.t = 'Vantar.'; } else row.t = eq && eq.rank === -2 ? 'Til, en ekki skráð á stað: ' + eq.names[0] + '.' : 'Ótalið.'; return true; }
      }
      if (d.cover) {
        var cv = best(d.cover);
        if (cv.rank === 2) { row.st = 'ok'; row.days = Infinity; row.t = 'Margnota lausn er prófuð á staðnum: ' + cv.names[0] + '.'; return true; }
        if (cv.rank === 1) coverNote = ' ' + cv.names[0] + ': til á staðnum en óprófað.';
      }
      if (eq && eq.rank !== null) {
        if (eq.rank === 0) { row.st = 'none'; row.days = 0; row.t = 'Enginn búnaður til þess er skráður á staðnum.'; return true; }
        if (eq.rank === -1) { row.t = 'Búnaðurinn er óyfirfarinn.'; return true; }
        if (eq.rank === -2) { row.t = 'Til, en ekki skráð á stað: ' + eq.names[0] + '.'; return true; }
        untested = eq.rank === 1;
      }
      var skip = !!d.skip && best(d.skip).rank >= 1, fuels = d.alt, left = '', share = '';
      if (d.pairs) {
        var ps = pairState(d), out2 = [];
        if (!ps.fuels.length) { row.t = 'Tæki og eldsneyti sem eiga saman eru ekki skráð á staðnum.'; return true; }
        untested = ps.untested;
        fuels = ps.fuels;
        ps.pr.forEach(function (p) {
          if (p.rank !== 1 || fuels.indexOf(p.fuel) >= 0 || !byId[p.fuel]) return;
          var x = daysOf(p.fuel), nm = byId[p.fuel].n;
          if (x && !x.u && x.d > 0 && out2.indexOf(nm) < 0) out2.push(nm);
        });
        if (out2.length) left = ' Ekki talið með, því tækið er óprófað: ' + out2.join(', ') + '.';
        /* Sami forði í annarri nauðsyn á staðnum: ein birgðatala, og dagarnir gilda um notin saman. */
        fuels.forEach(function (f) {
          var it = byId[f], others = (uses[f] || []).filter(function (x) { return x.id !== d.id; });
          if (!it || !others.length || qtyOf(rawOf(it)) == null) return;
          var sep = sepUses(rawOf(it)) > 1 && ownRate(rawOf(it)) != null;
          (row.sh = row.sh || []).push({ fuel: f, uses: others.map(function (x) { return x.id; }), sep: sep });
          share += ' ' + it.n + ' er sami forði og í: ' + others.map(function (x) { return x.n; }).join(', ') +
            (sep ? '. Notin eru aðskilin og eyðslan lögð saman.' : '. Ein birgðatala og ein notkun gilda um hvort tveggja saman.');
        });
      }
      var cons = fuels ? combine(fuels, true) : (d.all && !skip) ? combine(d.all, false) : null;
      if (!cons) {
        if (!eq || eq.rank === null) return false;
        row.days = Infinity; row.st = untested ? 'untested' : 'ok';
        row.t = (untested ? 'Til á staðnum en óprófað: ' : 'Prófað á staðnum: ') + eq.names[0] + '.';
        return true;
      }
      var unk = cons.unk.map(function (x) { return x.n + ' (' + x.u + ')'; }).join(', '), tail = left + share + badNote(cons.bad);
      var lead = eq && eq.rank >= 1 ? 'Búnaður er á staðnum. ' : '';
      if (cons.d !== null && cons.d >= H && (cons.sum || !cons.unk.length)) {
        row.days = cons.d; row.st = untested ? 'untested' : 'ok';
        row.t = 'Dugar út þrepið.' + (untested ? ' Búnaðurinn er óprófaður.' : '') + tail;
        return true;
      }
      /* Ótalið eldsneyti telst ekki með: það sem er talið ræður, og hitt er nefnt. */
      if (cons.d !== null && cons.d < H) {
        row.days = cons.d; row.st = cons.d > 0 ? 'short' : 'none';
        row.t = (cons.d > 0 ? 'Dugar í ' + dayWord(Math.floor(cons.d)) + '.' + (cons.first ? ' ' + cons.first + ' þrýtur fyrst.' : '')
          : (cons.first ? cons.first + ': ekkert nýtanlegt á staðnum.' : lead + 'Ekkert nýtanlegt eldsneyti er talið á staðnum.')) + (cons.sum && unk ? ' Ótalið: ' + unk + '.' : '') + tail + coverNote;
        return true;
      }
      row.t = lead + 'Óvíst hve lengi dugar: ' + unk + '.' + tail + coverNote;
      return true;
    }

    /* Hvaða nauðsynjar brenna hverju eldsneyti á þessum stað. Reiknað fyrst, því samnýting ræður eyðslunni. */
    (defs || []).forEach(function (d) {
      if (!d.pairs || !persons || (d.kids && !num(ctx && ctx.ch))) return;
      pairState(d).fuels.forEach(function (f) { (uses[f] = uses[f] || []).push(d); });
    });
    (defs || []).forEach(function (d) {
      if (d.kids && !num(ctx && ctx.ch)) return;
      var row = { id: d.id, n: d.n, st: 'unknown', days: null, t: '' };
      if (!persons) row.t = 'Skráðu fjölda í hópnum.';
      else if (d.mode === 'water') water(d, row);
      else if (d.mode === 'kcal') food(d, row);
      else if (!generic(d, row)) return;
      out.push(row);
    });
    return out;
  }
  /* Atriðin sem ráða mati á einni nauðsyn, eftir hlutverkum: [{role, ids}]. Hvert atriði kemur einu sinni fyrir.
     store geymt vatn, meth hreinsiaðferðir, src vatnsból, cap mæld afköst, sup það sem styður matið án þess að gefa daga,
     food matur með orkugildi, per eitt á mann,
     eq búnaður, fuel eldsneyti, all rekstrarvörur, cover margnota lausn. */
  function needParts(d, items, rawOf) {
    var out = [], seen = {};
    function add(role, ids) {
      var l = [];
      (ids || []).forEach(function (id) { if (!seen[id]) { seen[id] = 1; l.push(id); } });
      if (l.length) out.push({ role: role, ids: l });
    }
    function pick(test) { var l = []; (items || []).forEach(function (it) { if (test(it)) l.push(it.id); }); return l; }
    if (!d) return out;
    if (d.mode === 'water') {
      add('store', d.store); add('meth', pick(function (it) { return !!it.meth; })); add('src', d.src); add('cap', d.cap); add('sup', d.sup);
    } else if (d.mode === 'kcal') {
      add('food', pick(function (it) { return kcalOf(it, rawOf ? rawOf(it) : null) > 0; }));
    } else {
      add('per', d.per); add('eq', d.eq);
      add('fuel', d.pairs ? d.pairs.map(function (p) { return p[0]; }) : d.alt);
      add('all', d.all); add('cover', d.cover);
    }
    var have = {};
    (items || []).forEach(function (it) { have[it.id] = 1; });
    out.forEach(function (p) { p.ids = p.ids.filter(function (id) { return have[id]; }); });
    return out.filter(function (p) { return p.ids.length; });
  }
  /* Sú nauðsyn sem þrýtur fyrst á staðnum, eða null ef engin þekkt þurrð er innan þrepsins. */
  function firstFail(rows) {
    var f = null;
    (rows || []).forEach(function (x) { if ((x.st === 'short' || x.st === 'none') && (f === null || x.days < f.days)) f = x; });
    return f;
  }
  var NEED_RANK = { none: 0, 'short': 0, unknown: 1, untested: 2, ok: 3 };
  function needOrder(rows) {
    return (rows || []).slice().sort(function (a, b) { return (NEED_RANK[a.st] - NEED_RANK[b.st]) || ((a.days || 0) - (b.days || 0)); });
  }

  /* ---------- Sameinuð atriði: færsla notanda flyst á atriðið sem tók við ----------
     Ekkert er lagt saman sjálfkrafa. Ef bæði atriðin hafa gögn stendur eldri færslan óhreyfð í geymslunni. */
  function catOfId(id) { var m = /^[VX](\d\d)-/.exec(String(id)); return m ? +m[1] : 0; }
  function isBlank(r) {
    return !r || !!r.x || (markOf(r) === 'n' && qtyOf(r) == null && !r.nt && !r.pr && !r.pl && !r.wk && (r.tq == null || r.tq === ''));
  }
  function migrate(docs, alias, now) {
    var changed = [];
    for (var old in alias) if (has(alias, old)) {
      var oc = catOfId(old), nw = alias[old], nc = catOfId(nw); if (!oc || !nc) continue;
      var oid = itemDocId(oc), od = docs[oid], rec = od && od[old];
      if (!rec || rec.x) continue;
      if (isBlank(rec)) { od[old] = { x: 1, u: now }; changed.push([oid, old]); continue; }
      var nid = itemDocId(nc), nd = docs[nid] || (docs[nid] = {});
      if (!isBlank(nd[nw])) continue;
      nd[nw] = assign({}, rec, { u: now }); od[old] = { x: 1, u: now };
      changed.push([nid, nw], [oid, old]);
    }
    return changed;
  }

  /* ---------- Persónulag úr CSV ----------
     Dálkar: id, a_ekki_vid, mitt_vidmid, forgangur, til_magn, stadur, athugasemd. Röð með id EIGID er eigið atriði. */
  function parseCsv(text) {
    text = String(text || '').replace(/^﻿/, '');
    var first = text.split(/\r?\n/)[0] || '', delim = first.split(';').length > first.split(',').length ? ';' : ',';
    var rows = [], row = [], cell = '', q = false, i, c;
    for (i = 0; i < text.length; i++) {
      c = text.charAt(i);
      if (q) { if (c === '"') { if (text.charAt(i + 1) === '"') { cell += '"'; i++; } else q = false; } else cell += c; }
      else if (c === '"') q = true;
      else if (c === delim) { row.push(cell); cell = ''; }
      else if (c === '\n') { row.push(cell); rows.push(row); row = []; cell = ''; }
      else if (c !== '\r') cell += c;
    }
    if (cell !== '' || row.length) { row.push(cell); rows.push(row); }
    return rows.filter(function (r) { return r.some(function (x) { return String(x).trim() !== ''; }); });
  }
  function readLayer(text) {
    var rows = parseCsv(text);
    if (!rows.length) throw new Error('Skráin er tóm.');
    var head = rows[0].map(function (h) { return String(h).trim().toLowerCase(); }), ix = {};
    ['id', 'a_ekki_vid', 'mitt_vidmid', 'forgangur', 'til_magn', 'stadur', 'athugasemd'].forEach(function (k) { ix[k] = head.indexOf(k); });
    if (ix.id < 0) throw new Error('Þetta er ekki persónulag: dálkinn „id“ vantar.');
    function cell(r, k) { return ix[k] < 0 ? '' : String(r[ix[k]] == null ? '' : r[ix[k]]).trim(); }
    function n(v) { return v === '' ? null : Math.max(0, num(v)); }
    return rows.slice(1).map(function (r) {
      var pr = Math.round(num(cell(r, 'forgangur')));
      return { id: cell(r, 'id'), x: /^(1|x|já|ja|true)$/i.test(cell(r, 'a_ekki_vid')), tq: n(cell(r, 'mitt_vidmid')), pr: pr >= 1 && pr <= 3 ? pr : 0,
        q: n(cell(r, 'til_magn')), pl: cell(r, 'stadur'), nt: cell(r, 'athugasemd').slice(0, 400) };
    }).filter(function (x) { return x.id; });
  }
  /* Leggur eina röð við færslu án þess að skrifa yfir það sem þegar er skráð. Skilar nýrri færslu, eða null ef ekkert breytist. */
  function applyLayer(rec, row, unit) {
    var r = assign(blankRec(), rec || {}), ch = false;
    if (row.pr && !prOf(r)) { r.pr = row.pr; ch = true; }
    if (row.tq != null && (r.tq == null || r.tq === '')) { r.tq = row.tq; r.ov = 0; ch = true; }
    if (row.x && markOf(r) === 'n' && qtyOf(r) == null) { r.o = 'x'; r.p = 'n'; r.ov = 1; ch = true; }
    if (row.q != null) {
      var pl = row.pl || 'A';
      if (!has(placeQty(r), pl)) { r = setPlaceQty(r, pl, row.q, unit); ch = true; }
    } else if (row.pl && !r.pl && qtyOf(r) == null) { r.pl = row.pl; ch = true; }
    if (row.nt && String(r.nt || '').indexOf(row.nt) < 0) { r.nt = ((r.nt ? r.nt + ' ' : '') + row.nt).slice(0, 600); ch = true; }
    return ch ? r : null;
  }
  /* Fast auðkenni eigin atriðis úr heiti, svo sama skrá lesin inn tvisvar búi ekki til tvö atriði. */
  function ownId(name) { var h = 5381, s = String(name); for (var i = 0; i < s.length; i++) h = ((h * 33) ^ s.charCodeAt(i)) >>> 0; return 'EP' + h.toString(36); }

  /* ---------- Flutningur milli staða ----------
     Sending dregur frá upprunastað og móttaka bætir heilu magni við áfangastað. Það sem er á leiðinni telst á hvorugum staðnum. */
  function round3(x) { return Math.round(x * 1000) / 1000; }
  function moveOut(rec, from, qty) {
    var have = atPlace(rec, from), q = num(qty);
    if (!(q > 0) || q > have + 1e-9) return null;
    return setPlaceQty(rec, from, round3(have - q), '');
  }
  function moveIn(rec, place, qty) { return setPlaceQty(rec, place, round3(atPlace(rec, place) + Math.max(0, num(qty))), ''); }

  /* ---------- Móttaka úr pöntun (0.15) ----------
     Pöntun frá seljanda og flutningur milli heimila mætast við móttöku: magn bætist á staðinn einu sinni.
     Færslan geymir auðkenni þeirra móttakna sem eru komnar inn (ri). Sama móttaka aftur, eða sama móttaka á öðru tæki,
     breytir því engu. Talning á stað (ct) markar tímann: móttaka sem var skráð fyrir talningu er hluti af henni. */
  function rcApplied(r, rid) { return !!(r && r.ri && has(r.ri, rid)); }
  function rcDue(rec, rid, rc) {
    if (!rc || rcApplied(rec, rid)) return false;
    var t = rec && rec.ct ? num(rec.ct[rc.pl]) : 0;
    return !t || num(rc.at) > t;
  }
  function rcApply(rec, rid, rc) {
    if (rcApplied(rec, rid)) return null;
    var r = moveIn(rec, rc.pl, rc.q), ri = assign({}, (rec && rec.ri) || {});
    ri[rid] = round3(num(rc.q)); r.ri = ri;
    if (rc.un && !r.un) r.un = rc.un;
    return r;
  }
  function markCount(rec, place, when) { var r = assign({}, rec || {}), ct = assign({}, r.ct || {}); ct[place] = when; r.ct = ct; return r; }
  function inTransit(moves, itemId) {
    var s = 0;
    (moves || []).forEach(function (m) { if (m.it === itemId && m.st === 's') s += num(m.q); });
    return round3(s);
  }

  /* ---------- Vetrarjöfnuður (árshringur) ----------
     Lokaforði = upphaf + framleitt eða móttekið innan nets + ytri aðföng − notað eða afhent − tap og viðhald.
     Lokaforði flyst yfir í næsta mánuð. Neikvæð tala sést sem skortur. */
  function balance(b) {
    var open = num(b.s0), rows = [], firstShort = -1, src = b.rows || [];
    for (var i = 0; i < 12; i++) {
      var r = src[i] || {};
      var close = open + num(r.i) + num(r.e) - num(r.o) - num(r.l);
      close = Math.round(close * 1000) / 1000;
      rows.push({ open: open, close: close });
      if (close < 0 && firstShort < 0) firstShort = i;
      open = close;
    }
    var fin = rows[11].close;
    var after = Math.round((fin - num(b.mn) - num(b.pr)) * 1000) / 1000;
    return { rows: rows, firstShort: firstShort, final: fin, surplus: after > 0 ? after : 0, shortNext: after < 0 ? -after : 0 };
  }

  /* ---------- Sameining gagna ----------
     Færsla með nýrri tímastimpil vinnur. Sama skrá lesin inn tvisvar breytir engu.
     Sami tímastimpill en ólík gögn (úttekt M1): tvær athuganir skráðar á sama tíma á tveimur tækjum. Báðar eru geymdar í tv
     þar til notandi velur. Vinnugildið er það varfærnasta, lægsta magnið, og annars það fyrsta í fastri röð. Niðurstaðan er sú
     sama í hvora átt sem lesið er, og hún er send áfram svo bæði tæki endi eins. Ný skráning á tækinu leysir áreksturinn. */
  function stableKey(o) {
    if (o === null || typeof o !== 'object') return JSON.stringify(o === undefined ? null : o);
    if (Array.isArray(o)) return '[' + o.map(stableKey).join(',') + ']';
    return '{' + Object.keys(o).sort().map(function (k) { return JSON.stringify(k) + ':' + stableKey(o[k]); }).join(',') + '}';
  }
  function bareObs(r) { var o = assign({}, r); delete o.tv; return o; }
  /* Árekstur er opinn meðan allar athuganir bera sama tíma og færslan sjálf. Eldri útgáfa (0.12) þekkir ekki tv og skilur það eftir
     þegar hún skrifar færsluna upp á nýtt: þá ber færslan nýrri tíma og athuganirnar eru úreltar, ekki opinn árekstur. */
  function liveTv(r) { return !!(r && r.tv && r.tv.length > 1 && r.tv.every(function (o) { return o && num(o.u) === num(r.u); })); }
  function obsOf(r) { return liveTv(r) ? r.tv.map(bareObs) : [bareObs(r)]; }
  function tieMerge(l, r) {
    var obs = [], seen = {};
    obsOf(l).concat(obsOf(r)).forEach(function (o) { var k = stableKey(o); if (!seen[k]) { seen[k] = 1; obs.push(o); } });
    if (obs.length < 2) return obs[0];
    obs.sort(function (a, b) {
      var qa = qtyOf(a), qb = qtyOf(b); qa = qa == null ? Infinity : qa; qb = qb == null ? Infinity : qb;
      if (qa !== qb) return qa - qb;
      var ka = stableKey(a), kb = stableKey(b); return ka < kb ? -1 : ka > kb ? 1 : 0;
    });
    return assign({}, obs[0], { tv: obs });
  }
  function mergeMap(local, remote) {
    var out = {}, adopted = [], push = [], conflicts = [], k;
    local = local || {}; remote = remote || {};
    for (k in local) if (has(local, k)) out[k] = local[k];
    for (k in remote) if (has(remote, k)) {
      var r = remote[k], l = out[k];
      if (!r || typeof r !== 'object') continue;
      if (!l || num(r.u) > num(l.u)) { out[k] = r; adopted.push(k); continue; }
      if (num(r.u) === num(l.u) && stableKey(r) !== stableKey(l)) {
        var m = tieMerge(l, r);
        if (stableKey(m) !== stableKey(l)) { out[k] = m; adopted.push(k); }
      }
    }
    for (k in out) if (has(out, k)) {
      var o = out[k], rr = has(remote, k) ? remote[k] : null;
      if (!rr || num(o.u) > num(rr.u) || (num(o.u) === num(rr.u) && stableKey(o) !== stableKey(rr))) push.push(k);
      if (liveTv(o)) conflicts.push(k);
    }
    return { map: out, adopted: adopted, push: push, conflicts: conflicts };
  }

  function mergeDocs(localDocs, remoteDocs) {
    var out = {}, changed = 0, conflicts = [], k;
    localDocs = localDocs || {}; remoteDocs = remoteDocs || {};
    for (k in localDocs) if (has(localDocs, k)) out[k] = localDocs[k];
    for (k in remoteDocs) if (has(remoteDocs, k)) {
      var m = mergeMap(out[k], remoteDocs[k]);
      out[k] = m.map; changed += m.adopted.length;
      m.conflicts.forEach(function (key) { conflicts.push({ doc: k, key: key }); });
    }
    return { docs: out, changed: changed, conflicts: conflicts };
  }
  /* Opnir árekstrar í öllum skjölum: {doc, key, obs}. */
  function conflictsOf(docs) {
    var out = [];
    for (var d in docs) if (has(docs, d)) for (var k in docs[d]) if (has(docs[d], k)) {
      var r = docs[d][k]; if (liveTv(r)) out.push({ doc: d, key: k, obs: r.tv.map(bareObs) });
    }
    return out;
  }
  /* Forskoðun á afriti áður en það er lesið inn: hve margt bætist við, breytist eða stangast á. Breytir engu. */
  function previewDocs(localDocs, incoming) {
    var add = 0, upd = 0, res = 0, conf = 0;
    for (var d in incoming) if (has(incoming, d)) {
      var loc = (localDocs || {})[d] || {}, m = mergeMap(loc, incoming[d]);
      m.adopted.forEach(function (k) {
        var x = m.map[k];
        if (liveTv(x)) conf++;
        else if (!loc[k]) add++;
        else if (loc[k].x && x && !x.x) res++;
        else upd++;
      });
    }
    return { add: add, upd: upd, res: res, conf: conf, any: add + upd + res + conf > 0 };
  }

  function makeBundle(docs, when) {
    return { app: APP_ID, schema: SCHEMA, at: (when || new Date()).toISOString(), docs: docs };
  }

  /* Les afritsskrá og skilar hreinsuðum skjölum. Kastar villu með skýringu ef skráin er ekki afrit. */
  function readBundle(obj) {
    if (!obj || typeof obj !== 'object' || obj.app !== APP_ID) throw new Error('Þetta er ekki afrit úr Viðbúnaðarkerfinu.');
    if (obj.enc) throw new Error('Afritið er dulkóðað.');
    if (obj.schema !== SCHEMA || !obj.docs || typeof obj.docs !== 'object') throw new Error('Afritið er af útgáfu sem þetta kerfi les ekki.');
    var docs = {};
    for (var i = 0; i < DOC_IDS.length; i++) {
      var id = DOC_IDS[i], d = obj.docs[id];
      if (!d || typeof d !== 'object') continue;
      var map = {};
      for (var k in d) if (has(d, k) && d[k] && typeof d[k] === 'object' && !Array.isArray(d[k])) {
        var rec = assign({}, d[k]); rec.u = num(rec.u); map[k] = rec;
      }
      docs[id] = map;
    }
    return docs;
  }

  /* ---------- Dulkóðun afrita (AES-GCM, lykill leiddur af lykilorði með PBKDF2) ---------- */
  var KDF_ITER = 600000;
  function b64(buf) { var b = new Uint8Array(buf), s = ''; for (var i = 0; i < b.length; i++) s += String.fromCharCode(b[i]); return btoa(s); }
  function unb64(s) { var bin = atob(s), b = new Uint8Array(bin.length); for (var i = 0; i < bin.length; i++) b[i] = bin.charCodeAt(i); return b; }
  function subtle() { var c = root.crypto || (typeof crypto !== 'undefined' ? crypto : null); return c && c.subtle ? c : null; }
  function deriveKey(c, pass, salt, iter) {
    return c.subtle.importKey('raw', new TextEncoder().encode(pass), 'PBKDF2', false, ['deriveKey']).then(function (base) {
      return c.subtle.deriveKey({ name: 'PBKDF2', salt: salt, iterations: iter, hash: 'SHA-256' }, base, { name: 'AES-GCM', length: 256 }, false, ['encrypt', 'decrypt']);
    });
  }
  function encryptText(text, pass) {
    var c = subtle();
    if (!c) return Promise.reject(new Error('Þessi vafri styður ekki dulkóðun hér.'));
    var salt = c.getRandomValues(new Uint8Array(16)), iv = c.getRandomValues(new Uint8Array(12));
    return deriveKey(c, pass, salt, KDF_ITER).then(function (key) {
      return c.subtle.encrypt({ name: 'AES-GCM', iv: iv }, key, new TextEncoder().encode(text));
    }).then(function (ct) {
      return { app: APP_ID, enc: 'AES-GCM-256', kdf: 'PBKDF2-SHA256', iter: KDF_ITER, salt: b64(salt), iv: b64(iv), data: b64(ct) };
    });
  }
  function decryptText(obj, pass) {
    var c = subtle();
    if (!c) return Promise.reject(new Error('Þessi vafri styður ekki dulkóðun hér.'));
    return deriveKey(c, pass, unb64(obj.salt), num(obj.iter) || KDF_ITER).then(function (key) {
      return c.subtle.decrypt({ name: 'AES-GCM', iv: unb64(obj.iv) }, key, unb64(obj.data));
    }).then(function (pt) { return new TextDecoder().decode(pt); }, function () {
      throw new Error('Rangt lykilorð eða skemmd skrá.');
    });
  }

  /* ---------- Verkefni fyrir Verkin ----------
     Eitt opið úrbótaverk fyrir hverja þörf sem vantar eða er til að hluta, og sérstakt verk fyrir prófun eða yfirferð.
     Auðkennið er fast svo endursending uppfæri sama verk. Forgangur 1–3 kemur af atriðinu, annars 4. */
  var TASK_VERB = {
    gap: { 'Birgðir': 'Útvega', 'Búnaður': 'Útvega', 'Færni': 'Læra', 'Áætlun': 'Gera áætlun' },
    have: { 'Birgðir': 'Telja og staðfesta', 'Búnaður': 'Prófa', 'Færni': 'Sýna í verki', 'Áætlun': 'Æfa' }
  };
  function tasks(items, recOf, horizon, today, catName, opt) {
    var s = summarize(items, recOf, horizon, today), list = attention(s.rows), out = [], onlyPr = !!(opt && opt.onlyPr), i;
    for (i = 0; i < list.length; i++) {
      var it = list[i].it, st = list[i].st, pr = list[i].pr, r = recOf(it), verb, kind;
      if (onlyPr && !pr) continue;
      if (st === 'gap') { verb = markOf(r) === 'u' ? 'Laga eða endurnýja' : TASK_VERB.gap[it.k]; kind = 'urbot'; }
      else if (st === 'partial') { verb = 'Ljúka'; kind = 'urbot'; }
      else if (st === 'review') { verb = 'Yfirfara'; kind = 'yfirferd'; }
      else if (st === 'unknown') { verb = 'Fara yfir'; kind = 'yfirferd'; }
      else { verb = TASK_VERB.have[it.k]; kind = 'prof'; }
      out.push({ id: 'vidb/' + it.id + '/' + kind, title: verb + ': ' + it.n, project: 'Viðbúnaður', priority: pr || 4,
        note: [catName(it.c) + ', ' + TIERS[it.t - 1].n, it.m, it.v, r && r.nt].filter(Boolean).join(' | '), ref: it.id, kind: kind, status: st });
    }
    if (!onlyPr) for (var c = 1; c <= NCATS; c++) {
      var u = s.byCat[c] ? s.byCat[c].unknown : 0;
      if (u) out.push({ id: 'vidb/flokkur-' + c + '/yfirferd', title: 'Fara yfir ' + catName(c) + ': ' + u + ' ' + plural(u, 'atriði óyfirfarið', 'atriði óyfirfarin'),
        project: 'Viðbúnaður', priority: 4, note: 'Telja og merkja í Viðbúnaðarkerfinu.', ref: 'flokkur-' + c, kind: 'yfirferd', status: 'unknown' });
    }
    return out;
  }

  var VB = {
    APP_ID: APP_ID, SCHEMA: SCHEMA, VERSION: VERSION,
    TIERS: TIERS, TYPES: TYPES, TYPE_ORDER: TYPE_ORDER, STATUS: STATUS, STATUS_ORDER: STATUS_ORDER,
    DEFAULT_PLACES: DEFAULT_PLACES, ROLES: ROLES, SERVICES: SERVICES, SERVICE_STATES: SERVICE_STATES,
    MODES: MODES, STEPS: STEPS, WORKS: WORKS, MONTHS: MONTHS, DOC_IDS: DOC_IDS,
    itemDocId: itemDocId, has: has, num: num, pad2: pad2, ymd: ymd, assign: assign, plural: plural, fmtNum: fmtNum,
    blankRec: blankRec, markOf: markOf, statusOf: statusOf, applyMark: applyMark,
    summarize: summarize, attention: attention, isLitre: isLitre, waterDays: waterDays, drinkWater: drinkWater, DRINK_STORE: DRINK_STORE, capNote: capNote, balance: balance,
    chain: chain, methods: methods, METHODS: METHODS, NCATS: NCATS, HORIZON_DAYS: HORIZON_DAYS, KCAL_DAY: KCAL_DAY,
    fmtQty: fmtQty, target: target, targetText: targetText, unitOf: unitOf, placeQty: placeQty, placesOf: placesOf, qtyOf: qtyOf, setPlaceQty: setPlaceQty,
    effRec: effRec, compare: compare, shortfalls: shortfalls, foodDays: foodDays, kcalOf: kcalOf, csv: csv,
    badAt: badAt, usableAt: usableAt, usableQty: usableQty, setBad: setBad, kcalDay: kcalDay, basket: basket, waterLedger: waterLedger,
    setVerified: setVerified, verifiedAt: verifiedAt, ppRank: ppRank,
    OUTAGE_Q: OUTAGE_Q, OUTAGE_V: OUTAGE_V, placeAt: placeAt, outageVal: outageVal, placeTasks: placeTasks, nextTasks: nextTasks, setupSentence: setupSentence, bandTotal: bandTotal,
    spanDays: spanDays, quickDaily: quickDaily, quickLines: quickLines, quickStock: quickStock, quickList: quickList, quickQty: quickQty, quickState: quickState, quickTick: quickTick, quickCount: quickCount,
    sepUses: sepUses, MEAL_KCAL: MEAL_KCAL, WATER_L: WATER_L,
    mergeItem: mergeItem, setEdit: setEdit, groupTotals: groupTotals, workforce: workforce, KCAL_WORK: KCAL_WORK, CHILD_FACTOR: CHILD_FACTOR, childFactor: childFactor, eaters: eaters, dailyNeed: dailyNeed, prOf: prOf,
    atPlace: atPlace, presence: presence, needsAt: needsAt, needParts: needParts, firstFail: firstFail, needOrder: needOrder,
    migrate: migrate, catOfId: catOfId, parseCsv: parseCsv, readLayer: readLayer, applyLayer: applyLayer, ownId: ownId,
    moveOut: moveOut, moveIn: moveIn, inTransit: inTransit, rcApplied: rcApplied, rcDue: rcDue, rcApply: rcApply, markCount: markCount,
    mergeMap: mergeMap, mergeDocs: mergeDocs, conflictsOf: conflictsOf, previewDocs: previewDocs, stableKey: stableKey, makeBundle: makeBundle, readBundle: readBundle,
    encryptText: encryptText, decryptText: decryptText, tasks: tasks
  };
  root.VB = VB;
  if (typeof module !== 'undefined' && module.exports) module.exports = VB;
})(typeof window !== 'undefined' ? window : globalThis);
