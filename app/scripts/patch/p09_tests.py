"""Útgáfa 0.9: kjarnaprófin uppfærð að nýjum reglum og samþykkisprófum úr rýni bætt við. Keyrt einu sinni."""
import io
P = 'test/core.test.js'
s = io.open(P, encoding='utf-8').read()
def rep(old, new, n=1):
    global s
    assert s.count(old) == n, (s.count(old), old[:80])
    s = s.replace(old, new)

rep("assert.strictEqual(SEED.ref['1'].rows.length, 10);", "assert.strictEqual(SEED.ref['1'].rows.length, 11);")

a = s.index("  // Sía sem er til á B en óprófuð breytir engu um daga. Prófuð sía tekur við")
b = s.index("  // Kamína prófuð á B og viður talinn: án skráðrar notkunar")
s = s[:a] + """  // Sía sem er til á B en óprófuð breytir engu um daga. Prófuð sía ein gefur heldur enga daga: aðeins staðfest vatnsleið lengir endinguna.
  recs['X01-1-01'] = Object.assign(VB.applyMark(null, 'h', today, now), { pl: 'B' });
  assert.strictEqual(at('B').vatn.st, 'none'); assert.ok(/óprófaður/.test(at('B').vatn.t));
  recs['X01-1-01'] = Object.assign(VB.applyMark(null, 'v', today, now), { pl: 'B' });
  assert.strictEqual(at('B').vatn.st, 'none', 'prófuð sía án bóls og afkasta lengir ekki þekkta endingu'); assert.strictEqual(at('B').vatn.days, 0);
  assert.ok(/Ekkert vatnsból er staðfest á staðnum/.test(at('B').vatn.t) && /Afköst óstaðfest á staðnum/.test(at('B').vatn.t), at('B').vatn.t);
  assert.strictEqual(at('A').vatn.st, 'short', 'sían er á B, ekki á A');
  recs['X01-2-01'] = VB.applyMark(null, 'v', today, now);
  assert.ok(/ekki sett á stað/.test(at('B').vatn.t), 'ból án staðar gildir hvergi: ' + at('B').vatn.t);
  recs['X01-2-01'] = VB.applyMark(VB.setPlaceQty(null, 'B', 1, 'ból'), 'v', today, now);
  assert.strictEqual(at('B').vatn.st, 'none', 'ból og hreinsun duga ekki án mældra afkasta'); assert.ok(/Afköst óstaðfest/.test(at('B').vatn.t) && !/vatnsból/i.test(at('B').vatn.t), at('B').vatn.t);
  recs['V01-3-03'] = VB.applyMark(VB.setPlaceQty(null, 'A', 40, 'L á dag'), 'v', today, now);
  assert.strictEqual(at('B').vatn.st, 'none', 'afköstin eru mæld á A, ekki á B');
  recs['V01-3-03'] = VB.setPlaceQty(null, 'B', 40, 'L á dag');
  assert.strictEqual(at('B').vatn.st, 'untested', 'talan er skráð en óstaðfest: leiðin myndi duga'); assert.strictEqual(at('B').vatn.days, Infinity);
  recs['V01-3-03'] = VB.applyMark(recs['V01-3-03'], 'v', today, now);
  assert.strictEqual(at('B').vatn.st, 'ok'); assert.strictEqual(at('B').vatn.days, Infinity); assert.ok(/40 L á dag á móti 12 L dagsþörf/.test(at('B').vatn.t), at('B').vatn.t);
  assert.ok(/Dagleg vatnsvinna með afleysingu er óæfð/.test(at('B').vatn.t));
  recs['V01-3-03'] = VB.applyMark(VB.setPlaceQty(null, 'B', 6, 'L á dag'), 'v', today, now);    // helmingur dagsþarfar og ekkert geymt á B
  assert.strictEqual(at('B').vatn.st, 'short'); assert.strictEqual(at('B').vatn.days, 0); assert.ok(/nær ekki dagsþörfinni/.test(at('B').vatn.t));
  delete recs['V01-3-03']; recs['X01-3-14'] = Object.assign(VB.applyMark(null, 'v', today, now), { pl: 'B' });
  assert.strictEqual(at('B').vatn.st, 'none', 'dagleg vatnsvinna ein og sér gefur aldrei daga');

""" + s[b:]

rep("""  recs['X03-kamina'] = on('v', 'B');
  assert.strictEqual(eldun('B').st, 'unknown', 'kamína brennir ekki gasi og viðurinn er ótalinn'); assert.ok(/Þurr eldiviður/.test(eldun('B').t), eldun('B').t);""",
    """  recs['X03-kamina'] = on('v', 'B');
  assert.strictEqual(eldun('B').st, 'unknown', 'kamína sem aðeins hitar er ekki eldunartæki'); assert.ok(/óyfirfarinn/.test(eldun('B').t), eldun('B').t);
  recs['X02-eldavel'] = on('v', 'B');
  assert.strictEqual(eldun('B').st, 'unknown', 'viðareldavél brennir ekki gasi og viðurinn er ótalinn'); assert.ok(/Þurr eldiviður/.test(eldun('B').t), eldun('B').t);""")
rep("  // Eldun: gas telst með prímus eða gasgrilli, viður með viðareldavél eða kamínu.", "  // Eldun: gas telst með prímus eða gasgrilli, viður með viðareldavél eða kamínu með hellu.")

rep("  assert.deepStrictEqual(parts('vatn').map(p => p.role), ['store', 'meth', 'src', 'cap']);", "  assert.deepStrictEqual(parts('vatn').map(p => p.role), ['store', 'meth', 'src', 'cap', 'sup']);")
rep("  assert.deepStrictEqual(parts('vatn').find(p => p.role === 'cap').ids, ['V01-3-03', 'X01-3-14']);",
    "  assert.deepStrictEqual(parts('vatn').find(p => p.role === 'cap').ids, ['V01-3-03']); assert.deepStrictEqual(parts('vatn').find(p => p.role === 'sup').ids, ['X01-3-14']);")

new = io.open('scripts/patch/p09_tests_new.js', encoding='utf-8').read()
tail = "console.log('\\n' + n + ' prófanir stóðust');"
assert s.count(tail) == 1
s = s.replace(tail, new + "\n" + tail)
io.open(P, 'w', encoding='utf-8').write(s)
print('ok')
