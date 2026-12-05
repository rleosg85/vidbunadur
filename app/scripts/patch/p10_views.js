  /* ---------- Gátlistar: stutta leiðin. Sömu færslur og annars staðar í kerfinu, einn smellur á línu. ---------- */
  var QK = SEED.quick || { first: [], stock: [], gear: {}, bag: [], car: [], review: [] };
  var TIER_LONG = ['Fyrstu þrír dagarnir', 'Tvær vikur', 'Þrír mánuðir', 'Ár og lengur'];
  /* Einfalt viðmót er sjálfgefið: gátlistar, rof og bókin. Allt kerfið er einum smelli frá. */
  function simple() { var v = prefs().sm; return v == null || VB.num(v) !== 0; }
  function qKind() { var v = S.ui.gl; return v === 'taska' || v === 'bill' || v === 'yfir' ? v : 'threp'; }
  /* Ómerkt atriði sem hakað er við fer á fyrsta dvalarstaðinn, svo það teljist einhvers staðar.
     Veiðitæki, vopn og öryggisráðstafanir fá ekki stað sjálfkrafa: hann er aðeins skráður ef notandinn velur það sjálfur. */
  function qPlace(it) { if (it && (it.c === 14 || it.c === 15)) return ''; var s = stayPlaces(); return s.length ? s[0].id : ''; }
  function dayWord(n) { return n + ' ' + VB.plural(n, 'dag', 'daga'); }
  function daysNom(n) { return n + ' ' + VB.plural(n, 'dagur', 'dagar'); }
  function qTier(t, c) { return VB.quickLines(QK, itemById, t, c); }
  function qGear(t, c) { return VB.quickList((QK.gear || {})[t] || [], itemById, c); }
  function qStock(t, c) { return VB.quickStock(QK, itemById, t, c); }
  function qFirstIds() { return (QK.first || []).map(function (x) { return x.id; }); }
  /* Magn línu: reiknað fyrir hópinn, annars viðmiðið í orðum. */
  function qAmount(it, c, r) {
    var T = VB.target(it, c, r);
    return T != null ? VB.quickQty(T, VB.unitOf(it, r)) : (it.q ? VB.targetText(it) : '');
  }
  function qLine(it, c) {
    var r = rawRec(it), s = VB.quickState(it, r, c, today());
    if (s.st === 'na') return '';
    var id = esc(it.id), v = visual.item(it), open = S.ui.qi === it.id, amt = qAmount(it, c, r), span = VB.quickDaily(it) && VB.target(it, c, r) != null ? VB.spanDays(it, c) : 0;
    var note = s.via === 'qty' ? qtyText(it) : (s.days ? 'Hakað við fyrir ' + dayWord(s.days) + '.' : '');
    return '<li class="ql" id="ql-' + id + '" data-st="' + s.st + '">' +
      '<label class="ql-l' + (amt ? ' ql-a' : '') + '"><input type="checkbox" data-chg="qk" data-id="' + id + '"' + (s.st === 'on' ? ' checked' : '') + (s.st === 'part' ? ' aria-checked="mixed"' : '') + '>' +
      '<span class="ql-art">' + (visual.picture(v[1], 'ql-p') || icon(v[0])) + '</span>' +
      '<span class="ql-t"><span class="ql-n">' + esc(it.n) + '</span>' + (note ? '<span class="ql-s">' + esc(note) + '</span>' : '') + '</span>' +
      (amt ? '<span class="ql-q">' + esc(amt) + (span && span !== c.days ? '<span class="ql-d">' + daysNom(span) + '</span>' : '') + '</span>' : '') + '</label>' +
      '<button type="button" class="ql-i" data-act="qinfo" data-id="' + id + '" aria-expanded="' + open + '" aria-label="Nánar: ' + esc(it.n) + '">' + icon('action-info') + '</button>' +
      (open ? '<div class="ql-m">' + specHtml(it) + (it.v ? '<p class="hint">' + esc(it.v) + '</p>' : '') +
        '<p class="row"><button type="button" class="btn s" data-act="goto" data-id="' + id + '">Opna í listanum: telja, setja á stað eða breyta</button></p></div>' : '') + '</li>';
  }
  function qUl(list, c) { return '<ul class="qls">' + list.map(function (it) { return qLine(it, c); }).join('') + '</ul>'; }
  function qBar(k) {
    if (!k.n) return '';
    return '<div class="qbar" role="img" aria-label="' + k.on + ' af ' + k.n + ' komið">' + (k.on ? '<span class="qb-on" style="flex-grow:' + k.on + '"></span>' : '') +
      (k.part ? '<span class="qb-part" style="flex-grow:' + k.part + '"></span>' : '') + (k.off ? '<span class="qb-off" style="flex-grow:' + k.off + '"></span>' : '') + '</div>';
  }
  function qSum(k) { return k.on + ' af ' + k.n + ' komið' + (k.part ? ', ' + k.part + ' að hluta' : '') + '.'; }
  /* Yfirferð tvisvar á ári: einn dagur fyrir allt, í stað yfirferðardags á hverju atriði. */
  function rvRaw() { return live(D('meta').rv) || {}; }
  function rvAfter(d) { var p = String(d).split('-'), y = +p[0], m = +p[1] + 6; if (m > 12) { m -= 12; y++; } return { y: y, m: m, d: p[2] }; }
  function rvDue() { var d = rvRaw().d; if (!d) return false; var a = rvAfter(d); return today() >= a.y + '-' + VB.pad2(a.m) + '-' + a.d; }
  function rvTicks() { var t = {}; String(rvRaw().t || '').split(' ').forEach(function (id) { if (id) t[id] = 1; }); return t; }
  function rvCount() { var t = rvTicks(), n = 0; QK.review.forEach(function (x) { if (t[x.id]) n++; }); return n; }
  function qReview() {
    var rv = rvRaw(), t = rvTicks(), n = rvCount(), all = QK.review.length, a = rv.d ? rvAfter(rv.d) : null;
    return '<section class="stack" aria-labelledby="h-qy"><div class="sec-h" style="margin:0"><h2 id="h-qy">Yfirferð tvisvar á ári</h2><p class="hint">Vor og haust. Ein yfirferð heldur öllu við, og engin önnur skráning þarf.</p></div>' +
      '<p class="prose" id="rv-when">' + (rv.d ? 'Síðast farið yfir ' + esc(fmtDate(rv.d)) + '. Næst í ' + VB.MONTHS[a.m - 1] + ' ' + a.y + '.' + (rvDue() ? ' Það er kominn tími.' : '') : 'Engin yfirferð skráð enn.') + '</p>' +
      '<ul class="qls">' + QK.review.map(function (x) {
        return '<li class="ql" data-st="' + (t[x.id] ? 'on' : 'off') + '"><label class="ql-l"><input type="checkbox" data-chg="qrv" data-id="' + esc(x.id) + '"' + (t[x.id] ? ' checked' : '') + '>' +
          '<span class="ql-art">' + catArt(x.c, 'ql-p') + '</span><span class="ql-t"><span class="ql-n">' + esc(x.n) + '</span><span class="ql-s">' + esc(x.d) + '</span></span></label></li>';
      }).join('') + '</ul>' +
      '<div class="row"><button type="button" class="btn p" data-act="rvdone"' + (n === all ? '' : ' disabled') + '>Ljúka yfirferð</button>' + (n ? '<button type="button" class="btn" data-act="rvclear">Hreinsa hökin</button>' : '') + '</div>' +
      (n < all ? '<p class="hint">Hnappurinn virkjast þegar hakað er við allar línurnar. Þá er dagurinn skráður og hökin hreinsuð fyrir næstu umferð.</p>' : '') + '</section>';
  }
  function vGat() {
    var hz = horizon(), c = ctx(), td = today(), kind = qKind(), p = persons(), sm = simple(), h = '';
    var L = qTier(hz, c), bag = VB.quickList(QK.bag, itemById, c), car = VB.quickList(QK.car, itemById, c);
    var kT = VB.quickCount(L.all, rawRec, c, td), kB = VB.quickCount(bag, rawRec, c, td), kC = VB.quickCount(car, rawRec, c, td);
    function chip(v, label, n) { return '<button type="button" class="qchip" data-act="qlist" data-v="' + v + '" aria-pressed="' + (kind === v) + '"><span>' + label + '</span><span class="qchip-n">' + n + '</span></button>'; }
    h += '<section class="lead q-lead"><h1>Stutta leiðin</h1><p>Hakaðu við það sem er komið. Ekkert að telja og ekkert að skrifa.' +
      (p ? ' Magnið er fyrir ' + p + ' ' + VB.plural(p, 'mann', 'manns') + '. <a href="#netid">Breyta fjölda</a>' : '') + '</p>' +
      (p ? '' : '<div class="card q-hh"><p><strong>Hve mörg eruð þið?</strong> Magnið á listunum reiknast af því.</p><div class="fields">' +
        '<div class="f"><label for="q-ad">Fullorðnir</label><input type="number" inputmode="numeric" min="0" id="q-ad" data-chg="qhh" data-f="ad" value="' + (hhRaw().ad == null ? '' : esc(hhRaw().ad)) + '"></div>' +
        '<div class="f"><label for="q-ch">Börn</label><input type="number" inputmode="numeric" min="0" id="q-ch" data-chg="qhh" data-f="ch" value="' + (hhRaw().ch == null ? '' : esc(hhRaw().ch)) + '"></div></div></div>') + '</section>';
    h += '<nav class="qchips" aria-label="Gátlistar">' + chip('threp', TIER_SHORT[hz - 1], kT.on + '/' + kT.n) + chip('taska', 'Taskan', kB.on + '/' + kB.n) + chip('bill', 'Bíllinn', kC.on + '/' + kC.n) +
      chip('yfir', 'Yfirferð', rvDue() ? 'kominn tími' : rvCount() + '/' + QK.review.length) + '</nav>';
    if (kind === 'threp') {
      h += '<section aria-labelledby="h-qt" class="stack"><div class="sec-h" style="margin:0"><h2 id="h-qt">' + esc(TIER_LONG[hz - 1]) + '</h2><p class="hint" id="q-sum">' + qSum(kT) + ' Þrepið er valið efst á síðunni.</p></div>' + qBar(kT);
      if (hz > 1) {
        h += '<div class="q-prevs"><p class="hint">Búnaður fyrri þrepa gildir áfram:</p>';
        for (var t = 1; t < hz; t++) {
          var g = qGear(t, c), k = VB.quickCount(g, rawRec, c, td);
          h += '<details class="q-prev" data-t="' + t + '"' + ((S.ui.qp || {})[t] ? ' open' : '') + '><summary><span>' + esc(TIER_LONG[t - 1]) + '</span><span class="q-prev-n">' + k.on + ' af ' + k.n + ' komið</span></summary>' + qUl(g, c) + '</details>';
        }
        h += '</div>';
      }
      if (L.first.length) h += '<div><h3 class="q-h">' + (VB.quickCount(L.first, rawRec, c, td).n === 10 ? 'Tíu atriði fyrst' : 'Byrjaðu hér') + '</h3><p class="hint">Það sem skiptir mestu. Byrjaðu hér ef tíminn er naumur.</p></div>' + qUl(L.first, c);
      if (L.stock.length) h += '<h3 class="q-h">Birgðir í ' + dayWord(c.days) + '</h3>' + qUl(L.stock, c);
      if (L.gear.length) h += '<h3 class="q-h">Búnaður og ráðstafanir</h3>' + qUl(L.gear, c);
      h += '</section>';
    } else if (kind === 'taska') {
      h += '<section aria-labelledby="h-qt" class="stack"><div class="sec-h" style="margin:0"><h2 id="h-qt">Burðartaskan</h2><p class="hint" id="q-sum">' + qSum(kB) + ' Ein taska á hvern fullorðinn, tilbúin við útganginn.</p></div>' + qBar(kB) + qUl(bag, c) + '</section>';
    } else if (kind === 'bill') {
      h += '<section aria-labelledby="h-qt" class="stack"><div class="sec-h" style="margin:0"><h2 id="h-qt">Bíllinn</h2><p class="hint" id="q-sum">' + qSum(kC) + '</p></div>' + qBar(kC) + qUl(car, c) + '</section>';
    } else h += qReview();
    h += '<section class="q-foot stack"><div class="row"><button type="button" class="btn p" data-act="book" data-v="' + (kind === 'threp' ? 't' + hz : kind) + '">' + icon('action-print') + 'Sækja þennan lista til prentunar</button>' +
      '<a class="btn" href="#bok">' + icon('obj-book-open') + 'Bókin öll</a></div><p class="hint">' +
      (sm ? 'Þetta er einfalda viðmótið. Í öllu kerfinu má telja magn á hverjum stað, sjá hve lengi hver nauðsyn dugar og breyta listunum. Hökin hér fylgja með. <button type="button" class="link" data-act="vmode" data-v="0">Opna allt kerfið</button>'
        : 'Hökin eru sömu færslur og í Listanum: það sem er hakað við hér stendur þar sem „Til“. <button type="button" class="link" data-act="vmode" data-v="1">Skipta í einfalt viðmót</button>') + '</p></section>';
    return h;
  }

  /* ---------- Bókin: gátlistarnir og það helsta sem þarf að kunna, á A4. Ein skrá sem opnast í vafra og prentast þaðan. ---------- */
  var BOOK_PARTS = [['tiu', 'Tíu atriði fyrst'], ['t1', 'Fyrstu þrír dagarnir'], ['t2', 'Tvær vikur'], ['t3', 'Þrír mánuðir'], ['t4', 'Ár og lengur'], ['birgdir', 'Birgðirnar'],
    ['taska', 'Burðartaskan og bíllinn'], ['yfir', 'Yfirferð tvisvar á ári'], ['rof', 'Þegar rafmagn fer'], ['folk', 'Fólkið okkar og fundarstaðir']];
  var BOOK_REFS = ['1', '2', '11', '14', '15'];
  var TIER_PIC = ['water', 'camp-stove', 'firewood', 'seeds'];
  var TIER_SHORT = ['3 dagar', '2 vikur', '3 mánuðir', '1 ár'];
  var TIER_LEDE = ['Rafmagn, vatn og verslun geta fallið út í nokkra daga. Þetta er grunnurinn sem allt annað byggir á.',
    'Rof sem dregst á langinn. Nú þarf að elda, halda hita og hreinsa vatn án veitna.',
    'Þrír mánuðir kalla á vatnsból, eldivið, forða og verkaskiptingu. Listarnir á undan gilda áfram.',
    'Ár og lengur: ræktun, varðveisla, veiðar og samvinna við aðra. Það sem endurnýjar sig sjálft.'];
  /* Fyrir hverja er prentað. Hökin fylgja aðeins þegar prentað er fyrir eigin hóp. */
  function bookOpt() {
    var h = household(), u = S.ui.bk || {}, ad = u.ad != null ? u.ad : VB.num(h.ad), ch = u.ch != null ? u.ch : VB.num(h.ch);
    var own = ad === VB.num(h.ad) && ch === VB.num(h.ch);
    return { ad: ad, ch: ch, own: own, marks: own && S.ui.bkm !== false };
  }
  function picCss(keys) {
    var st = byId('vb-pics'), css = st ? st.textContent : '', out = '';
    keys.forEach(function (k) { var m = new RegExp('\\.vb-p-' + k + '\\{[^}]*\\}').exec(css); if (m) out += m[0]; });
    return out;
  }
  function bookFor() {
    var o = bookOpt(), n = o.ad + o.ch;
    return n ? 'Prentað fyrir ' + n + ' ' + VB.plural(n, 'mann', 'manns') + ': ' + o.ad + ' ' + VB.plural(o.ad, 'fullorðinn', 'fullorðna') + ' og ' + o.ch + ' ' + VB.plural(o.ch, 'barn', 'börn') +
      (o.marks ? ', með hökum við það sem er komið.' : ', án haka.') : 'Fjöldinn er óskráður: viðmiðin standa þá á mann í bókinni.';
  }
  function vBok() {
    var o = bookOpt(), us = groupUnits(), hh = household(), h = '';
    h += '<section class="lead"><h1>Bókin</h1><p>Gátlistarnir og það helsta sem þarf að kunna, til prentunar á A4. Bókin er sótt sem ein skrá: opnaðu hana og prentaðu, eða vistaðu hana sem PDF úr prentglugganum.</p></section>';
    h += '<section class="stack" aria-labelledby="h-bs"><div class="sec-h" style="margin:0"><h2 id="h-bs">Sækja</h2></div>' +
      '<div class="row"><button type="button" class="btn p" data-act="book" data-v="">' + icon('obj-book-open') + 'Sækja bókina alla</button></div>' +
      '<p class="prose" id="bk-for">' + esc(bookFor()) + '</p>' +
      '<p class="hint">Í bókinni eru sextán blöð: forsíða með leiðbeiningum, tíu atriði fyrst, aðgerðablað þegar rafmagn fer, blað um fólkið og fundarstaðina, gátlistar fyrir þrepin fjögur, birgðirnar fyrir öll tímabilin á einu blaði, burðartaskan og bíllinn, yfirferð tvisvar á ári, og töflur um vatn, mat, gas og bruna innandyra, veiðar og lög.</p>' +
      '<h3 class="q-h">Stök blöð</h3><div class="row">' + BOOK_PARTS.map(function (x) { return '<button type="button" class="btn s" data-act="book" data-v="' + x[0] + '">' + esc(x[1]) + '</button>'; }).join('') + '</div></section>';
    h += '<section class="stack" aria-labelledby="h-bm"><div class="sec-h" style="margin:0"><h2 id="h-bm">Fyrir hverja er prentað?</h2><p class="hint">Magnið á listunum reiknast af fjöldanum. Prentaðu eina bók fyrir allan hópinn, eða eina fyrir hvert heimili.</p></div>' +
      '<div class="fields"><div class="f"><label for="bk-ad">Fullorðnir</label><input type="number" inputmode="numeric" min="0" id="bk-ad" data-chg="bk" data-f="ad" value="' + o.ad + '"></div>' +
      '<div class="f"><label for="bk-ch">Börn</label><input type="number" inputmode="numeric" min="0" id="bk-ch" data-chg="bk" data-f="ch" value="' + o.ch + '"></div></div>' +
      (us.length > 1 ? '<div class="row" role="group" aria-label="Flýtival">' + '<button type="button" class="btn s" data-act="bkset" data-ad="' + VB.num(hh.ad) + '" data-ch="' + VB.num(hh.ch) + '">Allur hópurinn</button>' +
        us.map(function (u, i) { return '<button type="button" class="btn s" data-act="bkset" data-ad="' + VB.num(u.ad) + '" data-ch="' + VB.num(u.ch) + '">' + esc(u.n || 'Eining ' + (i + 1)) + '</button>'; }).join('') + '</div>' : '') +
      '<div class="checks"><label><input type="checkbox" id="bk-m" data-chg="bkm"' + (o.marks ? ' checked' : '') + (o.own ? '' : ' disabled') + '>Haka við það sem er þegar komið</label></div>' +
      '<p class="hint">Hökin fylgja aðeins þegar prentað er fyrir hópinn þinn eins og hann er skráður.' +
      (us.length > 1 ? ' Viðmið sem eru sett á heimili, til dæmis salernispokar og gas til eldunar, eru talin einu sinni fyrir allan hópinn. Ef hver eining býr og eldar sér er betra að prenta eina bók fyrir hverja.' : '') + '</p>' +
      (o.ad + o.ch ? '' : '<p class="note">Fjöldinn er óskráður. Þá stendur viðmiðið á mann í bókinni, og magnið er reiknað og skrifað inn með penna.</p>') + '</section>';
    h += '<section class="stack"><p class="hint">Bókin er prentuð úr listunum eins og þeir eru hjá þér núna, með þínum breytingum á heitum og viðmiðum. ' + (simple() ? '<a href="#gat">Aftur í gátlistana</a>' : '<a href="#gat">Opna gátlistana</a>') + '</p></section>';
    return h;
  }
  function buildBook(only) {
    var o = bookOpt(), td = today(), hh = household(), n = o.ad + o.ch, used = {};
    var folkN = n ? n + ' ' + VB.plural(n, 'mann', 'manns') : '';
    function C(t) { return { ad: o.ad, ch: o.ch, cf: hh.cf, kc: hh.kc, days: VB.HORIZON_DAYS[t - 1] }; }
    function pic(k, cls) { var s = k ? visual.picture(k, cls) : ''; if (s) used[k] = 1; return s; }
    function art(it, cls) { var v = visual.item(it); return pic(v[1], cls || 'bp') || icon(v[0]); }
    function box(st) { return '<span class="box' + (st === 'on' ? ' on' : st === 'part' ? ' part' : '') + '"></span>'; }
    function line(label) { return '<div class="ln"><span>' + label + '</span></div>'; }
    function head(k, title, lede) { return '<div class="hd">' + pic(k, 'hp') + '<div><h1>' + esc(title) + '</h1>' + (lede ? '<p>' + esc(lede) + '</p>' : '') + '</div></div>'; }
    function rec(it) { return o.own ? rawRec(it) : null; }
    function keep(it) { return VB.markOf(rec(it)) !== 'x'; }
    function st(it, c) { return marked ? VB.quickState(it, rec(it), c, td).st : 'off'; }
    /* Magn línu: reiknað fyrir hópinn, annars viðmiðið í orðum. */
    function amount(it, c) { var r = rec(it), T = VB.target(it, c, r); return T != null ? VB.quickQty(T, VB.unitOf(it, r)) : (it.q ? VB.targetText(it) : ''); }
    /* Hök fylgja aðeins ef eitthvað er komið. Þá stendur líka skýring á hálffylltu boxi. */
    var marked = o.marks && QK.stock.concat((QK.gear || {})[1] || [], (QK.gear || {})[2] || [], (QK.gear || {})[3] || [], (QK.gear || {})[4] || [], QK.bag, QK.car).some(function (id) {
      var it = itemById(id), z = it ? VB.quickState(it, rawRec(it), C(4), td).st : 'off';
      return z === 'on' || z === 'part';
    });
    function legend() { return marked ? ' Fyllt box er komið, hálffyllt er komið að hluta.' : ''; }
    /* Birgðir eins þreps, með viðmiðinu í orðum. Notað þegar eitt þrep er prentað stakt. */
    function stockOne(t) {
      var c = C(t), list = qStock(t, c).filter(keep);
      if (!list.length) return '';
      return '<h2>Birgðir í ' + dayWord(c.days) + '</h2><table class="cl cl-r"><thead><tr><th></th><th></th><th>Vara</th><th>Viðmið</th><th class="amt">' + (n ? 'Fyrir ' + folkN : 'Fyrir okkur') + '</th></tr></thead><tbody>' +
        list.map(function (it) {
          var r = rec(it), T = VB.target(it, c, r);
          return '<tr><td class="bx">' + box(st(it, c)) + '</td><td class="art">' + art(it) + '</td><td class="nm">' + esc(it.n) + '</td><td class="rule">' + esc(VB.targetText(it)) + '</td><td class="amt">' +
            (T != null ? esc(VB.quickQty(T, VB.unitOf(it, r))) : '<span class="fill"></span>') + '</td></tr>';
        }).join('') + '</tbody></table>';
    }
    /* Búnaður og ráðstafanir: tveir dálkar, ein lína á atriði. */
    function gearList(list, c) {
      return '<ul class="gl">' + list.filter(keep).map(function (it) {
        var a = amount(it, c);
        return '<li>' + box(st(it, c)) + '<span class="ga">' + art(it) + '</span><span class="gt">' + esc(it.n) + (a ? '<b>' + esc(a) + '</b>' : '') + '</span></li>';
      }).join('') + '</ul>';
    }
    /* Þrep. Í bókinni eru birgðir allra tímabila á einu blaði, nema fyrstu þrír dagarnir bera sínar með sér.
       Stakt þrep (alone) er prentað með birgðum sínum, og á lengri þrepum fá þær eigið blað. */
    function tier(t, alone) {
      var c = C(t), withStock = alone || t === 1, split = alone && t > 1;
      var tail = (t > 1 ? 'Listarnir á undan gilda áfram.' : '') + (n ? ' Magnið er fyrir ' + folkN + '.' : '') + legend();
      var gear = '<h2>Búnaður og ráðstafanir</h2>' + gearList(qGear(t, c), c);
      if (split) return '<section class="pg">' + head(TIER_PIC[t - 1], TIER_LONG[t - 1], TIER_LEDE[t - 1]) + stockOne(t) + (tail ? '<p class="sm">' + tail + '</p>' : '') + '</section>' +
        '<section class="pg">' + head(TIER_PIC[t - 1], TIER_LONG[t - 1], '') + gear + (tail ? '<p class="sm">' + tail + '</p>' : '') + '</section>';
      return '<section class="pg">' + head(TIER_PIC[t - 1], TIER_LONG[t - 1], TIER_LEDE[t - 1]) + (withStock ? stockOne(t) : '') + gear +
        '<p class="sm">' + (alone ? '' : t === 1 ? 'Birgðir fyrir lengri tímabil eru á næsta blaði, „Birgðirnar“. ' : 'Birgðir fyrir þetta tímabil eru á blaðinu „Birgðirnar“. ') + tail + '</p></section>';
    }
    /* Tíu atriði fyrst: blaðið sem dugar þegar tíminn er naumur. */
    function ten() {
      var c = C(1), hint = {};
      (QK.first || []).forEach(function (x) { hint[x.id] = x.h; });
      var list = VB.quickList(qFirstIds(), itemById, c).filter(keep);
      return '<section class="pg">' + head('shelter', 'Tíu atriði fyrst', 'Það sem skiptir mestu fyrstu þrjá dagana. Byrjaðu hér ef tíminn er naumur.') +
        '<ul class="ten">' + list.map(function (it) {
          var r = rec(it), T = VB.target(it, c, r), a = T != null ? VB.quickQty(T, VB.unitOf(it, r)) : '', sub = (T == null && it.q ? VB.targetText(it) + '. ' : '') + (hint[it.id] || '');
          return '<li>' + box(st(it, c)) + '<span class="tp">' + art(it, 'tpp') + '</span><span class="tt"><strong>' + esc(it.n) + '</strong>' + (sub ? '<span>' + esc(sub) + '</span>' : '') + '</span>' + (a ? '<b>' + esc(a) + '</b>' : '') + '</li>';
        }).join('') + '</ul>' +
        '<p class="sm">' + (n ? 'Vatnið er fyrir ' + folkN + ' í þrjá daga. ' : '') + 'Gátlistinn „Fyrstu þrír dagarnir“ tekur við af þessu blaði.' + legend() + '</p></section>';
    }
    /* Birgðirnar: það sem eyðist á dag, öll tímabilin á einu blaði. */
    function stockAll() {
      var list = VB.quickList(QK.stock, itemById, C(4)).filter(keep), caps = [];
      var rows = list.map(function (it) {
        var r = rec(it), cells = '';
        if (it.q && it.q[4]) caps.push(it.n + ': mest ' + dayWord(it.q[4]));
        for (var t = 1; t <= 4; t++) {
          if (it.t > t) { cells += '<td class="sx"></td>'; continue; }
          var c = C(t), T = VB.target(it, c, r), q = T != null ? VB.quickQty(T, VB.unitOf(it, r)) : '', k = q.indexOf(' ');
          cells += '<td class="sc"><span class="scw">' + box(st(it, c)) + (q ? '<span><b>' + esc(k < 0 ? q : q.slice(0, k)) + '</b>' + (k < 0 ? '' : ' ' + esc(q.slice(k + 1))) + '</span>' : '') + '</span></td>';
        }
        return '<tr><td class="art">' + art(it) + '</td><td class="nm">' + esc(it.n) + '</td>' + (n ? '' : '<td class="rule">' + esc(VB.targetText(it)) + '</td>') + cells + '</tr>';
      }).join('');
      return '<section class="pg">' + head('food', 'Birgðirnar', n ? 'Það sem eyðist á hverjum degi, fyrir ' + folkN + '. Hakaðu við hvert tímabil þegar magnið er komið.'
        : 'Það sem eyðist á hverjum degi. Margfaldaðu viðmiðið með fjöldanum og dögunum, og hakaðu við hvert tímabil þegar magnið er komið.') +
        '<table class="cl sm4' + (n ? '' : ' sm4-0') + '"><thead><tr><th></th><th>Vara</th>' + (n ? '' : '<th>Viðmið</th>') + TIER_SHORT.map(function (x) { return '<th class="sc">' + x + '</th>'; }).join('') + '</tr></thead><tbody>' + rows + '</tbody></table>' +
        '<p class="sm">' + (n ? 'Reiknað úr viðmiðum listans á dag, og börn teljast að hluta í mat. ' : '') + 'Grár reitur: varan bætist við á lengra tímabili. ' +
        (caps.length ? esc(caps.join('. ')) + '.' : '') + legend() + '</p></section>';
    }
    function bagcar() {
      var c = C(1);
      return '<section class="pg">' + head('backpack', 'Burðartaskan', 'Ein taska á hvern fullorðinn, tilbúin við útganginn. Taskan er skilin eftir ef hún tefur brottför við beina hættu.') + gearList(VB.quickList(QK.bag, itemById, c), c) +
        '<div class="hd hd2">' + pic('transport', 'hp') + '<div><h1>Bíllinn</h1></div></div>' + gearList(VB.quickList(QK.car, itemById, c), c) +
        (n || o.marks ? '<p class="sm">' + (n ? 'Magnið er fyrir ' + folkN + '.' : '') + legend() + '</p>' : '') + '</section>';
    }
    function review() {
      var cols = 4, hd = '', bx = '', notes = '';
      for (var i = 0; i < cols; i++) { hd += '<th class="rd"><span class="fill"></span></th>'; bx += '<td class="rd">' + box('off') + '</td>'; }
      for (var j = 0; j < 3; j++) notes += '<div class="ln"></div>';
      return '<section class="pg">' + head('tools', 'Yfirferð tvisvar á ári', 'Vor og haust. Skrifið dagsetninguna efst í dálkinn og hakið við hverja línu. Ein yfirferð heldur öllu við.') +
        '<table class="cl rv"><thead><tr><th></th><th>Dagsetning</th>' + hd + '</tr></thead><tbody>' + QK.review.map(function (x) {
          return '<tr><td class="art">' + (pic(visual.cat(x.c)[1], 'bp') || sectionIcon(x.c)) + '</td><td class="nm"><strong>' + esc(x.n) + '</strong><br>' + esc(x.d) + '</td>' + bx + '</tr>';
        }).join('') + '</tbody></table><div class="nl"><h2>Það sem þarf að bæta fyrir næstu yfirferð</h2>' + notes + '</div></section>';
    }
    function sheet() {
      return '<section class="pg">' + head('power', 'Þegar rafmagn fer', '') +
        '<p class="warn"><strong>Bein hætta eða rýmingarfyrirmæli?</strong> Komið fólki í skjól. Hringið í 112 ef samband næst. Farangur má bíða.</p>' +
        '<div class="g3">' + line('Staður og dagsetning') + line('Rof hófst kl.') + line('Næsta athugun kl.') + '</div><ol class="st">' +
        VB.STEPS.map(function (s, i) { return '<li>' + box('off') + '<div><strong>' + (i + 1) + '. ' + esc(s.n) + '</strong><br>' + esc(s.d) + '</div></li>'; }).join('') + '</ol>' +
        '<div class="g2">' + line('Hver gætir barnanna?') + line('Næsti öruggi staður og boðleið') + line('Brýnasta aðgerð og ábyrgðaraðili') + line('Hvaða breyting kallar á brottför?') + '</div>' +
        '<p class="sm">Opinber fyrirmæli ganga alltaf fyrir þessu blaði. Rafstöð, prímus og gasgrill eru aðeins notuð úti.</p></section>';
    }
    function folk() {
      var rows = '';
      for (var i = 0; i < 11; i++) rows += '<tr class="blank"><td></td><td></td><td></td></tr>';
      return '<section class="pg">' + head('households', 'Fólkið okkar og fundarstaðir', 'Fyllt út með penna. Skrifið ekki PIN, lykilorð eða felustaði í bókina.') +
        '<table class="fm"><thead><tr><th style="width:34%">Hver</th><th style="width:24%">Sími</th><th>Hlutverk þegar rof verður</th></tr></thead><tbody>' + rows + '</tbody></table>' +
        '<div class="g2">' + line('Fundarstaður 1, nálægt heimilinu') + line('Fundarstaður 2, fjær') + line('Tengiliður utan svæðisins') + line('Hver sækir börnin?') + line('Hvar eru burðartöskurnar?') + line('Útvarpstíðni sem næst heima') + '</div>' +
        '<p class="sm">Neyðarnúmer: 112. Útvarp: Rás 1 og Rás 2 á FM. Opinber fyrirmæli ganga alltaf fyrir.</p></section>';
    }
    function refOf(c) { return SEED.ref && SEED.ref[c]; }
    /* Texti taflnanna vísar sums staðar í skjáinn. Á pappír er vísað í kerfið. */
    function onPaper(s) { return String(s || '').replace('sýnd undir töflunni', 'sýnd í kerfinu').replace(/ undir Hópur/g, ' í kerfinu, undir Hópur').replace('þegar þú skráir hana á atriði', 'þegar þú skráir hana á atriði í kerfinu'); }
    function ref(c) {
      var r = refOf(c); if (!r) return '';
      var cols = r.cols || ['Aðferð', 'Hvað hún gerir', 'Takmörk'];
      return '<section class="pg">' + head(visual.cat(+c)[1], r.title, '') + '<table class="rt"><thead><tr>' + cols.map(function (x, i) { return '<th' + (i ? '' : ' style="width:22%"') + '>' + esc(x) + '</th>'; }).join('') + '</tr></thead><tbody>' +
        r.rows.map(function (x) { return '<tr><th>' + esc(x.n) + '</th><td>' + esc(onPaper(x.a)) + '</td><td>' + esc(onPaper(x.l)) + '</td></tr>'; }).join('') + '</tbody></table><p class="sm">' + esc(onPaper(r.note)) + ' Heimildirnar eru skráðar í kerfinu undir Meira.</p></section>';
    }
    function cover() {
      var grp = n ? 'Magnið er fyrir ' + folkN + ': ' + o.ad + ' ' + VB.plural(o.ad, 'fullorðinn', 'fullorðna') + ' og ' + o.ch + ' ' + VB.plural(o.ch, 'barn', 'börn') + '. ' : '';
      var refs = BOOK_REFS.filter(refOf).map(function (c) { return refOf(c).title.split(':')[0].toLowerCase(); });
      var toc = ['Tíu atriði fyrst', 'Þegar rafmagn fer', 'Fólkið okkar og fundarstaðir', 'Gátlisti: fyrstu þrír dagarnir', 'Birgðirnar: hve mikið af hverju', 'Gátlistar: tvær vikur, þrír mánuðir og ár',
        'Burðartaskan og bíllinn', 'Yfirferð tvisvar á ári'].concat(refs.length ? ['Töflur: ' + refs.join(', ')] : []);
      return '<section class="pg cover"><div class="cv-top">' + BRAND + '<span>Viðbúnaðarkerfið</span></div><h1>Viðbúnaðarbókin</h1>' +
        '<p class="cv-sub">Gátlistar heimilisins fyrir rof á rafmagni, vatni og aðföngum: þrír dagar, tvær vikur, þrír mánuðir og ár.</p>' +
        '<div class="cv-band">' + ['water', 'food', 'shelter', 'power', 'health', 'radio'].map(function (k) { return pic(k, 'cvp'); }).join('') + '</div>' +
        '<div class="cv-cols"><div class="cv-how"><h2>Svona er bókin notuð</h2><ol><li>Byrjaðu á blaðinu „Tíu atriði fyrst“ og hakaðu við það sem er komið.</li>' +
        '<li>Haltu áfram í gátlistunum, eitt tímabil í einu. Ekkert þarf að telja nákvæmlega: magnið er viðmið' + (n ? ' fyrir ' + folkN : ' á mann, sem þú margfaldar með fjöldanum') + '.</li>' +
        '<li>Fylltu út blaðið um fólkið og fundarstaðina, og geymdu bókina þar sem allir finna hana.</li><li>Farðu yfir allt tvisvar á ári, vor og haust.</li></ol></div>' +
        '<div class="cv-toc"><h2>Í bókinni</h2><ul>' + toc.map(function (x) { return '<li>' + esc(x) + '</li>'; }).join('') + '</ul></div></div>' +
        '<p class="cv-meta">' + grp + 'Prentað ' + esc(fmtDate(td)) + ' úr Viðbúnaðarkerfinu ' + VB.VERSION + '.</p>' +
        '<p class="cv-meta">Opinber fyrirmæli ganga alltaf fyrir þessari bók. Neyðarnúmer: 112.</p></section>';
    }
    var body = '', title = 'Viðbúnaðarbókin', m = /^t([1-4])$/.exec(only || '');
    if (m) { body = tier(+m[1], true); title = TIER_LONG[+m[1] - 1]; }
    else if (only === 'tiu') { body = ten(); title = 'Tíu atriði fyrst'; }
    else if (only === 'birgdir') { body = stockAll(); title = 'Birgðirnar'; }
    else if (only === 'taska' || only === 'bill') { body = bagcar(); title = 'Burðartaskan og bíllinn'; }
    else if (only === 'yfir') { body = review(); title = 'Yfirferð tvisvar á ári'; }
    else if (only === 'rof') { body = sheet(); title = 'Þegar rafmagn fer'; }
    else if (only === 'folk') { body = folk(); title = 'Fólkið okkar og fundarstaðir'; }
    else body = cover() + ten() + sheet() + folk() + tier(1) + stockAll() + tier(2) + tier(3) + tier(4) + bagcar() + review() + BOOK_REFS.map(ref).join('');
    return getSource('src-style', 'style.css').then(function (css) { return (String(css).match(/@font-face\s*\{[^}]*\}/g) || []).join(''); }, function () { return ''; }).then(function (font) {
      var ff = '"Atkinson Hyperlegible Next",Arial,Helvetica,sans-serif';
      var css = [
        '@page{size:A4;margin:14mm 14mm 17mm;@bottom-left{content:"Viðbúnaðarbókin";font:9pt ' + ff + ';color:#555}@bottom-right{content:counter(page);font:9pt ' + ff + ';color:#555}}',
        '*{box-sizing:border-box}html{-webkit-print-color-adjust:exact;print-color-adjust:exact}body{margin:0;background:#fff;color:#111;font:11pt/1.4 ' + ff + ';font-variant-numeric:tabular-nums}',
        'h1{font-size:24pt;line-height:1.1;font-weight:800;letter-spacing:-.01em;margin:0}h2{font-size:13pt;font-weight:700;margin:5mm 0 1.5mm;break-after:avoid}p{margin:0 0 2mm}',
        '.pg{break-after:page}.pg:last-of-type{break-after:auto}',
        '.hd{display:flex;align-items:center;gap:5mm;border-bottom:1.6pt solid #111;padding-bottom:3mm;margin-bottom:3mm}.hd p{margin:1.5mm 0 0;color:#333;max-width:140mm}.hd2{margin-top:8mm}.hd2 h1{font-size:18pt}',
        '.vb-p{display:inline-block;flex:none;background:center/contain no-repeat}.hp{width:19mm;height:19mm}.hd2 .hp{width:14mm;height:14mm}.bp{width:7.5mm;height:7.5mm;display:block}',
        '.vb-defs{position:absolute;width:0;height:0;overflow:hidden}.vb-i{display:block;width:5.5mm;height:5.5mm;fill:none;stroke:#111;stroke-width:1.8;stroke-linecap:round;stroke-linejoin:round}',
        'table{width:100%;border-collapse:collapse}tr{break-inside:avoid}th{text-align:left;font-weight:700}',
        '.cl td,.cl th{padding:1.5mm 1.5mm;border-bottom:.5pt solid #8a9499;vertical-align:middle}.cl thead th{font-size:9pt;color:#444;border-bottom:.9pt solid #111;padding-top:0}',
        '.cl .bx{width:9mm}.cl .art{width:10.5mm}.cl .rule{width:50mm;font-size:9.5pt;color:#333}.cl .amt{width:34mm;text-align:right;font-weight:700;white-space:nowrap}',
        '.cl-r td{padding:1.1mm 1.5mm}.cl-r .bp,.sm4 .bp{width:6.4mm;height:6.4mm}.cl-r .art,.sm4 .art{width:9.4mm}',
        '.box{display:inline-block;width:5.4mm;height:5.4mm;border:1.2pt solid #111;border-radius:1mm;background:#fff;vertical-align:middle;flex:none}',
        '.box.on{background:#0D5C7A url("data:image/svg+xml,%3Csvg xmlns=%27http://www.w3.org/2000/svg%27 viewBox=%270 0 24 24%27%3E%3Cpath d=%27M5 12.5l4.5 4.5L19 7.5%27 fill=%27none%27 stroke=%27%23fff%27 stroke-width=%273.4%27 stroke-linecap=%27round%27 stroke-linejoin=%27round%27/%3E%3C/svg%3E") center/82% no-repeat;border-color:#0D5C7A}',
        '.box.part{background:linear-gradient(to top,#0D5C7A 50%,#fff 50%)}',
        '.fill{display:inline-block;width:24mm;border-bottom:.8pt solid #111;height:5mm}',
        /* búnaður í tveimur dálkum */
        '.gl{columns:2;column-gap:9mm;list-style:none;margin:0;padding:0;border-top:.9pt solid #111}',
        '.gl li{display:flex;align-items:flex-start;gap:2.6mm;padding:1.45mm 0;border-bottom:.5pt solid #8a9499;break-inside:avoid}.gl .box{margin-top:.9mm}',
        '.ga{flex:none;width:7.5mm;height:7.5mm;display:grid;place-items:center}.gt{flex:1;min-width:0;font-size:10.5pt;line-height:1.3;padding-top:1.1mm}.gt b{display:block;font-size:9.5pt}',
        /* tíu atriði fyrst */
        '.ten{list-style:none;margin:0;padding:0}.ten li{display:flex;align-items:center;gap:5mm;padding:3.3mm 0;border-bottom:.6pt solid #8a9499;break-inside:avoid}',
        '.ten .box{width:8mm;height:8mm;border-width:1.5pt;border-radius:1.4mm}.tp{flex:none;width:15mm;height:15mm;display:grid;place-items:center}.tpp{width:15mm;height:15mm;display:block}.tp .vb-i{width:9mm;height:9mm}',
        '.tt{flex:1;min-width:0}.tt strong{display:block;font-size:13.5pt;line-height:1.2}.tt span{display:block;font-size:10pt;line-height:1.3;color:#333;margin-top:.8mm}.ten b{flex:none;font-size:14pt;white-space:nowrap}',
        /* birgðirnar: öll tímabilin */
        '.sm4 td,.sm4 th{padding:.85mm 1.5mm}.sm4 .nm{font-size:10.5pt;line-height:1.22}.sm4 .rule{width:47mm;font-size:9pt}.sm4 thead th.sc{color:#111;font-size:10pt}',
        '.sm4 .sc,.sm4 .sx{width:28mm;border-left:.5pt solid #8a9499}.sm4-0 .sc,.sm4-0 .sx{width:15mm}.sx{background:#e6ebe8}',
        '.scw{display:flex;align-items:center;gap:1.6mm}.scw .box{width:4.4mm;height:4.4mm;border-width:1pt}.scw span{font-size:8.5pt;line-height:1.15}.scw b{font-size:10.5pt}',
        '.rv .rd{width:17mm;text-align:center}.rv thead .fill{width:14mm}.rv td{padding:1.7mm 1.5mm}.rv .nm{font-size:10pt}.rv .nm strong{font-size:11pt}.nl{break-inside:avoid;margin-top:5mm}.nl h2{margin-top:0}.nl .ln{height:9.5mm}',
        '.warn{border:1.4pt solid #BF3A1C;border-left-width:5pt;padding:2.5mm 3.5mm;margin:0 0 3mm}',
        '.g2,.g3{display:grid;gap:3mm 6mm;margin:3mm 0}.g2{grid-template-columns:1fr 1fr}.g3{grid-template-columns:2fr 1fr 1fr}.ln{border-bottom:.8pt solid #111;height:12mm;font-size:8.5pt;color:#333}',
        '.st{padding:0;margin:3mm 0;list-style:none}.st li{display:flex;gap:3.5mm;margin:0 0 3.2mm;break-inside:avoid}.st .box{margin-top:.6mm}',
        '.fm th,.fm td{border:.6pt solid #111;padding:1.5mm 2mm}.fm th{background:#e9eeec;font-size:9.5pt}.fm tr.blank td{height:10.5mm}',
        '.rt{font-size:9.5pt}.rt th,.rt td{border:.6pt solid #111;padding:1.6mm 2mm;vertical-align:top}.rt thead th{background:#e9eeec}.sm{font-size:9pt;color:#333;margin-top:3mm}',
        '.cover{display:flex;flex-direction:column;min-height:262mm}.cv-top{display:flex;align-items:center;gap:3mm;font-weight:800;font-size:13pt}.brand-m{width:11mm;height:11mm;flex:none}.bm-f{fill:#0D5C7A}.bm-l{fill:none;stroke:#BF3A1C;stroke-width:1.8;stroke-linecap:round}.bm-t{fill:none;stroke:#162027;stroke-width:1.8;stroke-linejoin:round}',
        '.cover h1{font-size:46pt;letter-spacing:-.02em;margin:30mm 0 5mm}.cv-sub{font-size:15pt;line-height:1.35;max-width:150mm;color:#222}.cv-band{display:flex;gap:7mm;margin:15mm 0 14mm}.cvp{width:23mm;height:23mm}',
        '.cv-cols{display:grid;grid-template-columns:1.25fr 1fr;gap:10mm;border-top:1.6pt solid #111;padding-top:4mm}.cv-cols h2{margin-top:0}.cv-how ol{margin:2mm 0 0;padding-left:6mm}.cv-how li{margin:0 0 2.4mm}',
        '.cv-toc ul{list-style:none;margin:2mm 0 0;padding:0}.cv-toc li{padding:1.5mm 0;border-bottom:.5pt solid #8a9499}',
        '.cv-meta{margin-top:auto;font-size:9.5pt;color:#333}.cv-meta+.cv-meta{margin-top:1mm}',
        '.bar{font:14px/1.4 ' + ff + ';padding:10px 14px;background:#162027;color:#fff;display:flex;gap:14px;align-items:center}.bar button{font:inherit;font-weight:700;padding:8px 18px;border:0;border-radius:6px;background:#fff;color:#162027;cursor:pointer}',
        '@media screen{body{background:#dfe6e3}.pg{background:#fff;width:210mm;max-width:100%;min-height:297mm;margin:8mm auto;padding:14mm;box-shadow:0 1px 6px rgba(0,0,0,.25)}.cover{min-height:297mm}}@media print{.bar{display:none}}'
      ].join('');
      return '<!DOCTYPE html>\n<html lang="is">\n<head>\n<meta charset="utf-8">\n<meta name="viewport" content="width=device-width, initial-scale=1">\n<title>' + esc(title) + ', ' + stamp() + '</title>\n<style>' + font + css +
        picCss(Object.keys(used)) + '</style>\n</head>\n<body>\n' + visual.sprite + '\n<div class="bar"><button type="button" onclick="window.print()">Prenta</button><span>' + esc(title) + '. Prentað úr Viðbúnaðarkerfinu ' + esc(fmtDate(td)) + '. Veldu A4 í prentglugganum.</span></div>\n' + body + '\n</body>\n</html>\n';
    });
  }
