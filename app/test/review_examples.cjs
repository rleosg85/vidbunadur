// Dæmin úr rýni ChatGPT á útgáfu 0.8, endurkeyrð á þeim kjarna sem bent er á.
// Keyrt með: node test/review_examples.cjs [mappa sem inniheldur src/seed.js og src/core.js]
// Án færibreytu er kjarninn við hliðina á þessari möppu notaður. Öll gögn eru tilbúin dæmi.
// Skriftan notar aðeins það sem er til í báðum útgáfum, og það sem er nýtt í 0.9 þar sem það finnst.
const path = require('path');
const root = path.resolve(process.argv[2] || path.join(__dirname, '..'));
global.window = {};
require(path.join(root, 'src', 'seed.js'));
const S = global.window.VB_SEED;
const VB = require(path.join(root, 'src', 'core.js'));
const today = '2026-12-04', now = 1;
const by = id => S.items.find(i => i.id === id);
const need = (recs, ctx, P, id) => { const x = VB.needsAt(S.needs, S.items, it => recs[it.id] || null, ctx, P, today).find(r => r.id === id); return x ? { st: x.st, dagar: x.days === Infinity ? 'óendanlegt' : x.days == null ? null : Math.round(x.days * 100) / 100, texti: x.t } : null; };
const on = (mark, P) => Object.assign(VB.applyMark(null, mark, today, now), { pl: P });
// Staðfest tala á stað. Í 0.8 var engin tala á stað til fyrir ból og afköst: þar er atriðið merkt og sett á einn stað.
const confirmed = (P, n, un) => VB.setVerified ? VB.setVerified(VB.setPlaceQty(null, P, n, un), P, true, today) : on('v', P);
const out = (k, v) => console.log(JSON.stringify({ daemi: k, utgafa: VB.VERSION, nidurstada: v }));

// 1. V01: ból staðfest á A, ferðasía og vinnuæfing staðfest á B. Ekkert vatn talið og engin mæling.
(function () {
  const ctx = { ad: 2, ch: 0, days: 14 }, r = {};
  r['X01-2-01'] = VB.setVerified ? confirmed('A', 1, 'ból') : VB.applyMark(null, 'v', today, now);      // í 0.8 var staðfesting bóls án staðar
  r['X01-1-01'] = on('v', 'B'); r['X01-3-14'] = on('v', 'B');
  out('V01 vatn á B: ból á A, sía og vinnuæfing á B', need(r, ctx, 'B', 'vatn'));
  out('V01 vatn á A', need(r, ctx, 'A', 'vatn'));
})();

// 2. V02: tveir fullorðnir, 12 L geymdir, 3 L á dag staðfest innflæði, 6 L dagsþörf. Allt á B.
(function () {
  const ctx = { ad: 2, ch: 0, days: 14 }, r = {};
  r['V01-1-01'] = VB.setPlaceQty(null, 'B', 12, 'L');
  r['X01-2-01'] = confirmed('B', 1, 'ból'); r['X01-1-01'] = on('v', 'B'); r['V01-3-03'] = confirmed('B', 3, 'L á dag');
  out('V02 vatn á B: 12 L geymdir, 3 L á dag inn, 6 L þörf', need(r, ctx, 'B', 'vatn'));
  if (VB.waterLedger) out('V02 daglegt uppgjör', VB.waterLedger(12, 3, 6, 14).map(x => 'dagur ' + x.day + (x.short ? ': skortur' : ': ' + x.left + ' L eftir')));
})();

// 3. M01: 4 kg af hrísgrjónum á A merkt ónothæf. Tveir fullorðnir, enginn annar matur.
(function () {
  const ctx = { ad: 2, ch: 0, days: 14 }, r = {}, raw = it => r[it.id] || null;
  r['X02-hrisgrjon'] = VB.applyMark(VB.setPlaceQty(null, 'A', 4, 'kg'), 'u', today, now);
  out('M01 matur á A', need(r, ctx, 'A', 'matur'));
  const fd = VB.foodDays(S.items, raw, 2);
  out('M01 samantekt allra staða', { kcal: fd.kcal, dagar: Math.round(fd.days * 100) / 100, skrad_en_onothaeft_kcal: fd.lost == null ? 'ekki til í þessari útgáfu' : fd.lost });
  const c = VB.compare([by('X02-hrisgrjon')], raw, ctx, 4, today)[0];
  out('M01 innkaup', { vidmid: c.T, talid: c.q, nytanlegt: c.use == null ? 'ekki til í þessari útgáfu' : c.use, vantar: c.miss });
  out('M01 eignayfirlit', { skrad_kg: VB.qtyOf(r['X02-hrisgrjon']) });
})();

// 4. E01 og E02: kamína og viðareldavél prófaðar á B, 3 m³ af viði, 0,7 m³ á viku. Tveir fullorðnir og tvö börn, 90 dagar.
(function () {
  const ctx = { ad: 2, ch: 2, days: 90 }, r = {};
  r['X03-kamina'] = on('v', 'B'); r['X02-eldavel'] = on('v', 'B');
  r['X03-eldividur'] = Object.assign(VB.setPlaceQty(null, 'B', 3, 'm³'), { wk: 0.7 });
  out('E02 sameiginleg notkun 0,7 m³ á viku', { hiti: need(r, ctx, 'B', 'hiti'), eldun: need(r, ctx, 'B', 'eldun') });
  r['X03-eldividur'].sh = 2;                                                    // reiturinn er nýr í 0.9 og hefur engin áhrif í 0.8
  out('E01 aðskilin not, 0,7 m³ á viku í hvort', { hiti: need(r, ctx, 'B', 'hiti'), eldun: need(r, ctx, 'B', 'eldun') });
  delete r['X02-eldavel']; r['X03-eldividur'].sh = null;
  out('Kamína ein á B, engin viðareldavél', { hiti: need(r, ctx, 'B', 'hiti'), eldun: need(r, ctx, 'B', 'eldun') });
})();

// 5. M03: einn fullorðinn fyllir öll töluleg matarviðmið hvers þreps, með máltíðum.
(function () {
  [1, 2, 3, 4].forEach(hz => {
    const days = VB.HORIZON_DAYS[hz - 1], ctx = { ad: 1, ch: 0, days: days };
    let kcal = 0, meals = 0, n = 0;
    S.items.forEach(it => { if (it.t > hz) return; const k = VB.kcalOf(it, null); if (!k) return; const T = VB.target(it, ctx, null); if (T == null) return; kcal += T * k; n++; if (!it.kc) meals += T * k; });
    out('M03 karfa, þrep ' + hz, { dagar: days, atridi: n, kcal: Math.round(kcal), a_dag: Math.round(kcal / days), thar_af_maltidum_kcal: Math.round(meals), geymsluvara_a_dag: Math.round((kcal - meals) / days),
      sama_i_kerfinu: VB.basket ? VB.basket(S.items, { ad: 1, ch: 0 }, hz).kcal : 'ekki til í þessari útgáfu' });
  });
})();
