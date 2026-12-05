  /* ---------- Útgáfa 0.12: fyrsta uppsetning heimilis og eitt næsta verk ----------
     Svörin eru forsendur, ekki staðfesting. Ekkert hér gefur birgðir, daga eða getu á stað. */
  /* Hvað virkar á stað þegar rafmagn fer: p virkar og hefur verið prófað, e á að virka en er óprófað, n virkar ekki, '' óþekkt. */
  var OUTAGE_Q = [
    { k: 'ow', n: 'Vatn', t: { '': 'Staðfestu hvaða vatn er aðgengilegt %s þegar rafmagn fer', e: 'Prófaðu vatnið %s án rafmagns', n: 'Ákveddu hvaðan vatn kemur %s þegar rafmagn fer' } },
    { k: 'oh', n: 'Hiti', t: { '': 'Staðfestu hvaða hiti er %s þegar rafmagn fer', e: 'Prófaðu upphitun %s án rafmagns', n: 'Ákveddu hvernig fólki er haldið heitu %s án rafmagns' } },
    { k: 'oe', n: 'Rafmagn eða hleðsla', t: { '': 'Staðfestu hvort rafmagn eða hleðsla fæst %s í rofi', e: 'Prófaðu varaafl eða hleðslu %s' } }
  ];
  var OUTAGE_V = [['p', 'Virkar, prófað'], ['e', 'Á að virka, óprófað'], ['n', 'Virkar ekki'], ['', 'Veit ekki']];
  /* „heima“ fyrir A, „á B“ fyrir sjálfgefna staði, annars heitið sjálft. */
  function placeAt(p) {
    if (!p) return '';
    if (p.id === 'A') return 'heima';
    var d = DEFAULT_PLACES.filter(function (x) { return x.id === p.id; })[0];
    return 'á ' + (!p.n || (d && d.n === p.n) ? p.id : '„' + p.n + '“');
  }
  function outageVal(v) { return v === 'p' || v === 'e' || v === 'n' ? v : ''; }
  /* Verk um athugun á stöðum: óþekkt, óprófað eða vantar. Það sem hefur verið prófað og virkar gefur ekkert verk. */
  function placeTasks(places) {
    var out = [];
    OUTAGE_Q.forEach(function (q, qi) {
      (places || []).forEach(function (p) {
        var v = outageVal(p[q.k]), t = q.t[v];
        if (v === 'p' || !t) return;
        out.push({ id: 'pl:' + p.id + ':' + q.k, kind: 'place', place: p.id, q: q.k, v: v, qi: qi, text: t.replace('%s', placeAt(p)) });
      });
    });
    return out;
  }
  /* Eitt næsta verk í senn. Á fyrsta þrepi ganga tíu atriði fyrst fyrir. Á lengri þrepum ræður geta staðanna mestu,
     svo vatn og hiti á stöðum koma fyrst. opt: { tier, places, first, needs, rest, stateOf(it), skip: {id: 1} } */
  function nextTasks(opt) {
    var skip = (opt && opt.skip) || {}, stateOf = opt.stateOf, out = [], seen = {};
    function items(list, why) {
      return (list || []).filter(function (it) { var s = stateOf(it); return s !== 'on' && s !== 'na'; })
        .map(function (it) { return { id: 'it:' + it.id, kind: 'item', it: it, why: why }; });
    }
    var pl = placeTasks(opt.places), core = pl.filter(function (t) { return t.q !== 'oe'; }), power = pl.filter(function (t) { return t.q === 'oe'; });
    var first = items(opt.first, 'first'), needs = items(opt.needs, 'need'), rest = items(opt.rest, 'rest');
    var order = num(opt.tier) > 1 ? core.concat(needs, first, power, rest) : first.concat(needs, core, power, rest);
    order.forEach(function (t) { if (!seen[t.id] && !skip[t.id]) { seen[t.id] = 1; out.push(t); } });
    return out;
  }
  /* Forsendurnar í einni setningu. o: { ad, ch, ag: { u, y, e }, places: [{id, n}], tier, sc, dv } */
  var SCEN_WORDS = { raf: 'rafmagn', net: 'net', vat: 'vatn', adf: 'aðföng' };
  var TIER_WORDS = ['fyrstu þrír dagarnir', 'tvær vikur', 'þrír mánuðir', 'ár og lengur'];
  function joinIs(a) { return a.length < 2 ? a.join('') : a.slice(0, -1).join(', ') + ' og ' + a[a.length - 1]; }
  function setupSentence(o) {
    var parts = [], who = [], ag = o.ag || {}, banded = ag.u != null || ag.y != null || ag.e != null;
    if (o.ad != null) who.push(num(o.ad) + ' ' + plural(num(o.ad), 'fullorðinn', 'fullorðnir'));
    if (banded) {
      [['u', 'ungbarn', 'ungbörn'], ['y', 'ungt barn', 'ung börn'], ['e', 'eldra barn', 'eldri börn']].forEach(function (b) {
        var n = num(ag[b[0]]); if (n > 0) who.push(n + ' ' + plural(n, b[1], b[2]));
      });
    } else if (o.ch != null && num(o.ch) > 0) who.push(num(o.ch) + ' ' + plural(num(o.ch), 'barn', 'börn'));
    parts.push(who.length ? joinIs(who) : 'Fjöldi óákveðinn');
    var pl = (o.places || []).map(function (p) { return p.id === 'A' || p.id === 'B' || p.id === 'C' ? p.id : p.n || p.id; });
    if (pl.length) parts.push(joinIs(pl));
    if (o.tier >= 1 && o.tier <= 4) parts.push(TIER_WORDS[o.tier - 1]);
    var sc = String(o.sc || '').split(' ').filter(function (x) { return SCEN_WORDS[x]; }).map(function (x) { return SCEN_WORDS[x]; });
    var dv = { h: 'dvöl heima', b: 'brottför', hb: 'dvöl heima eða brottför' }[o.dv] || '';
    if (sc.length || dv) parts.push((sc.length ? joinIs(sc) + ' ' + (sc.length > 1 ? 'rofin' : sc[0] === 'net' || sc[0] === 'vatn' || sc[0] === 'rafmagn' ? 'rofið' : 'rofin') : '') + (sc.length && dv ? ', ' : '') + dv);
    return parts.join(' · ') + '.';
  }
  /* Börn eftir aldursbilum: summa þeirra bila sem eru skráð, null ef ekkert er skráð. */
  function bandTotal(ag) {
    ag = ag || {}; var any = false, n = 0;
    ['u', 'y', 'e'].forEach(function (k) { if (ag[k] != null && ag[k] !== '') { any = true; n += Math.max(0, Math.round(num(ag[k]))); } });
    return any ? n : null;
  }

