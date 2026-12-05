
t('útgáfa 0.12: efnisútgáfa, fyrirvarar orðréttir og uppruni viðmiða í grunninum', () => {
  assert.deepStrictEqual(SEED.efni, { v: '2026-12-05.1', d: '2026-12-05', grunnur: 'v4+775' });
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
