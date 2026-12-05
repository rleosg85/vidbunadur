// ---------- Útgáfa 0.9: samþykkispróf úr rýni ChatGPT á 0.8 (auðkennin eru úr prof/Samthykkisprof.csv) ----------
const by9 = id => SEED.items.find(i => i.id === id);
const need9 = (recs, ctx, P, id) => VB.needsAt(SEED.needs, SEED.items, it => recs[it.id] || null, ctx, P, today).find(x => x.id === id);
const on9 = (mark, P) => Object.assign(VB.applyMark(null, mark, today, now), { pl: P });

t('útgáfa 0.9, V01: ból á A, sía og vinnuæfing á B gefa B enga staðfesta viðbótarþekju', () => {
  const ctx = { ad: 2, ch: 0, days: 14 }, recs = {};
  recs['X01-2-01'] = VB.applyMark(VB.setPlaceQty(null, 'A', 1, 'ból'), 'v', today, now);
  recs['X01-1-01'] = on9('v', 'B'); recs['X01-3-14'] = on9('v', 'B');
  let b = need9(recs, ctx, 'B', 'vatn');
  assert.strictEqual(b.st, 'unknown', 'í 0.8 var þetta ok og óendanlegt'); assert.strictEqual(b.days, null);
  assert.ok(/Geymt vatn er ótalið/.test(b.t) && /Ekkert vatnsból er staðfest á staðnum/.test(b.t) && /Afköst óstaðfest á staðnum/.test(b.t), b.t);
  recs['V01-1-01'] = VB.setPlaceQty(null, 'B', 12, 'L');
  b = need9(recs, ctx, 'B', 'vatn');
  assert.strictEqual(b.st, 'short'); assert.strictEqual(b.days, 2, 'aðeins geymda vatnið telst: 12 L ÷ 6 L á dag');
  // Mæling á A gefur B ekkert, og A vantar hreinsun þótt bólið sé þar.
  recs['V01-3-03'] = VB.applyMark(VB.setPlaceQty(null, 'A', 50, 'L á dag'), 'v', today, now);
  assert.strictEqual(need9(recs, ctx, 'B', 'vatn').days, 2);
  const a = need9(recs, ctx, 'A', 'vatn');
  assert.strictEqual(a.st, 'none'); assert.ok(/Engin hreinsiaðferð er skráð á staðnum/.test(a.t) && !/vatnsból/i.test(a.t), a.t);
  // Þegar ból, hreinsun og mæld afköst eru öll staðfest á B telst innflæðið þar.
  recs['X01-2-01'] = VB.setPlaceQty(recs['X01-2-01'], 'B', 1, 'ból');
  recs['V01-3-03'] = VB.setPlaceQty(recs['V01-3-03'], 'B', 8, 'L á dag');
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
  recs['X01-2-01'] = VB.applyMark(VB.setPlaceQty(null, 'B', 1, 'ból'), 'v', today, now);
  recs['X01-1-01'] = on9('v', 'B');
  recs['V01-3-03'] = VB.applyMark(VB.setPlaceQty(null, 'B', 3, 'L á dag'), 'v', today, now);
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
  assert.strictEqual(b.st, 'untested'); assert.ok(/gæti dugað út þrepið/.test(b.t) && /ekki merkt „Æft“/.test(b.t), b.t);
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

t('útgáfa 0.9: útgáfunúmer og hlutverk atriða í greiningunni', () => {
  assert.strictEqual(VB.VERSION, '0.9');
  const all = new Set(); SEED.needs.forEach(d => VB.needParts(d, SEED.items, () => null).forEach(p => p.ids.forEach(id => all.add(id))));
  assert.strictEqual(all.size, 60);
  for (const d of SEED.needs) for (const k of ['cap', 'src']) for (const id of d[k] || []) assert.strictEqual(by9(id).pp, 1, id + ' er talið á hverjum stað');
});
