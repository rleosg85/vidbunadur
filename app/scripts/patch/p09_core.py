"""Útgáfa 0.9, kjarni: ein regla um nýtanlegt magn, vatn með stað og mældum afköstum, samnýtt eldsneyti,
orkuviðmið heimilis og karfan reiknuð úr listanum. Keyrt einu sinni á core.js útgáfu 0.8."""
import io, sys

P = 'src/core.js'
s = io.open(P, encoding='utf-8').read()
assert "var VERSION = '0.8';" in s, 'þessi skrifta á við útgáfu 0.8'


def rep(old, new, n=1):
    global s
    assert s.count(old) == n, (s.count(old), old[:90])
    s = s.replace(old, new)


def between(start, end, new):
    """Skiptir út öllu frá start að end (end stendur eftir)."""
    global s
    a = s.index(start); assert s.count(start) == 1, start[:60]
    b = s.index(end, a); assert b > a
    s = s[:a] + new + s[b:]


rep("var VERSION = '0.8';", "var VERSION = '0.9';")

# --- fastar og orkuviðmið heimilis
rep("  var KCAL_DAY = 2100, KCAL_WORK = 3000, CHILD_FACTOR = 0.7;",
    "  var KCAL_DAY = 2100, KCAL_WORK = 3000, CHILD_FACTOR = 0.7, MEAL_KCAL = 700, WATER_L = 3;\n"
    "  /* Reikniviðmið um orku á fullorðinn á dag: tala heimilisins ef hún er skráð (ctx.kc), annars 2.100 kcal. */\n"
    "  function kcalDay(ctx) { var k = ctx ? num(ctx.kc) : 0; return k >= 800 && k <= 6000 ? Math.round(k) : KCAL_DAY; }")

# --- eigin vikunotkun: aðskilin not af sama forða margfalda hana
rep("  function ownRate(r) { return (r && r.wk != null && r.wk !== '' && num(r.wk) > 0) ? num(r.wk) / 7 : null; }",
    "  /* sh: fjöldi aðskilinna nota sem eyða hvert sínu af sama forða. Vikunotkunin gildir þá um hvert þeirra. */\n"
    "  function sepUses(r) { var n = r ? Math.round(num(r.sh)) : 0; return n >= 2 && n <= 4 ? n : 1; }\n"
    "  function ownRate(r) { return (r && r.wk != null && r.wk !== '' && num(r.wk) > 0) ? num(r.wk) / 7 * sepUses(r) : null; }")

rep("  function unitOf(it, r) { return (it && it.q && it.q[2]) || (r && r.un) || ''; }",
    "  function unitOf(it, r) { return (it && it.q && it.q[2]) || (it && it.un) || (r && r.un) || ''; }")

# --- magn: merking um ónothæft á einum stað fylgir magninu þar
rep("""    if (value === '' || value == null) delete qp[place]; else qp[place] = Math.max(0, num(value));
    var any = false; for (var k in qp) if (has(qp, k)) any = true;""",
    """    var before = num(qp[place]);
    if (value === '' || value == null) delete qp[place]; else qp[place] = Math.max(0, num(value));
    if (r.bp && r.bp[place] && (!(num(qp[place]) > 0) || !(before > 0))) r = setBad(r, place, false);   /* ekkert þar lengur, eða nýtt magn á tómum stað */
    var any = false; for (var k in qp) if (has(qp, k)) any = true;""")

between("  /* Virk færsla: þegar bæði viðmið og skráð magn liggja fyrir ræður magnið stöðunni,",
        "  /* Samanburður: það sem er til á móti viðmiði",
        """  /* ---------- Nýtanlegt magn ----------
     Ein regla fyrir stöðu, greiningu, innkaup, samantekt og prent: skráð magn telst, nema það sé merkt ónothæft.
     Merkingin er annaðhvort á atriðinu öllu (u) eða á einum stað (bp). Skráða magnið stendur áfram í eignayfirlitinu. */
  function badAt(r, P) { return !!r && (markOf(r) === 'u' || !!(r.bp && r.bp[P])); }
  function usableAt(r, P) { return badAt(r, P) ? 0 : atPlace(r, P); }
  function usableQty(r) {
    var q = qtyOf(r); if (q == null) return null;
    if (markOf(r) === 'u') return 0;
    if (!r.bp) return q;
    var pq = placeQty(r), s = 0;
    for (var k in pq) if (has(pq, k) && !r.bp[k]) s += num(pq[k]);
    return Math.round(s * 1000) / 1000;
  }
  function setBad(rec, place, on) {
    var r = assign(blankRec(), rec || {}), bp = assign({}, r.bp || {}), any = false, k;
    if (on) bp[place] = 1; else delete bp[place];
    for (k in bp) if (has(bp, k)) any = true;
    r.bp = any ? bp : null;
    return r;
  }

  /* Virk færsla: þegar bæði viðmið og skráð magn liggja fyrir ræður nýtanlega magnið stöðunni,
     nema notandinn hafi merkt sjálfur eftir að magnið var skráð (ov). Án viðmiðs telst skráð magn „til“.
     Ef allt skráð magn er merkt ónothæft þar sem það er, er atriðið ónothæft. */
  function effRec(it, r, ctx) {
    if (!r) return r;
    var q = qtyOf(r), mk = markOf(r);
    if (q == null || mk === 'x' || mk === 'u') return r;
    var uq = usableQty(r);
    if (q > 0 && uq <= 0) return assign({}, r, { o: 'h', p: 'u' });
    if (r.ov) return r;
    var T = target(it, ctx, r);
    if (T == null || T <= 0) return ((mk === 'n' || mk === 'm') && uq > 0) ? assign({}, r, { o: 'h', p: 'n' }) : r;
    if (uq <= 0) return assign({}, r, { o: 'm', p: 'n' });
    if (uq < T) return assign({}, r, { o: 'p', p: 'n' });
    if (mk === 'v' || mk === 'r') return r;
    return assign({}, r, { o: 'h', p: 'n' });
  }

""")

rep("""      var r = rawOf(it), T = target(it, ctx, r), q = qtyOf(r), st = statusOf(effRec(it, r, ctx), today);
      var miss = T != null ? Math.max(0, Math.round((T - (q || 0)) * 1000) / 1000) : null;""",
    """      var r = rawOf(it), T = target(it, ctx, r), q = qtyOf(r), use = usableQty(r), st = statusOf(effRec(it, r, ctx), today);
      var miss = T != null ? Math.max(0, Math.round((T - (use || 0)) * 1000) / 1000) : null;""")
rep("      out.push({ it: it, T: T, q: q, miss: miss, st: st, un: unitOf(it, r) });",
    "      out.push({ it: it, T: T, q: q, use: use, miss: miss, st: st, un: unitOf(it, r) });")
rep("  /* Samanburður: það sem er til á móti viðmiði, fyrir öll atriði á þrepinu. rawOf(it) skilar geymdri færslu. */",
    "  /* Samanburður: það sem er til á móti viðmiði, fyrir öll atriði á þrepinu. rawOf(it) skilar geymdri færslu.\n"
    "     q er skráð magn, use nýtanlegt magn, og miss það sem vantar upp á viðmiðið af nýtanlegu magni. */")

# --- matur: nýtanleg orka, orkuviðmið heimilis og karfan
between("  /* Orka í einni einingu af mat.", "  function csvCell(v)",
        """  /* Orka í einni einingu af mat. Atriði með orkugildi í listanum, og matur sem er talinn í máltíðum: þriðjungur úr 2.100 kcal degi. */
  function kcalOf(it, r) {
    if (it.kc) return it.kc;
    return (it.c === 2 && it.k === 'Birgðir' && /^máltíð/i.test(String(unitOf(it, r)).trim())) ? MEAL_KCAL : 0;
  }
  /* Orka í skráðum, nýtanlegum geymslumat og hve lengi hún dugar hópnum. persons er fjöldi fullorðinsígilda, kc reikniviðmið á dag.
     lost er orkan í því sem er skráð en merkt ónothæft. */
  function foodDays(items, rawOf, persons, kc) {
    var kcal = 0, lost = 0, n = 0;
    for (var i = 0; i < items.length; i++) {
      var it = items[i], r = rawOf(it), k = kcalOf(it, r); if (!k) continue;
      var q = qtyOf(r); if (!q || markOf(r) === 'x') continue;
      var u = usableQty(r);
      n++; kcal += u * k; lost += (q - u) * k;
    }
    var per = (num(kc) > 0 ? num(kc) : KCAL_DAY) * num(persons);
    return { kcal: kcal, lost: lost, counted: n, days: per > 0 ? kcal / per : null };
  }
  /* Karfan: orkan sem fæst ef öll viðmið þrepsins um mat eru fyllt. rawOf má sleppa og þá gildir listinn óbreyttur.
     Tilbúnar máltíðir eru taldar sér: þær eru viðbót fyrir fyrstu dagana, ekki hluti af daglegri geymsluvöru. */
  function basket(items, ctx, hz, rawOf) {
    var days = HORIZON_DAYS[hz - 1], c = assign({}, ctx, { days: days }), kcal = 0, meals = 0, n = 0, eat = eaters(c);
    for (var i = 0; i < items.length; i++) {
      var it = items[i]; if (it.t > hz) continue;
      var r = rawOf ? rawOf(it) : null; if (r && markOf(r) === 'x') continue;
      var k = kcalOf(it, r); if (!k) continue;
      var T = target(it, c, r); if (T == null) continue;
      kcal += T * k; n++; if (!it.kc) meals += T * k;
    }
    var div = eat * days;
    return { days: days, n: n, kcal: Math.round(kcal), meals: Math.round(meals), staple: Math.round(kcal - meals),
      perDay: div ? kcal / div : null, staplePerDay: div ? (kcal - meals) / div : null };
  }
  /* Daglegt uppgjör á vatni: afgangur fyrri dags, plús innflæði dagsins, mínus dagsþörf. Ein lína á dag þar til skortur verður. */
  function waterLedger(stock, inflow, need, max) {
    var out = [], left = num(stock), i;
    for (i = 1; i <= (max || 14); i++) {
      var have = left + num(inflow);
      if (have < num(need) - 1e-9) { out.push({ day: i, left: Math.round(have * 100) / 100, short: true }); break; }
      left = have - num(need); out.push({ day: i, left: Math.round(left * 100) / 100, short: false });
    }
    return out;
  }
""")

# --- greiningin
between("  /* ---------- Hvað brestur fyrst? ----------", "  /* Atriðin sem ráða mati á einni nauðsyn, eftir hlutverkum",
        io.open('scripts/patch/p09_needs.js', encoding='utf-8').read())

rep("      add('store', d.store); add('meth', pick(function (it) { return !!it.meth; })); add('src', d.src); add('cap', d.cap);",
    "      add('store', d.store); add('meth', pick(function (it) { return !!it.meth; })); add('src', d.src); add('cap', d.cap); add('sup', d.sup);")
rep("     store geymt vatn, meth hreinsiaðferðir, src vatnsból, cap mæld afköst, food matur með orkugildi, per eitt á mann,",
    "     store geymt vatn, meth hreinsiaðferðir, src vatnsból, cap mæld afköst, sup það sem styður matið án þess að gefa daga,\n"
    "     food matur með orkugildi, per eitt á mann,")

rep("    effRec: effRec, compare: compare, shortfalls: shortfalls, foodDays: foodDays, kcalOf: kcalOf, csv: csv,",
    "    effRec: effRec, compare: compare, shortfalls: shortfalls, foodDays: foodDays, kcalOf: kcalOf, csv: csv,\n"
    "    badAt: badAt, usableAt: usableAt, usableQty: usableQty, setBad: setBad, kcalDay: kcalDay, basket: basket, waterLedger: waterLedger,\n"
    "    sepUses: sepUses, MEAL_KCAL: MEAL_KCAL, WATER_L: WATER_L,")

io.open(P, 'w', encoding='utf-8').write(s)
print('core.js', len(s.encode('utf-8')), 'bæti')
