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
  assert.deepStrictEqual(V.placeView(s, 'B', 'hitari'), { a_stadnum: 1, a_leidinni: 1 }, 'áætlaður flutningur er aðgreindur frá birgðum á B');
  assert.strictEqual(V.placeView(s, 'A', 'hitari').a_stadnum, 1, 'og telst áfram á A þar til hann er móttekinn');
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

t('handahófsraðir: heild hópsins helst, úthlutun fer aldrei yfir tilboð og frátekið aldrei yfir eign', () => {
  let seed = 7; const rnd = k => { seed = (seed * 1103515245 + 12345) % 2147483648; return seed % k; };
  const who = ['A', 'B', 'C'];
  for (let run = 0; run < 300; run++) {
    let s = V.ledgerNew({ hh: HH, members: ['A', 'B', 'C'] }), id = 0;
    s = ap(s, { id: 's0', type: 'stock', by: 'A', item: 'x', qty: 40 }); s = ap(s, { id: 's1', type: 'stock', by: 'B', item: 'x', qty: 5 });
    const offers = [];
    for (let k = 0; k < 25; k++) {
      const by = who[rnd(3)], typ = ['offer', 'accept', 'route', 'deliver', 'request', 'resolve', 'leave'][rnd(7)], oid = offers.length ? offers[rnd(offers.length)] : 'none';
      const op = { id: 'r' + (id++), type: typ, by: by, oid: typ === 'offer' ? 'o' + id : oid, item: 'x', qty: 1 + rnd(12), to: rnd(2) ? '*' : who[rnd(3)], open: !!rnd(2), both: !!rnd(2) };
      if (typ === 'leave' && rnd(4)) continue;
      s = ap(s, op); if (typ === 'offer' && s.offers[op.oid]) offers.push(op.oid);
      assert.strictEqual(V.ledgerTotal(s, 'x'), 45, 'engin aðgerð býr til einingar eða eyðir þeim');
      assert.ok(V.ledgerAudit(s, 'x') <= 45);
      for (const o of Object.values(s.offers)) {
        const sum = Object.values(o.alloc).reduce((t2, a) => t2 + a.qty, 0);
        assert.ok(sum <= o.qty, 'úthlutun yfir tilboð');
      }
      for (const h of who) { const v = V.ledgerView(s, h, 'x'); if (v.member) assert.ok(v.lausar >= 0, 'frátekið yfir eign hjá ' + h); }
    }
  }
});

console.log('\n' + n + ' samvinnuprófanir stóðust');
