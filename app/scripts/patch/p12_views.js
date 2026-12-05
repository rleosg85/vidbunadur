  /* ---------- Útgáfa 0.12: „Virkja mitt viðbúnaðarkerfi“ ----------
     Stuttar spurningar um hverja, hvar og hve lengi. Öllu má sleppa, og hvert svar vistast um leið, svo hálfnuð
     uppsetning heldur sér þótt síðunni sé lokað. Svörin eru forsendur: þau velja lista og verk, en gefa hvorki birgðir,
     daga né getu á stað. Þau eru einkagögn heimilisins og fara hvergi annað. */
  var SETUP_TITLES = ['Hverja eruð þið að undirbúa?', 'Hvar dveljið þið?', 'Hve langt tímabil?', 'Fyrsta áætlunin', 'Hvað þarf að ganga upp?', 'Hverjir eru hvar?', 'Samvinna við önnur heimili'];
  var SETUP_SHORT = ['Hverja', 'Hvar', 'Hve lengi'];
  var SCEN_OPTS = [['raf', 'Rafmagn'], ['net', 'Net og sími'], ['vat', 'Vatn'], ['adf', 'Aðföng og verslun']];
  var OFFER_OPTS = [['bun', 'Búnaður'], ['vin', 'Vinnutími'], ['fae', 'Færni'], ['thj', 'Þjónusta'], ['far', 'Far'], ['gey', 'Geymslupláss']];
  function setupRaw() { return live(D('meta').setup) || null; }
  function setupRec() { return VB.assign({ s: 0, d: null, ag: {}, nd: '', sc: '', dv: '', b: '', sp: '', gs: '', fb: '', co: '', of: '', wa: '' }, setupRaw() || {}); }
  function putSetup(ch) { var r = VB.assign(setupRec(), ch); put('meta', 'setup', r); return r; }
  function setupOpen() { var r = setupRaw(); return !!(r && !r.d); }
  /* Hefur þetta tæki eða einkasvæði einhver gögn? Þá er notandinn kominn af stað og fer beint í sína stöðu. */
  function hasData() {
    var h = hhRaw();
    if (h.ad != null || h.ch != null || groupUnits().length || setupRaw()) return true;
    for (var c = 1; c <= 15; c++) { var m = D(VB.itemDocId(c)); for (var k in m) if (VB.has(m, k) && live(m[k])) return true; }
    var cu = D('custom'); for (var j in cu) if (VB.has(cu, j) && live(cu[j])) return true;
    return false;
  }
  function placeById(id) { var p = places(); for (var i = 0; i < p.length; i++) if (p[i].id === id) return p[i]; return null; }
  /* Skrifar reiti á stað og heldur öllu öðru sem staðurinn hefur. */
  function placePut(id, ch) {
    var cur = placeById(id), rec = VB.assign({}, cur || { n: '', nt: '', vd: null, dv: 0 });
    delete rec.id; delete rec.u; VB.assign(rec, ch); put('meta', 'pl.' + id, rec);
  }
  function hasCode(str, code) { return (' ' + (str || '') + ' ').indexOf(' ' + code + ' ') >= 0; }
  function togCode(str, code) { var a = String(str || '').split(' ').filter(Boolean), i = a.indexOf(code); if (i >= 0) a.splice(i, 1); else a.push(code); return a.join(' '); }
  /* Atriðin sem þarfir heimilisins bæta á listann. */
  function needIds() {
    var nd = setupRec().nd, out = [];
    (QK.nd || []).forEach(function (n) { if (hasCode(nd, n.id)) n.items.forEach(function (id) { if (out.indexOf(id) < 0) out.push(id); }); });
    return out;
  }
  function needItems(c) { return VB.quickList(needIds(), itemById, c); }
  /* Verkin í röð. Tíu atriði fyrst gilda á öllum þrepum, og búnaður fyrri þrepa kemur á undan þrepinu sjálfu. */
  function taskList() {
    var hz = horizon(), c = ctx(), td = today(), L = qTier(hz, c), rest = [];
    for (var t = 1; t < hz; t++) rest = rest.concat(qGear(t, c));
    rest = rest.concat(L.stock, L.gear);
    return VB.nextTasks({ tier: hz, places: stayPlaces(), first: VB.quickList(qFirstIds(), itemById, c), needs: needItems(c), rest: rest,
      stateOf: function (it) { return VB.quickState(it, rawRec(it), c, td).st; }, skip: S.ui.tskip || {} });
  }
  function outageSeg(p, q, extraCls) {
    var v = VB.outageVal(p[q.k]), lab = q.n + ' ' + VB.placeAt(p) + ' þegar rafmagn fer';
    return '<div class="opt-g' + (extraCls || '') + '" role="group" aria-label="' + esc(lab) + '">' + VB.OUTAGE_V.map(function (o) {
      return '<button type="button" class="btn s" data-act="pq" data-id="' + esc(p.id) + '" data-q="' + q.k + '" data-v="' + o[0] + '" aria-pressed="' + (v === o[0]) + '">' + o[1] + '</button>';
    }).join('') + '</div>';
  }
  /* Eitt næsta verk. Á stað: svarið er eitt bank. Á atriði: sama hak og í listanum. */
  function taskCard() {
    var ts = taskList(), t = ts[0], c = ctx(), h;
    if (!t) return '<section class="nexttask" aria-labelledby="h-nt"><h2 id="h-nt">Næsta verk</h2><p class="prose">Ekkert verk bíður. Næst er yfirferðin, vor eða haust.</p></section>';
    h = '<section class="nexttask" aria-labelledby="h-nt" data-task="' + esc(t.id) + '"><div class="nt-h"><h2 id="h-nt">' + icon('mark-attention') + 'Næsta verk</h2></div>';
    if (t.kind === 'place') {
      var p = placeById(t.place) || { id: t.place, n: t.place };
      h += '<p class="nt-t">' + esc(t.text) + '.</p>' + outageSeg(p, VB.OUTAGE_Q[t.qi], ' nt-opts') +
        '<p class="hint">Svarið er mat ykkar. Það bætir engu við birgðir eða getu staðarins í greiningunni.</p>';
    } else {
      var it = t.it, r = rawRec(it), amt = qAmount(it, c, r), v = visual.item(it);
      h += '<p class="nt-why">' + (t.why === 'first' ? 'Úr tíu atriðum fyrst.' : t.why === 'need' ? 'Fyrir ykkar heimili.' : 'Næst á listanum.') + '</p>' +
        '<div class="nt-item"><label class="ql-l' + (amt ? ' ql-a' : '') + '"><input type="checkbox" data-chg="qk" data-id="' + esc(it.id) + '"' + (VB.quickState(it, r, c, today()).st === 'part' ? ' aria-checked="mixed"' : '') + '>' +
        '<span class="ql-art">' + (visual.picture(v[1], 'ql-p') || icon(v[0])) + '</span><span class="ql-t"><span class="ql-n">' + esc(it.n) + '</span><span class="ql-s">Hakaðu við þegar þetta er komið.</span></span>' +
        (amt ? '<span class="ql-q">' + esc(amt) + '</span>' : '') + '</label></div>';
    }
    return h + '<div class="row"><button type="button" class="btn s" data-act="tskip" data-id="' + esc(t.id) + '">Annað verk</button></div></section>';
  }
  /* Línur sem þarfir heimilisins bæta við. Þær sem eru þegar á síðunni standa ekki tvisvar. */
  function needSection(c, shown) {
    var list = needItems(c).filter(function (it) { return !shown[it.id]; });
    if (!list.length) return '';
    list.forEach(function (it) { shown[it.id] = 1; });
    return '<div><h3 class="q-h">Fyrir ykkar heimili</h3><p class="hint">Úr svörum ykkar um þarfir heimilisins. <button type="button" class="link" data-act="sustep" data-v="4">Breyta</button></p></div>' + qUl(list, c);
  }
  function setupSentenceNow() {
    var su = setupRec(), h = household(), us = groupUnits(), sp = stayPlaces().filter(function (p) { return p.id !== 'B' || su.b !== 'n'; });
    var rawAd = hhRaw().ad;   /* fullorðnir sem enginn hefur skráð eru óákveðnir, ekki núll */
    return VB.setupSentence({ ad: us.length ? h.own : rawAd == null ? null : VB.num(rawAd), ch: h.ch, ag: us.length ? {} : su.ag, places: sp, tier: horizon(), sc: su.sc, dv: su.dv });
  }
  /* Inngangur í gátlistunum. Nýtt tæki fær boð um uppsetningu. Sá sem er kominn af stað fær aðeins tengil. */
  function setupLead(p) {
    if (!hasData()) return '<div class="card q-hh q-setup"><h2>' + icon('action-next') + 'Virkja mitt viðbúnaðarkerfi</h2><p>Þrjár stuttar spurningar: hverja, hvar og hve lengi. Öllu má sleppa og halda áfram síðar.</p>' +
      '<div class="row"><button type="button" class="btn p" data-act="sustart">Byrja</button></div>' +
      '<p class="q-or"><strong>Hve mörg eruð þið?</strong> Eða skráðu bara fjöldann hér. Magnið á listunum reiknast af því. Það sem þú skráir er vistað hjá þér, og aðrir sem opna síðuna sjá það ekki.</p><div class="fields">' +
      '<div class="f"><label for="q-ad">Fullorðnir</label><input type="number" inputmode="numeric" min="0" id="q-ad" data-chg="qhh" data-f="ad" value="' + (hhRaw().ad == null ? '' : esc(hhRaw().ad)) + '"></div>' +
      '<div class="f"><label for="q-ch">Börn</label><input type="number" inputmode="numeric" min="0" id="q-ch" data-chg="qhh" data-f="ch" value="' + (hhRaw().ch == null ? '' : esc(hhRaw().ch)) + '"></div></div></div>';
    var su = setupRaw();
    if (su && su.d) return '<p class="q-asm" id="q-asm"><span>Forsendur: ' + esc(setupSentenceNow()) + '</span> <a href="#byrja" data-act="sustep" data-v="3">Breyta forsendum</a></p>';
    if (su) return '<p class="q-asm" id="q-asm">Uppsetningin bíður og svörin eru vistuð. <a href="#byrja">Halda áfram</a></p>';
    return '<p class="q-asm" id="q-asm">Staðir, tímabil og þarfir heimilisins: <button type="button" class="link" data-act="sustart">Virkja mitt viðbúnaðarkerfi</button></p>';
  }

  function vByrja() {
    var su = setupRec(), s = Math.max(0, Math.min(6, VB.num(su.s))), hz = horizon(), us = groupUnits(), hr = hhRaw(), h = '';
    if (!S.ui.suBase) S.ui.suBase = { p: persons(), hz: hz, w: waterNow() };
    h += '<p class="banner su-sos" role="note"><strong>Rafmagn farið?</strong> <a href="#rof">Opna aðgerðablaðið</a>. Svörin hér geymast og þú heldur áfram síðar.</p>';
    h += '<section class="lead su-lead"><p class="su-k">Virkja mitt viðbúnaðarkerfi' + (s < 3 ? ', skref ' + (s + 1) + ' af 3' : s > 3 ? ', nánar' : '') + '</p><h1 id="su-h" tabindex="-1">' + esc(SETUP_TITLES[s]) + '</h1>' +
      (s < 3 ? '<ol class="su-prog">' + SETUP_SHORT.map(function (x, i) { return '<li' + (i === s ? ' aria-current="step"' : '') + (i < s ? ' data-done="1"' : '') + '><button type="button" class="link" data-act="sustep" data-v="' + i + '">' + (i + 1) + '. ' + x + '</button></li>'; }).join('') + '</ol>' : '') + '</section>';
    function num(id, f, label, val, hint) {
      return '<div class="f"><label for="' + id + '">' + label + '</label><input type="number" min="0" max="99" inputmode="numeric" id="' + id + '" data-chg="su" data-f="' + f + '" value="' + (val == null || val === '' ? '' : esc(val)) + '">' + (hint ? '<span class="hint">' + hint + '</span>' : '') + '</div>';
    }
    function seg(f, opts, cur, label) {
      return '<div class="opt-g" role="group" aria-label="' + esc(label) + '">' + opts.map(function (o) { return '<button type="button" class="btn s" data-act="suset" data-f="' + f + '" data-v="' + o[0] + '" aria-pressed="' + (cur === o[0]) + '">' + o[1] + '</button>'; }).join('') + '</div>';
    }
    function chips(f, opts, cur, label) {
      return '<div class="su-chips" role="group" aria-label="' + esc(label) + '">' + opts.map(function (o) { return '<button type="button" class="su-chip" data-act="sutog" data-f="' + f + '" data-v="' + o[0] + '" aria-pressed="' + hasCode(cur, o[0]) + '">' + esc(o[1]) + '</button>'; }).join('') + '</div>';
    }
    function nav(prev, next, nextLabel) {
      return '<div class="row su-nav">' + (prev != null ? '<button type="button" class="btn" data-act="sustep" data-v="' + prev + '">Til baka</button>' : '') +
        '<button type="button" class="btn p" data-act="' + (next === 3 ? 'sudone' : 'sustep') + '" data-v="' + next + '">' + (nextLabel || 'Áfram') + '</button>' +
        '<a class="btn" href="#gat">Ljúka síðar</a></div>';
    }
    if (s === 0) {
      h += '<section class="stack">';
      if (us.length) {
        var tt = VB.groupTotals(us);
        h += '<p class="prose">Hópurinn er skráður í ' + us.length + ' ' + VB.plural(us.length, 'einingu', 'einingum') + ': ' + VB.num(tt.ad) + ' ' + VB.plural(VB.num(tt.ad), 'fullorðinn', 'fullorðnir') + ' og ' + VB.num(tt.ch) + ' ' + VB.plural(VB.num(tt.ch), 'barn', 'börn') + '. <a href="#netid">Breyta undir Hópur</a></p>';
      } else {
        var ag = su.ag || {};
        h += '<div class="fields su-f">' + num('su-ad', 'ad', 'Fullorðnir', hr.ad) + '</div>' +
          '<h2 class="su-h2">Börn eftir aldri</h2><div class="fields su-f">' + num('su-u', 'ag.u', 'Ungbörn, yngri en 2 ára', ag.u) + num('su-y', 'ag.y', 'Ung börn, 2 til 9 ára', ag.y) + num('su-e', 'ag.e', 'Eldri börn, 10 til 17 ára', ag.e) + '</div>' +
          (hr.ch != null && VB.bandTotal(ag) == null ? '<p class="hint">Skráð núna: ' + VB.num(hr.ch) + ' ' + VB.plural(VB.num(hr.ch), 'barn', 'börn') + ' án aldursbils.</p>' : '') +
          '<p class="hint">Skildu eftir autt það sem er óákveðið. Þá er hægt að skoða listana, en magn fyrir heimilið reiknast ekki fyrr en fjöldinn er kominn. Nöfn, fæðingardagar og heilsufar eiga ekki heima hér.</p>';
      }
      h += nav(null, 1) + '</section>';
    } else if (s === 1) {
      var A = placeById('A'), B = placeById('B'), C = placeById('C');
      h += '<section class="stack"><div class="fields su-f"><div class="f"><label for="su-pa">Upphafsstaður (A)</label><input type="text" maxlength="60" id="su-pa" data-chg="su" data-f="pn.A" value="' + esc(A ? A.n : '') + '"></div></div>' +
        '<h2 class="su-h2">Er annar staður sem þið getið farið á (B)?</h2>' + seg('b', [['y', 'Já'], ['n', 'Nei'], ['', 'Óákveðið']], su.b, 'Annar staður (B)') +
        (su.b === 'y' && B ? '<div class="fields su-f"><div class="f"><label for="su-pb">Valheiti á B</label><input type="text" maxlength="60" id="su-pb" data-chg="su" data-f="pn.B" value="' + esc(B.n) + '"></div></div>' : '') +
        (C ? '<div class="checks"><label><input type="checkbox" data-chg="su" data-f="c"' + (C.dv ? ' checked' : '') + '>Við höfum líka nærskjól (C), ef B eða leiðin þangað bregst</label></div>' : '') +
        '<p class="hint">Valheiti nægir. Heimilisföng og felustaðir eiga ekki heima hér.</p>';
      stayPlaces().filter(function (p) { return p.id !== 'B' || su.b !== 'n'; }).forEach(function (p) {
        h += '<div class="card su-pl" id="su-pl-' + esc(p.id) + '"><h2 class="su-h2">' + icon(visual.place(p.id)[0]) + 'Þegar rafmagn fer: ' + esc(p.n) + '</h2>' +
          VB.OUTAGE_Q.map(function (q) { return '<div class="su-q"><span class="su-ql">' + q.n + '</span>' + outageSeg(p, q) + '</div>'; }).join('') +
          '<details class="su-more"><summary>Nánar um staðinn (valfrjálst)</summary><div class="fields su-f">' +
          '<div class="f"><label for="su-ty-' + esc(p.id) + '">Húsnæði</label><select id="su-ty-' + esc(p.id) + '" data-chg="su" data-f="ty.' + esc(p.id) + '">' +
          [['', 'Óákveðið'], ['ib', 'Íbúð'], ['hus', 'Einbýli eða raðhús'], ['sum', 'Sumarhús'], ['ann', 'Annað']].map(function (o) { return opt(o[0], o[1], p.ty || ''); }).join('') + '</select></div>' +
          '<div class="f"><label for="su-sl-' + esc(p.id) + '">Svefnpláss</label><input type="number" min="0" max="99" inputmode="numeric" id="su-sl-' + esc(p.id) + '" data-chg="su" data-f="sl.' + esc(p.id) + '" value="' + (p.sl == null ? '' : esc(p.sl)) + '"></div>' +
          '<div class="f"><label for="su-ac-' + esc(p.id) + '">Lyklar og aðgangur</label><select id="su-ac-' + esc(p.id) + '" data-chg="su" data-f="ac.' + esc(p.id) + '">' +
          [['', 'Óstaðfest'], ['y', 'Staðfest'], ['n', 'Vantar']].map(function (o) { return opt(o[0], o[1], p.ac || ''); }).join('') + '</select></div></div></details></div>';
      });
      h += '<p class="hint">„Veit ekki“ er gilt svar. Það verður að verki um athugun.</p>' + nav(0, 2) + '</section>';
    } else if (s === 2) {
      h += '<section class="stack"><div class="su-tiers" role="group" aria-label="Tímabil">' + TIER_LONG.map(function (x, i) {
        return '<button type="button" class="su-tier" data-act="suset" data-f="tier" data-v="' + (i + 1) + '" aria-pressed="' + (hz === i + 1) + '">' + visual.picture(TIER_PIC[i], 'su-tp') + '<strong>' + esc(x) + '</strong><span>' + VB.HORIZON_DAYS[i] + ' dagar</span></button>';
      }).join('') + '</div><p class="hint">Byrja má á hvaða þrepi sem er. Lengri þrep byggja á því sem kemur á undan.</p>' +
        '<h2 class="su-h2">Hvað rofnar?</h2>' + chips('sc', SCEN_OPTS, su.sc, 'Aðstæður') +
        '<h2 class="su-h2">Dvöl heima eða brottför?</h2>' + seg('dv', [['h', 'Heima'], ['b', 'Brottför'], ['hb', 'Hvort tveggja'], ['', 'Óákveðið']], su.dv, 'Dvöl eða brottför') +
        (hz >= 3 ? '<p class="hint">Langtímaæfing má gera ráð fyrir að aðeins eigið heimili og staðfest samstarfsnet séu tiltæk.</p>' : '') + nav(1, 3, 'Sjá áætlunina') + '</section>';
    } else if (s === 3) {
      var base = S.ui.suBase, ch = [];
      if (base && base.p !== persons()) ch.push('fjöldi ' + base.p + ' → ' + persons());
      if (base && base.hz !== hz) ch.push('tímabil ' + TIER_SHORT[base.hz - 1] + ' → ' + TIER_SHORT[hz - 1]);
      if (base && base.w !== waterNow() && base.w && waterNow()) ch.push('vatn á listanum ' + base.w + ' → ' + waterNow());
      h += '<section class="stack"><p class="su-sent" id="su-sent">' + esc(setupSentenceNow()) + '</p>' +
        '<p class="row su-edit"><button type="button" class="link" data-act="sustep" data-v="0">Breyta fjölda</button><button type="button" class="link" data-act="sustep" data-v="1">Breyta stöðum</button><button type="button" class="link" data-act="sustep" data-v="2">Breyta tímabili</button></p>' +
        (ch.length ? '<p class="note" id="su-diff">Breyting á útreikningi: ' + esc(ch.join(', ')) + '.</p>' : '') +
        '<p class="hint">Að ljúka spurningunum segir aðeins að forsendur hafi verið skráðar. Birgðir og geta á stöðum bíða talningar eða prófunar.</p></section>' + taskCard() +
        '<section class="stack"><div class="row"><a class="btn p" href="#gat" data-act="golist">' + icon('obj-list-checks') + 'Opna listann: ' + esc(TIER_LONG[hz - 1]) + '</a></div>' +
        '<h2 class="su-h2">Nánar, ef þið viljið</h2><ul class="navl">' +
        [[4, 'Hvað þarf að ganga upp?', 'Barn, brottför, aðgengi, kæling eða hleðsla, umönnun og gæludýr. Hvert svar bætir línum á listann.'],
         [5, 'Hverjir eru hvar?', 'Skipting milli staða, gestir og hvað er gert ef leiðin lokast.'],
         [6, 'Samvinna við önnur heimili', 'Hvað þið gætuð lagt til og hvað væri gagnlegt að fá.']].map(function (x) {
          return '<li><button type="button" class="navb" data-act="sustep" data-v="' + x[0] + '"><strong>' + esc(x[1]) + '</strong><span>' + esc(x[2]) + '</span></button></li>';
        }).join('') + '</ul></section>';
    } else if (s === 4) {
      h += '<section class="stack">' + chips('nd', (QK.nd || []).map(function (n) { return [n.id, n.n]; }), su.nd, 'Þarfir heimilisins') +
        '<p class="hint">Hvert val bætir línum á gátlistann undir „Fyrir ykkar heimili“. Heiti sjúkdóma, nöfn og fæðingardagar eru óþörf.</p>' +
        (hasCode(su.nd, 'brott') && !us.length ? '<div class="fields su-f">' + num('su-as', 'as', 'Fullorðnir sem þurfa aðstoð', hr.as, 'Teljast með í birgðum en ekki í hópi þeirra sem bera verkin.') + '</div>' : '') +
        '<div class="row su-nav"><button type="button" class="btn p" data-act="sustep" data-v="3">Aftur í áætlunina</button></div></section>';
    } else if (s === 5) {
      var hasB = su.b === 'y' || (su.b === '' && (placeById('B') || {}).dv);
      h += '<section class="stack">' + (hasB ? '<h2 class="su-h2">Hvernig skiptist hópurinn milli staða?</h2>' + seg('sp', [['A', 'Öll á A'], ['B', 'Öll á B'], ['s', 'Skiptist'], ['', 'Óákveðið']], su.sp, 'Skipting') +
        '<p class="hint">Hver staður er metinn eins og allur hópurinn dvelji þar. Óákveðin skipting er gild staða: enginn er talinn á tveimur stöðum í einu.</p>' : '') +
        '<h2 class="su-h2">Gætu gestir bæst við?</h2>' + seg('gs', [['n', 'Nei'], ['y', 'Já'], ['', 'Óákveðið']], su.gs, 'Gestir') +
        (su.gs === 'y' && !us.length ? '<div class="fields su-f">' + num('su-rs', 'rs', 'Pláss fyrir fullorðna gesti', hr.rs, 'Gestir teljast ekki með í birgðum nema það sé valið undir Hópur.') + '</div>' : '') +
        (hasB ? '<h2 class="su-h2">Ef leiðin til B lokast</h2>' + seg('fb', [['A', 'Verðum á A'], ['C', 'Förum á C'], ['', 'Óákveðið']], su.fb, 'Ef leiðin lokast') : '') +
        '<div class="row su-nav"><button type="button" class="btn p" data-act="sustep" data-v="3">Aftur í áætlunina</button></div></section>';
    } else {
      h += '<section class="stack">' + seg('co', [['s', 'Sjálf eða sjálfur'], ['o', 'Með öðru heimili'], ['l', 'Ákveða síðar']], su.co, 'Samvinna') +
        (su.co === 'o' ? '<h2 class="su-h2">Hvað gætuð þið lagt til?</h2>' + chips('of', OFFER_OPTS, su.of, 'Framlag') + '<h2 class="su-h2">Hvað væri gagnlegt að fá aðgang að?</h2>' + chips('wa', OFFER_OPTS, su.wa, 'Þörf') : '') +
        '<p class="note">Samvinna milli heimila er í þróun og ekki komin í kerfið. Svörin eru vistuð hjá þér og ekki birt neinum.</p>' +
        '<div class="row su-nav"><button type="button" class="btn p" data-act="sustep" data-v="3">Aftur í áætlunina</button></div></section>';
    }
    return h;
  }
  /* Vatnið á listanum fyrir heimilið á þrepinu, til að sýna hvað breyttist. */
  function waterNow() { var it = itemById('V01-1-01'); if (!it) return ''; var T = VB.target(it, ctx(), rawRec(it)); return T != null ? VB.quickQty(T, 'L') : ''; }
