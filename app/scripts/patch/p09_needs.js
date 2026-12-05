  /* ---------- Hvað brestur fyrst? ----------
     Hver nauðsyn er metin á einum stað, eins og allur hópurinn dvelji þar: hve marga daga dugar það sem er þar núna.
     st: ok dugar út þrepið, untested myndi duga en byggir á óprófuðu eða óstaðfestu, short þrýtur innan þrepsins, none vantar,
     unknown ótalið eða óyfirfarið. Aðeins það sem er staðfest gefur daga: óstaðfest leið lengir aldrei þekkta endingu.
     Skráð, nýtanlegt magn er staðreyndin sem talið er með. Það sem er merkt ónothæft telst ekki, og það sem á ekki við er ekki með.
     Eldsneyti telst aðeins með tæki sem brennir því og er á staðnum (pairs). Sami forði í tveimur nauðsynjum er ein birgðatala.
     Vatn umfram geymt vatn telst aðeins þegar ból, hreinsun og mæld afköst í lítrum á dag eru öll staðfest á sama stað (src, cap). */
  function atPlace(r, P) { var pq = placeQty(r); return has(pq, P) ? num(pq[P]) : 0; }
  /* 2 staðfest á staðnum, 1 til þar en óprófað, 0 ekki þar eða ónothæft þar, -1 óyfirfarið, -2 til en óstaðsett, null á ekki við. */
  function presence(it, raw, ctx, P, today) {
    var st = statusOf(effRec(it, raw, ctx), today);
    if (st === 'na') return null;
    if (st === 'unknown') return -1;
    if (st === 'gap') return 0;
    var ps = placesOf(raw);
    if (!ps.length) return -2;
    if (ps.indexOf(P) < 0 || badAt(raw, P)) return 0;
    return st === 'ready' ? 2 : 1;
  }
  var PRES_ORDER = [2, 1, -2, -1, 0];
  function better(a, b) { return b === null || PRES_ORDER.indexOf(a) < PRES_ORDER.indexOf(b); }
  function dayWord(n) { return n + ' ' + plural(n, 'dag', 'daga'); }
  function methodName(id) { for (var i = 0; i < METHODS.length; i++) if (METHODS[i].id === id) return METHODS[i].n; return id; }

  function needsAt(defs, items, rawOf, ctx, P, today) {
    var H = num(ctx && ctx.days) || HORIZON_DAYS[0], persons = num(ctx && ctx.ad) + num(ctx && ctx.ch), byId = {}, out = [], uses = {}, i;
    for (i = 0; i < items.length; i++) byId[items[i].id] = items[i];

    /* Virk merking: það sem handmerking eða skráð magn segir núna. */
    function markAt(it) { return markOf(effRec(it, rawOf(it), ctx)); }
    function best(ids) {
      var rank = null, names = [];
      (ids || []).forEach(function (id) {
        var it = byId[id]; if (!it) return;
        var p = presence(it, rawOf(it), ctx, P, today); if (p === null) return;
        if (p === rank) names.push(it.n);
        else if (better(p, rank)) { rank = p; names = [it.n]; }
      });
      return { rank: rank, names: names };
    }
    function badNote(names) { return names.length ? ' Merkt ónothæft og ekki talið með: ' + names.join(', ') + '.' : ''; }
    /* Eldsneyti og tækin sem brenna því. Prófuð tæki ganga fyrir, annars þau sem eru til á staðnum en óprófuð. */
    function pairState(d) {
      var pr = d.pairs.map(function (p) { return { fuel: p[0], rank: best(p[1]).rank }; });
      var tested = pr.filter(function (p) { return p.rank === 2; });
      var usable = tested.length ? tested : pr.filter(function (p) { return p.rank === 1; }), fuels = [];
      usable.forEach(function (p) { if (fuels.indexOf(p.fuel) < 0) fuels.push(p.fuel); });
      return { pr: pr, fuels: fuels, untested: !tested.length };
    }
    /* Dagar sem rekstrarvara dugar á staðnum: {d} dagar, {u} ástæða óvissu, null á ekki við.
       Aðskilin not af sama forða (sh) leggjast saman, en aðeins þau sem tæki er til fyrir á staðnum. */
    function daysOf(id) {
      var it = byId[id]; if (!it) return null;
      var raw = rawOf(it), mk = markAt(it);
      if (mk === 'x') return null;
      var q = qtyOf(raw);
      if (q == null) return (mk === 'm' || mk === 'u') ? { d: 0, n: it.n } : { u: 'ótalið', n: it.n };
      if (badAt(raw, P)) return { d: 0, n: it.n, bad: atPlace(raw, P) > 0 };
      var need = dailyNeed(it, ctx, raw);
      if (!need) return { u: 'notkun ómæld', n: it.n };
      var sh = sepUses(raw), act = (uses[id] || []).length;
      if (sh > 1 && ownRate(raw) != null && act >= 1 && act < sh) need = need / sh * act;
      return { d: atPlace(raw, P) / need, n: it.n };
    }
    /* sum: eldsneyti sem leggst saman. Annars ræður sú vara sem fyrst þrýtur. */
    function combine(ids, sum) {
      var known = [], unk = [], bad = [], any = false;
      (ids || []).forEach(function (id) { var x = daysOf(id); if (!x) return; any = true; if (x.bad) bad.push(x.n); if (x.u) unk.push(x); else known.push(x); });
      if (!any) return null;
      var d = null, first = '';
      if (known.length) {
        if (sum) { d = 0; known.forEach(function (x) { d += x.d; }); }
        else known.forEach(function (x) { if (d === null || x.d < d) { d = x.d; first = x.n; } });
      }
      return { d: d, unk: unk, first: first, sum: !!sum, bad: bad };
    }

    function water(d, row) {
      var lit = 0, counted = false, gap = false, bad = [], need = WATER_L * persons, rank = null, names = [];
      (d.store || []).forEach(function (id) {
        var it = byId[id]; if (!it) return;
        var raw = rawOf(it), mk = markAt(it);
        if (mk === 'x') return;
        if (qtyOf(raw) != null) { counted = true; lit += usableAt(raw, P); if (badAt(raw, P) && atPlace(raw, P) > 0) bad.push(it.n); }
        else if (mk === 'm' || mk === 'u') gap = true;
      });
      var sd = counted ? lit / need : (gap ? 0 : null), bn = badNote(bad);
      var stored = sd == null ? 'Geymt vatn er ótalið.' : sd >= H ? 'Geymt vatn dugar út þrepið.' : sd > 0 ? 'Geymt vatn dugar í ' + dayWord(Math.floor(sd)) + '.' : 'Ekkert nýtanlegt geymt vatn er á staðnum.';
      row.w = { stock: counted ? lit : null, need: need, inflow: 0 };
      if (sd != null && sd >= H) { row.st = 'ok'; row.days = sd; row.t = stored + bn; return; }
      items.forEach(function (it) {
        if (!it.meth) return;
        var p = presence(it, rawOf(it), ctx, P, today), nm = methodName(it.meth); if (p === null) return;
        if (p === rank) { if (names.indexOf(nm) < 0) names.push(nm); }
        else if (better(p, rank)) { rank = p; names = [nm]; }
      });
      /* Innflæði: ból, hreinsun og mæld afköst þurfa öll að vera staðfest á þessum stað. Talan er lítrar á dag, ekki hak. */
      var src = best(d.src), capIt = d.cap && byId[d.cap[0]], capRaw = capIt ? rawOf(capIt) : null;
      var c = capIt ? usableAt(capRaw, P) : 0, cr = capIt ? presence(capIt, capRaw, ctx, P, today) : null;
      var mTxt = rank === 2 ? ' Prófuð hreinsun er á staðnum: ' + names.join(', ') + '.' : rank === 1 ? ' Hreinsibúnaður er á staðnum en óprófaður.'
        : rank === -2 ? ' Hreinsibúnaður er til en ekki skráður á stað.' : ' Engin hreinsiaðferð er skráð á staðnum.';
      var sTxt = src.rank === 2 ? '' : src.rank === 1 ? ' Vatnsból er skráð á staðnum en óstaðfest.' : src.rank === -2 ? ' Vatnsból er á skrá en ekki sett á stað.' : ' Ekkert vatnsból er staðfest á staðnum.';
      var cTxt = (c > 0 && cr === 2) ? '' : !(c > 0) ? ' Afköst óstaðfest á staðnum: engin mæling í lítrum á dag er skráð þar.'
        : statusOf(effRec(capIt, capRaw, ctx), today) === 'review' ? ' Afköst óstaðfest á staðnum: yfirferðardagur mælingarinnar er liðinn.'
        : ' Afköst óstaðfest á staðnum: ' + fmtQty(c) + ' L á dag eru skráðir en mælingin er ekki merkt „' + TYPES[capIt.k].done + '“.';
      function bal(inflow) { return inflow >= need ? Infinity : (sd == null ? null : lit / (need - inflow)); }
      if (rank === 2 && src.rank === 2 && c > 0 && cr === 2) {
        var dd = bal(c), flow = ' Staðfest innflæði á staðnum er ' + fmtQty(c) + ' L á dag á móti ' + fmtQty(need) + ' L dagsþörf (' + names.join(', ') + ').';
        var sup = (d.sup && best(d.sup).rank !== 2) ? ' Dagleg vatnsvinna með afleysingu er óæfð á staðnum.' : '';
        row.w.inflow = c;
        if (dd === Infinity) { row.days = Infinity; row.st = 'ok'; row.t = stored + flow + ' Innflæðið nær þörfinni út þrepið miðað við þessar forsendur.' + sup + bn; return; }
        if (dd == null) { row.t = stored + flow + ' Innflæðið nær ekki þörfinni og því ræðst endingin af geymda vatninu.' + sup + bn; return; }
        row.days = dd;
        if (dd >= H) { row.st = 'ok'; row.t = stored + flow + ' Saman duga þau út þrepið.' + sup + bn; return; }
        row.st = 'short';
        row.t = (lit > 0 ? 'Geymt vatn og staðfest innflæði duga í ' + dayWord(Math.floor(dd)) + ': skortur á ' + (Math.floor(dd) + 1) + '. degi.'
          : 'Ekkert nýtanlegt geymt vatn er á staðnum og innflæðið nær ekki dagsþörfinni.') + flow + sup + bn;
        return;
      }
      var would = (rank >= 1 && src.rank >= 1 && c > 0 && cr >= 1) ? bal(c) : null;
      if (would != null && would >= H) {
        row.st = 'untested'; row.days = would;
        row.t = stored + ' Vatnsleið er skráð á staðnum og gæti dugað út þrepið, ' + fmtQty(c) + ' L á dag, en hún er óstaðfest.' + (rank === 2 ? '' : mTxt) + sTxt + cTxt + bn;
        return;
      }
      var none = !(rank === 2 || rank === 1 || rank === -2) && !(src.rank === 2 || src.rank === 1 || src.rank === -2) && !(c > 0);
      row.t = stored + (none ? ' Engin vatnsleið er skráð á staðnum: ból, hreinsun og mæld afköst vantar.' : mTxt + sTxt + cTxt) + bn;
      if (sd == null) return;
      row.days = sd; row.st = sd > 0 ? 'short' : 'none';
    }

    function food(d, row) {
      var kc = 0, n = 0, lost = [], per = kcalDay(ctx), need = per * eaters(ctx);
      items.forEach(function (it) {
        var raw = rawOf(it), k = kcalOf(it, raw); if (!k) return;
        if (qtyOf(raw) == null || markAt(it) === 'x') return;
        n++;
        if (badAt(raw, P)) { if (atPlace(raw, P) > 0) lost.push(it.n); return; }
        kc += atPlace(raw, P) * k;
      });
      if (!n) { row.t = 'Enginn geymslumatur er talinn.'; return; }
      var dd = need ? kc / need : 0;
      row.days = dd; row.st = dd >= H ? 'ok' : dd > 0 ? 'short' : 'none'; row.kcal = kc;
      row.t = (dd >= H ? 'Talinn geymslumatur dugar út þrepið miðað við ' + fmtQty(per) + ' kcal á fullorðinn á dag.'
        : dd > 0 ? 'Talinn geymslumatur dugar í ' + dayWord(Math.floor(dd)) + ' miðað við ' + fmtQty(per) + ' kcal á fullorðinn á dag.'
        : 'Enginn nýtanlegur geymslumatur er talinn á staðnum.') + badNote(lost);
    }

    /* Skilar false ef nauðsynin á ekki við þennan hóp. */
    function generic(d, row) {
      var eq = d.eq ? best(d.eq) : null, untested = false, coverNote = '';
      if (d.per) {
        var have = 0, counted = false, gap = false, any = false, pbad = [];
        d.per.forEach(function (id) {
          var it = byId[id]; if (!it) return;
          var raw = rawOf(it), mk = markAt(it); if (mk === 'x') return;
          any = true;
          if (qtyOf(raw) != null) { counted = true; have += usableAt(raw, P); if (badAt(raw, P) && atPlace(raw, P) > 0) pbad.push(it.n); }
          else if (mk === 'm' || mk === 'u') gap = true;
        });
        var viaEq = !!eq && eq.rank !== null;
        if (!any && !viaEq) return false;
        if (counted) {
          if (have >= persons) { row.st = 'ok'; row.days = Infinity; row.t = fmtQty(have) + ' á staðnum fyrir ' + persons + ' í hópnum.' + badNote(pbad); }
          else { row.st = have > 0 ? 'short' : 'none'; row.days = 0; row.t = (have > 0 ? fmtQty(have) + ' á staðnum en ' + persons + ' í hópnum.' : 'Ekkert nýtanlegt á staðnum.') + badNote(pbad); }
          return true;
        }
        /* Ótalið: þá ræður búnaðurinn sem er skráður á staðnum, ef einhver er. */
        if (!viaEq || eq.rank < 1) { if (gap) { row.st = 'none'; row.days = 0; row.t = 'Vantar.'; } else row.t = eq && eq.rank === -2 ? 'Til, en ekki skráð á stað: ' + eq.names[0] + '.' : 'Ótalið.'; return true; }
      }
      if (d.cover) {
        var cv = best(d.cover);
        if (cv.rank === 2) { row.st = 'ok'; row.days = Infinity; row.t = 'Margnota lausn er prófuð á staðnum: ' + cv.names[0] + '.'; return true; }
        if (cv.rank === 1) coverNote = ' ' + cv.names[0] + ': til á staðnum en óprófað.';
      }
      if (eq && eq.rank !== null) {
        if (eq.rank === 0) { row.st = 'none'; row.days = 0; row.t = 'Enginn búnaður til þess er skráður á staðnum.'; return true; }
        if (eq.rank === -1) { row.t = 'Búnaðurinn er óyfirfarinn.'; return true; }
        if (eq.rank === -2) { row.t = 'Til, en ekki skráð á stað: ' + eq.names[0] + '.'; return true; }
        untested = eq.rank === 1;
      }
      var skip = !!d.skip && best(d.skip).rank >= 1, fuels = d.alt, left = '', share = '';
      if (d.pairs) {
        var ps = pairState(d), out2 = [];
        if (!ps.fuels.length) { row.t = 'Tæki og eldsneyti sem eiga saman eru ekki skráð á staðnum.'; return true; }
        untested = ps.untested;
        fuels = ps.fuels;
        ps.pr.forEach(function (p) {
          if (p.rank !== 1 || fuels.indexOf(p.fuel) >= 0 || !byId[p.fuel]) return;
          var x = daysOf(p.fuel), nm = byId[p.fuel].n;
          if (x && !x.u && x.d > 0 && out2.indexOf(nm) < 0) out2.push(nm);
        });
        if (out2.length) left = ' Ekki talið með, því tækið er óprófað: ' + out2.join(', ') + '.';
        /* Sami forði í annarri nauðsyn á staðnum: ein birgðatala, og dagarnir gilda um notin saman. */
        fuels.forEach(function (f) {
          var it = byId[f], others = (uses[f] || []).filter(function (x) { return x.id !== d.id; });
          if (!it || !others.length || qtyOf(rawOf(it)) == null) return;
          var sep = sepUses(rawOf(it)) > 1 && ownRate(rawOf(it)) != null;
          (row.sh = row.sh || []).push({ fuel: f, uses: others.map(function (x) { return x.id; }), sep: sep });
          share += ' ' + it.n + ' er sami forði og í: ' + others.map(function (x) { return x.n; }).join(', ') +
            (sep ? '. Notin eru aðskilin og eyðslan lögð saman.' : '. Ein birgðatala og ein notkun gilda um hvort tveggja saman.');
        });
      }
      var cons = fuels ? combine(fuels, true) : (d.all && !skip) ? combine(d.all, false) : null;
      if (!cons) {
        if (!eq || eq.rank === null) return false;
        row.days = Infinity; row.st = untested ? 'untested' : 'ok';
        row.t = (untested ? 'Til á staðnum en óprófað: ' : 'Prófað á staðnum: ') + eq.names[0] + '.';
        return true;
      }
      var unk = cons.unk.map(function (x) { return x.n + ' (' + x.u + ')'; }).join(', '), tail = left + share + badNote(cons.bad);
      var lead = eq && eq.rank >= 1 ? 'Búnaður er á staðnum. ' : '';
      if (cons.d !== null && cons.d >= H && (cons.sum || !cons.unk.length)) {
        row.days = cons.d; row.st = untested ? 'untested' : 'ok';
        row.t = 'Dugar út þrepið.' + (untested ? ' Búnaðurinn er óprófaður.' : '') + tail;
        return true;
      }
      /* Ótalið eldsneyti telst ekki með: það sem er talið ræður, og hitt er nefnt. */
      if (cons.d !== null && cons.d < H) {
        row.days = cons.d; row.st = cons.d > 0 ? 'short' : 'none';
        row.t = (cons.d > 0 ? 'Dugar í ' + dayWord(Math.floor(cons.d)) + '.' + (cons.first ? ' ' + cons.first + ' þrýtur fyrst.' : '')
          : (cons.first ? cons.first + ': ekkert nýtanlegt á staðnum.' : lead + 'Ekkert nýtanlegt eldsneyti er talið á staðnum.')) + (cons.sum && unk ? ' Ótalið: ' + unk + '.' : '') + tail + coverNote;
        return true;
      }
      row.t = lead + 'Óvíst hve lengi dugar: ' + unk + '.' + tail + coverNote;
      return true;
    }

    /* Hvaða nauðsynjar brenna hverju eldsneyti á þessum stað. Reiknað fyrst, því samnýting ræður eyðslunni. */
    (defs || []).forEach(function (d) {
      if (!d.pairs || !persons || (d.kids && !num(ctx && ctx.ch))) return;
      pairState(d).fuels.forEach(function (f) { (uses[f] = uses[f] || []).push(d); });
    });
    (defs || []).forEach(function (d) {
      if (d.kids && !num(ctx && ctx.ch)) return;
      var row = { id: d.id, n: d.n, st: 'unknown', days: null, t: '' };
      if (!persons) row.t = 'Skráðu fjölda í hópnum.';
      else if (d.mode === 'water') water(d, row);
      else if (d.mode === 'kcal') food(d, row);
      else if (!generic(d, row)) return;
      out.push(row);
    });
    return out;
  }
