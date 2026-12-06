/* Dæmi úr heildarúttekt 6. desember 2026 (W1–W4, D1, G1, G2, M1), skrifuð upp á nýtt í prófasafni appsins.
   Keyrt: node test/uttekt.test.js [app-mappa]. Án viðfangs er prófað appið í þessari geymslu.
   Með --skyrsla prentast JSON-yfirlit í stað þess að fella prófið við fyrsta frávik (til að bera saman útgáfur). */
'use strict';
const path = require('path'), assert = require('assert');
const args = process.argv.slice(2), report = args.includes('--skyrsla');
const dir = path.resolve(args.find(a => !a.startsWith('--')) || path.join(__dirname, '..'));
global.window = {};
require(path.join(dir, 'src/seed.js'));
const S = window.VB_SEED, V = require(path.join(dir, 'src/core.js')), G = require(path.join(dir, 'src/samvinna.js'));
const byId = Object.fromEntries(S.items.map(i => [i.id, i]));
const day = '2026-12-06', ctx = { ad: 2, ch: 2, days: 90 };
const water = byId['V01-1-01'], other = byId['V01-2-02'];
const res = [];
function check(id, lysing, fn) {
  let actual, err = null;
  try { actual = fn(); } catch (e) { err = e; }
  res.push({ id, lysing, stenst: !err, raun: err ? String(err.message).split('\n')[0] : actual });
}
function overview(pairs) {
  const r = new Map(pairs);
  return V.waterDays(S.items, it => V.effRec(it, r.get(it.id), ctx), 4, day);
}
const split = V.setBad(V.setPlaceQty(V.setPlaceQty(null, 'A', 36, 'L'), 'B', 36, 'L'), 'B', true);

check('W1', '36 L nothæfir á A og 36 L merktir ónothæfir á B, fjórir: 36 L og 3 dagar', () => {
  const w = overview([[water.id, split]]);
  assert.strictEqual(w.litres, 36); assert.strictEqual(w.days, 3); return { litres: w.litres, days: w.days };
});
check('W2', '36 L aðeins til eldamennsku og þrifa: 0 L til drykkjar, önnur not sér', () => {
  const w = overview([[other.id, V.setPlaceQty(null, 'A', 36, 'L')]]);
  assert.strictEqual(w.litres, 0); return { litres: w.litres, annad: w.other };
});
check('W3', 'Fjórir með 36 L af nothæfu drykkjarvatni: 3 dagar', () => {
  const w = overview([[water.id, V.setPlaceQty(null, 'A', 36, 'L')]]);
  assert.strictEqual(w.days, 3); return w.days;
});
check('W4', '168 L, 12 L á dag, ekkert innflæði: fyrsti skortdagur 15', () => {
  const d = V.waterLedger(168, 0, 12, 90).find(r => r.short).day;
  assert.strictEqual(d, 15); return d;
});
check('D1', '90 dagar fyrir 2+2: markmið geymds vatns 168 L (14 daga þak)', () => {
  const t = V.target(water, ctx); assert.strictEqual(t, 168); return t;
});
check('M1', 'Tvær talningar, 3 og 8, með sama tímastimpli: árekstur og sama niðurstaða í báðar áttir', () => {
  const a = { o: 'h', q: 3, u: 100 }, b = { o: 'h', q: 8, u: 100 };
  const left = V.mergeMap({ x: a }, { x: b }), right = V.mergeMap({ x: b }, { x: a });
  assert.ok((left.conflicts || []).length && (right.conflicts || []).length, 'enginn árekstur tilkynntur');
  assert.deepStrictEqual(left.map.x, right.map.x, 'niðurstaðan fer eftir átt');
  return { vinnutala: left.map.x.q, athuganir: (left.map.x.tv || []).map(o => o.q) };
});
check('W1b', 'Sama skilgreining í greiningu á stað: A 36 L og 3 dagar, B ekkert nýtanlegt og ónothæfa vatnið nefnt', () => {
  const raw = it => (it.id === water.id ? split : null);
  const at = P => V.needsAt(S.needs, S.items, raw, { ad: 2, ch: 2, days: 14 }, P, day).find(x => x.id === 'vatn');
  const A = at('A'), B = at('B');
  assert.strictEqual(A.w.stock, 36); assert.strictEqual(Math.floor(A.days), 3);
  assert.strictEqual(B.w.stock, 0); assert.ok(/Merkt ónothæft og ekki talið með/.test(B.t), B.t);
  return { A: A.w.stock, B: B.w.stock };
});
check('W4b', '90 dagar á A með 168 L og ekkert innflæði: dagur 15 og 76 dagar án vatnsleiðar sagðir í texta', () => {
  const raw = it => (it.id === water.id ? V.setPlaceQty(null, 'A', 168, 'L') : null);
  const A = V.needsAt(S.needs, S.items, raw, ctx, 'A', day).find(x => x.id === 'vatn');
  assert.ok(/Fyrsti dagur án drykkjarvatns er dagur 15\. Dagana 15 til 90 \(76 daga\) þarf staðfesta vatnsleið\./.test(A.t), A.t);
  return A.t;
});
function shared(ops) {
  return ops.reduce((s, op, i) => G.ledgerApply(s, Object.assign({}, op, { id: 't' + i, t: i + 1 })), G.ledgerNew({ hh: { A: 'A', B: 'B', C: 'C' }, members: ['A', 'B', 'C'] }));
}
check('G1', 'A á 10, B og C fá hvort sitt tilboð um 8 og samþykkja: frátekið í mesta lagi 10', () => {
  const s = shared([{ type: 'stock', by: 'A', item: 'kassi', qty: 10 }, ...['B', 'C'].map(to => ({ type: 'offer', by: 'A', to, oid: to, item: 'kassi', qty: 8 })), ...['B', 'C'].map(by => ({ type: 'accept', by, oid: by }))]);
  const v = G.ledgerView(s, 'A', 'kassi');
  assert.ok(v.fratekid + (v.bodid || 0) <= v.eigid, 'frátekið ' + v.fratekid + ' af ' + v.eigid);
  return { eigid: v.eigid, fratekid: v.fratekid, laust: v.lausar };
});
check('G2', 'Tveir flutningar á 8 frá stað með 10: enginn staður neikvæður', () => {
  const s = shared([{ type: 'place', by: 'A', item: 'kassi', place: 'A', qty: 10 }, ...['B', 'C'].map(to => ({ type: 'move', by: 'A', mid: to, from: 'A', to, item: 'kassi', qty: 8 })), ...['B', 'C'].map(by => ({ type: 'receive', by, mid: by }))]);
  const at = { A: s.at.A.kassi, B: (s.at.B || {}).kassi || 0, C: (s.at.C || {}).kassi || 0 };
  assert.ok(at.A >= 0 && at.B >= 0 && at.C >= 0, JSON.stringify(at));
  assert.strictEqual(at.A + at.B + at.C, 10);
  return at;
});

if (report) { console.log(JSON.stringify(res, null, 2)); process.exit(0); }
let fail = 0;
for (const r of res) { console.log((r.stenst ? 'í lagi  ' : 'FELLUR  ') + r.id + ': ' + r.lysing + (r.stenst ? '' : ' (' + r.raun + ')')); if (!r.stenst) fail++; }
console.log((res.length - fail) + ' af ' + res.length + ' dæmum úttektar standast.');
process.exit(fail ? 1 : 0);
