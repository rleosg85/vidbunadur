/* Próf á reiknikjarna áætlunar (src/aaetlun.js): sömu tölur og reiknivélin á vefnum, lestur v1-skráa, fingrafar,
   innkaupalisti með birgðum appsins, pantanir og móttökur. Samþykkisprófin úr pakka ChatGPT 6. desember (IN, ST, CA, RC)
   eru merkt með númeri sínu. Keyrt með: node test/aaetlun.test.js */
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const VB = require('../src/core.js');
const A = require('../src/aaetlun.js');

let n = 0;
function check(id, name, fn) { fn(); n++; console.log('ok   ' + (id ? id + ' ' : '') + name); }
const FIX = path.join(__dirname, 'fixtures', 'heimili-v1.json');
const v1 = () => JSON.parse(fs.readFileSync(FIX, 'utf8'));
function person(age, ref = 'avg', unit = 'y', kcal = '', milk = '') { return { age, ref, unit, kcal, milk }; }
const base = () => A.initialState('2028-01-01');
const scenario = (change) => { const s = base(); Object.assign(s, change); return A.calculate(s); };
const household = [person(35, 'f'), person(35, 'm'), person(1), person(3)];

/* ---------- Sömu tölur og á vefnum (vefur/reiknivel/test-calc.cjs og prof/profa-daemi.cjs) ---------- */
check('', 'vika fyrir fjóra: 84 L, 60 L vantar, 12 pakkar, 49.350 kcal, tvö höfuðljós', () => {
  const m = scenario({ people: household, duration: 1, unit: 'week', waterStock: 24 });
  assert.equal(m.days, 7); assert.equal(m.rows[0].total, 84); assert.equal(m.rows[0].shortage, 60); assert.equal(m.rows[0].packages, 12);
  assert.equal(m.total.energy, 49350); assert.equal(m.gear.find(g => g.id === 'lamp').total, 2);
});
check('', 'ár með sjö daga innkaupalotu: 366 dagar, 4.392 L alls, 84 L í lotu', () => {
  const m = scenario({ people: household, unit: 'year', duration: 1, split: true, cycle: 7, waterStock: 24 });
  assert.equal(m.days, 366); assert.equal(m.rows[0].total, 4392); assert.equal(m.rows[0].lot, 84); assert.equal(m.rows[0].packages, 12);
  assert.equal(scenario({ start: '2027-01-01', unit: 'year', duration: 1 }).days, 365);
  assert.equal(scenario({ start: '2028-01-31', unit: 'month', duration: 1 }).days, 29);
});
check('CA02', 'ungbarn 11 mánaða, tveir almanaksmánuðir: 31 ungbarnadagur, 18,6 L mjólk, 29 × 1.099 kcal', () => {
  const m = scenario({ people: [person(11, 'avg', 'mo', '', '600')], unit: 'month', duration: 2 });
  assert.equal(m.days, 60); assert.equal(m.total.infantDays, 31); assert.equal(m.total.energy, 29 * 1099); assert.equal(m.total.milk, 18600);
  assert.equal(m.total.unknownMilkDays, 0); assert.equal(m.total.transitions, 1);
  const blank = scenario({ people: [person(2, 'avg', 'mo'), person(5, 'avg', 'mo', '', '0')], duration: 3 });
  assert.equal(blank.total.unknownMilkDays, 3); assert.equal(blank.total.infantDays, 6); assert.equal(blank.total.energy, 0);   // auð skráning á sitt eigið ástand
});
check('', 'aldursviðmið orku eftir aldri og kyni, og eigin viðmið með aukaforða', () => {
  assert.equal(scenario({ people: [person(47, 'avg', 'mo')], duration: 2, unit: 'month' }).total.energy, 31 * 1099 + 29 * 1506);
  for (const [age, ref, e] of [[4, 'm', 1506], [11, 'f', 2199], [17, 'm', 3035], [18, 'f', 2247], [25, 'm', 2701], [51, 'f', 1984], [71, 'm', 2414]]) assert.equal(scenario({ people: [person(age, ref)], duration: 1 }).total.energy, e);
  const m = scenario({ people: [person(35, 'avg', 'y', 2000)], duration: 10, dietMargin: 10, foodStock: 5000, pantry: [{ name: 'Prófun', count: 2, energy: 2500, share: 50 }] });
  assert.equal(m.total.energy, 22000); assert.equal(m.rows[1].own, 10000); assert.equal(m.rows[1].shortage, 12000); assert.equal(m.foods[0].packages, 3);
});
check('', 'rekstrarvörur með notkunardögum og innkaupalotu; útvarp sem er til', () => {
  const s = base(); s.supplies.nappies = { stock: 10, rate: 5, limit: 6, pack: 12 }; s.duration = 1; s.unit = 'year'; s.split = true; s.cycle = 3; s.gear.radio.stock = 1;
  const m = A.calculate(s);
  assert.equal(m.supplies[0].total, 30); assert.equal(m.supplies[0].lot, 15); assert.equal(m.supplies[0].packages, 1); assert.equal(m.gear.find(r => r.id === 'radio').shortage, 0);
  assert.equal(A.packCount(0.000000001, 100), 1); assert.equal(A.packCount(0.30000000000000004, 0.1), 3); assert.equal(A.packCount(0, 1), 0);
});
check('', 'ógild forsenda gefur villu, ekki tölu', () => {
  for (const change of [{ duration: 0 }, { duration: 0.5 }, { duration: 999999, unit: 'year' }, { people: [] }, { people: [person(-1)] }, { start: '2026-02-31' }, { waterStock: -1 }, { split: true, cycle: 0 }, { pantry: [{ name: '', count: 0, energy: 500, share: 101 }] }]) assert.ok(scenario(change).error);
});
check('', 'heimili-v1.json lesið eins og á vefnum: vatn, matur, búnaður og gæludýr', () => {
  const r = A.readPlan(v1());
  assert.equal(r.open, true); assert.equal(r.water, 'buy');
  const m = A.calculate(r.state);
  assert.equal(m.days, 7);
  const w = m.rows.find(x => x.id === 'water'); assert.equal(w.total, 84); assert.equal(w.own, 24); assert.equal(w.shortage, 60); assert.equal(w.packages, 12);
  const f = m.rows.find(x => x.id === 'food'); assert.equal(f.total, 49350); assert.equal(f.own, 1400); assert.equal(f.shortage, 47950);
  assert.equal(m.foods[0].packages, 14); assert.equal(m.gear.find(x => x.id === 'radio').shortage, 0);
  assert.equal(m.petRows[0].shortage, 2.5); assert.equal(m.petRows[1].shortage, 550); assert.equal(m.petRows[1].packages, 2);
  const bad = v1(); bad.plan.waterStock = -1; assert.throws(() => A.readPlan(bad));
});

/* ---------- Lestur skráar ---------- */
check('IN04', 'skemmd skrá, rangt snið og óþekkt útgáfa eru hafnaðar með kóða', () => {
  assert.throws(() => A.readPlanText('{"format":'), e => e.code === 'json');
  assert.throws(() => A.readPlanText(JSON.stringify({ app: 'vidbunadarkerfid' })), e => e.code === 'format');
  const d = v1(); d.version = 2; assert.throws(() => A.readPlan(d), e => e.code === 'version');
  assert.throws(() => A.readPlanText('x'.repeat(A.MAX_BYTES + 1)), e => e.code === 'size');
  const big = v1(); big.plan.people = Array.from({ length: 501 }, () => person(30)); assert.throws(() => A.readPlan(big), e => e.code === 'value');
});
check('IN04', 'gild skrá með óþekktri vöru heldur vöru notandans; tölur mega vera strengir', () => {
  const d = v1(); d.plan.pantry.push({ id: 'line-7', catalog: 'heimagert', name: 'Heimabakað rúgbrauð', energy: '1800', count: '1', share: '10' });
  d.plan.waterStock = '24'; d.extra = { framtid: true };
  const r = A.readPlan(d);
  const own = r.state.pantry.find(p => p.id === 'line-7'); assert.equal(own.name, 'Heimabakað rúgbrauð'); assert.equal(own.catalog, undefined);
  assert.equal(A.calculate(r.state).rows[0].shortage, 60);
  const lines = A.stockLines(r); const l7 = lines.find(l => l.id === 'line-7');
  assert.equal(l7.kind, 'product'); assert.equal(l7.known, false); assert.equal(l7.item, A.productId('Heimabakað rúgbrauð'));
});
check('IN02', 'fingrafar: sama áætlun gefur sama lykil, líka með tölum sem strengjum og afvali í annarri röð', () => {
  const a = A.readPlan(v1()), b = v1();
  b.plan.waterStock = '24'; b.plan.people[0].age = '35'; b.plan.gear.radio.stock = '1';
  assert.equal(A.planKey(a), A.planKey(A.readPlan(b)));
  const c = v1(); c.selection.omitted = ['water', 'line-1']; const d = v1(); d.selection.omitted = ['line-1', 'water'];
  assert.equal(A.planKey(A.readPlan(c)), A.planKey(A.readPlan(d)));
  const e = v1(); e.plan.waterStock = 30; assert.notEqual(A.planKey(A.readPlan(e)), A.planKey(a));
  const f = v1(); f.planId = 'heimili-7'; f.revision = 2; const rf = A.readPlan(f); assert.equal(A.planKey(rf), 'qheimili-7'); assert.equal(rf.revision, 2);
});

/* ---------- Forskoðun og innkaupalisti með birgðum appsins ---------- */
const plan = A.readPlan(v1());
check('IN01', '24 L bæði í áætlun og appi: sama tala, ekkert að velja; vatnsþörf 84 L og 60 L vantar', () => {
  const pv = A.preview(plan, item => item === 'V01-1-01' ? 24 : null);
  assert.equal(pv.find(l => l.id === 'water').cls, 'same');
  assert.equal(pv.find(l => l.id === 'radio').cls, 'auto');                 // ekkert skráð í appinu: talan úr áætluninni er tillaga
  assert.equal(pv.find(l => l.id === 'petWater').cls, 'plan');              // engin vörpun: fylgir áætluninni
  const sh = A.shopping(plan, { water: 24, radio: 1 }, {});
  const w = sh.lines.find(l => l.id === 'water');
  assert.equal(w.need, 84); assert.equal(w.avail, 24); assert.equal(w.missing, 60); assert.equal(w.buy, 60); assert.equal(w.packs, 12);
  assert.equal(sh.lines.find(l => l.id === 'radio').buy, 0);
});
check('IN03', 'áætlun 24 L en staðfest app-tala 18 L: val notanda; haldið 18 L gefur 66 L eða 14 fimm lítra pakkningar', () => {
  const pv = A.preview(plan, item => item === 'V01-1-01' ? 18 : null);
  const w = pv.find(l => l.id === 'water'); assert.equal(w.cls, 'choice'); assert.equal(w.app, 18); assert.equal(w.plan, 24);
  const sh = A.shopping(plan, { water: 18 }, {}).lines.find(l => l.id === 'water');
  assert.equal(sh.missing, 66); assert.equal(sh.packs, 14);
});
check('ST01', 'aðeins nothæft drykkjarvatn á völdum stað telst: þrifavatn og vatn á öðrum stað ekki', () => {
  const items = [{ id: 'V01-1-01', c: 1, k: 'Birgðir', q: [3, 'pd', 'L', 0, 14], n: 'Neysluvatn' }, { id: 'V01-2-02', c: 1, k: 'Birgðir', un: 'L', n: 'Vatn í þrif' }];
  const recs = { 'V01-1-01': { o: 'h', qp: { A: 24, B: 24 }, un: 'L' }, 'V01-2-02': { o: 'h', qp: { A: 24 }, un: 'L' } };
  const dw = VB.drinkWater(items, it => recs[it.id], { place: 'A' });
  assert.equal(dw.litres, 24); assert.equal(dw.other, 24);
  const sh = A.shopping(plan, { water: dw.litres }, {});
  assert.equal(sh.lines.find(l => l.id === 'water').missing, 60);
  assert.ok(sh.lines.some(l => l.id === 'petWater'));                       // vatn dýra er sér lína, ekki tvítalið með vatni heimilisins
  assert.equal(sh.lines.find(l => l.id === 'water').need, 84);
});
check('ST02', 'fjórir í 90 daga með 168 L og ekkert innflæði: 1.080 L alls, 14 heilir dagar, fyrsti ótryggi dagur 15, 912 L sér', () => {
  const d = v1(); d.plan.duration = 90; d.plan.waterStock = 168; d.plan.pets = false;
  const sh = A.shopping(A.readPlan(d), {}, {});
  assert.equal(sh.water.total, 1080); assert.equal(sh.water.fullDays, 14); assert.equal(sh.water.firstDay, 15); assert.equal(sh.water.beyond, 912);
  const w = sh.lines.find(l => l.id === 'water');
  assert.equal(w.need, 168); assert.equal(w.buy, 0);                         // ekkert keypt núna umfram 14 daga geymslu
});
check('ST03', 'áfylling heima: 60 L vantar og þrjú tóm 5 L ílát til: 12 ílát alls, 9 til viðbótar', () => {
  const d = v1(); d.selection.water = 'fill';
  const w = A.shopping(A.readPlan(d), {}, {}).lines.find(l => l.id === 'water');
  assert.equal(w.name, 'Fylla drykkjarvatnsílát heima'); assert.equal(w.missing, 60);
  const c = A.containers(w.missing, w.pack, 3); assert.equal(c.total, 12); assert.equal(c.extra, 9);
});
check('CA01', 'Finn Crisp tekinn út: línan fer ekki í pöntun og orkan sem vantar sést sem óvalin', () => {
  const all = A.shopping(plan, {}, {});
  assert.equal(all.food.chosen, 9800); assert.equal(all.food.unchosen, 38150);
  const sh = A.shopping(plan, {}, {}, { omitted: ['line-1'] });
  assert.equal(sh.lines.find(l => l.id === 'line-1').omitted, true);
  assert.equal(sh.food.chosen, 0); assert.equal(sh.food.unchosen, 47950);
  const o = A.orderFrom(sh, sh.lines.map(l => l.id), { pl: 'A' });
  assert.ok(!o.lines.some(l => l.id === 'line-1')); assert.ok(!o.lines.some(l => l.id === 'food-rest'));
  assert.equal(A.shopping(plan, { 'line-1': 0 }, {}).calc.rows[1].own, 0);   // aðeins það sem er til á staðnum dregst frá
});
check('CA03', 'gæludýr: 2,5 L vatn og 550 g fóður vantar; tvær 500 g pakkningar', () => {
  const sh = A.shopping(plan, {}, {});
  const pw = sh.lines.find(l => l.id === 'petWater'), pf = sh.lines.find(l => l.id === 'petFood');
  assert.equal(pw.missing, 2.5); assert.equal(pf.missing, 550); assert.equal(pf.packs, 2);
});
check('CA04', 'eitt FM-útvarp til og markmiðið eitt: ekkert útvarp keypt, hvorki fyrir viku né ár', () => {
  assert.equal(A.shopping(plan, { radio: 1 }, {}).lines.find(l => l.id === 'radio').buy, 0);
  const d = v1(); d.plan.unit = 'year'; d.plan.duration = 1;
  assert.equal(A.shopping(A.readPlan(d), { radio: 1 }, {}).lines.find(l => l.id === 'radio').buy, 0);
});

/* ---------- Pantanir og móttökur ---------- */
const T0 = Date.UTC(2028, 0, 1, 9);
function setup() {
  const items = { 'V01-1-01': VB.markCount(VB.setPlaceQty(null, 'A', 24, 'L'), 'A', T0) };
  const sh = A.shopping(plan, { water: 24, radio: 1 }, {});
  const order = A.orderFrom(sh, ['water'], { pl: 'A', plan: A.planKey(plan), at: T0 + 1000 });
  const st = { items, orders: { 'o1': order }, receipts: {} };
  st.recv = (rid, q, opts = {}) => {
    const res = A.receive({ order: st.orders.o1, oid: 'o1', receipts: st.receipts, recOf: id => st.items[id] }, Object.assign({ rid, lid: 'water', q, pl: 'A', at: T0 + 60000 * (Object.keys(st.receipts).length + 2) }, opts));
    res.writes.forEach(([doc, key, rec]) => { if (doc === 'orders') st.receipts[key] = rec; else st.items[key] = rec; });
    return res;
  };
  st.at = () => VB.atPlace(st.items['V01-1-01'], 'A');
  st.view = () => A.orderView(st.orders.o1, 'o1', st.receipts);
  return st;
}
check('RC01', 'pöntun 60 L og 24 L á A: r1 20 L gefur 44 L, r1 aftur 44 L, r2 20 L gefur 64 L og 20 L óafhent', () => {
  const st = setup();
  assert.equal(st.orders.o1.lines[0].q, 60);
  st.recv('r1', 20); assert.equal(st.at(), 44);
  const again = st.recv('r1', 20); assert.equal(again.dup, true); assert.equal(st.at(), 44);
  st.recv('r2', 20); assert.equal(st.at(), 64); assert.equal(st.view().open, 20);
  const sh = A.shopping(plan, { water: st.at() }, A.openByLine(st.orders, st.receipts));
  const w = sh.lines.find(l => l.id === 'water'); assert.equal(w.missing, 20); assert.equal(w.open, 20); assert.equal(w.buy, 0);
});
check('RC02', 'hætt við óafhent 20 L og r2 endurspiluð: 64 L, 20 L vantar, óafhent 0; afrit á tveimur tækjum hækkar ekki', () => {
  const st = setup(); st.recv('r1', 20); st.recv('r2', 20);
  st.orders.o1 = A.cancelOpen(st.orders.o1, 'o1', st.receipts, 'water');
  assert.equal(st.recv('r2', 20).dup, true);
  assert.equal(st.at(), 64); assert.equal(st.view().open, 0); assert.equal(st.orders.o1.st, 'lokuð');
  const sh = A.shopping(plan, { water: st.at() }, A.openByLine(st.orders, st.receipts));
  assert.equal(sh.lines.find(l => l.id === 'water').missing, 20); assert.equal(sh.lines.find(l => l.id === 'water').open, 0);
  /* Sama kvittun á tveimur tækjum: bæði fara úr 44 L, sameinuð færsla er 64 L og ekkert bíður */
  const a = setup(); a.recv('r1', 20); const b = { items: JSON.parse(JSON.stringify(a.items)), receipts: JSON.parse(JSON.stringify(a.receipts)) };
  a.recv('r2', 20);
  const rb = A.receive({ order: a.orders.o1, oid: 'o1', receipts: b.receipts, recOf: id => b.items[id] }, { rid: 'r2', lid: 'water', q: 20, pl: 'A', at: a.receipts.r2.at });
  rb.writes.forEach(([doc, key, rec]) => { if (doc === 'orders') b.receipts[key] = rec; else b.items[key] = Object.assign(rec, { u: 9 }); });
  const items = VB.mergeMap({ 'V01-1-01': Object.assign({}, a.items['V01-1-01'], { u: 5 }) }, b.items).map;
  const receipts = Object.assign({}, a.receipts, b.receipts);
  assert.equal(A.reconcile(receipts, id => items[id]).length, 0); assert.equal(VB.atPlace(items['V01-1-01'], 'A'), 64);
});
check('ST04', 'tvær ólíkar móttökur á tveimur tækjum án nets: báðar teljast eftir samstillingu', () => {
  const a = setup(); a.recv('r1', 20);
  const b = { items: JSON.parse(JSON.stringify(a.items)), receipts: JSON.parse(JSON.stringify(a.receipts)) };
  a.recv('r2', 20);                                                              // tæki A: 64 L
  const rb = A.receive({ order: a.orders.o1, oid: 'o1', receipts: b.receipts, recOf: id => b.items[id] }, { rid: 'r3', lid: 'water', q: 10, pl: 'A', at: T0 + 9e5 });
  rb.writes.forEach(([doc, key, rec]) => { if (doc === 'orders') b.receipts[key] = rec; else b.items[key] = rec; });   // tæki B: 54 L
  const merged = VB.mergeMap({ 'V01-1-01': Object.assign({}, a.items['V01-1-01'], { u: 1 }) }, { 'V01-1-01': Object.assign({}, b.items['V01-1-01'], { u: 2 }) }).map;
  const receipts = Object.assign({}, a.receipts, b.receipts);
  const fix = A.reconcile(receipts, id => merged[id]);
  assert.equal(fix.length, 1); assert.equal(VB.atPlace(fix[0].rec, 'A'), 74);   // 24 + 20 + 20 + 10
  assert.equal(A.reconcile(receipts, () => fix[0].rec).length, 0);              // og ekkert bíður eftir það
});
check('RC03', 'móttaka sem rofnar áður en hún er vistuð er óskráð; endurtekin er hún skráð einu sinni og allt stemmir', () => {
  const st = setup();
  const res = A.receive({ order: st.orders.o1, oid: 'o1', receipts: st.receipts, recOf: id => st.items[id] }, { rid: 'r1', lid: 'water', q: 20, pl: 'A', at: T0 + 5000 });
  assert.equal(res.writes.length, 2);                                            // kvittun og birgðir í sömu aðgerð
  assert.equal(st.at(), 24); assert.equal(st.view().open, 60);                    // ekkert vistað: óskráð
  st.recv('r1', 20); st.recv('r1', 20);
  assert.equal(st.at(), 44); assert.equal(st.view().open, 40); assert.equal(Object.keys(st.receipts).length, 1);
  /* Kvittun vistuð en birgðafærsla ekki (t.d. önnur tæki): samstillingin bætir henni við einu sinni */
  const half = setup(); half.receipts.r9 = { o: 'o1', ln: 'water', item: 'V01-1-01', pl: 'A', q: 20, qo: 20, un: 'L', at: T0 + 7000 };
  const fix = A.reconcile(half.receipts, id => half.items[id]); assert.equal(VB.atPlace(fix[0].rec, 'A'), 44);
  assert.equal(A.reconcile(half.receipts, () => fix[0].rec).length, 0);
});
check('', 'talning eftir móttöku: móttaka sem var skráð fyrir talninguna bætist ekki ofan á hana', () => {
  const st = setup(); st.recv('r1', 20);
  const counted = VB.markCount(VB.setPlaceQty(setup().items['V01-1-01'], 'A', 44, 'L'), 'A', T0 + 3.6e6);   // annað tæki taldi 44 L án þess að vita af r1
  assert.equal(A.reconcile(st.receipts, () => counted).length, 0);
});
check('', 'móttaka umfram óafgreitt magn þarf úrlausn: aðeins óafgreitt, eða allt og umframið sem viðbót', () => {
  const st = setup(); st.recv('r1', 40);
  const over = st.recv('r2', 25); assert.equal(over.over, 5); assert.equal(over.writes.length, 0); assert.equal(st.at(), 64);
  const capped = setup(); capped.recv('r1', 40); capped.recv('r2', 25, { cap: true }); assert.equal(capped.at(), 84); assert.equal(capped.view().open, 0);
  const all = setup(); all.recv('r1', 40); const res = all.recv('r2', 25, { all: true });
  assert.equal(res.extra, 5); assert.equal(all.at(), 89); assert.equal(all.view().open, 0); assert.equal(all.view().lines[0].got, 60);
});
check('', 'móttaka á línu án atriðis í appinu telst á áætluninni, á réttum stað', () => {
  const sh = A.shopping(plan, {}, {});
  const o = A.orderFrom(sh, ['petFood'], { pl: 'A', plan: 'p1' });
  assert.equal(o.lines[0].q, 1000); assert.equal(o.lines[0].item, null);         // tvær 500 g pakkningar
  const res = A.receive({ order: o, oid: 'o2', receipts: {}, recOf: () => null }, { rid: 'r5', lid: 'petFood', q: 500, pl: 'A', at: T0 });
  assert.equal(res.writes.length, 1);
  const got = A.receivedByLine({ r5: res.rc }, 'p1', 'A'); assert.equal(got.petFood, 500);
  assert.equal(A.receivedByLine({ r5: res.rc }, 'p1', 'B').petFood, undefined);
});
check('', 'auðkenni móttöku af afhendingarnúmeri er það sama á öllum tækjum', () => {
  assert.equal(A.receiptId('o1', 'water', 'KR-1234'), A.receiptId('o1', 'water', ' kr-1234 '));
  assert.notEqual(A.receiptId('o1', 'water', 'KR-1234'), A.receiptId('o1', 'water', 'KR-1235'));
  assert.equal(A.receiptId('o1', 'water', 'x').charAt(0), 'r');
});

console.log(n + ' próf á reiknikjarna áætlunar stóðust');
