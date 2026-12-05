  /* ---------- Gátlistar: stutta leiðin ----------
     Lína í gátlista er atriði úr listanum, og hak er merkingin „til“ á sömu færslu og alls staðar annars staðar.
     Á birgðum sem eyðast á dag geymir færslan líka sd: dagana sem notandinn hefur hakað við að magnið dugi í.
     Talið magn gengur alltaf fyrir hakinu. Hak er mat en ekki talning og gefur enga daga í greiningunni. */
  function quickDaily(it) { return !!(it && it.q && isDaily(it.q[1])); }
  /* Línur um börn falla út þegar hópurinn er skráður og engin börn eru í honum. */
  function quickKeep(it, ctx) {
    if (!it) return false;
    var known = ctx && (num(ctx.ad) + num(ctx.ch) > 0);
    return !(known && !num(ctx.ch) && (it.c === 9 || (it.q && it.q[1].charAt(0) === 'b')));
  }
  function quickList(ids, byId, ctx) {
    var out = [];
    (ids || []).forEach(function (id) { var it = byId(id); if (quickKeep(it, ctx)) out.push(it); });
    return out;
  }
  /* Birgðir þreps: það sem eyðist á dag, frá og með þrepi atriðisins. */
  function quickStock(quick, byId, tier, ctx) {
    return quickList((quick && quick.stock) || [], byId, ctx).filter(function (it) { return it.t <= tier; });
  }
  /* Línur þreps. all er listinn í heild: birgðir og svo búnaður og ráðstafanir sem raðað er á þrepið.
     Á fyrsta þrepi fara tíu atriði fremst (first), og stock og gear eru það sem þá er eftir. */
  function quickLines(quick, byId, tier, ctx) {
    var stock = quickStock(quick, byId, tier, ctx), gear = quickList(((quick && quick.gear) || {})[tier] || [], byId, ctx), all = stock.concat(gear);
    var want = {}, first = [];
    if (tier === 1) ((quick && quick.first) || []).forEach(function (x) { want[x.id] = 1; });
    ((quick && quick.first) || []).forEach(function (x) { if (want[x.id]) all.forEach(function (it) { if (it.id === x.id) first.push(it); }); });
    function rest(it) { return !want[it.id]; }
    return { first: first, stock: stock.filter(rest), gear: gear.filter(rest), all: all };
  }
  /* Magn í gátlista og bók: heilar tölur þar sem einingin er stykki, og grömm eða millilítrar undir einum. */
  var WHOLE_UNITS = { 'stk.': 'stk.', 'sett': 'sett', 'kort': 'kort', 'leyfi': 'leyfi', 'rúllur': 'rúlla', 'pakkar': 'pakki', 'pör': 'par', 'máltíðir': 'máltíð', 'dagskammtar': 'dagskammtur' };
  function quickQty(T, un) {
    if (T == null || T === '' || !isFinite(T)) return '';
    T = num(T); un = un || '';
    if (WHOLE_UNITS[un]) { T = Math.ceil(T - 1e-9); un = plural(T, WHOLE_UNITS[un], un); }
    else if (T > 0 && T < 1 && (un === 'kg' || un === 'L')) { T = Math.round(T * 1000); un = un === 'kg' ? 'g' : 'ml'; }
    return fmtQty(T) + (un ? ' ' + un : '');
  }
  /* Staða línu. st: on komið, part að hluta eða fyrir færri daga en þrepið, off ekki komið, na á ekki við.
     via er qty þegar talið magn ræður, og days eru dagarnir sem hakað er við þegar þeir ná ekki þrepinu. */
  function quickState(it, r, ctx, today) {
    var mk = markOf(r);
    if (mk === 'x') return { st: 'na' };
    if (qtyOf(r) != null) {
      var s = statusOf(effRec(it, r, ctx), today);
      return { st: s === 'ready' || s === 'have' || s === 'review' ? 'on' : s === 'partial' ? 'part' : 'off', via: 'qty' };
    }
    if (mk === 'h' || mk === 'v' || mk === 'r') {
      if (quickDaily(it) && num(r.sd) > 0 && num(r.sd) < spanDays(it, ctx)) return { st: 'part', days: num(r.sd) };
      return { st: 'on' };
    }
    return { st: mk === 'p' ? 'part' : 'off' };
  }
  /* Hak sett eða tekið af. Skilar nýrri færslu, eða null þegar talið magn ræður: þá breytir hakið engu.
     place er staðurinn sem ómerkt atriði fer á, svo það teljist einhvers staðar. */
  function quickTick(it, rec, ctx, on, today, now, place) {
    var r = assign(blankRec(), rec || {});
    if ((it && it.pp) || qtyOf(r) != null) return null;
    if (on) {
      if (markOf(r) !== 'v') { r.p = 'n'; r.pd = null; }
      r.o = 'h';
      if (quickDaily(it)) r.sd = Math.max(num(r.sd), spanDays(it, ctx));
      if (!r.pl && place) r.pl = place;
      r.ov = 1;
    } else { r.o = 'n'; r.p = 'n'; r.pd = null; r.sd = null; r.ov = 0; }
    r.u = now;
    return r;
  }
  /* Hve margar línur eru komnar. Það sem á ekki við telst ekki með. */
  function quickCount(list, rawOf, ctx, today) {
    var k = { on: 0, part: 0, off: 0, n: 0 };
    (list || []).forEach(function (it) { var s = quickState(it, rawOf(it), ctx, today).st; if (s === 'na') return; k[s]++; k.n++; });
    return k;
  }
