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
  assert.strictEqual(VB.VERSION, '0.10');
});
