// Prófanir á kjarnanum. Keyrt með: node test/core.test.js
const assert = require('assert');
global.window = {};
require('../src/seed.js');
const SEED = window.VB_SEED;
const VB = require('../src/core.js');
let n = 0; const t = (name, fn) => { try { const r = fn(); if (r && r.then) return r.then(() => { n++; console.log('ok  ', name); }); n++; console.log('ok  ', name); } catch (e) { console.log('FAIL', name); throw e; } };
const today = '2026-12-03', now = 1000;

(async () => {
t('seed: 910 atriði í 15 flokkum, einkvæm auðkenni og allt í undirflokki', () => {
  assert.strictEqual(SEED.items.length, 910);
  assert.strictEqual(SEED.cats.length, 15);
  assert.strictEqual(SEED.cats.length, VB.NCATS);
  assert.strictEqual(new Set(SEED.items.map(i => i.id)).size, 910);
  assert.strictEqual(SEED.items.filter(i => i.id[0] === 'V').length, 135);
  assert.deepStrictEqual([1,2,3,4].map(tt => SEED.items.filter(i => i.id[0]==='V' && i.t === tt).length), [31, 29, 37, 38]);
  for (const it of SEED.items) {
    assert.ok(VB.TYPES[it.k], it.id); assert.ok(it.c >= 1 && it.c <= 15); assert.ok(it.n, it.id);
    if (it.id[0] === 'V') assert.ok(it.m && it.v, it.id);
    assert.ok(/^[A-Za-z0-9-]+$/.test(it.id), it.id);
    const gs = SEED.groups[String(it.c)]; assert.ok(gs && gs.some(g => g.id === it.g), 'undirflokkur: ' + it.id);
  }
  for (const c of SEED.cats) { assert.ok(SEED.groups[String(c.id)].length >= 4, c.n); assert.ok(SEED.items.filter(i => i.c === c.id).length >= 25, c.n); }
  const codes = new Set(SEED.sources.flatMap(s => s.codes));
  for (const it of SEED.items) for (const s of it.s) assert.ok(s === 'Mat' || codes.has(s), it.id + ' ' + s);
});

t('listarnir ná yfir það sem vantaði: síun, eiming, mælingar, veiðar og sjálfsvörn', () => {
  const has = (c, re) => assert.ok(SEED.items.some(i => i.c === c && re.test(i.n)), c + ' ' + re);
  has(1, /sía/i); has(1, /Eimingartæki/); has(1, /klór/i); has(1, /Prófstrimlar/);
  has(14, /Veiðistangir/); has(14, /Silunganet/); has(14, /Haglabyssa/); has(14, /Riffill/); has(14, /Sjóstangir/); has(14, /Eggjataka/);
  has(15, /Neyðarvörn/); has(15, /Vopnalögin/); has(15, /Sjálfsvarnarþjálfun/); has(15, /Vaktaskrá/); has(15, /útihurðir/);
  has(2, /Gróft salt/); has(2, /kornmylla/); has(2, /Útsæðiskartöflur/); has(10, /Keðjusög/); has(5, /Snarvöndull/); has(6, /salerni/i);
  assert.strictEqual(SEED.cats[13].n, 'Veiðar og fiskveiðar'); assert.strictEqual(SEED.cats[14].n, 'Öryggi og sjálfsvörn');
  for (const c of ['14', '15']) { assert.strictEqual(SEED.ref[c].cols.length, 3); assert.ok(SEED.ref[c].rows.length >= 6); }
});

t('viðmið: margfaldast með fjölda og dögum þrepsins', () => {
  const by = id => SEED.items.find(i => i.id === id);
  const year = { ad: 2, ch: 2, days: 365, cf: 1 }, weeks = { ad: 2, ch: 2, days: 14, cf: 1 };
  assert.strictEqual(VB.target(by('X02-hveiti'), year), 190);          // 0,13 kg × 4 × 365 = 189,8
  assert.strictEqual(VB.target(by('X02-hveiti'), weeks), 7.3);         // 0,13 × 4 × 14 = 7,28
  assert.strictEqual(VB.target(by('X03-svefnpoki'), year), 4);         // einn á mann
  assert.strictEqual(VB.target(by('X03-vinnugalli'), year), 2);        // einn á fullorðinn
  assert.strictEqual(VB.target(by('X09-taubleyjur'), year), 50);       // 25 á barn
  assert.strictEqual(VB.target(by('X09-einnotableyjur'), year), 168);  // 6 × 2 börn, talið í mest 14 daga
  assert.strictEqual(VB.target(by('X09-einnotableyjur'), { ad: 2, ch: 2, days: 3 }), 36);
  assert.strictEqual(VB.target(by('X04-kertabirgdir'), year), 20, 'kerti eru varabirgðir með fasta tölu');
  assert.strictEqual(VB.target(by('V01-1-01'), { ad: 2, ch: 2, days: 3 }), 36);
  assert.strictEqual(VB.target(by('V01-1-01'), year), 168);            // mest 14 dagar í geymslu
  assert.strictEqual(VB.target(by('X02-hveiti'), { ad: 0, ch: 0, days: 365 }), null, 'án fjölda er ekkert heildarviðmið');
  assert.strictEqual(VB.target(by('X09-taubleyjur'), { ad: 2, ch: 0, days: 365 }), null, 'engin börn, ekkert viðmið');
  assert.strictEqual(VB.target(by('X02-hveiti'), year, { tq: 50 }), 50, 'eigið viðmið gengur fyrir');
  assert.strictEqual(VB.targetText(by('X02-hveiti')), '130 g á fullorðinn á dag');
  assert.strictEqual(VB.targetText(by('X09-einnotableyjur')), '6 stk. á barn á dag, talið í mest 14 daga');
  assert.strictEqual(VB.targetText(by('X03-svefnpoki')), '1 stk. á mann');
  const grain = SEED.items.filter(i => i.c === 2 && i.kc && /hveiti|hrisgrjon|hafrar|pasta/.test(i.id)).reduce((s, i) => s + i.q[0], 0);
  assert.ok(Math.abs(grain - 0.5) < 1e-9, 'korn alls 0,5 kg á mann á dag');
});

t('talning: magn eftir stöðum leggst saman og ræður stöðunni', () => {
  const it = SEED.items.find(i => i.id === 'X02-hrisgrjon'), ctx = { ad: 2, ch: 2, days: 365, cf: 1 };   // viðmið 146 kg
  assert.strictEqual(VB.target(it, ctx), 146);
  let r = VB.setPlaceQty(null, 'A', 40, 'kg');
  assert.strictEqual(VB.qtyOf(r), 40); assert.strictEqual(r.un, 'kg');
  assert.strictEqual(VB.statusOf(VB.effRec(it, r, ctx), today), 'partial');
  r = VB.setPlaceQty(r, 'B', 110, 'kg');
  assert.deepStrictEqual(VB.placeQty(r), { A: 40, B: 110 }); assert.strictEqual(r.q, 150);
  assert.strictEqual(VB.statusOf(VB.effRec(it, r, ctx), today), 'have', 'nóg til en óstaðfest');
  assert.strictEqual(VB.statusOf(VB.effRec(it, r, { ad: 2, ch: 2, days: 14, cf: 1 }), today), 'have');
  const v = VB.applyMark(r, 'v', today, now);
  assert.strictEqual(VB.statusOf(VB.effRec(it, v, ctx), today), 'ready');
  const less = VB.setPlaceQty(v, 'B', 10, 'kg');
  assert.strictEqual(VB.statusOf(VB.effRec(it, less, ctx), today), 'partial', 'minna magn fellir staðfestinguna');
  assert.strictEqual(VB.statusOf(VB.effRec(it, VB.setPlaceQty(less, 'B', 0), ctx), today), 'partial');
  assert.strictEqual(VB.statusOf(VB.effRec(it, VB.setPlaceQty(VB.setPlaceQty(null, 'A', 0), 'B', 0), ctx), today), 'gap', 'núll er gat');
  const own = VB.applyMark(VB.setPlaceQty(null, 'A', 10, 'kg'), 'h', today, now);
  assert.strictEqual(VB.statusOf(VB.effRec(it, own, ctx), today), 'have', 'handmerking eftir talningu stendur');
  assert.strictEqual(VB.qtyOf(VB.setPlaceQty(r, 'A', '')), 110, 'tómur reitur fjarlægir staðinn');
  assert.strictEqual(VB.qtyOf(VB.setPlaceQty(VB.setPlaceQty(null, 'A', 5), 'A', '')), null);
  assert.deepStrictEqual(VB.placeQty({ q: 12, pl: 'B' }), { B: 12 }, 'eldri færsla með einn stað');
  const noT = SEED.items.find(i => i.id === 'X10-tangir');
  assert.strictEqual(VB.statusOf(VB.effRec(noT, VB.setPlaceQty(null, 'A', 1), ctx), today), 'have', 'án viðmiðs telst skráð magn til');
  assert.strictEqual(VB.statusOf(VB.effRec(it, VB.applyMark(VB.setPlaceQty(null, 'A', 500), 'x', today, now), ctx), today), 'na');
});

t('staðir: atriði er þar sem magn er skráð, annars þar sem það var sett', () => {
  assert.ok(VB.DEFAULT_PLACES.some(p => p.id === 'LAN'), 'staður fyrir það sem aðgangur er að hjá öðrum');
  assert.deepStrictEqual(VB.placesOf(null), []);
  assert.deepStrictEqual(VB.placesOf(VB.applyMark(null, 'h', today, now)), []);
  assert.deepStrictEqual(VB.placesOf(Object.assign(VB.applyMark(null, 'h', today, now), { pl: 'B' })), ['B']);
  const r = VB.setPlaceQty(VB.setPlaceQty(null, 'A', 4), 'LAN', 1);
  assert.deepStrictEqual(VB.placesOf(r).sort(), ['A', 'LAN']);
  assert.deepStrictEqual(VB.placesOf(VB.setPlaceQty(r, 'A', 0)), ['LAN']);
  assert.deepStrictEqual(VB.placesOf({ q: 12, pl: 'B' }), ['B'], 'eldri færsla með einn stað');
});

t('samanburður, innkaupalisti og matardagar', () => {
  const ctx = { ad: 2, ch: 2, days: 365, cf: 1 }, recs = {};
  recs['X02-hrisgrjon'] = VB.setPlaceQty(null, 'A', 46, 'kg');             // vantar 100
  recs['X02-olia'] = VB.setPlaceQty(null, 'B', 40, 'L');                    // viðmið 37 L
  recs['X10-tangir'] = VB.applyMark(null, 'm', today, now);
  recs['X13-akvardanir'] = VB.applyMark(null, 'm', today, now);             // áætlun, ekki innkaup
  const rows = VB.compare(SEED.items, it => recs[it.id] || null, ctx, 4, today);
  assert.strictEqual(rows.length, SEED.items.length);
  const row = id => rows.find(x => x.it.id === id);
  assert.strictEqual(row('X02-hrisgrjon').miss, 100); assert.strictEqual(row('X02-hrisgrjon').st, 'partial');
  assert.strictEqual(row('X02-olia').miss, 0); assert.strictEqual(row('X02-olia').st, 'have');
  assert.strictEqual(row('X02-hveiti').miss, 190); assert.strictEqual(row('X02-hveiti').st, 'unknown');
  const shop = VB.shortfalls(rows).map(x => x.it.id);
  assert.deepStrictEqual(shop.sort(), ['X02-hrisgrjon', 'X10-tangir']);
  const fd = VB.foodDays(SEED.items, it => recs[it.id] || null, 4);
  assert.strictEqual(fd.kcal, 46 * 3600 + 40 * 8200);
  assert.ok(Math.abs(fd.days - fd.kcal / (4 * 2100)) < 1e-9);
  const csv = VB.csv([['a', 'b;c'], ['d"e', 1.5]]);
  assert.strictEqual(csv, '﻿a;"b;c"\r\n"d""e";1.5\r\n');
});

t('staða: óyfirfarið er sjálfgefið og telst óvissa', () => {
  assert.strictEqual(VB.statusOf(null, today), 'unknown');
  assert.strictEqual(VB.statusOf(VB.blankRec(), today), 'unknown');
});

t('merkingar: vantar → að hluta → til → prófað', () => {
  let r = VB.applyMark(null, 'm', today, now); assert.strictEqual(VB.statusOf(r, today), 'gap');
  r = VB.applyMark(r, 'p', today, now); assert.strictEqual(VB.statusOf(r, today), 'partial');
  r = VB.applyMark(r, 'h', today, now); assert.strictEqual(VB.statusOf(r, today), 'have');
  r = VB.applyMark(r, 'v', today, now); assert.strictEqual(VB.statusOf(r, today), 'ready'); assert.strictEqual(r.pd, today);
  r = VB.applyMark(r, 'v', today, now); assert.strictEqual(VB.statusOf(r, today), 'unknown', 'sama merking aftur hreinsar');
});

t('merkingar: ónothæft er gat, þarf yfirferð og á ekki við', () => {
  assert.strictEqual(VB.statusOf(VB.applyMark(null, 'u', today, now), today), 'gap');
  assert.strictEqual(VB.statusOf(VB.applyMark(null, 'r', today, now), today), 'review');
  assert.strictEqual(VB.statusOf(VB.applyMark(null, 'x', today, now), today), 'na');
});

t('merkingar halda magni, stað og athugasemd', () => {
  let r = Object.assign(VB.blankRec(), { q: 36, un: 'L', pl: 'A', nt: 'í geymslu' });
  r = VB.applyMark(r, 'v', today, now);
  assert.deepStrictEqual([r.q, r.un, r.pl, r.nt], [36, 'L', 'A', 'í geymslu']);
});

t('prófað atriði fellur í „þarf yfirferð“ þegar yfirferðardagur er liðinn', () => {
  let r = VB.applyMark(null, 'v', today, now); r.rv = '2026-12-02';
  assert.strictEqual(VB.statusOf(r, today), 'review');
  r.rv = '2026-12-03'; assert.strictEqual(VB.statusOf(r, today), 'ready');
});

t('samantekt: þrep er uppsafnað og á-ekki-við telst sér', () => {
  const recs = { 'V01-1-01': VB.applyMark(null, 'v', today, now), 'V01-1-02': VB.applyMark(null, 'm', today, now), 'X02-1-02': VB.applyMark(null, 'x', today, now) };
  const recOf = it => recs[it.id] || null;
  const s1 = VB.summarize(SEED.items, recOf, 1, today), s4 = VB.summarize(SEED.items, recOf, 4, today);
  assert.strictEqual(s1.all.total, 163); assert.strictEqual(s4.all.total, 910);
  assert.strictEqual(s1.all.ready, 1); assert.strictEqual(s1.all.gap, 1); assert.strictEqual(s1.all.na, 1); assert.strictEqual(s1.all.unknown, 160);
  assert.strictEqual(s1.byCat[1].total, 5);
  const a = VB.attention(s4.rows); assert.strictEqual(a.length, 1); assert.strictEqual(a[0].it.id, 'V01-1-02');
});

t('athygli: göt á undan óprófuðu, lægsta þrep fyrst', () => {
  const recs = { 'V04-4-01': VB.applyMark(null, 'm', today, now), 'V02-1-01': VB.applyMark(null, 'h', today, now), 'V03-2-01': VB.applyMark(null, 'm', today, now) };
  const a = VB.attention(VB.summarize(SEED.items, it => recs[it.id] || null, 4, today).rows).map(x => x.it.id);
  assert.deepStrictEqual(a, ['V03-2-01', 'V04-4-01', 'V02-1-01']);
});

t('vatn: 36 L fyrir fjóra eru þrír dagar (3 L á mann á dag)', () => {
  const recs = { 'V01-1-01': Object.assign(VB.applyMark(null, 'v', today, now), { q: 36, un: 'L' }) };
  const w = VB.waterDays(SEED.items, it => recs[it.id] || null, 4, today);
  assert.strictEqual(w.litres, 36); assert.strictEqual(w.perDay, 12); assert.strictEqual(w.days, 3);
  /* Breytt 0.13 (úttekt W2): vatn til eldamennsku og þrifa telst ekki til drykkjar. Það er sýnt sér sem önnur not. */
  recs['V01-2-02'] = Object.assign(VB.applyMark(null, 'h', today, now), { q: '132', un: 'lítrar' });
  const w2 = VB.waterDays(SEED.items, it => recs[it.id] || null, 4, today);
  assert.deepStrictEqual([w2.days, w2.litres, w2.other], [3, 36, 132]);
  recs['V01-2-02'] = Object.assign(VB.applyMark(null, 'm', today, now), { q: 132, un: 'L' });
  const w3 = VB.waterDays(SEED.items, it => recs[it.id] || null, 4, today);
  assert.deepStrictEqual([w3.days, w3.other], [3, 0], 'magn á atriði sem vantar telst ekki heldur til annarra nota');
  assert.strictEqual(VB.waterDays(SEED.items, it => recs[it.id] || null, 0, today).days, null, 'óþekktur fjöldi gefur enga daga');
});

t('M1: tvær talningar á sama tíma. Báðar geymdar, sama vinnutala í báðar áttir, bæði tæki senda og enda eins', () => {
  const a = { o: 'h', q: 3, un: 'L', qp: { A: 3 }, u: 100 }, b = { o: 'h', q: 8, un: 'L', qp: { A: 8 }, u: 100 };
  const L = VB.mergeMap({ x: a }, { x: b }), R = VB.mergeMap({ x: b }, { x: a });
  assert.deepStrictEqual(L.map.x, R.map.x);
  assert.deepStrictEqual([L.map.x.q, L.map.x.tv.map(o => o.q)], [3, [3, 8]], 'lægra magnið gildir þar til valið er');
  assert.deepStrictEqual([L.conflicts, R.conflicts, L.push, R.push], [['x'], ['x'], ['x'], ['x']], 'bæði tæki senda sameinuðu færsluna');
  // Tækin skiptast aftur á: ekkert breytist og áreksturinn stendur
  const again = VB.mergeMap(L.map, R.map);
  assert.deepStrictEqual([again.adopted, again.push, again.conflicts], [[], [], ['x']]);
  assert.deepStrictEqual(VB.mergeMap(L.map, { x: a }).adopted, [], 'eldri athugun lesin aftur breytir engu');
  // Þriðja athugun á sama tíma bætist í hópinn
  const c = { o: 'h', q: 5, un: 'L', qp: { A: 5 }, u: 100 };
  assert.deepStrictEqual(VB.mergeMap(L.map, { x: c }).map.x.tv.map(o => o.q), [3, 5, 8]);
  // Úrlausn: ný skráning með nýrri tímastimpil gildir á báðum tækjum
  const fixed = { o: 'h', q: 8, un: 'L', qp: { A: 8 }, u: 101 };
  const F1 = VB.mergeMap(L.map, { x: fixed }), F2 = VB.mergeMap({ x: fixed }, R.map);
  assert.deepStrictEqual([F1.map.x, F2.map.x, F1.conflicts, F2.conflicts], [fixed, fixed, [], []]);
  assert.deepStrictEqual(VB.conflictsOf({ i01: L.map }).map(x => [x.doc, x.key, x.obs.length]), [['i01', 'x', 2]]);
  // Röð lykla skiptir ekki máli: sama færsla með lyklum í annarri röð er ekki árekstur
  assert.deepStrictEqual(VB.mergeMap({ x: { u: 100, q: 3, o: 'h' } }, { x: { o: 'h', q: 3, u: 100 } }).conflicts, []);
});

t('M1 og leið til baka: árekstur sem eldri útgáfa skrifaði yfir er ekki opinn lengur', () => {
  const a = { o: 'h', q: 3, u: 100 }, b = { o: 'h', q: 8, u: 100 };
  const tie = VB.mergeMap({ x: a }, { x: b }).map.x;
  assert.deepStrictEqual(VB.conflictsOf({ i01: { x: tie } }).length, 1);
  // 0.12 þekkir ekki tv: hún skrifar færsluna upp á nýtt með nýjum tíma og skilur athuganirnar eftir
  const stale = Object.assign({}, tie, { q: 5, u: 200 });
  assert.deepStrictEqual(VB.conflictsOf({ i01: { x: stale } }), [], 'úreltar athuganir eru ekki opinn árekstur');
  const m = VB.mergeMap({ x: stale }, { x: { o: 'h', q: 5, u: 200 } });
  assert.deepStrictEqual([m.conflicts, m.map.x.q], [[], 5], 'sameining vekur áreksturinn ekki upp aftur');
  assert.strictEqual(VB.previewDocs({ i01: {} }, { i01: { x: stale } }).conf, 0);
});

t('M1: forskoðun á afriti segir hvað bætist við, breytist og stangast á, og breytir engu', () => {
  const local = { i01: { a: { o: 'h', q: 3, u: 100 }, b: { o: 'h', q: 1, u: 50 } } };
  const snap = JSON.stringify(local);
  const p = VB.previewDocs(local, { i01: { a: { o: 'h', q: 8, u: 100 }, b: { o: 'h', q: 2, u: 60 }, c: { o: 'h', q: 4, u: 10 } } });
  assert.deepStrictEqual(p, { add: 1, upd: 1, res: 0, conf: 1, any: true });
  assert.strictEqual(JSON.stringify(local), snap);
  assert.deepStrictEqual(VB.previewDocs(local, local), { add: 0, upd: 0, res: 0, conf: 0, any: false });
  assert.strictEqual(VB.previewDocs({ i01: { a: { x: 1, u: 200 } } }, { i01: { a: { o: 'h', q: 3, u: 300 } } }).res, 1, 'eydd færsla sem kemur aftur telst endurheimt');
});

t('vetrarjöfnuður: lokaforði flyst áfram og fyrsti skortur finnst', () => {
  const rows = Array.from({ length: 12 }, () => ({ i: 0, e: 0, o: 100, l: 5 }));
  const b = VB.balance({ s0: 500, rows, mn: 0, pr: 0 });
  assert.strictEqual(b.rows[0].close, 395); assert.strictEqual(b.rows[3].close, 80); assert.strictEqual(b.rows[4].close, -25);
  assert.strictEqual(b.firstShort, 4); assert.strictEqual(b.final, 500 - 12 * 105);
});

t('vetrarjöfnuður: skortur á næstu vertíð sést þótt árið gangi upp (samþykkispróf 7)', () => {
  // 50 notað á mánuði, ein uppskera (600) í 9. mánuði. Forðinn fer aldrei undir núll á árinu.
  const rows = Array.from({ length: 12 }, (_, i) => ({ i: i === 8 ? 600 : 0, e: 0, o: 50, l: 0 }));
  const b = VB.balance({ s0: 400, rows, mn: 350, pr: 100 });
  assert.strictEqual(b.rows[7].close, 0); assert.strictEqual(b.firstShort, -1, 'árið gengur upp');
  assert.strictEqual(b.final, 400); assert.strictEqual(b.surplus, 0); assert.strictEqual(b.shortNext, 50, 'vantar 50 upp á lágmark og loforð næstu vertíðar');
  const ok = VB.balance({ s0: 600, rows, mn: 350, pr: 100 });
  assert.strictEqual(ok.final, 600); assert.strictEqual(ok.surplus, 150); assert.strictEqual(ok.shortNext, 0);
});

t('sameining: nýrri færsla vinnur og endurtekinn innlestur breytir engu', () => {
  const local = { a: { v: 1, u: 10 }, b: { v: 1, u: 30 } }, remote = { a: { v: 2, u: 20 }, b: { v: 2, u: 5 }, c: { v: 9, u: 1 } };
  const m = VB.mergeMap(local, remote);
  assert.deepStrictEqual(m.map, { a: { v: 2, u: 20 }, b: { v: 1, u: 30 }, c: { v: 9, u: 1 } });
  assert.deepStrictEqual(m.adopted.sort(), ['a', 'c']); assert.deepStrictEqual(m.push, ['b']);
  const again = VB.mergeMap(m.map, remote);
  assert.deepStrictEqual(again.map, m.map); assert.deepStrictEqual(again.adopted, []);
  const d1 = VB.mergeDocs({ i01: local }, { i01: remote, people: { p: { n: 'x', u: 3 } } });
  const d2 = VB.mergeDocs(d1.docs, { i01: remote, people: { p: { n: 'x', u: 3 } } });
  assert.strictEqual(d1.changed, 3); assert.strictEqual(d2.changed, 0); assert.deepStrictEqual(d2.docs, d1.docs);
});

t('afrit: fram og til baka, og rusl er hafnað', () => {
  const docs = { i01: { 'V01-1-01': VB.applyMark(null, 'v', today, now) }, people: { p1: { n: 'Heimili 2', u: 5 } }, bogus: { x: { u: 1 } } };
  const back = VB.readBundle(JSON.parse(JSON.stringify(VB.makeBundle(docs))));
  assert.deepStrictEqual(back.i01, docs.i01); assert.deepStrictEqual(back.people, docs.people); assert.ok(!back.bogus);
  assert.throws(() => VB.readBundle({ app: 'annad' })); assert.throws(() => VB.readBundle(null)); assert.throws(() => VB.readBundle({ app: VB.APP_ID, schema: 99, docs: {} }));
});

await t('afrit: dulkóðun með lykilorði og rangt lykilorð er hafnað', async () => {
  const text = JSON.stringify(VB.makeBundle({ people: { p1: { n: 'Þórður á Æsustöðum', u: 5 } } }));
  const enc = await VB.encryptText(text, 'rétt lykilorð');
  assert.ok(enc.data && !JSON.stringify(enc).includes('Þórður'));
  assert.strictEqual(await VB.decryptText(enc, 'rétt lykilorð'), text);
  await assert.rejects(VB.decryptText(enc, 'rangt'), /Rangt lykilorð/);
  assert.throws(() => VB.readBundle(enc), /dulkóðað/);
});

t('verkefni: eitt verk á gat með stöðugu auðkenni, og yfirferð á flokk', () => {
  const recs = { 'V01-1-01': VB.applyMark(null, 'm', today, now), 'V04-1-02': VB.applyMark(null, 'h', today, now), 'V07-1-01': VB.applyMark(null, 'u', today, now) };
  const cat = c => SEED.cats[c - 1].n;
  const ts = VB.tasks(SEED.items, it => recs[it.id] || null, 1, today, cat);
  const byId = Object.fromEntries(ts.map(x => [x.id, x]));
  assert.strictEqual(byId['vidb/V01-1-01/urbot'].title, 'Útvega: Neysluvatn í lokuðum ílátum');
  assert.strictEqual(byId['vidb/V04-1-02/prof'].title, 'Prófa: Hleðslubanki, hleðslusnúrur og millistykki');
  assert.ok(byId['vidb/V07-1-01/urbot'].title.startsWith('Laga eða endurnýja'));
  assert.ok(byId['vidb/flokkur-1/yfirferd'].title.includes('4 atriði óyfirfarin'));
  assert.strictEqual(byId['vidb/V01-1-01/urbot'].priority, 4, 'án forgangs er forgangurinn 4');
  assert.strictEqual(new Set(ts.map(x => x.id)).size, ts.length);
  assert.deepStrictEqual(VB.tasks(SEED.items, it => recs[it.id] || null, 1, today, cat), ts, 'sama staða gefur sama lista');
});

t('aðgerðablað: ekkert verk krefst þess að börn séu skilin eftir hjá einum fullorðnum (samþykkispróf 4)', () => {
  const alone = VB.WORKS.filter(w => w.ok[0]).map(w => w.id), two = VB.WORKS.filter(w => w.ok[1]).map(w => w.id);
  assert.ok(!alone.includes('w4') && !alone.includes('w5') && !alone.includes('w8'));
  assert.ok(two.includes('w4') && two.includes('w5'));
  assert.notDeepStrictEqual(alone, two, 'ólík aðgerðaröð eftir fjölda fullorðinna');
  for (const w of VB.WORKS) { assert.strictEqual(w.ok.length, 3); assert.strictEqual(w.why.length, 3); if (!w.ok[0]) assert.ok(w.why[0].startsWith('Fellur út')); }
});

t('vatn: hvert atriði er í undirflokki og allar fimm aðferðir eiga atriði', () => {
  const water = SEED.items.filter(i => i.c === 1), gids = SEED.groups['1'].map(g => g.id);
  assert.strictEqual(water.length, 50);
  for (const it of water) assert.ok(gids.includes(it.g), it.id);
  for (const g of gids) assert.ok(water.some(i => i.g === g), g);
  for (const m of VB.METHODS) assert.ok(water.some(i => i.meth === m.id), m.id);
  for (const want of ['sía', 'eimingartæki', 'sótthreinsitöflur', 'prófstrimlar', 'örverugreining', 'leiðnimælir', 'öskufall'])
    assert.ok(water.some(i => i.n.toLowerCase().includes(want)), want);
});

t('vatn: keðjan telur eftir undirflokkum og aðferð telst ekki tilbúin fyrr en hún er prófuð', () => {
  const recs = { 'X01-1-01': VB.applyMark(null, 'h', today, now), 'X01-1-02': VB.applyMark(null, 'v', today, now), 'X01-3-07': VB.applyMark(null, 'm', today, now) };
  const recOf = it => recs[it.id] || null;
  const ch = VB.chain(SEED.items, recOf, 4, today, 1, SEED.groups['1']);
  assert.strictEqual(ch.length, 7); assert.strictEqual(ch.reduce((a, g) => a + g.k.total, 0), 50);
  const by = Object.fromEntries(ch.map(g => [g.id, g.k]));
  assert.strictEqual(by.sott.ready, 1); assert.strictEqual(by.sia.have, 1); assert.strictEqual(by.eim.gap, 1);
  assert.strictEqual(VB.chain(SEED.items, recOf, 1, today, 1, SEED.groups['1']).reduce((a, g) => a + g.k.total, 0), 5);
  const ms = Object.fromEntries(VB.methods(SEED.items, recOf, today).map(m => [m.id, m.rank]));
  assert.deepStrictEqual(ms, { suda: 2, sia: 1, efni: 0, uv: 0, eiming: 0 });
});

t('vatn: aðferðataflan vísar aðeins í skráðar heimildir', () => {
  const codes = new Set(SEED.sources.flatMap(s => s.codes));
  assert.strictEqual(SEED.ref['1'].rows.length, 10);
  for (const r of SEED.ref['1'].rows) { assert.ok(r.n && r.a && r.l); for (const c of r.s) assert.ok(codes.has(c), c); }
  for (const s of SEED.sources) for (const l of s.links) assert.ok(/^https:\/\//.test(l.u), l.u);
});

t('íslensk fleirtala og tölur', () => {
  assert.strictEqual(VB.plural(1, 'gat', 'göt'), 'gat'); assert.strictEqual(VB.plural(11, 'gat', 'göt'), 'göt'); assert.strictEqual(VB.plural(21, 'gat', 'göt'), 'gat'); assert.strictEqual(VB.plural(0, 'gat', 'göt'), 'göt');
  assert.strictEqual(VB.fmtNum(1234.5), '1.235'); assert.strictEqual(VB.fmtNum(3), '3'); assert.strictEqual(VB.fmtNum(2.75), '2,8'); assert.strictEqual(VB.fmtNum(12000, 0), '12.000');
});

t('útgáfa 0.5: sameinuð atriði eru farin, það sem tók við er til og engin lýsing á einu heimili er í grunnlistanum', () => {
  const ids = new Set(SEED.items.map(i => i.id));
  for (const [old, nw] of Object.entries(SEED.alias)) { assert.ok(!ids.has(old), old); assert.ok(ids.has(nw), nw); }
  assert.strictEqual(Object.keys(SEED.alias).length, 3);
  for (const it of SEED.items) assert.ok(!/Fjórir í þrjá|öll fjögur|norðurhús|fjölskyldusím|ElectroGrow|LifeHouse|GitHub|báðum börnunum|hvort barn/i.test([it.n, it.m, it.v].join(' ')), it.id);
  // heimildaskráin vísar aðeins í opnar heimildir: engin einkaskjöl og engin verkefni eins manns
  for (const s of SEED.sources) {
    for (const l of s.links) assert.ok(!/drive\.google\.com|docs\.google\.com/.test(l.u), s.codes.join(','));
    assert.ok(!/Life Navigation|Skiptikerfi/.test(s.t), s.codes.join(','));
  }
  const by = id => SEED.items.find(i => i.id === id);
  assert.deepStrictEqual(by('V02-1-02').q, [2, 'h', 'stk.']); assert.deepStrictEqual(by('V07-1-01').q, [2, 'h', 'stk.']);
  assert.strictEqual(by('X01-4-06').t, 3, 'flúormæling færð á þriggja mánaða þrep');
  assert.strictEqual(by('X15-leyfi').k, 'Áætlun');
  for (const id of ['X01-daeluafl', 'X03-hitaferill', 'X03-varahitunarprof', 'X02-vikunotkun', 'X14-selrettur', 'X08-farmmidar', 'X15-endurfundakort']) assert.ok(ids.has(id), id);
  assert.ok(SEED.ref['2'] && SEED.ref['2'].rows.length === 6 && SEED.ref['11'] && SEED.ref['11'].rows.length === 6);
  assert.ok(/reiknuð úr listanum hverju sinni/.test(SEED.ref['2'].rows[3].a) && !/\d kcal/.test(SEED.ref['2'].rows[3].a), 'taflan geymir enga tölu sem getur rekið frá gögnunum: karfan er reiknuð í kerfinu');
  assert.ok(SEED.ref['14'].rows.some(r => r.n === 'Selur') && SEED.ref['14'].rows.some(r => r.n === 'Skelfiskur'));
  assert.ok(!SEED.ref['15'].rows.some(r => /þröngt|sjaldan/.test(r.l)), 'engin óstudd orð um tíðni dóma');
  const kc2 = SEED.items.filter(i => i.kc && i.t <= 2).reduce((s, i) => s + i.q[0] * i.kc, 0);
  assert.ok(kc2 > 2800 && kc2 < 3000, 'viðmið listans gefa um 2.900 kcal á fullorðinn á dag: ' + kc2);
  for (const nd of SEED.needs) for (const k of ['store', 'src', 'eq', 'all', 'alt', 'per', 'cover', 'skip']) for (const id of nd[k] || []) assert.ok(ids.has(id), nd.id + ' ' + id);
});

t('matur: barn telst hluti af fullorðnum, og eigin vikunotkun gengur fyrir viðmiði listans', () => {
  const by = id => SEED.items.find(i => i.id === id);
  const ctx = { ad: 2, ch: 2, days: 90 };                                  // 2 + 2 × 0,7 = 3,4 fullorðinsígildi
  assert.ok(Math.abs(VB.eaters(ctx) - 3.4) < 1e-9);
  assert.strictEqual(VB.target(by('X02-hrisgrjon'), ctx), 31);             // 0,1 × 3,4 × 90 = 30,6
  assert.strictEqual(VB.target(by('X02-hrisgrjon'), { ad: 2, ch: 2, days: 90, cf: 0.5 }), 27);
  assert.strictEqual(VB.target(by('X06-sapa'), ctx), 2.9, 'sápa er á mann, ekki á fullorðinsígildi');   // 0,008 × 4 × 90 = 2,88
  assert.strictEqual(VB.target(by('X02-hrisgrjon'), ctx, { wk: 1.4 }), 18, 'vikunotkun 1,4 kg er 0,2 kg á dag');
  assert.strictEqual(VB.target(by('X02-hrisgrjon'), ctx, { wk: 1.4, tq: 50 }), 50, 'eigið viðmið gengur fyrir öllu');
  assert.strictEqual(VB.target(by('X03-eldividur'), ctx), null);
  assert.strictEqual(VB.target(by('X03-eldividur'), ctx, { wk: 0.7 }), 9, 'vikunotkun gefur viðmið þar sem listinn hefur ekkert');
  assert.ok(Math.abs(VB.dailyNeed(by('X02-gas'), ctx, null) - 0.15) < 1e-9);
  assert.ok(Math.abs(VB.dailyNeed(by('X02-gas'), ctx, { wk: 2.1 }) - 0.3) < 1e-9);
  assert.strictEqual(VB.dailyNeed(by('X03-svefnpoki'), ctx, null), null, 'búnaður hefur enga dagsnotkun');
  const r = VB.setPlaceQty({ wk: 1.4 }, 'A', 10, 'kg');
  assert.strictEqual(VB.statusOf(VB.effRec(by('X02-hrisgrjon'), r, ctx), today), 'partial', '10 af 18 kg');
});

t('hvað brestur fyrst: hver nauðsyn er metin á einum stað fyrir allan hópinn', () => {
  const ctx = { ad: 2, ch: 2, days: 90 }, recs = {}, raw = it => recs[it.id] || null;
  const at = P => Object.fromEntries(VB.needsAt(SEED.needs, SEED.items, raw, ctx, P, today).map(x => [x.id, x]));
  let A = at('A');
  assert.deepStrictEqual(Object.keys(A), SEED.needs.map(n => n.id));
  for (const k in A) assert.strictEqual(A[k].st, 'unknown', k + ': ekkert talið er óvissa, ekki öryggi');
  assert.strictEqual(VB.firstFail(Object.values(A)), null);
  assert.ok(!('bleyjur' in Object.fromEntries(VB.needsAt(SEED.needs, SEED.items, raw, { ad: 2, ch: 0, days: 90 }, 'A', today).map(x => [x.id, x]))), 'engin börn, engar bleyjur');
  assert.strictEqual(VB.needsAt(SEED.needs, SEED.items, raw, { ad: 0, ch: 0, days: 90 }, 'A', today)[0].t, 'Skráðu fjölda í hópnum.');

  recs['V01-1-01'] = VB.setPlaceQty(null, 'A', 48, 'L');                           // 48 ÷ 12 = 4 dagar á A
  recs['X02-hrisgrjon'] = VB.setPlaceQty(null, 'A', 46, 'kg');                     // 165.600 kcal ÷ 7.140 = 23 dagar
  recs['X03-svefnpoki'] = VB.setPlaceQty(null, 'A', 4, 'stk.');
  recs['X06-sapa'] = VB.setPlaceQty(null, 'A', 1, 'kg');                           // 1 ÷ 0,032 = 31 dagur
  recs['X06-salernispappir'] = VB.setPlaceQty(null, 'A', 60, 'rúllur');            // 60 ÷ 0,6 = 100 dagar
  recs['X09-einnotableyjur'] = VB.setPlaceQty(null, 'A', 120, 'stk.');             // 120 ÷ 12 = 10 dagar
  for (const id of ['X03-gasofn', 'X03-kamina', 'X03-steinoliuofn']) recs[id] = VB.applyMark(null, 'm', today, now);
  A = at('A'); let B = at('B');
  assert.strictEqual(A.vatn.st, 'short'); assert.strictEqual(A.vatn.days, 4); assert.ok(/4 daga/.test(A.vatn.t) && /Engin vatnsleið er skráð á staðnum/.test(A.vatn.t));
  assert.strictEqual(A.matur.st, 'short'); assert.strictEqual(Math.floor(A.matur.days), 23);
  assert.strictEqual(A.svefn.st, 'ok'); assert.strictEqual(A.hiti.st, 'none'); assert.strictEqual(A.hiti.days, 0);
  assert.strictEqual(A.hreinl.st, 'short'); assert.strictEqual(Math.floor(A.hreinl.days), 31); assert.ok(/Sápa/.test(A.hreinl.t), A.hreinl.t);
  assert.strictEqual(A.bleyjur.st, 'short'); assert.strictEqual(A.bleyjur.days, 10);
  assert.strictEqual(A.ljos.st, 'unknown'); assert.strictEqual(A.eldun.st, 'unknown');
  assert.strictEqual(VB.firstFail(Object.values(A)).id, 'hiti', 'það sem vantar alveg brestur á degi 0');
  assert.strictEqual(B.vatn.st, 'none'); assert.strictEqual(B.matur.st, 'none'); assert.strictEqual(B.svefn.st, 'none');
  assert.strictEqual(VB.needOrder(Object.values(A))[0].st, 'none'); assert.strictEqual(VB.needOrder(Object.values(A)).pop().st, 'ok');

  // Sía sem er til á B en óprófuð breytir engu um daga. Prófuð sía ein gefur heldur enga daga: aðeins staðfest vatnsleið lengir endinguna.
  recs['X01-1-01'] = Object.assign(VB.applyMark(null, 'h', today, now), { pl: 'B' });
  assert.strictEqual(at('B').vatn.st, 'none'); assert.ok(/óprófaður/.test(at('B').vatn.t));
  recs['X01-1-01'] = Object.assign(VB.applyMark(null, 'v', today, now), { pl: 'B' });
  assert.strictEqual(at('B').vatn.st, 'none', 'prófuð sía án bóls og afkasta lengir ekki þekkta endingu'); assert.strictEqual(at('B').vatn.days, 0);
  assert.ok(/Ekkert vatnsból er staðfest á staðnum/.test(at('B').vatn.t) && /Afköst óstaðfest á staðnum/.test(at('B').vatn.t), at('B').vatn.t);
  assert.strictEqual(at('A').vatn.st, 'short', 'sían er á B, ekki á A');
  recs['X01-2-01'] = VB.applyMark(null, 'v', today, now);
  assert.ok(/ekki sett á stað/.test(at('B').vatn.t), 'ból án staðar gildir hvergi: ' + at('B').vatn.t);
  recs['X01-2-01'] = VB.setVerified(VB.setPlaceQty(null, 'B', 1, 'ból'), 'B', true, today);
  assert.strictEqual(at('B').vatn.st, 'none', 'ból og hreinsun duga ekki án mældra afkasta'); assert.ok(/Afköst óstaðfest/.test(at('B').vatn.t) && !/vatnsból/i.test(at('B').vatn.t), at('B').vatn.t);
  recs['V01-3-03'] = VB.setVerified(VB.setPlaceQty(null, 'A', 40, 'L á dag'), 'A', true, today);
  assert.strictEqual(at('B').vatn.st, 'none', 'afköstin eru mæld á A, ekki á B');
  recs['V01-3-03'] = VB.setPlaceQty(null, 'B', 40, 'L á dag');
  assert.strictEqual(at('B').vatn.st, 'untested', 'talan er skráð en óstaðfest: leiðin myndi duga'); assert.strictEqual(at('B').vatn.days, Infinity);
  recs['V01-3-03'] = VB.setVerified(recs['V01-3-03'], 'B', true, today);
  assert.strictEqual(at('B').vatn.st, 'ok'); assert.strictEqual(at('B').vatn.days, Infinity); assert.ok(/40 L á dag á móti 12 L dagsþörf/.test(at('B').vatn.t), at('B').vatn.t);
  assert.ok(/Dagleg vatnsvinna með afleysingu er óæfð/.test(at('B').vatn.t));
  recs['V01-3-03'] = VB.setVerified(VB.setPlaceQty(null, 'B', 6, 'L á dag'), 'B', true, today);    // helmingur dagsþarfar og ekkert geymt á B
  assert.strictEqual(at('B').vatn.st, 'short'); assert.strictEqual(at('B').vatn.days, 0); assert.ok(/nær ekki dagsþörfinni/.test(at('B').vatn.t));
  delete recs['V01-3-03']; recs['X01-3-14'] = Object.assign(VB.applyMark(null, 'v', today, now), { pl: 'B' });
  assert.strictEqual(at('B').vatn.st, 'none', 'dagleg vatnsvinna ein og sér gefur aldrei daga');

  // Kamína prófuð á B og viður talinn: án skráðrar notkunar er endingin óviss, með vikunotkun reiknast hún.
  recs['X03-kamina'] = Object.assign(VB.applyMark(null, 'v', today, now), { pl: 'B' });
  recs['X03-eldividur'] = VB.setPlaceQty(null, 'B', 3, 'm³');
  assert.strictEqual(at('B').hiti.st, 'unknown'); assert.ok(/notkun ómæld/.test(at('B').hiti.t));
  recs['X03-eldividur'].wk = 0.7;                                                  // 0,1 m³ á dag: 30 dagar
  assert.strictEqual(at('B').hiti.st, 'short'); assert.strictEqual(Math.round(at('B').hiti.days), 30);
  recs['X03-eldividur'] = Object.assign(VB.setPlaceQty(null, 'B', 12, 'm³'), { wk: 0.7 });
  assert.strictEqual(at('B').hiti.st, 'ok');
  assert.strictEqual(at('A').hiti.st, 'none', 'kamínan er á B');

  // Kamar á B: pokar og þekjuefni skipta þá ekki máli. Taubleyjur prófaðar á A leysa einnota bleyjur af hólmi.
  recs['X06-kamar'] = Object.assign(VB.applyMark(null, 'v', today, now), { pl: 'B' });
  assert.strictEqual(at('B').salerni.st, 'ok');
  recs['X09-taubleyjur'] = VB.applyMark(VB.setPlaceQty(null, 'A', 50, 'stk.'), 'v', today, now);
  assert.strictEqual(at('A').bleyjur.st, 'ok');
  recs['X09-einnotableyjur'] = VB.applyMark(null, 'x', today, now); recs['X09-taubleyjur'] = VB.applyMark(null, 'x', today, now);
  assert.ok(!('bleyjur' in at('A')), 'á ekki við: nauðsynin hverfur');

  // Svefnpokar ótaldir: þá ræður grunnatriðið um svefnbúnað ef það er skráð á staðinn. Máltíðir teljast þriðjungur úr degi.
  assert.strictEqual(at('B').svefn.st, 'none', 'pokarnir eru taldir, og þeir eru á A');
  delete recs['X03-svefnpoki'];
  assert.strictEqual(at('B').svefn.st, 'unknown');
  recs['V03-1-01'] = Object.assign(VB.applyMark(null, 'v', today, now), { pl: 'B' });
  assert.strictEqual(at('B').svefn.st, 'ok'); assert.strictEqual(at('A').svefn.st, 'unknown', 'ótalið á A er óvissa');
  recs['V03-1-01'] = VB.applyMark(null, 'h', today, now);
  assert.ok(/ekki skráð á stað/.test(at('B').svefn.t), at('B').svefn.t);
  const before = at('B').matur.days || 0;
  recs['X02-neydarskammtar'] = VB.setPlaceQty(null, 'B', 12, 'máltíðir');                 // 12 × 700 kcal
  assert.ok(Math.abs(at('B').matur.days - before - 8400 / 7140) < 1e-9, 'máltíð telst 700 kcal');
  assert.strictEqual(VB.kcalOf(SEED.items.find(i => i.id === 'X02-hrisgrjon'), null), 3600); assert.strictEqual(VB.kcalOf(SEED.items.find(i => i.id === 'X02-salt'), null), 0);
});

t('útgáfa 0.7: eldsneyti telst aðeins með tæki sem brennir því og er á staðnum', () => {
  const ctx = { ad: 2, ch: 2, days: 90 }, recs = {}, raw = it => recs[it.id] || null;
  const hiti = P => VB.needsAt(SEED.needs, SEED.items, raw, ctx, P, today).find(x => x.id === 'hiti');
  const eldun = P => VB.needsAt(SEED.needs, SEED.items, raw, ctx, P, today).find(x => x.id === 'eldun');
  const on = (mark, P) => Object.assign(VB.applyMark(null, mark, today, now), { pl: P });
  // Kamína prófuð á B með við í 30 daga. Gas til hitunar er líka á B, en enginn gasofn: gasið telst ekki.
  recs['X03-kamina'] = on('v', 'B');
  recs['X03-eldividur'] = Object.assign(VB.setPlaceQty(null, 'B', 3, 'm³'), { wk: 0.7 });
  recs['X03-gasfordi'] = Object.assign(VB.setPlaceQty(null, 'B', 22, 'kg'), { wk: 7 });       // 22 dagar ef gasofn væri til
  assert.strictEqual(Math.round(hiti('B').days), 30, 'aðeins viðurinn telst');
  // Óprófaður gasofn við hlið prófaðrar kamínu: gasið telst ekki, og það er sagt berum orðum.
  recs['X03-gasofn'] = on('h', 'B');
  assert.strictEqual(Math.round(hiti('B').days), 30); assert.ok(/Ekki talið með, því tækið er óprófað: Gas til hitunar/.test(hiti('B').t), hiti('B').t);
  recs['X03-gasofn'] = on('v', 'B');
  assert.strictEqual(Math.round(hiti('B').days), 52, 'prófaður gasofn: gasið leggst við viðinn');
  // Aðeins óprófaður gasofn: gasið telst, en niðurstaðan er merkt óprófuð þegar hún nær þrepinu.
  delete recs['X03-kamina']; recs['X03-gasofn'] = on('h', 'B'); recs['X03-gasfordi'] = Object.assign(VB.setPlaceQty(null, 'B', 100, 'kg'), { wk: 7 });
  assert.strictEqual(hiti('B').st, 'untested'); assert.strictEqual(Math.round(hiti('B').days), 100, 'viðurinn telst ekki án kamínu');
  // Steinolíuofn og steinolía eiga saman. Olían er nú sér atriði með eigin magni.
  for (const k of Object.keys(recs)) delete recs[k];
  recs['X03-steinoliuofn'] = on('v', 'B');
  assert.strictEqual(hiti('B').st, 'unknown'); assert.ok(/ótalið/.test(hiti('B').t), hiti('B').t);
  recs['X03-steinolia'] = Object.assign(VB.setPlaceQty(null, 'B', 20, 'L'), { wk: 7 });
  assert.strictEqual(hiti('B').st, 'short'); assert.strictEqual(Math.round(hiti('B').days), 20);
  // Eldun: gas telst með prímus eða gasgrilli, viður með viðareldavél eða kamínu með hellu.
  recs['X02-gas'] = VB.setPlaceQty(null, 'B', 9, 'kg');                                          // 9 ÷ 0,15 = 60 dagar
  assert.strictEqual(eldun('B').st, 'unknown', 'enginn eldunarbúnaður yfirfarinn');
  recs['X03-kamina'] = on('v', 'B');
  assert.strictEqual(eldun('B').st, 'unknown', 'kamína sem aðeins hitar er ekki eldunartæki'); assert.ok(/óyfirfarinn/.test(eldun('B').t), eldun('B').t);
  recs['X02-eldavel'] = on('v', 'B');
  assert.strictEqual(eldun('B').st, 'unknown', 'viðareldavél brennir ekki gasi og viðurinn er ótalinn'); assert.ok(/Þurr eldiviður/.test(eldun('B').t), eldun('B').t);
  recs['X02-1-01'] = on('v', 'B');
  assert.strictEqual(Math.round(eldun('B').days), 60);
  for (const d of SEED.needs) if (d.pairs) {
    assert.deepStrictEqual([...new Set(d.pairs.flatMap(p => p[1]))].sort(), d.eq.slice().sort(), d.id + ': hvert tæki á sitt eldsneyti');
    for (const p of d.pairs) assert.strictEqual(SEED.items.find(i => i.id === p[0]).k, 'Birgðir', p[0]);
  }
});

t('útgáfa 0.7: ónothæft telst ekki, og gömul merking víkur fyrir magni sem er skráð á eftir', () => {
  const ctx = { ad: 2, ch: 2, days: 90 }, recs = {}, raw = it => recs[it.id] || null, by = id => SEED.items.find(i => i.id === id);
  const at = P => Object.fromEntries(VB.needsAt(SEED.needs, SEED.items, raw, ctx, P, today).map(x => [x.id, x]));
  recs['X02-hrisgrjon'] = VB.setPlaceQty(null, 'A', 46, 'kg');
  recs['V01-1-01'] = VB.setPlaceQty(null, 'A', 48, 'L');
  recs['X03-svefnpoki'] = VB.setPlaceQty(null, 'A', 4, 'stk.');
  recs['X06-sapa'] = VB.setPlaceQty(null, 'A', 1, 'kg'); recs['X06-salernispappir'] = VB.setPlaceQty(null, 'A', 60, 'rúllur');
  let A = at('A');
  assert.strictEqual(Math.floor(A.matur.days), 23); assert.strictEqual(A.vatn.days, 4); assert.strictEqual(A.svefn.st, 'ok'); assert.strictEqual(Math.floor(A.hreinl.days), 31);
  for (const id of ['X02-hrisgrjon', 'V01-1-01', 'X03-svefnpoki', 'X06-sapa']) recs[id] = VB.applyMark(recs[id], 'u', today, now);
  A = at('A');
  assert.strictEqual(A.matur.st, 'none', 'ónothæfur matur gefur enga orku'); assert.strictEqual(A.vatn.st, 'none'); assert.strictEqual(A.svefn.st, 'none'); assert.strictEqual(A.hreinl.st, 'none');
  assert.strictEqual(VB.qtyOf(recs['X02-hrisgrjon']), 46, 'magnið er enn skráð, það telst bara ekki');
  // Merkt „vantar“ fyrst og talið á eftir: talningin ræður, líka þar sem ekkert viðmið er til.
  recs['X02-hrisgrjon'] = VB.setPlaceQty(VB.applyMark(null, 'm', today, now), 'A', 46, 'kg');
  assert.strictEqual(VB.markOf(recs['X02-hrisgrjon']), 'm', 'geymda merkingin er enn „vantar“');
  assert.strictEqual(Math.floor(at('A').matur.days), 23);
  const wood = VB.setPlaceQty(VB.applyMark(null, 'm', today, now), 'B', 3, 'm³');
  assert.strictEqual(VB.statusOf(VB.effRec(by('X03-eldividur'), wood, ctx), today), 'have', 'án viðmiðs: talið magn er til');
  // Notandinn sér „Til“ og ýtir á „Vantar“: þá gildir merkingin, þótt geymda merkingin hafi verið sú sama fyrir.
  const seen = VB.markOf(VB.effRec(by('X03-eldividur'), wood, ctx));
  assert.strictEqual(seen, 'h');
  assert.strictEqual(VB.statusOf(VB.effRec(by('X03-eldividur'), VB.applyMark(wood, 'm', today, now, seen), ctx), today), 'gap', 'merkt eftir talningu: merkingin stendur');
  assert.strictEqual(VB.markOf(VB.applyMark(VB.applyMark(null, 'h', today, now), 'h', today, now, 'h')), 'n', 'sama merking aftur hreinsar');
  // Merkt „vantar“ eftir talningu: staðan er gat, en skráð magn er áfram talið, eins og á innkaupalistanum.
  recs['X02-hrisgrjon'] = VB.applyMark(VB.setPlaceQty(null, 'A', 46, 'kg'), 'm', today, now);
  assert.strictEqual(Math.floor(at('A').matur.days), 23);
  assert.strictEqual(VB.compare([by('X02-hrisgrjon')], raw, ctx, 4, today)[0].q, 46);
});

t('útgáfa 0.7: atriðin sem ráða hverri nauðsyn, og leiðréttingar úr rýni', () => {
  const by = id => SEED.items.find(i => i.id === id), parts = id => VB.needParts(SEED.needs.find(n => n.id === id), SEED.items, () => null);
  assert.deepStrictEqual(parts('vatn').map(p => p.role), ['store', 'meth', 'src', 'cap', 'sup']);
  assert.strictEqual(parts('vatn').find(p => p.role === 'meth').ids.length, 9);
  assert.deepStrictEqual(parts('vatn').find(p => p.role === 'cap').ids, ['V01-3-03']); assert.deepStrictEqual(parts('vatn').find(p => p.role === 'sup').ids, ['X01-3-14']);
  assert.deepStrictEqual(parts('matur').map(p => p.role), ['food']); assert.strictEqual(parts('matur')[0].ids.length, 18, '17 með orkugildi og neyðarskammtar taldir í máltíðum');
  assert.deepStrictEqual(parts('hiti'), [{ role: 'eq', ids: ['X03-gasofn', 'X03-kamina', 'X03-steinoliuofn'] }, { role: 'fuel', ids: ['X03-gasfordi', 'X03-eldividur', 'X03-steinolia'] }]);
  assert.deepStrictEqual(parts('salerni').map(p => p.role), ['eq', 'all']);
  assert.deepStrictEqual(parts('bleyjur').map(p => p.role), ['all', 'cover']);
  const all = new Set();
  for (const d of SEED.needs) { const seen = new Set(); for (const p of VB.needParts(d, SEED.items, () => null)) for (const id of p.ids) { assert.ok(by(id), id); assert.ok(!seen.has(id), d.id + ' ' + id); seen.add(id); all.add(id); } }
  assert.strictEqual(all.size, 60, 'ólík atriði sem ráða greiningunni');
  assert.deepStrictEqual(VB.needParts(null, SEED.items), []);
  // Úr rýni ChatGPT 0.6.1, eftir sannprófun á heimild: opin brennsla úrgangs er óheimil.
  assert.ok(!/brennsla á pappír/i.test(by('X06-brennsla').n)); assert.ok(/óheimil/.test(by('X06-brennsla').m)); assert.deepStrictEqual(by('X06-brennsla').s, ['URGLOG', 'Mat']);
  assert.ok(!/heila nótt/.test(by('X03-varahitunarprof').n));
  const codes = new Set(SEED.sources.flatMap(s => s.codes));
  for (const c of ['URGLOG', 'UNORK', 'GRCO']) assert.ok(codes.has(c), c);
  assert.strictEqual(SEED.sources.length, 40);
  assert.deepStrictEqual(SEED.ref['2'].rows.find(r => r.n === 'Orka').s, ['UNORK', 'Mat']);
});

t('sameinuð atriði: færsla flyst á atriðið sem tók við, einu sinni, og ekkert er lagt saman sjálfkrafa', () => {
  const docs = { i02: { 'X02-dosaopnarar': Object.assign(VB.setPlaceQty(null, 'A', 2, 'stk.'), { u: 5 }) }, i15: { 'X15-utgangsslokkvitaeki': Object.assign(VB.applyMark(null, 'h', today, 5), { nt: 'við bakdyr' }) },
    i07: { 'X07-varautvarp': Object.assign(VB.setPlaceQty(null, 'A', 1, 'stk.'), { u: 5 }), 'V07-1-01': Object.assign(VB.setPlaceQty(null, 'B', 1, 'stk.'), { u: 5 }) } };
  const ch = VB.migrate(docs, SEED.alias, 99);
  assert.strictEqual(VB.qtyOf(docs.i02['V02-1-02']), 2); assert.deepStrictEqual(docs.i02['X02-dosaopnarar'], { x: 1, u: 99 });
  assert.strictEqual(docs.i11['X11-slokkvitaeki'].nt, 'við bakdyr', 'flyst milli flokka'); assert.ok(docs.i15['X15-utgangsslokkvitaeki'].x);
  assert.strictEqual(VB.qtyOf(docs.i07['V07-1-01']), 1, 'bæði hafa gögn: ekkert lagt saman'); assert.ok(!docs.i07['X07-varautvarp'].x, 'eldri færslan stendur');
  assert.strictEqual(ch.length, 4);
  assert.deepStrictEqual(VB.migrate(docs, SEED.alias, 100), [], 'önnur umferð breytir engu');
  assert.strictEqual(VB.catOfId('V07-1-01'), 7); assert.strictEqual(VB.catOfId('X15-leyfi'), 15); assert.strictEqual(VB.catOfId('Eabc'), 0);
});

t('persónulag: forgangur, eigið viðmið og magn leggjast við án þess að skrifa yfir það sem er skráð', () => {
  const csv = '﻿id,a_ekki_vid,mitt_vidmid,forgangur,til_magn,stadur,athugasemd\r\nV01-1-01,,,1,,,"Telja vatn, á báðum stöðum."\r\nX02-hrisgrjon,,40,2,12,B,\r\nX09-ungbarnablanda,x,,,,,\r\nEIGID,,,1,,,Vetrarpróf á A og B (flokkur 3)\r\n\r\n';
  const rows = VB.readLayer(csv);
  assert.strictEqual(rows.length, 4);
  assert.deepStrictEqual(rows[0], { id: 'V01-1-01', x: false, tq: null, pr: 1, q: null, pl: '', nt: 'Telja vatn, á báðum stöðum.' });
  assert.deepStrictEqual([rows[1].tq, rows[1].pr, rows[1].q, rows[1].pl], [40, 2, 12, 'B']); assert.strictEqual(rows[2].x, true);
  let r = VB.applyLayer(null, rows[1], 'kg');
  assert.deepStrictEqual([r.pr, r.tq, VB.placeQty(r).B, r.un], [2, 40, 12, 'kg']);
  assert.strictEqual(VB.applyLayer(r, rows[1], 'kg'), null, 'sama röð aftur breytir engu');
  const mine = Object.assign(VB.setPlaceQty(null, 'B', 30, 'kg'), { pr: 1, tq: 60 });
  assert.strictEqual(VB.applyLayer(mine, rows[1], 'kg'), null, 'það sem notandinn skráði stendur');
  r = VB.applyLayer(null, rows[0], 'L'); assert.strictEqual(r.pr, 1); assert.strictEqual(r.nt, 'Telja vatn, á báðum stöðum.');
  assert.strictEqual(VB.applyLayer(VB.applyMark(null, 'h', today, now), rows[2], ''), null, 'merkt atriði verður ekki „á ekki við“');
  assert.strictEqual(VB.markOf(VB.applyLayer(null, rows[2], '')), 'x');
  assert.strictEqual(VB.ownId('Vetrarpróf á A og B'), VB.ownId('Vetrarpróf á A og B')); assert.notStrictEqual(VB.ownId('a'), VB.ownId('b')); assert.ok(/^EP[a-z0-9]+$/.test(VB.ownId('Vetrarpróf')));
  assert.throws(() => VB.readLayer('nafn;magn\nx;1'), /ekki persónulag/); assert.throws(() => VB.readLayer(''), /tóm/);
  assert.strictEqual(VB.readLayer('id;forgangur;athugasemd\nV01-1-01;3;með; semíkommu')[0].pr, 3, 'semíkomma sem skiltákn');
});

t('hópurinn: einingar leggjast saman, og sá sem þarf aðstoð telst í birgðum en ber ekki verkin', () => {
  const t = VB.groupTotals([{ ad: 2, ch: 1, as: 0 }, { ad: 3, ch: 2 }, { ad: 2, ch: 0, as: 2 }, { ad: '', ch: null, as: 5 }]);
  assert.deepStrictEqual(t, { ad: 7, ch: 3, as: 2 }, 'aldrei fleiri sem þurfa aðstoð en fullorðnir í einingunni');
  assert.deepStrictEqual(VB.workforce(7, 3, 2), { able: 5, care: 5 });
  assert.deepStrictEqual(VB.workforce(2, 2, 0), { able: 2, care: 2 }); assert.deepStrictEqual(VB.workforce(1, 0, 4), { able: 0, care: 1 });
  assert.deepStrictEqual(VB.groupTotals([]), { ad: 0, ch: 0, as: 0 });
  const by = id => SEED.items.find(i => i.id === id);
  assert.strictEqual(VB.target(by('V01-1-01'), { ad: 7, ch: 3, days: 90 }), 420);                 // 3 L × 10 × 14 dagar
  assert.ok(Math.abs(VB.eaters({ ad: 7, ch: 3 }) - 9.1) < 1e-9);
});

t('breytingar á grunnlistanum: aðeins frávikin geymast, upprunalegi textinn er til og endurstilling skilar honum', () => {
  const base = SEED.items.find(i => i.id === 'X01-1-01');
  assert.strictEqual(VB.mergeItem(base, null), base); assert.strictEqual(VB.mergeItem(base, { x: 1 }), base);
  let e = VB.setEdit(base, null, 'n', 'Sawyer-sía í bakpokanum');
  assert.deepStrictEqual(e, { n: 'Sawyer-sía í bakpokanum' });
  let it = VB.mergeItem(base, e);
  assert.strictEqual(it.n, 'Sawyer-sía í bakpokanum'); assert.strictEqual(it.ed, 1); assert.strictEqual(it.m, base.m, 'ósnert svið fylgja grunnlistanum');
  assert.strictEqual(base.n, 'Ferðasía í burðartösku', 'grunnlistinn sjálfur breytist ekki');
  e = VB.setEdit(base, e, 't', 2); e = VB.setEdit(base, e, 'q', [2, 'h', 'stk.']); e = VB.setEdit(base, e, 'm', '');
  it = VB.mergeItem(base, e);
  assert.deepStrictEqual([it.t, it.q, it.m], [2, [2, 'h', 'stk.'], '']);
  assert.strictEqual(VB.target(it, { ad: 2, ch: 2, days: 90 }), 2);
  e = VB.setEdit(base, e, 'c', 8);                                         // fært í annan flokk: staðan er áfram geymd með þeim gamla
  it = VB.mergeItem(base, e);
  assert.deepStrictEqual([it.c, it.c0, it.g], [8, 1, '']);
  e = VB.setEdit(base, e, 'c', 1); assert.ok(!('c' in e) && !('g' in e)); assert.strictEqual(VB.mergeItem(base, e).g, base.g);
  e = VB.setEdit(base, e, 'n', base.n); e = VB.setEdit(base, e, 't', base.t); e = VB.setEdit(base, e, 'q', []); e = VB.setEdit(base, e, 'm', base.m);
  assert.strictEqual(e, null, 'allt eins og í grunnlistanum: engin breytingafærsla');
  const withQ = SEED.items.find(i => i.id === 'X02-hrisgrjon');
  const none = VB.mergeItem(withQ, VB.setEdit(withQ, null, 'q', []));
  assert.ok(!none.q && none.ed === 1, 'viðmið fellt niður'); assert.strictEqual(VB.target(none, { ad: 2, ch: 2, days: 90 }), null);
  assert.strictEqual(VB.setEdit(withQ, null, 'q', withQ.q.slice()), null);
  assert.strictEqual(VB.mergeItem(withQ, VB.setEdit(withQ, null, 'kc', 3500)).kc, 3500);
  assert.ok(VB.DOC_IDS.includes('edits') && VB.DOC_IDS.includes('moves'));
});

t('forgangur: eigin forgangur ræður röðinni og óyfirfarið atriði með forgang þarf athygli', () => {
  const recs = { 'V04-4-01': VB.applyMark(null, 'm', today, now), 'V02-1-01': Object.assign(VB.applyMark(null, 'h', today, now), { pr: 2 }), 'X13-uthald': { pr: 1 }, 'V03-2-01': VB.applyMark(null, 'm', today, now) };
  const recOf = it => recs[it.id] || null, cat = c => SEED.cats[c - 1].n;
  const a = VB.attention(VB.summarize(SEED.items, recOf, 4, today).rows);
  assert.deepStrictEqual(a.map(x => x.it.id), ['X13-uthald', 'V02-1-01', 'V03-2-01', 'V04-4-01']);
  assert.strictEqual(a[0].st, 'unknown'); assert.strictEqual(a[0].pr, 1);
  const ts = VB.tasks(SEED.items, recOf, 4, today, cat), by = Object.fromEntries(ts.map(x => [x.id, x]));
  assert.strictEqual(by['vidb/X13-uthald/yfirferd'].priority, 1); assert.ok(by['vidb/X13-uthald/yfirferd'].title.startsWith('Fara yfir: '));
  assert.strictEqual(by['vidb/V02-1-01/prof'].priority, 2); assert.strictEqual(by['vidb/V03-2-01/urbot'].priority, 4);
  const only = VB.tasks(SEED.items, recOf, 4, today, cat, { onlyPr: true });
  assert.deepStrictEqual(only.map(x => x.ref), ['X13-uthald', 'V02-1-01']);
  assert.strictEqual(VB.prOf({ pr: 7 }), 0); assert.strictEqual(VB.prOf({ pr: '2' }), 2); assert.strictEqual(VB.prOf(null), 0);
});

t('flutningur: sending dregur frá upprunastað, það sem er á leiðinni telst hvergi og móttaka bætir heilu við', () => {
  let r = VB.setPlaceQty(VB.setPlaceQty(null, 'A', 8, 'stk.'), 'B', 4, 'stk.');     // 12 teppi: 8 á A og 4 á B
  assert.strictEqual(VB.moveOut(r, 'A', 9), null, 'meira en er til á staðnum er hafnað'); assert.strictEqual(VB.moveOut(r, 'A', 0), null);
  r = VB.moveOut(r, 'A', 6);
  assert.deepStrictEqual(VB.placeQty(r), { A: 2, B: 4 }); assert.strictEqual(VB.qtyOf(r), 6);
  const moves = [{ it: 'X03-ullarteppi', fr: 'A', to: 'B', q: 6, st: 's' }, { it: 'X03-ullarteppi', fr: 'A', to: 'B', q: 3, st: 'r' }, { it: 'annad', q: 5, st: 's' }];
  assert.strictEqual(VB.inTransit(moves, 'X03-ullarteppi'), 6);
  r = VB.moveIn(r, 'B', 5);                                                          // 5 heil, 1 skemmt
  assert.deepStrictEqual(VB.placeQty(r), { A: 2, B: 9 }); assert.strictEqual(VB.qtyOf(r), 11);
  assert.strictEqual(VB.atPlace(r, 'B'), 9); assert.strictEqual(VB.atPlace(r, 'C'), 0);
  assert.strictEqual(VB.atPlace(VB.moveIn(null, 'C', 2), 'C'), 2);
});

// ---------- Útgáfa 0.9: samþykkispróf úr rýni ChatGPT á 0.8 (auðkennin eru úr prof/Samthykkisprof.csv) ----------
const by9 = id => SEED.items.find(i => i.id === id);
const need9 = (recs, ctx, P, id) => VB.needsAt(SEED.needs, SEED.items, it => recs[it.id] || null, ctx, P, today).find(x => x.id === id);
const on9 = (mark, P) => Object.assign(VB.applyMark(null, mark, today, now), { pl: P });

t('útgáfa 0.9, V01: ból á A, sía og vinnuæfing á B gefa B enga staðfesta viðbótarþekju', () => {
  const ctx = { ad: 2, ch: 0, days: 14 }, recs = {};
  recs['X01-2-01'] = VB.setVerified(VB.setPlaceQty(null, 'A', 1, 'ból'), 'A', true, today);
  recs['X01-1-01'] = on9('v', 'B'); recs['X01-3-14'] = on9('v', 'B');
  let b = need9(recs, ctx, 'B', 'vatn');
  assert.strictEqual(b.st, 'unknown', 'í 0.8 var þetta ok og óendanlegt'); assert.strictEqual(b.days, null);
  assert.ok(/Geymt vatn er ótalið/.test(b.t) && /Ekkert vatnsból er staðfest á staðnum/.test(b.t) && /Afköst óstaðfest á staðnum/.test(b.t), b.t);
  recs['V01-1-01'] = VB.setPlaceQty(null, 'B', 12, 'L');
  b = need9(recs, ctx, 'B', 'vatn');
  assert.strictEqual(b.st, 'short'); assert.strictEqual(b.days, 2, 'aðeins geymda vatnið telst: 12 L ÷ 6 L á dag');
  // Mæling á A gefur B ekkert, og A vantar hreinsun þótt bólið sé þar.
  recs['V01-3-03'] = VB.setVerified(VB.setPlaceQty(null, 'A', 50, 'L á dag'), 'A', true, today);
  assert.strictEqual(need9(recs, ctx, 'B', 'vatn').days, 2);
  const a = need9(recs, ctx, 'A', 'vatn');
  assert.strictEqual(a.st, 'none'); assert.ok(/Engin hreinsiaðferð er skráð á staðnum/.test(a.t) && !/vatnsból/i.test(a.t), a.t);
  // Tölur skráðar á B: staðfestingin á A fylgir þeim ekki. Leiðin gæti dugað, en hún er óstaðfest þar til hver staður er staðfestur.
  recs['X01-2-01'] = VB.setPlaceQty(recs['X01-2-01'], 'B', 1, 'ból');
  recs['V01-3-03'] = VB.setPlaceQty(recs['V01-3-03'], 'B', 8, 'L á dag');
  b = need9(recs, ctx, 'B', 'vatn');
  assert.strictEqual(b.st, 'untested', 'ein staðfesting gildir ekki á tveimur stöðum'); assert.ok(/Vatnsból er skráð á staðnum en óstaðfest/.test(b.t) && /ekki staðfest þar/.test(b.t), b.t);
  assert.deepStrictEqual([VB.ppRank(recs['X01-2-01'], 'A', today), VB.ppRank(recs['X01-2-01'], 'B', today), VB.ppRank(recs['X01-2-01'], 'C', today)], [2, 1, 0]);
  assert.strictEqual(VB.statusOf(VB.effRec(by9('X01-2-01'), recs['X01-2-01'], ctx), today), 'have', 'atriðið er ekki tilbúið fyrr en hver staður með tölu er staðfestur');
  recs['X01-2-01'] = VB.setVerified(recs['X01-2-01'], 'B', true, today);
  assert.strictEqual(VB.statusOf(VB.effRec(by9('X01-2-01'), recs['X01-2-01'], ctx), today), 'ready');
  assert.strictEqual(need9(recs, ctx, 'B', 'vatn').st, 'untested', 'afköstin á B eru enn óstaðfest');
  recs['V01-3-03'] = VB.setVerified(recs['V01-3-03'], 'B', true, today);
  // Þegar ból, hreinsun og mæld afköst eru öll staðfest á B telst innflæðið þar.
  b = need9(recs, ctx, 'B', 'vatn');
  assert.strictEqual(b.st, 'ok'); assert.strictEqual(b.days, Infinity); assert.ok(/miðað við þessar forsendur/.test(b.t), b.t);
  assert.ok(!/óæfð/.test(b.t), 'vatnsvinnan er æfð á B');
  // Talan er tala á stað: hún leggst ekki saman milli staða og á sér ekkert samlagt viðmið.
  assert.strictEqual(by9('V01-3-03').pp, 1); assert.strictEqual(by9('V01-3-03').q, undefined); assert.strictEqual(VB.unitOf(by9('V01-3-03'), null), 'L á dag');
  assert.strictEqual(by9('X01-2-01').pp, 1); assert.strictEqual(VB.unitOf(by9('X01-2-01'), null), 'ból');
});

t('útgáfa 0.9, V02: daglegt uppgjör á vatni, fjórir heilir dagar og skortur á fimmta degi', () => {
  const ctx = { ad: 2, ch: 0, days: 14 }, recs = {};
  recs['V01-1-01'] = VB.setPlaceQty(null, 'B', 12, 'L');
  recs['X01-2-01'] = VB.setVerified(VB.setPlaceQty(null, 'B', 1, 'ból'), 'B', true, today);
  recs['X01-1-01'] = on9('v', 'B');
  recs['V01-3-03'] = VB.setVerified(VB.setPlaceQty(null, 'B', 3, 'L á dag'), 'B', true, today);
  let b = need9(recs, ctx, 'B', 'vatn');
  assert.strictEqual(b.st, 'short'); assert.strictEqual(b.days, 4); assert.ok(/duga í 4 daga: skortur á 5\. degi/.test(b.t), b.t);
  assert.deepStrictEqual(b.w, { stock: 12, need: 6, inflow: 3 });
  const led = VB.waterLedger(12, 3, 6, 14);
  assert.deepStrictEqual(led.map(x => x.left), [9, 6, 3, 0, 3]); assert.deepStrictEqual(led.map(x => x.short), [false, false, false, false, true]);
  assert.strictEqual(led.filter(x => !x.short).length, Math.floor(b.days), 'uppgjörið og dagatalan segja það sama');
  assert.deepStrictEqual(VB.waterLedger(0, 3, 6, 14), [{ day: 1, left: 3, short: true }]);
  assert.strictEqual(VB.waterLedger(0, 6, 6, 5).length, 5, 'innflæði sem nær þörfinni þrýtur ekki');
  // Yfirferðardagur mælingarinnar liðinn: innflæðið telst ekki lengur staðfest.
  recs['V01-3-03'] = Object.assign({}, recs['V01-3-03'], { rv: '2026-11-01' });
  b = need9(recs, ctx, 'B', 'vatn');
  assert.strictEqual(b.st, 'short'); assert.strictEqual(b.days, 2); assert.ok(/yfirferðardagur mælingarinnar er liðinn/.test(b.t), b.t);
  // Skráð tala sem er óstaðfest lengir ekki endinguna, en ef hún næði þrepinu er það sagt sem óstaðfest.
  recs['V01-3-03'] = VB.setPlaceQty(null, 'B', 6, 'L á dag');
  b = need9(recs, ctx, 'B', 'vatn');
  assert.strictEqual(b.st, 'untested'); assert.ok(/gæti dugað út þrepið/.test(b.t) && /ekki staðfest þar/.test(b.t), b.t);
  // Ný tala á staðfestum stað er óstaðfest þar til hún er staðfest. Sama tala aftur breytir engu, og tóm tala tekur staðfestinguna með sér.
  const conf = VB.setVerified(VB.setPlaceQty(null, 'B', 3, 'L á dag'), 'B', true, today);
  assert.strictEqual(VB.setPlaceQty(conf, 'B', 30, 'L á dag').vp, null); assert.strictEqual(VB.setPlaceQty(conf, 'B', 3, 'L á dag').vp.B, today); assert.strictEqual(VB.setPlaceQty(conf, 'B', '', 'L á dag').vp, null);
  assert.strictEqual(VB.setPlaceQty(conf, 'A', 5, 'L á dag').vp.B, today, 'tala á öðrum stað hreyfir ekki við staðfestingunni');
  // Eldri færsla án talna: merking á atriðinu gildir aðeins á þeim eina stað sem það var sett á.
  const old = Object.assign(VB.applyMark(null, 'v', today, now), { pl: 'A' });
  assert.deepStrictEqual([VB.ppRank(old, 'A', today), VB.ppRank(old, 'B', today), VB.ppRank(VB.applyMark(null, 'v', today, now), 'A', today), VB.ppRank(null, 'A', today)], [2, 0, -2, -1]);
  recs['V01-3-03'] = VB.setPlaceQty(null, 'B', 3, 'L á dag');
  b = need9(recs, ctx, 'B', 'vatn');
  assert.strictEqual(b.st, 'short'); assert.strictEqual(b.days, 2, 'óstaðfest innflæði sem nær ekki þrepinu: geymda vatnið ræður');
});

t('útgáfa 0.9, M01: ónothæfur matur er hvergi nýtanlegur en stendur áfram í eignayfirliti', () => {
  const ctx = { ad: 2, ch: 0, days: 14 }, recs = {}, raw = it => recs[it.id] || null, rice = by9('X02-hrisgrjon');
  recs['X02-hrisgrjon'] = VB.applyMark(VB.setPlaceQty(null, 'A', 4, 'kg'), 'u', today, now);
  const m = need9(recs, ctx, 'A', 'matur');
  assert.strictEqual(m.st, 'none'); assert.strictEqual(m.days, 0); assert.ok(/Merkt ónothæft og ekki talið með: Hvít hrísgrjón/.test(m.t), m.t);
  const fd = VB.foodDays(SEED.items, raw, 2);
  assert.deepStrictEqual([fd.kcal, fd.lost, fd.counted, fd.days], [0, 14400, 1, 0], 'samantektin: í 0.8 gaf hún 14.400 kcal og rúma þrjá daga');
  const row = VB.compare([rice], raw, ctx, 4, today)[0];
  assert.deepStrictEqual([row.q, row.use, row.miss, row.st], [4, 0, 2.8, 'gap'], 'innkaup: allt viðmiðið vantar, í 0.8 voru 4 kg dregin frá');
  assert.strictEqual(VB.shortfalls([row]).length, 1);
  assert.strictEqual(VB.qtyOf(recs['X02-hrisgrjon']), 4, 'eignayfirlit: 4 kg eru enn skráð'); assert.strictEqual(VB.usableQty(recs['X02-hrisgrjon']), 0);
  // Á einum stað: 4 kg á A ónothæf, 10 kg á B í lagi. B helst sjálfstæður.
  recs['X02-hrisgrjon'] = VB.setBad(VB.setPlaceQty(VB.setPlaceQty(null, 'A', 4, 'kg'), 'B', 10, 'kg'), 'A', true);
  const r = recs['X02-hrisgrjon'];
  assert.deepStrictEqual([VB.qtyOf(r), VB.usableQty(r), VB.usableAt(r, 'A'), VB.usableAt(r, 'B'), VB.badAt(r, 'A'), VB.badAt(r, 'B')], [14, 10, 0, 10, true, false]);
  assert.strictEqual(need9(recs, ctx, 'A', 'matur').st, 'none'); assert.ok(Math.abs(need9(recs, ctx, 'B', 'matur').days - 36000 / 4200) < 1e-9);
  assert.deepStrictEqual([VB.foodDays(SEED.items, raw, 2).kcal, VB.foodDays(SEED.items, raw, 2).lost], [36000, 14400]);
  const c90 = VB.compare([rice], raw, { ad: 2, ch: 0, days: 90 }, 4, today)[0];
  assert.deepStrictEqual([c90.T, c90.q, c90.use, c90.miss, c90.st], [18, 14, 10, 8, 'partial']);
  // Allt skráð magn ónothæft þar sem það er: atriðið er ónothæft. Nýtt magn á tómum stað er nýtt og hreinsar merkið þar.
  let one = VB.setBad(VB.setPlaceQty(null, 'A', 4, 'kg'), 'A', true);
  assert.strictEqual(VB.markOf(VB.effRec(rice, one, ctx)), 'u'); assert.strictEqual(VB.statusOf(VB.effRec(rice, one, ctx), today), 'gap');
  assert.strictEqual(VB.setPlaceQty(one, 'A', '', 'kg').bp, null); assert.strictEqual(VB.setPlaceQty(one, 'A', 6, 'kg').bp.A, 1, 'leiðrétt tala á sama stað heldur merkinu');
  assert.strictEqual(VB.moveIn(VB.setPlaceQty(one, 'A', '', 'kg'), 'A', 3).bp, null);
  // Viðmótsdæmið úr rýninni: 4 kg til og 10 kg viðmið gefa 6 kg í innkaup. Eftir óvirkjun á A: 4 talin, 0 nýtanleg, 10 í innkaup.
  let v = Object.assign(VB.setPlaceQty(null, 'A', 4, 'kg'), { tq: 10 });
  recs['X02-hrisgrjon'] = v; let x = VB.compare([rice], raw, ctx, 4, today)[0];
  assert.deepStrictEqual([x.q, x.use, x.miss], [4, 4, 6]);
  recs['X02-hrisgrjon'] = VB.setBad(v, 'A', true); x = VB.compare([rice], raw, ctx, 4, today)[0];
  assert.deepStrictEqual([x.q, x.use, x.miss], [4, 0, 10]);
});

t('útgáfa 0.9, M02: gamalt „Vantar“ og síðan talið magn: innkaup og þekja nota sama nýtanlega magnið', () => {
  const ctx = { ad: 2, ch: 2, days: 90 }, recs = {}, raw = it => recs[it.id] || null, rice = by9('X02-hrisgrjon');
  recs['X02-hrisgrjon'] = VB.applyMark(null, 'm', today, now);
  let x = VB.compare([rice], raw, ctx, 4, today)[0];
  assert.deepStrictEqual([x.q, x.use, x.st], [null, null, 'gap']); assert.strictEqual(need9(recs, ctx, 'A', 'matur').st, 'unknown');
  recs['X02-hrisgrjon'] = VB.setPlaceQty(recs['X02-hrisgrjon'], 'A', 46, 'kg');
  x = VB.compare([rice], raw, ctx, 4, today)[0];
  assert.deepStrictEqual([x.q, x.use, x.miss, x.st], [46, 46, 0, 'have'], 'talningin ræður: 46 kg á móti 31 kg viðmiði');
  assert.strictEqual(Math.floor(need9(recs, ctx, 'A', 'matur').days), 23, 'þekjan telur sömu 46 kg');
  assert.strictEqual(Math.floor(VB.foodDays(SEED.items, raw, VB.eaters(ctx)).days), 23);
});

t('útgáfa 0.9, M03: karfan er reiknuð úr listanum og munurinn á henni og reikniviðmiðinu er sýnilegur', () => {
  const b = hz => VB.basket(SEED.items, { ad: 1, ch: 0 }, hz);
  // Samanburðardæmið úr rýninni á 0.8: einn fullorðinn fyllir öll viðmið hvers þreps, með skráðum máltíðum.
  assert.deepStrictEqual([1, 2, 3, 4].map(h => [b(h).days, b(h).kcal, Math.round(b(h).perDay)]), [[3, 6300, 2100], [14, 49160, 3511], [90, 305800, 3398], [365, 1229830, 3369]]);
  assert.deepStrictEqual([b(2).meals, b(2).staple, Math.round(b(2).staplePerDay), b(2).n], [6300, 42860, 3061, 16], 'tilbúnu máltíðirnar eru viðbót og taldar sér');
  assert.strictEqual(b(2).kcal, b(2).meals + b(2).staple);
  const four = VB.basket(SEED.items, { ad: 2, ch: 2 }, 2);
  assert.ok(Math.abs(four.perDay - four.kcal / (3.4 * 14)) < 1e-9, 'á fullorðinsígildi: tveir fullorðnir og tvö börn eru 3,4');
  // „Á ekki við“ og eigið viðmið heimilisins breyta körfunni: hún er birgðamarkmið heimilisins, ekki fasti.
  const recs = { 'X02-sykur': VB.applyMark(null, 'x', today, now), 'X02-hrisgrjon': Object.assign(VB.blankRec(), { tq: 5 }) };
  const mine = VB.basket(SEED.items, { ad: 1, ch: 0 }, 2, it => recs[it.id] || null);
  assert.strictEqual(mine.kcal, 49160 - 4290 - 5040 + 5 * 3600); assert.strictEqual(mine.n, 15);
  // Reikniviðmiðið: 2.100 kcal nema heimilið setji sitt eigið. Tala utan skynsamlegra marka er hunsuð.
  assert.strictEqual(VB.kcalDay({}), 2100); assert.strictEqual(VB.kcalDay({ kc: 3000 }), 3000); assert.strictEqual(VB.kcalDay({ kc: 50 }), 2100); assert.strictEqual(VB.kcalDay(null), 2100);
  const r2 = { 'X02-hrisgrjon': VB.setPlaceQty(null, 'A', 7, 'kg') }, raw2 = it => r2[it.id] || null;   // 25.200 kcal
  assert.strictEqual(VB.foodDays(SEED.items, raw2, 1).days, 12); assert.strictEqual(VB.foodDays(SEED.items, raw2, 1, 3000).days, 8.4);
  const m = VB.needsAt(SEED.needs, SEED.items, raw2, { ad: 1, ch: 0, days: 14, kc: 3000 }, 'A', today).find(z => z.id === 'matur');
  assert.strictEqual(m.days, 8.4); assert.ok(/miðað við 3\.000 kcal á fullorðinn á dag/.test(m.t), m.t);
});

t('útgáfa 0.9, E01 og E02: sami viður í hitun og eldun er ein birgðatala', () => {
  const ctx = { ad: 2, ch: 2, days: 90 }, recs = {}, wood = by9('X03-eldividur');
  const both = () => ['hiti', 'eldun'].map(id => need9(recs, ctx, 'B', id));
  recs['X03-kamina'] = on9('v', 'B'); recs['X02-eldavel'] = on9('v', 'B');
  recs['X03-eldividur'] = Object.assign(VB.setPlaceQty(null, 'B', 3, 'm³'), { wk: 0.7 });
  // E02: mæld sameiginleg notkun, sama keyrsla hitar og eldar. 30 dagar fyrir hvort tveggja saman.
  let [h, e] = both();
  assert.deepStrictEqual([Math.round(h.days), Math.round(e.days)], [30, 30]);
  assert.ok(/Þurr eldiviður er sami forði og í: Eldun án rafmagns\. Ein birgðatala og ein notkun gilda um hvort tveggja saman/.test(h.t), h.t);
  assert.ok(/sami forði og í: Hiti án veiturafmagns/.test(e.t), e.t);
  assert.deepStrictEqual(h.sh, [{ fuel: 'X03-eldividur', uses: ['eldun'], sep: false }]);
  assert.strictEqual(VB.target(wood, ctx, recs['X03-eldividur']), 9);
  // E01: aðskilin not sem eyða hvort um sig 0,7 m³ á viku. 15 dagar fyrir bæði, og viðmiðið tvöfaldast.
  recs['X03-eldividur'].sh = 2;
  [h, e] = both();
  assert.deepStrictEqual([Math.round(h.days), Math.round(e.days)], [15, 15]);
  assert.ok(/Notin eru aðskilin og eyðslan lögð saman/.test(h.t) && /Notin eru aðskilin/.test(e.t), h.t);
  assert.strictEqual(h.sh[0].sep, true); assert.strictEqual(VB.target(wood, ctx, recs['X03-eldividur']), 18);
  // Aðeins tæki til hitunar á staðnum: þá brennur aðeins þar, og kamínan ein gefur enga eldun.
  delete recs['X02-eldavel'];
  [h, e] = both();
  assert.strictEqual(Math.round(h.days), 30, 'ein not möguleg á staðnum'); assert.ok(!/sami forði/.test(h.t), h.t); assert.strictEqual(h.sh, undefined);
  assert.strictEqual(e.st, 'unknown', 'eldunartækin eru óyfirfarin'); recs['X02-eldavel'] = VB.applyMark(null, 'm', today, now); recs['X02-1-01'] = VB.applyMark(null, 'm', today, now);
  assert.strictEqual(need9(recs, ctx, 'B', 'eldun').st, 'none', 'kamína sem aðeins hitar er ekki eldunartæki');
  assert.strictEqual(VB.sepUses({ sh: 9 }), 1); assert.strictEqual(VB.sepUses(null), 1);
  const eld = SEED.needs.find(n => n.id === 'eldun');
  assert.deepStrictEqual(eld.eq, ['X02-1-01', 'X02-eldavel']); assert.ok(!JSON.stringify(eld).includes('X03-kamina'));
});

t('útgáfa 0.9, F01: 12 L sendir af A og 9 L mótteknir á B teljast einu sinni, líka þegar sama skrá er lesin inn aftur', () => {
  let r = VB.setPlaceQty(null, 'A', 20, 'L');
  r = VB.moveOut(r, 'A', 12);
  assert.deepStrictEqual(VB.placeQty(r), { A: 8 }); assert.strictEqual(VB.inTransit([{ it: 'V01-1-01', q: 12, st: 's' }], 'V01-1-01'), 12);
  r = Object.assign(VB.moveIn(r, 'B', 9), { u: 50 });
  assert.deepStrictEqual(VB.placeQty(r), { A: 8, B: 9 });
  const move = { it: 'V01-1-01', fr: 'A', to: 'B', q: 12, st: 'r', ok: 9, bad: 3, u: 50 };
  assert.strictEqual(move.q - move.ok, move.bad, 'mismunurinn er skráður á sendinguna');
  assert.strictEqual(VB.inTransit([move], 'V01-1-01'), 0, 'móttekin sending er ekki lengur á leiðinni');
  const docs = { i01: { 'V01-1-01': r }, moves: { m1: move } }, copy = JSON.parse(JSON.stringify(docs));
  const again = VB.mergeDocs(docs, copy);
  assert.strictEqual(again.changed, 0); assert.strictEqual(VB.atPlace(again.docs.i01['V01-1-01'], 'B'), 9, 'B fær 9 L einu sinni');
  assert.strictEqual(VB.atPlace(VB.mergeDocs(again.docs, copy).docs.i01['V01-1-01'], 'B'), 9);
});

t('útgáfa 0.9: hlutverk atriða í greiningunni', () => {
  const all = new Set(); SEED.needs.forEach(d => VB.needParts(d, SEED.items, () => null).forEach(p => p.ids.forEach(id => all.add(id))));
  assert.strictEqual(all.size, 60);
  for (const d of SEED.needs) for (const k of ['cap', 'src']) for (const id of d[k] || []) assert.strictEqual(by9(id).pp, 1, id + ' er talið á hverjum stað');
});

// ---------- Útgáfa 0.10: gátlistar (stutta leiðin) ----------
const QK = SEED.quick;
const ctx10 = (t, ad = 2, ch = 2) => ({ ad, ch, days: VB.HORIZON_DAYS[t - 1] });

t('útgáfa 0.10: gátlistarnir vísa í atriði sem eru til, hvert á einum stað, og tíu atriði fyrst eru af fyrsta þrepinu', () => {
  const gear = [1, 2, 3, 4].flatMap(k => QK.gear[k]);
  const every = QK.stock.concat(gear, QK.bag, QK.car);
  for (const id of every) { const it = by9(id); assert.ok(it, id); assert.ok(!it.pp, id + ' er talið á hverjum stað og á ekki heima í gátlista'); }
  assert.strictEqual(new Set(QK.stock.concat(gear)).size, QK.stock.length + gear.length, 'sama atriði er ekki tvisvar í þrepalistunum');
  for (const id of QK.stock) assert.ok(VB.quickDaily(by9(id)), id + ' er birgðalína og þarf viðmið á dag');
  for (const id of gear) assert.ok(!VB.quickDaily(by9(id)), id);
  assert.deepStrictEqual([QK.stock.length, QK.gear[1].length, QK.gear[2].length, QK.gear[3].length, QK.gear[4].length, QK.bag.length, QK.car.length, QK.review.length], [22, 21, 24, 28, 25, 12, 11, 10]);
  assert.strictEqual(QK.first.length, 10);
  for (const f of QK.first) {
    const it = by9(f.id);
    assert.ok(QK.stock.includes(f.id) || QK.gear[1].includes(f.id), f.id); assert.strictEqual(it.t, 1);
    assert.ok(f.h && it.v.includes(f.h), 'setningin með línunni er úr prófunartexta atriðisins: ' + f.id);
  }
  for (const r of QK.review) assert.ok(r.id && r.n && r.d && r.c >= 1 && r.c <= 15);
  // Engar leiðbeiningar um vopn í stuttu textunum: aðeins það sem stendur í listanum.
  assert.ok(!/byssu|skot|vopn/i.test(JSON.stringify(QK.review) + JSON.stringify(QK.first)));
});

t('útgáfa 0.10: línur þreps, tíu atriði fremst á fyrsta þrepi og barnalínur falla út þegar engin börn eru', () => {
  const L1 = VB.quickLines(QK, by9, 1, ctx10(1));
  assert.deepStrictEqual([L1.first.length, L1.stock.length, L1.gear.length, L1.all.length], [10, 5, 12, 27]);
  assert.deepStrictEqual(L1.first.map(i => i.id), QK.first.map(f => f.id), 'röðin er röð listans');
  assert.strictEqual(new Set(L1.first.concat(L1.stock, L1.gear).map(i => i.id)).size, 27, 'hver lína stendur einu sinni');
  const L2 = VB.quickLines(QK, by9, 2, ctx10(2));
  assert.deepStrictEqual([L2.first.length, L2.stock.length, L2.gear.length, L2.all.length], [0, 21, 24, 45]);
  assert.ok(L2.stock.every(i => i.t <= 2) && !L2.stock.some(i => i.id === 'X02-hveitikorn'));
  assert.strictEqual(VB.quickStock(QK, by9, 3, ctx10(3)).length, 22);
  // Engin börn: bleyjur og barnalínur hverfa. Óskráður hópur: allt stendur.
  const noKids = VB.quickLines(QK, by9, 1, ctx10(1, 2, 0));
  assert.strictEqual(noKids.all.length, 24); assert.ok(!noKids.all.some(i => i.c === 9 || i.id === 'X09-einnotableyjur'));
  assert.strictEqual(VB.quickLines(QK, by9, 1, { days: 3 }).all.length, 27);
  assert.strictEqual(VB.quickList(QK.bag, by9, ctx10(1, 2, 0)).length, 11, 'barnataskan fellur út');
});

t('útgáfa 0.10: hak er merkingin „til“ á sömu færslu, og á birgðum fylgja dagarnir sem hakað er við', () => {
  const vatn = by9('V01-1-01');
  assert.strictEqual(VB.quickState(vatn, null, ctx10(1), today).st, 'off');
  let r = VB.quickTick(vatn, null, ctx10(1), true, today, now, 'A');
  assert.strictEqual(VB.markOf(r), 'h'); assert.strictEqual(r.sd, 3); assert.strictEqual(r.pl, 'A'); assert.strictEqual(r.u, now);
  assert.deepStrictEqual(VB.quickState(vatn, r, ctx10(1), today), { st: 'on' });
  assert.strictEqual(VB.statusOf(VB.effRec(vatn, r, ctx10(1)), today), 'have', 'sama staða og „til“ í listanum');
  // Lengra þrep: hakið nær aðeins þremur dögum.
  assert.deepStrictEqual(VB.quickState(vatn, r, ctx10(2), today), { st: 'part', days: 3 });
  r = VB.quickTick(vatn, r, ctx10(2), true, today, now + 1, 'B');
  assert.strictEqual(r.sd, 14); assert.strictEqual(r.pl, 'A', 'staður sem er skráður stendur');
  assert.strictEqual(VB.quickState(vatn, r, ctx10(4), today).st, 'on', 'vatn er talið í mest 14 daga');
  // Hveiti hefur engin efri mörk: hak fyrir tvær vikur er að hluta á þremur mánuðum.
  const hveiti = by9('X02-hveiti');
  let h = VB.quickTick(hveiti, null, ctx10(2), true, today, now, '');
  assert.strictEqual(h.sd, 14); assert.strictEqual(h.pl, '', 'enginn staður þegar enginn er gefinn');
  assert.deepStrictEqual(VB.quickState(hveiti, h, ctx10(3), today), { st: 'part', days: 14 });
  // Hak tekið af: færslan er ómerkt og dagarnir farnir.
  h = VB.quickTick(hveiti, h, ctx10(2), false, today, now + 2, '');
  assert.strictEqual(VB.markOf(h), 'n'); assert.strictEqual(h.sd, null); assert.strictEqual(VB.quickState(hveiti, h, ctx10(2), today).st, 'off');
  // Búnaður: hak geymir enga daga, og prófað atriði heldur prófuninni.
  const ljos = by9('V04-1-01');
  let l = VB.quickTick(ljos, null, ctx10(1), true, today, now, 'A');
  assert.strictEqual(l.sd == null, true); assert.strictEqual(VB.quickState(ljos, l, ctx10(4), today).st, 'on');
  const profad = VB.applyMark(null, 'v', today, now);
  assert.strictEqual(VB.markOf(VB.quickTick(ljos, profad, ctx10(1), true, today, now, 'A')), 'v');
  assert.strictEqual(VB.quickState(ljos, profad, ctx10(1), today).st, 'on');
  // Merkingar úr listanum: að hluta, vantar og á ekki við.
  assert.strictEqual(VB.quickState(ljos, VB.applyMark(null, 'p', today, now), ctx10(1), today).st, 'part');
  assert.strictEqual(VB.quickState(ljos, VB.applyMark(null, 'm', today, now), ctx10(1), today).st, 'off');
  assert.strictEqual(VB.quickState(ljos, VB.applyMark(null, 'x', today, now), ctx10(1), today).st, 'na');
});

t('útgáfa 0.10: talið magn ræður alltaf, og hak breytir þá engu', () => {
  const vatn = by9('V01-1-01'), c = ctx10(1);                      // viðmið 36 L
  const fullt = VB.setPlaceQty(null, 'A', 40, 'L'), halft = VB.setPlaceQty(null, 'A', 12, 'L'), tomt = VB.setPlaceQty(null, 'A', 0, 'L');
  assert.deepStrictEqual(VB.quickState(vatn, fullt, c, today), { st: 'on', via: 'qty' });
  assert.deepStrictEqual(VB.quickState(vatn, halft, c, today), { st: 'part', via: 'qty' });
  assert.strictEqual(VB.quickState(vatn, tomt, c, today).st, 'off');
  assert.strictEqual(VB.quickState(vatn, fullt, ctx10(2), today).st, 'part', '40 L af 168 L');
  for (const r of [fullt, halft, tomt]) { assert.strictEqual(VB.quickTick(vatn, r, c, true, today, now, 'A'), null); assert.strictEqual(VB.quickTick(vatn, r, c, false, today, now, 'A'), null); }
  // Atriði sem er talið á hverjum stað fær aldrei hak úr gátlista.
  assert.strictEqual(VB.quickTick(by9('X01-2-01'), null, c, true, today, now, 'A'), null);
  // Hak og svo talning: talningin tekur við og dagarnir úr hakinu skipta ekki lengur máli.
  let r = VB.quickTick(vatn, null, c, true, today, now, 'A');
  r = VB.setPlaceQty(r, 'A', 6, 'L');
  assert.deepStrictEqual(VB.quickState(vatn, r, c, today), { st: 'part', via: 'qty' });
});

t('útgáfa 0.10: hak er mat en ekki talning og gefur enga daga í greiningunni', () => {
  const c = { ad: 2, ch: 0, days: 14 }, recs = {};
  const before = need9(recs, c, 'A', 'vatn');
  recs['V01-1-01'] = VB.quickTick(by9('V01-1-01'), null, c, true, today, now, 'A');
  const after = need9(recs, c, 'A', 'vatn');
  assert.strictEqual(after.st, 'unknown'); assert.strictEqual(after.days, null); assert.ok(/Geymt vatn er ótalið/.test(after.t), after.t);
  assert.strictEqual(after.st, before.st); assert.strictEqual(after.days, before.days);
  // Matur: hak á öllum birgðalínum gefur engar hitaeiningar og enga daga.
  const m0 = need9({}, c, 'A', 'matur');
  for (const id of QK.stock) recs[id] = VB.quickTick(by9(id), null, c, true, today, now, 'A');
  const m1 = need9(recs, c, 'A', 'matur');
  assert.strictEqual(m1.days, m0.days); assert.strictEqual(m1.st, m0.st);
  // Talning gefur daga eins og áður.
  recs['V01-1-01'] = VB.setPlaceQty(recs['V01-1-01'], 'A', 12, 'L');
  assert.strictEqual(need9(recs, c, 'A', 'vatn').days, 2);
});

t('útgáfa 0.10: merking úr listanum hreinsar dagana úr hakinu nema atriðið sé áfram til', () => {
  const sapa = by9('X06-sapa'), c = ctx10(2);
  const r = VB.quickTick(sapa, null, c, true, today, now, 'A');
  assert.strictEqual(r.sd, 14);
  assert.strictEqual(VB.applyMark(r, 'v', today, now).sd, 14, 'prófað er áfram til');
  assert.strictEqual(VB.applyMark(VB.applyMark(r, 'v', today, now), 'h', today, now).sd, 14, 'og aftur til');
  assert.strictEqual(VB.applyMark(r, 'h', today, now).sd, null, 'sama merking aftur tekur hana af');
  for (const m of ['m', 'p', 'x', 'n', 'u']) assert.strictEqual(VB.applyMark(r, m, today, now).sd, null, m);
  // Færsla með sd fer heil í gegnum sameiningu tveggja tækja: nýrri færslan vinnur í heild.
  const a = { i06: { 'X06-sapa': Object.assign({}, r, { u: 10 }) } }, b = { i06: { 'X06-sapa': Object.assign({}, VB.quickTick(sapa, r, c, false, today, 20, 'A')) } };
  const m = VB.mergeDocs(a, b).docs.i06['X06-sapa'];
  assert.strictEqual(VB.markOf(m), 'n'); assert.strictEqual(m.sd, null);
});

t('útgáfa 0.10: talning lína, og magn í heilum tölum þar sem einingin er stykki', () => {
  const c = ctx10(1), recs = {};
  const L = VB.quickLines(QK, by9, 1, c), raw = it => recs[it.id] || null;
  assert.deepStrictEqual(VB.quickCount(L.all, raw, c, today), { on: 0, part: 0, off: 27, n: 27 });
  recs['V01-1-01'] = VB.quickTick(by9('V01-1-01'), null, c, true, today, now, 'A');
  recs['V04-1-01'] = VB.applyMark(null, 'p', today, now);
  recs['V02-1-02'] = VB.applyMark(null, 'x', today, now);
  assert.deepStrictEqual(VB.quickCount(L.all, raw, c, today), { on: 1, part: 1, off: 24, n: 26 }, 'það sem á ekki við telst ekki með');
  assert.deepStrictEqual(VB.quickCount(L.all, raw, ctx10(2), today), { on: 0, part: 2, off: 24, n: 26 }, 'vatnið nær ekki tveimur vikum');
  const q = (T, un) => VB.quickQty(T, un);
  assert.deepStrictEqual([q(1.8, 'rúllur'), q(1, 'rúllur'), q(21, 'rúllur'), q(11, 'pakkar'), q(1, 'pakkar'), q(1, 'máltíðir'), q(117, 'máltíðir'), q(1, 'dagskammtar'), q(4745, 'dagskammtar'), q(2, 'stk.'), q(1, 'sett'), q(1, 'pör')],
    ['2 rúllur', '1 rúlla', '21 rúlla', '11 pakkar', '1 pakki', '1 máltíð', '117 máltíðir', '1 dagskammtur', '4.745 dagskammtar', '2 stk.', '1 sett', '1 par']);
  assert.deepStrictEqual([q(0.096, 'kg'), q(0.5, 'kg'), q(2.9, 'kg'), q(0.25, 'L'), q(1.5, 'L'), q(36, 'L'), q(2.5, 'm'), q(3, ''), q(null, 'L'), q('', 'L')], ['96 g', '500 g', '2,9 kg', '250 ml', '1,5 L', '36 L', '2,5 m', '3', '', '']);
  // Magnið á fyrstu línunum fyrir tvo fullorðna og tvö börn.
  const amt = (id, t) => VB.quickQty(VB.target(by9(id), ctx10(t), null), VB.unitOf(by9(id), null));
  assert.deepStrictEqual([amt('V01-1-01', 1), amt('V01-1-01', 2), amt('V01-1-01', 4), amt('X06-salernispappir', 1), amt('X06-sapa', 1), amt('X09-einnotableyjur', 1)], ['36 L', '168 L', '168 L', '2 rúllur', '100 g', '36 stk.']);
  assert.strictEqual(VB.VERSION, '0.14.1');
});

t('útgáfa 0.12: efnisútgáfa, fyrirvarar orðréttir og uppruni viðmiða í grunninum', () => {
  /* Breytt 0.13: efnisútgáfan er 2026-12-06.1 og vísar í þá fyrri. Sjá prófið á eftir þessu. */
  assert.deepStrictEqual([SEED.efni.v, SEED.efni.d, SEED.efni.grunnur, SEED.efni.fyrri], ['2026-12-06.1', '2026-12-06', 'v4+775', '2026-12-05.1']);
  const by = id => SEED.items.find(i => i.id === id), codes = new Set(SEED.sources.flatMap(s => s.codes));
  const fv = SEED.items.filter(i => i.fv);
  assert.strictEqual(fv.length, 18);
  for (const it of fv) for (const s of it.fv) assert.ok((it.m || '').includes(s) || (it.v || '').includes(s), it.id + ': ' + s);
  // hvert atriði á gátlistunum sem hefur viðmið segir hvaðan talan kemur
  const ids = new Set([...SEED.quick.first.map(x => x.id), ...SEED.quick.stock, ...Object.values(SEED.quick.gear).flat(), ...SEED.quick.bag, ...SEED.quick.car]);
  let withQ = 0;
  for (const id of ids) {
    const it = by(id); assert.ok(it, id);
    if (it.q) { withQ++; assert.ok(it.vh === 'Mat' || (codes.has(it.vh) && it.s.includes(it.vh)), id + ' ' + it.vh); }
  }
  assert.ok(withQ >= 30, 'viðmið á gátlistunum: ' + withQ);
  // þarfir heimilisins vísa aðeins í atriði sem eru til
  const nd = SEED.quick.nd;
  assert.strictEqual(new Set(nd.map(x => x.id)).size, nd.length);
  for (const x of nd) { assert.ok(x.n && x.items.length, x.id); for (const id of x.items) assert.ok(by(id), x.id + ' ' + id); }
});

t('efnisútgáfa 2026-12-06.1: vatnssetningarnar tvær leiðréttar við uppruna, leiðrétting sýnileg og ekkert annað breytt', () => {
  const by = id => SEED.items.find(i => i.id === id);
  assert.deepStrictEqual(by('X01-1-01').fv, ['Flestar ferðasíur taka hvorki veirur né allar bakteríur.', 'Blaut sía sem frýs getur skemmst án þess að það sjáist.',
    'Prófa heima og sótthreinsa vatnið eftir síun.']);
  assert.deepStrictEqual(by('X01-1-03').fv, ['Fylgja merkingu um skammt og biðtíma.',
    'Klórdíoxíðtöflur vinna aðeins að hluta á Cryptosporidium og klór- og joðtöflur vinna illa á sníkjudýrum.', 'Sía vatnið fyrst ef hægt er.',
    'Joð hentar hvorki þunguðum konum, fólki með skjaldkirtilssjúkdóma né fólki með ofnæmi fyrir joði, og enginn ætti að nota það lengur en nokkrar vikur í senn.']);
  // Eldri setningarnar tvær standa hvergi lengur í atriðum, heimildum eða töflum
  const all = JSON.stringify([SEED.items, SEED.sources, SEED.ref, SEED.quick]);
  for (const old of ['Slíkar síur taka ekki veirur.', 'Klórdíoxíðtöflur drepa Cryptosporidium', 'síur taka ekki veirur,']) assert.ok(!all.includes(old), old);
  // Tafla kerfisins um vatn segir það sama og atriðið: klórdíoxíð aðeins að hluta, joð ekki við ofnæmi
  const ref = Object.fromEntries(SEED.ref['1'].rows.map(r => [r.n, r]));
  assert.ok(ref['Klórdíoxíðtöflur'].l.includes('aðeins að hluta á Cryptosporidium') && ref['Joð'].l.includes('joðofnæmi'));
  // Leiðrétting á öryggistexta er merkt á atriðinu og í breytingaskránni; orðalagsbreyting á síunni er ekki merkt sem öryggisleiðrétting
  assert.deepStrictEqual([by('X01-1-03').lr.v, !!by('X01-1-01').lr], ['2026-12-06.1', false]);
  assert.ok(/^Leiðrétt 6\. desember 2026\./.test(by('X01-1-03').lr.t));
  assert.deepStrictEqual(SEED.efni.breytt.map(b => [b.id, b.ast]), [['X01-1-01', 0], ['X01-1-03', 1]]);
  assert.deepStrictEqual(SEED.items.filter(i => i.lr).map(i => i.id), ['X01-1-03']);
  // Auðkenni og fjöldi atriða haldast: eldri hök og athugasemdir fylgja
  assert.strictEqual(SEED.items.length, 910);
  assert.strictEqual(SEED.version, 'v4+775');
});

t('útgáfa 0.12: verk um staði og eitt næsta verk í senn, í röð eftir þrepi', () => {
  const A = { id: 'A', n: 'Heimili (A)', ow: 'p', oh: '', oe: 'e' }, B = { id: 'B', n: 'Móttökustaður (B)', ow: 'n', oh: 'x' };
  assert.deepStrictEqual([VB.placeAt(A), VB.placeAt(B), VB.placeAt({ id: 'B', n: 'Sumarhús' }), VB.placeAt({ id: 'p7', n: 'Bústaður' }), VB.placeAt(null)],
    ['heima', 'á B', 'á „Sumarhús“', 'á „Bústaður“', '']);
  assert.deepStrictEqual(['p', 'e', 'n', '', 'x', undefined, null].map(VB.outageVal), ['p', 'e', 'n', '', '', '', '']);
  const pt = VB.placeTasks([A, B]);
  assert.deepStrictEqual(pt.map(x => x.id), ['pl:B:ow', 'pl:A:oh', 'pl:B:oh', 'pl:A:oe', 'pl:B:oe']);
  assert.deepStrictEqual(pt.map(x => x.text), ['Ákveddu hvaðan vatn kemur á B þegar rafmagn fer', 'Staðfestu hvaða hiti er heima þegar rafmagn fer',
    'Staðfestu hvaða hiti er á B þegar rafmagn fer', 'Prófaðu varaafl eða hleðslu heima', 'Staðfestu hvort rafmagn eða hleðsla fæst á B í rofi']);
  assert.deepStrictEqual(VB.placeTasks([{ id: 'A', ow: 'p', oh: 'p', oe: 'n' }]), [], 'prófað gefur ekkert verk');
  assert.deepStrictEqual(VB.placeTasks(null), []);
  const it = id => SEED.items.find(i => i.id === id);
  const st = { 'V01-1-01': 'on', 'V02-1-01': 'na', 'V04-1-01': 'part' }, stateOf = x => st[x.id] || 'off';
  const first = ['V01-1-01', 'V02-1-01', 'V04-1-01', 'V07-1-01'].map(it), needs = [it('X09-ungbarnablanda')], rest = [it('V04-1-01'), it('X02-hveiti')];
  const n1 = VB.nextTasks({ tier: 1, places: [A, B], first, needs, rest, stateOf });
  assert.deepStrictEqual(n1.map(x => x.id), ['it:V04-1-01', 'it:V07-1-01', 'it:X09-ungbarnablanda', 'pl:B:ow', 'pl:A:oh', 'pl:B:oh', 'pl:A:oe', 'pl:B:oe', 'it:X02-hveiti'],
    'fyrsta þrep: tíu atriði fyrst; það sem er til eða á ekki við er ekki verk, og hvert verk kemur einu sinni');
  const n3 = VB.nextTasks({ tier: 3, places: [A, B], first, needs, rest, stateOf });
  assert.deepStrictEqual(n3.map(x => x.id), ['pl:B:ow', 'pl:A:oh', 'pl:B:oh', 'it:X09-ungbarnablanda', 'it:V04-1-01', 'it:V07-1-01', 'pl:A:oe', 'pl:B:oe', 'it:X02-hveiti'],
    'lengri þrep: vatn og hiti á stöðum fyrst, svo þarfir heimilisins');
  assert.deepStrictEqual([n1[0].why, n1[2].why, n3[0].kind, n3[0].place], ['first', 'need', 'place', 'B']);
  assert.strictEqual(VB.nextTasks({ tier: 3, places: [A, B], first, needs, rest, stateOf, skip: { 'pl:B:ow': 1 } })[0].id, 'pl:A:oh', 'verk sem er sleppt víkur');
  assert.deepStrictEqual(VB.nextTasks({ tier: 2, places: [], first: [], needs: [], rest: [], stateOf }), []);
});

t('útgáfa 0.12: börn eftir aldursbilum, og forsendurnar í einni setningu líka þegar svör vantar', () => {
  assert.deepStrictEqual([VB.bandTotal(), VB.bandTotal({}), VB.bandTotal({ u: '' }), VB.bandTotal({ u: 1, y: '', e: 2 }), VB.bandTotal({ u: '1.6', e: -1 }), VB.bandTotal({ y: 0 })],
    [null, null, null, 3, 2, 0]);
  const S = VB.setupSentence;
  assert.strictEqual(S({ ad: 2, ag: { y: 2 }, places: [{ id: 'A' }, { id: 'B', n: 'Sumarhús' }], tier: 3, sc: 'raf adf' }), '2 fullorðnir og 2 ung börn · A og B · þrír mánuðir · rafmagn og aðföng rofin.');
  assert.strictEqual(S({ ad: 1, ch: 1, tier: 1, sc: 'net', dv: 'h' }), '1 fullorðinn og 1 barn · fyrstu þrír dagarnir · net rofið, dvöl heima.');
  assert.strictEqual(S({ ad: 4, ag: { u: 1, y: 0, e: 3 }, places: [{ id: 'A' }], tier: 4, dv: 'hb' }), '4 fullorðnir, 1 ungbarn og 3 eldri börn · A · ár og lengur · dvöl heima eða brottför.');
  assert.strictEqual(S({ ad: 2, ch: 0, tier: 2, sc: 'vat' }), '2 fullorðnir · tvær vikur · vatn rofið.');
  assert.strictEqual(S({ ad: null, ch: 2, tier: 2, dv: 'b' }), '2 börn · tvær vikur · brottför.', 'fullorðnir sem enginn hefur skráð eru óákveðnir');
  assert.strictEqual(S({}), 'Fjöldi óákveðinn.');
  for (const ad of [null, undefined, 0, 3]) for (const tier of [null, 0, 1, 5, '3']) for (const sc of [undefined, '', 'raf', 'xyz raf']) for (const ag of [undefined, {}, { u: '' }, { e: null }]) {
    const s = S({ ad, tier, sc, ag, places: [{ id: 'A' }, { id: 'p9' }] });
    assert.ok(!/undefined|null|NaN|  /.test(s) && /\.$/.test(s), s);
  }
});

console.log('\n' + n + ' prófanir stóðust');
})().catch(e => { console.error(e); process.exit(1); });
