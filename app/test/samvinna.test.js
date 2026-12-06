// Prófanir á samvinnu heimila (staðbundin frumgerð). Keyrt með: node test/samvinna.test.js
// Heimilin eru tilbúin. Prófin sýna reglurnar; þau sanna ekki aðgangsstýringu milli raunverulegra reikninga.
const assert = require('assert');
const fs = require('fs');
const path = require('path');
const V = require('../src/samvinna.js');
let n = 0; const t = (name, fn) => { try { fn(); n++; console.log('ok  ', name); } catch (e) { console.log('FAIL', name); throw e; } };
const HH = { A: 'Heimili A', B: 'Heimili B', C: 'Heimili C' };
const ap = (s, op) => V.ledgerApply(s, op);

t('OP-05: 40 einingar, afmarkað loforð um 10 og afhending', () => {
  let s = V.ledgerNew({ hh: HH, members: ['A', 'B'] });            // C er utan hóps
  s = ap(s, { id: 'a0', type: 'stock', by: 'A', item: 'vatn', qty: 40, t: 1 });
  s = ap(s, { id: 'b0', type: 'stock', by: 'B', item: 'vatn', qty: 0, t: 1 });
  const v = who => V.ledgerView(s, who, 'vatn'), heild = () => V.ledgerAudit(s, 'vatn');
  // 1. Tilboð: B sér möguleika en ekkert staðfest.
  s = ap(s, { id: 'a1', type: 'offer', by: 'A', to: 'B', oid: 'o1', item: 'vatn', unit: 'stk.', qty: 10, t: 2 });
  assert.deepStrictEqual([v('B').skilyrt, v('B').adgengilegt, v('B').ostadfest, heild()], [0, 0, 10, 40]);
  // 2. Samþykkt og leiðin opin.
  s = ap(s, { id: 'b1', type: 'accept', by: 'B', oid: 'o1', t: 3 });
  assert.deepStrictEqual([v('A').eigid, v('A').lausar, v('A').fratekid, v('B').eigid, v('B').skilyrt, heild()], [40, 30, 10, 0, 10, 40]);
  // 3. Leiðin lokast áður en afhent er: ekkert aðgengilegt úr sendingunni, og afhending bíður.
  s = ap(s, { id: 'a2', type: 'route', by: 'A', oid: 'o1', open: false, t: 4 });
  assert.deepStrictEqual([v('B').adgengilegt, v('B').lokad, heild()], [0, 10, 40]);
  s = ap(s, { id: 'a3', type: 'deliver', by: 'A', oid: 'o1', both: true, t: 5 });
  assert.strictEqual(s.log[s.log.length - 1].why, 'leiðin er lokuð'); assert.strictEqual(heild(), 40);
  // 4. Leiðin opnast og afhending með eignayfirfærslu er staðfest af báðum.
  s = ap(s, { id: 'b2', type: 'route', by: 'B', oid: 'o1', open: true, t: 6 });
  s = ap(s, { id: 'a4', type: 'deliver', by: 'A', oid: 'o1', both: false, t: 7 });
  assert.strictEqual(v('A').eigid, 40, 'án staðfestingar beggja færist ekkert');
  s = ap(s, { id: 'a5', type: 'deliver', by: 'A', oid: 'o1', both: true, t: 8 });
  assert.deepStrictEqual([v('A').eigid, v('B').eigid, v('B').skilyrt, heild()], [30, 10, 0, 40]);
  // Afhending býr ekki til aðrar 10: endursending breytir engu og ný afhending sama tilboðs er hafnað.
  const before = JSON.stringify(s);
  assert.strictEqual(JSON.stringify(ap(s, { id: 'a5', type: 'deliver', by: 'A', oid: 'o1', both: true, t: 9 })), before);
  s = ap(s, { id: 'a6', type: 'deliver', by: 'A', oid: 'o1', both: true, t: 9 });
  assert.deepStrictEqual([v('A').eigid, v('B').eigid, heild()], [30, 10, 40]);
  // B sér aðeins framlagið, aldrei heildarmagn A. C sér ekkert í neinu skrefi.
  assert.ok(!/40/.test(JSON.stringify(V.ledgerView(s, 'B', 'vatn'))));
  assert.deepStrictEqual(V.ledgerView(s, 'B', 'vatn').offers.map(o => Object.keys(o).sort()), [['dir', 'from', 'issues', 'mine', 'oid', 'qty', 'route', 'st']]);
  assert.deepStrictEqual(V.ledgerView(s, 'C', 'vatn'), { member: false });
  // Utan hóps getur ekki boðið, og ekki er hægt að bjóða meira en er laust.
  assert.strictEqual(ap(s, { id: 'c1', type: 'offer', by: 'C', to: 'A', oid: 'x', item: 'vatn', qty: 1 }).log.pop().why, 'utan hóps');
  assert.strictEqual(ap(s, { id: 'a7', type: 'offer', by: 'A', to: 'B', oid: 'o2', item: 'vatn', qty: 31 }).log.pop().why, 'ekki nóg laust');
});

t('OP-06: árekstur við samstillingu. 10 boðin, B vill 8 og C vill 7, bæði tæki án nets', () => {
  let s = V.ledgerNew({ hh: HH, members: ['A', 'B', 'C'] });
  s = ap(s, { id: 'a0', type: 'stock', by: 'A', item: 'gas', qty: 10, t: 1 });
  s = ap(s, { id: 'a1', type: 'offer', by: 'A', to: '*', oid: 'g1', item: 'gas', unit: 'kg', qty: 10, t: 2 });
  let dB = V.deviceNew(s, 'B', 100), dC = V.deviceNew(s, 'C', 100);
  const reqB = { id: 'b-1', type: 'request', by: 'B', oid: 'g1', qty: 8, t: 101 };
  dB = V.deviceDo(dB, reqB); dC = V.deviceDo(dC, { id: 'c-1', type: 'request', by: 'C', oid: 'g1', qty: 7, t: 102 });
  // Óstaðfest aðgerð telst ekki til öruggrar þekju.
  assert.deepStrictEqual([V.ledgerView(dB.copy, 'B', 'gas').skilyrt, V.devicePending(dB)[0].st, dB.synced], [0, 'bíður staðfestingar', 100]);
  let r = V.deviceSync(s, dB, 110); s = r.ledger; dB = r.device;
  r = V.deviceSync(s, dC, 111); s = r.ledger; dC = r.device;
  const total = o => Object.values(o.alloc).filter(a => a.st === 'staðfest').reduce((x, a) => x + a.qty, 0);
  assert.strictEqual(total(s.offers.g1), 8);
  const vc = V.ledgerView(s, 'C', 'gas');
  assert.deepStrictEqual([vc.skilyrt, vc.offers[0].issues[0].st, vc.offers[0].issues[0].want, vc.offers[0].issues[0].free], [0, 'til úrlausnar', 7, 2], 'umframbeiðnin sést á tæki C');
  assert.strictEqual(dC.synced, 111, 'tækið sýnir hvenær staðan var síðast staðfest');
  // Endursending sömu aðgerðar eftir glatað svar skapar enga aukafærslu.
  const logLen = s.log.length, offers = JSON.stringify(s.offers);
  r = V.deviceSync(s, V.deviceDo(dB, reqB), 120);
  assert.strictEqual(r.ledger.log.length, logLen); assert.strictEqual(JSON.stringify(r.ledger.offers), offers);
  // Úrlausn: C tekur 2. Meira er hafnað. Staðfest úthlutun fer aldrei yfir 10.
  assert.strictEqual(ap(s, { id: 'c-2', type: 'resolve', by: 'C', oid: 'g1', qty: 3, t: 130 }).log.pop().why, 'aðeins 2 laus');
  s = ap(s, { id: 'c-3', type: 'resolve', by: 'C', oid: 'g1', qty: 2, t: 131 });
  assert.deepStrictEqual([total(s.offers.g1), V.ledgerView(s, 'C', 'gas').skilyrt, V.ledgerView(s, 'A', 'gas').lausar, V.ledgerView(s, 'A', 'gas').fratekid], [10, 2, 0, 10]);
  assert.strictEqual(ap(s, { id: 'b-3', type: 'request', by: 'B', oid: 'g1', qty: 1, t: 140 }).log.pop().why, 'beiðni þegar staðfest');
});

t('OP-07: eitt farartæki og einn ökumaður, tvær beiðnir á sama tíma, og flutningur frá A til B', () => {
  let s = V.ledgerNew({ hh: HH, members: ['A', 'B'] });
  s = ap(s, { id: 'p1', type: 'place', by: 'A', place: 'A', item: 'hitari', qty: 1 });
  s = ap(s, { id: 'p2', type: 'place', by: 'A', place: 'B', item: 'hitari', qty: 1 });         // einn skráður hlutur fyrir á B
  s = ap(s, { id: 'k1', type: 'book', by: 'A', bid: 'bk1', res: ['bill-1', 'okumadur-1'], from: '2026-12-10T09:00', to: '2026-12-10T12:00', task: 'Flutningur frá A til B', cat: 'fólksbíll' });
  s = ap(s, { id: 'k2', type: 'book', by: 'B', bid: 'bk2', res: ['bill-1', 'okumadur-1'], from: '2026-12-10T10:00', to: '2026-12-10T11:00', task: 'Sækja vistir', cat: 'fólksbíll' });
  assert.deepStrictEqual([s.books.bk1.st, s.books.bk2.st], ['staðfest', 'árekstur'], 'farartækið lofast ekki báðum');
  assert.ok(s.books.bk2.why.join(' ').includes('bill-1') && s.books.bk2.why.join(' ').includes('okumadur-1'));
  assert.strictEqual(V.bookingsOf(s, 'B')[0].st, 'árekstur', 'áreksturinn sést hjá B');
  s = ap(s, { id: 'k3', type: 'book', by: 'B', bid: 'bk3', res: ['bill-1'], from: '2026-12-10T12:00', to: '2026-12-10T13:00', task: 'Sækja vistir', cat: 'fólksbíll' });
  assert.strictEqual(s.books.bk3.st, 'staðfest', 'næsti tími er laus');
  for (const cat of ['burðartaska', 'fólksbíll', 'stærra farartæki']) assert.ok(typeof cat === 'string');
  s = ap(s, { id: 'm1', type: 'move', by: 'A', mid: 'mv1', item: 'hitari', qty: 1, from: 'A', to: 'B', cat: 'fólksbíll' });
  const pb = V.placeView(s, 'B', 'hitari'), pa = V.placeView(s, 'A', 'hitari');   /* breytt 0.13: sýnin hefur fleiri reiti (úttekt G2) */
  assert.deepStrictEqual([pb.a_stadnum, pb.a_leidinni], [1, 1], 'áætlaður flutningur er aðgreindur frá birgðum á B');
  assert.deepStrictEqual([pa.a_stadnum, pa.fratekid_i_ferd, pa.laust], [1, 1, 0], 'og telst áfram á A, frátekinn í ferðina, þar til hann fer af stað');
  s = ap(s, { id: 'm2', type: 'receive', by: 'B', mid: 'mv1' });
  assert.deepStrictEqual([V.placeView(s, 'A', 'hitari').a_stadnum, V.placeView(s, 'B', 'hitari').a_stadnum, V.placeView(s, 'B', 'hitari').a_leidinni], [0, 2, 0]);
  assert.strictEqual(ap(s, { id: 'm3', type: 'receive', by: 'B', mid: 'mv1' }).at.B.hitari, 2, 'fluttur hlutur telst aðeins einu sinni');
});

t('OP-08: Æð. Kynning sendir ekkert, drög sýna aðeins valda reiti, og hætt við stofnar ekkert', () => {
  assert.deepStrictEqual([V.AED.slod, V.AED.stada], [null, 'óstaðfest'], 'tengillinn er óvirkur þar til gestaslóð hefur verið prófuð');
  const src = { tegund: 'Þjónusta', lysing: 'Smáviðgerðir', magn: '2 klst.', svaedi: 'Höfuðborgarsvæðið', skilmalar: 'Skipti eftir samkomulagi',
    stadfest: true, stadsetning: 'Gata 1', hopur: ['B', 'C'], birgdir: { gas: 10 } };
  const d = V.aedDraft(src);
  assert.deepStrictEqual(Object.keys(d).sort(), ['lysing', 'magn', 'skilmalar', 'stada', 'svaedi', 'tegund']);
  assert.strictEqual(d.stada, 'drög á tæki');
  assert.ok(!/Gata 1|gas|"B"/.test(JSON.stringify(d)), 'staða, nákvæm staðsetning, aðrir í hópnum og birgðir fara ekki með');
  assert.strictEqual(V.aedPreview(d), 'Tegund: Þjónusta\nLýsing: Smáviðgerðir\nMagn eða tími: 2 klst.\nSvæði: Höfuðborgarsvæðið\nSkilmálar: Skipti eftir samkomulagi');
  assert.deepStrictEqual(V.aedCancel([d, V.aedDraft({ tegund: 'Ósk', lysing: 'Flutningur' })]), { drafts: [], created: { adild: 0, birting: 0, uthlutun: 0 }, removed: 2 });
  const code = fs.readFileSync(path.join(__dirname, '../src/samvinna.js'), 'utf8').replace(/\/\*[\s\S]*?\*\//g, '');
  assert.ok(!/fetch\(|XMLHttpRequest|sendBeacon|WebSocket|localStorage|indexedDB|https?:/.test(code), 'einingin hvorki sendir né vistar');
});

t('OP-09: úrsögn. Aðgangur að nýjum gögnum fellur niður, óafgreitt fer í endurskoðun og eldra afrit er ekki sagt afturkallað', () => {
  let s = V.ledgerNew({ hh: HH, members: ['A', 'B'] });
  s = ap(s, { id: 'a0', type: 'stock', by: 'A', item: 'vatn', qty: 20, t: 1 });
  s = ap(s, { id: 'a1', type: 'offer', by: 'A', to: 'B', oid: 'o1', item: 'vatn', qty: 10, t: 2 });
  s = ap(s, { id: 'b1', type: 'accept', by: 'B', oid: 'o1', t: 3 });
  s = ap(s, { id: 'a2', type: 'offer', by: 'A', to: '*', oid: 'g1', item: 'vatn', qty: 5, t: 4 });
  s = ap(s, { id: 'b2', type: 'request', by: 'B', oid: 'g1', qty: 3, t: 5 });
  let dB = V.deviceNew(s, 'B', 50);                                       // tæki B án nets með eldra afrit
  s = ap(s, { id: 'b3', type: 'leave', by: 'B', t: 60 });                // úrsögn af öðru tæki
  const vB = V.ledgerView(s, 'B', 'vatn'), vA = V.ledgerView(s, 'A', 'vatn');
  assert.deepStrictEqual([vB.member, vB.left], [false, 60]); assert.ok(vB.note.includes('ekki afturkölluð'));
  assert.deepStrictEqual([s.offers.o1.st, s.offers.g1.alloc.B.st], ['til endurskoðunar', 'til endurskoðunar']);
  assert.strictEqual(vA.fratekid, 13, 'frátekið bíður ákvörðunar A, það hverfur ekki sjálfkrafa');
  // Tækið án nets sýnir enn eldri stöðu með tímastimpli sínum.
  assert.deepStrictEqual([V.ledgerView(dB.copy, 'B', 'vatn').member, V.ledgerView(dB.copy, 'B', 'vatn').skilyrt, dB.synced], [true, 13, 50]);
  // Þegar það tengist aftur fær það engin gögn hópsins.
  const r = V.deviceSync(s, dB, 70);
  assert.deepStrictEqual([Object.keys(r.device.copy.offers).length, V.ledgerView(r.device.copy, 'B', 'vatn').member], [0, false]);
  // Ný tilboð eftir úrsögn sjást ekki hjá B, og B getur ekki beðið um neitt.
  s = ap(s, { id: 'a3', type: 'offer', by: 'A', to: '*', oid: 'g2', item: 'vatn', qty: 2, t: 80 });
  assert.strictEqual(V.ledgerView(s, 'B', 'vatn').offers, undefined);
  assert.strictEqual(ap(s, { id: 'b4', type: 'request', by: 'B', oid: 'g2', qty: 1, t: 81 }).log.pop().why, 'ekkert opið hóptilboð');
});

t('OP-11: afturköllun og afþökkun fram að afhendingu. Frátekið losnar, afhending er ekki afturkölluð', () => {
  let s = V.ledgerNew({ hh: HH, members: ['A', 'B', 'C'] });
  s = ap(s, { id: 'a0', type: 'stock', by: 'A', item: 'vatn', qty: 40, t: 1 });
  const v = who => V.ledgerView(s, who, 'vatn');
  s = ap(s, { id: 'a1', type: 'offer', by: 'A', to: 'B', oid: 'o1', item: 'vatn', qty: 10, t: 2 });
  assert.deepStrictEqual([v('A').lausar, v('A').bodid, v('A').fratekid], [30, 10, 0], 'tilboðið tekur magnið frá strax');
  s = ap(s, { id: 'b1', type: 'accept', by: 'B', oid: 'o1', t: 3 });
  assert.deepStrictEqual([v('A').lausar, v('A').fratekid, v('B').skilyrt], [30, 10, 10]);
  assert.strictEqual(ap(s, { id: 'c1', type: 'withdraw', by: 'C', oid: 'o1', t: 4 }).log.pop().why, 'aðeins gefandi eða viðtakandi getur afturkallað');
  s = ap(s, { id: 'a2', type: 'withdraw', by: 'A', oid: 'o1', t: 5 });
  assert.deepStrictEqual([s.offers.o1.st, v('A').lausar, v('A').fratekid, v('B').skilyrt, v('B').offers[0].st], ['afturkallað', 40, 0, 0, 'afturkallað'], 'B sér afturköllunina og telur ekkert');
  assert.strictEqual(ap(s, { id: 'a3', type: 'deliver', by: 'A', oid: 'o1', both: true, t: 6 }).log.pop().why, 'ekkert samþykkt til afhendingar');
  assert.strictEqual(ap(s, { id: 'a2b', type: 'withdraw', by: 'A', oid: 'o1', t: 6 }).log.pop().why, 'þegar afturkallað');
  assert.strictEqual(JSON.stringify(ap(s, { id: 'a2', type: 'withdraw', by: 'A', oid: 'o1', t: 7 })), JSON.stringify(s), 'endursending breytir engu');
  // Viðtakandi afþakkar: magnið losnar hjá gefanda.
  s = ap(s, { id: 'a4', type: 'offer', by: 'A', to: 'B', oid: 'o2', item: 'vatn', qty: 5, t: 8 });
  s = ap(s, { id: 'b2', type: 'withdraw', by: 'B', oid: 'o2', t: 9 });
  assert.deepStrictEqual([s.offers.o2.st, v('A').lausar], ['afþakkað', 40]);
  // Hóptilboð: afturköllun lokar úthlutunum og opnum úrlausnum, en afhent stendur.
  s = ap(s, { id: 'a5', type: 'offer', by: 'A', to: '*', oid: 'g1', item: 'vatn', qty: 6, t: 10 });
  s = ap(s, { id: 'b3', type: 'request', by: 'B', oid: 'g1', qty: 4, t: 11 });
  s = ap(s, { id: 'c2', type: 'request', by: 'C', oid: 'g1', qty: 4, t: 12 });
  s = ap(s, { id: 'a6', type: 'deliver', by: 'A', oid: 'g1', to: 'B', both: true, t: 13 });
  s = ap(s, { id: 'a7', type: 'withdraw', by: 'A', oid: 'g1', t: 14 });
  assert.deepStrictEqual([s.offers.g1.alloc.B.st, s.offers.g1.issues[0].st, v('A').eigid, v('A').lausar, v('B').eigid], ['afhent', 'lokað: tilboðið var afturkallað', 36, 36, 4]);
  assert.strictEqual(ap(s, { id: 'a8', type: 'withdraw', by: 'A', oid: 'g1', t: 15 }).log.pop().why, 'þegar afturkallað');
  assert.strictEqual(V.ledgerTotal(s, 'vatn'), 40);
});

t('OP-12: tvítekið loforð eftir sambandsrof. Sömu 10 af 40 eru aðeins tekin frá einu sinni', () => {
  let s = V.ledgerNew({ hh: HH, members: ['A', 'B'] });
  s = ap(s, { id: 'a0', type: 'stock', by: 'A', item: 'vatn', qty: 40, t: 1 });
  // Bæði tæki heimilis A eru án nets og á báðum er sama loforðið skráð: 10 til B.
  let d1 = V.deviceNew(s, 'A', 100), d2 = V.deviceNew(s, 'A', 100), dB;
  d1 = V.deviceDo(d1, { id: 'A1-1', type: 'offer', by: 'A', to: 'B', oid: 'o-A1', item: 'vatn', qty: 10, t: 101 });
  d2 = V.deviceDo(d2, { id: 'A2-1', type: 'offer', by: 'A', to: 'B', oid: 'o-A2', item: 'vatn', qty: 10, t: 102 });
  let r = V.deviceSync(s, d1, 110); s = r.ledger; d1 = r.device;
  dB = V.deviceNew(s, 'B', 111);
  dB = V.deviceDo(dB, { id: 'B-1', type: 'accept', by: 'B', oid: 'o-A1', t: 112 });   // B samþykkir án nets
  r = V.deviceSync(s, d2, 120); s = r.ledger; d2 = r.device;                            // seinna tækið tengist
  assert.strictEqual(s.log.filter(x => x.id === 'A2-1')[0].res, 'árekstur');
  assert.ok(s.log.filter(x => x.id === 'A2-1')[0].why.includes('o-A1'), 'áreksturinn vísar í fyrra loforðið');
  r = V.deviceSync(s, dB, 130); s = r.ledger; dB = r.device;
  r = V.deviceSync(s, V.deviceDo(dB, { id: 'B-1', type: 'accept', by: 'B', oid: 'o-A1', t: 112 }), 131); s = r.ledger;   // endursent
  const vA = V.ledgerView(s, 'A', 'vatn'), vB = V.ledgerView(s, 'B', 'vatn');
  assert.deepStrictEqual([vA.eigid, vA.fratekid, vA.bodid, vA.lausar, vB.skilyrt, Object.keys(s.offers).length, V.ledgerAudit(s, 'vatn')], [40, 10, 0, 30, 10, 1, 40]);
  // Sé annað loforð ætlunin, er það merkt sem viðbót.
  s = ap(s, { id: 'A2-2', type: 'offer', by: 'A', to: 'B', oid: 'o-A3', item: 'vatn', qty: 10, vidbot: true, t: 140 });
  assert.deepStrictEqual([s.offers['o-A3'].st, V.ledgerView(s, 'A', 'vatn').lausar], ['tilboð', 20]);
  // Tvö tilboð til ólíkra heimila geta ekki lofað meiru en er til (villa sem fannst í 0.12).
  let t2 = V.ledgerNew({ hh: HH, members: ['A', 'B', 'C'] });
  t2 = ap(t2, { id: 'x0', type: 'stock', by: 'A', item: 'vatn', qty: 40 });
  t2 = ap(t2, { id: 'x1', type: 'offer', by: 'A', to: 'B', oid: 'p1', item: 'vatn', qty: 30 });
  assert.strictEqual(ap(t2, { id: 'x2', type: 'offer', by: 'A', to: 'C', oid: 'p2', item: 'vatn', qty: 30 }).log.pop().why, 'ekki nóg laust');
  // Ný talning sem er lægri en lofað var: frekari samþykki og afhending umfram eign er hafnað.
  t2 = ap(t2, { id: 'x3', type: 'stock', by: 'A', item: 'vatn', qty: 20 });
  assert.deepStrictEqual([V.ledgerView(t2, 'A', 'vatn').yfirlofad, V.ledgerView(t2, 'A', 'vatn').lausar], [10, 0]);
  assert.strictEqual(ap(t2, { id: 'x4', type: 'accept', by: 'B', oid: 'p1' }).log.pop().res, 'árekstur');
});

t('OP-13: þekja telur aðeins eigið og laust magn. Skilyrt, óstaðfest og lokað sést en telst ekki', () => {
  let s = V.ledgerNew({ hh: HH, members: ['A', 'B', 'C'] });
  s = ap(s, { id: 'a0', type: 'stock', by: 'A', item: 'vatn', qty: 40, t: 1 });
  s = ap(s, { id: 'b0', type: 'stock', by: 'B', item: 'vatn', qty: 6, t: 1 });
  s = ap(s, { id: 'a1', type: 'offer', by: 'A', to: 'B', oid: 'o1', item: 'vatn', qty: 10, t: 2 });
  let k = V.ledgerCoverage(s, 'B', 'vatn', 18);
  assert.deepStrictEqual([k.telst, k.vantar, k.telst_ekki.ostadfest], [6, 12, 10], 'tilboð er möguleiki, ekki þekja');
  s = ap(s, { id: 'b1', type: 'accept', by: 'B', oid: 'o1', t: 3 });
  k = V.ledgerCoverage(s, 'B', 'vatn', 18);
  assert.deepStrictEqual([k.telst, k.vantar, k.telst_ekki.skilyrt], [6, 12, 10], 'samþykkt með opna leið er skilyrt, ekki þekja');
  s = ap(s, { id: 'a2', type: 'route', by: 'A', oid: 'o1', open: false, t: 4 });
  assert.deepStrictEqual([V.ledgerCoverage(s, 'B', 'vatn', 18).telst_ekki.lokad, V.ledgerCoverage(s, 'B', 'vatn', 18).telst], [10, 6]);
  // Aðgerð sem bíður á tæki án nets breytir ekki þekju fyrr en hún hefur tekið gildi.
  let dB = V.deviceDo(V.deviceNew(s, 'B', 5), { id: 'b2', type: 'stock', by: 'B', item: 'vatn', qty: 12, t: 5 });
  assert.strictEqual(V.ledgerCoverage(dB.copy, 'B', 'vatn', 18).telst, 6);
  s = ap(s, { id: 'b3', type: 'route', by: 'B', oid: 'o1', open: true, t: 6 });
  s = ap(s, { id: 'a3', type: 'deliver', by: 'A', oid: 'o1', both: true, t: 7 });
  k = V.ledgerCoverage(s, 'B', 'vatn', 18);
  assert.deepStrictEqual([k.telst, k.vantar, k.hlutfall], [16, 2, 0.89], 'afhent er eigið og telst');
  const kA = V.ledgerCoverage(s, 'A', 'vatn', 18);
  assert.deepStrictEqual([kA.telst, kA.vantar], [30, 0]);
  assert.deepStrictEqual(V.ledgerCoverage(s, 'Z', 'vatn', 18), { member: false });
});

t('OP-14: annað heimili sér hvorki staði, fólk, bókanir né heildarmagn. Gervidæmi með börnum', () => {
  let s = V.ledgerNew({ hh: HH, members: ['A', 'B'] });
  s = ap(s, { id: 'a0', type: 'stock', by: 'A', item: 'bleyjur', qty: 120, t: 1 });
  s = ap(s, { id: 'p1', type: 'place', by: 'A', place: 'Sumarhús við vatnið', item: 'bleyjur', qty: 60 });
  s = ap(s, { id: 'k1', type: 'book', by: 'A', bid: 'bk1', res: ['bíll'], from: 9, to: 12, task: 'Sækja börnin í leikskóla', cat: 'fólksbíll' });
  s = ap(s, { id: 'a1', type: 'offer', by: 'A', to: 'B', oid: 'o1', item: 'bleyjur', unit: 'stk.', qty: 20, t: 2 });
  const seen = JSON.stringify(V.ledgerView(s, 'B', 'bleyjur'));
  assert.ok(!/120|60|Sumarhús|leikskóla|bíll/.test(seen), 'B sér aðeins framlagið: ' + seen);
  assert.deepStrictEqual(Object.keys(V.ledgerView(s, 'B', 'bleyjur')).sort(), ['adgengilegt', 'bodid', 'eigid', 'fratekid', 'lausar', 'lokad', 'member', 'offers', 'ostadfest', 'skilyrt', 'yfirlofad']);
  assert.strictEqual(V.bookingsOf(s, 'B').length, 0, 'bókanir A sjást ekki hjá B');
  assert.ok(!/nafn|kennitala|aldur|heimilisfang/i.test(JSON.stringify(s.offers)), 'tilboð bera engin persónugögn');
});

t('OP-15: tveir flutningar á 8 frá stað með 10 (úttekt G2). Frátekt í ferð, brottför, móttaka og endursending', () => {
  let s = V.ledgerNew({ hh: HH, members: ['A', 'B', 'C'] });
  s = ap(s, { id: 'p0', type: 'place', by: 'A', place: 'A', item: 'kassi', qty: 10 });
  s = ap(s, { id: 'm1', type: 'move', by: 'A', mid: 'tilB', from: 'A', to: 'B', item: 'kassi', qty: 8 });
  assert.deepStrictEqual([V.placeView(s, 'A', 'kassi').a_stadnum, V.placeView(s, 'A', 'kassi').fratekid_i_ferd, V.placeView(s, 'A', 'kassi').laust], [10, 8, 2]);
  s = ap(s, { id: 'm2', type: 'move', by: 'A', mid: 'tilC', from: 'A', to: 'C', item: 'kassi', qty: 8 });
  assert.strictEqual(s.log.pop().why, 'ekki nóg á staðnum utan annarra flutninga');
  s = ap(s, { id: 'm3', type: 'depart', by: 'A', mid: 'tilB' });
  const a = V.placeView(s, 'A', 'kassi'), b = V.placeView(s, 'B', 'kassi');
  assert.deepStrictEqual([a.a_stadnum, a.farid_af_stad, b.a_stadnum, b.a_leidinni, V.placeTotal(s, 'kassi')], [2, 8, 0, 8, 10], '2 á A, 8 á leiðinni, heild 10');
  s = ap(s, { id: 'm4', type: 'receive', by: 'B', mid: 'tilB' });
  assert.strictEqual(JSON.stringify(ap(s, { id: 'm4', type: 'receive', by: 'B', mid: 'tilB' })), JSON.stringify(s), 'sama kvittun tvisvar breytir engu');
  assert.strictEqual(ap(s, { id: 'm5', type: 'receive', by: 'B', mid: 'tilB' }).log.pop().why, 'enginn flutningur á leiðinni');
  assert.deepStrictEqual([s.at.A.kassi, s.at.B.kassi, (s.at.C || {}).kassi || 0, V.placeTotal(s, 'kassi')], [2, 8, 0, 10]);
  // Áætlun sem er felld niður losar frátektina
  s = ap(s, { id: 'm6', type: 'move', by: 'A', mid: 'tilC2', from: 'A', to: 'C', item: 'kassi', qty: 2 });
  s = ap(s, { id: 'm7', type: 'unmove', by: 'A', mid: 'tilC2' });
  assert.deepStrictEqual([V.placeView(s, 'A', 'kassi').laust, V.placeView(s, 'C', 'kassi').a_leidinni], [2, 0]);
  // Ný talning á A undir því sem er frátekið: brottför er hafnað frekar en að staðurinn fari undir núll
  s = ap(s, { id: 'm8', type: 'move', by: 'A', mid: 'tilC3', from: 'A', to: 'C', item: 'kassi', qty: 2 });
  s = ap(s, { id: 'p1', type: 'place', by: 'A', place: 'A', item: 'kassi', qty: 1 });
  assert.deepStrictEqual([V.placeView(s, 'A', 'kassi').laust, V.placeView(s, 'A', 'kassi').yfirfratekid], [0, 1], 'ný talning undir frátekt sést');
  assert.strictEqual(ap(s, { id: 'm9', type: 'depart', by: 'A', mid: 'tilC3' }).log.pop().why, 'ekki nóg á upphafsstað');
});

t('handahófsraðir á stöðum: enginn staður fer undir núll og flutningur breytir ekki heildinni', () => {
  let seed = 11; const rnd = k => { seed = (seed * 1103515245 + 12345) % 2147483648; return seed % k; };
  const P = ['A', 'B', 'C'];
  for (let run = 0; run < 1000; run++) {
    let s = V.ledgerNew({ hh: HH, members: ['A', 'B', 'C'] }), id = 0; const mids = [];
    s = ap(s, { id: 's0', type: 'place', by: 'A', place: 'A', item: 'k', qty: 5 + rnd(20) });
    s = ap(s, { id: 's1', type: 'place', by: 'B', place: 'B', item: 'k', qty: rnd(6) });
    const start = V.placeTotal(s, 'k');
    for (let k = 0; k < 30; k++) {
      const typ = ['move', 'depart', 'receive', 'unmove'][rnd(4)], mid = typ === 'move' ? 'm' + id : (mids.length ? mids[rnd(mids.length)] : 'x');
      const from = P[rnd(3)];
      s = ap(s, { id: 'r' + (id++), type: typ, by: from, mid, from, to: P[rnd(3)], item: 'k', qty: 1 + rnd(9) });
      if (typ === 'move' && s.moves[mid]) mids.push(mid);
      for (const p of P) assert.ok(V.placeView(s, p, 'k').a_stadnum >= 0 && V.placeView(s, p, 'k').laust >= 0, 'staður undir núlli');
      assert.strictEqual(V.placeTotal(s, 'k'), start, 'flutningur bjó til eða eyddi einingum');
    }
  }
});

t('handahófsraðir: heild hópsins helst, úthlutun fer aldrei yfir tilboð, ekkert lofast umfram eign og engin eign fer undir núll', () => {
  let seed = 7; const rnd = k => { seed = (seed * 1103515245 + 12345) % 2147483648; return seed % k; };
  const who = ['A', 'B', 'C'];
  for (let run = 0; run < 1000; run++) {
    let s = V.ledgerNew({ hh: HH, members: ['A', 'B', 'C'] }), id = 0;
    s = ap(s, { id: 's0', type: 'stock', by: 'A', item: 'x', qty: 12 + rnd(30) }); s = ap(s, { id: 's1', type: 'stock', by: 'B', item: 'x', qty: 5 });
    const start = V.ledgerTotal(s, 'x'), offers = [];
    for (let k = 0; k < 40; k++) {
      const by = who[rnd(3)], typ = ['offer', 'accept', 'route', 'deliver', 'request', 'resolve', 'withdraw', 'leave'][rnd(8)], oid = offers.length ? offers[rnd(offers.length)] : 'none';
      const op = { id: 'r' + (id++), type: typ, by: by, oid: typ === 'offer' ? 'o' + id : oid, item: 'x', qty: 1 + rnd(12), to: rnd(2) ? '*' : who[rnd(3)], open: !!rnd(2), both: !!rnd(2), vidbot: !rnd(3) };
      if (typ === 'leave' && rnd(4)) continue;
      s = ap(s, op); if (typ === 'offer' && s.offers[op.oid]) offers.push(op.oid);
      assert.strictEqual(V.ledgerTotal(s, 'x'), start, 'engin aðgerð býr til einingar eða eyðir þeim');
      assert.ok(V.ledgerAudit(s, 'x') <= start);
      for (const h of who) assert.ok((s.own[h] && s.own[h].x || 0) >= 0, 'eign undir núlli hjá ' + h);
      for (const o of Object.values(s.offers)) {
        const sum = Object.values(o.alloc).reduce((t2, a) => t2 + a.qty, 0);
        assert.ok(sum <= o.qty, 'úthlutun yfir tilboð');
      }
      for (const h of who) { const v = V.ledgerView(s, h, 'x'); if (v.member) assert.ok(v.fratekid + v.bodid <= v.eigid && v.yfirlofad === 0, 'lofað umfram eign hjá ' + h); }
    }
  }
});

console.log('\n' + n + ' samvinnuprófanir stóðust');
