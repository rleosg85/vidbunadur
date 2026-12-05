"""Útgáfa 0.9, viðmót: vistunarvilla sýnileg, talið/nýtanlegt/vantar, ónothæft á einum stað, tölur á stað (ból og afköst),
samnýtt eldsneyti, orkuviðmið heimilis, karfan, vatnsjöfnuður, fyrsta talning, Rof með aðgerðablað efst og nýjar myndir.
Keyrt einu sinni á app.js útgáfu 0.8."""
import io

P = 'src/app.js'
s = io.open(P, encoding='utf-8').read()
assert "local: 'Vistað í þessum vafra'" in s, 'þessi skrifta á við útgáfu 0.8'


def rep(old, new, n=1):
    global s
    assert s.count(old) == n, (s.count(old), old[:100])
    s = s.replace(old, new)


def between(start, end, new):
    global s
    assert s.count(start) == 1, (s.count(start), start[:80])
    a = s.index(start); b = s.index(end, a + len(start))
    s = s[:a] + new + s[b:]


# ---------- gögn og forsendur
rep("cf: h.cf, days: VB.HORIZON_DAYS[horizon() - 1] }; }", "cf: h.cf, kc: h.kc, days: VB.HORIZON_DAYS[horizon() - 1] }; }")
rep("src: 'Vatnsból', cap: 'Mæld afköst: annað atriðið staðfest á staðnum dugar',",
    "src: 'Vatnsból: fjöldi bóla sem eru staðfest á þessum stað', cap: 'Mæld afköst: nýtanlegir lítrar á dag á þessum stað', sup: 'Styður matið en gefur enga daga',")

# ---------- vistun: villa er aldrei gleypt
rep("  function saveLocal() { try { localStorage.setItem(LS, JSON.stringify({ v: 1, docs: S.docs })); } catch (e) { /* engin geymsla hér */ } }",
    r'''  /* Skilar false ef tækið tók ekki við skrifunum. Þá lifir breytingin aðeins í minni á meðan síðan er opin, og það er sagt berum orðum. */
  function saveLocal() {
    var ok = true;
    try { localStorage.setItem(LS, JSON.stringify({ v: 1, docs: S.docs })); } catch (e) { ok = false; }
    if (ok !== !S.localFail) { S.localFail = !ok; paintSync(); }
    return ok;
  }
  /* Óvistað: tækið hafnaði skrifunum og breytingin er heldur ekki staðfest í einkasvæðinu. */
  function unsaved() { return !!S.localFail && S.sync !== 'db'; }
  function paintSaveFail() {
    var el = byId('savefail'); if (!el) return;
    var bad = unsaved();
    if (bad && !el.firstChild) el.innerHTML = '<p><strong>Breyting óvistuð.</strong> Þetta tæki tók ekki við henni: geymslan er full eða lokuð. Það sem þú skráir lifir aðeins á meðan þessi síða er opin. Vistaðu afrit núna: það inniheldur síðustu breytingu.</p>' +
      '<div class="row"><button type="button" class="btn p" data-act="backupnow">' + icon('action-backup') + 'Vista afrit</button><button type="button" class="btn" data-act="saveretry">Reyna aftur</button></div>';
    el.hidden = !bad;
  }''')
rep("""  var SYNC_TEXT = { local: 'Vistað í þessum vafra', connecting: 'Tengist', db: 'Vistað', saving: 'Vista', slow: 'Ekkert samband', error: 'Vistun mistókst' };
  function paintSync() { var el = byId('sync'); if (el) { el.dataset.s = S.sync; el.textContent = SYNC_TEXT[S.sync]; } }""",
    """  var SYNC_TEXT = { local: 'Vistað á þessu tæki', connecting: 'Tengist', db: 'Vistað', saving: 'Vista', slow: 'Ekkert samband', error: 'Aðeins vistað á þessu tæki', unsaved: 'Breyting óvistuð' };
  function paintSync() { var el = byId('sync'), st = unsaved() ? 'unsaved' : S.sync; if (el) { el.dataset.s = st; el.textContent = SYNC_TEXT[st]; } paintSaveFail(); }""")
rep("""'<nav class="tabs tabs-top" aria-label="Aðalvalmynd">' + tabs + '</nav></header>' +""",
    """'<nav class="tabs tabs-top" aria-label="Aðalvalmynd">' + tabs + '</nav><div class="savefail" id="savefail" role="alert" hidden></div></header>' +""")
rep("""    byId('copybox').innerHTML = '<div class="card">""",
    """    if (!byId('copybox')) byId('main').insertAdjacentHTML('afterbegin', '<div id="copybox"></div>');
    byId('copybox').innerHTML = '<div class="card">""")

# ---------- staða og magn í orðum
rep("""    if (st !== 'partial') return VB.STATUS[st];
    var raw = rawRec(it);""",
    """    if (st === 'gap' && VB.markOf(recOf(it)) === 'u') return 'Ónothæft';
    if (st !== 'partial') return VB.STATUS[st];
    var raw = rawRec(it);""")
between("  function amounts(it) {", "  function prBadge(it)", r'''  function amounts(it) { var r = rawRec(it); return { r: r, T: VB.target(it, ctx(), r), q: VB.qtyOf(r), use: VB.usableQty(r), un: VB.unitOf(it, r) }; }
  /* Talið, nýtanlegt og það sem vantar upp á viðmið, í orðum. Skráð magn stendur þótt það sé merkt ónothæft, en telst þá ekki. */
  function qtyText(it) {
    var a = amounts(it), u = a.un ? ' ' + a.un : '', tr = transit(it.id), way = tr ? ', ' + VB.fmtQty(tr) + ' á leiðinni' : '';
    if (it.pp) return whereText(it);
    var use = (a.q != null && a.use < a.q) ? ', nýtanlegt ' + VB.fmtQty(a.use) : '';
    if (a.T != null) {
      if (a.q == null) return 'Viðmið ' + VB.fmtQty(a.T) + u;
      var miss = Math.round((a.T - a.use) * 100) / 100;
      if (miss <= 0) return 'Talið ' + VB.fmtQty(a.q) + u + ', viðmið ' + VB.fmtQty(a.T) + way;
      return 'Talið ' + VB.fmtQty(a.q) + ' af ' + VB.fmtQty(a.T) + u + use + ', vantar ' + VB.fmtQty(miss) + ' upp á viðmið' + way;
    }
    if (a.q != null) return 'Talið ' + VB.fmtQty(a.q) + u + use + way;
    return it.q ? 'Viðmið ' + VB.targetText(it) : '';
  }
  /* Þrjár tölur á opnu atriði: talið, nýtanlegt og það sem vantar upp á viðmið. */
  function qsumHtml(it) {
    var a = amounts(it), u = a.un ? ' ' + esc(a.un) : '';
    if (it.pp || a.q == null) return '';
    var h = '<dl class="qs"><div><dt>Talið</dt><dd>' + VB.fmtQty(a.q) + u + '</dd></div><div' + (a.use < a.q ? ' class="qs-bad"' : '') + '><dt>Nýtanlegt</dt><dd>' + VB.fmtQty(a.use) + u + '</dd></div>';
    if (a.T != null) h += '<div><dt>Vantar upp á viðmið</dt><dd>' + VB.fmtQty(Math.max(0, Math.round((a.T - a.use) * 100) / 100)) + u + '</dd></div>';
    return h + '</dl>';
  }
  /* Nauðsynjarnar sem brenna þessu eldsneyti samkvæmt listanum. Fleiri en ein: þá þarf að segja hvort vikunotkunin er sameiginleg. */
  function fuelUses(id) { return (SEED.needs || []).filter(function (d) { return (d.pairs || []).some(function (p) { return p[0] === id; }); }); }
''')

# ---------- opið atriði
rep("""var mine = own ? 'Þitt viðmið: ' + esc(dot(VB.fmtQty(VB.num(raw.tq)) + ' ' + un)) : wk ? 'Úr vikunotkun ykkar, ' + esc(VB.fmtQty(VB.num(raw.wk)) + ' ' + un) + ' á viku: '""",
    """var mine = own ? 'Þitt viðmið: ' + esc(dot(VB.fmtQty(VB.num(raw.tq)) + ' ' + un)) : wk ? 'Úr vikunotkun ykkar, ' + esc(VB.fmtQty(VB.num(raw.wk)) + ' ' + un) + ' á viku' + (VB.sepUses(raw) > 1 ? ' á hvor not um sig' : '') + ': '""")
rep("""    if (cnt) h += '<fieldset class="pq"><legend>Til, eftir stöðum' + (un ? ' (' + esc(un) + ')' : '') + '</legend>' + places().map(function (p) {
      var pid = esc(p.id);
      return '<div class="f"><label for="qp-' + id + '-' + pid + '">' + esc(p.n) + '</label><input type="number" inputmode="decimal" step="any" min="0" id="qp-' + id + '-' + pid + '" data-chg="qp" data-id="' + id + '" data-p="' + pid + '" value="' + (pq[p.id] == null ? '' : esc(pq[p.id])) + '"></div>';
    }).join('') + '</fieldset>';
    if (VB.qtyOf(raw) > 0 && places().length > 1) {""",
    """    if (cnt) h += '<div class="qsum" id="qs-' + id + '">' + qsumHtml(it) + '</div><fieldset class="pq"><legend>' + (it.pp ? 'Á hverjum stað fyrir sig' : 'Talið, eftir stöðum') + (un ? ' (' + esc(un) + ')' : '') + '</legend>' + places().map(function (p) {
      var pid = esc(p.id), bad = !!(raw.bp && raw.bp[p.id]);
      return '<div class="f"><label for="qp-' + id + '-' + pid + '">' + esc(p.n) + '</label><input type="number" inputmode="decimal" step="any" min="0" id="qp-' + id + '-' + pid + '" data-chg="qp" data-id="' + id + '" data-p="' + pid + '" value="' + (pq[p.id] == null ? '' : esc(pq[p.id])) + '">' +
        (it.pp ? '' : '<label class="badl"' + (VB.num(pq[p.id]) > 0 || bad ? '' : ' hidden') + '><input type="checkbox" data-chg="bad" data-id="' + id + '" data-p="' + pid + '"' + (bad ? ' checked' : '') + '>Ónothæft hér</label>') + '</div>';
    }).join('') + '</fieldset>' + (it.pp ? '<p class="hint">Skráðu tölu aðeins á þeim stað þar sem hún var staðfest. Tölurnar leggjast ekki saman milli staða, og merkingin „' + esc(VB.TYPES[it.k].done) + '“ gildir um alla staði sem hafa tölu.</p>' : '');
    if (VB.qtyOf(raw) > 0 && places().length > 1 && !it.pp) {""")
rep("""    if (cnt && !it.q) h += fld('un', 'Eining',""", """    if (cnt && !it.q && !it.un) h += fld('un', 'Eining',""")
rep("""    if (cnt) h += fld('tq', 'Mitt viðmið'""", """    if (cnt && !it.pp) h += fld('tq', 'Mitt viðmið'""")
rep("""data-chg="field" data-id="' + id + '" data-f="wk" value="' + (wk ? esc(raw.wk) : '') + '">');""",
    """data-chg="field" data-id="' + id + '" data-f="wk" value="' + (wk ? esc(raw.wk) : '') + '">');
    var fu = fuelUses(it.id);
    if (fu.length > 1) h += fld('sh', 'Vikunotkunin nær yfir', '<select id="sh-' + id + '" data-chg="field" data-id="' + id + '" data-f="sh">' +
      opt('', 'Öll not saman: sama keyrsla (' + fu.map(function (d) { return (NEED_SHORT[d.id] || d.n).toLowerCase(); }).join(' og ') + ')', VB.sepUses(raw) > 1 ? fu.length : '') +
      opt(fu.length, 'Hvor not um sig: aðskilin, eyðslan leggst saman', VB.sepUses(raw) > 1 ? fu.length : '') + '</select>');""")
rep("""    h += '<div class="row">' + x('x', 'Á ekki við') + x('u', 'Ónothæft') + x('r', 'Þarf yfirferð')""",
    """    h += '<div class="row">' + x('x', 'Á ekki við') + x('u', cnt && !it.pp ? 'Allt ónothæft' : 'Ónothæft') + x('r', 'Þarf yfirferð')""")
rep("  function countable(it) { return !!it.q || it.k === 'Birgðir' || it.k === 'Búnaður'; }",
    "  function countable(it) { return !!it.q || !!it.un || it.k === 'Birgðir' || it.k === 'Búnaður'; }")
rep("""    return '<div class="crow" id="it-' + id + '">' + tile(it, st) + '<label class="cn" for="c-' + id + '">""",
    """    return '<div class="crow' + (it.pp ? ' crow-pp' : '') + '" id="it-' + id + '">' + tile(it, st) + '<label class="cn" for="c-' + id + '">""")
rep("""'"><span class="cu">' + esc(a.un) + '</span></span></div>';
  }""",
    """'"><span class="cu">' + esc(a.un) + '</span></span>' +
      (it.pp ? '<button type="button" class="btn s cm" data-act="mark" data-id="' + id + '" data-v="v" aria-pressed="' + (VB.markOf(recOf(it)) === 'v') + '">' + esc(VB.TYPES[it.k].done) + '</button>' : '') + '</div>';
  }""")

# ---------- uppfærsla á atriði án þess að teikna síðuna upp á nýtt
rep("""    var pb = node.querySelector('.prb'); if (pb) pb.innerHTML = prBadge(it);
    paintCount();""",
    """    var pb = node.querySelector('.prb'); if (pb) pb.innerHTML = prBadge(it);
    var qs = byId('qs-' + id); if (qs) qs.innerHTML = qsumHtml(it);
    node.querySelectorAll('.badl').forEach(function (l) {
      var i = l.querySelector('input'), raw = rawRec(it) || {}, bad = !!(raw.bp && raw.bp[i.dataset.p]);
      l.hidden = !(VB.num(VB.placeQty(raw)[i.dataset.p]) > 0 || bad); i.checked = bad;
    });
    paintCount();""")

# ---------- Staðan
rep("""met = counted.filter(function (x) { return x.q >= x.T; });
    var fd = VB.foodDays(its, rawRec, eaters()), kids = VB.num(household().ch);""",
    """met = counted.filter(function (x) { return x.use >= x.T; });
    var kcd = VB.kcalDay(ctx()), fd = VB.foodDays(its, rawRec, eaters(), kcd), kids = VB.num(household().ch);""")
between("""    if (fd.counted) h += '<p>Skráður geymslumatur á öllum stöðum gefur um '""", """    h += '<p class="row"><a href="#til">Sjá allt sem er til</a>""",
        r'''    if (fd.counted) h += '<p><strong>Skráð orka og reiknaðir dagar.</strong> Nýtanlegur geymslumatur á öllum stöðum gefur um ' + VB.fmtNum(Math.round(fd.kcal / 1000) * 1000, 0) + ' kcal' +
      (fd.days != null ? ' og dugar hópnum í <strong class="big-i">' + VB.fmtNum(Math.floor(fd.days), 0) + ' ' + VB.plural(Math.floor(fd.days), 'dag', 'daga') + '</strong> miðað við ' + VB.fmtQty(kcd) + ' kcal á fullorðinn á dag' +
        (kcd === VB.KCAL_DAY ? ', reikniviðmið fyrir heilt þýði en ekki mælda þörf ykkar' : ', reikniviðmið heimilisins') +
        (kcd < VB.KCAL_WORK ? ', eða ' + VB.fmtNum(Math.floor(fd.days * kcd / VB.KCAL_WORK), 0) + ' við erfiðisvinnu í kulda (3.000 kcal).' : '.') +
        (kids ? ' Barn telst ' + VB.fmtQty(VB.childFactor(ctx())) + ' af fullorðnum.' : '') : '.') +
      (fd.lost ? ' Um ' + VB.fmtNum(Math.round(fd.lost / 100) * 100, 0) + ' kcal eru skráðar en merktar ónothæfar og teljast ekki með.' : '') + '</p>';
    if (persons()) h += '<p id="basket-line"><strong>Birgðamarkmið þrepsins.</strong> ' + esc(basketText(VB.basket(its, ctx(), hz, rawRec), kcd)) + ' <a href="#netid">Breyta reikniviðmiði</a></p>';
''')
rep("  function needDef(id) {", r'''  /* Karfan: það sem fæst ef öll viðmið þrepsins um mat eru fyllt, borið saman við reikniviðmiðið. Reiknað úr listanum hverju sinni. */
  function basketText(b, kcd) {
    if (!b.n || b.perDay == null) return 'Engin viðmið um mat með orkugildi eru á þessu þrepi.';
    var meals = b.meals ? VB.fmtNum(Math.round(b.meals / 100) * 100, 0) + ' kcal' : '';
    if (!b.staple) return 'Á þessu þrepi eru aðeins tilbúnar máltíðir á listanum: ' + meals + ' ef viðmiðið er fyllt, eða ' + VB.fmtNum(Math.round(b.perDay / 10) * 10, 0) + ' kcal á fullorðinn á dag í ' + b.days + ' daga.';
    return 'Ef öll viðmið um mat eru fyllt gefur geymsluvaran um ' + VB.fmtNum(Math.round(b.staple / 1000) * 1000, 0) + ' kcal, eða ' + VB.fmtNum(Math.round(b.staplePerDay / 10) * 10, 0) + ' kcal á fullorðinn á dag í ' + b.days + ' daga' +
      (meals ? ', og tilbúnar máltíðir ' + meals + ' til viðbótar fyrir fyrstu dagana' : '') + '. Það er ' + VB.fmtQty(Math.round(b.staplePerDay / kcd * 10) / 10) + ' sinnum reikniviðmiðið, ' + VB.fmtQty(kcd) +
      ' kcal: viðmið listans fylgja ársforða þeirra sem halda slíkan forða og bæta dósamat við.';
  }
  function basketTable() {
    var one = { ad: 1, ch: 0 };
    return '<div class="scroll"><table class="tbl ref-t bk-t"><caption>Karfa eins fullorðins ef öll viðmið þrepsins eru fyllt. Reiknuð úr listanum eins og hann er núna, með ykkar eigin viðmiðum.</caption><thead><tr><th scope="col">Þrep</th><th scope="col">Dagar</th><th scope="col">Geymsluvara, kcal</th><th scope="col">Á dag</th><th scope="col">Tilbúnar máltíðir, kcal</th><th scope="col">Alls, kcal</th></tr></thead><tbody>' +
      VB.TIERS.map(function (t) {
        var b = VB.basket(items(), one, t.id, rawRec);
        return '<tr><th scope="row">' + esc(t.n) + '</th><td>' + b.days + '</td><td>' + VB.fmtNum(b.staple, 0) + '</td><td>' + VB.fmtNum(Math.round(b.staplePerDay || 0), 0) + '</td><td>' + VB.fmtNum(b.meals, 0) + '</td><td>' + VB.fmtNum(b.kcal, 0) + '</td></tr>';
      }).join('') + '</tbody></table></div>';
  }
  function needDef(id) {''')
rep("""'<details class="ref"' + (S.ui.refOpen ? ' open' : '') + '><summary>' + esc(r.title) + '</summary>' + refTable(r) + '<p class="hint">'""",
    """'<details class="ref"' + (S.ui.refOpen ? ' open' : '') + '><summary>' + esc(r.title) + '</summary>' + refTable(r) + (+c === 2 ? basketTable() : '') + '<p class="hint">'""")

# ---------- greiningin: atriðin sem ráða, vatnsjöfnuður og forsendur við hvern stað
between("  function needPanel(d, pid) {", "  /* plain: línurnar opna flokkinn í talningu", r'''  function needPanel(d, pid) {
    var td = today(), h = '', x = needRows(pid).filter(function (r) { return r.id === d.id; })[0];
    if (d.mode === 'water') h += '<div class="wbx" id="wb-' + esc(pid) + '">' + waterBal(x) + '</div>';
    VB.needParts(d, items(), rawRec).forEach(function (p) {
      var quick = p.role === 'store' || p.role === 'food' || p.role === 'all' || p.role === 'per' || p.role === 'fuel';
      h += '<h4 class="np-h">' + esc(ROLE[p.role] || '') + '</h4>';
      p.ids.forEach(function (id) {
        var it = itemById(id); if (!it) return;
        var st = VB.statusOf(recOf(it), td);
        h += (it.pp || (quick && it.q)) ? countRow(it, st, pid) : itemHtml(it, st, 'h5');
      });
    });
    return h + '<p class="np-f"><button type="button" class="link" data-act="needgo" data-c="' + (d.c || 0) + '" data-p="' + esc(pid) + '">Telja allan flokkinn á þessum stað</button></p>';
  }
  /* Vatn: geymt, innflæði og dagsþörf hvert í sínu lagi, og daglegt uppgjör þegar innflæðið nær ekki þörfinni. */
  function waterBal(x) {
    var w = x && x.w; if (!w || (w.stock == null && !w.inflow)) return '';
    var h = '<dl class="qs"><div><dt>Geymt og nýtanlegt</dt><dd>' + (w.stock == null ? 'Ótalið' : VB.fmtQty(w.stock) + ' L') + '</dd></div><div><dt>Staðfest innflæði</dt><dd>' + VB.fmtQty(w.inflow) + ' L á dag</dd></div>' +
      '<div><dt>Dagsþörf, ' + VB.WATER_L + ' L á mann</dt><dd>' + VB.fmtQty(w.need) + ' L</dd></div></dl>';
    if (w.stock != null && w.inflow > 0 && w.inflow < w.need) {
      var led = VB.waterLedger(w.stock, w.inflow, w.need, 7);
      h += '<p class="hint wl">Daglegt uppgjör: ' + led.map(function (l) { return 'dagur ' + l.day + (l.short ? ', skortur' : ', ' + VB.fmtQty(l.left) + ' L eftir'); }).join('; ') + (led[led.length - 1].short ? '.' : ' og áfram.') + '</p>';
    }
    return h;
  }
''')
rep("""        b.querySelector('.need-t').textContent = x.t;
      });""",
    """        b.querySelector('.need-t').textContent = x.t;
        if (x.id === 'vatn') { var wb = byId('wb-' + p.id); if (wb) wb.innerHTML = waterBal(x); }
      });""")
rep("""    var H = ctx().days, many = stayPlaces().length > 1, rows = persons() ? needWorst() : [];
    if (!rows.length) return '';""",
    """    var H = ctx().days, many = stayPlaces().length > 1, rows = persons() ? needWorst() : [];
    if (!rows.length || rows.every(function (w) { return w.x.st === 'unknown'; })) return '';       /* ótalið er ekki núll: engar tómar súlur */""")
between("  function needsSection() {", "  function gauge(c, k) {", r'''  function needsSection() {
    var hz = horizon(), H = ctx().days, sp = stayPlaces(), n = persons();
    if (!n || !sp.length) return '';
    var who = 'Metið fyrir ' + (n > 1 ? 'alla ' + n : 'þann eina') + ' í hópnum í ' + H + ' daga.';
    return '<section aria-labelledby="h-n" id="need-sec"><div class="sec-h"><h2 id="h-n">Hve lengi dugar hver nauðsyn?</h2><p class="hint">Þrepið ' + esc(VB.TIERS[hz - 1].n) + '. Hver staður er metinn eins og allur hópurinn dvelji þar, og aðeins það sem er talið, nýtanlegt og skráð á staðinn telst með. Veldu línu til að sjá atriðin sem ráða og telja þau.</p></div>' +
      '<div class="need-ps">' + sp.map(function (p) { return '<div class="need-p"><h3>' + placeArt(p.id, 'h-art s') + esc(p.n) + '</h3><p class="need-ctx">' + esc(who) + '</p>' + needList(p.id) + '</div>'; }).join('') + '</div>' +
      '<p class="hint need-note">Heilsa, umönnun og hver getur leyst hvern af fá ekki dagatölu og þarf að meta sér. Sami forði í tveimur nauðsynjum, til dæmis viður í hitun og eldun, er ein birgðatala: dagarnir gilda þá um notin saman.</p></section>';
  }
''')

# ---------- forsíðan: fyrsta talning
rep("""      '<button type="button" class="door door-1" data-act="door" data-v="til"><span class="door-k">' + icon('nav-stock') + 'Það sem er</span><span class="door-n">' + hv.length + '</span><span class="door-t">' +
      (hv.length ? k.ready + ' ' + VB.plural(k.ready, 'tilbúið', 'tilbúin') + ', ' + k.have + ' til en ' + VB.plural(k.have, 'óprófað', 'óprófuð') + ' og ' + k.partial + ' í vinnslu' : 'Ekkert er merkt enn. Listinn byggist upp þegar þú merkir við.') + '</span><span class="door-a">Opna það sem er til</span></button>' +""",
    """      (hv.length ? '<button type="button" class="door door-1" data-act="door" data-v="til"><span class="door-k">' + icon('nav-stock') + 'Það sem er</span><span class="door-n">' + hv.length + '</span><span class="door-t">' +
        k.ready + ' ' + VB.plural(k.ready, 'tilbúið', 'tilbúin') + ', ' + k.have + ' til en ' + VB.plural(k.have, 'óprófað', 'óprófuð') + ' og ' + k.partial + ' í vinnslu</span><span class="door-a">Opna það sem er til</span></button>'
        : '<button type="button" class="door door-1" data-act="firstcount"><span class="door-k">' + icon('nav-stock') + 'Það sem er</span><span class="door-h">Telja það sem ég á</span><span class="door-t">Ekkert talið enn. Byrjaðu á vatninu á þeim stað þar sem þú ert: talan birtist undir Til um leið og hún er skráð.</span><span class="door-a">Hefja talningu</span></button>') +""")

# ---------- Til: ónothæft með skráðu magni
between("  function brokenHtml() {", "  function vTil() {", r'''  function brokenHtml() {
    var rows = items().filter(function (it) { var r = rawRec(it); return VB.markOf(r) === 'u' || !!(r && r.bp); });
    if (!rows.length) return '';
    return '<section class="stack" aria-labelledby="h-br"><div class="sec-h" style="margin:0"><h2 id="h-br">Ónothæft</h2><p class="hint">Til, en virkar ekki eða má ekki nota. Skráða magnið stendur hér, en það telst hvergi nýtanlegt: ekki í stöðu, greiningu, innkaupum né á prenti.</p></div>' +
      rows.map(function (it) {
        var r = rawRec(it), pq = VB.placeQty(r), un = VB.unitOf(it, r), parts = [];
        places().forEach(function (p) { if (VB.num(pq[p.id]) > 0 && VB.badAt(r, p.id)) parts.push(p.n + ' ' + VB.fmtQty(VB.num(pq[p.id])) + (un ? ' ' + un : '')); });
        return '<div class="trow">' + tile(it, 'gap') + '<div class="tn"><button type="button" class="tn-b" data-act="goto" data-id="' + esc(it.id) + '">' + esc(it.n) + '</button><p class="meta"><span class="state">Ónothæft' + (parts.length ? ': ' + esc(parts.join(', ')) : '') + '</span><span>' + esc(catName(it.c)) + '</span></p></div><span class="tw">' + esc(r.nt || '') + '</span></div>';
      }).join('') + '</section>';
  }
''')

# ---------- Rof: aðgerðablaðið efst og æfing undir eigin fyrirsögn
rep("""<h1>Þegar rafmagn fer</h1><p>Skráðu upphaf rofsins og fylgdu skrefunum. Tímasetningar geymast svo næsti aðili geti tekið við.</p></div>' +
        '<div class="row"><button type="button" class="btn p" data-act="evstart" data-v="0">' + icon('event-start') + 'Hefja atvik núna</button><button type="button" class="btn" data-act="evstart" data-v="1">' + icon('event-drill') + 'Hefja æfingu</button></div>' +""",
    """<h1>Þegar rafmagn fer</h1><p>Aðgerðablaðið er hér fyrir neðan og þarf enga skráningu. Ef þú skráir upphaf rofsins geymast tímasetningar svo næsti aðili geti tekið við.</p></div>' +
        '<div class="row"><button type="button" class="btn p" data-act="evstart" data-v="0">' + icon('event-start') + 'Rof núna: skrá upphaf</button><button type="button" class="btn" data-act="sheet">' + icon(visual.nav.rof) + 'Opna aðgerðablað án skráningar</button></div>' +""")
rep("""'<section aria-labelledby="h-s"><div class="sec-h"><h2 id="h-s">Skrefin</h2></div>' + stepsHtml(null) + '</section>';
    }
    return h + transportLinks() + worksHtml() + historyHtml() + scenHtml();""",
    """'<section aria-labelledby="h-s"><div class="sec-h"><h2 id="h-s" tabindex="-1">Aðgerðablaðið: skrefin</h2></div>' + stepsHtml(null) + '</section>';
    }
    var drill = ev ? '' : '<section aria-labelledby="h-dr"><div class="sec-h"><h2 id="h-dr">Æfing</h2><p class="hint">Æfing er skráð sér og merkt sem æfing í sögunni, svo hún ruglist ekki saman við raunverulegt rof.</p></div>' +
      '<div class="row"><button type="button" class="btn" data-act="evstart" data-v="1">' + icon('event-drill') + 'Hefja æfingu</button></div></section>';
    return h + transportLinks() + worksHtml() + historyHtml() + drill + scenHtml();""")
rep("""    if (ev) h += eventHtml(ev);
    else {""",
    """    if (ev && ev.dr) h += '<p class="drill-tag" role="note"><strong>Æfing.</strong> Þetta er ekki raunverulegt rof.</p>';
    if (ev) h += eventHtml(ev);
    else {""")
rep("""'<li id="sc-' + s.id + '"><h3>' + (visual.scen[s.id] ? icon(visual.scen[s.id]) : '') + esc(s.n) + '</h3>""",
    """'<li id="sc-' + s.id + '"><h3>' + (visual.picture(visual.scenPic && visual.scenPic[s.id], 'h-art s') || (visual.scen[s.id] ? icon(visual.scen[s.id]) : '')) + esc(s.n) + '</h3>""")
rep("""'">' + icon(visual.sub(c.id,sg.id)) + esc(sg.n) + ' <span class="hint">' + ready + ' af '""",
    """'">' + (visual.picture(visual.subPic && visual.subPic(c.id, sg.id), 'h-art s') || icon(visual.sub(c.id,sg.id))) + esc(sg.n) + ' <span class="hint">' + ready + ' af '""")
rep("""<p class="warn"><strong>Bein hætta eða rýmingarfyrirmæli?</strong> Komið fólki í skjól. Hringið í 112 ef samband næst. Farangur má bíða.</p>' +
      '<div class="g3">'""",
    """<p class="warn"><strong>Bein hætta eða rýmingarfyrirmæli?</strong> Komið fólki í skjól. Hringið í 112 ef samband næst. Farangur má bíða.</p>' +
      '<p class="kind"><span class="box"></span> Raunverulegt rof <span class="box"></span> Æfing</p><div class="g3">'""")
rep(""".bar{padding:8px 0 14px}.bar button{font:inherit;padding:8px 16px}@media print{.bar{display:none}}' +""",
    """.kind{display:flex;gap:6pt 10pt;align-items:center;font-weight:700;margin:6pt 0}.kind .box:nth-of-type(2){margin-left:14pt}' +
      '.bar{padding:8px 0 14px}.bar button{font:inherit;padding:8px 16px}@media print{.bar{display:none}}' +""")

# ---------- Hópur: reikniviðmið um orku
rep("""data-chg="hh" data-f="cf" placeholder="0,7" value="' + (hr.cf == null ? '' : esc(hr.cf)) + '"></div>' +""",
    """data-chg="hh" data-f="cf" placeholder="0,7" value="' + (hr.cf == null ? '' : esc(hr.cf)) + '"></div>' +
      '<div class="f" style="grid-column:span 2"><label for="hh-kc">Reikniviðmið um orku, kcal á fullorðinn á dag</label><input type="number" min="800" max="6000" step="50" inputmode="numeric" id="hh-kc" data-chg="hh" data-f="kc" placeholder="2100" value="' + (hr.kc == null ? '' : esc(hr.kc)) + '"></div>' +""")
rep("""Hlutfall barns er mat og á aðeins við mat: sjálfgefið er 0,7, ung börn þurfa minna og unglingar jafn mikið og fullorðnir.</p></section>';""",
    """Hlutfall barns er mat og á aðeins við mat: sjálfgefið er 0,7, ung börn þurfa minna og unglingar jafn mikið og fullorðnir. Reikniviðmiðið um orku er 2.100 kcal nema þið setjið ykkar eigið: það er upphafsviðmið fyrir heilt þýði í neyðaraðstoð, ekki þörf einstaklings. <span id="hh-kcd">' + (hr.kc != null && hr.kcd ? 'Ykkar viðmið var sett ' + esc(fmtDate(hr.kcd)) + '.' : '') + '</span></p></section>';""")
rep("""      if (f === 'cf') h.cf = el.value === '' ? null : Math.max(0.1, Math.min(1.5, VB.num(el.value)));""",
    """      if (f === 'cf') h.cf = el.value === '' ? null : Math.max(0.1, Math.min(1.5, VB.num(el.value)));
      else if (f === 'kc') { h.kc = el.value === '' ? null : Math.max(800, Math.min(6000, Math.round(VB.num(el.value)))); h.kcd = h.kc == null ? null : today(); if (h.kc != null) el.value = h.kc; var kd = byId('hh-kcd'); if (kd) kd.textContent = h.kc == null ? '' : 'Ykkar viðmið var sett ' + fmtDate(h.kcd) + '.'; }""")

# ---------- Meira: orðalag um hvar gögnin eru
rep("""'Einkasvæðið svaraði ekki í þessari heimsókn. Gögnin eru vistuð í þessum vafra og fara ekki á önnur tæki fyrr en það næst.' : 'Gögnin eru aðeins vistuð í þessum vafra á þessu tæki. Sæktu afrit reglulega.')""",
    """'Einkasvæðið svaraði ekki í þessari heimsókn. Gögnin eru vistuð á þessu tæki og fara ekki á önnur tæki fyrr en það næst.' : 'Gögnin eru aðeins vistuð á þessu tæki, í þessum vafra. Sæktu afrit reglulega.')""")
rep("""'Vistun í einkasvæðið mistókst (' + esc(S.syncCode) + '). Breytingarnar eru geymdar í þessum vafra á meðan.'""",
    """'Vistun í einkasvæðið mistókst (' + esc(S.syncCode) + '). Breytingarnar eru geymdar á þessu tæki á meðan.'""")
rep("""'Næ ekki sambandi við einkasvæðið. Breytingarnar eru geymdar í þessum vafra og fara inn þegar samband næst.'""",
    """'Næ ekki sambandi við einkasvæðið. Breytingarnar eru geymdar á þessu tæki og fara inn þegar samband næst.'""")
rep("""Aðrir sem fá aðgang að síðunni sjá ekki þín gögn. Afrit er geymt í þessum vafra.';""",
    """Aðrir sem fá aðgang að síðunni sjá ekki þín gögn. Afrit er geymt á þessu tæki.';
    if (S.localFail) where = 'Þetta tæki tekur ekki við gögnum núna: geymslan er full eða lokuð. ' + (S.sync === 'db' ? 'Breytingarnar eru vistaðar í einkasvæði þínu, en ekkert afrit er á tækinu.' : 'Það sem þú skráir lifir aðeins á meðan síðan er opin. Sæktu afrit núna.');""")

# ---------- útflutningur: nýtanlegt magn fylgir með
rep("""'Viðmið hópsins', 'Eining', 'Til alls'].concat(pl.map(function (p) { return p.n; }), ['Vantar', 'Staða', 'Auðkenni', 'Á leiðinni', 'Forgangur']);""",
    """'Viðmið hópsins', 'Eining', 'Til alls'].concat(pl.map(function (p) { return p.n; }), ['Vantar', 'Staða', 'Auðkenni', 'Á leiðinni', 'Forgangur', 'Nýtanlegt']);""")
rep("""[numCsv(x.miss), stName(x.it, x.st), x.it.id, numCsv(transit(x.it.id) || null), VB.prOf(raw) || '']);""",
    """[numCsv(x.miss), stName(x.it, x.st), x.it.id, numCsv(transit(x.it.id) || null), VB.prOf(raw) || '', numCsv(x.use)]);""")
rep("""[['Flokkur', 'Undirflokkur', 'Atriði', 'Vantar', 'Eining', 'Til', 'Viðmið hópsins', 'Þrep']]""",
    """[['Flokkur', 'Undirflokkur', 'Atriði', 'Vantar', 'Eining', 'Til', 'Viðmið hópsins', 'Þrep', 'Nýtanlegt']]""")
rep("""numCsv(x.miss), x.un, numCsv(x.q), numCsv(x.T), VB.TIERS[x.it.t - 1].n];""",
    """numCsv(x.miss), x.un, numCsv(x.q), numCsv(x.T), VB.TIERS[x.it.t - 1].n, numCsv(x.use)];""")

# ---------- aðgerðir
rep("""    mark: function (el) {
      var it = itemById(el.dataset.id); if (!it) return;
      put(docOf(it), it.id, VB.applyMark(rawRec(it), el.dataset.v, today(), Date.now(), VB.markOf(recOf(it))));
      patchItem(it.id);
    },""",
    """    mark: function (el) {
      var it = itemById(el.dataset.id); if (!it) return;
      var v = el.dataset.v, rec = VB.applyMark(rawRec(it), v, today(), Date.now(), VB.markOf(recOf(it)));
      if ((v === 'u' || v === 'n') && rec.bp && VB.markOf(rec) !== 'u') rec.bp = null;      /* staðamerkin fara þegar atriðið er hreinsað eða tekið aftur í notkun */
      put(docOf(it), it.id, rec);
      patchItem(it.id);
    },
    /* Fyrsta talning: vatnið fyrst, í talningarham. */
    firstcount: function () { S.f = { cat: 1, type: '', st: '', pr: '', q: '' }; S.ui.count = true; go('listinn'); },
    sheet: function () { var n = byId('h-s'); if (n) { n.scrollIntoView({ block: 'start' }); n.focus({ preventScroll: true }); } },
    /* Afrit beint úr minni, líka þegar tækið hafnar vistun. Það inniheldur síðustu breytingu. */
    backupnow: function () {
      var name = 'vidbunadur-afrit-' + stamp() + '.json', data = JSON.stringify(VB.makeBundle(S.docs));
      saveFile(name, data).then(function (ok) {
        if (ok) toast('Afrit vistað. Það inniheldur síðustu breytingu.');
        else copyBox(data, 'Niðurhal er ekki í boði hér. Afritaðu textann og vistaðu hann sem ' + name);
      }).catch(saveFailed);
    },
    saveretry: function () { toast(saveLocal() ? 'Vistun tókst á þessu tæki.' : 'Tækið tekur enn ekki við. Vistaðu afrit.'); },""")
rep("""      else if (f === 'wk') { r.wk = v === '' || !(VB.num(v) > 0) ? null : VB.num(v); r.ov = 0; }""",
    """      else if (f === 'wk') { r.wk = v === '' || !(VB.num(v) > 0) ? null : VB.num(v); r.ov = 0; }
      else if (f === 'sh') { r.sh = VB.num(v) >= 2 ? Math.round(VB.num(v)) : null; r.ov = 0; }""")
rep("""      if (f === 'tq' || f === 'wk') { var dl = byId('d-' + it.id)""", """      if (f === 'tq' || f === 'wk' || f === 'sh') { var dl = byId('d-' + it.id)""")
rep("""      put(docOf(it), it.id, VB.setPlaceQty(rawRec(it), el.dataset.p, el.value, it.q ? it.q[2] : ''));
      patchItem(it.id);
    },""",
    """      put(docOf(it), it.id, VB.setPlaceQty(rawRec(it), el.dataset.p, el.value, it.q ? it.q[2] : (it.un || '')));
      patchItem(it.id);
    },
    /* Ónothæft á einum stað: skráða magnið stendur þar áfram en telst ekki nýtanlegt. Aðrir staðir haldast óbreyttir. */
    bad: function (el) {
      var it = itemById(el.dataset.id); if (!it) return;
      put(docOf(it), it.id, VB.setBad(rawRec(it), el.dataset.p, el.checked));
      patchItem(it.id);
    },""")

io.open(P, 'w', encoding='utf-8').write(s)
print('app.js', len(s.encode('utf-8')), 'bæti')
