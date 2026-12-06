/* Viðbúnaðarkerfið – viðmót. Gögn notandans eru aldrei hluti af þessari skrá. */
(function () {
  'use strict';
  var VB = window.VB, SEED = window.VB_SEED;
  /* Sjónlagið (tákn og myndir) er sér skrá. Ef hún hleðst ekki virkar kerfið áfram án þeirra. */
  var visual = window.VBVisual || { sprite: '', nav: {}, credits: '', license: '', icon: function () { return ''; }, picture: function () { return ''; },
    cat: function () { return ['', '']; }, sub: function () { return ''; }, item: function () { return ['', '']; }, need: function () { return ['', '']; },
    place: function () { return ['', '']; }, scen: {}, tiers: [], types: {}, people: {} };
  var icon = visual.icon;
  /* Merkið: hús með hæðarmæli. Fyllingin er það sem er, strikið fyrir ofan hana er það sem þarf. */
  var BRAND = '<svg class="brand-m" viewBox="0 0 24 24" aria-hidden="true" focusable="false"><path class="bm-f" d="M3.9 13.6h16.2v5.6a1.5 1.5 0 0 1-1.5 1.5H5.4a1.5 1.5 0 0 1-1.5-1.5z"/><path class="bm-l" d="M8.6 10.1h6.8"/><path class="bm-t" d="M3.9 10.9 12 3.5l8.1 7.4v8.3a1.5 1.5 0 0 1-1.5 1.5H5.4a1.5 1.5 0 0 1-1.5-1.5z"/></svg>';
  var NEED_SHORT = { vatn: 'Vatn', matur: 'Matur', eldun: 'Eldun', hiti: 'Hiti', svefn: 'Svefn', ljos: 'Ljós', hreinl: 'Hreinlæti', salerni: 'Salerni', bleyjur: 'Bleyjur', bod: 'Útvarp' };
  var NEED_W = { none: 0, 'short': 0, unknown: 1, untested: 2, ok: 3 };
  var ROLE = { store: 'Geymt vatn, talið í lítrum á staðnum', meth: 'Hreinsiaðferðir: ein prófuð á staðnum dugar', src: 'Vatnsból: fjöldi bóla sem eru staðfest á þessum stað', cap: 'Mæld afköst: nýtanlegir lítrar á dag á þessum stað', sup: 'Styður matið en gefur enga daga',
    food: 'Geymslumatur með orkugildi, talinn á staðnum', per: 'Eitt á mann', eq: 'Búnaður: einn á staðnum dugar', fuel: 'Eldsneyti: telst aðeins með tæki sem brennir því',
    all: 'Rekstrarvörur: sú sem fyrst þrýtur ræður', cover: 'Margnota lausn í stað rekstrarvöru' };
  var LS = 'vb.cache.v1';
  var VIEWS = ['heim', 'gat', 'bok', 'til', 'listinn', 'yfirlit', 'rof', 'netid', 'vetur', 'meira', 'byrja', 'innkaup'];
  /* Flipar: Vetur er undir Meira og á forsíðunni, svo flipaslóðin rúmist á síma. */
  var TABS = ['heim', 'til', 'listinn', 'yfirlit', 'rof', 'netid', 'meira'];
  /* Einfalt viðmót: gátlistar, það sem er til, rof og bókin. Hin svæðin eru áfram til og opnast af slóð eða úr Meira. */
  var TABS_S = ['gat', 'til', 'rof', 'bok', 'meira'];
  var VIEW_NAMES = { byrja: 'Uppsetning', gat: 'Gátlistar', bok: 'Bókin', heim: 'Forsíða', yfirlit: 'Staðan', listinn: 'Listinn', til: 'Til', rof: 'Rof', netid: 'Hópur', vetur: 'Vetur', meira: 'Meira', innkaup: 'Innkaup' };
  var SRC = {
    URGLOG: 'Lög um meðhöndlun úrgangs', UNORK: 'UNHCR, UNICEF, WFP og WHO um orkuviðmið', GRCO: 'CDC um kolmónoxíð', AV: 'Almannavarnir', RK: 'Rauði krossinn', Mat: 'Mat, ekki opinbert viðmið', VAT: 'CDC um vatn', BARN: 'CDC um fæði ungra barna',
    MAST: 'Matvælastofnun', CO: 'Kolmónoxíð og rafstöðvar', ELD: 'Reglugerð 723/2017', GAS: 'Leiðbeiningar um F-gas', ELDVAR: 'Slökkvilið',
    RUV: 'RÚV', PV: 'Persónuverndarlög', RYM: 'Rýmingar', VEG: 'Vegagerðin', VED: 'Veðurstofan', NEYD: 'Neyðarlínan 112',
    BT: 'Tækniskjöl um Bluetooth', RTC: 'Tækniskjöl um WebRTC', NEAR: 'Tækniskjöl um Nearby',
    HREINS: 'CDC um hreinsikerfi heimila', EPA: 'EPA um neyðarsótthreinsun', VEITA: 'Matvælastofnun um litlar vatnsveitur',
    NEYSL: 'Reglugerð um neysluvatn', ASKA: 'Leiðbeiningar um gosösku og flúor', SPHERE: 'Sphere-staðlar', FLUOR: 'Heimildir um flúor',
    LDS: 'Viðmið um ársforða', USDA: 'USDA um niðursuðu', SELCO: 'Reynsla úr umsátri í Bosníu', VOPN: 'Vopnalög', VEIDI: 'Lög um veiðar á villtum dýrum',
    LAX: 'Lög um lax- og silungsveiði', SJOR: 'Fiskistofa um veiðar til eigin neyslu', HGL: 'Almenn hegningarlög', GOS: 'Almannavarnir um eldgos og gasmengun',
    HFERD: 'CDC um vatnshreinsun á ferðalögum', MATVAT: 'Matís um neysluvatnssýni', MATFL: 'Matís um flúoríðmælingar', SKEL: 'Matvælastofnun um þörungaeitur í skelfiski',
    NCH: 'Bandarísk miðstöð um heimaniðursuðu', KART: 'Bændablaðið um uppskerubrest', SEL: 'Reglugerð um bann við selveiðum', SJLOG: 'Lög um stjórn fiskveiða',
    VVAR: 'Reglugerð um skotvopn og skotfæri', SVEFN: 'Heilsuvera um svefnumhverfi barna'
  };
  var MON = ['jan.', 'feb.', 'mars', 'apr.', 'maí', 'júní', 'júlí', 'ágú.', 'sep.', 'okt.', 'nóv.', 'des.'];
  var DOW = ['sun.', 'mán.', 'þri.', 'mið.', 'fim.', 'fös.', 'lau.'];

  var S = { docs: {}, view: 'yfirlit', open: {}, f: { cat: 0, type: '', st: '', pr: '', q: '' }, t: { cat: 0, type: '', st: '', pl: '', q: '' }, sync: 'local', syncCode: '', ui: {}, dirty: false };
  var inClaude = !!(window.claude && typeof window.claude.use === 'function');

  /* ---------- Smáföll ---------- */
  function byId(id) { return document.getElementById(id); }
  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
  function today() { return VB.ymd(new Date()); }
  function uid(p) { return p + Date.now().toString(36) + Math.random().toString(36).slice(2, 6); }
  function fmtDate(s) { if (!s) return ''; var p = String(s).slice(0, 10).split('-'); return (+p[2]) + '. ' + MON[+p[1] - 1] + ' ' + p[0]; }
  function fmtClock(d) { return VB.pad2(d.getHours()) + ':' + VB.pad2(d.getMinutes()); }
  function fmtWhen(iso) { var d = new Date(iso); return DOW[d.getDay()] + ' ' + d.getDate() + '. ' + MON[d.getMonth()] + ' kl. ' + fmtClock(d); }
  function fmtSpan(ms) {
    var m = Math.max(0, Math.round(ms / 60000)), d = Math.floor(m / 1440), h = Math.floor((m % 1440) / 60), mm = m % 60, out = [];
    if (d) out.push(d + ' ' + VB.plural(d, 'dagur', 'dagar'));
    if (h) out.push(h + ' klst.');
    if (!d && (mm || !h)) out.push(mm + ' mín.');
    return out.join(' ');
  }
  function localInput(iso) { var d = new Date(iso); return VB.ymd(d) + 'T' + fmtClock(d); }
  function opt(v, label, cur) { return '<option value="' + esc(v) + '"' + (String(v) === String(cur) ? ' selected' : '') + '>' + esc(label) + '</option>'; }
  function toast(msg) {
    var t = byId('toast'); t.textContent = msg; t.hidden = false;
    clearTimeout(toast.t); toast.t = setTimeout(function () { t.hidden = true; }, 4200);
  }

  /* ---------- Gögn ---------- */
  function D(id) { return S.docs[id] || (S.docs[id] = {}); }
  function live(r) { return r && !r.x ? r : null; }
  function put(docId, key, rec) { if (rec.tv) delete rec.tv; rec.u = Date.now(); D(docId)[key] = rec; if (docId === 'custom' || docId === 'edits') bump(); saveLocal(); queue(docId, key); }
  function drop(docId, key) { put(docId, key, { x: 1 }); }
  /* rawRec er geymda færslan. recOf er virka færslan: skráð magn á móti viðmiði ræður stöðunni. */
  function rawRec(it) { return live(D(docOf(it))[it.id]); }
  function ctx() { var h = household(); return { ad: VB.num(h.ad), ch: VB.num(h.ch), cf: h.cf, kc: h.kc, days: VB.HORIZON_DAYS[horizon() - 1] }; }
  function recOf(it) { return VB.effRec(it, rawRec(it), ctx()); }
  function docOf(it) { return VB.itemDocId(it.c0 || it.c); }
  function customItems() {
    var m = D('custom'), out = [];
    for (var k in m) if (VB.has(m, k)) { var r = live(m[k]); if (r) out.push({ id: k, c: r.c, c0: r.c0 || r.c, t: r.t, n: r.n, k: r.k, m: r.m || '', v: r.v || '', s: [], own: 1, g: r.g || '', q: r.q || null, kc: r.kc || 0, ix: 9000 }); }
    out.sort(function (a, b) { return a.id < b.id ? -1 : 1; });
    return out;
  }
  /* Listinn eins og notandinn sér hann: grunnlistinn með breytingum hans, og eigin atriði. Byggður upp á nýtt þegar breytingar eða eigin atriði breytast. */
  var BASE = {}, IC = { rev: -1 };
  SEED.items.forEach(function (it) { BASE[it.id] = it; });
  function bump() { S.rev = (S.rev || 0) + 1; }
  /* Texti sem notandinn skráði (nöfn, staðir, athugasemdir, dagbók): enska birtingin lætur hann standa óbreyttan og merkir hann ekki. */
  var USR = { rev: -1, set: null };
  function isUserText(s) {
    if (USR.rev !== S.rev || !USR.set) {
      var set = {};
      (function walk(o, depth) {
        if (o == null || depth > 6) return;
        if (typeof o === 'string') { var x = o.replace(/\s+/g, ' ').trim(); if (x.length > 1 && /[A-Za-zÁÉÍÓÚÝÞÆÖÐáéíóúýþæöð]/.test(x)) set[x] = 1; return; }
        if (typeof o === 'object') for (var k in o) if (Object.prototype.hasOwnProperty.call(o, k)) walk(o[k], depth + 1);
      })(S.docs, 0);
      USR.set = set; USR.rev = S.rev;
    }
    return Object.prototype.hasOwnProperty.call(USR.set, s);
  }
  function rebuild() {
    var ed = D('edits'), by = {};
    var list = SEED.items.map(function (it) { var e = live(ed[it.id]); return e ? VB.mergeItem(it, e) : it; }).concat(customItems());
    list.forEach(function (it) { by[it.id] = it; });
    IC.list = list; IC.byId = by; IC.groups = {};
    IC.cats = SEED.cats.map(function (c) {
      var e = live(ed['c:' + c.id]); if (!e) return c;
      var n = e.n || c.n;
      return VB.assign({}, c, { n: n, short: e.short || (e.n ? n.split(/\s+/)[0] : c.short), sub: e.sub != null ? e.sub : c.sub, ed: 1 });
    });
    IC.rev = S.rev || 0;
  }
  function items() { if (IC.rev !== (S.rev || 0)) rebuild(); return IC.list; }
  function itemById(id) { items(); return IC.byId[id] || null; }
  function cats() { items(); return IC.cats; }
  function groupsOf(c) {
    items();
    if (!IC.groups[c]) {
      var ed = D('edits');
      IC.groups[c] = ((SEED.groups && SEED.groups[c]) || []).map(function (g) { var e = live(ed['g:' + c + ':' + g.id]); return e && e.n ? VB.assign({}, g, { n: e.n, short: e.n, ed: 1 }) : g; });
    }
    return IC.groups[c];
  }
  function catName(c) { var x = cats()[c - 1]; return x ? x.n : ''; }
  function prefs() { return live(D('meta').prefs) || {}; }
  function setPref(k, v) { var p = VB.assign({}, prefs()); p[k] = v; put('meta', 'prefs', p); }
  /* Sjálfgefið þrep er fyrstu þrír dagarnir (72 klst.) í báðum viðmótum. Kerfið gefur sér ekkert um hópinn: notandinn lengir þrepið
     sjálfur í stikunni efst. Einfalda viðmótið á sitt eigið þrep (qz) og allt kerfið sitt (hz), svo val í öðru breytir ekki hinu. */
  function hzKey() { return simple() ? 'qz' : 'hz'; }
  function horizon() { var h = VB.num(prefs()[hzKey()]); return h >= 1 && h <= 4 ? h : 1; }
  function mode() { var m = VB.num(prefs().md); return m >= 1 && m <= 3 ? m : 1; }
  function hhRaw() { return live(D('meta').hh) || {}; }
  /* Einingar í hópnum: heimili eða hópar sem leggjast saman. Geymdar undir valheiti, aldrei nöfnum. */
  function groupUnits() {
    var m = D('meta'), out = [];
    for (var k in m) if (VB.has(m, k) && k.indexOf('gu.') === 0) { var r = live(m[k]); if (r) out.push(VB.assign({ id: k.slice(3), n: '', ad: null, ch: null, as: null }, r)); }
    out.sort(function (a, b) { return a.id < b.id ? -1 : 1; });
    return out;
  }
  /* Hópurinn eins og reiknað er með honum: einingar lagðar saman ef þær eru til, og laus pláss talin með ef beðið er um það.
     own er fjöldi fullorðinna án lausra plássa. */
  function household() {
    var h = VB.assign({}, hhRaw()), us = groupUnits();
    if (us.length) { var t = VB.groupTotals(us); h.ad = t.ad; h.ch = t.ch; h.as = t.as; }
    else h.as = Math.min(VB.num(h.ad), VB.num(h.as));
    h.units = us.length; h.own = VB.num(h.ad);
    if (h.ri && VB.num(h.rs) > 0 && (h.ad != null || h.ch != null)) h.ad = VB.num(h.ad) + VB.num(h.rs);
    return h;
  }
  function groupText(h) {
    if (h.ad == null && h.ch == null) return 'Fjöldi í hópnum er óskráður.';
    var ad = VB.num(h.own), ch = VB.num(h.ch), as = VB.num(h.as), rs = VB.num(h.rs), w = VB.workforce(ad, ch, as);
    var t = 'Alls ' + ad + ' ' + VB.plural(ad, 'fullorðinn', 'fullorðnir') + ' og ' + ch + ' ' + VB.plural(ch, 'barn', 'börn') + (h.units ? ' í ' + h.units + ' ' + VB.plural(h.units, 'einingu', 'einingum') : '') + '.';
    if (as) t += ' ' + as + ' ' + VB.plural(as, 'fullorðinn þarf', 'fullorðnir þurfa') + ' aðstoð. Þá ' + VB.plural(w.able, 'ber', 'bera') + ' ' + w.able + ' ' + VB.plural(w.able, 'fullorðinn', 'fullorðnir') + ' verkin og ' + w.care + ' ' + VB.plural(w.care, 'þarf', 'þurfa') + ' umönnun.';
    if (rs) t += ' Laus pláss fyrir ' + rs + ' ' + VB.plural(rs, 'fullorðinn', 'fullorðna') + (h.ri ? ', talin með í birgðum.' : ', ekki talin með í birgðum.');
    return t;
  }
  function persons() { var h = household(); return (h.ad == null && h.ch == null) ? 0 : VB.num(h.ad) + VB.num(h.ch); }
  function eaters() { return VB.eaters(ctx()); }
  function places() {
    var m = D('meta'), out = [], seen = {};
    VB.DEFAULT_PLACES.forEach(function (p) {
      seen[p.id] = 1; var r = m['pl.' + p.id];
      if (r && r.x) return;
      out.push(VB.assign({ id: p.id, n: p.n, nt: '', vd: null, dv: p.id === 'A' || p.id === 'B' ? 1 : 0 }, r || {}));
    });
    for (var k in m) if (VB.has(m, k) && k.indexOf('pl.') === 0 && !seen[k.slice(3)]) { var r = live(m[k]); if (r) out.push(VB.assign({ id: k.slice(3), n: '', nt: '', vd: null, dv: 0 }, r)); }
    return out;
  }
  /* Dvalarstaðir: þar sem hópurinn dvelur í rofi. Nauðsynjar eru metnar á hverjum þeirra fyrir sig. */
  function stayPlaces() { return places().filter(function (p) { return p.dv; }); }
  function placeName(id) { var p = places(); for (var i = 0; i < p.length; i++) if (p[i].id === id) return p[i].n; return ''; }
  /* ---------- Árekstrar milli tækja (úttekt M1) ----------
     Tvær athuganir á sömu færslu með sama tíma. Báðar eru geymdar þar til notandi velur; lægra magnið gildir á meðan. */
  function conflicts() { return VB.conflictsOf(S.docs || {}); }
  function cfName(c) {
    if (/^i\d\d$/.test(c.doc)) { var it = itemById(c.key); return it ? it.n : c.key; }
    return c.doc === 'meta' ? 'Stillingar og forsendur' : c.doc === 'people' ? 'Fólk í hópnum' : c.doc === 'custom' ? 'Eigið atriði' : 'Færsla';
  }
  function obsText(c, o) {
    var it = /^i\d\d$/.test(c.doc) ? itemById(c.key) : null, parts = [], pq = VB.placeQty(o), un = o.un || (it ? VB.unitOf(it, o) : '');
    for (var k in pq) if (VB.has(pq, k)) parts.push(placeLabel(k) + ' ' + VB.fmtQty(pq[k]) + (un ? ' ' + un : '') + (o.bp && o.bp[k] ? ', merkt ónothæft' : ''));
    if (it) { var st = VB.statusOf(VB.effRec(it, o, ctx()), today()); parts.push(st === 'gap' && VB.markOf(o) === 'u' ? 'Ónothæft' : VB.STATUS[st] || ''); }
    if (o.nt) parts.push('athugasemd: ' + o.nt);
    return parts.filter(Boolean).join('. ') || (o.x ? 'Eytt' : 'Önnur útgáfa');
  }
  function cfBanner() {
    var n = conflicts().length; if (!n) return '';
    return '<p class="note cfb" id="cf-banner" role="status">' + icon('action-info') + '<span>Tvö tæki skráðu ólíkt á sama tíma: ' + n + ' ' + VB.plural(n, 'færsla', 'færslur') + '. Lægra magnið gildir þar til þú velur. <a href="#meira">Skoða og velja</a></span></p>';
  }
  function cfSection() {
    var cs = conflicts(); if (!cs.length) return '';
    return '<section aria-labelledby="h-cf" class="stack" id="cf-sec"><div class="sec-h" style="margin:0"><h2 id="h-cf">Ósamræmi milli tækja</h2></div>' +
      '<p class="prose">Sömu færslurnar voru skráðar á sama tíma á tveimur tækjum. Báðar útgáfur eru geymdar. Þar til þú velur telst lægra magnið með. Ný talning á færslunni leysir líka úr.</p><ul class="cfl">' +
      cs.map(function (c) {
        return '<li class="cf" data-doc="' + esc(c.doc) + '" data-key="' + esc(c.key) + '"><strong>' + esc(cfName(c)) + '</strong><ol>' + c.obs.map(function (o, i) {
          return '<li><span>' + esc(obsText(c, o)) + '</span><button type="button" class="btn s" data-act="cfpick" data-d="' + esc(c.doc) + '" data-k="' + esc(c.key) + '" data-i="' + i + '">Nota þessa</button></li>';
        }).join('') + '</ol></li>';
      }).join('') + '</ul></section>';
  }
  /* Forskoðun afrits: hvað bætist við, breytist og stangast á, áður en nokkuð er lesið inn. */
  function impPreviewHtml() {
    var x = S.ui.impPreview; if (!x) return '';
    var p = x.p, l = [];
    if (p.add) l.push(p.add + ' ' + VB.plural(p.add, 'ný færsla', 'nýjar færslur'));
    if (p.upd) l.push(p.upd + ' ' + VB.plural(p.upd, 'færsla uppfærist', 'færslur uppfærast'));
    if (p.res) l.push(p.res + ' ' + VB.plural(p.res, 'eydd færsla endurheimtist', 'eyddar færslur endurheimtast'));
    if (p.conf) l.push(p.conf + ' ' + VB.plural(p.conf, 'færsla stangast', 'færslur stangast') + ' á við það sem er á tækinu. Báðar útgáfur verða geymdar þar til þú velur');
    return '<div class="imp-p" id="imp-preview" role="region" aria-label="Forskoðun afrits"><p><strong>Í afritinu:</strong> ' + esc(l.join('. ')) + '.</p>' +
      '<div class="row"><button type="button" class="btn p" data-act="impok">Lesa inn</button><button type="button" class="btn" data-act="impno">Hætta við</button></div></div>';
  }
  /* Forði drykkjarvatns: sá sami og í greiningunni „Hvað brestur fyrst?“ (þörfin „vatn“ í grunnlistanum). */
  function drinkStore() { var n = (SEED.needs || []).filter(function (d) { return d.id === 'vatn'; })[0]; return (n && n.store) || VB.DRINK_STORE; }
  /* Drykkjarvatn í yfirliti: hver staður fyrir sig, eins og allur hópurinn dveldi þar. Ónothæft og önnur not eru nefnd en ekki talin. */
  function waterFact(w) {
    var per = w.perDay, h = '', ids = places().map(function (p) { return p.id; }), k;
    for (k in w.places) if (VB.has(w.places, k) && ids.indexOf(k) < 0) ids.push(k);
    var rows = ids.filter(function (id) { return w.places[id] > 0; }).map(function (id) {
      var d = Math.floor(w.places[id] / per);
      return '<li>' + esc(placeLabel(id)) + ': ' + VB.fmtNum(w.places[id]) + ' L duga í <strong class="big-i">' + d + ' ' + VB.plural(d, 'dag', 'daga') + '</strong></li>';
    });
    if (rows.length) h += '<p id="water-days">Nothæft drykkjarvatn, miðað við minnst 3 L á mann á dag (Rauði krossinn). Hver staður er metinn eins og allir dveldu þar:</p><ul class="wd">' + rows.join('') + '</ul>';
    else h += '<p id="water-days">' + (w.counted ? 'Ekkert nothæft drykkjarvatn er skráð.' : 'Ekkert drykkjarvatn er skráð í lítrum.') + '</p>';
    var bad = ids.filter(function (id) { return w.badPlaces[id] > 0; }).map(function (id) { return placeLabel(id) + ' ' + VB.fmtNum(w.badPlaces[id]) + ' L'; });
    if (bad.length) h += '<p class="hint">Ekki talið, merkt ónothæft: ' + esc(bad.join(', ')) + '.</p>';
    if (w.other > 0) h += '<p class="hint">Ekki talið til drykkjar: ' + VB.fmtNum(w.other) + ' L til annarra nota (' + esc(w.otherNames.join(', ').toLowerCase()) + '). Það verður drykkjarvatn þegar það er skráð undir „' + esc((itemById(drinkStore()[0]) || {}).n || 'drykkjarvatn') + '“.</p>';
    return h;
  }
  function placeLabel(id) { var n = placeName(id); return !n || n === id ? id : n.indexOf('(' + id + ')') >= 0 ? n : n + ' (' + id + ')'; }
  function listOf(docId) {
    var m = D(docId), out = [];
    for (var k in m) if (VB.has(m, k)) { var r = live(m[k]); if (r) out.push(VB.assign({ id: k }, r)); }
    return out;
  }
  function people() { return listOf('people').sort(function (a, b) { return String(a.n).localeCompare(String(b.n), 'is'); }); }
  function events() { return listOf('events').sort(function (a, b) { return a.st < b.st ? 1 : -1; }); }
  function activeEvent() { var e = events(); for (var i = 0; i < e.length; i++) if (!e[i].en) return e[i]; return null; }
  function balances() { return listOf('bal').sort(function (a, b) { return a.id < b.id ? -1 : 1; }); }
  function drills() { return listOf('drills'); }
  function moves() { return listOf('moves').sort(function (a, b) { return String(a.d) < String(b.d) ? 1 : -1; }); }
  function transit(id) { return VB.inTransit(moves(), id); }
  /* Atriði sem hafa verið sameinuð: færslan flyst á atriðið sem tók við. */
  function runMigrate() {
    var ch = VB.migrate(S.docs, SEED.alias || {}, Date.now());
    ch.forEach(function (c) { queue(c[0], c[1]); });
    if (ch.length) saveLocal();
    return ch.length + reconcileReceipts();
  }

  /* ---------- Geymsla í vafranum ---------- */
  function loadLocal() { try { var o = JSON.parse(localStorage.getItem(LS) || 'null'); if (o && o.docs && typeof o.docs === 'object') return o.docs; } catch (e) { /* engin geymsla hér */ } return {}; }
  /* Vistað strax við hverja breytingu svo ekkert tapist þótt síðunni sé lokað um leið. */
  /* Skilar false ef tækið tók ekki við skrifunum. Þá lifir breytingin aðeins í minni á meðan síðan er opin, og það er sagt berum orðum. */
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
    if (!bad) el.innerHTML = '';              /* tæmt þegar allt er í lagi, svo næsta viðvörun sé lesin upp á nýtt */
    el.hidden = !bad;
  }

  /* ---------- Samstilling við einkasvæði notandans (db) ---------- */
  var R = { col: null, exists: {}, pending: {}, busy: {}, definitive: false };
  function setSync(st, code) { S.sync = st; S.syncCode = code || ''; paintSync(); }
  function settleSync() {
    if (!R.col || S.sync === 'error') return;
    var waiting = false, k;
    for (k in R.pending) if (VB.has(R.pending, k)) waiting = true;
    for (k in R.busy) if (R.busy[k]) waiting = true;
    setSync(!R.definitive ? S.sync : (waiting ? 'saving' : 'db'));
  }
  /* Má þessi heimsókn skrifa? true, false, eða null þegar ekkert er sagt um það. Svarið hafnar aldrei. */
  function canWrite(user) {
    if (!user || typeof user.can !== 'function') return Promise.resolve(null);
    return Promise.resolve().then(function () { return user.can('data.write'); }).then(function (v) { return v === true || v === false ? v : null; }, function () { return null; });
  }
  /* Gestur: engin skrif í einkasvæði í þessari heimsókn. Það sem er skráð er vistað á tækinu og engin villa er sýnd. */
  function asGuest() {
    S.guest = true; R.col = null; R.pending = {};
    setSync('local');
    if (S.view === 'meira') softRender();
  }
  function connect() {
    if (!inClaude) { setSync('local'); return; }
    setSync('connecting');
    Promise.all([window.claude.use('db'), window.claude.use('user')]).then(function (r) {
      var db = r[0], user = r[1];
      if (!db || !user) { setSync('local'); return null; }
      /* Sá sem fær aðeins að skoða (Viewer eða Commenter) má ekki skrifa í einkasvæðið, ekki heldur í sitt eigið.
         null merkir að ekkert sé sagt um það: þá ræður fyrsta skrifið (sjá flush). */
      return canWrite(user).then(function (ok) { R.may = ok; if (ok === false) { asGuest(); return null; } return user.id(); }).then(function (id) {
        if (S.guest) return;
        if (!id) { setSync('local'); return; }
        R.col = db.collection('data/users/' + id);
        var slow = setTimeout(function () { if (!R.definitive) setSync('slow'); }, 10000);
        R.col.onSnapshot(function (snap) {
          var def = !snap.metadata.fromCache;
          applySnapshot(snap, def);
          if (def) { clearTimeout(slow); R.definitive = true; if (S.sync === 'slow' || S.sync === 'connecting') S.sync = 'db'; flushAll(); settleSync(); }
        }, function (err) { clearTimeout(slow); R.col = null; setSync('error', (err && err.code) || 'unavailable'); });
      });
    }).catch(function () { setSync('local'); });
  }
  function applySnapshot(snap, def) {
    var changed = false, seen = {};
    snap.docs.forEach(function (d) {
      if (!d.exists || VB.DOC_IDS.indexOf(d.id) < 0) return;
      var id = d.id, raw = (d.data() || {}).r || {}, rmap = {};
      seen[id] = 1; R.exists[id] = true;
      for (var k in raw) if (VB.has(raw, k) && typeof raw[k] === 'string') {
        try { var rec = JSON.parse(raw[k]); if (rec && typeof rec === 'object') rmap[k] = rec; } catch (e) { /* skemmd færsla er hunsuð */ }
      }
      var m = VB.mergeMap(S.docs[id], rmap);
      if (m.adopted.length) { S.docs[id] = m.map; changed = true; }
      if (def && !R.busy[id] && !d.metadata.hasPendingWrites) m.push.forEach(function (k) { mark(id, k); });
    });
    if (def) VB.DOC_IDS.forEach(function (id) {
      if (seen[id]) return;
      R.exists[id] = false;
      var m = S.docs[id]; if (m) for (var k in m) if (VB.has(m, k)) mark(id, k);
    });
    if (changed) { bump(); saveLocal(); runMigrate(); softRender(); }
  }
  function mark(docId, key) { (R.pending[docId] = R.pending[docId] || {})[key] = 1; }
  function queue(docId, key) {
    if (!R.col) return;
    mark(docId, key);
    clearTimeout(queue.t); queue.t = setTimeout(flushAll, 500);
    settleSync();
  }
  function flushAll() { for (var id in R.pending) if (VB.has(R.pending, id)) flush(id, 0); }
  function flush(id, attempt) {
    if (!R.col || !R.definitive || R.busy[id]) return;
    var keys = Object.keys(R.pending[id] || {});
    if (!keys.length) return;
    delete R.pending[id]; R.busy[id] = true;
    var ref = R.col.doc(id), local = S.docs[id] || {}, patch = {}, p, k;
    if (R.exists[id]) { keys.forEach(function (key) { if (local[key]) patch[key] = JSON.stringify(local[key]); }); p = ref.update({ r: patch }); }
    else { for (k in local) if (VB.has(local, k)) patch[k] = JSON.stringify(local[k]); p = ref.set({ r: patch }); }
    p.then(function () {
      R.exists[id] = true; R.busy[id] = false;
      if (S.sync === 'error') S.sync = 'db';
      if (R.pending[id]) flush(id, 0);
      settleSync();
    }, function (err) {
      var code = (err && err.code) || 'unavailable';
      R.busy[id] = false;
      keys.forEach(function (key) { mark(id, key); });
      if (code === 'invalid_argument' && R.exists[id]) { R.exists[id] = false; flush(id, attempt); return; }
      /* Skrifi í eigið svæði er hafnað og ekkert segir að þessi heimsókn megi skrifa: gestur. Hætt er að reyna. */
      if (code === 'invalid_argument' && R.may !== true) { asGuest(); return; }
      if (code === 'unavailable' && !attempt) { setTimeout(function () { flush(id, 1); }, 1200 + Math.random() * 1500); return; }
      setSync('error', code);
    });
  }
  var SYNC_TEXT = { local: 'Vistað á þessu tæki', connecting: 'Tengist', db: 'Vistað', saving: 'Vista', slow: 'Ekkert samband', error: 'Aðeins vistað á þessu tæki', unsaved: 'Breyting óvistuð' };
  function paintSync() { var el = byId('sync'), st = unsaved() ? 'unsaved' : S.sync; if (el) { el.dataset.s = st; el.textContent = SYNC_TEXT[st]; } paintSaveFail(); }

  /* ---------- Umgjörð ---------- */
  function chrome() {
    var sm = simple(); S.ui.cm = sm ? 1 : 0;
    var tabs = (sm ? TABS_S : TABS).map(function (v) { return '<a href="#' + v + '" data-view="' + v + '">' + icon(visual.nav[v]) + '<span data-i18n="view.' + v + '">' + VIEW_NAMES[v] + '</span>' + (v === 'til' ? '<span class="tabn"></span>' : '') + '</a>'; }).join('');
    byId('app').innerHTML = visual.sprite +
      '<header class="bar"><div class="bar-in"><a class="brand" href="#' + (sm ? 'gat' : 'heim') + '">' + BRAND + 'Viðbúnaðarkerfið</a>' +
      '<div class="hz" role="group" aria-label="Þrep"><span class="hz-l">Þrep</span><span class="seg-c">' +
      VB.TIERS.map(function (t) { return '<button type="button" data-act="hz" data-v="' + t.id + '">' + tierIcon(t.id) + '<span data-i18n="tier.' + t.id + '">' + esc(t.n) + '</span></button>'; }).join('') +
      '</span></div>' + langSwitch('lang-top') + '<a class="sync" id="sync" href="#meira" role="status"></a></div>' +
      '<nav class="tabs tabs-top" aria-label="Aðalvalmynd">' + tabs + '</nav><div class="savefail" id="savefail" role="alert" hidden></div></header>' +
      '<main id="main" tabindex="-1"></main>' +
      '<nav class="tabs tabs-bottom" aria-label="Aðalvalmynd">' + tabs + '</nav>' +
      '<div class="toast" id="toast" role="status" aria-live="polite" hidden></div>' +
      '<datalist id="units"><option value="L"><option value="stk."><option value="kg"><option value="máltíðir"><option value="dagar"><option value="Wh"><option value="kWh"><option value="pakkar"><option value="m³"></datalist>';
  }
  /* Tungumál birtingar. Heitin standa á eigin máli og eru aldrei þýdd. Valið breytir aðeins birtingu, ekki gögnum. */
  function langSwitch(id) {
    var L = window.VB_I18N ? VB_I18N.lang() : 'is';
    return '<div class="lang" id="' + id + '" role="group" aria-label="Tungumál / Language" translate="no">' +
      '<button type="button" data-act="lang" data-v="is" lang="is" aria-pressed="' + (L === 'is') + '">Íslenska</button>' +
      '<button type="button" data-act="lang" data-v="en" lang="en" aria-pressed="' + (L === 'en') + '">English</button></div>';
  }
  function langStatus() {
    var m = (window.VB_I18N && VB_I18N.meta && VB_I18N.meta.fjoldi) || {};
    return 'Enska þýðingin er í yfirferð. Öryggistexti sem bíður yfirferðar stendur á íslensku með merki. Yfirfarnir strengir: ' + VB.num(m.birt_yfirfarid || 0) + '. Bíða yfirferðar: ' + VB.num(m.bidur_yfirferdar || 0) + '.';
  }
  /* Talan á flipanum Til: listinn sem byggist upp jafnóðum og merkt er við. */
  function paintCount() { var n = haveRows().length; document.querySelectorAll('.tabn').forEach(function (x) { x.textContent = n ? n : ''; }); }
  function paintChrome() {
    var hz = horizon();
    document.querySelectorAll('[data-act="hz"]').forEach(function (b) { b.setAttribute('aria-pressed', String(+b.dataset.v === hz)); });
    var cur = S.view === 'vetur' || S.view === 'innkaup' ? 'meira' : S.view;
    document.querySelectorAll('.tabs a').forEach(function (a) { if (a.dataset.view === cur) a.setAttribute('aria-current', 'page'); else a.removeAttribute('aria-current'); });
    paintSync(); paintCount();
  }
  function render() {
    S.dirty = false;
    if (S.ui.cm !== (simple() ? 1 : 0)) { chrome(); paintSaveFail(); }      /* viðmótið breyttist, hér eða á öðru tæki */
    var y = window.scrollY;
    byId('main').innerHTML = (S.view === 'meira' ? '' : cfBanner()) + VIEW[S.view]();
    if (S.view === 'netid') byId('main').insertAdjacentHTML('beforeend','<section><details class="vb-guide"><summary>'+icon('people-offer')+'Samvinna heimila</summary><p>Skráðu hvað býðst, hver má ráðstafa því og hvernig boð er dregið til baka. Afhent magn telst þegar viðtakandi staðfestir móttöku.</p><div class="row">'+routeChoice('X13-framlagsblad','people-agree','Skrá framlagsblað')+routeChoice('X12-kvittanahefti','flow-receive','Kvittun fyrir afhendingu')+'<a class="btn s" href="#vetur">'+icon('nav-winter')+'Vetrarjöfnuður</a></div></details></section>');
    if (S.view === 'yfirlit') byId('main').insertAdjacentHTML('beforeend', splitLab());
    paintChrome();
    if (S.ui.scrollTo) { var n = byId(S.ui.scrollTo); S.ui.scrollTo = null; if (n) { n.scrollIntoView({ block: 'center' }); return; } }
    window.scrollTo(0, y);
  }
  /* Gögn frá öðru tæki: teikna ekki upp á nýtt á meðan verið er að skrifa í reit. */
  function softRender() {
    var a = document.activeElement;
    if (a && /^(INPUT|TEXTAREA|SELECT)$/.test(a.tagName) && byId('main').contains(a)) { S.dirty = true; return; }
    render();
  }
  function route() {
    var v = (location.hash || '').replace('#', '').split(/[?&]/)[0];
    S.view = VIEWS.indexOf(v) >= 0 ? v : (simple() ? 'gat' : 'heim');
    render();
    if (!S.ui.keepScroll) window.scrollTo(0, 0);
    S.ui.keepScroll = false;
  }
  function go(v) { if (S.view === v) { render(); } else { location.hash = '#' + v; } }

  /* ---------- Forsíða: leiðarvísir ofan frá og niður. Það sem er, það sem þarf, og næsta skref. ---------- */
  function guide(s) {
    var a = s.all, hz = horizon(), steps = [], sp = stayPlaces(), conf = sp.filter(function (p) { return p.vd; }).length;
    var app = a.total - a.na, seen = app - a.unknown, next = null, last = '';
    cats().forEach(function (c) { var k = s.byCat[c.id]; if (!next && k && k.unknown) next = { c: c, n: k.unknown }; });
    var cmp = VB.compare(items(), rawRec, ctx(), hz, today()).filter(function (x) { return x.T != null && x.st !== 'na'; });
    var counted = cmp.filter(function (x) { return x.q != null; }).length;
    drills().forEach(function (d) { if (d.d > last) last = d.d; });
    events().forEach(function (e) { var d = String(e.st).slice(0, 10); if (e.en && d > last) last = d; });
    steps.push({ n: 'Hópurinn', done: persons() > 0, t: persons() ? groupText(household()) : 'Fjöldi í hópnum er óskráður. Öll viðmið um magn reiknast af honum.',
      a: '<a class="btn s" href="#netid">' + (persons() ? 'Breyta hópi' : 'Skrá hópinn') + '</a>' });
    steps.push({ n: 'Staðirnir', done: sp.length > 0 && conf === sp.length,
      t: sp.length ? sp.map(function (p) { return p.n; }).join(' og ') + '. ' + conf + ' af ' + sp.length + ' ' + VB.plural(conf, 'staðfestur', 'staðfestir') + ' á staðnum.' : 'Enginn dvalarstaður er valinn.',
      a: '<button type="button" class="btn s" data-act="goplaces">Opna staði</button>' });
    steps.push({ n: 'Fara yfir listann, flokk fyrir flokk', done: app > 0 && a.unknown === 0,
      t: seen + ' af ' + app + ' atriðum yfirfarin á þrepinu ' + VB.TIERS[hz - 1].n + '.' + (next ? ' Næsti flokkur: ' + next.c.n + ', ' + next.n + ' ' + VB.plural(next.n, 'óyfirfarið', 'óyfirfarin') + '.' : ''),
      a: next ? '<button type="button" class="btn s" data-act="cat" data-v="' + next.c.id + '">Opna: ' + esc(next.c.n) + '</button>' : '<a class="btn s" href="#listinn">Opna listann</a>' });
    steps.push({ n: 'Telja birgðir á hverjum stað', done: cmp.length > 0 && counted === cmp.length,
      t: 'Magn er skráð á ' + counted + ' af ' + cmp.length + ' atriðum sem hafa viðmið um magn.',
      a: '<button type="button" class="btn s" data-act="count">Telja birgðir</button>' });
    steps.push({ n: 'Prófa það sem er til', done: a.have === 0 && a.ready > 0,
      t: a.have ? a.have + ' atriði ' + VB.plural(a.have, 'er til en óprófað', 'eru til en óprófuð') + '. Ekkert telst tilbúið fyrr en það er prófað.' : (a.ready ? 'Allt sem er til á þessu þrepi hefur verið prófað.' : 'Ekkert bíður prófunar enn.'),
      a: '<button type="button" class="btn s" data-act="showst" data-v="have">Sjá óprófað</button>' });
    steps.push({ n: 'Æfa rof', done: !!last, t: last ? 'Síðast æft ' + fmtDate(last) + '.' : 'Aldrei æft. Óæfð áætlun telst ekki tilbúin.', a: '<a class="btn s" href="#rof">Opna Rof</a>' });
    return steps;
  }
  function quickDoor() {
    var hz = horizon(), c = ctx(), L = qTier(hz, c), k = VB.quickCount(L.all, rawRec, c, today()), nm = TIER_LONG[hz - 1];
    return '<section class="qdoor" aria-labelledby="h-qd"><div><h2 id="h-qd">' + icon('obj-list-checks') + 'Stutta leiðin</h2><p>Gátlistinn „' + esc(nm) + '“: ' + qSum(k) + ' Einn smellur á línu og ekkert að telja.</p></div>' +
      '<div class="row"><a class="btn p" href="#gat">Opna gátlistana</a><a class="btn" href="#bok">' + icon('obj-book-open') + 'Bókin til prentunar</a><button type="button" class="btn" data-act="vmode" data-v="1">Einfalt viðmót</button></div></section>';
  }
  function vHeim() {
    var its = items(), hz = horizon(), td = today(), s = VB.summarize(its, recOf, hz, td), a = s.all, hv = haveRows(), k = { ready: 0, have: 0, partial: 0, review: 0 }, h = '';
    hv.forEach(function (x) { k[x.st]++; });
    var gaps = a.gap + a.partial, lead = needLead(), steps = guide(s), nx = -1, lh = lead.h.replace(/^Fyrst brestur: /, '');
    steps.forEach(function (x, i) { if (nx < 0 && !x.done) nx = i; });
    var ns = nx >= 0 ? steps[nx] : null;
    var nextHtml = ns ? '<h2 id="h-leid">Næsta skref: ' + esc(ns.n.charAt(0).toLowerCase() + ns.n.slice(1)) + '</h2><p>' + esc(ns.t) + '</p><div class="row">' + ns.a.replace('class="btn s"', 'class="btn s p"') + '</div>'
      : '<h2 id="h-leid">Skrefunum sex er lokið á þessu þrepi</h2><p>Lengdu þrepið eða æfðu aftur. Yfirferðardagarnir segja til um hvenær næst þarf að prófa.</p>';
    /* Hópurinn og þrepið eru alltaf val notandans. Forsíðan segir hvað er skráð og býður breytingu á sama stað. */
    h += '<section class="lead lead-find"><div><h1>Það sem er og það sem þarf</h1>' + (persons() ? isotype(household()) : '') + '<p>' + esc(persons() ? groupText(household()) : 'Hópurinn er óskráður.') + ' Þrepið er ' + esc(VB.TIERS[hz - 1].n) + ', ' + ctx().days + ' dagar.</p>' +
      (persons() ? '' : '<p class="hint">Magnið á listunum reiknast af hópnum. Það sem þú skráir er vistað hjá þér, og aðrir sem opna síðuna sjá það ekki.</p>') +
      '<div class="row"><a class="btn s' + (persons() ? '' : ' p') + '" href="#netid">' + (persons() ? 'Breyta hópi' : 'Skrá hópinn') + '</a></div></div>' +
      '<form class="find" data-form="find" role="search"><label for="find-q">Finna atriði í listanum</label><div class="find-r"><input type="search" id="find-q" name="q" autocomplete="off" placeholder="Til dæmis sía eða rafhlöður"><button class="btn p" type="submit">' + icon('action-search') + 'Leita</button></div></form></section>';
    h += quickDoor();
    h += '<section aria-label="Staðan í þremur spurningum"><div class="doors">' +
      (hv.length ? '<button type="button" class="door door-1" data-act="door" data-v="til"><span class="door-k">' + icon('nav-stock') + 'Það sem er</span><span class="door-n">' + hv.length + '</span><span class="door-t">' +
        k.ready + ' ' + VB.plural(k.ready, 'tilbúið', 'tilbúin') + ', ' + k.have + ' til en ' + VB.plural(k.have, 'óprófað', 'óprófuð') + ' og ' + k.partial + ' í vinnslu</span><span class="door-a">Opna það sem er til</span></button>'
        : '<button type="button" class="door door-1" data-act="firstcount"><span class="door-k">' + icon('nav-stock') + 'Það sem er</span><span class="door-h">Telja það sem ég á</span><span class="door-t">Ekkert talið enn. Byrjaðu á vatninu á þeim stað þar sem þú ert: talan birtist undir Til um leið og hún er skráð.</span><span class="door-a">Hefja talningu</span></button>') +
      '<button type="button" class="door" data-act="door" data-v="tharf"><span class="door-k">' + icon('mark-attention') + 'Það sem þarf</span>' + (gaps || !a.unknown ? '<span class="door-n">' + gaps + '</span><span class="door-t">' + VB.plural(gaps, 'vantar eða er í vinnslu', 'vantar eða eru í vinnslu') + '. ' + a.unknown + ' ' + VB.plural(a.unknown, 'óyfirfarið', 'óyfirfarin') + ' á þessu þrepi</span>'
        : '<span class="door-h">Engin vöntun skráð enn</span><span class="door-t">' + a.unknown + ' atriði ' + VB.plural(a.unknown, 'bíður', 'bíða') + ' yfirferðar á þessu þrepi. Óyfirfarið er óvissa, ekki vöntun.</span>') + '<span class="door-a">' + (gaps ? 'Sjá það sem vantar' : 'Fara yfir listann') + '</span></button>' +
      '<button type="button" class="door" data-act="door" data-v="brestur"><span class="door-k">' + icon('obj-gauge') + 'Hvað brestur fyrst</span><span class="door-h">' + esc(lh.charAt(0).toUpperCase() + lh.slice(1)) + '</span><span class="door-t">' + esc(lead.p) + '</span><span class="door-a">Opna greininguna</span></button></div></section>';
    h += needTubes();
    h += '<section aria-labelledby="h-leid" class="next">' + nextHtml + '<details class="vb-guide"><summary>Öll skrefin sex</summary><ol class="steps guide">' + steps.map(function (x, i) {
      return '<li data-done="' + (x.done ? 1 : 0) + '"' + (i === nx ? ' data-next="1"' : '') + '><div><h3>' + esc(x.n) + (i === nx ? ' <span class="b pr">Næsta skref</span>' : x.done ? ' <span class="b own">Lokið</span>' : '') + '</h3><p>' + esc(x.t) + '</p><div class="row">' + (i === nx ? x.a.replace('class="btn s"', 'class="btn s p"') : x.a) + '</div></div></li>';
    }).join('') + '</ol></details></section>';
    h += '<section aria-labelledby="h-flk"><div class="sec-h"><h2 id="h-flk">Flokkarnir</h2><p class="hint">Hver flokkur opnar sinn lista. Þar merkir þú við, telur og breytir. ' + esc(scopeText(hz)) + '</p></div>' + catIndex(s) + legend() + '</section>';
    h += '<section aria-labelledby="h-ann"><div class="sec-h"><h2 id="h-ann">Annað í kerfinu</h2></div><ul class="navl">' +
      [['#yfirlit', 'Staðan', 'Hve lengi hver nauðsyn dugar á hverjum stað, og það sem þarf athygli fyrst.'], ['#rof', 'Rof', 'Aðgerðablað þegar rafmagn fer, dagbók atviks og æfingar.'],
       ['#netid', 'Hópur og staðir', 'Hverjir eru í hópnum, dvalarstaðir og fólk sem má leita til.'], ['#vetur', 'Vetur', 'Jöfnuður yfir veturinn: forði, notkun og næsta vertíð.'],
       ['#innkaup', 'Innkaup', 'Áætlun úr reiknivélinni, innkaupalisti, pantanir og móttaka.'],
       ['#meira', 'Meira', 'Afrit, neyðarútgáfa, prentblöð, persónulag, verkefni fyrir Verkin og heimildir.']].map(function (x) { return '<li><a href="' + x[0] + '"><strong>' + icon(visual.nav[x[0].slice(1)] || 'flow-pack') + x[1] + '</strong><span>' + x[2] + '</span></a></li>'; }).join('') + '</ul></section>';
    return h;
  }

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
    var note = s.via === 'qty' ? qtyText(it) : (s.days ? 'Hakað við fyrir ' + dayWord(s.days) + '.' : ''), cap = amt ? VB.capNote(it, c) : '';
    return '<li class="ql" id="ql-' + id + '" data-st="' + s.st + '">' +
      '<label class="ql-l' + (amt ? ' ql-a' : '') + '"><input type="checkbox" data-chg="qk" data-id="' + id + '"' + (s.st === 'on' ? ' checked' : '') + (s.st === 'part' ? ' aria-checked="mixed"' : '') + '>' +
      '<span class="ql-art">' + (visual.picture(v[1], 'ql-p') || icon(v[0])) + '</span>' +
      '<span class="ql-t"><span class="ql-n">' + esc(it.n) + '</span>' + (note ? '<span class="ql-s">' + esc(note) + '</span>' : '') + (cap ? '<span class="ql-s ql-cap">' + esc(cap) + '</span>' : '') + '</span>' +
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

  function vGat() {
    var hz = horizon(), c = ctx(), td = today(), kind = qKind(), p = persons(), sm = simple(), h = '';
    var L = qTier(hz, c), bag = VB.quickList(QK.bag, itemById, c), car = VB.quickList(QK.car, itemById, c);
    var kT = VB.quickCount(L.all, rawRec, c, td), kB = VB.quickCount(bag, rawRec, c, td), kC = VB.quickCount(car, rawRec, c, td);
    function chip(v, label, n) { return '<button type="button" class="qchip" data-act="qlist" data-v="' + v + '" aria-pressed="' + (kind === v) + '"><span>' + label + '</span><span class="qchip-n">' + n + '</span></button>'; }
    h += '<section class="lead q-lead"><h1>Stutta leiðin</h1><p>' + (p ? '' : 'Gátlistar heimilisins fyrir rof á rafmagni, vatni og aðföngum, frá þremur dögum til heils árs. ') + 'Hakaðu við það sem er komið. Ekkert að telja og ekkert að skrifa.' +
      (p ? ' Magnið er fyrir ' + p + ' ' + VB.plural(p, 'mann', 'manns') + '. <a href="#netid">Breyta fjölda</a>' : '') + '</p>' + setupLead(p) +
      '<p class="q-asm q-plan">Áætlun úr reiknivélinni á viðbúnaður.is? <a href="#innkaup">Opna hana í Innkaupum</a></p></section>' + (hasData() ? taskCard() : '');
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
      var shown = {}; L.all.forEach(function (it) { shown[it.id] = 1; }); for (var t2 = 1; t2 < hz; t2++) qGear(t2, c).forEach(function (it) { shown[it.id] = 1; });
      if (L.first.length) h += '<div><h3 class="q-h">' + (VB.quickCount(L.first, rawRec, c, td).n === 10 ? 'Tíu atriði fyrst' : 'Byrjaðu hér') + '</h3><p class="hint">Það sem skiptir mestu. Byrjaðu hér ef tíminn er naumur.</p></div>' + qUl(L.first, c);
      h += needSection(c, shown);
      if (L.stock.length) h += '<h3 class="q-h">Birgðir í ' + dayWord(c.days) + '</h3>' + qUl(L.stock, c);
      if (L.gear.length) h += '<h3 class="q-h">Búnaður og ráðstafanir</h3>' + qUl(L.gear, c);
      h += '</section>';
    } else if (kind === 'taska') {
      h += '<section aria-labelledby="h-qt" class="stack"><div class="sec-h" style="margin:0"><h2 id="h-qt">Burðartaskan</h2><p class="hint" id="q-sum">' + qSum(kB) + ' Ein taska á hvern fullorðinn, tilbúin við útganginn.</p></div>' + qBar(kB) + qUl(bag, c) + '</section>';
    } else if (kind === 'bill') {
      h += '<section aria-labelledby="h-qt" class="stack"><div class="sec-h" style="margin:0"><h2 id="h-qt">Bíllinn</h2><p class="hint" id="q-sum">' + qSum(kC) + '</p></div>' + qBar(kC) + qUl(car, c) + '</section>';
    } else h += qReview();
    h += '<section class="q-foot stack"><div class="row"><button type="button" class="btn p" data-act="' + (S.dl === false ? 'bookview' : 'book') + '" data-v="' + (kind === 'threp' ? 't' + hz : kind) + '">' + icon('action-print') + (S.dl === false ? 'Skoða þennan lista á skjánum' : 'Sækja þennan lista til prentunar') + '</button>' +
      '<a class="btn" href="#bok">' + icon('obj-book-open') + 'Bókin öll</a></div><p class="hint">' +
      (sm ? 'Þetta er einfalda viðmótið. Í öllu kerfinu má telja magn á hverjum stað, sjá hve lengi hver nauðsyn dugar og breyta listunum. Hökin hér fylgja með. <button type="button" class="link" data-act="vmode" data-v="0">Opna allt kerfið</button>'
        : 'Hökin eru sömu færslur og í Listanum: það sem er hakað við hér stendur þar sem „Til“. <button type="button" class="link" data-act="vmode" data-v="1">Skipta í einfalt viðmót</button>') + '</p></section>';
    return h;
  }

  /* ---------- Bókin: gátlistarnir og það helsta sem þarf að kunna, á A4. Ein skrá sem opnast í vafra og prentast þaðan. ---------- */
  var BOOK_PARTS = [['tiu', 'Tíu atriði fyrst'], ['t1', 'Fyrstu þrír dagarnir'], ['t2', 'Tvær vikur'], ['t3', 'Þrír mánuðir'], ['t4', 'Ár og lengur'], ['birgdir', 'Birgðirnar'],
    ['taska', 'Burðartaskan og bíllinn'], ['yfir', 'Yfirferð tvisvar á ári'], ['rof', 'Þegar rafmagn fer'], ['folk', 'Fólkið okkar og fundarstaðir']];
  var BOOK_REFS = ['1', '2', '11', '14', '15'];
  /* Opin blöð: almennu gátlistarnir fjórir með sömu auðkennum og slóðum og á viðbúnaður.is. */
  var OPEN_PARTS = [['3-dagar', 'Fyrstu þrír dagarnir'], ['taskan', 'Burðartaskan'], ['billinn', 'Bíllinn'], ['yfirferd', 'Yfirferð tvisvar á ári']];
  function openPart(v) { return OPEN_PARTS.filter(function (x) { return x[0] === v; })[0] || null; }
  function baseById(id) { return BASE[id] || null; }
  var EFNI_V = (SEED.efni || {}).v || 'óskráð';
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
    var o = bookOpt(), us = groupUnits(), hh = household(), h = '', dl = S.dl !== false;
    h += '<section class="lead"><h1>Bókin</h1><p>Gátlistarnir og það helsta sem þarf að kunna, sett upp til prentunar á A4.' +
      (dl ? ' Bókin er sótt sem ein skrá: opnaðu hana og prentaðu, eða vistaðu hana sem PDF úr prentglugganum.' : '') + '</p></section>';
    h += '<section class="stack" aria-labelledby="h-bs"><div class="sec-h" style="margin:0"><h2 id="h-bs">' + (dl ? 'Sækja eða skoða' : 'Skoða') + '</h2></div>' +
      '<div class="row">' + (dl ? '<button type="button" class="btn p" data-act="book" data-v="">' + icon('obj-book-open') + 'Sækja bókina alla</button><button type="button" class="btn" data-act="bookview" data-v="">Skoða á skjánum</button>'
        : '<button type="button" class="btn p" data-act="bookview" data-v="">' + icon('obj-book-open') + 'Skoða bókina á skjánum</button>') + '</div>' +
      (dl ? '' : '<p class="note" id="bk-nodl">Niðurhal er ekki í boði í þessari heimsókn, til dæmis hjá gestum sem opna síðuna af deilitengli. Bókin opnast því á skjánum. Sá sem á síðuna getur sótt hana sem skrá og prentað.</p>') +
      '<p class="prose" id="bk-for">' + esc(bookFor()) + '</p>' +
      '<p class="hint">Í bókinni eru sextán blöð: forsíða með leiðbeiningum, tíu atriði fyrst, aðgerðablað þegar rafmagn fer, blað um fólkið og fundarstaðina, gátlistar fyrir þrepin fjögur, birgðirnar fyrir öll tímabilin á einu blaði, burðartaskan og bíllinn, yfirferð tvisvar á ári, og töflur um vatn, mat, gas og bruna innandyra, veiðar og lög.</p>' +
      '<h3 class="q-h">Stök blöð</h3><div class="row">' + BOOK_PARTS.map(function (x) { return '<button type="button" class="btn s" data-act="' + (dl ? 'book' : 'bookview') + '" data-v="' + x[0] + '">' + esc(x[1]) + '</button>'; }).join('') + '</div></section>';
    h += '<section class="stack" aria-labelledby="h-bo" id="bk-open"><div class="sec-h" style="margin:0"><h2 id="h-bo">Opin blöð</h2><p class="hint">Gátlistarnir fjórir eins og á viðbúnaður.is: sami texti, sama röð og efnisútgáfa ' + esc(EFNI_V) +
      '. Án haka, án fjölda, án breytinga þinna og án persónuupplýsinga, svo prenta má þau fyrir hvern sem er. Línur um börn standa með skilyrði sínu.</p></div>' +
      '<div class="row">' + OPEN_PARTS.map(function (x) { return '<button type="button" class="btn s" data-act="' + (dl ? 'book' : 'bookview') + '" data-v="' + x[0] + '">' + esc(x[1]) + '</button>'; }).join('') + '</div></section>';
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
  function bookParts(only) {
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
    /* Fyrirvarar: setningar úr texta atriðis um öryggi, skilyrði eða einkagögn. Orðréttar, á sama blaði og línan. */
    var fvs = [];
    function fvReset() { fvs = []; return ''; }
    function fvPlain(it) { return (it.fv || []).map(function (x) { return /[.!?]$/.test(x) ? x : x + '.'; }).join(' '); }
    /* Leiðrétting á öryggistexta (lr) stendur með fyrirvörunum hvar sem atriðið er prentað. */
    function fvText(it) { return fvPlain(it) + (it.lr ? ' ' + it.lr.t : ''); }
    /* Í birgðatöflum stendur fyrirvarinn í reit vörunnar: taflan er þétt og blaðið fyllt. */
    function fvInline(it) { return it && it.fv && it.fv.length ? '<span class="fvi">' + esc(fvText(it)) + '</span>' : ''; }
    function fvMark(it) { if (!it || !it.fv || !it.fv.length) return ''; fvs.push(it); return '<sup class="fvm">' + fvs.length + '</sup>'; }
    function fvBlock() {
      if (!fvs.length) return '';
      var h = '<div class="fvb"><h2>Fyrirvarar</h2><ol class="fvl">' + fvs.map(function (it, i) {
        return '<li data-fv="' + esc(it.id) + '"><b>' + (i + 1) + '</b>' + esc(fvText(it)) + '</li>';
      }).join('') + '</ol></div>';
      fvs = []; return h;
    }
    /* Birgðir eins þreps, með viðmiðinu í orðum. Notað þegar eitt þrep er prentað stakt. */
    function stockOne(t) {
      var c = C(t), list = qStock(t, c).filter(keep);
      if (!list.length) return '';
      return '<h2>Birgðir í ' + dayWord(c.days) + '</h2><table class="cl cl-r"><thead><tr><th></th><th></th><th>Vara</th><th>Viðmið</th><th class="amt">' + (n ? 'Fyrir ' + folkN : 'Fyrir okkur') + '</th></tr></thead><tbody>' +
        list.map(function (it) {
          var r = rec(it), T = VB.target(it, c, r);
          return '<tr data-id="' + esc(it.id) + '"><td class="bx">' + box(st(it, c)) + '</td><td class="art">' + art(it) + '</td><td class="nm">' + esc(it.n) + (t === 1 ? fvMark(it) : fvInline(it)) + '</td><td class="rule">' + esc(VB.targetText(it)) + '</td><td class="amt">' +
            (T != null ? esc(VB.quickQty(T, VB.unitOf(it, r))) : '<span class="fill"></span>') + '</td></tr>';
        }).join('') + '</tbody></table>';
    }
    /* Búnaður og ráðstafanir: tveir dálkar, ein lína á atriði. */
    function gearList(list, c, inl) {
      return '<ul class="gl">' + list.filter(keep).map(function (it) {
        var a = amount(it, c);
        return '<li data-id="' + esc(it.id) + '">' + box(st(it, c)) + '<span class="ga">' + art(it) + '</span><span class="gt">' + esc(it.n) + (inl ? '' : fvMark(it)) + (a ? '<b>' + esc(a) + '</b>' : '') + (inl ? fvInline(it) : '') + '</span></li>';
      }).join('') + '</ul>';
    }
    /* Þrep. Í bókinni eru birgðir allra tímabila á einu blaði, nema fyrstu þrír dagarnir bera sínar með sér.
       Stakt þrep (alone) er prentað með birgðum sínum, og á lengri þrepum fá þær eigið blað. */
    function tier(t, alone) {
      var c = C(t), withStock = alone || t === 1, split = alone && t > 1;
      var tail = (t > 1 ? 'Listarnir á undan gilda áfram.' : '') + (n ? ' Magnið er fyrir ' + folkN + '.' : '') + legend();
      function gear() { return '<h2>Búnaður og ráðstafanir</h2>' + gearList(qGear(t, c), c); }
      if (split) return '<section class="pg">' + fvReset() + head(TIER_PIC[t - 1], TIER_LONG[t - 1], TIER_LEDE[t - 1]) + stockOne(t) + (tail ? '<p class="sm">' + tail + '</p>' : '') + fvBlock() + '</section>' +
        '<section class="pg">' + fvReset() + head(TIER_PIC[t - 1], TIER_LONG[t - 1], '') + gear() + (tail ? '<p class="sm">' + tail + '</p>' : '') + fvBlock() + '</section>';
      return '<section class="pg">' + fvReset() + head(TIER_PIC[t - 1], TIER_LONG[t - 1], TIER_LEDE[t - 1]) + (withStock ? stockOne(t) : '') + gear() +
        '<p class="sm">' + (alone ? '' : t === 1 ? 'Birgðir fyrir lengri tímabil eru á næsta blaði, „Birgðirnar“. ' : 'Birgðir fyrir þetta tímabil eru á blaðinu „Birgðirnar“. ') + tail + '</p>' + fvBlock() + '</section>';
    }
    /* Fyrirvarar sem standa ekki þegar í ábendingunni bætast aftan við hana. */
    function withFv(h, it) {
      var add = (it.fv || []).map(function (x) { return /[.!?]$/.test(x) ? x : x + '.'; }).filter(function (x) { return h.indexOf(x) < 0; });
      return (h + (h && add.length ? ' ' : '') + add.join(' ')).trim();
    }
    /* Tíu atriði fyrst: blaðið sem dugar þegar tíminn er naumur. */
    function ten() {
      var c = C(1), hint = {};
      (QK.first || []).forEach(function (x) { hint[x.id] = x.h; });
      var list = VB.quickList(qFirstIds(), itemById, c).filter(keep);
      return '<section class="pg">' + head('shelter', 'Tíu atriði fyrst', 'Það sem skiptir mestu fyrstu þrjá dagana. Byrjaðu hér ef tíminn er naumur.') +
        '<ul class="ten">' + list.map(function (it) {
          var r = rec(it), T = VB.target(it, c, r), a = T != null ? VB.quickQty(T, VB.unitOf(it, r)) : '', sub = (T == null && it.q ? VB.targetText(it) + '. ' : '') + withFv(hint[it.id] || '', it);
          return '<li data-id="' + esc(it.id) + '">' + box(st(it, c)) + '<span class="tp">' + art(it, 'tpp') + '</span><span class="tt"><strong>' + esc(it.n) + '</strong>' + (sub ? '<span>' + esc(sub) + '</span>' : '') + '</span>' + (a ? '<b>' + esc(a) + '</b>' : '') + '</li>';
        }).join('') + '</ul>' +
        '<p class="sm">' + (n ? 'Vatnið er fyrir ' + folkN + ' í þrjá daga. ' : '') + 'Gátlistinn „Fyrstu þrír dagarnir“ tekur við af þessu blaði.' + legend() + '</p></section>';
    }
    /* Birgðirnar: það sem eyðist á dag, öll tímabilin á einu blaði. */
    function stockAll() {
      var list = VB.quickList(QK.stock, itemById, C(4)).filter(keep), caps = []; fvReset();
      var rows = list.map(function (it) {
        var r = rec(it), cells = '';
        if (it.q && it.q[4]) caps.push(it.n + ': mest ' + dayWord(it.q[4]));
        for (var t = 1; t <= 4; t++) {
          if (it.t > t) { cells += '<td class="sx"></td>'; continue; }
          var c = C(t), T = VB.target(it, c, r), q = T != null ? VB.quickQty(T, VB.unitOf(it, r)) : '', k = q.indexOf(' ');
          cells += '<td class="sc"><span class="scw">' + box(st(it, c)) + (q ? '<span><b>' + esc(k < 0 ? q : q.slice(0, k)) + '</b>' + (k < 0 ? '' : ' ' + esc(q.slice(k + 1))) + '</span>' : '') + '</span></td>';
        }
        return '<tr data-id="' + esc(it.id) + '"><td class="art">' + art(it) + '</td><td class="nm">' + esc(it.n) + fvInline(it) + '</td>' + (n ? '' : '<td class="rule">' + esc(VB.targetText(it)) + '</td>') + cells + '</tr>';
      }).join('');
      return '<section class="pg">' + head('food', 'Birgðirnar', n ? 'Það sem eyðist á hverjum degi, fyrir ' + folkN + '. Hakaðu við hvert tímabil þegar magnið er komið.'
        : 'Það sem eyðist á hverjum degi. Margfaldaðu viðmiðið með fjöldanum og dögunum, og hakaðu við hvert tímabil þegar magnið er komið.') +
        '<table class="cl sm4' + (n ? '' : ' sm4-0') + '"><thead><tr><th></th><th>Vara</th>' + (n ? '' : '<th>Viðmið</th>') + TIER_SHORT.map(function (x) { return '<th class="sc">' + x + '</th>'; }).join('') + '</tr></thead><tbody>' + rows + '</tbody></table>' +
        '<p class="sm">' + (n ? 'Reiknað úr viðmiðum listans á dag, og börn teljast að hluta í mat. ' : '') + 'Grár reitur: varan bætist við á lengra tímabili. ' +
        (caps.length ? esc(caps.join('. ')) + '.' : '') + legend() + '</p>' + fvBlock() + '</section>';
    }
    function bagcar() {
      var c = C(1);
      return '<section class="pg">' + fvReset() + head('backpack', 'Burðartaskan', 'Ein taska á hvern fullorðinn, tilbúin við útganginn. Taskan er skilin eftir ef hún tefur brottför við beina hættu.') + gearList(VB.quickList(QK.bag, itemById, c), c, true) +
        '<div class="hd hd2">' + pic('transport', 'hp') + '<div><h1>Bíllinn</h1></div></div>' + gearList(VB.quickList(QK.car, itemById, c), c, true) +
        (n || o.marks ? '<p class="sm">' + (n ? 'Magnið er fyrir ' + folkN + '.' : '') + legend() + '</p>' : '') + fvBlock() + '</section>';
    }
    function review(lines) {
      var cols = 4, hd = '', bx = '', notes = '';
      for (var i = 0; i < cols; i++) { hd += '<th class="rd"><span class="fill"></span></th>'; bx += '<td class="rd">' + box('off') + '</td>'; }
      for (var j = 0; j < (lines || 3); j++) notes += '<div class="ln"></div>';
      return '<section class="pg">' + head('tools', 'Yfirferð tvisvar á ári', 'Vor og haust. Skrifið dagsetninguna efst í dálkinn og hakið við hverja línu. Ein yfirferð heldur öllu við.') +
        '<table class="cl rv"><thead><tr><th></th><th>Dagsetning</th>' + hd + '</tr></thead><tbody>' + QK.review.map(function (x) {
          return '<tr data-id="' + esc(x.id) + '"><td class="art">' + (pic(visual.cat(x.c)[1], 'bp') || sectionIcon(x.c)) + '</td><td class="nm"><strong>' + esc(x.n) + '</strong><br>' + esc(x.d) + '</td>' + bx + '</tr>';
        }).join('') + '</tbody></table><div class="nl"><h2>Það sem þarf að bæta fyrir næstu yfirferð</h2>' + notes + '</div></section>';
    }
    /* Opin blöð: almennu gátlistarnir eins og á viðbúnaður.is. Grunnlistinn eins og hann er gefinn út, ekki breytingar notandans:
       engin hök, enginn fjöldi og engar persónuupplýsingar. Barnalínur standa með skilyrði sínu. Röð og texti eru þau sömu og í
       listauppskriftinni, og hver lína ber auðkenni sitt (data-id) svo bera megi blaðið saman við vef og prentskjal. */
    function openRow(it, hint) {
      var kids = !VB.quickList([it.id], baseById, { ad: 1, ch: 0 }).length, fv = withFv(hint || '', it);
      return '<li data-id="' + esc(it.id) + '">' + box('off') + '<span class="oa">' + art(it) + '</span><span class="ot"><strong>' + esc(it.n) + '</strong>' +
        (it.q ? '<span>' + esc(dot(VB.targetText(it))) + '</span>' : '') + (kids ? '<span class="oc">Aðeins ef börn eru í hópnum.</span>' : '') +
        (fv ? '<span>' + esc(fv) + '</span>' : '') + (it.lr ? '<span class="olr">' + esc(it.lr.t) + '</span>' : '') + '</span></li>';
    }
    function openUl(list, hint) { return '<ul class="ol">' + list.map(function (it) { return openRow(it, hint && hint[it.id]); }).join('') + '</ul>'; }
    function openMeta(qty) {
      return '<p class="ometa">Opið blað með sama texta og sömu röð og á viðbúnaður.is. Efnisútgáfa ' + esc(EFNI_V) + ', prentað ' + esc(fmtDate(td)) + ' úr Viðbúnaðarkerfinu ' + VB.VERSION +
        '.' + (qty ? ' Hvert heimili reiknar sitt magn af viðmiðinu á mann.' : '') + ' Opinber fyrirmæli ganga alltaf fyrir. Neyðarnúmer: 112.</p>';
    }
    function openSheet(slug) {
      var c = { days: 3 };
      if (slug === 'yfirferd') return review(2).replace(/<\/section>$/, openMeta(false) + '</section>');
      if (slug === 'taskan') return '<section class="pg">' + head('backpack', 'Burðartaskan', 'Ein taska á hvern fullorðinn, tilbúin við útganginn.') + openUl(VB.quickList(QK.bag, baseById, c)) + openMeta(true) + '</section>';
      if (slug === 'billinn') return '<section class="pg">' + head('transport', 'Bíllinn', '') + openUl(VB.quickList(QK.car, baseById, c)) + openMeta(true) + '</section>';
      var L = VB.quickLines(QK, baseById, 1, c), hint = {};
      (QK.first || []).forEach(function (x) { hint[x.id] = x.h; });
      return '<section class="pg">' + head(TIER_PIC[0], TIER_LONG[0], TIER_LEDE[0]) +
        '<h2>Tíu atriði fyrst</h2><p class="oi">Það sem skiptir mestu. Byrjaðu hér ef tíminn er naumur.</p>' + openUl(L.first, hint) +
        '<h2>Birgðir í ' + dayWord(c.days) + '</h2>' + openUl(L.stock) + '<h2>Búnaður og ráðstafanir</h2>' + openUl(L.gear) + openMeta(true) + '</section>';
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
        '<p class="cv-meta">' + grp + 'Prentað ' + esc(fmtDate(td)) + ' úr Viðbúnaðarkerfinu ' + VB.VERSION + ', efnisútgáfa ' + esc(EFNI_V) + '. Nýjasta útgáfan: viðbúnaður.is.</p>' +
        '<p class="cv-meta">Opinber fyrirmæli ganga alltaf fyrir þessari bók. Neyðarnúmer: 112.</p></section>';
    }
    var body = '', title = 'Viðbúnaðarbókin', m = /^t([1-4])$/.exec(only || ''), op = openPart(only);
    if (op) { body = openSheet(op[0]); title = op[1] + ', opið blað'; }
    else if (m) { body = tier(+m[1], true); title = TIER_LONG[+m[1] - 1]; }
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
        '@page{size:A4;margin:14mm 14mm 17mm;@bottom-left{content:"' + (op ? op[1] + ', opið blað' : 'Viðbúnaðarbókin') + ', efnisútgáfa ' + EFNI_V + '";font:9pt ' + ff + ';color:#555}@bottom-right{content:counter(page);font:9pt ' + ff + ';color:#555}}',
        '*{box-sizing:border-box}html{-webkit-print-color-adjust:exact;print-color-adjust:exact}body{margin:0;background:#fff;color:#111;font:11pt/1.4 ' + ff + ';font-variant-numeric:tabular-nums}',
        'h1{font-size:24pt;line-height:1.1;font-weight:800;letter-spacing:-.01em;margin:0}h2{font-size:13pt;font-weight:700;margin:5mm 0 1.5mm;break-after:avoid}p{margin:0 0 2mm}',
        '.pg{break-after:page}.pg:last-of-type{break-after:auto}',
        '.hd{display:flex;align-items:center;gap:5mm;border-bottom:1.6pt solid #111;padding-bottom:3mm;margin-bottom:3mm}.hd p{margin:1.5mm 0 0;color:#333;max-width:140mm}.hd2{margin-top:8mm}.hd2 h1{font-size:18pt}',
        '.vb-p{display:inline-block;flex:none;background:center/contain no-repeat}.hp{width:19mm;height:19mm}.hd2 .hp{width:14mm;height:14mm}.bp{width:7.5mm;height:7.5mm;display:block}',
        '.vb-defs{position:absolute;width:0;height:0;overflow:hidden}.vb-i{display:block;width:5.5mm;height:5.5mm;fill:none;stroke:#111;stroke-width:1.8;stroke-linecap:round;stroke-linejoin:round}',
        'table{width:100%;border-collapse:collapse}tr{break-inside:avoid}th{text-align:left;font-weight:700}',
        '.cl td,.cl th{padding:1.5mm 1.5mm;border-bottom:.5pt solid #8a9499;vertical-align:middle}.cl thead th{font-size:9pt;color:#444;border-bottom:.9pt solid #111;padding-top:0}',
        '.cl .bx{width:9mm}.cl .art{width:10.5mm}.cl .rule{width:50mm;font-size:9.5pt;color:#333}.cl .amt{width:34mm;text-align:right;font-weight:700;white-space:nowrap}',
        '.cl-r td{padding:.95mm 1.5mm}.cl-r .bp,.sm4 .bp{width:6.4mm;height:6.4mm}.cl-r .art,.sm4 .art{width:9.4mm}',
        '.box{display:inline-block;width:5.4mm;height:5.4mm;border:1.2pt solid #111;border-radius:1mm;background:#fff;vertical-align:middle;flex:none}',
        '.box.on{background:#0D5C7A url("data:image/svg+xml,%3Csvg xmlns=%27http://www.w3.org/2000/svg%27 viewBox=%270 0 24 24%27%3E%3Cpath d=%27M5 12.5l4.5 4.5L19 7.5%27 fill=%27none%27 stroke=%27%23fff%27 stroke-width=%273.4%27 stroke-linecap=%27round%27 stroke-linejoin=%27round%27/%3E%3C/svg%3E") center/82% no-repeat;border-color:#0D5C7A}',
        '.box.part{background:linear-gradient(to top,#0D5C7A 50%,#fff 50%)}',
        '.fill{display:inline-block;width:24mm;border-bottom:.8pt solid #111;height:5mm}',
        /* búnaður í tveimur dálkum */
        '.gl{columns:2;column-gap:9mm;list-style:none;margin:0;padding:0;border-top:.9pt solid #111}',
        '.fvm{font-size:7.5pt;font-weight:700;margin-left:.8mm;vertical-align:super;line-height:0}.fvb{margin-top:3mm;break-inside:avoid}.fvi{display:block;font-size:9.5pt;line-height:1.25;color:#333;margin-top:.5mm}.fvb h2{margin-top:2mm}',
        '.fvl{columns:2;column-gap:9mm;margin:0;padding:0;list-style:none;font-size:10pt;line-height:1.3}.fvl li{break-inside:avoid;margin:0 0 1.4mm;padding-left:6.5mm;text-indent:-6.5mm}.fvl b{display:inline-block;width:6.5mm;text-indent:0}',
        '.gl li{display:flex;align-items:flex-start;gap:2.6mm;padding:1.45mm 0;border-bottom:.5pt solid #8a9499;break-inside:avoid}.gl .box{margin-top:.9mm}',
        '.ga{flex:none;width:7.5mm;height:7.5mm;display:grid;place-items:center}.gt{flex:1;min-width:0;font-size:10.5pt;line-height:1.3;padding-top:1.1mm}.gt b{display:block;font-size:9.5pt}',
        /* tíu atriði fyrst */
        '.ten{list-style:none;margin:0;padding:0}.ten li{display:flex;align-items:center;gap:5mm;padding:2.5mm 0;border-bottom:.6pt solid #8a9499;break-inside:avoid}',
        '.ten .box{width:8mm;height:8mm;border-width:1.5pt;border-radius:1.4mm}.tp{flex:none;width:15mm;height:15mm;display:grid;place-items:center}.tpp{width:15mm;height:15mm;display:block}.tp .vb-i{width:9mm;height:9mm}',
        '.tt{flex:1;min-width:0}.tt strong{display:block;font-size:13.5pt;line-height:1.2}.tt span{display:block;font-size:10pt;line-height:1.3;color:#333;margin-top:.8mm}.ten b{flex:none;font-size:14pt;white-space:nowrap}',
        /* birgðirnar: öll tímabilin */
        '.sm4 td,.sm4 th{padding:.85mm 1.5mm}.sm4 .nm{font-size:10.5pt;line-height:1.22}.sm4 .rule{width:47mm;font-size:9pt}.sm4 thead th.sc{color:#111;font-size:10pt}',
        '.sm4 .sc,.sm4 .sx{width:28mm;border-left:.5pt solid #8a9499}.sm4-0 .sc,.sm4-0 .sx{width:15mm}.sx{background:#e6ebe8}',
        '.scw{display:flex;align-items:center;gap:1.6mm}.scw .box{width:4.4mm;height:4.4mm;border-width:1pt}.scw span{font-size:8.5pt;line-height:1.15}.scw b{font-size:10.5pt}',
        '.rv .rd{width:17mm;text-align:center}.rv thead .fill{width:14mm}.rv td{padding:1.7mm 1.5mm}.rv .nm{font-size:10pt}.rv .nm strong{font-size:11pt}.nl{break-inside:avoid;margin-top:5mm}.nl h2{margin-top:0}.nl .ln{height:9.5mm}',
        '.warn{border:1.4pt solid #BF3A1C;border-left-width:5pt;padding:2.5mm 3.5mm;margin:0 0 3mm}',
        /* opin blöð */
        '.ol{list-style:none;margin:0 0 1mm;padding:0;border-top:.9pt solid #111}.ol li{display:flex;align-items:flex-start;gap:3mm;padding:1.5mm 0;border-bottom:.5pt solid #8a9499;break-inside:avoid}',
        '.ol .box{margin-top:.7mm}.oa{flex:none;width:7.5mm;height:7.5mm;display:grid;place-items:center}.ot{flex:1;min-width:0;line-height:1.3}.ot strong{display:block;font-size:11pt}',
        '.ot span{display:block;font-size:9.5pt;line-height:1.28;color:#333;margin-top:.4mm}.ot .oc{color:#111;font-weight:700}.ot .olr{color:#111;border-left:2pt solid #BF3A1C;padding-left:2mm}',
        '.oi{font-size:10pt;color:#333;margin:0 0 1.5mm}.ometa{font-size:9pt;color:#333;margin-top:4mm}',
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
      return { title: title, font: font, css: css + picCss(Object.keys(used)), body: body, date: td };
    });
  }
  function buildBook(only) {
    return bookParts(only).then(function (b) {
      return '<!DOCTYPE html>\n<html lang="is">\n<head>\n<meta charset="utf-8">\n<meta name="viewport" content="width=device-width, initial-scale=1">\n<title>' + esc(b.title) + ', ' + stamp() + '</title>\n<style>' + b.font + b.css +
        '</style>\n</head>\n<body data-efni="' + esc(EFNI_V) + '">\n' + visual.sprite + '\n<div class="bar"><button type="button" onclick="window.print()">Prenta</button><span>' + esc(b.title) + '. Prentað úr Viðbúnaðarkerfinu ' + esc(fmtDate(b.date)) + '. Veldu A4 í prentglugganum.</span></div>\n' + b.body + '\n</body>\n</html>\n';
    });
  }

  /* ---------- Bókin á skjánum: sömu blöð og í skránni, sýnd í skuggatré svo stílar bókarinnar og kerfisins rekist ekki á.
     Fyrir þá sem geta ekki sótt skrár, til dæmis gesti á deilitengli, og til að skoða áður en prentað er. ---------- */
  var NO_DL = 'Niðurhal er ekki í boði í þessari heimsókn, svo þetta er sýnt hér á skjánum.';
  var BOOK_PAGE_PX = 794;                                   /* A4 á breidd, 210 mm á 96 dílum á tommu */
  var BOOK_SCREEN_CSS = ':host{display:block}.bkroot{width:210mm;margin:0;color:#111;text-align:left;font:11pt/1.4 "Atkinson Hyperlegible Next",Arial,Helvetica,sans-serif;font-variant-numeric:tabular-nums}' +
    '.bkroot .pg{width:210mm;max-width:none;min-height:297mm;margin:0 0 6mm;padding:14mm;background:#fff;box-shadow:0 1px 6px rgba(0,0,0,.25)}.bkroot .pg:last-of-type{margin-bottom:0}.bkroot .cover{min-height:297mm}';
  function noDownload(code) { return code === 'unavailable' || code === 'not_granted' || code === 'capability_disabled' || code === 'capability_removed' || code === 'host_unavailable'; }
  function showBook(only, note) {
    var from = document.activeElement;
    return bookParts(only).then(function (b) {
      closeBook();
      var ov = document.createElement('div');
      ov.id = 'bookview'; ov.setAttribute('role', 'dialog'); ov.setAttribute('aria-modal', 'true'); ov.setAttribute('aria-label', b.title + ', á skjánum');
      ov.innerHTML = '<div class="bv-bar"><strong class="bv-t"></strong><span class="bv-n"></span><button type="button" class="btn s" data-act="bookzoom" aria-pressed="false" hidden>Stærra</button>' +
        '<button type="button" class="btn p" data-act="bookclose">Loka</button></div><div class="bv-scroll" tabindex="0" aria-label="Blöð bókarinnar"><div class="bv-host"></div></div>';
      ov.querySelector('.bv-t').textContent = b.title;
      ov.querySelector('.bv-n').textContent = note || (S.dl === false ? 'Svona prentast þetta á A4. Niðurhal er ekki í boði í þessari heimsókn.' : 'Svona prentast þetta á A4. Til að prenta er skráin sótt.');
      document.body.appendChild(ov);
      var host = ov.querySelector('.bv-host'), root = host.attachShadow ? host.attachShadow({ mode: 'open' }) : host;
      root.innerHTML = '<style>' + b.css + BOOK_SCREEN_CSS + '</style><div class="bkroot" data-efni="' + esc(EFNI_V) + '">' + visual.sprite + b.body + '</div>';
      if (window.VB_I18N) VB_I18N.apply(root);                                /* skuggarót: fylgist ekki með sjálfkrafa */
      S.ui.bvFocus = from; S.ui.bvZoom = false;
      document.documentElement.classList.add('bv-open');
      fitBook();
      ov.querySelector('[data-act="bookclose"]').focus();
    });
  }
  /* Blaðið er fellt að breidd skjásins. Á mjóum skjá má stækka í fulla stærð og skruna til hliðar. */
  function fitBook() {
    var ov = byId('bookview'); if (!ov) return;
    var host = ov.querySelector('.bv-host'), sc = ov.querySelector('.bv-scroll'), el = (host.shadowRoot || host).querySelector('.bkroot'), zb = ov.querySelector('[data-act="bookzoom"]');
    var fit = Math.min(1, (sc.clientWidth - 16) / BOOK_PAGE_PX), z = S.ui.bvZoom ? 1 : fit;
    zb.hidden = fit > 0.92;
    if (zb.hidden) z = fit;
    el.style.zoom = z;
    host.style.width = Math.ceil(BOOK_PAGE_PX * z) + 'px';
  }
  function closeBook() {
    var ov = byId('bookview'); if (!ov) return;
    ov.remove(); document.documentElement.classList.remove('bv-open');
    var f = S.ui.bvFocus; S.ui.bvFocus = null;
    if (f && f.focus && document.contains(f)) f.focus();
  }
  /* Lyklaborð í bókinni: Esc lokar, og Tab fer ekki út fyrir hana á meðan hún er opin. */
  function bookKeys(e) {
    var ov = byId('bookview'); if (!ov) return;
    if (e.key === 'Escape') { e.preventDefault(); closeBook(); return; }
    if (e.key !== 'Tab') return;
    var f = [].filter.call(ov.querySelectorAll('button, [tabindex="0"]'), function (x) { return !x.hidden; }), i = f.indexOf(document.activeElement);
    if (e.shiftKey && i <= 0) { e.preventDefault(); f[f.length - 1].focus(); }
    else if (!e.shiftKey && (i < 0 || i === f.length - 1)) { e.preventDefault(); f[0].focus(); }
  }

  /* ---------- Yfirlit ---------- */
  function dot(s) { return /\.$/.test(s) ? s : s + '.'; }
  function glyph(st) { return '<span class="g s-' + st + '" aria-hidden="true"></span>'; }
  function itemIcon(it) { return icon(visual.item(it)[0]); }
  /* Myndreitur atriðis: myndin ef hún er til, annars táknið. Stöðumerkið situr á horninu. */
  function tile(it, st) {
    var v = visual.item(it);
    return '<span class="tile">' + (visual.picture(v[1], 'tile-p') || icon(v[0])) + (st ? glyph(st) : '') + '</span>';
  }
  function typeIcon(k) { return visual.types[k] ? icon(visual.types[k]) : ''; }
  function tierIcon(t) { return visual.tiers[t - 1] ? icon(visual.tiers[t - 1]) : ''; }
  function catArt(c, cls) { return visual.picture(visual.cat(c)[1], cls) || sectionIcon(c); }
  function placeArt(id, cls) { var v = visual.place(id); return visual.picture(v[1], cls) || icon(v[0]); }
  /* Hópurinn sem myndtákn, eitt á mann. Þeir sem þurfa aðstoð eru í öðrum lit og laus pláss eru dauf. Textinn við hliðina segir það sama. */
  function isotype(h) {
    var ad = VB.num(h.own), ch = VB.num(h.ch), as = Math.min(ad, VB.num(h.as)), rs = VB.num(h.rs), i, o = '';
    if (!visual.people.ad || !(ad + ch) || ad + ch + rs > 48) return '';
    for (i = 0; i < ad - as; i++) o += '<span class="iso-p">' + icon(visual.people.ad) + '</span>';
    for (i = 0; i < as; i++) o += '<span class="iso-p iso-as">' + icon(visual.people.ad) + '</span>';
    for (i = 0; i < ch; i++) o += '<span class="iso-p iso-ch">' + icon(visual.people.ch) + '</span>';
    for (i = 0; i < rs; i++) o += '<span class="iso-p iso-rs">' + icon(visual.people.ad) + '</span>';
    return '<div class="iso" aria-hidden="true">' + o + '</div>';
  }
  function sectionIcon(c) { return icon(visual.cat(c)[0]); }
  function scopeText(hz) { return hz === 1 ? 'Fyrsta þrepið.' : 'Þrepið ' + VB.TIERS[hz - 1].n + ' nær líka yfir þau sem á undan koma.'; }
  /* ---------- Hvað brestur fyrst? ---------- */
  /* Karfan: það sem fæst ef öll viðmið þrepsins um mat eru fyllt, borið saman við reikniviðmiðið. Reiknað úr listanum hverju sinni. */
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
  function needDef(id) { var d = SEED.needs || []; for (var i = 0; i < d.length; i++) if (d[i].id === id) return d[i]; return {}; }
  function needRows(pid) { return VB.needOrder(VB.needsAt(SEED.needs || [], items(), rawRec, ctx(), pid, today())); }
  function needWhen(x) { return x.st === 'none' ? 'vantar frá fyrsta degi' : 'þrýtur á degi ' + (Math.floor(x.days) + 1); }
  /* gone: dagar sem liðnir eru af rofi. Þá sýnir merkið hvað er eftir. */
  function needTag(x, H, gone) {
    if (x.st === 'none') return 'vantar';
    if (x.st === 'unknown') return 'óvíst';
    if (x.st === 'untested') return x.id === 'vatn' ? 'óstaðfest' : 'óprófað';
    if (x.st === 'ok') return 'nær ' + H + ' dögum';
    if (gone == null) return 'dagur ' + (Math.floor(x.days) + 1);
    var left = Math.floor(x.days - Math.floor(gone));   /* heilir dagar sem liðnir eru dragast frá */
    return left > 0 ? left + ' ' + VB.plural(left, 'dagur eftir', 'dagar eftir') : 'þrotið';
  }
  function needPct(x, H) { return x.st === 'ok' ? 100 : x.days ? Math.max(3, Math.min(100, Math.round(x.days / H * 100))) : 0; }
  function needKey(pid, id) { return pid + '|' + id; }
  /* Atriðin sem ráða mati á einni nauðsyn á einum stað. Það sem hefur viðmið um magn er talið beint á staðinn, annað er merkt á spjaldi. */
  function needPanel(d, pid) {
    var td = today(), h = '', x = needRows(pid).filter(function (r) { return r.id === d.id; })[0];
    if (d.mode === 'water') h += '<div class="wbx" id="wb-' + esc(pid) + '">' + waterBal(x) + '</div>';
    /* Vatn: tölurnar sem ráða koma fyrst (geymt, ból, afköst), þá aðferðirnar níu og loks það sem styður. */
    var ord = { store: 0, src: 1, cap: 2, meth: 3, sup: 4 };
    VB.needParts(d, items(), rawRec).sort(function (a, b) { return d.mode === 'water' ? ord[a.role] - ord[b.role] : 0; }).forEach(function (p) {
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
  /* plain: línurnar opna flokkinn í talningu, eins og í atviki. Annars opnast spjald með atriðunum sem ráða. */
  function needList(pid, gone, plain) {
    var H = ctx().days, p = esc(pid);
    return '<ul class="needs">' + needRows(pid).map(function (x) {
      var d = needDef(x.id), id = esc(x.id), open = !plain && S.ui.need === needKey(pid, x.id);
      var nv = visual.need(x.id), inner = '<span class="need-n">' + (visual.picture(nv[1], 'need-art') || icon(nv[0])) + '<span>' + esc(x.n) + '</span></span><span class="need-bar" aria-hidden="true"><span style="width:' + needPct(x, H) + '%"></span></span>' +
        '<span class="need-d">' + esc(needTag(x, H, gone)) + '</span><span class="need-t">' + esc(x.t) + '</span>';
      if (plain) return '<li class="need n-' + x.st + '"><button type="button" class="need-b" data-act="needgo" data-c="' + (d.c || 0) + '" data-p="' + p + '">' + inner + '</button></li>';
      return '<li class="need n-' + x.st + '" id="need-' + p + '-' + id + '"><button type="button" class="need-b" id="nb-' + p + '-' + id + '" data-act="need" data-id="' + id + '" data-p="' + p + '" aria-expanded="' + open + '" aria-controls="np-' + p + '-' + id + '">' + inner + '</button>' +
        '<div class="need-items" id="np-' + p + '-' + id + '"' + (open ? '' : ' hidden') + '>' + (open ? needPanel(d, pid) : '') + '</div></li>';
    }).join('') + '</ul>';
  }
  /* Eftir breytingu á atriði uppfærast línurnar í greiningunni án þess að opið spjald lokist eða röðin breytist. */
  function patchNeeds() {
    var H = ctx().days;
    stayPlaces().forEach(function (p) {
      needRows(p.id).forEach(function (x) {
        var li = byId('need-' + p.id + '-' + x.id), b = li && li.querySelector('.need-b'); if (!b) return;
        li.className = 'need n-' + x.st;
        b.querySelector('.need-bar > span').style.width = needPct(x, H) + '%';
        b.querySelector('.need-d').textContent = needTag(x, H);
        b.querySelector('.need-t').textContent = x.t;
        if (x.id === 'vatn') { var wb = byId('wb-' + p.id); if (wb) wb.innerHTML = waterBal(x); }
      });
    });
    var ld = byId('need-lead'), l = needLead();
    if (ld) { ld.querySelector('h1').textContent = l.h; ld.querySelector('p').textContent = l.p; }
  }
  /* Forsíðan: ein súla fyrir hverja nauðsyn. Sá dvalarstaður ræður þar sem hún stendur verst. */
  function needWorst() {
    var worst = {};
    stayPlaces().forEach(function (p) {
      needRows(p.id).forEach(function (x) {
        var w = worst[x.id];
        if (!w || NEED_W[x.st] < NEED_W[w.x.st] || (NEED_W[x.st] === NEED_W[w.x.st] && (x.days || 0) < (w.x.days || 0))) worst[x.id] = { x: x, p: p };
      });
    });
    return (SEED.needs || []).filter(function (d) { return worst[d.id]; }).map(function (d) { return worst[d.id]; });
  }
  function needTubes() {
    var H = ctx().days, many = stayPlaces().length > 1, rows = persons() ? needWorst() : [];
    if (!rows.length || rows.every(function (w) { return w.x.st === 'unknown'; })) return '';       /* ótalið er ekki núll: engar tómar súlur */
    return '<section aria-labelledby="h-nt"><div class="sec-h"><h2 id="h-nt">Nauðsynjarnar</h2><p class="hint">Hve lengi hver þeirra dugar af ' + H + ' dögum' + (many ? ', á þeim stað þar sem hún stendur verst' : '') + '. Veldu súlu til að sjá atriðin sem ráða og telja þau.</p></div><div class="ntubes">' +
      rows.map(function (w) {
        var x = w.x, v = visual.need(x.id), pct = needPct(x, H), tag = needTag(x, H), nm = NEED_SHORT[x.id] || x.n;
        return '<button type="button" class="ntube n-' + x.st + '" data-act="needopen" data-id="' + esc(x.id) + '" data-p="' + esc(w.p.id) + '" aria-label="' + esc(x.n + ': ' + tag + (many ? ', ' + w.p.n : '') + '. ' + x.t) + '">' +
          '<span class="tube" aria-hidden="true"><span class="seg" style="flex-grow:' + pct + '"></span><span class="seg-e" style="flex-grow:' + (100 - pct) + '"></span></span>' +
          (visual.picture(v[1], 'ntube-p') || '<span class="ntube-p ntube-i">' + icon(v[0]) + '</span>') +
          '<span class="ntube-n">' + esc(nm) + '</span><span class="ntube-d">' + esc(tag) + '</span>' + (many ? '<span class="ntube-w">' + esc(w.p.n) + '</span>' : '') + '</button>';
      }).join('') + '</div></section>';
  }
  function needLead() {
    var H = ctx().days, sp = stayPlaces(), worst = null, wp = null, unk = 0, known = 0, tested = 0;
    if (!persons()) return { h: 'Skráðu fjölda í hópnum.', p: 'Þá reiknar kerfið hve lengi vatn, matur og aðrar nauðsynjar duga á hverjum stað.', a: '<a class="btn p" href="#netid">Skrá hópinn</a>' };
    if (!sp.length) return { h: 'Enginn dvalarstaður er valinn.', p: 'Merktu undir Hópur á hvaða stöðum hópurinn dvelur í rofi.', a: '<a class="btn p" href="#netid">Opna hóp og staði</a>' };
    sp.forEach(function (p) {
      var rows = needRows(p.id), f = VB.firstFail(rows);
      rows.forEach(function (x) { if (x.st === 'unknown' || x.st === 'untested') { unk++; if(x.st === 'untested') tested++; } else known++; });
      if (f && (!worst || f.days < worst.days)) { worst = f; wp = p; }
    });
    var count = '<button type="button" class="btn p" data-act="count">Telja birgðir</button>';
    if (worst) return { h: 'Fyrst brestur: ' + worst.n.charAt(0).toLowerCase() + worst.n.slice(1), p: wp.n + ': ' + needWhen(worst) + (worst.st === 'none' ? '. ' : ' af ' + H + '. ') + worst.t, a: count };
    if (!known && !tested) return { h: 'Ekkert er talið enn.', p: 'Kerfið segir ekki hvað brestur fyrst fyrr en birgðir og búnaður eru talin á hverjum stað. Byrjaðu á vatni, mat og hita.', a: count };
    if (unk) return { h: 'Engin þekkt þurrð, en ' + unk + ' ' + VB.plural(unk, 'nauðsyn er óviss.', 'nauðsynjar eru óvissar.'), p: 'Ótalið er óvissa, ekki öryggi.', a: count };
    return { h: 'Reiknuðu nauðsynjarnar ná ' + H + ' dögum.', p: 'Miðað við skráðar forsendur á dvalarstöðum. Heilsa og mönnun þarfnast sérmats. Yfirferðardagarnir ráða því hvenær staðan fellur.', a: '' };
  }
  function splitLab() {
    var h = household(), guests = S.ui.guests, draft = S.ui.split || {}, placesById = {};
    places().forEach(function (p) { placesById[p.id]=p.n; });
    if (!placesById.A || !placesById.B) return '';
    function input(id,label,max) {
      return '<div class="f"><label for="ab-'+id+'">'+label+'</label><input id="ab-'+id+'" type="number" min="0" step="1" max="'+max+'" value="'+esc(draft[id] == null ? '' : draft[id])+'"></div>';
    }
    var fields = '<div class="fields"><div class="f"><label for="ab-guests">Fullorðnir gestir í æfingu</label><input id="ab-guests" type="number" min="0" step="1" value="'+esc(guests == null ? '' : guests)+'"></div>'+
      input('ad','Fullorðnir úr hópnum á A',h.own)+input('ch','Börn úr hópnum á A',VB.num(h.ch))+
      input('ga','Gestir á A',guests == null ? 999 : guests)+'</div>';
    var output = '', result = S.ui.splitResult;
    if (result && result.adults===h.own && result.kids===VB.num(h.ch)) {
      output = ['A','B'].map(function(pid) {
        var group=result[pid], c=ctx(); c.ad=group.ad; c.ch=group.ch;
        var rows = (c.ad+c.ch) ? VB.needOrder(VB.needsAt(SEED.needs,items(),rawRec,c,pid,today())) : [];
        return '<div><h3>' + esc(placesById[pid]) + ': ' + c.ad + ' ' + VB.plural(c.ad, 'fullorðinn', 'fullorðnir') + ' og ' + c.ch + ' ' + VB.plural(c.ch, 'barn', 'börn') + '</h3>' +
          (rows.length ? '<ul class="vb-ab-rows">'+rows.map(function(x){return '<li><span>'+esc(x.n)+'</span><strong>'+esc(needTag(x,c.days))+'</strong></li>';}).join('')+'</ul>' : '<p>Enginn dvelur hér í æfingunni.</p>')+'</div>';
      }).join('');
    }
    return '<section id="ab-lab"><details class="vb-guide"'+(S.ui.labOpen?' open':'')+'><summary>'+icon('place-route')+'Æfing með hóp á A og B</summary><p>Hvað ef hópurinn skiptist? Veldu fjölda gesta og hverjir dvelja á A. Aðrir dvelja á B. Niðurstaðan gildir fyrir valið þrep og er ekki vistuð: talning og skráning hópsins haldast óbreytt. Eigin vikunotkun á atriði gildir fyrir allan hópinn og skiptist ekki milli staða, svo hana þarf að meta sér fyrir hvorn stað.</p>'+
      (h.own+VB.num(h.ch)>0 ? fields+'<button type="button" class="btn p" data-act="splitcalc">Reikna æfingu</button><p role="status" id="ab-msg">'+esc(S.ui.labMsg||'')+'</p><div class="vb-ab-result">'+output+'</div>' : '<a href="#netid">Skrá hópinn til að reikna æfingu</a>')+'</details></section>';
  }
  function needsSection() {
    var hz = horizon(), H = ctx().days, sp = stayPlaces(), n = persons();
    if (!n || !sp.length) return '';
    var who = 'Miðað við að allur hópurinn, ' + n + ' alls, dvelji hér í ' + H + ' daga.';
    return '<section aria-labelledby="h-n" id="need-sec"><div class="sec-h"><h2 id="h-n">Hve lengi dugar hver nauðsyn?</h2><p class="hint">Þrepið ' + esc(VB.TIERS[hz - 1].n) + '. Hver staður er metinn eins og allur hópurinn dvelji þar, og aðeins það sem er talið, nýtanlegt og skráð á staðinn telst með. Veldu línu til að sjá atriðin sem ráða og telja þau.</p></div>' +
      '<div class="need-ps">' + sp.map(function (p) { return '<div class="need-p"><h3>' + placeArt(p.id, 'h-art s') + esc(p.n) + '</h3><p class="need-ctx">' + esc(who) + '</p>' + needList(p.id) + '</div>'; }).join('') + '</div>' +
      '<p class="hint need-note">Heilsa, umönnun og hver getur leyst hvern af fá ekki dagatölu og þarf að meta sér. Sami forði í tveimur nauðsynjum, til dæmis viður í hitun og eldun, er ein birgðatala: dagarnir gilda þá um notin saman.</p></section>';
  }
  function gauge(c, k) {
    var app = k.total - k.na, segs = '';
    VB.STATUS_ORDER.forEach(function (st) { if (k[st]) segs += '<span class="seg s-' + st + '" style="flex-grow:' + k[st] + '"></span>'; });
    var label = c.n + ': ' + k.ready + ' af ' + app + ' tilbúin' + (k.gap ? ', ' + k.gap + ' ' + VB.plural(k.gap, 'gat', 'göt') : '') + (k.unknown ? ', ' + k.unknown + ' óyfirfarin' : '') + '. Opna í listanum.';
    return '<button type="button" class="gauge" data-act="cat" data-v="' + c.id + '" aria-label="' + esc(label) + '"><span class="tube">' + segs + '</span><span class="gl">' + catArt(c.id, 'gl-art') + '<span>' + esc(c.short) + '</span></span><span class="gn">' + k.ready + '/' + app + '</span></button>';
  }
  function legend() {
    return '<p class="legend">' + ['ready', 'have', 'partial', 'review', 'gap', 'unknown'].map(function (st) { return '<span>' + glyph(st) + VB.STATUS[st] + '</span>'; }).join('') + '</p>';
  }
  function vYfirlit() {
    var its = items(), hz = horizon(), td = today(), s = VB.summarize(its, recOf, hz, td), att = VB.attention(s.rows), lead = needLead(), h = '';
    h += '<section class="lead" id="need-lead"><h1>' + esc(lead.h) + '</h1><p>' + esc(lead.p) + '</p>' + (lead.a ? '<div class="row" style="margin-top:14px">' + lead.a + '</div>' : '') + '</section>';
    h += needsSection();
    h += '<section aria-labelledby="h-g"><div class="sec-h"><h2 id="h-g">Staðan eftir þörfum</h2><p class="hint">' + esc(scopeText(hz)) + ' Hvert rör fyllist eftir því sem atriði eru staðfest.</p></div><div class="gauges">';
    cats().forEach(function (c) { h += gauge(c, s.byCat[c.id] || { total: 0, na: 0, ready: 0 }); });
    h += '</div>' + legend() + '</section>';

    h += '<div class="cols"><section aria-labelledby="h-a"><div class="sec-h"><h2 id="h-a">Þetta þarf athygli fyrst</h2></div>';
    if (att.length) {
      h += '<ol class="attn">' + att.slice(0, 8).map(function (r) {
        return '<li><button type="button" data-act="goto" data-id="' + esc(r.it.id) + '">' + tile(r.it, r.st) + '<span><span class="t">' + esc(r.it.n) + '</span><span class="m">' + (r.pr ? '<span class="b pr">Forgangur ' + r.pr + '</span> ' : '') + '<span class="st">' + esc(stName(r.it, r.st)) + '</span>' + esc(catName(r.it.c) + ', ' + VB.TIERS[r.it.t - 1].n) + '</span></span></button></li>';
      }).join('') + '</ol>';
      if (att.length > 8) h += '<p class="hint" style="margin-top:10px">Og ' + (att.length - 8) + ' til viðbótar í listanum.</p>';
    } else {
      h += '<p class="prose">Ekkert gat er skráð. ' + (s.all.unknown ? s.all.unknown + ' atriði eru óyfirfarin á þessu þrepi, svo það segir lítið enn.' : 'Haltu yfirferðardögunum við.') + '</p>';
    }
    h += '<p style="margin-top:14px"><a class="btn p" href="#listinn">Opna listann</a></p></section>';

    h += '<section aria-label="Reiknað úr skráðum gögnum" class="stack" style="gap:0">';
    var w = VB.waterDays(its, recOf, persons(), td, { store: drinkStore() }), ms = VB.methods(its, recOf, td);
    var rd = ms.filter(function (m) { return m.rank === 2; }), hv = ms.filter(function (m) { return m.rank === 1; });
    function names(a) { return a.map(function (m) { return m.n; }).join(', '); }
    h += '<div class="fact"><h3>Vatn: frá bóli að glasi</h3><div class="chain">' +
      VB.chain(its, recOf, hz, td, 1, groupsOf(1)).map(function (g) {
        var app = g.k.total - g.k.na, segs = '';
        VB.STATUS_ORDER.forEach(function (st) { if (g.k[st]) segs += '<span class="seg s-' + st + '" style="flex-grow:' + g.k[st] + '"></span>'; });
        return '<button type="button" class="gauge" data-act="sub" data-c="1" data-g="' + g.id + '" aria-label="' + esc(g.n + ': ' + g.k.ready + ' af ' + app + ' tilbúin. Opna í listanum.') + '"><span class="tube">' + segs + '</span><span class="gl">' + esc(g.short) + '</span><span class="gn">' + g.k.ready + '/' + app + '</span></button>';
      }).join('') + '</div>';
    h += '<p>' + rd.length + ' af ' + ms.length + ' aðferðum til að gera vatn drykkjarhæft ' + VB.plural(rd.length, 'er tilbúin', 'eru tilbúnar') + (rd.length ? ': ' + esc(names(rd)) : '') + '.' + (hv.length ? ' Til en óprófað: ' + esc(names(hv)) + '.' : '') + '</p>';
    if (!persons()) h += '<p>Skráðu fjölda í heimilinu undir <a href="#netid">Hópur</a> svo hægt sé að reikna dagsþörf og birgðadaga.</p>';
    else {
      h += '<p>Dagsþörf með matargerð og hreinlæti: ' + persons() + ' × 15 L = <strong>' + VB.fmtNum(persons() * 15) + ' L á dag</strong> (Sphere).</p>';
      h += waterFact(w);
    }
    h += '</div>';

    var cmp = VB.compare(its, rawRec, ctx(), hz, td).filter(function (x) { return x.T != null && x.st !== 'na'; });
    var counted = cmp.filter(function (x) { return x.q != null; }), met = counted.filter(function (x) { return x.use >= x.T; });
    var kcd = VB.kcalDay(ctx()), fd = VB.foodDays(its, rawRec, eaters(), kcd), kids = VB.num(household().ch);
    h += '<div class="fact"><h3>Birgðir á móti viðmiði</h3>';
    if (!persons()) h += '<p>Viðmiðin margfaldast með fjölda í hópnum. Skráðu hann undir <a href="#netid">Hópur</a>.</p>';
    h += '<p>Magn er skráð á ' + counted.length + ' af ' + cmp.length + ' atriðum sem hafa viðmið um magn. ' + met.length + ' ' + VB.plural(met.length, 'nær', 'ná') + ' viðmiðinu.</p>';
    if (fd.counted) h += '<p><strong>Skráð orka og reiknaðir dagar.</strong> Nýtanlegur geymslumatur á öllum stöðum gefur um ' + VB.fmtNum(Math.round(fd.kcal / 1000) * 1000, 0) + ' kcal' +
      (fd.days != null ? ' og dugar hópnum í <strong class="big-i">' + VB.fmtNum(Math.floor(fd.days), 0) + ' ' + VB.plural(Math.floor(fd.days), 'dag', 'daga') + '</strong> miðað við ' + VB.fmtQty(kcd) + ' kcal á fullorðinn á dag' +
        (kcd === VB.KCAL_DAY ? ', reikniviðmið fyrir heilt þýði en ekki mælda þörf ykkar' : ', reikniviðmið heimilisins') +
        (kcd < VB.KCAL_WORK ? ', eða ' + VB.fmtNum(Math.floor(fd.days * kcd / VB.KCAL_WORK), 0) + ' við erfiðisvinnu í kulda (3.000 kcal).' : '.') +
        (kids ? ' Barn telst ' + VB.fmtQty(VB.childFactor(ctx())) + ' af fullorðnum.' : '') : '.') +
      (fd.lost ? ' Um ' + VB.fmtNum(Math.round(fd.lost / 100) * 100, 0) + ' kcal eru skráðar en merktar ónothæfar og teljast ekki með.' : '') + '</p>';
    if (persons()) h += '<p id="basket-line"><strong>Birgðamarkmið þrepsins.</strong> ' + esc(basketText(VB.basket(its, ctx(), hz, rawRec), kcd)) + ' <a href="#netid">Breyta reikniviðmiði</a></p>';
    h += '<p class="row"><a href="#til">Sjá allt sem er til</a><button type="button" class="link" data-act="count">Telja birgðir</button></p></div>';

    var ppl = people(), missing = VB.ROLES.filter(function (r) { return !ppl.some(function (p) { return (p.roles || []).indexOf(r.id) >= 0; }); });
    h += '<div class="fact"><h3>Mannafli í netinu</h3>';
    if (persons()) h += '<p>' + esc(groupText(household())) + '</p>';
    if (!ppl.length) h += '<p>Enginn er skráður enn. Byrjaðu á þeim heimilum sem þú myndir leita til fyrst.</p>';
    else if (missing.length) h += '<p>' + ppl.length + ' á skrá. Ómönnuð hlutverk: ' + esc(missing.map(function (r) { return r.n.toLowerCase(); }).join(', ')) + '.</p>';
    else h += '<p>' + ppl.length + ' á skrá og einhver í hverju hlutverki. Athugaðu hvort staðfestingarnar eru nýlegar.</p>';
    h += '<p><a href="#netid">Opna hóp og staði</a></p></div>';

    var lb = prefs().bk;
    h += '<div class="fact"><h3>Afrit</h3><p>' + (lb ? 'Síðasta afrit var sótt ' + esc(fmtDate(lb)) + '.' : 'Ekkert afrit hefur verið sótt.') + ' Neyðarútgáfa og prentblöð eru undir <a href="#meira">Meira</a>.</p></div>';
    h += '</section></div>';
    return h;
  }

  /* ---------- Listinn ---------- */
  function matches(it, st) {
    var f = S.f;
    if (f.cat > 0 && it.c !== f.cat) return false;
    if (f.type && it.k !== f.type) return false;
    if (f.st) { if (f.st === 'gap') { if (st !== 'gap' && st !== 'partial') return false; } else if (st !== f.st) return false; }
    if (f.pr) { var pr = VB.prOf(rawRec(it)); if (f.pr === 'any' ? !pr : pr !== +f.pr) return false; }
    if (f.q) { var q = f.q.toLowerCase(); if ((it.n + ' ' + it.id + ' ' + it.m + ' ' + it.v).toLowerCase().indexOf(q) < 0) return false; }
    return true;
  }
  function stateText(it, r, st) {
    var mk = VB.markOf(r);
    if (st === 'gap' && mk === 'u') return 'Ónothæft';
    if (st === 'ready') return 'Tilbúið' + (r.pd ? ', ' + VB.TYPES[it.k].done.toLowerCase() + ' ' + fmtDate(r.pd) : '');
    if (st === 'review' && mk === 'v') return 'Þarf yfirferð, yfirferðardagur er liðinn';
    return stName(it, st);
  }
  function stName(it, st) {
    if (st === 'gap' && VB.markOf(recOf(it)) === 'u') return 'Ónothæft';
    if (st !== 'partial') return VB.STATUS[st];
    var raw = rawRec(it);
    return (raw && VB.qtyOf(raw) != null && !raw.ov) ? 'Til að hluta' : 'Í vinnslu';
  }
  /* Hvar atriðið er: magn eftir stöðum, eða staðurinn sem valinn var. */
  function whereText(it) {
    var raw = rawRec(it); if (!raw) return '';
    var pq = VB.placeQty(raw), un = VB.unitOf(it, raw), parts = [];
    places().forEach(function (p) { if (VB.num(pq[p.id]) > 0) parts.push(p.n + ' ' + VB.fmtQty(VB.num(pq[p.id])) + (un ? ' ' + un : '')); });
    return parts.join(', ');
  }
  function amounts(it) { var r = rawRec(it); return { r: r, T: VB.target(it, ctx(), r), q: VB.qtyOf(r), use: VB.usableQty(r), un: VB.unitOf(it, r) }; }
  /* Talið, nýtanlegt og það sem vantar upp á viðmið, í orðum. Skráð magn stendur þótt það sé merkt ónothæft, en telst þá ekki. */
  function qtyText(it) {
    var a = amounts(it), u = a.un ? ' ' + a.un : '', tr = transit(it.id), way = tr ? ', ' + VB.fmtQty(tr) + ' á leiðinni' : '';
    if (it.pp) return whereText(it);
    var use = (a.q != null && a.use < a.q) ? ', nýtanlegt ' + VB.fmtQty(a.use) : '';
    if (a.T != null) {
      if (a.q == null) return 'Viðmið ' + VB.fmtQty(a.T) + u + (a.r && VB.num(a.r.sd) > 0 && VB.markOf(a.r) !== 'n' ? ', hakað við fyrir ' + dayWord(VB.num(a.r.sd)) : '');
      var miss = Math.round((a.T - a.use) * 100) / 100;
      if (miss <= 0) return 'Talið ' + VB.fmtQty(a.q) + u + use + ', viðmið ' + VB.fmtQty(a.T) + way;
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
  function prBadge(it) { var pr = VB.prOf(rawRec(it)); return pr ? '<span class="b pr">Forgangur ' + pr + '</span>' : ''; }
  function itemHtml(it, st, hl) {
    var r = recOf(it) || VB.blankRec(), mk = VB.markOf(r), open = !!S.open[it.id], id = esc(it.id);
    hl = hl || 'h3';
    function b(v, label) { return '<button type="button" data-act="mark" data-id="' + id + '" data-v="' + v + '" aria-pressed="' + (mk === v) + '">' + esc(label) + '</button>'; }
    return '<article class="item" id="it-' + id + '">' +
      '<div class="item-head">' + tile(it, st) + '<div><' + hl + ' class="it-n">' + esc(it.n) + '</' + hl + '><p class="meta">' +
      '<span class="state">' + esc(stateText(it, r, st)) + '</span><span class="qty">' + esc(qtyText(it)) + '</span>' +
      '<span class="b b-t">' + tierIcon(it.t) + esc(VB.TIERS[it.t - 1].n) + '</span><span class="b b-k">' + typeIcon(it.k) + esc(it.k) + '</span>' +
      (it.own ? '<span class="b own">Eigið atriði</span>' : '') + '<span class="edb">' + (it.ed ? '<span class="b own">Breytt</span>' : '') + '</span><span class="prb">' + prBadge(it) + '</span>' +
      '<span class="item-acts"><button type="button" class="link more" data-act="toggle" data-id="' + id + '" aria-expanded="' + open + '" aria-controls="d-' + id + '">' + (open ? 'Loka' : 'Nánar og magn') + '</button>' +
      '<button type="button" class="link more" data-act="edit" data-id="' + id + '">Breyta</button></span></p></div></div>' +
      '<div class="marks" role="group" aria-label="Staða: ' + esc(it.n) + '">' + b('m', 'Vantar') + b('p', 'Í vinnslu') + b('h', 'Til') + b('v', VB.TYPES[it.k].done) + '</div>' +
      '<div class="detail" id="d-' + id + '"' + (open ? '' : ' hidden') + '>' + (open ? detailHtml(it) : '') + '</div></article>';
  }
  /* Allt á atriðinu er breytanlegt: heiti, skýring, sannprófun, flokkur, þrep, tegund og viðmið. Breytingarnar eru geymdar hjá notandanum. */
  var PER_OPTS = [['', 'Ekkert viðmið'], ['h', 'Á heimili'], ['p', 'Á mann'], ['a', 'Á fullorðinn'], ['b', 'Á barn'], ['hd', 'Á heimili á dag'], ['pd', 'Á mann á dag'], ['ad', 'Á fullorðinn á dag'], ['bd', 'Á barn á dag'], ['ed', 'Matur á fullorðinn á dag, barn telst hluti']];
  function groupOpts(c, g) { return opt('', 'Enginn undirflokkur', g || '') + groupsOf(c).map(function (x) { return opt(x.id, x.n, g || ''); }).join(''); }
  function editHtml(it) {
    var id = esc(it.id), q = it.q || [], at = 'data-chg="edit" data-id="' + id + '" data-f=';
    function fld(f, label, html, cls) { return '<div class="f' + (cls || '') + '"><label for="' + f + '-' + id + '">' + label + '</label>' + html + '</div>'; }
    return '<details class="edt" data-id="' + id + '"' + (S.ui.edit === it.id ? ' open' : '') + '><summary>Breyta atriðinu</summary><div class="fields">' +
      fld('en', 'Heiti', '<input type="text" maxlength="160" id="en-' + id + '" ' + at + '"n" value="' + esc(it.n) + '">', ' wide') +
      fld('em', 'Viðmið eða skýring', '<textarea maxlength="600" id="em-' + id + '" ' + at + '"m">' + esc(it.m || '') + '</textarea>', ' wide') +
      fld('ev', 'Sannprófun: hvernig er þetta staðfest?', '<textarea maxlength="600" id="ev-' + id + '" ' + at + '"v">' + esc(it.v || '') + '</textarea>', ' wide') +
      fld('ec', 'Flokkur', '<select id="ec-' + id + '" ' + at + '"c">' + cats().map(function (c) { return opt(c.id, c.n, it.c); }).join('') + '</select>') +
      fld('eg', 'Undirflokkur', '<select id="eg-' + id + '" ' + at + '"g">' + groupOpts(it.c, it.g) + '</select>') +
      fld('et', 'Þrep', '<select id="et-' + id + '" ' + at + '"t">' + VB.TIERS.map(function (t) { return opt(t.id, t.n, it.t); }).join('') + '</select>') +
      fld('ek', 'Tegund', '<select id="ek-' + id + '" ' + at + '"k">' + VB.TYPE_ORDER.map(function (t) { return opt(t, t, it.k); }).join('') + '</select>') +
      fld('eq', 'Viðmið um magn', '<input type="number" inputmode="decimal" step="any" min="0" id="eq-' + id + '" ' + at + '"q" value="' + (q.length ? esc(q[0]) : '') + '">') +
      fld('ep', 'Á hvern', '<select id="ep-' + id + '" ' + at + '"q">' + PER_OPTS.map(function (o) { return opt(o[0], o[1], q[1] || ''); }).join('') + '</select>') +
      fld('eu', 'Eining', '<input type="text" maxlength="12" list="units" id="eu-' + id + '" ' + at + '"q" value="' + esc(q[2] || '') + '">') +
      (it.c === 2 && it.k === 'Birgðir' ? fld('ekc', 'Orka í einingu (kcal)', '<input type="number" inputmode="numeric" step="any" min="0" id="ekc-' + id + '" ' + at + '"kc" value="' + (it.kc ? esc(it.kc) : '') + '">') : '') +
      '</div><p class="hint">Hver reitur vistast þegar þú ferð úr honum. Breytingarnar gilda aðeins hjá þér' + (it.own ? '.' : ', og upprunalegi textinn geymist.') + '</p>' +
      (it.ed && !it.own ? '<div class="row"><button type="button" class="btn s" data-act="editreset" data-id="' + id + '">Endurstilla í upprunalegt</button></div>' : '') + '</details>';
  }
  /* Lýsingin efst í nánari upplýsingum. Teiknuð upp á nýtt þegar eigið viðmið eða vikunotkun breytist. */
  function specHtml(it) {
    var raw = rawRec(it) || VB.blankRec(), id = esc(it.id), h = '<dl class="spec">' + (it.lr ? '<div class="lr"><dt>Leiðrétting</dt><dd>' + esc(it.lr.t) + '</dd></div>' : '');
    var un = VB.unitOf(it, raw), T = VB.target(it, ctx(), raw), own = raw.tq != null && raw.tq !== '', wk = VB.num(raw.wk) > 0;
    var mine = own ? 'Þitt viðmið: ' + esc(dot(VB.fmtQty(VB.num(raw.tq)) + ' ' + un)) : wk ? 'Úr vikunotkun ykkar, ' + esc(VB.fmtQty(VB.num(raw.wk)) + ' ' + un) + ' á viku' + (VB.sepUses(raw) > 1 ? ' í hvort um sig' : '') + ': ' + esc(VB.fmtQty(T) + ' ' + un) + ' á þessu þrepi.' : '';
    if (it.q) h += '<div><dt>Viðmið um magn</dt><dd>' + esc(dot(VB.targetText(it))) + ' ' + (it.q[1] === 'ed' ? 'Barn telst ' + esc(VB.fmtQty(VB.childFactor(ctx()))) + ' af fullorðnum. ' : '') +
      (mine || (T != null ? 'Fyrir hópinn á þessu þrepi: ' + esc(dot(VB.fmtQty(T) + ' ' + un)) : 'Skráðu fjölda í hópnum undir <a href="#netid">Hópur</a> til að fá heildartölu.')) + '</dd></div>';
    else if (mine) h += '<div><dt>Viðmið um magn</dt><dd>' + mine + '</dd></div>';
    if (it.m) h += '<div><dt>' + (it.v || it.own ? 'Viðmið' : 'Skýring') + '</dt><dd>' + esc(it.m) + '</dd></div>';
    return h + '</dl>';
  }
  function specMore(it) {
    var id = esc(it.id), h = '<dl class="spec-m">';
    if (it.v) h += '<div><dt>Sannprófun</dt><dd>' + esc(it.v) + '</dd></div>';
    h += '<div><dt>Sönnun sem þarf</dt><dd>' + esc(VB.TYPES[it.k].proof) + '</dd></div>';
    if (it.s && it.s.length) h += '<div><dt>Stoð</dt><dd>' + esc(it.s.map(function (c) { return SRC[c] || c; }).join(', ')) + '. <a href="#meira">Heimildir</a></dd></div>';
    return h + '<div><dt>Auðkenni</dt><dd>' + id + '</dd></div></dl>';
  }
  function detailHtml(it) {
    var r = recOf(it) || VB.blankRec(), raw = rawRec(it) || VB.blankRec(), mk = VB.markOf(r), id = esc(it.id), h = '<div class="vb-spec">' + visual.picture(visual.item(it)[1], 'vb-detail-art') + specHtml(it) +
      '<details class="spec-d" data-id="' + id + '"' + (S.ui.spec === it.id ? ' open' : '') + '><summary>Sannprófun og heimildir</summary>' + specMore(it) + '</details></div>';
    var pq = VB.placeQty(raw), un = VB.unitOf(it, raw), own = raw.tq != null && raw.tq !== '', wk = VB.num(raw.wk) > 0;
    function fld(f, label, html) { return '<div class="f"><label for="' + f + '-' + id + '">' + label + '</label>' + html + '</div>'; }
    function x(v, label) { return '<button type="button" class="btn s" data-act="mark" data-id="' + id + '" data-v="' + v + '" aria-pressed="' + (mk === v) + '">' + label + '</button>'; }
    var cnt = countable(it) || VB.qtyOf(raw) != null;
    if (cnt) h += '<div class="qsum" id="qs-' + id + '">' + qsumHtml(it) + '</div><fieldset class="pq"><legend>' + (it.pp ? 'Á hverjum stað fyrir sig' : 'Talið, eftir stöðum') + (un ? ' (' + esc(un) + ')' : '') + '</legend>' + places().map(function (p) {
      var pid = esc(p.id), bad = !!(raw.bp && raw.bp[p.id]);
      return '<div class="f"><label for="qp-' + id + '-' + pid + '">' + esc(p.n) + '</label><input type="number" inputmode="decimal" step="any" min="0" id="qp-' + id + '-' + pid + '" data-chg="qp" data-id="' + id + '" data-p="' + pid + '" value="' + (pq[p.id] == null ? '' : esc(pq[p.id])) + '">' +
        (it.pp ? '<label class="ppl"' + (VB.num(pq[p.id]) > 0 ? '' : ' hidden') + '><input type="checkbox" data-chg="ppv" data-id="' + id + '" data-p="' + pid + '"' + (raw.vp && raw.vp[p.id] ? ' checked' : '') + '>Staðfest hér</label>'
          : '<label class="badl"' + (VB.num(pq[p.id]) > 0 || bad ? '' : ' hidden') + '><input type="checkbox" data-chg="bad" data-id="' + id + '" data-p="' + pid + '"' + (bad ? ' checked' : '') + '>Ónothæft hér</label>') + '</div>';
    }).join('') + '</fieldset>' + (it.pp ? '<p class="hint">Skráðu tölu á þann stað sem hún á við og staðfestu hvern stað fyrir sig. Tölurnar leggjast ekki saman milli staða, staðfesting á einum stað gildir ekki á öðrum, og ný tala er óstaðfest þar til hún er staðfest.</p>' : '');
    if (VB.qtyOf(raw) > 0 && places().length > 1 && !it.pp) {
      var from = places().filter(function (p) { return VB.num(pq[p.id]) > 0; });
      h += '<details class="mvd"><summary>' + icon('place-route') + 'Flytja milli staða</summary><div class="fields">' +
        fld('mf', 'Frá', '<select id="mf-' + id + '">' + from.map(function (p) { return opt(p.id, p.n + ' (' + VB.fmtQty(VB.num(pq[p.id])) + ')', from[0].id); }).join('') + '</select>') +
        fld('mt', 'Til', '<select id="mt-' + id + '">' + places().map(function (p) { return opt(p.id, p.n, from[0].id === 'B' ? 'A' : 'B'); }).join('') + '</select>') +
        fld('mq', 'Magn' + (un ? ' (' + esc(un) + ')' : ''), '<input type="number" inputmode="decimal" step="any" min="0" id="mq-' + id + '">') +
        '<div class="f" style="align-self:end"><button type="button" class="btn s" data-act="mvsend" data-id="' + id + '">' + icon('flow-dispatch') + 'Senda af stað</button></div></div>' +
        '<p class="hint">Magnið fer af upprunastaðnum strax og telst á leiðinni þar til móttaka er skráð undir Til.</p></details>';
    }
    /* Opið þegar eitthvað er skráð þar, og á birgðum án viðmiðs: þar ræður vikunotkunin því hve lengi þær duga. */
    var xo = !(S.ui.extraShut && S.ui.extraShut[it.id]) && (S.ui.extra === it.id || own || wk || !!VB.prOf(raw) || !!raw.rv || !!raw.nt || (it.k === 'Birgðir' && !it.q));
    h += '<details class="vb-extra" data-id="' + id + '"' + (xo ? ' open' : '') + '><summary>Eigin viðmið, notkun og athugasemdir</summary><div class="fields">';
    if (cnt && !it.q && !it.un) h += fld('un', 'Eining', '<input type="text" id="un-' + id + '" list="units" data-chg="field" data-id="' + id + '" data-f="un" value="' + esc(raw.un) + '">');
    if (cnt && !it.pp) h += fld('tq', 'Mitt viðmið' + (un ? ' (' + esc(un) + ')' : ''), '<input type="number" inputmode="decimal" step="any" min="0" id="tq-' + id + '" data-chg="field" data-id="' + id + '" data-f="tq" value="' + (own ? esc(raw.tq) : '') + '">');
    if (it.k === 'Birgðir') h += fld('wk', 'Notkun okkar á viku' + (un ? ' (' + esc(un) + ')' : ''), '<input type="number" inputmode="decimal" step="any" min="0" id="wk-' + id + '" data-chg="field" data-id="' + id + '" data-f="wk" value="' + (wk ? esc(raw.wk) : '') + '">');
    var fu = fuelUses(it.id);
    if (fu.length > 1) h += fld('sh', 'Vikunotkunin nær yfir', '<select id="sh-' + id + '" data-chg="field" data-id="' + id + '" data-f="sh">' +
      opt('', 'Allt saman: sama keyrsla (' + fu.map(function (d) { return (NEED_SHORT[d.id] || d.n).toLowerCase(); }).join(' og ') + ')', VB.sepUses(raw) > 1 ? fu.length : '') +
      opt(fu.length, 'Hvort um sig: aðskilin not, eyðslan leggst saman', VB.sepUses(raw) > 1 ? fu.length : '') + '</select>');
    h += fld('pr', 'Forgangur', '<select id="pr-' + id + '" data-chg="field" data-id="' + id + '" data-f="pr">' + opt('', 'Enginn', VB.prOf(raw) || '') + opt(1, '1, brýnast', VB.prOf(raw)) + opt(2, '2', VB.prOf(raw)) + opt(3, '3', VB.prOf(raw)) + '</select>');
    h += fld('rv', 'Næsta yfirferð', '<input type="date" id="rv-' + id + '" data-chg="field" data-id="' + id + '" data-f="rv" value="' + esc(raw.rv || '') + '">');
    h += '<div class="f wide"><label for="nt-' + id + '">Athugasemd</label><textarea id="nt-' + id + '" data-chg="field" data-id="' + id + '" data-f="nt">' + esc(raw.nt) + '</textarea></div></div>';
    h += '</details>';
    if (!cnt) h += '<div class="fields"><div class="f" style="grid-column:span 2"><label for="pl-' + id + '">Staður</label><select id="pl-' + id + '" data-chg="pl" data-id="' + id + '" data-keep="1">' + opt('', 'Óstaðsett', raw.pl) + places().map(function (p) { return opt(p.id, p.n, raw.pl); }).join('') + '</select></div></div>';
    h += '<div class="row">' + x('x', 'Á ekki við') + x('u', cnt && !it.pp ? 'Allt ónothæft' : 'Ónothæft') + (it.pp ? '' : x('r', 'Þarf yfirferð')) + '<button type="button" class="btn s" data-act="mark" data-id="' + id + '" data-v="n">Hreinsa stöðu</button>' +
      (it.own ? '<button type="button" class="btn s d" data-act="delitem" data-id="' + id + '">Eyða atriði</button>' : '') + '</div>';
    return h + editHtml(it);
  }
  function refTable(r) {
    var c = r.cols || ['Aðferð', 'Hvað hún gerir', 'Takmörk'];
    return '<div class="scroll"><table class="tbl ref-t"><thead><tr>' + c.map(function (x) { return '<th scope="col">' + esc(x) + '</th>'; }).join('') + '</tr></thead><tbody>' +
      r.rows.map(function (x) { return '<tr><th scope="row">' + esc(x.n) + '</th><td>' + esc(x.a) + '</td><td>' + esc(x.l) + '</td></tr>'; }).join('') + '</tbody></table></div>';
  }
  function refHtml(c) {
    var r = SEED.ref && SEED.ref[c];
    if (!r) return '';
    return '<details class="ref"' + (S.ui.refOpen ? ' open' : '') + '><summary>' + esc(r.title) + '</summary>' + refTable(r) + (+c === 2 ? basketTable() : '') + '<p class="hint">' + esc(r.note) + ' <a href="#meira">Heimildir</a></p></details>';
  }
  /* Talning: aðeins það sem hægt er að telja. Áætlanir og færni eru merktar í hinum hamnum. */
  function countable(it) { return !!it.q || !!it.un || it.k === 'Birgðir' || it.k === 'Búnaður'; }
  function countPlace() { var p = places(), id = S.ui.cpl; for (var i = 0; i < p.length; i++) if (p[i].id === id) return id; return p.length ? p[0].id : 'A'; }
  function countRow(it, st, place) {
    var id = esc(it.id), a = amounts(it), pl = place || countPlace(), pq = VB.placeQty(a.r);
    return '<div class="crow' + (it.pp ? ' crow-pp' : '') + '" id="it-' + id + '">' + tile(it, st) + '<label class="cn" for="c-' + id + '"><span class="cn-n">' + esc(it.n) + '</span><span class="qty">' + esc(qtyText(it)) + '</span></label>' +
      '<span class="cq"><input type="number" inputmode="decimal" step="any" min="0" id="c-' + id + '" data-chg="qp" data-id="' + id + '" data-p="' + esc(pl) + '" value="' + (pq[pl] == null ? '' : esc(pq[pl])) + '"><span class="cu">' + esc(a.un) + '</span></span>' +
      (it.pp ? '<button type="button" class="btn s cm" data-act="ppv" data-id="' + id + '" data-p="' + esc(pl) + '" aria-pressed="' + !!(a.r && a.r.vp && a.r.vp[pl]) + '"' + (VB.num(pq[pl]) > 0 ? '' : ' disabled') + '>Staðfest hér</button>' : '') + '</div>';
  }
  function tubeSegs(k) { var s = ''; VB.STATUS_ORDER.forEach(function (st) { if (k[st]) s += '<span class="seg s-' + st + '" style="flex-grow:' + k[st] + '"></span>'; }); return s; }
  function catIndex(s) {
    return '<div class="cidx">' + cats().map(function (c) {
      var k = VB.assign({ total: 0, na: 0, ready: 0, have: 0, review: 0, gap: 0, partial: 0, unknown: 0 }, s.byCat[c.id] || {}), til = k.ready + k.have + k.review;
      return '<button type="button" class="cidx-b" data-act="cat" data-v="' + c.id + '"><span class="cidx-n">' + visual.picture(visual.cat(c.id)[1],'vb-cat-art') + esc(c.n) + '</span><span class="tube">' + tubeSegs(k) + '</span>' +
        '<span class="cidx-m">' + til + ' til' + (k.partial ? ', ' + k.partial + ' í vinnslu' : '') + ', ' + k.gap + ' vantar, ' + k.unknown + ' ' + VB.plural(k.unknown, 'óyfirfarið', 'óyfirfarin') + '</span><span class="hint">' + esc(c.sub) + '</span></button>';
    }).join('') + '</div>';
  }
  function listBody() {
    var its = items(), hz = horizon(), td = today(), f = S.f, cm = !!S.ui.count, shown = 0, total = 0, beyond = 0, groups = {}, h = '';
    if (!f.cat && !f.type && !f.st && !f.pr && !f.q) {
      var s = VB.summarize(its, recOf, hz, td);
      return '<p class="count" id="count">' + s.all.total + ' atriði í ' + cats().length + ' flokkum á þrepinu ' + esc(VB.TIERS[hz - 1].n) + '. Veldu flokk eða leitaðu.</p>' + catIndex(s);
    }
    its.forEach(function (it) {
      var st = VB.statusOf(recOf(it), td);
      if (it.t > hz) { if (f.q && !cm && matches(it, st)) beyond++; return; }
      if (cm && !countable(it)) return; total++;
      if (!matches(it, st)) return; shown++;
      (groups[it.c] = groups[it.c] || []).push({ it: it, st: st });
    });
    h += '<p class="count" id="count">' + shown + ' af ' + total + ' atriðum á þrepinu ' + esc(VB.TIERS[hz - 1].n) + (cm ? '. Áætlanir og færni eru merktar í hinum hamnum.' : '') + '</p>';
    if (beyond) h += '<p class="note">' + beyond + ' atriði til viðbótar ' + VB.plural(beyond, 'passar', 'passa') + ' við leitina á lengri þrepum. <button type="button" class="link" data-act="hz" data-v="4">Sýna öll þrep</button></p>';
    if (S.ui.bulk && S.ui.bulk.length) h += '<p class="note">' + S.ui.bulk.length + ' atriði voru merkt sem vantar. <button type="button" class="link" data-act="bulkundo">Afturkalla</button></p>';
    cats().forEach(function (c) {
      var g = groups[c.id]; if (!g) return;
      g.sort(function (a, b) { return (a.it.t - b.it.t) || ((a.it.ix || 0) - (b.it.ix || 0)) || (a.it.id < b.it.id ? -1 : 1); });
      var all = groupsOf(c.id).concat([{ id: '', n: 'Eigin atriði', short: 'Eigin atriði' }]);
      var used = all.filter(function (sg) { return g.some(function (x) { return (x.it.g || '') === sg.id; }); });
      var ck = 'c:' + c.id;
      h += '<section class="group" aria-labelledby="c-' + c.id + '"><div class="group-h"><h2 id="c-' + c.id + '">' + catArt(c.id, 'h-art') + esc(c.n) + '</h2><p class="hint">' + esc(c.sub) + '</p>' +
        (f.cat === c.id ? '<button type="button" class="link hed" data-act="hedit" data-k="' + ck + '">' + (S.ui.hedit === ck ? 'Loka' : 'Breyta fyrirsögn') + '</button>' : '') + '</div>';
      if (S.ui.hedit === ck && f.cat === c.id) h += headEdit(ck, [['n', 'Heiti flokks', c.n, 80], ['short', 'Stutt heiti í mælum', c.short, 16], ['sub', 'Lýsing', c.sub, 200]], c.ed);
      if (f.cat === c.id) {
        if (used.length > 1) h += '<div class="chain subnav">' + used.map(function (sg) {
          var k = { ready: 0, have: 0, partial: 0, review: 0, gap: 0, unknown: 0, na: 0 }, n = 0;
          g.forEach(function (x) { if ((x.it.g || '') === sg.id) { k[x.st]++; n++; } });
          return '<button type="button" class="gauge" data-act="jump" data-t="g-' + c.id + '-' + (sg.id || 'eigin') + '"><span class="tube">' + tubeSegs(k) + '</span><span class="gl">' + icon(visual.sub(c.id,sg.id)) + esc(sg.short || sg.n) + '</span><span class="gn">' + k.ready + '/' + (n - k.na) + '</span></button>';
        }).join('') + '</div>';
        h += refHtml(c.id);
      }
      used.forEach(function (sg) {
        var rows = g.filter(function (x) { return (x.it.g || '') === sg.id; });
        var ready = rows.filter(function (x) { return x.st === 'ready'; }).length, unk = rows.filter(function (x) { return x.st === 'unknown'; }).length;
        var gk = 'g:' + c.id + ':' + sg.id, ge = S.ui.hedit === gk && f.cat === c.id;
        h += '<h3 class="sub" id="g-' + c.id + '-' + (sg.id || 'eigin') + '">' + (visual.picture(visual.subPic && visual.subPic(c.id, sg.id), 'h-art s') || icon(visual.sub(c.id,sg.id))) + esc(sg.n) + ' <span class="hint">' + ready + ' af ' + rows.length + ' tilbúin</span>' +
          (f.cat === c.id && sg.id ? '<button type="button" class="link hed" data-act="hedit" data-k="' + gk + '">' + (ge ? 'Loka' : 'Breyta') + '</button>' : '') +
          (f.cat === c.id && unk && unk < rows.length ? '<button type="button" class="link" data-act="bulkm" data-c="' + c.id + '" data-g="' + esc(sg.id) + '">Merkja ' + unk + ' óyfirfarin sem vantar</button>' : '') + '</h3>' +
          (ge ? headEdit(gk, [['n', 'Heiti undirflokks', sg.n, 80]], sg.ed) : '') +
          rows.map(function (x) { return cm ? countRow(x.it, x.st) : itemHtml(x.it, x.st, 'h4'); }).join('');
      });
      h += '</section>';
    });
    if (!shown) h += '<p class="prose">Ekkert atriði passar við síuna. <button type="button" class="link" data-act="clearf">Hreinsa síu</button></p>';
    return h;
  }
  function headEdit(key, fields, edited) {
    return '<div class="card hedc"><div class="fields">' + fields.map(function (x) {
      return '<div class="f' + (x[0] === 'n' || x[0] === 'sub' ? ' wide' : '') + '"><label for="he-' + x[0] + '">' + x[1] + '</label><input type="text" maxlength="' + x[3] + '" id="he-' + x[0] + '" data-chg="hname" data-k="' + esc(key) + '" data-f="' + x[0] + '" value="' + esc(x[2]) + '"></div>';
    }).join('') + '</div><div class="row"><button type="button" class="btn s" data-act="hedit" data-k="' + esc(key) + '">Loka</button>' +
      (edited ? '<button type="button" class="btn s" data-act="hreset" data-k="' + esc(key) + '">Endurstilla í upprunalegt</button>' : '') + '</div></div>';
  }
  function headBase(key) {
    var p = key.split(':');
    if (p[0] === 'c') return SEED.cats[+p[1] - 1] || {};
    var gs = (SEED.groups && SEED.groups[p[1]]) || [];
    for (var i = 0; i < gs.length; i++) if (gs[i].id === p[2]) return gs[i];
    return {};
  }
  function vListinn() {
    var f = S.f, cm = !!S.ui.count, cp = countPlace(), h = '<p class="crumb"><a href="#heim">Forsíða</a><span aria-hidden="true">›</span>' +
      (f.cat > 0 ? '<button type="button" class="link" data-act="clearf">Allir flokkar</button><span aria-hidden="true">›</span><strong>' + esc(catName(f.cat)) + '</strong>' : '<strong>Listinn</strong>') + '</p>';
    h += '<section class="stack" aria-label="Hamur og sía">';
    h += '<div class="lmode"><div class="seg-c" role="group" aria-label="Hamur"><button type="button" data-act="lmode" data-v="0" aria-pressed="' + !cm + '">Merkja stöðu</button><button type="button" data-act="lmode" data-v="1" aria-pressed="' + cm + '">Telja birgðir</button></div>' +
      (cm ? '<div class="f"><label for="c-pl">Staðurinn sem talið er á</label><select id="c-pl" data-chg="cpl">' + places().map(function (p) { return opt(p.id, p.n, cp); }).join('') + '</select></div>' : '') + '</div>';
    h += '<p class="hint">' + (cm ? 'Sláðu inn það sem er til á staðnum. Kerfið leggur staðina saman, ber summuna við viðmiðið og setur stöðuna eftir því.'
      : 'Merktu við hvert atriði. Það safnast jafnóðum á flipann Til, og ekkert telst tilbúið fyrr en það er prófað. „Breyta“ opnar texta og viðmið atriðis.') + (persons() ? '' : ' Skráðu fjölda í hópnum undir <a href="#netid">Hópur</a> svo viðmiðin reiknist.') + '</p>';
    h += '<div class="filters">';
    h += '<div class="f"><label for="f-cat">Flokkur</label><select id="f-cat" data-chg="filter" data-f="cat">' + opt(0, 'Yfirlit flokka', f.cat) + opt(-1, 'Allir flokkar í einum lista', f.cat) + cats().map(function (c) { return opt(c.id, c.n, f.cat); }).join('') + '</select></div>';
    /* Á síma eru aukasíurnar faldar þar til beðið er um þær eða ein þeirra er virk. */
    var moreF = window.innerWidth >= 760 || S.ui.flt || f.type || f.st || f.pr;
    if (moreF) {
      h += '<div class="f"><label for="f-type">Tegund</label><select id="f-type" data-chg="filter" data-f="type">' + opt('', 'Allar tegundir', f.type) + VB.TYPE_ORDER.map(function (t) { return opt(t, t, f.type); }).join('') + '</select></div>';
      h += '<div class="f"><label for="f-st">Staða</label><select id="f-st" data-chg="filter" data-f="st">' + opt('', 'Allar stöður', f.st) + opt('unknown', 'Óyfirfarið', f.st) + opt('gap', 'Vantar, í vinnslu eða að hluta', f.st) + opt('have', 'Til, óprófað', f.st) + opt('review', 'Þarf yfirferð', f.st) + opt('ready', 'Tilbúið', f.st) + opt('na', 'Á ekki við', f.st) + '</select></div>';
      h += '<div class="f"><label for="f-pr">Forgangur</label><select id="f-pr" data-chg="filter" data-f="pr">' + opt('', 'Allt', f.pr) + opt('any', 'Með forgang', f.pr) + opt('1', 'Forgangur 1', f.pr) + opt('2', 'Forgangur 2', f.pr) + opt('3', 'Forgangur 3', f.pr) + '</select></div>';
    }
    h += '<div class="f"><label for="f-q">Leit</label><input type="search" id="f-q" data-inp="search" value="' + esc(f.q) + '" placeholder="Orð eða auðkenni"></div></div>' +
      (moreF ? '' : '<p><button type="button" class="link" data-act="flt">Sía eftir tegund, stöðu eða forgangi</button></p>') + '</section>';
    h += '<div id="list-body" class="stack" style="gap:20px">' + listBody() + '</div>';
    h += '<section class="card" aria-labelledby="h-add"><h2 id="h-add">Bæta við eigin atriði</h2><p class="hint">Fyrir búnað, birgðir eða færni sem þú átt og er ekki á listanum.</p>' +
      '<form data-form="additem" class="fields"><div class="f wide"><label for="a-n">Heiti</label><input type="text" id="a-n" name="n" required maxlength="140"></div>' +
      '<div class="f"><label for="a-c">Flokkur</label><select id="a-c" name="c">' + cats().map(function (c) { return opt(c.id, c.n, f.cat > 0 ? f.cat : 1); }).join('') + '</select></div>' +
      '<div class="f"><label for="a-t">Þrep</label><select id="a-t" name="t">' + VB.TIERS.map(function (t) { return opt(t.id, t.n, 1); }).join('') + '</select></div>' +
      '<div class="f"><label for="a-k">Tegund</label><select id="a-k" name="k">' + VB.TYPE_ORDER.map(function (t) { return opt(t, t, 'Búnaður'); }).join('') + '</select></div>' +
      '<div class="f"><label for="a-tn">Viðmið um magn</label><input type="number" inputmode="decimal" step="any" min="0" id="a-tn" name="tn"></div>' +
      '<div class="f"><label for="a-tu">Eining</label><input type="text" id="a-tu" name="tu" list="units" maxlength="12"></div>' +
      '<div class="f wide"><label for="a-m">Skýring</label><input type="text" id="a-m" name="m" maxlength="200"></div>' +
      '<div class="f wide"><button class="btn p" type="submit" style="justify-self:start">Bæta við listann</button></div></form></section>';
    return h;
  }
  /* Uppfærir stöðu á einni línu án þess að snerta innsláttarreitina í henni. */
  function patchItem(id) {
    if (S.view === 'yfirlit') patchNeeds();
    var node = byId('it-' + id), it = itemById(id); if (!node || !it) return;
    var r = recOf(it) || VB.blankRec(), st = VB.statusOf(r, today()), mk = VB.markOf(r), s = node.querySelector('.state');
    node.querySelector('.g').outerHTML = glyph(st);
    if (s) s.textContent = stateText(it, r, st);
    node.querySelector('.qty').textContent = qtyText(it);
    var pb = node.querySelector('.prb'); if (pb) pb.innerHTML = prBadge(it);
    var qs = byId('qs-' + id); if (qs) qs.innerHTML = qsumHtml(it);
    node.querySelectorAll('.badl').forEach(function (l) {
      var i = l.querySelector('input'), raw = rawRec(it) || {}, bad = !!(raw.bp && raw.bp[i.dataset.p]);
      l.hidden = !(VB.num(VB.placeQty(raw)[i.dataset.p]) > 0 || bad); i.checked = bad;
    });
    node.querySelectorAll('.ppl').forEach(function (l) {
      var i = l.querySelector('input'), raw = rawRec(it) || {};
      l.hidden = !(VB.num(VB.placeQty(raw)[i.dataset.p]) > 0); i.checked = !!(raw.vp && raw.vp[i.dataset.p]);
    });
    node.querySelectorAll('[data-act="ppv"]').forEach(function (b) {
      var raw = rawRec(it) || {};
      b.disabled = !(VB.num(VB.placeQty(raw)[b.dataset.p]) > 0); b.setAttribute('aria-pressed', String(!!(raw.vp && raw.vp[b.dataset.p])));
    });
    paintCount();
    if (S.view === 'til') { var sb = byId('til-stats'); if (sb) sb.innerHTML = tilStats(haveRows()); }
    node.querySelectorAll('[data-act="mark"]').forEach(function (b) { if (b.dataset.v !== 'n') b.setAttribute('aria-pressed', String(b.dataset.v === mk)); });
  }

  /* ---------- Til: allt sem er til eða aðgangur er að, óháð þrepi ---------- */
  function haveRows() {
    var td = today(), out = [];
    items().forEach(function (it) {
      var r = recOf(it), st = VB.statusOf(r, td);
      if (st === 'ready' || st === 'have' || st === 'partial' || st === 'review') out.push({ it: it, r: r, raw: rawRec(it), st: st });
    });
    return out;
  }
  function tilMatch(x, skipPlace) {
    var f = S.t;
    if (f.cat && x.it.c !== f.cat) return false;
    if (f.type && x.it.k !== f.type) return false;
    if (f.st && x.st !== f.st) return false;
    if (f.q) { var q = f.q.toLowerCase(); if ((x.it.n + ' ' + x.it.id + ' ' + (x.it.m || '') + ' ' + (x.raw && x.raw.nt || '')).toLowerCase().indexOf(q) < 0) return false; }
    if (f.pl && !skipPlace) { var ps = VB.placesOf(x.raw); if (f.pl === '-' ? ps.length : ps.indexOf(f.pl) < 0) return false; }
    return true;
  }
  function tilRow(x) {
    var it = x.it, id = esc(it.id), raw = x.raw || VB.blankRec(), wt = whereText(it);
    var where = wt ? '<span class="tw">' + esc(wt) + '</span>'
      : '<select id="tp-' + id + '" aria-label="Staður: ' + esc(it.n) + '" data-chg="pl" data-id="' + id + '">' + opt('', 'Óstaðsett', raw.pl) + places().map(function (p) { return opt(p.id, p.n, raw.pl); }).join('') + '</select>';
    return '<div class="trow" id="til-' + id + '">' + tile(it, x.st) + '<div class="tn"><button type="button" class="tn-b" data-act="tilopen" data-id="' + id + '" aria-expanded="false">' + esc(it.n) + '</button>' +
      '<p class="meta">' + prBadge(it) + '<span class="state">' + esc(stateText(it, x.r, x.st)) + '</span><span class="qty">' + esc(it.pp ? '' : qtyText(it)) + '</span><span>' + esc(groupName(it) || it.k) + '</span></p></div>' + where + '</div>';
  }
  function tilShown() { return haveRows().filter(function (x) { return tilMatch(x); }); }
  function tilBody() {
    var all = haveRows(), rows = all.filter(function (x) { return tilMatch(x); }), by = {}, open = S.ui.tilOpen || {}, h = '';
    h += '<p class="count" id="til-count">' + rows.length + ' af ' + all.length + ' atriðum</p>';
    rows.forEach(function (x) { (by[x.it.c] = by[x.it.c] || []).push(x); });
    cats().forEach(function (c) {
      var g = by[c.id]; if (!g) return;
      var order = {}; groupsOf(c.id).forEach(function (sg, i) { order[sg.id] = i; });
      g.sort(function (a, b) { return ((order[a.it.g] == null ? 99 : order[a.it.g]) - (order[b.it.g] == null ? 99 : order[b.it.g])) || (a.it.t - b.it.t) || ((a.it.ix || 0) - (b.it.ix || 0)); });
      h += '<section class="group" aria-labelledby="tc-' + c.id + '"><h3 class="sub" id="tc-' + c.id + '">' + catArt(c.id, 'h-art s') + esc(c.n) + ' <span class="hint">' + g.length + ' ' + VB.plural(g.length, 'atriði', 'atriði') + '</span></h3>' +
        g.map(function (x) { return open[x.it.id] ? itemHtml(x.it, x.st, 'h4') : tilRow(x); }).join('') + '</section>';
    });
    if (!rows.length) h += '<p class="prose">Ekkert passar við síuna. <button type="button" class="link" data-act="tilclear">Hreinsa síu</button></p>';
    return h;
  }
  /* Stóru tölurnar efst: hvað er tilbúið, hvað er til en óprófað og hvað er í vinnslu. Smellur síar listann. */
  function tilStats(all) {
    var k = { ready: 0, have: 0, partial: 0, review: 0 }, f = S.t;
    all.forEach(function (x) { k[x.st]++; });
    function stat(v, n, label) { return '<button type="button" class="stat" data-act="tilst" data-v="' + v + '" aria-pressed="' + (f.st === v) + '"><span class="stat-n">' + n + '</span><span class="stat-l">' + label + '</span></button>'; }
    return stat('', all.length, 'Alls') + stat('ready', k.ready, 'Tilbúið') + stat('have', k.have, 'Til, óprófað') + stat('partial', k.partial, 'Í vinnslu eða að hluta') + (k.review ? stat('review', k.review, 'Þarf yfirferð') : '');
  }
  function moveName(m) { var it = itemById(m.it); return it ? it.n : 'Atriði sem hefur verið eytt'; }
  function movesHtml() {
    var all = moves(), open = all.filter(function (m) { return m.st === 's'; }), done = all.filter(function (m) { return m.st === 'r'; }).slice(0, 5);
    if (!open.length && !done.length) return '';
    var h = '<section class="stack" aria-labelledby="h-mv"><div class="sec-h" style="margin:0"><h2 id="h-mv">Á leiðinni</h2><p class="hint">Það sem er sent af stað telst á hvorugum staðnum fyrr en móttaka er skráð. Skemmt eða ókomið bætist ekki við áfangastaðinn.</p></div>';
    open.forEach(function (m) {
      var id = esc(m.id), it = itemById(m.it), un = it ? VB.unitOf(it, rawRec(it)) : '';
      h += '<div class="mrow" id="mv-' + id + '"><div class="tn"><strong>' + esc(VB.fmtQty(VB.num(m.q)) + (un ? ' ' + un : '') + ': ' + moveName(m)) + '</strong><p class="meta">' + esc(placeName(m.fr) + ' → ' + placeName(m.to) + ', sent ' + fmtDate(m.d)) + '</p></div>' +
        '<div class="f"><label for="mo-' + id + '">Kom heilt</label><input type="number" inputmode="decimal" step="any" min="0" max="' + esc(m.q) + '" id="mo-' + id + '" value="' + esc(m.q) + '"></div>' +
        '<div class="row"><button type="button" class="btn s p" data-act="mvin" data-id="' + id + '">' + icon('flow-receive') + 'Skrá móttöku</button><button type="button" class="link" data-act="mvback" data-id="' + id + '">Hætta við sendingu</button></div></div>';
    });
    if (!open.length) h += '<p class="prose">Ekkert er á leiðinni núna.</p>';
    if (done.length) h += '<ul class="mdone">' + done.map(function (m) {
      return '<li>' + esc(fmtDate(m.rd) + ': ' + VB.fmtQty(VB.num(m.ok)) + ' af ' + VB.fmtQty(VB.num(m.q)) + ' komu heil, ' + moveName(m) + ', ' + placeName(m.fr) + ' → ' + placeName(m.to)) + (VB.num(m.bad) > 0 ? ' <strong>' + esc(VB.fmtQty(VB.num(m.bad))) + ' skemmt eða ókomið.</strong>' : '') + '</li>';
    }).join('') + '</ul>';
    return h + '</section>';
  }
  function brokenHtml() {
    var rows = items().filter(function (it) { var r = rawRec(it); return VB.markOf(r) === 'u' || !!(r && r.bp); });
    if (!rows.length) return '';
    return '<section class="stack" aria-labelledby="h-br"><div class="sec-h" style="margin:0"><h2 id="h-br">Ónothæft</h2><p class="hint">Til, en virkar ekki eða má ekki nota. Skráða magnið stendur hér, en það telst hvergi nýtanlegt: ekki í stöðu, greiningu, innkaupum né á prenti.</p></div>' +
      rows.map(function (it) {
        var r = rawRec(it), pq = VB.placeQty(r), un = VB.unitOf(it, r), parts = [];
        places().forEach(function (p) { if (VB.num(pq[p.id]) > 0 && VB.badAt(r, p.id)) parts.push(p.n + ' ' + VB.fmtQty(VB.num(pq[p.id])) + (un ? ' ' + un : '')); });
        return '<div class="trow">' + tile(it, 'gap') + '<div class="tn"><button type="button" class="tn-b" data-act="goto" data-id="' + esc(it.id) + '">' + esc(it.n) + '</button><p class="meta"><span class="state">Ónothæft' + (parts.length ? ': ' + esc(parts.join(', ')) : '') + '</span><span>' + esc(catName(it.c)) + '</span></p></div><span class="tw">' + esc(r.nt || '') + '</span></div>';
      }).join('') + '</section>';
  }
  function vTil() {
    var all = haveRows(), f = S.t, h = '';
    h += '<section class="stack" aria-labelledby="h-til"><div class="lead"><h1 id="h-til">Það sem er til og í vinnslu</h1><p>Listinn byggist upp jafnóðum og þú merkir við: tilbúið, til, í vinnslu, eða með skráðu magni. Öll þrep eru með.</p></div>';
    if (!all.length) return h + '<p class="prose empty">' + visual.picture('backpack', 'empty-art') + '<span>Ekkert er merkt enn. Opnaðu Listann, merktu það sem þú átt eða hefur aðgang að, og það birtist hér.</span></p><p class="row"><a class="btn p" href="#listinn">Opna listann og merkja við</a><button type="button" class="btn" data-act="count">Telja birgðir</button></p></section>' + movesHtml() + brokenHtml();
    h += '<div class="stats" id="til-stats" role="group" aria-label="Staða">' + tilStats(all) + '</div>';
    var base = all.filter(function (x) { return tilMatch(x, true); });
    function chip(v, label, n) { return '<button type="button" class="btn s" data-act="tilpl" data-v="' + esc(v) + '" aria-pressed="' + (f.pl === v) + '">' + esc(label) + '<span class="cnt">' + n + '</span></button>'; }
    function at(pid) { return base.filter(function (x) { var ps = VB.placesOf(x.raw); return pid === '-' ? !ps.length : ps.indexOf(pid) >= 0; }).length; }
    h += '<div class="chips" role="group" aria-label="Staður" id="til-chips">' + chip('', 'Allir staðir', base.length) + places().map(function (p) { var n = at(p.id); return n || f.pl === p.id ? chip(p.id, p.n, n) : ''; }).join('') + (at('-') || f.pl === '-' ? chip('-', 'Óstaðsett', at('-')) : '') + '</div>';
    if (at('-')) h += '<div class="row" id="til-all-row"><label for="til-all">' + at('-') + ' ' + VB.plural(at('-'), 'atriði er óstaðsett', 'atriði eru óstaðsett') + ' og ' + VB.plural(at('-'), 'telst', 'teljast') + ' því hvergi í greiningunni. Setja á</label>' +
      '<select id="til-all" style="width:auto">' + places().map(function (p) { return opt(p.id, p.n, 'A'); }).join('') + '</select><button type="button" class="btn s" data-act="tilplace">Setja stað</button></div>';
    h += '<div class="filters">' +
      '<div class="f"><label for="t-cat">Flokkur</label><select id="t-cat" data-chg="tfilter" data-f="cat">' + opt(0, 'Allir flokkar', f.cat) + cats().map(function (c) { return opt(c.id, c.n, f.cat); }).join('') + '</select></div>' +
      '<div class="f"><label for="t-type">Tegund</label><select id="t-type" data-chg="tfilter" data-f="type">' + opt('', 'Allar tegundir', f.type) + VB.TYPE_ORDER.map(function (t) { return opt(t, t, f.type); }).join('') + '</select></div>' +
      '<div class="f"><label for="t-q">Leit</label><input type="search" id="t-q" data-inp="tsearch" value="' + esc(f.q) + '" placeholder="Orð eða auðkenni"></div></div></section>';
    h += '<div id="til-body" class="stack" style="gap:20px">' + tilBody() + '</div>' + movesHtml() + brokenHtml();
    h += '<section class="stack"><p class="hint">Smelltu á heiti til að opna atriðið hér: þar breytir þú stöðu, magni, stað og texta. Það sem þú átt ekki en hefur aðgang að fer á staðinn „Hjá öðrum (aðgangur)“.</p>' +
      '<div class="row"><button type="button" class="btn" data-act="tilcsv">Sækja þennan lista</button><button type="button" class="btn" data-act="count">Telja birgðir</button><a class="btn" href="#listinn">Opna listann</a></div></section>';
    return h;
  }

  /* ---------- Rof ---------- */
  function modePicker() {
    var m = mode();
    return '<div class="f"><span id="md-l">Hverjir eru á staðnum?</span><span class="seg-c" role="group" aria-labelledby="md-l" style="justify-self:start">' +
      VB.MODES.map(function (x) { return '<button type="button" data-act="mode" data-v="' + x.id + '" aria-pressed="' + (x.id === m) + '">' + esc(x.n) + '</button>'; }).join('') + '</span></div>';
  }
  function worksHtml() {
    var m = mode() - 1;
    return '<section aria-labelledby="h-w"><div class="sec-h"><h2 id="h-w">Hvaða verk koma til greina?</h2><p class="hint">Miðað við heimili með ung börn. Ekkert verk má krefjast þess að börn séu skilin eftir eftirlitslaus.' + (VB.num(household().as) ? ' Sama á við um þá sem þurfa aðstoð.' : '') + '</p></div>' +
      '<div class="scroll" style="margin-bottom:10px">' + modePicker() + '</div><ul class="works">' + VB.WORKS.map(function (w) {
        var ok = w.ok[m];
        return '<li data-ok="' + ok + '">' + glyph(ok ? 'ready' : 'gap') + '<div><span class="w">' + esc(w.n) + '</span>' + (w.why[m] ? '<p class="y">' + esc(w.why[m]) + '</p>' : '') + '</div></li>';
      }).join('') + '</ul></section>';
  }
  function stepsHtml(ev) {
    return '<ol class="steps">' + VB.STEPS.map(function (s) {
      var at = ev && ev.steps && ev.steps[s.id];
      return '<li data-done="' + (at ? 1 : 0) + '"><div><h3>' + esc(s.n) + '</h3><p>' + esc(s.d) + '</p>' +
        (ev ? '<div class="row"><button type="button" class="btn s" data-act="step" data-v="' + s.id + '" aria-pressed="' + !!at + '">' + (at ? 'Lokið kl. ' + fmtClock(new Date(at)) : 'Merkja lokið') + '</button></div>' : '') + '</div></li>';
    }).join('') + '</ol>';
  }
  function eventHtml(ev) {
    var span = Date.now() - new Date(ev.st).getTime(), h = '';
    h += '<section class="stack"><div><h1 style="font-size:30px;font-weight:800">' + (ev.dr ? 'Æfing í gangi' : 'Rof í gangi') + '</h1><p class="hint" style="font-size:16px">Hófst ' + esc(fmtWhen(ev.st)) + '. Liðið: <span id="ev-span">' + esc(fmtSpan(span)) + '</span>.</p></div>';
    if (span > 72 * 3600000) h += '<p class="note">Rofið hefur varað lengur en þrjá sólarhringa. Nú þarf nýtt mat: dvöl, flutningur eða sameiginlegur rekstur með öðrum heimilum.</p>';
    h += '<div class="fields"><div class="f"><label for="ev-st">Rof hófst</label><input type="datetime-local" id="ev-st" data-chg="ev" data-f="st" value="' + esc(localInput(ev.st)) + '"></div>' +
      '<div class="f"><label for="ev-pl">Staður</label><select id="ev-pl" data-chg="ev" data-f="pl">' + opt('', 'Óvalið', ev.pl) + places().map(function (p) { return opt(p.id, p.n, ev.pl); }).join('') + '</select></div>' +
      '<div class="f"><label for="ev-nx">Næsta athugun kl.</label><input type="time" id="ev-nx" data-chg="ev" data-f="nx" value="' + esc(ev.nx || '') + '"></div></div></section>';
    h += '<section aria-labelledby="h-s"><div class="sec-h"><h2 id="h-s">Skrefin</h2></div>' + stepsHtml(ev) + '</section>';
    if (ev.pl && persons()) h += '<section aria-labelledby="h-en"><div class="sec-h"><h2 id="h-en">Hvað dugar hér, og hve lengi?</h2><p class="hint">' + esc(placeName(ev.pl)) + ', miðað við það sem var talið þar fyrir rofið. Dagarnir sem liðnir eru dragast frá.</p></div><div class="need-p">' + needList(ev.pl, span / 86400000, true) + '</div></section>';
    h += '<section aria-labelledby="h-v"><div class="sec-h"><h2 id="h-v">Hvað er vitað um innviðina?</h2><p class="hint">Óþekkt er rétta svarið þar til eitthvað er staðfest.</p></div><div class="svc">' +
      VB.SERVICES.map(function (sv) {
        var cur = (ev.sv && ev.sv[sv.id]) || '?';
        return '<div class="f"><label for="sv-' + sv.id + '">' + esc(sv.n) + '</label><select id="sv-' + sv.id + '" data-chg="svc" data-f="' + sv.id + '">' + VB.SERVICE_STATES.map(function (x) { return opt(x.id, x.n, cur); }).join('') + '</select></div>';
      }).join('') + '</div></section>';
    h += '<section aria-labelledby="h-l"><div class="sec-h"><h2 id="h-l">Dagbók atviksins</h2><p class="hint">Svo næsti aðili geti tekið við.</p></div>' +
      '<form data-form="log" class="fields"><div class="f" style="grid-column:span 2"><label for="lg-a">Staðfest athugun eða boð</label><input type="text" id="lg-a" name="a" maxlength="300" required></div>' +
      '<div class="f" style="grid-column:span 2"><label for="lg-d">Ákvörðun og næsta athugun</label><input type="text" id="lg-d" name="d" maxlength="300"></div>' +
      '<div class="f wide"><button class="btn" type="submit" style="justify-self:start">Skrá í dagbók</button></div></form>' + logHtml(ev) + '</section>';
    h += '<section class="row">' + (S.ui.endAsk ? '<span>Ljúka atvikinu og geyma það í sögunni?</span><button type="button" class="btn p" data-act="evend">Já, ljúka</button><button type="button" class="btn" data-act="evendno">Hætta við</button>'
      : '<button type="button" class="btn" data-act="evendask">' + icon('event-finish') + 'Ljúka atviki</button>') + '</section>';
    return h;
  }
  function logHtml(ev) {
    var log = (ev.log || []).slice().reverse();
    if (!log.length) return '<p class="hint" style="margin-top:10px">Ekkert skráð enn.</p>';
    return '<ol class="log" style="margin-top:10px">' + log.map(function (l) { return '<li><span class="t">' + esc(fmtClock(new Date(l.t))) + '</span><span><strong>' + esc(l.a) + '</strong>' + (l.d ? '<br>' + esc(l.d) : '') + '</span></li>'; }).join('') + '</ol>';
  }
  function scenHtml() {
    var dr = drills(), h = '<section aria-labelledby="h-sc"><div class="sec-h"><h2 id="h-sc">Sviðsmyndir til æfinga</h2><p class="hint">Óæfð áætlun telst ekki tilbúin. Skráðu hverja æfingu og hvað brást.</p></div>';
    [[1, 'Grunnæfingin: rafmagn, internet og allar ytri birgðakeðjur falla samtímis'], [2, 'Önnur íslensk tilvik']].forEach(function (g) {
      h += '<h3 style="margin:18px 0 4px">' + g[1] + '</h3><ul class="scen">' + SEED.scen.filter(function (s) { return s.g === g[0]; }).map(function (s) {
        var mine = dr.filter(function (d) { return d.sc === s.id; }).sort(function (a, b) { return a.d < b.d ? 1 : -1; }), open = S.ui.drill === s.id;
        var art = visual.picture(visual.scenPic && visual.scenPic[s.id], 'scen-art');      /* myndin stendur við hlið heitisins, sem er alltaf sýnilegt */
        return '<li id="sc-' + s.id + '"' + (art ? ' class="has-art"' : '') + '>' + art + '<h3>' + (art || !visual.scen[s.id] ? '' : icon(visual.scen[s.id])) + esc(s.n) + '</h3><dl><dt>Bregst</dt><dd>' + esc(s.inf) + '</dd><dt>Tímalengd</dt><dd>' + esc(s.dur) + '</dd><dt>Dvöl eða brottför</dt><dd>' + esc(s.mv) + '</dd><dt>Það sem reynir á</dt><dd>' + esc(s.tst) + '</dd></dl>' +
          '<div class="row"><span class="hint">' + (mine.length ? 'Síðast æft ' + esc(fmtDate(mine[0].d)) + (mine[0].nt ? ': ' + esc(mine[0].nt) : '') : 'Aldrei æft') + '</span>' +
          (open ? '' : '<button type="button" class="btn s" data-act="drill" data-v="' + s.id + '">Skrá æfingu</button>') + '</div>' +
          (open ? '<form data-form="drill" data-v="' + s.id + '" class="fields"><div class="f"><label for="dr-d">Dagur</label><input type="date" id="dr-d" name="d" value="' + today() + '" required></div>' +
            '<div class="f" style="grid-column:span 3"><label for="dr-n">Hvað brást og hvað lærðist?</label><input type="text" id="dr-n" name="nt" maxlength="300"></div>' +
            '<div class="f wide row"><button class="btn p" type="submit">Vista æfingu</button><button type="button" class="btn" data-act="drill" data-v="">Hætta við</button></div></form>' : '') + '</li>';
      }).join('') + '</ul>';
    });
    return h + '</section>';
  }
  function historyHtml() {
    var past = events().filter(function (e) { return e.en; });
    if (!past.length) return '';
    return '<section aria-labelledby="h-h"><div class="sec-h"><h2 id="h-h">Fyrri atvik og æfingar</h2></div><ul class="scen">' + past.slice(0, 12).map(function (e) {
      var done = VB.STEPS.filter(function (s) { return e.steps && e.steps[s.id]; }).length;
      return '<li><h3>' + (e.dr ? 'Æfing' : 'Rof') + ' ' + esc(fmtWhen(e.st)) + '</h3><p class="hint">Stóð í ' + esc(fmtSpan(new Date(e.en) - new Date(e.st))) + '. ' + done + ' af ' + VB.STEPS.length + ' skrefum lokið, ' + (e.log || []).length + ' ' + VB.plural((e.log || []).length, 'færsla', 'færslur') + ' í dagbók.</p>' + ((e.log || []).length ? logHtml(e) : '') + '</li>';
    }).join('') + '</ul></section>';
  }
  function routeChoice(id,key,label) {
    var it=itemById(id);
    return it ? '<button type="button" class="btn s" data-act="goto" data-id="'+esc(id)+'">'+icon(key)+esc(label)+'</button>' : '';
  }
  function transportLinks() {
    return '<section><details class="vb-guide"><summary>'+icon('place-route')+'Brottför og móttaka</summary><p>Veldu farangur eftir því hvernig hægt er að fara. Áfangastaðurinn hefur eigin birgðaskrá.</p><div class="row">'+
      routeChoice('V08-1-04','place-bag','Burðartaska')+routeChoice('X08-burdargeta','place-car','Bíll og kerra')+
      routeChoice('V08-3-02','place-truck','Stærri bíll')+routeChoice('V08-3-03','flow-receive','Móttökuáætlun')+
      '<button type="button" class="btn s" data-act="deststock">'+icon('place-b')+'Sjá það sem er skráð á B</button></div></details></section>';
  }
  function vRof() {
    var ev = activeEvent(), h = '<p class="banner" role="note"><strong>Bein hætta eða rýmingarfyrirmæli?</strong> Komið fólki í skjól. Hringið í 112 ef samband næst. Farangur má bíða.</p>';
    if (setupOpen()) h += '<p class="note su-wait" role="note">Uppsetningin bíður og svörin eru vistuð. <a href="#byrja">Halda áfram með uppsetninguna</a></p>';
    if (ev && ev.dr) h += '<p class="drill-tag" role="note"><strong>Æfing.</strong> Þetta er ekki raunverulegt rof.</p>';
    if (ev) h += eventHtml(ev);
    else {
      h += '<section class="stack"><div class="lead"><h1>Þegar rafmagn fer</h1><p>Aðgerðablaðið er hér fyrir neðan og þarf enga skráningu. Ef þú skráir upphaf rofsins geymast tímasetningar svo næsti aðili geti tekið við.</p></div>' +
        '<div class="row"><button type="button" class="btn p" data-act="evstart" data-v="0">' + icon('event-start') + 'Rof núna: skrá upphaf</button><button type="button" class="btn" data-act="sheet">' + icon(visual.nav.rof) + 'Opna aðgerðablað án skráningar</button></div>' +
        '<p class="hint">Rafmagnsleysi getur verið staðbundið. Sími á rafhlöðu eða vefur sem svarar ekki sannar hvorki almennt rafmagnsleysi né samfélagsrof. Opinber fyrirmæli ganga alltaf fyrir þessu blaði.</p></section>' +
        '<section aria-labelledby="h-s"><div class="sec-h"><h2 id="h-s" tabindex="-1">Aðgerðablaðið: skrefin</h2></div>' + stepsHtml(null) + '</section>';
    }
    var drill = ev ? '' : '<section aria-labelledby="h-dr"><div class="sec-h"><h2 id="h-dr">Æfing</h2><p class="hint">Æfing er skráð sér og merkt sem æfing í sögunni, svo hún ruglist ekki saman við raunverulegt rof.</p></div>' +
      '<div class="row"><button type="button" class="btn" data-act="evstart" data-v="1">' + icon('event-drill') + 'Hefja æfingu</button></div></section>';
    return h + transportLinks() + worksHtml() + historyHtml() + drill + scenHtml();
  }

  /* ---------- Netið ---------- */
  function personForm(p) {
    p = p || { id: '', n: '', kd: 'h', ar: '', roles: [], ct: '', mt: '', of: '', nd: '', ok: false, cf: '', nt: '' };
    function tx(name, label, val, extra) { return '<div class="f' + (extra || '') + '"><label for="p-' + name + '">' + label + '</label><input type="text" id="p-' + name + '" name="' + name + '" value="' + esc(val || '') + '" maxlength="200"></div>'; }
    return '<form data-form="person" data-id="' + esc(p.id) + '" class="card"><h3>' + (p.id ? 'Breyta skráningu' : 'Bæta við heimili eða manneskju') + '</h3><div class="fields">' +
      '<div class="f"><label for="p-n">Valheiti</label><input type="text" id="p-n" name="n" value="' + esc(p.n) + '" required maxlength="80"></div>' +
      '<div class="f"><label for="p-kd">Tegund</label><select id="p-kd" name="kd">' + opt('h', 'Heimili', p.kd) + opt('e', 'Einstaklingur', p.kd) + '</select></div>' +
      tx('ar', 'Hverfi eða svæði', p.ar) +
      '<div class="f"><label for="p-cf">Síðast staðfest</label><input type="date" id="p-cf" name="cf" value="' + esc(p.cf || '') + '"></div>' +
      '<div class="f wide"><span id="p-rl">Hlutverk sem viðkomandi hefur samþykkt</span><div class="checks" role="group" aria-labelledby="p-rl">' +
      VB.ROLES.map(function (r) { return '<label><input type="checkbox" name="role" value="' + r.id + '"' + ((p.roles || []).indexOf(r.id) >= 0 ? ' checked' : '') + '>' + esc(r.n) + '</label>'; }).join('') + '</div></div>' +
      tx('ct', 'Leið til sambands', p.ct, '" style="grid-column:span 2') + tx('mt', 'Fundarstaður án síma', p.mt, '" style="grid-column:span 2') +
      tx('of', 'Getur boðið', p.of, '" style="grid-column:span 2') + tx('nd', 'Þarf', p.nd, '" style="grid-column:span 2') +
      '<div class="f wide"><label for="p-nt">Athugasemd</label><textarea id="p-nt" name="nt" maxlength="500">' + esc(p.nt || '') + '</textarea></div>' +
      '<div class="f wide checks"><label><input type="checkbox" name="ok"' + (p.ok ? ' checked' : '') + '>Hefur samþykkt þessa skráningu</label></div></div>' +
      '<div class="row"><button class="btn p" type="submit">Vista</button>' + (p.id ? '<button type="button" class="btn" data-act="pedit" data-id="">Hætta við</button><button type="button" class="btn d" data-act="pdel" data-id="' + esc(p.id) + '">Eyða skráningu</button>' : '') + '</div></form>';
  }
  function vNetid() {
    var hh = household(), pl = places(), ppl = people(), h = '';
    var hr = hhRaw(), us = groupUnits();
    function nf(id, attrs, label, val, extra) { return '<div class="f"' + (extra || '') + '><label for="' + id + '">' + label + '</label><input type="number" min="0" max="99" inputmode="numeric" id="' + id + '" ' + attrs + ' value="' + (val == null ? '' : esc(val)) + '"></div>'; }
    h += '<section aria-labelledby="h-hh"><div class="sec-h"><h2 id="h-hh">Hópurinn</h2><p class="hint">Fjöldi þeirra sem birgðirnar eiga að duga. Öll viðmið um magn í listanum margfaldast með honum. Notaðu valheiti á einingar. Nöfn og heilsufar eiga ekki heima hér, aðeins fjöldi.</p></div>';
    if (us.length) h += '<div class="gus">' + us.map(function (u) {
      var id = esc(u.id), at = 'data-chg="gu" data-id="' + id + '" data-f=';
      return '<div class="gu" id="gu-' + id + '"><div class="f gu-n"><label for="gn-' + id + '">Valheiti einingar</label><input type="text" maxlength="60" id="gn-' + id + '" ' + at + '"n" value="' + esc(u.n) + '"></div>' +
        nf('ga-' + id, at + '"ad"', 'Fullorðnir', u.ad) + nf('gc-' + id, at + '"ch"', 'Börn', u.ch) + nf('gs-' + id, at + '"as"', 'Þar af fullorðnir sem þurfa aðstoð', u.as) +
        '<button type="button" class="link" data-act="gudel" data-id="' + id + '">Fjarlægja</button></div>';
    }).join('') + '</div>';
    else h += '<div class="fields">' + nf('hh-ad', 'data-chg="hh" data-f="ad"', 'Fullorðnir', hr.ad) + nf('hh-ch', 'data-chg="hh" data-f="ch"', 'Börn', hr.ch) +
      nf('hh-as', 'data-chg="hh" data-f="as"', 'Þar af fullorðnir sem þurfa aðstoð', hr.as, ' style="grid-column:span 2"') + '</div>';
    h += '<p class="row" style="margin-top:12px"><button type="button" class="btn" data-act="guadd">' + (us.length ? 'Bæta við einingu' : 'Skipta hópnum í einingar') + '</button></p>' +
      '<div id="hh-iso">' + isotype(hh) + '</div><p class="prose" id="hh-sum" style="margin-top:6px">' + esc(groupText(hh)) + '</p>' +
      '<div class="fields" style="margin-top:12px">' + nf('hh-rs', 'data-chg="hh" data-f="rs"', 'Laus pláss fyrir fullorðna', hr.rs) +
      '<div class="f checks" style="align-self:end;grid-column:span 2"><label><input type="checkbox" id="hh-ri" data-chg="hh" data-f="ri"' + (hr.ri ? ' checked' : '') + '>Reikna birgðir líka fyrir lausu plássin</label></div>' +
      '<div class="f" style="grid-column:1/3"><label for="hh-cf">Matarþörf barns sem hlutfall af fullorðnum</label><input type="number" min="0.1" max="1.5" step="0.1" inputmode="decimal" id="hh-cf" data-chg="hh" data-f="cf" placeholder="0,7" value="' + (hr.cf == null ? '' : esc(hr.cf)) + '"></div>' +
      '<div class="f" style="grid-column:span 2"><label for="hh-kc">Reikniviðmið um orku, kcal á fullorðinn á dag</label><input type="number" min="800" max="6000" step="50" inputmode="numeric" id="hh-kc" data-chg="hh" data-f="kc" placeholder="2100" value="' + (hr.kc == null ? '' : esc(hr.kc)) + '"></div>' +
      '<div class="f wide"><label for="hh-nt">Athugasemd um hópinn</label><textarea id="hh-nt" data-chg="hh" data-f="nt" maxlength="300">' + esc(hr.nt || '') + '</textarea></div></div>' +
      '<p class="hint" style="margin-top:8px">Einingar leggjast saman í eina tölu sem öll viðmið nota. Sá sem þarf aðstoð telst með í birgðum en ekki í hópi þeirra sem bera verkin. Hlutfall barns er mat og á aðeins við mat: sjálfgefið er 0,7, ung börn þurfa minna og unglingar jafn mikið og fullorðnir. Reikniviðmiðið um orku er 2.100 kcal nema þið setjið ykkar eigið: það er upphafsviðmið fyrir heilt þýði í neyðaraðstoð, ekki þörf einstaklings. <span id="hh-kcd">' + (hr.kc != null && hr.kcd ? 'Ykkar viðmið var sett ' + esc(fmtDate(hr.kcd)) + '.' : '') + '</span></p></section>';

    h += '<section aria-labelledby="h-pl"><div class="sec-h"><h2 id="h-pl">Staðir</h2><p class="hint">A er heimilið, B er móttökustaður og C er nærskjól ef B eða leiðin þangað bregst. Staður er óstaðfestur þar til einhver með umráð hefur sannreynt lykla, rými, hita og birgðir. Á dvalarstöðum metur kerfið hve lengi hver nauðsyn dugar.</p></div><div class="cards">' +
      pl.map(function (p) {
        var id = esc(p.id);
        return '<div class="card"><div class="f"><label for="pn-' + id + '">Heiti</label><input type="text" id="pn-' + id + '" data-chg="place" data-id="' + id + '" data-f="n" value="' + esc(p.n) + '" maxlength="60"></div>' +
          '<div class="f"><label for="pt-' + id + '">Umráð, lyklar og athugasemdir</label><textarea id="pt-' + id + '" data-chg="place" data-id="' + id + '" data-f="nt" maxlength="400">' + esc(p.nt || '') + '</textarea></div>' +
          '<div class="f"><label for="pv-' + id + '">Síðast staðfest á staðnum</label><input type="date" id="pv-' + id + '" data-chg="place" data-id="' + id + '" data-f="vd" value="' + esc(p.vd || '') + '"></div>' +
          '<div class="checks"><label><input type="checkbox" id="pd-' + id + '" data-chg="place" data-id="' + id + '" data-f="dv"' + (p.dv ? ' checked' : '') + '>Hér er dvalið í rofi</label></div>' +
          (p.dv ? '<div class="pl-out"><p class="su-ql">Þegar rafmagn fer</p>' + VB.OUTAGE_Q.map(function (q) { return '<div class="su-q"><span class="su-ql">' + q.n + '</span>' + outageSeg(p, q) + '</div>'; }).join('') + '</div>' : '') +
          '<div class="row"><span class="b' + (p.vd ? ' own' : '') + '">' + (p.vd ? 'Staðfest ' + esc(fmtDate(p.vd)) : 'Óstaðfest') + '</span><button type="button" class="link" data-act="pldel" data-id="' + id + '">Fjarlægja stað</button></div></div>';
      }).join('') + '</div><p style="margin-top:12px"><button type="button" class="btn" data-act="pladd">Bæta við stað</button></p></section>';

    h += '<section aria-labelledby="h-pp" class="stack"><div class="sec-h" style="margin:0"><h2 id="h-pp">Fólk og heimili í netinu</h2><p class="hint">Skráðu aðeins það sem viðkomandi hefur samþykkt. Valheiti og hverfi duga oftast. Lyf, heilsufar og birgðir annarra eiga ekki heima hér.</p></div>';
    if (ppl.length) h += '<div class="cards">' + ppl.map(function (p) {
      if (S.ui.person === p.id) return personForm(p);
      var kv = '';
      [['Samband', p.ct], ['Fundarstaður án síma', p.mt], ['Getur boðið', p.of], ['Þarf', p.nd], ['Athugasemd', p.nt]].forEach(function (x) { if (x[1]) kv += '<dt>' + x[0] + '</dt><dd>' + esc(x[1]) + '</dd>'; });
      return '<div class="card"><div><h3>' + esc(p.n) + '</h3><p class="meta"><span class="b">' + (p.kd === 'e' ? 'Einstaklingur' : 'Heimili') + '</span>' + (p.ar ? '<span>' + esc(p.ar) + '</span>' : '') + '</p></div>' +
        ((p.roles || []).length ? '<div class="chips">' + p.roles.map(function (r) { var x = VB.ROLES.filter(function (y) { return y.id === r; })[0]; return x ? '<span class="b own">' + esc(x.n) + '</span>' : ''; }).join('') + '</div>' : '') +
        (kv ? '<dl class="kv">' + kv + '</dl>' : '') +
        '<p class="hint">' + (p.ok ? 'Samþykkt' : 'Samþykki vantar') + (p.cf ? ', staðfest ' + esc(fmtDate(p.cf)) : ', óstaðfest') + '</p>' +
        '<div class="row"><button type="button" class="btn s" data-act="pedit" data-id="' + esc(p.id) + '">Breyta</button></div></div>';
    }).join('') + '</div>';
    if (!S.ui.person) h += personForm(null);
    h += '</section>';
    return h;
  }

  /* ---------- Vetur ---------- */
  function balOut(b) {
    var r = VB.balance(b), un = b.un ? ' ' + b.un : '', lines = [];
    if (r.firstShort >= 0) lines.push('<span class="neg">Fyrsti skortur: ' + esc(VB.MONTHS[(VB.num(b.sm || 1) - 1 + r.firstShort) % 12]) + ' (mánuður ' + (r.firstShort + 1) + ').</span>');
    else lines.push('Enginn skortur á tímabilinu.');
    lines.push('Lokaforði eftir tólf mánuði: <strong>' + esc(VB.fmtNum(r.final) + un) + '</strong>.');
    if (r.shortNext > 0) lines.push('<span class="neg">Vantar ' + esc(VB.fmtNum(r.shortNext) + un) + ' upp á lágmark og loforð næstu vertíðar.</span>');
    else lines.push('Laust til skipta: <strong>' + esc(VB.fmtNum(r.surplus) + un) + '</strong>.');
    return { r: r, html: lines.join(' ') };
  }
  function balHtml(b) {
    var id = esc(b.id), o = balOut(b), sm = VB.num(b.sm || 1), rows = b.rows || [], h = '';
    function nf(f, label, val, type) { return '<div class="f"><label for="b-' + f + '-' + id + '">' + label + '</label><input type="' + (type || 'text') + '"' + (type === 'number' ? ' step="any" inputmode="decimal"' : ' maxlength="80"') + ' id="b-' + f + '-' + id + '" data-chg="bal" data-id="' + id + '" data-f="' + f + '" value="' + esc(val == null ? '' : val) + '"></div>'; }
    h += '<section class="card" id="bal-' + id + '"><div class="fields">' + nf('n', 'Auðlind eða þörf', b.n) + nf('un', 'Eining', b.un) + nf('pl', 'Staður eða net', b.pl) +
      '<div class="f"><label for="b-sm-' + id + '">Fyrsti mánuður</label><select id="b-sm-' + id + '" data-chg="bal" data-id="' + id + '" data-f="sm">' + VB.MONTHS.map(function (m, i) { return opt(i + 1, m, sm); }).join('') + '</select></div>' +
      nf('s0', 'Upphafsforði', b.s0, 'number') + nf('mn', 'Lágmark fyrir næstu vertíð', b.mn, 'number') + nf('pr', 'Þegar lofað úr forða', b.pr, 'number') + '</div>';
    h += '<div class="scroll"><table class="tbl"><thead><tr><th scope="col">Mánuður</th><th scope="col">Upphaf</th><th scope="col">Framleitt eða móttekið innan nets</th><th scope="col">Ytri aðföng</th><th scope="col">Notað eða afhent</th><th scope="col">Tap og viðhald</th><th scope="col">Lokaforði</th></tr></thead><tbody>';
    for (var i = 0; i < 12; i++) {
      var r = rows[i] || {}, c = o.r.rows[i];
      h += '<tr><th scope="row" class="n">' + esc(VB.MONTHS[(sm - 1 + i) % 12]) + '</th><td class="n" id="bo-' + id + '-' + i + '">' + esc(VB.fmtNum(c.open)) + '</td>';
      ['i', 'e', 'o', 'l'].forEach(function (f) {
        var lab = { i: 'Framleitt eða móttekið', e: 'Ytri aðföng', o: 'Notað eða afhent', l: 'Tap og viðhald' }[f];
        h += '<td><input type="number" step="any" inputmode="decimal" id="br-' + id + '-' + i + '-' + f + '" aria-label="' + lab + ', ' + esc(VB.MONTHS[(sm - 1 + i) % 12]) + '" data-chg="balrow" data-id="' + id + '" data-i="' + i + '" data-f="' + f + '" value="' + (r[f] == null ? '' : esc(r[f])) + '"></td>';
      });
      h += '<td class="n out' + (c.close < 0 ? ' neg' : '') + '" id="bc-' + id + '-' + i + '">' + esc(VB.fmtNum(c.close)) + '</td></tr>';
    }
    h += '</tbody></table></div><p id="bs-' + id + '" class="prose">' + o.html + '</p>';
    h += '<div class="f"><label for="b-bt-' + id + '">Eitt verk sem eykur getuna næsta vetur</label><input type="text" maxlength="200" id="b-bt-' + id + '" data-chg="bal" data-id="' + id + '" data-f="bt" value="' + esc(b.bt || '') + '"></div>';
    h += '<div class="row"><button type="button" class="btn s" data-act="balfill" data-id="' + id + '">Afrita fyrsta mánuð niður</button>' +
      (S.ui.balDel === b.id ? '<span>Eyða þessum jöfnuði?</span><button type="button" class="btn s d" data-act="baldel" data-id="' + id + '">Já, eyða</button><button type="button" class="btn s" data-act="baldelask" data-id="">Hætta við</button>'
        : '<button type="button" class="btn s d" data-act="baldelask" data-id="' + id + '">Eyða jöfnuði</button>') + '</div></section>';
    return h;
  }
  function patchBal(id) {
    var b = live(D('bal')[id]); if (!b) return;
    b = VB.assign({ id: id }, b);
    var o = balOut(b);
    for (var i = 0; i < 12; i++) {
      var a = byId('bo-' + id + '-' + i), c = byId('bc-' + id + '-' + i); if (!a || !c) return;
      a.textContent = VB.fmtNum(o.r.rows[i].open); c.textContent = VB.fmtNum(o.r.rows[i].close);
      c.className = 'n out' + (o.r.rows[i].close < 0 ? ' neg' : '');
    }
    byId('bs-' + id).innerHTML = o.html;
  }
  function vVetur() {
    var bl = balances(), h = '<section class="lead"><h1>Fyrsti vetur og næsta vertíð</h1><p>Veldu eina þörf, eina einingu og eitt tímabil. Í ströngustu æfingunni eru ytri aðföng núll allan tímann.</p></section>';
    h += bl.map(balHtml).join('');
    h += '<section aria-labelledby="h-nb"><div class="sec-h"><h2 id="h-nb">Nýr jöfnuður</h2><p class="hint">Lokaforði hvers mánaðar flyst yfir í þann næsta. Neikvæð tala er skortur.</p></div><div class="row">' +
      [['Drykkjarvatn', 'L'], ['Matur', 'máltíðir'], ['Raforka', 'kWh'], ['Eldsneyti', 'L'], ['Útsæði og fræ', 'kg'], ['Annað', '']].map(function (p) { return '<button type="button" class="btn" data-act="baladd" data-n="' + p[0] + '" data-un="' + p[1] + '">' + icon(({'Drykkjarvatn':'cat-01','Matur':'cat-02','Raforka':'cat-04','Eldsneyti':'infra-fuel','Útsæði og fræ':'winter-seed'})[p[0]] || 'winter-cycle') + p[0] + '</button>'; }).join('') + '</div></section>';
    return h;
  }

  /* ---------- Meira: afrit, neyðarútgáfa, prentblöð, Verkin, heimildir ---------- */
  function vMeira() {
    var its = items(), hz = horizon(), ts = allTasks(), tsAll = VB.tasks(its, recOf, hz, today(), catName), h = '';
    var where = S.sync === 'local'
      ? (inClaude ? (S.guest ? 'Þú skoðar kerfið sem gestur og hefur ekki einkasvæði við þessa síðu. Það sem þú skráir er vistað á þessu tæki, í þessum vafra. Aðrir sem opna síðuna sjá það ekki.'
          : 'Þessi heimsókn hefur ekki einkasvæði. Það á við um þá sem opna síðuna af deilitengli, og getur líka gerst ef svæðið svarar ekki. Það sem þú skráir er vistað á þessu tæki, í þessum vafra. Aðrir sem opna síðuna sjá það ekki.')
        : 'Gögnin eru aðeins vistuð á þessu tæki, í þessum vafra. Sæktu afrit reglulega.')
      : S.sync === 'error' ? 'Vistun í einkasvæðið mistókst (' + esc(S.syncCode) + '). Breytingarnar eru geymdar á þessu tæki á meðan.'
        : S.sync === 'slow' ? 'Næ ekki sambandi við einkasvæðið. Breytingarnar eru geymdar á þessu tæki og fara inn þegar samband næst.'
          : 'Gögnin eru vistuð í einkasvæði þínu við þessa síðu og fylgja þér á milli tækja þar sem þú ert skráður inn. Aðrir sem fá aðgang að síðunni sjá ekki þín gögn. Afrit er geymt á þessu tæki.';
    if (S.localFail) where = 'Þetta tæki tekur ekki við gögnum núna: geymslan er full eða lokuð. ' + (S.sync === 'db' ? 'Breytingarnar eru vistaðar í einkasvæði þínu, en ekkert afrit er á tækinu.' : 'Það sem þú skráir lifir aðeins á meðan síðan er opin. Sæktu afrit núna.');
    h += '<section class="stack" aria-label="Fleiri svæði"><p class="row" id="mode-row"><strong>Viðmót</strong><button type="button" class="btn s" data-act="vmode" data-v="1" aria-pressed="' + simple() + '">Einfalt</button><button type="button" class="btn s" data-act="vmode" data-v="0" aria-pressed="' + !simple() + '">Allt kerfið</button></p>' +
      '<ul class="navl"><li><a href="#gat"><strong>Gátlistar</strong><span>Stutta leiðin: einn smellur á línu, ekkert að telja.</span></a></li>' +
      '<li><a href="#bok"><strong>Bókin</strong><span>Gátlistarnir og það helsta sem þarf að kunna, til prentunar.</span></a></li>' +
      '<li><a href="#innkaup"><strong>Innkaup</strong><span>Áætlun úr reiknivélinni, innkaupalisti, pantanir og móttaka.</span></a></li>' +
      '<li><a href="#byrja"><strong>Forsendur heimilisins</strong><span>' + (setupRaw() && setupRaw().d ? esc(setupSentenceNow()) : 'Virkja mitt viðbúnaðarkerfi: hverja, hvar og hve lengi.') + '</span></a></li>' +
      (simple() ? '<li><a href="#heim"><strong>Forsíða alls kerfisins</strong><span>Talning, staðan á hverjum stað og listinn í heild.</span></a></li>' : '') + '<li><a href="#vetur"><strong>Vetur</strong><span>Jöfnuður yfir veturinn: forði, notkun og næsta vertíð.</span></a></li>' +
      '<li><a href="#netid"><strong>Hópur og staðir</strong><span>Hverjir eru í hópnum, dvalarstaðir og fólk sem má leita til.</span></a></li></ul></section>';
    h += cfSection();
    h += '<section aria-labelledby="h-lang" class="stack" id="lang-sec"><div class="sec-h" style="margin:0"><h2 id="h-lang">Tungumál</h2><p class="hint">Birtingin er á íslensku eða ensku. Skráningin, magnið og útreikningarnir eru þeir sömu á báðum málum. Valið er geymt á þessu tæki.</p></div>' +
      langSwitch('lang-meira') + (window.VB_I18N && VB_I18N.lang() === 'en' ? '<p class="hint">' + esc(langStatus()) + '</p>' : '') + '</section>';
    h += '<section aria-labelledby="h-d" class="stack"><div class="sec-h" style="margin:0"><h2 id="h-d">Gögn og afrit</h2></div><p class="prose">' + where + ' Skráðu ekki PIN, kortanúmer, lykilorð eða nákvæma felustaði.</p>';
    if (S.sync === 'error') h += '<p><button type="button" class="btn" data-act="retry">Reyna aftur</button></p>';
    h += '<div class="cards">' +
      '<div class="card"><h3>Afrit</h3><p class="hint">Ein skrá með öllum færslum. Hægt að lesa inn á öðru tæki. Sama skrá lesin inn tvisvar breytir engu.</p>' +
      '<div class="f"><label for="bk-pw">Lykilorð fyrir afritið (valfrjálst)</label><input type="password" id="bk-pw" autocomplete="new-password"></div>' +
      '<div class="row"><button type="button" class="btn p" data-act="backup">' + icon('action-backup') + 'Sækja afrit</button></div>' +
      '<div class="checks"><label><input type="checkbox" id="bk-rs">Endurheimta líka færslur sem hefur verið eytt</label></div>' +
      '<div class="f"><label for="bk-in">Lesa inn afrit</label><input type="file" id="bk-in" accept=".json,application/json" data-chg="import"></div>' + impPreviewHtml() +
      (S.ui.encImport ? '<div class="f"><label for="bk-ip">Afritið er dulkóðað. Lykilorð</label><input type="password" id="bk-ip" autocomplete="off"></div><div class="row"><button type="button" class="btn" data-act="decrypt">Opna afritið</button></div>' : '') + '</div>' +
      '<div class="card"><h3>Persónulag</h3><p class="hint">CSV-skrá með forgangi, eigin viðmiðum, magni og athugasemdum á atriði, til dæmis úr rýni. Hún bætir við en skrifar ekki yfir það sem þú hefur skráð. Sama skrá lesin inn tvisvar breytir engu.</p>' +
      '<div class="f"><label for="ly-in">Lesa inn persónulag</label><input type="file" id="ly-in" accept=".csv,text/csv,text/plain" data-chg="layer"></div>' +
      (S.ui.layerMsg ? '<p class="note" id="ly-msg">' + esc(S.ui.layerMsg) + '</p>' : '') + '</div>' +
      '<div class="card"><h3>Neyðarútgáfa</h3><p class="hint">Ein HTML-skrá með kerfinu og gögnunum þínum eins og þau eru núna. Hún flytur líka öll tákn og myndir. Hún opnast án nets í hvaða vafra sem er. Geymdu hana á símanum, tölvunni og minnislykli, og sæktu nýja eftir stórar breytingar. Skráin er ódulkóðuð.</p><div class="row"><button type="button" class="btn p" data-act="offline">' + icon('action-emergency') + 'Sækja neyðarútgáfu</button></div></div>' +
      '<div class="card"><h3>Prentblöð</h3><p class="hint">Aðgerðablaðið, staðir og tengiliðir, dagbókarblað og listinn með stöðu. Opnaðu skrána og prentaðu. Geymdu útprentun þar sem allir á heimilinu finna hana.</p><div class="row"><button type="button" class="btn p" data-act="print">' + icon('action-print') + 'Sækja prentblöð</button></div></div></div>';
    h += '<div id="copybox"></div></section>';

    var rows = listRows(), sf = VB.shortfalls(rows), unk = rows.filter(function (x) { return x.st === 'unknown'; }).length;
    h += '<section aria-labelledby="h-ls" class="stack"><div class="sec-h" style="margin:0"><h2 id="h-ls">Listar og samanburður</h2><p class="hint">Miðað við þrepið ' + esc(VB.TIERS[hz - 1].n) + (persons() ? ' og ' + persons() + ' manns.' : '. Fjöldi í hópnum er óskráður, svo viðmið á mann reiknast ekki.') + '</p></div>' +
      '<p class="prose">' + sf.length + ' ' + VB.plural(sf.length, 'atriði', 'atriði') + ' í birgðum og búnaði vantar eða ' + VB.plural(sf.length, 'er', 'eru') + ' til að hluta. ' + unk + ' ' + VB.plural(unk, 'atriði er óyfirfarið', 'atriði eru óyfirfarin') + ' og ' + VB.plural(unk, 'kemur', 'koma') + ' ekki fram á innkaupalista fyrr en búið er að telja.</p>' +
      '<div class="row"><button type="button" class="btn p" data-act="shopcsv"' + (sf.length ? '' : ' disabled') + '>Sækja innkaupalista</button><button type="button" class="btn" data-act="shopcopy"' + (sf.length ? '' : ' disabled') + '>Afrita innkaupalista</button>' +
      '<button type="button" class="btn" data-act="listcsv">Sækja heildarlista með stöðu</button><button type="button" class="btn" data-act="invcsv">Sækja eignaskrá</button></div>' +
      '<p class="hint">Skrárnar eru CSV og opnast í töflureikni. Heildarlistinn er allur viðmiðunarlistinn með viðmiði, því sem er til á hverjum stað og því sem vantar. Eignaskráin er aðeins það sem er til.</p></section>';

    h += '<section aria-labelledby="h-vk" class="stack"><div class="sec-h" style="margin:0"><h2 id="h-vk">Verkefni fyrir Verkin</h2><p class="hint">Eitt úrbótaverk fyrir hverja þörf sem vantar eða er til að hluta á þrepinu ' + esc(VB.TIERS[hz - 1].n) + ', og sérstakt verk fyrir prófun eða yfirferð. Ætlað í eitt verkefni sem heitir Viðbúnaður. Hvert verk hefur fast auðkenni svo sama verkið verði ekki til tvisvar, og forgangur atriðis fylgir með (1 til 3, annars 4).</p></div>' +
      '<div class="checks"><label><input type="checkbox" id="tk-pr" data-chg="onlypr"' + (S.ui.onlyPr ? ' checked' : '') + '>Aðeins atriði með forgang</label></div>' +
      '<p class="prose" id="tk-n">' + ts.length + ' ' + VB.plural(ts.length, 'verk', 'verk') + ' núna' + (S.ui.onlyPr ? ' af ' + tsAll.length : '') + '.' + (ts.length ? ' Fyrst: ' + esc(ts[0].title) + '.' : '') + '</p>' +
      '<div class="row"><button type="button" class="btn" data-act="taskscopy"' + (ts.length ? '' : ' disabled') + '>Afrita lista</button><button type="button" class="btn" data-act="tasksfile"' + (ts.length ? '' : ' disabled') + '>Sækja sem JSON</button></div></section>';

    h += '<section aria-labelledby="h-hm"><div class="sec-h"><h2 id="h-hm">Heimildir</h2><p class="hint">Lesnar 3. og 4. desember 2026. Merkið „Mat“ á atriði þýðir hönnunartillaga, ekki opinbert viðmið.</p></div><ul class="scen">' +
      SEED.sources.map(function (s) {
        return '<li><p><strong>' + esc(s.codes.map(function (c) { return SRC[c] || c; }).join(', ')) + '</strong></p><p class="prose">' + esc(s.t) + '</p><p class="row">' +
          s.links.filter(function (l) { return /^https:\/\//.test(l.u); }).map(function (l) { return '<a href="' + esc(l.u) + '"' + (inClaude ? '' : ' target="_blank"') + ' rel="noopener noreferrer">' + esc(l.t) + '</a>'; }).join('') + '</p></li>';
      }).join('') + '</ul></section>';

    h += '<section aria-labelledby="h-um" class="stack"><div class="sec-h" style="margin:0"><h2 id="h-um">Um kerfið</h2></div><div class="colophon">' + BRAND + '<div><strong>Viðbúnaðarkerfið</strong><span>Það sem er og það sem þarf</span></div></div>' +
      '<p class="prose" id="ver">Útgáfa ' + VB.VERSION + '. Efnisútgáfa ' + esc((SEED.efni || {}).v || 'óskráð') + '. ' + its.length + ' atriði í ' + cats().length + ' flokkum, með þínum eigin. Listinn er tillaga að fullum viðbúnaði fyrir hóp sem þarf að vera sjálfum sér nógur. Viðmið um magn eru tillögur sem þú getur breytt á hverju atriði.</p>' +
      '<p class="prose">Hvaðan viðmiðin koma: opinberar leiðbeiningar þar sem þær ná til, viðmið um ársforða frá samfélögum sem halda slíkan forða, reynsla fólks sem lifði umsátur, og íslensk lög um vopn og veiðar. Atriði merkt „Mat“ eru mitt mat og ekki opinbert viðmið.</p>' +
      '<p class="prose">Listinn er þinn: heiti, skýringar, viðmið, þrep, flokkur og fyrirsagnir eru breytanleg, og upprunalegi textinn geymist svo hægt sé að endurstilla. Breytingarnar eru geymdar með gögnunum þínum, ekki í grunnlistanum.</p>' +
      '<p class="prose">Kerfið telur ekkert tilbúið fyrr en það er merkt staðfest, prófað, sýnt eða æft. Það reiknar hvorki lyfjaskammta né gefur fyrirmæli um rýmingu. Opinber fyrirmæli ganga alltaf fyrir, og gildandi lög ráða því hvað má eiga og gera.</p>' +
      '<p class="prose">Greiningin „Hvað brestur fyrst?“ metur hvern dvalarstað fyrir sig: aðeins það sem er talið og skráð á staðinn telst, og búnaður sem er til en óprófaður er sýndur sem óprófaður. Hún nær til vatns, matar, eldunar, hita, svefnbúnaðar, ljóss, hreinlætis, salernis, bleyja og útvarps. Lyf og heilsa eru ekki reiknuð.</p>' +
      '<p class="prose">Reglurnar eru varfærnar. Það sem er merkt ónothæft telst ekki. Eldsneyti telst aðeins með tæki sem brennir því og er á staðnum. Vatn umfram geymt vatn telst aðeins þegar bólið er staðfest, hreinsun prófuð og afköst mæld á staðnum.</p>' +
      (visual.credits ? '<p class="prose">' + esc(visual.credits) + '</p><details class="vb-guide"><summary>Leyfistextar fyrir tákn og letur</summary><pre class="lic" translate="no" lang="en">' + esc(visual.license) + '</pre></details>' : '') +
      '<p class="prose">Ekki komið enn: lotur og fyrningardagar á birgðum, deiling milli heimila og bein tenging við Verkin og Æð.</p>' +
      '<div class="row">' + (S.ui.wipeAsk ? '<span>' + (S.sync === 'local' ? 'Eyða öllum færslum á þessu tæki, í þessum vafra? Það verður ekki afturkallað.' : 'Eyða öllum þínum færslum á öllum tækjum? Það verður ekki afturkallað.') + '</span><button type="button" class="btn d" data-act="wipe">Já, eyða öllu</button><button type="button" class="btn" data-act="wipeno">Hætta við</button>'
        : '<button type="button" class="btn d" data-act="wipeask">Eyða öllum gögnum</button>') + '</div></section>';
    return h;
  }
  function allTasks() {
    var ts = VB.tasks(items(), recOf, horizon(), today(), catName, { onlyPr: !!S.ui.onlyPr });
    if (!S.ui.onlyPr) balances().forEach(function (b) { if (b.bt) ts.push({ id: 'vidb/vetur-' + b.id + '/verk', title: b.bt, project: 'Viðbúnaður', priority: 4, note: 'Uppbyggingarverk úr vetrarjöfnuði: ' + (b.n || ''), ref: b.id, kind: 'build' }); });
    return ts;
  }

  function listRows() { return VB.compare(items(), rawRec, ctx(), horizon(), today()); }
  function groupName(it) { var gs = groupsOf(it.c); for (var i = 0; i < gs.length; i++) if (gs[i].id === it.g) return gs[i].n; return it.own ? 'Eigin atriði' : ''; }
  function numCsv(n) { return n == null ? '' : String(Math.round(n * 1000) / 1000).replace('.', ','); }
  function fullCsv(rows) {
    var pl = places(), head = ['Flokkur', 'Undirflokkur', 'Þrep', 'Tegund', 'Atriði', 'Viðmið', 'Viðmið hópsins', 'Eining', 'Til alls'].concat(pl.map(function (p) { return p.n; }), ['Vantar', 'Staða', 'Auðkenni', 'Á leiðinni', 'Forgangur', 'Nýtanlegt']);
    return VB.csv([head].concat(rows.map(function (x) {
      var raw = rawRec(x.it), pq = VB.placeQty(raw);
      return [catName(x.it.c), groupName(x.it), VB.TIERS[x.it.t - 1].n, x.it.k, x.it.n, VB.targetText(x.it), numCsv(x.T), x.un, numCsv(x.it.pp ? null : x.q)].concat(pl.map(function (p) { return numCsv(pq[p.id]); }), [numCsv(x.miss), stName(x.it, x.st), x.it.id, numCsv(transit(x.it.id) || null), VB.prOf(raw) || '', numCsv(x.it.pp ? null : x.use)]);
    })));
  }
  function shopCsv() {
    return VB.csv([['Flokkur', 'Undirflokkur', 'Atriði', 'Vantar', 'Eining', 'Til', 'Viðmið hópsins', 'Þrep', 'Nýtanlegt']].concat(VB.shortfalls(listRows()).map(function (x) {
      return [catName(x.it.c), groupName(x.it), x.it.n, numCsv(x.miss), x.un, numCsv(x.q), numCsv(x.T), VB.TIERS[x.it.t - 1].n, numCsv(x.use)];
    })));
  }
  function shopText() {
    var out = [], last = 0;
    VB.shortfalls(listRows()).forEach(function (x) {
      if (x.it.c !== last) { last = x.it.c; out.push((out.length ? '\n' : '') + catName(last)); }
      out.push('- ' + x.it.n + (x.miss ? ': vantar ' + VB.fmtQty(x.miss) + (x.un ? ' ' + x.un : '') : ''));
    });
    return out.join('\n');
  }
  function saveCsv(name, data, okMsg) {
    saveFile(name, data).then(function (ok) { if (ok) toast(okMsg); else copyBox(data, 'Niðurhal er ekki í boði hér. Afritaðu textann og vistaðu hann sem ' + name); }).catch(saveFailed);
  }

  /* ---------- Innkaup (0.15): áætlun úr reiknivélinni, innkaupalisti, pantanir og móttaka ----------
     Áætlunarskrá af vefnum er lesin inn eftir forskoðun. Stað velur notandinn. Talan í appinu gildir þar sem hún er til;
     ósamræmi er geymt þar til notandinn velur. Pöntun hækkar ekkert. Aðeins skráð móttaka bætir við birgðir á staðnum,
     einu sinni. Kjarninn er í aaetlun.js (window.VBA), sá sami og reiknivélin notar. */
  var VBA = window.VBA;
  var PLAN_NAMES = { water: 'Drykkjarvatn', lamp: 'Höfuðljós', radio: 'Rafhlöðuknúið FM-útvarp', firstaid: 'Skyndihjálpartaska', opener: 'Handvirkur dósaopnari',
    power: 'Hleðslubanki með snúru', tissue: 'Salernispappír', nappies: 'Bleyjur', wipes: 'Blautþurrkur', soap: 'Sápa', milk: 'Tilbúin ungbarnamjólk',
    petWater: 'Vatn fyrir gæludýr', petFood: 'Venjulegt fóður', foodStock: 'Annar matur til', 'food-rest': 'Annar matur að eigin vali' };
  function plans() {
    var m = D('plans'), out = [];
    for (var k in m) if (VB.has(m, k)) { var r = live(m[k]); if (r && r.st) out.push(VB.assign({ key: k }, r)); }
    out.sort(function (a, b) { return VB.num(b.at) - VB.num(a.at); });
    return out;
  }
  function activePlan() { return plans()[0] || null; }
  function planRead(p) { return { state: p.st, water: p.w === 'fill' ? 'fill' : 'buy', open: true, omitted: p.om || [], reglur: p.rv || '' }; }
  function orderDocs() { return VBA.split(D('orders')); }
  function lineName(id, kind, nm, fill) {
    if (kind === 'product') return nm || 'Matvara';
    if (id === 'water') return fill ? 'Fylla drykkjarvatnsílát heima' : 'Drykkjarvatn til kaupa';
    return PLAN_NAMES[id] || nm || id;
  }
  /* Heiti staðar eins og það er skráð: A, B og C bera stafinn í heitinu, aðrir ekki. */
  /* Heiti matvöru er texti notandans eða framleiðandans: aldrei þýtt, líka í forskoðun áður en það er vistað. */
  function nameHtml(kind, text) { return kind === 'product' ? '<span translate="no">' + esc(text) + '</span>' : esc(text); }
  function plName(id) { return placeName(id) || id; }
  function recOfItem(id) { var it = itemById(id); return it ? rawRec(it) : null; }
  /* Nothæft magn á stað fyrir línu áætlunar: úr appinu þar sem línan á atriði, annars tala áætlunar og það sem hefur borist á hana. */
  function planAvail(p, read, place) {
    var av = {}, got = VBA.receivedByLine(orderDocs().receipts, p ? p.key : '', place);
    VBA.stockLines(read).forEach(function (l) {
      if (l.kind === 'water') av.water = VB.drinkWater(items(), rawRec, { place: place, store: drinkStore() }).litres;
      else if (l.item && l.kind !== 'kcal' && l.kind !== 'pet') { var r = recOfItem(l.item); av[l.id] = r ? VB.usableAt(r, place) : 0; }
      else av[l.id] = l.plan + (got[l.id] || 0);
    });
    if (got.milk) av.milk = got.milk;
    return av;
  }
  /* Talan í appinu á staðnum fyrir forskoðun: null ef ekkert er skráð þar. */
  function appAt(place) {
    return function (item, l) {
      var r = recOfItem(item); if (!r || !VB.has(VB.placeQty(r), place)) return null;
      return l.kind === 'water' ? VB.drinkWater(items(), rawRec, { place: place, store: drinkStore() }).litres : VB.usableAt(r, place);
    };
  }
  function planShop(p) {
    var read = planRead(p), place = p.pl || 'A', od = orderDocs();
    return VBA.shopping(read, planAvail(p, read, place), VBA.openByLine(od.orders, od.receipts, p.key, place), { omitted: p.om || [] });
  }
  /* Skrifar margar færslur í einni vistun, svo aðgerð sé annaðhvort öll skráð eða ekkert af henni. */
  function putMany(ws) {
    var now = Date.now(), cust = false;
    ws.forEach(function (w) { var rec = w[2]; if (rec.tv) delete rec.tv; rec.u = now; D(w[0])[w[1]] = rec; if (w[0] === 'custom' || w[0] === 'edits') cust = true; });
    if (cust) bump();
    saveLocal();
    ws.forEach(function (w) { queue(w[0], w[1]); });
  }
  /* Matvara úr áætlun verður eigið atriði í flokknum Matur, með orku á pakkningu, svo hún teljist með í greiningunni. */
  function productWrite(id, name, kc, ws) {
    if (itemById(id)) return;
    ws.push(['custom', id, { n: String(name).slice(0, 140), c: 2, t: 1, k: 'Birgðir', m: '', q: null, kc: VB.num(kc) > 0 ? VB.num(kc) : 0 }]);
  }
  function itemDoc(id) { var it = itemById(id); return it ? docOf(it) : 'i02'; }
  /* Móttökur sem eiga eftir að koma inn á birgðir, t.d. eftir samstillingu við annað tæki. Atriði sem er ekki til hér enn bíður. */
  function reconcileReceipts() {
    if (!VBA) return 0;
    var fix = VBA.reconcile(orderDocs().receipts, function (id) { return itemById(id) ? recOfItem(id) : { ri: { _: 1 }, ct: { _: 1 } }; })
      .filter(function (f) { return !!itemById(f.item); });
    if (fix.length) putMany(fix.map(function (f) { return [itemDoc(f.item), f.item, f.rec]; }));
    return fix.length;
  }

  function planErr(e) {
    var c = e && e.code;
    return c === 'version' ? 'Áætlunin er af útgáfu sem þetta app les ekki. Ekkert var lesið inn.'
      : c === 'value' ? 'Gildi í áætluninni stenst ekki prófun. Ekkert var lesið inn.'
      : c === 'json' ? 'Skráin er skemmd eða ekki JSON. Ekkert var lesið inn.'
      : c === 'size' ? 'Skráin er of stór fyrir áætlun. Ekkert var lesið inn.'
      : 'Þetta er ekki áætlunarskrá úr reiknivélinni. Ekkert var lesið inn.';
  }
  function planOpenText(text) {
    var read;
    try { read = VBA.readPlanText(text); } catch (e) { S.ui.plPrev = null; S.ui.plErr = planErr(e); render(); toast(S.ui.plErr); return; }
    var key = VBA.planKey(read);
    S.ui.plErr = null;
    if (live(D('plans')[key])) { S.ui.plPrev = null; render(); toast('Þessi áætlun er þegar opin. Ekkert breyttist.'); return; }
    var last = activePlan();
    S.ui.plPrev = { read: read, key: key, place: (last && last.pl) || 'A', pick: {}, adopt: {} };
    render();
    var b = byId('pl-prev'); if (b) b.scrollIntoView({ block: 'start' });
  }
  function planImport() {
    var x = S.ui.plPrev; if (!x) return;
    var place = x.place, now = Date.now(), ws = [], ch = {}, cf = {};
    VBA.preview(x.read, appAt(place)).forEach(function (l) {
      if (l.cls === 'auto' && x.adopt[l.id] !== false) count(l, l.plan);
      else if (l.cls === 'choice') {
        if (x.pick[l.id] === 'plan') { count(l, l.plan); ch[l.id] = 'plan'; }
        else if (x.pick[l.id] === 'app') ch[l.id] = 'app';
        else cf[l.id] = { app: l.app, plan: l.plan };
      }
    });
    function count(l, v) {
      if (l.kind === 'product') productWrite(l.item, l.name, l.energy, ws);
      var cur = recOfItem(l.item), unit = l.kind === 'product' ? VBA.PRODUCT_UNIT : l.unit;
      ws.push([l.kind === 'product' ? 'i02' : itemDoc(l.item), l.item, VB.markCount(VB.setPlaceQty(cur, place, v, unit), place, now)]);
    }
    ws.push(['plans', x.key, { rv: x.read.reglur || VBA.RULES, at: now, pl: place, st: x.read.state, w: x.read.water, om: x.read.omitted || [], ch: ch, cf: cf, ec: 0 }]);
    putMany(ws);
    S.ui.plPrev = null; S.ui.plPick = null; render();
    toast('Áætlunin er lesin inn.');
  }
  /* Ósamræmi leyst eftir á: tala appsins haldist, eða tala áætlunarinnar skráð á staðinn. */
  function planResolve(id, which) {
    var p = activePlan(); if (!p || !p.cf || !p.cf[id]) return;
    var rec = VB.assign({}, p); delete rec.key; rec.cf = VB.assign({}, p.cf); rec.ch = VB.assign({}, p.ch || {});
    var c = rec.cf[id], ws = []; delete rec.cf[id]; rec.ch[id] = which;
    if (which === 'plan') {
      var l = VBA.stockLines(planRead(p)).filter(function (x) { return x.id === id; })[0];
      if (l) ws.push([itemDoc(l.item), l.item, VB.markCount(VB.setPlaceQty(recOfItem(l.item), p.pl, c.plan, l.unit), p.pl, Date.now())]);
    }
    ws.push(['plans', p.key, rec]);
    putMany(ws); render();
  }

  function kv(label, value, cls) { return '<div class="kv' + (cls ? ' ' + cls : '') + '"><span>' + esc(label) + '</span><b>' + esc(value) + '</b></div>'; }
  function qty(n, u) { return VB.fmtNum(n) + ' ' + u; }
  function packText(l) {
    if (l.kind === 'product') return qty(l.buy, VBA.PRODUCT_UNIT);
    if (l.unit === 'kcal') return qty(l.buy, 'kcal');
    if (l.pack && l.pack !== 1) return VB.fmtNum(l.packs) + ' × ' + qty(l.pack, l.unit);
    return qty(l.buy, l.unit);
  }
  function planPreviewHtml() {
    var x = S.ui.plPrev; if (!x) return '';
    var s = x.read.state, m = VBA.calculate(s), pv = VBA.preview(x.read, appAt(x.place));
    var BADGE = { same: ['Sama tala', 'own'], auto: ['Verður skráð', 'pr'], choice: ['Veldu', 'pr'], plan: ['Fylgir áætluninni', ''], none: ['Ekkert til', ''] };
    return '<section class="card imp-p pl-prev" id="pl-prev" role="region" aria-labelledby="h-plp"><h2 id="h-plp">Forskoðun áætlunar</h2>' +
      '<div class="kvs">' + kv('Fólk', String(s.people.length)) + kv('Dagar', String(m.days)) + kv('Fyrsti dagur', fmtDate(s.start)) + kv('Reglur', x.read.reglur || VBA.RULES) + '</div>' +
      '<div class="f"><label for="pl-place">Geymslustaður</label><select id="pl-place" data-chg="plplace">' + places().map(function (p) { return opt(p.id, plName(p.id), x.place); }).join('') + '</select></div>' +
      '<p class="hint">Birgðirnar eru bornar saman við það sem er skráð í appinu á þessum stað. Tala appsins breytist aðeins ef þú velur það.</p>' +
      '<ul class="pl-lines">' + pv.filter(function (l) { return !(l.cls === 'none' && l.kind !== 'water'); }).map(function (l) {
        var b = BADGE[l.cls] || ['', ''], nm = l.kind === 'product' ? l.name : (PLAN_NAMES[l.id] || l.name), u = l.kind === 'product' ? VBA.PRODUCT_UNIT : l.unit, h = '<li data-id="' + esc(l.id) + '" data-cls="' + l.cls + '"><div class="pl-h"><strong>' + nameHtml(l.kind, nm) + '</strong>' + (b[0] ? '<span class="b ' + b[1] + '">' + esc(b[0]) + '</span>' : '') + '</div><div class="kvs">' +
          kv('Áætlunin', qty(l.plan, u)) + (l.app != null ? kv('Appið', qty(l.app, u)) : '') + '</div>';
        if (l.kind === 'product' && !l.known) h += '<p class="hint">Ný vara: skráð sem eigið atriði.</p>';
        if (l.cls === 'auto') h += '<label class="chk"><input type="checkbox" data-chg="pladopt" data-id="' + esc(l.id) + '"' + (x.adopt[l.id] === false ? '' : ' checked') + '> <span>Skrá töluna úr áætluninni á staðinn</span></label>';
        if (l.cls === 'choice') h += '<fieldset class="pl-ch"><legend>Hvor talan gildir?</legend>' +
          '<label class="chk"><input type="radio" name="plc-' + esc(l.id) + '" value="app" data-chg="plpick" data-id="' + esc(l.id) + '"' + (x.pick[l.id] === 'app' ? ' checked' : '') + '> <span>Halda tölu appsins</span></label>' +
          '<label class="chk"><input type="radio" name="plc-' + esc(l.id) + '" value="plan" data-chg="plpick" data-id="' + esc(l.id) + '"' + (x.pick[l.id] === 'plan' ? ' checked' : '') + '> <span>Nota tölu áætlunarinnar</span></label>' +
          (x.pick[l.id] ? '' : '<p class="hint">Án vals gildir tala appsins og ósamræmið bíður þín á innkaupalistanum.</p>') + '</fieldset>';
        return h + '</li>';
      }).join('') + '</ul>' +
      '<div class="row"><button type="button" class="btn p" data-act="plok">Lesa inn</button><button type="button" class="btn" data-act="plno">Hætta við</button></div></section>';
  }
  function shopLineHtml(l, p) {
    var picked = !l.omitted, u = l.kind === 'product' ? VBA.PRODUCT_UNIT : l.unit;
    var h = '<li class="shop-l' + (l.buy > 0 ? '' : ' done') + '" data-id="' + esc(l.id) + '"><div class="pl-h">' +
      (l.kind !== 'kcal' && l.buy > 0 ? '<label class="chk"><input type="checkbox" data-chg="plomit" data-id="' + esc(l.id) + '"' + (picked ? ' checked' : '') + '> <strong>' + nameHtml(l.kind, lineName(l.id, l.kind, l.name, l.fill)) + '</strong></label>'
        : '<strong>' + nameHtml(l.kind, lineName(l.id, l.kind, l.name, l.fill)) + '</strong>') +
      (l.buy > 0 ? '<b class="shop-n">' + esc(packText(l)) + '</b>' : l.open > 0 ? '<span class="b pr">Í pöntun</span>' : '') + '</div><div class="kvs">' +
      (l.kind === 'product' ? kv('Til á staðnum', qty(l.avail, u)) + kv('Í pöntun', qty(l.open, u)) + kv('Kaupa', qty(l.buy, u))
        : l.kind === 'kcal' ? kv('Vantar', qty(l.missing, 'kcal'))
        : kv('Þörf', qty(l.need, u)) + kv('Til á staðnum', qty(l.avail, u)) + kv('Í pöntun', qty(l.open, u)) + kv('Vantar', qty(l.missing, u))) + '</div>';
    if (l.kind === 'kcal') h += '<p class="hint">Bættu matvöru við áætlunina á vefnum, eða skráðu eigin mat í listanum.</p>';
    if (l.id === 'radio') h += '<p class="hint">Gátlisti appsins nefnir líka varaútvarp með sveif eða sólarhleðslu. Það er ekki á þessum lista.</p>';
    if (l.id === 'water' && l.fill) {
      var c = VBA.containers(l.missing, l.pack, p.ec);
      h += '<div class="fields"><div class="f"><label for="pl-ec">Tóm ílát til</label><input type="number" inputmode="numeric" min="0" id="pl-ec" data-chg="plec" value="' + esc(VB.num(p.ec) || '') + '"></div></div>' +
        '<div class="kvs">' + kv('Ílát alls', String(c.total)) + kv('Til viðbótar', String(c.extra)) + '</div><p class="hint">Lítrarnir teljast þegar fyllt hefur verið á og það er skráð sem móttaka.</p>';
    }
    return h + '</li>';
  }
  function planHtml(p) {
    var sh = planShop(p), read = planRead(p);
    if (sh.error) return '<section class="card"><p>' + esc('Gildi í áætluninni stenst ekki prófun. Ekkert var lesið inn.') + '</p></section>';
    var w = sh.water, f = sh.food, h = '<section aria-labelledby="h-plan" class="stack" id="pl-act"><div class="sec-h" style="margin:0"><h2 id="h-plan">Áætlunin</h2></div>' +
      '<div class="kvs">' + kv('Fólk', String(sh.people)) + kv('Dagar', String(sh.days)) + kv('Fyrsti dagur', fmtDate(sh.start)) + kv('Staður', plName(p.pl)) + kv('Lesin inn', fmtDate(VB.ymd(new Date(VB.num(p.at))))) + '</div>';
    var cfs = Object.keys(p.cf || {});
    if (cfs.length) h += '<div class="card warn-c" id="pl-cf"><h3>Ósamræmi</h3><p>Áætlunin og appið segja ólíkt. Miðað er við tölu appsins þar til þú velur.</p><ul class="pl-lines">' + cfs.map(function (id) {
      var c = p.cf[id], l = VBA.stockLines(read).filter(function (x) { return x.id === id; })[0] || { kind: '', unit: '' }, u = l.kind === 'product' ? VBA.PRODUCT_UNIT : l.unit;
      return '<li data-id="' + esc(id) + '"><div class="pl-h"><strong>' + nameHtml(l.kind, lineName(id, l.kind, l.name)) + '</strong></div><div class="kvs">' + kv('Áætlunin', qty(c.plan, u)) + kv('Appið', qty(c.app, u)) + '</div>' +
        '<div class="row"><button type="button" class="btn s" data-act="plres" data-id="' + esc(id) + '" data-v="app">Halda tölu appsins</button><button type="button" class="btn s" data-act="plres" data-id="' + esc(id) + '" data-v="plan">Nota tölu áætlunarinnar</button></div></li>';
    }).join('') + '</ul></div>';
    if (w.capped || w.beyond > 0) h += '<div class="card"><h3>Vatn yfir allt tímabilið</h3><div class="kvs">' + kv('Notkun alls', qty(w.total, 'L')) + kv('Til á staðnum', qty(w.avail, 'L')) +
      kv('Heilir dagar með vatninu', String(w.fullDays)) + (w.firstDay ? kv('Fyrsti ótryggi dagur', String(w.firstDay)) : '') + kv('Umfram geymslu', qty(w.beyond, 'L')) + '</div>' +
      '<p class="hint">Geymt vatn telst í mest 14 daga. Það sem er umfram þarf staðfesta vatnsleið: ból, hreinsun og mæld afköst. Það er ekki keypt núna.</p></div>';
    var buy = sh.lines.filter(function (l) { return l.buy > 0; }), short = sh.lines.filter(function (l) { return l.missing > 0 || l.kind === 'kcal'; }),
      done = sh.lines.filter(function (l) { return !(l.missing > 0) && l.kind !== 'kcal'; }), waiting = short.some(function (l) { return l.open > 0; });
    /* Næsta skref: panta það sem vantar, skrá móttöku á það sem er í pöntun, eða ekkert. */
    h += '<p class="next-s" id="pl-next"><strong>Næsta skref:</strong> <span>' + esc(buy.some(function (l) { return !l.omitted && l.kind !== 'kcal'; }) ? 'Veldu það sem á að panta og ýttu á Panta valið.'
      : waiting ? 'Skráðu móttöku þegar sendingin kemur.' : short.length ? 'Veldu mat sem fyllir upp í orkuna sem vantar.' : 'Allt er komið. Áætlunin er uppfyllt á staðnum.') + '</span></p>';
    h += '<h3 id="h-shop">Innkaupalisti</h3>' + (short.length ? '<ul class="shop" aria-labelledby="h-shop">' + short.map(function (l) { return shopLineHtml(l, p); }).join('') + '</ul>' : '<p class="note">Skráðar birgðir ná markmiðinu fyrir allar línur.</p>');
    if (f.gap > 0) h += '<div class="kvs food-k">' + kv('Matarorka sem vantar', qty(f.gap, 'kcal')) + kv('Valin matarkaup ná', qty(f.chosen, 'kcal')) + kv('Óvalið', qty(f.unchosen, 'kcal')) + '</div>';
    if (sh.infant.unknownMilkDays) h += '<p class="note">' + esc('Mjólkurnotkun ungbarns er óskráð. Yfirfarðu fæði barnsins sérstaklega.') + '</p>';
    if (done.length) h += '<details class="vb-guide"><summary>Nóg til á staðnum</summary><ul class="shop">' + done.map(function (l) { return shopLineHtml(l, p); }).join('') + '</ul></details>';
    if (buy.length) h += '<div class="f"><label for="pl-seller">Hvar er pantað? (valfrjálst)</label><input type="text" id="pl-seller" maxlength="60" autocomplete="off"></div>' +
      '<div class="row"><button type="button" class="btn p" data-act="plorder">Panta valið</button><button type="button" class="btn" data-act="plcsv">' + icon('action-csv') + 'Sækja innkaupalista</button></div>' +
      '<p class="hint">Pöntun hækkar ekki birgðirnar. Smellur á vörusíðu eða í körfu skráir ekkert. Aðeins móttaka á stað telst.</p>';
    h += '<div class="row"><button type="button" class="btn s" data-act="plrm">Fjarlægja áætlun</button></div>';
    return h + '</section>';
  }
  function orderStatus(v) { return !v.done ? ['Opin', 'pr'] : v.lines.some(function (l) { return l.x > 0; }) ? ['Lokuð', ''] : ['Komin', 'own']; }
  function receiptFormHtml(oid, l, o) {
    var f = S.ui.rc;
    if (!f || f.oid !== oid || f.lid !== l.id) return '<div class="row"><button type="button" class="btn s p" data-act="rcopen" data-o="' + esc(oid) + '" data-l="' + esc(l.id) + '">' + icon('flow-pack') + 'Skrá móttöku</button>' +
      '<button type="button" class="btn s" data-act="rcx" data-o="' + esc(oid) + '" data-l="' + esc(l.id) + '">Hætta við óafhent</button></div>';
    var over = S.ui.rcOver;
    return '<form class="rc-f card" data-form="rc" id="rc-form"><div class="fields">' +
      '<div class="f"><label for="rc-q">Magn sem kom</label><input type="number" inputmode="decimal" step="any" min="0" id="rc-q" name="q" value="' + esc(f.q) + '"></div>' +
      '<div class="f"><label for="rc-pl">Staður</label><select id="rc-pl" name="pl">' + places().map(function (p) { return opt(p.id, plName(p.id), f.pl); }).join('') + '</select></div>' +
      '<div class="f"><label for="rc-ref">Afhendingarnúmer (valfrjálst)</label><input type="text" id="rc-ref" name="ref" maxlength="60" autocomplete="off" value="' + esc(f.ref || '') + '"></div></div>' +
      '<p class="hint">Með afhendingarnúmeri verslunar telst sama afhending aldrei tvisvar, þótt hún sé skráð aftur eða á öðru tæki.</p>' +
      (over ? '<div class="note" role="alert"><p>Meira kom en er óafhent á línunni.</p><div class="kvs">' + kv('Óafhent', qty(over.open, l.un)) + kv('Umfram', qty(over.over, l.un)) + '</div>' +
        '<div class="row"><button type="button" class="btn s" data-act="rcmode" data-v="cap">Skrá aðeins óafhent magn</button><button type="button" class="btn s" data-act="rcmode" data-v="all">Skrá allt, umfram sem viðbót</button></div></div>' : '') +
      '<div class="row"><button type="submit" class="btn p">Staðfesta móttöku</button><button type="button" class="btn" data-act="rcno">Hætta við</button></div></form>';
  }
  function ordersHtml(p) {
    var od = orderDocs(), keys = Object.keys(od.orders).sort(function (a, b) { return VB.num(od.orders[b].at) - VB.num(od.orders[a].at); });
    if (!keys.length) return '';
    return '<section aria-labelledby="h-ord" class="stack"><div class="sec-h" style="margin:0"><h2 id="h-ord">Pantanir</h2></div>' + keys.map(function (oid) {
      var o = od.orders[oid], v = VBA.orderView(o, oid, od.receipts), st = orderStatus(v), fill = p && o.plan === p.key && p.w === 'fill';
      var rcs = VBA.receiptsOf(od.receipts, oid).sort(function (a, b) { return VB.num(a.at) - VB.num(b.at); });
      return '<article class="card order" id="o-' + esc(oid) + '"><div class="pl-h"><h3>' + esc(o.n || 'Pöntun') + '</h3><span class="b ' + st[1] + '">' + esc(st[0]) + '</span></div>' +
        '<div class="kvs">' + kv('Staður', plName(o.pl)) + kv('Pöntuð', fmtDate(VB.ymd(new Date(VB.num(o.at))))) + '</div><ul class="shop">' + v.lines.map(function (l) {
          return '<li class="shop-l" data-id="' + esc(l.id) + '"><div class="pl-h"><strong>' + nameHtml(l.kind, lineName(l.id, l.kind, l.nm, fill)) + '</strong></div><div class="kvs">' +
            kv('Pantað', qty(l.q, l.un)) + kv('Móttekið', qty(l.got, l.un)) + kv('Óafhent', qty(l.open, l.un)) + (l.x > 0 ? kv('Hætt við', qty(l.x, l.un)) : '') + '</div>' +
            (l.open > 0 ? receiptFormHtml(oid, l, o) : '') + '</li>';
        }).join('') + '</ul>' +
        (rcs.length ? '<details class="vb-guide"><summary>Móttökur</summary><ul class="rcl">' + rcs.map(function (r) {
          var l = (o.lines || []).filter(function (x) { return x.id === r.ln; })[0] || {};
          return '<li><span>' + esc(fmtWhen(new Date(VB.num(r.at)).toISOString())) + '</span> <strong>' + esc(lineName(r.ln, l.kind, l.nm, fill)) + '</strong> <b>' + esc(qty(r.q, r.un)) + '</b> <span>' + esc(plName(r.pl)) + '</span>' + (r.ref ? ' <span class="sm">' + esc(r.ref) + '</span>' : '') + '</li>';
        }).join('') + '</ul></details>' : '') + '</article>';
    }).join('') + '</section>';
  }
  function vInnkaup() {
    if (!VBA) return '<section class="lead"><h1>Innkaup</h1></section>';
    var p = activePlan(), h = '<section class="lead"><h1>Innkaup</h1><p>Áætlun úr reiknivélinni á viðbúnaður.is, innkaupalisti, pantanir og móttaka. Birgðirnar hækka aðeins þegar það sem kemur er skráð á stað.</p></section>';
    if (S.ui.plErr) h += '<p class="note" role="alert" id="pl-err">' + esc(S.ui.plErr) + '</p>';
    h += planPreviewHtml();
    if (p && !S.ui.plPrev) h += planHtml(p);
    h += ordersHtml(p);
    h += '<section aria-labelledby="h-plo" class="card"><h2 id="h-plo">' + (p ? 'Opna aðra áætlun' : 'Opna áætlun úr reiknivélinni') + '</h2>' +
      '<p>Á viðbúnaður.is/reiknivel velur þú „Vista áætlun“ og opnar skrána hér. Ekkert er sent neitt, og skráin breytir engu fyrr en þú samþykkir forskoðunina.</p>' +
      '<div class="f"><label for="pl-in">Áætlunarskrá (JSON)</label><input type="file" id="pl-in" accept=".json,application/json" data-chg="planfile"></div></section>';
    return h;
  }
  /* Móttaka: kvittun og birgðir í einni vistun. Sama móttaka aftur breytir engu. Umfram óafhent magn þarf val. */
  function receiptConfirm(mode) {
    var x = S.ui.rc; if (!x) return;
    var od = orderDocs(), o = od.orders[x.oid]; if (!o) { S.ui.rc = null; render(); return; }
    var line = (o.lines || []).filter(function (l) { return l.id === x.lid; })[0]; if (!line) return;
    var rid = x.ref ? VBA.receiptId(x.oid, x.lid, x.ref) : x.rid, ws = [];
    if (line.kind === 'product' && line.item) productWrite(line.item, line.nm, line.kc, ws);
    var res = VBA.receive({ order: o, oid: x.oid, receipts: od.receipts, recOf: recOfItem },
      { rid: rid, lid: x.lid, q: VB.num(x.q), pl: x.pl, at: Date.now(), ref: x.ref, cap: mode === 'cap', all: mode === 'all' });
    if (res.dup) { S.ui.rc = null; S.ui.rcOver = null; render(); toast('Þessi móttaka er þegar skráð. Ekkert breyttist.'); return; }
    if (res.over) { S.ui.rcOver = { over: res.over, open: res.open }; render(); return; }
    if (res.error) { toast('Skráðu magn sem er meira en núll.'); return; }
    putMany(ws.concat(res.writes.map(function (w) { return w[0] === 'item' ? [line.kind === 'product' ? 'i02' : itemDoc(w[1]), w[1], w[2]] : w; })));
    S.ui.rc = null; S.ui.rcOver = null; render(); toast('Móttaka skráð.');
  }
  function planCsv() {
    var p = activePlan(); if (!p) return;
    var sh = planShop(p), rows = [['Vara', 'Kaupa', 'Eining', 'Þörf', 'Til á staðnum', 'Í pöntun', 'Vantar']];
    sh.lines.forEach(function (l) {
      if (l.omitted || !(l.buy > 0)) return;
      var u = l.kind === 'product' ? VBA.PRODUCT_UNIT : l.unit;
      rows.push([lineName(l.id, l.kind, l.name, l.fill), l.kind === 'product' || l.unit === 'kcal' ? l.buy : (l.pack ? l.packs + ' × ' + l.pack : l.buy), u, l.need, l.avail, l.open, l.missing]);
    });
    saveFile('innkaupalisti-' + sh.start + '.csv', VB.csv(rows)).then(function (ok) { if (ok) toast('Innkaupalistinn var sóttur.'); }, saveFailed);
  }

  var VIEW = { byrja: vByrja, gat: vGat, bok: vBok, heim: vHeim, yfirlit: vYfirlit, listinn: vListinn, til: vTil, rof: vRof, netid: vNetid, vetur: vVetur, meira: vMeira, innkaup: vInnkaup };

  /* ---------- Skrár: niðurhal, afrit, neyðarútgáfa, prentblöð ---------- */
  function saveFile(name, data) {
    var cap = inClaude ? window.claude.use('downloads') : Promise.resolve(null);
    return cap.then(function (dl) {
      if (dl) return dl.save({ filename: name, data: data }).then(function () { return true; });
      if (inClaude) return false;
      var url = URL.createObjectURL(new Blob([data], { type: 'application/octet-stream' })), a = document.createElement('a');
      a.href = url; a.download = name; document.body.appendChild(a); a.click(); a.remove();
      setTimeout(function () { URL.revokeObjectURL(url); }, 5000);
      return true;
    });
  }
  function saveFailed(err) {
    var code = err && err.code;
    if (code === 'declined') toast('Hætt við niðurhal.');
    else if (code === 'host_unavailable') toast('Þetta forrit getur ekki vistað skrár. Opnaðu síðuna í vafra eða á tölvu.');
    else toast('Niðurhal tókst ekki' + (code ? ' (' + code + ')' : '') + '. Reyndu aftur.');
  }
  function copyBox(text, label) {
    if (!byId('copybox')) byId('main').insertAdjacentHTML('afterbegin', '<div id="copybox"></div>');
    byId('copybox').innerHTML = '<div class="card"><div class="f"><label for="cb-t">' + esc(label) + '</label><textarea id="cb-t" readonly style="min-height:160px"></textarea></div><div class="row"><button type="button" class="btn" data-act="copysel">Afrita</button></div></div>';
    byId('cb-t').value = text;
  }
  function copyText(text, okMsg) {
    var p = navigator.clipboard && navigator.clipboard.writeText ? navigator.clipboard.writeText(text) : Promise.reject();
    return p.then(function () { toast(okMsg); }, function () { copyBox(text, 'Afritun var ekki leyfð hér. Veldu textann og afritaðu hann.'); });
  }
  function stamp() { return today(); }
  function getSource(id, file) {
    var el = byId(id);
    if (el) return Promise.resolve(el.textContent);
    return fetch(file).then(function (r) { if (!r.ok) throw new Error(file); return r.text(); });
  }
  function jsonForScript(o) { return JSON.stringify(o).replace(/</g, '\\u003c'); }
  function buildOffline() {
    return Promise.all([getSource('src-style', 'style.css'), getSource('src-seed', 'seed.js'), getSource('src-core', 'core.js'), getSource('src-app', 'app.js'), getSource('src-visuals', 'visuals.js'),
      getSource('src-i18n-en', 'i18n_en.js'), getSource('src-i18n', 'i18n.js'), getSource('src-i18n-m', 'i18n_mynstur.js')]).then(function (s) {
      var sc = 'script', L = window.VB_I18N ? VB_I18N.lang() : 'is';
      return '<!DOCTYPE html>\n<html lang="' + L + '" data-mal="' + L + '">\n<head>\n<meta charset="utf-8">\n<meta name="viewport" content="width=device-width, initial-scale=1">\n<title>Viðbúnaðarkerfið, neyðarútgáfa ' + stamp() + '</title>\n' +
        '<style id="src-style">' + s[0] + '</style>\n</head>\n<body>\n<div id="app"></div>\n' +
        '<' + sc + ' id="vb-snapshot" type="application/json">' + jsonForScript(VB.makeBundle(S.docs)) + '</' + sc + '>\n' +
        '<' + sc + ' id="src-seed">' + s[1] + '</' + sc + '>\n<' + sc + ' id="src-core">' + s[2] + '</' + sc + '>\n<' + sc + ' id="src-visuals">' + s[4] + '</' + sc + '>\n' +
        '<' + sc + ' id="src-i18n-en">' + s[5] + '</' + sc + '>\n<' + sc + ' id="src-i18n">' + s[6] + '</' + sc + '>\n<' + sc + ' id="src-i18n-m">' + s[7] + '</' + sc + '>\n' +
        '<' + sc + ' id="src-app">' + s[3] + '</' + sc + '>\n</body>\n</html>\n';
    });
  }
  function buildPrint() {
    var its = items(), td = today(), pl = places(), ppl = people(), h = '', sc = 'script';
    function line(label) { return '<div class="ln"><span>' + label + '</span></div>'; }
    h += '<section><h1>Þegar rafmagn fer</h1><p class="warn"><strong>Bein hætta eða rýmingarfyrirmæli?</strong> Komið fólki í skjól. Hringið í 112 ef samband næst. Farangur má bíða.</p>' +
      '<p class="kind"><span class="box"></span> Raunverulegt rof <span class="box"></span> Æfing</p><div class="g3">' + line('Staður og dagsetning') + line('Rof hófst kl.') + line('Næsta athugun kl.') + '</div><ol class="st">' +
      VB.STEPS.map(function (s) { return '<li><span class="box"></span><div><strong>' + esc(s.n) + '</strong><br>' + esc(s.d) + '</div></li>'; }).join('') + '</ol>' +
      '<div class="g2">' + line('Hver gætir barnanna?') + line('Næsti öruggi staður og boðleið') + line('Brýnasta aðgerð og ábyrgðaraðili') + line('Hvaða breyting kallar á brottför?') + '</div>' +
      '<h2>Hvaða verk koma til greina?</h2><table><thead><tr><th>Verk</th>' + VB.MODES.map(function (m) { return '<th>' + esc(m.n) + '</th>'; }).join('') + '</tr></thead><tbody>' +
      VB.WORKS.map(function (w) { return '<tr><td>' + esc(w.n) + '</td>' + w.ok.map(function (ok, i) { return '<td>' + (ok ? 'Já' : 'Nei') + (w.why[i] ? '. ' + esc(w.why[i]) : '') + '</td>'; }).join('') + '</tr>'; }).join('') + '</tbody></table>' +
      '<p class="sm">Opinber fyrirmæli ganga alltaf fyrir þessu blaði. Rafstöð, prímus og gasgrill eru aðeins notuð úti.</p></section>';
    var gus = groupUnits(), ghh = household();
    h += '<section><h1>Staðir og tengiliðir</h1><p class="sm"><strong>Hópurinn.</strong> ' + esc(groupText(ghh)) + (hhRaw().nt ? ' ' + esc(hhRaw().nt) : '') + '</p>' +
      (gus.length ? '<table><thead><tr><th>Eining</th><th>Fullorðnir</th><th>Börn</th><th>Þurfa aðstoð</th></tr></thead><tbody>' + gus.map(function (u) { return '<tr><td>' + esc(u.n) + '</td><td>' + VB.num(u.ad) + '</td><td>' + VB.num(u.ch) + '</td><td>' + VB.num(u.as) + '</td></tr>'; }).join('') + '</tbody></table>' : '') + '<table><thead><tr><th>Staður</th><th>Umráð, lyklar og athugasemdir</th><th>Síðast staðfest</th></tr></thead><tbody>' +
      pl.map(function (p) { return '<tr><td>' + esc(p.n) + '</td><td>' + esc(p.nt || '') + '</td><td>' + (p.vd ? esc(fmtDate(p.vd)) : 'Óstaðfest') + '</td></tr>'; }).join('') + '</tbody></table>' +
      '<table><thead><tr><th>Valheiti</th><th>Hlutverk</th><th>Leið til sambands</th><th>Fundarstaður án síma</th><th>Getur boðið</th></tr></thead><tbody>' +
      (ppl.length ? ppl.map(function (p) {
        return '<tr><td>' + esc(p.n) + (p.ar ? '<br>' + esc(p.ar) : '') + '</td><td>' + esc((p.roles || []).map(function (r) { var x = VB.ROLES.filter(function (y) { return y.id === r; })[0]; return x ? x.n : ''; }).join(', ')) + '</td><td>' + esc(p.ct || '') + '</td><td>' + esc(p.mt || '') + '</td><td>' + esc(p.of || '') + '</td></tr>';
      }).join('') : '<tr><td colspan="5">Enginn skráður.</td></tr>') + '<tr class="blank"><td></td><td></td><td></td><td></td><td></td></tr><tr class="blank"><td></td><td></td><td></td><td></td><td></td></tr></tbody></table>' +
      '<p class="sm">Neyðarnúmer: 112. Útvarp: Rás 1 og Rás 2 á FM. Skráið tíðnina sem næst heima: ____________</p></section>';
    if (persons() && stayPlaces().length) {
      h += '<section><h1>Hvað brestur fyrst?</h1><p class="sm">Þrepið ' + esc(VB.TIERS[horizon() - 1].n) + ', ' + ctx().days + ' dagar, staða ' + esc(fmtDate(td)) + '. Hver staður er metinn eins og allur hópurinn dvelji þar. Aðeins það sem er talið og skráð á staðinn telst með.</p>';
      stayPlaces().forEach(function (p) {
        h += '<h2>' + esc(p.n) + '</h2><table><thead><tr><th style="width:26%">Nauðsyn</th><th style="width:18%">Dugar</th><th>Skýring</th></tr></thead><tbody>' +
          needRows(p.id).map(function (x) { return '<tr><td><strong>' + esc(x.n) + '</strong></td><td>' + esc(needTag(x, ctx().days)) + '</td><td>' + esc(x.t) + '</td></tr>'; }).join('') + '</tbody></table>';
      });
      h += '</section>';
    }
    var wr = SEED.ref && SEED.ref['1'];
    if (wr) h += '<section><h1>' + esc(wr.title) + '</h1><table><thead><tr><th style="width:18%">Aðferð</th><th>Hvað hún gerir</th><th>Takmörk</th></tr></thead><tbody>' +
      wr.rows.map(function (x) { return '<tr><td><strong>' + esc(x.n) + '</strong></td><td>' + esc(x.a) + '</td><td>' + esc(x.l) + '</td></tr>'; }).join('') + '</tbody></table>' +
      '<p class="sm">' + esc(wr.note) + '</p><h2>Það sem við eigum</h2><table><thead><tr><th>Efni eða tæki</th><th>Styrkur eða gerð</th><th>Skammtur á lítra</th><th>Biðtími</th></tr></thead><tbody>' +
      new Array(6).join('<tr class="blank"><td></td><td></td><td></td><td></td></tr>') + '</tbody></table>' +
      '<p class="sm">Röðin: forhreinsa gruggugt vatn, sía, sótthreinsa, geyma í hreinu lokuðu íláti. Hrávatn og hreinsað vatn fara aldrei í sama ílát.</p></section>';
    h += '<section><h1>Dagbók atviks</h1><table class="logt"><thead><tr><th style="width:12%">Kl.</th><th>Staðfest athugun eða boð</th><th>Ákvörðun og næsta athugun</th></tr></thead><tbody>' +
      new Array(15).join('<tr class="blank"><td></td><td></td><td></td></tr>') + '</tbody></table></section>';
    h += '<section><h1>Listinn, staða ' + esc(fmtDate(td)) + '</h1><p class="sm">Merktu á blaðið og færðu inn í kerfið síðar. T = til, S = staðfest, prófað, sýnt eða æft.</p>';
    cats().forEach(function (c) {
      var rows = its.filter(function (it) { return it.c === c.id; }), gs = groupsOf(c.id).concat([{ id: '', n: 'Eigin atriði' }]);
      h += '<h2>' + esc(c.n) + '</h2><table class="lst"><thead><tr><th style="width:9%">Þrep</th><th>Atriði</th><th style="width:26%">Til og viðmið</th><th style="width:14%">Staða</th><th style="width:4%">T</th><th style="width:4%">S</th></tr></thead><tbody>';
      gs.forEach(function (sg) {
        var part = rows.filter(function (it) { return (it.g || '') === sg.id; });
        if (!part.length) return;
        h += '<tr><th colspan="6">' + esc(sg.n) + '</th></tr>' + part.map(function (it) {
          var st = VB.statusOf(recOf(it), td);
          return '<tr><td>' + esc(VB.TIERS[it.t - 1].n) + '</td><td>' + esc(it.n) + '</td><td>' + esc(qtyText(it)) + '</td><td>' + esc(stName(it, st)) + '</td><td><span class="box"></span></td><td><span class="box"></span></td></tr>';
        }).join('');
      });
      h += '</tbody></table>';
    });
    h += '</section>';
    return '<!DOCTYPE html>\n<html lang="is">\n<head>\n<meta charset="utf-8">\n<meta name="viewport" content="width=device-width, initial-scale=1">\n<title>Viðbúnaðarkerfið, prentblöð ' + stamp() + '</title>\n<style>' +
      '@page{size:A4;margin:14mm}body{font:11pt/1.4 "Atkinson Hyperlegible",Arial,Helvetica,sans-serif;color:#000;background:#fff;margin:0 auto;max-width:182mm;padding:8px}' +
      'h1{font-size:19pt;margin:0 0 6pt}h2{font-size:12.5pt;margin:12pt 0 4pt;break-after:avoid}section{break-after:page;padding-bottom:10pt}section:last-of-type{break-after:auto}' +
      'table{width:100%;border-collapse:collapse;margin:6pt 0;font-size:9.5pt}th,td{border:.6pt solid #000;padding:3pt 4pt;text-align:left;vertical-align:top}th{background:#eee}tr{break-inside:avoid}' +
      'tr.blank td{height:22pt}.box{display:inline-block;width:11pt;height:11pt;border:.8pt solid #000;flex:none}.st{padding:0;list-style:none}.st li{display:flex;gap:8pt;margin:6pt 0;break-inside:avoid}' +
      '.warn{border:1.2pt solid #000;padding:6pt 8pt}.g2,.g3{display:grid;gap:8pt 14pt;margin:8pt 0}.g2{grid-template-columns:1fr 1fr}.g3{grid-template-columns:2fr 1fr 1fr}.ln{border-bottom:.8pt solid #000;height:30pt;font-size:8.5pt}.sm{font-size:9pt}' +
      '.kind{display:flex;gap:6pt 10pt;align-items:center;font-weight:700;margin:6pt 0}.kind .box:nth-of-type(2){margin-left:14pt}' +
      '.bar{padding:8px 0 14px}.bar button{font:inherit;padding:8px 16px}@media print{.bar{display:none}}' +
      '</style>\n</head>\n<body>\n<div class="bar"><button type="button" onclick="window.print()">Prenta</button> Prentað úr Viðbúnaðarkerfinu ' + esc(fmtDate(td)) + '.</div>\n' + h + '\n</body>\n</html>\n';
  }
  function adoptDocs(docs) {
    var changed = 0;
    for (var id in docs) if (VB.has(docs, id)) {
      var m = VB.mergeMap(S.docs[id], docs[id]);
      if (m.adopted.length) { S.docs[id] = m.map; changed += m.adopted.length; m.adopted.forEach(function (k) { queue(id, k); }); }
    }
    if (changed) { bump(); saveLocal(); }
    return changed;
  }
  function importText(text, pass) {
    var obj;
    try { obj = JSON.parse(text); } catch (e) { toast('Skráin er ekki gilt afrit.'); return; }
    if (obj && obj.enc) {
      if (pass == null) { S.ui.encImport = obj; render(); var ip = byId('bk-ip'); if (ip) ip.focus(); return; }
      VB.decryptText(obj, pass).then(function (plain) { S.ui.encImport = null; importText(plain, null); }, function (e) { toast(e.message); });
      return;
    }
    try {
      var docs = VB.readBundle(obj);
      if (S.ui.restore) reviveDeleted(docs);
      var p = VB.previewDocs(S.docs, docs);
      S.ui.encImport = null;
      if (!p.any) { S.ui.impPreview = null; render(); toast('Afritið bætti engu við. Allt var þegar til staðar.'); return; }
      S.ui.impPreview = { docs: docs, p: p }; render();
      var b = byId('imp-preview'); if (b) b.scrollIntoView({ block: 'center' });
    } catch (e) { toast(e.message); }
  }
  function importConfirm() {
    var x = S.ui.impPreview; if (!x) return;
    S.ui.impPreview = null;
    var n = adoptDocs(x.docs);
    runMigrate(); render();
    var c = conflicts().length;
    toast(n ? 'Afrit lesið inn: ' + n + ' ' + VB.plural(n, 'færsla uppfærð', 'færslur uppfærðar') + '.' + (c ? ' Ósamræmi bíður vals: ' + c + '.' : '') : 'Afritið bætti engu við. Allt var þegar til staðar.');
  }
  /* Persónulag: bætir forgangi, eigin viðmiðum, magni og athugasemdum við færslur án þess að skrifa yfir það sem er skráð. */
  function importLayer(text) {
    var rows;
    try { rows = VB.readLayer(text); } catch (e) { S.ui.layerMsg = e.message; render(); return; }
    var n = 0, same = 0, own = 0, miss = [], pls = places();
    function placeId(v) {
      var u = String(v || '').toLowerCase(); if (!u) return '';
      for (var i = 0; i < pls.length; i++) if (pls[i].id.toLowerCase() === u || String(pls[i].n).toLowerCase() === u) return pls[i].id;
      return '';
    }
    rows.forEach(function (row) {
      var id = row.id;
      if (/^EIGID$/i.test(id)) {
        var m = /^(.*?)\s*\(flokkur\s+(\d+)\)\s*$/.exec(row.nt), name = (m ? m[1] : '').trim(), c = m ? +m[2] : 0;
        if (!name || !(c >= 1 && c <= VB.NCATS)) { miss.push('EIGID án heitis og flokks'); return; }
        id = VB.ownId(name);
        var cur = D('custom')[id];
        if (cur && cur.x) { same++; return; }
        if (!cur) { put('custom', id, { n: name.slice(0, 140), c: c, t: 3, k: 'Áætlun', m: '', q: null }); own++; }
        row = VB.assign({}, row, { nt: '' });
      } else if (SEED.alias && SEED.alias[id]) id = SEED.alias[id];
      var it = itemById(id);
      if (!it) { miss.push(row.id); return; }
      var rec = VB.applyLayer(rawRec(it), VB.assign({}, row, { pl: placeId(row.pl) }), it.q ? it.q[2] : '');
      if (rec) { put(docOf(it), it.id, rec); n++; } else same++;
    });
    S.ui.layerMsg = n + ' ' + VB.plural(n, 'færsla uppfærð', 'færslur uppfærðar') + (own ? ', ' + own + ' ' + VB.plural(own, 'eigið atriði búið til', 'eigin atriði búin til') : '') +
      ' og ' + same + ' ' + VB.plural(same, 'óbreytt', 'óbreyttar') + '.' + (miss.length ? ' Fannst ekki: ' + miss.join(', ') + '.' : '');
    render();
  }
  /* Færslur sem eru til í afritinu en hefur verið eytt hér fá nýjan tímastimpil svo þær lifni við. */
  function reviveDeleted(docs) {
    var now = Date.now();
    for (var id in docs) if (VB.has(docs, id)) for (var k in docs[id]) if (VB.has(docs[id], k)) {
      var mine = (S.docs[id] || {})[k];
      if (mine && mine.x && !docs[id][k].x) docs[id][k].u = now;
    }
  }

  /* ---------- Aðgerðir ---------- */
  var ACT = {
    /* Innkaup (0.15) */
    plok: function () { planImport(); },
    plno: function () { S.ui.plPrev = null; render(); toast('Hætt við. Ekkert var lesið inn.'); },
    plres: function (el) { planResolve(el.dataset.id, el.dataset.v); },
    plrm: function () {
      var p = activePlan(); if (!p) return;
      drop('plans', p.key); render(); toast('Áætlunin var fjarlægð. Birgðir og pantanir haldast.');
    },
    plcsv: function () { planCsv(); },
    plorder: function () {
      var p = activePlan(); if (!p) return;
      var sh = planShop(p), picked = sh.lines.filter(function (l) { return !l.omitted && l.buy > 0; }).map(function (l) { return l.id; });
      var seller = ((byId('pl-seller') || {}).value || '').trim().slice(0, 60);
      var o = VBA.orderFrom(sh, picked, { pl: p.pl, plan: p.key, at: Date.now(), n: seller });
      if (!o.lines.length) { toast('Ekkert valið til að panta.'); return; }
      putMany([['orders', uid('o'), o]]); S.ui.scrollTo = 'h-ord'; render();
      toast('Pöntun skráð. Aðeins móttaka hækkar birgðirnar.');
    },
    rcopen: function (el) {
      var o = orderDocs().orders[el.dataset.o]; if (!o) return;
      var v = VBA.orderView(o, el.dataset.o, orderDocs().receipts), l = v.lines.filter(function (x) { return x.id === el.dataset.l; })[0]; if (!l) return;
      S.ui.rc = { oid: el.dataset.o, lid: l.id, rid: uid('r'), q: l.open, pl: o.pl || 'A', ref: '' }; S.ui.rcOver = null; S.ui.scrollTo = 'rc-form'; render();
      var q = byId('rc-q'); if (q) q.focus();
    },
    rcno: function () { S.ui.rc = null; S.ui.rcOver = null; render(); },
    rcmode: function (el) { receiptConfirm(el.dataset.v); },
    rcx: function (el) {
      var od = orderDocs(), o = od.orders[el.dataset.o]; if (!o) return;
      putMany([['orders', el.dataset.o, VBA.cancelOpen(o, el.dataset.o, od.receipts, el.dataset.l)]]); render(); toast('Óafhent magn fellt niður.');
    },
    /* Einfalt viðmót eða allt kerfið. Valið er geymt með gögnunum og fylgir notandanum milli tækja. */
    vmode: function (el) { var v = +el.dataset.v ? 1 : 0, to = v ? 'gat' : 'heim'; setPref('sm', v); S.ui.keepScroll = false; if (S.view === to) { render(); window.scrollTo(0, 0); } else go(to); },
    qlist: function (el) { S.ui.gl = el.dataset.v; S.ui.qi = null; render(); },
    sustart: function () { if (!setupRaw()) putSetup({ s: 0 }); S.ui.suBase = null; if (S.view === 'byrja') render(); else go('byrja'); },
    sustep: function (el) {
      putSetup({ s: +el.dataset.v });
      if (el.tagName === 'A') return;
      if (S.view !== 'byrja') { go('byrja'); return; }
      render(); window.scrollTo(0, 0); var hd = byId('su-h'); if (hd) hd.focus({ preventScroll: true });
    },
    sudone: function () { putSetup({ s: 3, d: setupRec().d || today() }); render(); window.scrollTo(0, 0); var hd = byId('su-h'); if (hd) hd.focus({ preventScroll: true }); },
    suset: function (el) {
      var f = el.dataset.f, v = el.dataset.v, ch = {};
      if (f === 'tier') { var pf = VB.assign({}, prefs()); pf.qz = +v; pf.hz = +v; put('meta', 'prefs', pf); putSetup({}); }
      else { ch[f] = v; putSetup(ch); if (f === 'b' && v) placePut('B', { dv: v === 'y' ? 1 : 0 }); }
      render(); var b = document.querySelector('[data-act="suset"][data-f="' + f + '"][data-v="' + v + '"]'); if (b) b.focus({ preventScroll: true });
    },
    sutog: function (el) {
      var f = el.dataset.f, ch = {}; ch[f] = togCode(setupRec()[f], el.dataset.v); putSetup(ch); render();
      var b = document.querySelector('[data-act="sutog"][data-f="' + f + '"][data-v="' + el.dataset.v + '"]'); if (b) b.focus({ preventScroll: true });
    },
    /* Hvað virkar á stað þegar rafmagn fer. Sama svar úr uppsetningu, næsta verki og Hópi. */
    pq: function (el) {
      var ch = {}, inCard = !!el.closest('.nexttask'); ch[el.dataset.q] = el.dataset.v; placePut(el.dataset.id, ch);
      if (S.view === 'byrja' && !setupRaw()) putSetup({});
      render();
      if (inCard) { var h2 = byId('h-nt'); if (h2) { h2.setAttribute('tabindex', '-1'); h2.focus({ preventScroll: true }); } toast('Svarið er skráð.'); return; }
      var b = document.querySelector('[data-act="pq"][data-id="' + el.dataset.id + '"][data-q="' + el.dataset.q + '"][data-v="' + el.dataset.v + '"]'); if (b) b.focus({ preventScroll: true });
    },
    tskip: function (el) { S.ui.tskip = S.ui.tskip || {}; S.ui.tskip[el.dataset.id] = 1; render(); var h2 = byId('h-nt'); if (h2) { h2.setAttribute('tabindex', '-1'); h2.focus({ preventScroll: true }); } },
    golist: function () { S.ui.gl = 'threp'; },
    qinfo: function (el) { var id = el.dataset.id; S.ui.qi = S.ui.qi === id ? null : id; render(); var n = byId('ql-' + id), b = n && n.querySelector('.ql-i'); if (b) b.focus({ preventScroll: true }); },
    /* Bókin eða stakur listi: ein HTML-skrá til prentunar. */
    lang: function (el) {
      var v = el.dataset.v === 'en' ? 'en' : 'is';
      if (!window.VB_I18N || VB_I18N.lang() === v) return;
      var y = window.scrollY, hadFocus = !!(document.activeElement && document.activeElement.closest('.lang')), where = hadFocus ? document.activeElement.closest('.lang').id : null;
      closeBook();
      VB_I18N.set(v); chrome(); paintSaveFail(); S.ui.keepScroll = true; render(); window.scrollTo(0, y);
      if (where) { var b = document.querySelector('#' + where + ' [data-v="' + v + '"]') || document.querySelector('#lang-top [data-v="' + v + '"]'); if (b) b.focus(); }
      toast(v === 'en' ? 'Enska valin. Skráningin er óbreytt.' : 'Íslenska valin. Skráningin er óbreytt.');   // enska birtist úr þýðingunni, ekki merkt sem óþýdd
    },
    book: function (el) {
      var only = el.dataset.v || '', name = (openPart(only) ? 'opid-blad-' + only : only ? 'gatlisti-' + only : 'vidbunadarbokin') + '-' + stamp() + '.html';
      function onScreen() { S.dl = false; showBook(only, NO_DL).catch(function () { toast('Bókin opnaðist ekki. Reyndu aftur.'); }); if (S.view === 'bok' || S.view === 'gat') softRender(); }
      if (S.dl === false) { onScreen(); return; }
      buildBook(only).then(function (html) { return saveFile(name, window.VB_I18N ? VB_I18N.translateHtml(html) : html); })
        .then(function (ok) { if (ok) toast(only ? 'Listinn er sóttur. Opnaðu skrána og prentaðu.' : 'Bókin er sótt. Opnaðu skrána og prentaðu.'); else onScreen(); })
        .catch(function (e) { if (noDownload(e && e.code)) onScreen(); else saveFailed(e); });
    },
    bookview: function (el) { showBook(el.dataset.v || '').catch(function () { toast('Bókin opnaðist ekki. Reyndu aftur.'); }); },
    bookclose: function () { closeBook(); },
    bookzoom: function (el) { S.ui.bvZoom = !S.ui.bvZoom; el.setAttribute('aria-pressed', String(S.ui.bvZoom)); el.textContent = S.ui.bvZoom ? 'Fella að skjá' : 'Stærra'; fitBook(); },
    bkset: function (el) { S.ui.bk = { ad: +el.dataset.ad, ch: +el.dataset.ch }; render(); },
    rvdone: function () { put('meta', 'rv', { d: today(), t: '' }); render(); toast('Yfirferð skráð ' + fmtDate(today()) + '.'); },
    rvclear: function () { put('meta', 'rv', VB.assign({ d: null }, rvRaw(), { t: '' })); render(); },
    deststock: function () { S.t = { cat: 0, type: '', st: '', pl: 'B', q: '' }; go('til'); },
    /* Staðan: lína í greiningunni opnar atriðin sem ráða. Ein er opin í einu, svo hvert atriði er aðeins einu sinni á síðunni. */
    need: function (el) {
      var p = el.dataset.p, id = el.dataset.id, key = needKey(p, id);
      S.ui.need = S.ui.need === key ? null : key;
      var sec = byId('need-sec'); if (sec) sec.outerHTML = needsSection();
      var b = byId('nb-' + p + '-' + id); if (b) { b.focus(); b.scrollIntoView({ block: 'nearest' }); }
    },
    needopen: function (el) { S.ui.need = needKey(el.dataset.p, el.dataset.id); S.ui.scrollTo = 'nb-' + el.dataset.p + '-' + el.dataset.id; S.ui.keepScroll = true; go('yfirlit'); },
    splitcalc: function () {
      var h=household(), v={};
      for (var id of ['guests','ad','ch','ga']) {
        var inp=byId('ab-'+id), value=inp.valueAsNumber;
        if (!Number.isSafeInteger(value) || value<0) { byId('ab-msg').textContent='Fylltu út alla fjóra reitina með heilum tölum, líka þegar fjöldinn er núll.'; inp.focus(); return; }
        v[id]=value;
      }
      if(v.ad>h.own || v.ch>VB.num(h.ch) || v.ga>v.guests) {byId('ab-msg').textContent='Fjöldi á A getur ekki farið yfir heildarfjölda í viðkomandi hópi.';return;}
      S.ui.guests=v.guests; S.ui.split=v; S.ui.labOpen=true; S.ui.labMsg='Reiknað fyrir báða staði.';
      S.ui.splitResult={adults:h.own,kids:VB.num(h.ch),A:{ad:v.ad+v.ga,ch:v.ch},B:{ad:h.own-v.ad+v.guests-v.ga,ch:VB.num(h.ch)-v.ch}};
      render(); byId('ab-msg').scrollIntoView({block:'nearest'});
    },
    hz: function (el) { setPref(hzKey(), +el.dataset.v); render(); },
    cat: function (el) { S.f = { cat: +el.dataset.v, type: '', st: '', pr: '', q: '' }; go('listinn'); },
    /* Úr greiningunni beint í talningu á staðnum sem um ræðir. */
    needgo: function (el) { var c = +el.dataset.c; if (!c) return; S.f = { cat: c, type: '', st: '', pr: '', q: '' }; S.ui.count = true; S.ui.cpl = el.dataset.p; go('listinn'); },
    mvsend: function (el) {
      var it = itemById(el.dataset.id); if (!it) return;
      var fr = byId('mf-' + it.id).value, to = byId('mt-' + it.id).value, q = VB.num(byId('mq-' + it.id).value);
      if (fr === to) { toast('Veldu tvo ólíka staði.'); return; }
      var rec = VB.moveOut(rawRec(it), fr, q);
      if (!rec) { toast('Svo mikið er ekki til á staðnum.'); return; }
      put(docOf(it), it.id, rec);
      put('moves', uid('m'), { it: it.id, fr: fr, to: to, q: q, d: today(), st: 's' });
      S.ui.scrollTo = 'it-' + it.id; render(); toast('Sent af stað. Skráðu móttöku undir Til þegar farmurinn er kominn.');
    },
    mvin: function (el) {
      var id = el.dataset.id, m = live(D('moves')[id]); if (!m || m.st !== 's') return;
      var it = itemById(m.it), inp = byId('mo-' + id), ok = Math.max(0, Math.min(VB.num(m.q), VB.num(inp ? inp.value : m.q)));
      if (it) put(docOf(it), it.id, VB.moveIn(rawRec(it), m.to, ok));
      put('moves', id, { it: m.it, fr: m.fr, to: m.to, q: m.q, d: m.d, st: 'r', ok: ok, bad: Math.round((VB.num(m.q) - ok) * 1000) / 1000, rd: today() });
      render(); toast(ok < VB.num(m.q) ? 'Móttaka skráð. Það sem vantar upp á er skráð sem skemmt eða ókomið.' : 'Móttaka skráð.');
    },
    mvback: function (el) {
      var id = el.dataset.id, m = live(D('moves')[id]); if (!m || m.st !== 's') return;
      var it = itemById(m.it);
      if (it) put(docOf(it), it.id, VB.moveIn(rawRec(it), m.fr, m.q));
      drop('moves', id); render(); toast('Sendingin var afturkölluð og magnið er aftur á upprunastaðnum.');
    },
    'goto': function (el) { var it = itemById(el.dataset.id); if (!it) return; if (it.t > horizon()) setPref(hzKey(), it.t); S.ui.count = false; S.f = { cat: it.c, type: '', st: '', pr: '', q: '' }; S.open[it.id] = true; S.ui.scrollTo = 'it-' + it.id; S.ui.keepScroll = true; go('listinn'); },
    sub: function (el) { S.f = { cat: +el.dataset.c, type: '', st: '', pr: '', q: '' }; S.ui.scrollTo = 'g-' + el.dataset.c + '-' + el.dataset.g; S.ui.keepScroll = true; go('listinn'); },
    clearf: function () { S.f = { cat: 0, type: '', st: '', pr: '', q: '' }; render(); },
    lmode: function (el) { S.ui.count = el.dataset.v === '1'; render(); },
    /* Dyrnar þrjár á forsíðunni: það sem er, það sem þarf og hvað brestur fyrst. */
    door: function (el) {
      var v = el.dataset.v;
      if (v === 'til') { go('til'); return; }
      if (v === 'brestur') { go('yfirlit'); return; }
      var a = VB.summarize(items(), recOf, horizon(), today()).all;
      S.ui.count = false; S.f = (a.gap + a.partial) ? { cat: -1, type: '', st: 'gap', pr: '', q: '' } : { cat: 0, type: '', st: '', pr: '', q: '' };
      go('listinn');
    },
    flt: function () { S.ui.flt = true; render(); var n = byId('f-type'); if (n) n.focus(); },
    showst: function (el) { S.ui.count = false; S.f = { cat: -1, type: '', st: el.dataset.v, pr: '', q: '' }; go('listinn'); },
    goplaces: function () { S.ui.scrollTo = 'h-pl'; S.ui.keepScroll = true; go('netid'); },
    tilpl: function (el) { S.t.pl = S.t.pl === el.dataset.v ? '' : el.dataset.v; render(); },
    tilst: function (el) { S.t.st = S.t.st === el.dataset.v ? '' : el.dataset.v; render(); },
    /* Atriði opnað á sínum stað í Til: fullt spjald með stöðu, magni, stað og breytingum. */
    tilopen: function (el) {
      var id = el.dataset.id; (S.ui.tilOpen = S.ui.tilOpen || {})[id] = true; S.open[id] = true;
      var tb = byId('til-body'); if (tb) tb.innerHTML = tilBody();
      var n = byId('it-' + id); if (n) { var bt = n.querySelector('[data-act="toggle"]'); if (bt) bt.focus(); }
    },
    edit: function (el) {
      var id = el.dataset.id, it = itemById(id), d = byId('d-' + id); if (!it || !d) return;
      S.open[id] = true; S.ui.edit = id;
      d.innerHTML = detailHtml(it); d.hidden = false;
      var tg = byId('it-' + id).querySelector('[data-act="toggle"]'); if (tg) { tg.setAttribute('aria-expanded', 'true'); tg.textContent = 'Loka'; }
      var n = byId('en-' + id); if (n) { n.scrollIntoView({ block: 'center' }); n.focus(); }
    },
    editreset: function (el) {
      var id = el.dataset.id; if (!BASE[id] || !live(D('edits')[id])) return;
      drop('edits', id); render(); toast('Atriðið er aftur eins og í grunnlistanum.');
    },
    hedit: function (el) { S.ui.hedit = S.ui.hedit === el.dataset.k ? null : el.dataset.k; render(); var n = byId('he-n'); if (n && S.ui.hedit) n.focus(); },
    hreset: function (el) { if (live(D('edits')[el.dataset.k])) drop('edits', el.dataset.k); S.ui.hedit = null; render(); toast('Fyrirsögnin er aftur eins og í grunnlistanum.'); },
    /* Það sem er til en óstaðsett fær stað í einu lagi. Sían ræður því hvaða atriði eru með. */
    tilplace: function () {
      var pl = byId('til-all').value, n = 0;
      haveRows().filter(function (x) { return tilMatch(x, true) && !VB.placesOf(x.raw).length; }).forEach(function (x) {
        var r = VB.assign(VB.blankRec(), x.raw || {}); r.pl = pl;
        put(docOf(x.it), x.it.id, r); n++;
      });
      render(); toast(n + ' atriði skráð á staðinn ' + placeName(pl) + '.');
    },
    tilclear: function () { S.t = { cat: 0, type: '', st: '', pl: '', q: '' }; render(); },
    tilcsv: function () {
      var ids = {}; tilShown().forEach(function (x) { ids[x.it.id] = 1; });
      saveCsv('vidbunadur-til-' + stamp() + '.csv', fullCsv(VB.compare(items(), rawRec, ctx(), 4, today()).filter(function (x) { return ids[x.it.id]; })), 'Listinn var sóttur.');
    },
    count: function () { S.ui.count = true; go('listinn'); },
    jump: function (el) { var n = byId(el.dataset.t); if (n) n.scrollIntoView({ block: 'start' }); },
    /* Eftir talningu: það sem enn er óyfirfarið í undirflokknum er merkt sem vantar í einu lagi. */
    bulkm: function (el) {
      var c = +el.dataset.c, g = el.dataset.g, hz = horizon(), td = today(), cm = !!S.ui.count, ids = [];
      items().forEach(function (it) {
        if (it.c !== c || (it.g || '') !== g || it.t > hz || (cm && !countable(it))) return;
        if (VB.statusOf(recOf(it), td) !== 'unknown') return;
        put(docOf(it), it.id, VB.applyMark(rawRec(it), 'm', td, Date.now())); ids.push(it.id);
      });
      S.ui.bulk = ids; S.ui.scrollTo = 'g-' + c + '-' + (g || 'eigin'); render();
    },
    bulkundo: function () {
      (S.ui.bulk || []).forEach(function (id) {
        var it = itemById(id), r = it && rawRec(it);
        if (r && VB.markOf(r) === 'm') put(docOf(it), it.id, VB.applyMark(r, 'n', today(), Date.now()));
      });
      S.ui.bulk = null; render(); toast('Merkingin var afturkölluð.');
    },
    shopcsv: function () { saveCsv('vidbunadur-innkaupalisti-' + stamp() + '.csv', shopCsv(), 'Innkaupalistinn var sóttur.'); },
    shopcopy: function () { copyText(shopText(), 'Innkaupalistinn er á klippiborðinu.'); },
    listcsv: function () { saveCsv('vidbunadur-heildarlisti-' + stamp() + '.csv', fullCsv(listRows()), 'Heildarlistinn var sóttur.'); },
    invcsv: function () { saveCsv('vidbunadur-eignaskra-' + stamp() + '.csv', fullCsv(listRows().filter(function (x) { return x.q > 0 || x.st === 'have' || x.st === 'ready' || x.st === 'review' || x.st === 'partial'; })), 'Eignaskráin var sótt.'); },
    mark: function (el) {
      var it = itemById(el.dataset.id); if (!it) return;
      var v = el.dataset.v, had = VB.qtyOf(rawRec(it)) != null;
      /* Ból og afköst eru skráð og staðfest á hverjum stað fyrir sig: merking á atriðinu öllu getur ekki staðfest stað. */
      if (it.pp && (v === 'v' || (had && (v === 'm' || v === 'p' || v === 'h')))) {
        var card = byId('it-' + it.id), tg = card && card.querySelector('[data-act="toggle"]');
        if (tg && !S.open[it.id]) ACT.toggle(tg);
        toast('Þetta atriði er skráð og staðfest á hverjum stað fyrir sig, undir Nánar og magn.');
        return;
      }
      var rec = VB.applyMark(rawRec(it), v, today(), Date.now(), VB.markOf(recOf(it)));
      if ((v === 'u' || v === 'n') && rec.bp && VB.markOf(rec) !== 'u') rec.bp = null;      /* staðamerkin fara þegar atriðið er hreinsað eða tekið aftur í notkun */
      if (v === 'n' && rec.vp) rec.vp = null;
      put(docOf(it), it.id, rec);
      patchItem(it.id);
    },
    /* Staðfesting á einum stað, í línunni þar sem talan er skráð. */
    ppv: function (el) {
      var it = itemById(el.dataset.id), p = el.dataset.p; if (!it) return;
      var raw = rawRec(it);
      put(docOf(it), it.id, VB.setVerified(raw, p, !(raw && raw.vp && raw.vp[p]), today()));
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
      }).catch(function (e) { if (noDownload(e && e.code)) copyBox(data, 'Niðurhal er ekki í boði hér. Afritaðu textann og vistaðu hann sem ' + name); else saveFailed(e); });
    },
    saveretry: function () { toast(saveLocal() ? 'Vistun tókst á þessu tæki.' : 'Tækið tekur enn ekki við. Vistaðu afrit.'); },
    toggle: function (el) {
      var id = el.dataset.id, d = byId('d-' + id), open = !S.open[id];
      if (!open && S.view === 'til' && S.ui.tilOpen && S.ui.tilOpen[id]) {      /* í Til fellur spjaldið aftur saman í eina línu */
        delete S.ui.tilOpen[id]; S.open[id] = false; if (S.ui.edit === id) S.ui.edit = null;
        var tb = byId('til-body'); if (tb) tb.innerHTML = tilBody();
        var back = byId('til-' + id); if (back) back.querySelector('.tn-b').focus();
        return;
      }
      S.open[id] = open; if (!open && S.ui.edit === id) S.ui.edit = null;
      if (open) d.innerHTML = detailHtml(itemById(id));
      d.hidden = !open; el.setAttribute('aria-expanded', String(open)); el.textContent = open ? 'Loka' : 'Nánar og magn';
    },
    delitem: function (el) {
      var it = itemById(el.dataset.id); if (!it || !it.own) return;
      drop('custom', it.id); drop(docOf(it), it.id); render(); toast('Atriðinu var eytt.');
    },
    mode: function (el) { setPref('md', +el.dataset.v); render(); },
    evstart: function (el) {
      put('events', uid('e'), { st: new Date().toISOString(), dr: el.dataset.v === '1' ? 1 : 0, pl: 'A', md: mode(), steps: {}, sv: {}, log: [], nx: '', en: null });
      render(); window.scrollTo(0, 0);
    },
    step: function (el) { var e = activeEvent(); if (!e) return; var st = VB.assign({}, e.steps); st[el.dataset.v] = st[el.dataset.v] ? null : new Date().toISOString(); saveEvent(e, { steps: st }); render(); },
    evendask: function () { S.ui.endAsk = true; render(); },
    evendno: function () { S.ui.endAsk = false; render(); },
    evend: function () { var e = activeEvent(); S.ui.endAsk = false; if (e) saveEvent(e, { en: new Date().toISOString() }); render(); toast('Atvikinu er lokið og það geymt í sögunni.'); },
    drill: function (el) { S.ui.drill = el.dataset.v || null; render(); },
    guadd: function () {
      var us = groupUnits(), hr = hhRaw(), id = uid('g');
      put('meta', 'gu.' + id, us.length ? { n: 'Ný eining', ad: null, ch: null, as: null }
        : { n: 'Heimilið', ad: hr.ad == null ? null : hr.ad, ch: hr.ch == null ? null : hr.ch, as: hr.as == null ? null : hr.as });
      render(); var n = byId('gn-' + id); if (n) { n.focus(); n.select(); }
    },
    gudel: function (el) { drop('meta', 'gu.' + el.dataset.id); render(); toast('Einingin var fjarlægð.'); },
    pladd: function () { var id = uid('p'); put('meta', 'pl.' + id, { n: 'Nýr staður', nt: '', vd: null }); render(); var n = byId('pn-' + id); if (n) { n.focus(); n.select(); } },
    pldel: function (el) { drop('meta', 'pl.' + el.dataset.id); render(); toast('Staðurinn var fjarlægður.'); },
    pedit: function (el) { S.ui.person = el.dataset.id || null; render(); },
    pdel: function (el) { drop('people', el.dataset.id); S.ui.person = null; render(); toast('Skráningunni var eytt.'); },
    baladd: function (el) {
      var id = uid('b'), rows = []; for (var i = 0; i < 12; i++) rows.push({});
      put('bal', id, { n: el.dataset.n === 'Annað' ? '' : el.dataset.n, un: el.dataset.un, pl: '', sm: new Date().getMonth() + 1, s0: null, mn: null, pr: null, bt: '', rows: rows });
      S.ui.scrollTo = 'bal-' + id; render();
    },
    balfill: function (el) {
      var b = live(D('bal')[el.dataset.id]); if (!b) return;
      var rows = (b.rows || []).slice(), first = rows[0] || {};
      for (var i = 1; i < 12; i++) rows[i] = VB.assign({}, first);
      put('bal', el.dataset.id, VB.assign({}, b, { rows: rows })); render();
    },
    baldelask: function (el) { S.ui.balDel = el.dataset.id || null; render(); },
    baldel: function (el) { drop('bal', el.dataset.id); S.ui.balDel = null; render(); toast('Jöfnuðinum var eytt.'); },
    backup: function () {
      var pw = byId('bk-pw').value, text = JSON.stringify(VB.makeBundle(S.docs)), name = 'vidbunadur-afrit-' + stamp() + '.json';
      var ready = pw ? VB.encryptText(text, pw).then(function (o) { return JSON.stringify(o); }) : Promise.resolve(text);
      ready.then(function (data) {
        return saveFile(name, data).then(function (ok) {
          if (ok) { setPref('bk', today()); toast(pw ? 'Dulkóðað afrit sótt. Lykilorðið verður ekki endurheimt ef það gleymist.' : 'Afrit sótt.'); }
          else copyBox(data, 'Niðurhal er ekki í boði hér. Afritaðu textann og vistaðu hann sem ' + name);
        });
      }).catch(function (e) { if (e && e.code) saveFailed(e); else toast((e && e.message) || 'Afritun tókst ekki.'); });
    },
    decrypt: function () { if (S.ui.encImport) importText(JSON.stringify(S.ui.encImport), byId('bk-ip').value); },
    offline: function () {
      buildOffline().then(function (html) { return saveFile('vidbunadur-neydarutgafa-' + stamp() + '.html', html); })
        .then(function (ok) { toast(ok ? 'Neyðarútgáfa sótt. Prófaðu að opna hana án nets.' : 'Niðurhal er ekki í boði hér.'); })
        .catch(function (e) { if (e && e.code) saveFailed(e); else toast('Ekki tókst að setja neyðarútgáfuna saman.'); });
    },
    print: function () {
      saveFile('vidbunadur-prentblod-' + stamp() + '.html', window.VB_I18N ? VB_I18N.translateHtml(buildPrint()) : buildPrint())
        .then(function (ok) { toast(ok ? 'Prentblöð sótt. Opnaðu skrána og prentaðu.' : 'Niðurhal er ekki í boði hér.'); })
        .catch(saveFailed);
    },
    taskscopy: function () { copyText(allTasks().map(function (t) { return '- ' + t.title + ' [' + t.id + ']'; }).join('\n'), 'Verkefnalistinn er á klippiborðinu.'); },
    tasksfile: function () {
      var data = JSON.stringify({ app: VB.APP_ID, project: 'Viðbúnaður', at: new Date().toISOString(), tasks: allTasks() }, null, 1);
      saveFile('vidbunadur-verkefni-' + stamp() + '.json', data).then(function (ok) { if (ok) toast('Verkefnaskrá sótt.'); else copyBox(data, 'Niðurhal er ekki í boði hér. Afritaðu textann.'); }).catch(saveFailed);
    },
    copysel: function () { var t = byId('cb-t'); t.focus(); t.select(); copyText(t.value, 'Afritað.'); },
    retry: function () {
      /* Hlustun sem lifir er aldrei stofnuð aftur. Þá er nóg að senda það sem bíður. */
      if (R.col) { S.sync = 'db'; flushAll(); settleSync(); render(); }
      else { R.definitive = false; R.exists = {}; connect(); }
      toast('Reyni aftur.');
    },
    wipeask: function () { S.ui.wipeAsk = true; render(); },
    impok: function () { importConfirm(); },
    impno: function () { S.ui.impPreview = null; render(); toast('Hætt við. Ekkert var lesið inn.'); },
    /* Velja eina af tveimur athugunum: hún er skráð upp á nýtt með nýjum tíma og gildir þá á öllum tækjum. */
    cfpick: function (el) {
      var d = el.dataset.d, k = el.dataset.k, r = (S.docs[d] || {})[k];
      if (!r || !r.tv || !r.tv[+el.dataset.i]) return;
      var chosen = VB.assign({}, r.tv[+el.dataset.i]); delete chosen.tv;
      put(d, k, chosen);
      render(); toast('Valið. Sama útgáfa gildir nú á öllum tækjum þegar þau tengjast.');
    },
    wipeno: function () { S.ui.wipeAsk = false; render(); },
    wipe: function () {
      VB.DOC_IDS.forEach(function (id) { var m = D(id); for (var k in m) if (VB.has(m, k) && !m[k].x) drop(id, k); });
      S.ui = {}; S.open = {}; bump(); render(); toast('Öllum færslum var eytt.');
    }
  };
  /* Vistar eina breytingu á atriði. Eigin atriði breytast beint. Atriði úr grunnlistanum fá breytingafærslu með frávikunum einum. */
  function saveEdit(it, f, val) {
    if (it.own) {
      var rec = VB.assign({}, live(D('custom')[it.id]) || {}); delete rec.u;
      if (f === 'q') rec.q = val.length ? val : null;
      else if (f === 'c') { if (!rec.c0) rec.c0 = rec.c; rec.c = val; rec.g = ''; }
      else rec[f] = val;
      put('custom', it.id, rec);
      return;
    }
    var cur = live(D('edits')[it.id]), out = VB.setEdit(BASE[it.id], cur, f, val);
    if (out) put('edits', it.id, out); else if (cur) drop('edits', it.id);
  }
  function saveEvent(e, patch) { var rec = VB.assign({}, e, patch); delete rec.id; put('events', e.id, rec); }

  var CHG = {
    /* Innkaup (0.15) */
    planfile: function (el) {
      var file = el.files && el.files[0]; if (!file) return;
      if (file.size > VBA.MAX_BYTES) { el.value = ''; S.ui.plErr = planErr({ code: 'size' }); render(); toast(S.ui.plErr); return; }
      var fr = new FileReader();
      fr.onload = function () { planOpenText(String(fr.result)); };
      fr.onerror = function () { toast('Ekki tókst að lesa skrána.'); };
      fr.readAsText(file);
      el.value = '';
    },
    plplace: function (el) { if (S.ui.plPrev) { S.ui.plPrev.place = el.value; render(); } },
    pladopt: function (el) { if (S.ui.plPrev) S.ui.plPrev.adopt[el.dataset.id] = el.checked; },
    plpick: function (el) { if (S.ui.plPrev) { S.ui.plPrev.pick[el.dataset.id] = el.value; render(); } },
    plomit: function (el) {
      var p = activePlan(); if (!p) return;
      var rec = VB.assign({}, p), om = (p.om || []).filter(function (k) { return k !== el.dataset.id; }); delete rec.key;
      if (!el.checked) om.push(el.dataset.id);
      rec.om = om; put('plans', p.key, rec); render();
    },
    plec: function (el) {
      var p = activePlan(); if (!p) return;
      var rec = VB.assign({}, p); delete rec.key; rec.ec = Math.max(0, Math.floor(VB.num(el.value))); put('plans', p.key, rec); render();
    },
    /* Hak í gátlista: sama færsla og merkingin „til“ í Listanum. Þar sem magn er talið ræður það. */
    qk: function (el) {
      var it = itemById(el.dataset.id); if (!it) return;
      var c = ctx(), r = rawRec(it), cur = VB.quickState(it, r, c, today()), nr = VB.quickTick(it, r, c, cur.st !== 'on', today(), Date.now(), qPlace(it));
      if (!nr) { S.ui.qi = it.id; render(); toast('Hér ræður talið magn. Breyttu því í listanum.'); return; }
      put(docOf(it), it.id, nr); render();
      var n = byId('ql-' + it.id), i = n && n.querySelector('input'); if (i) i.focus({ preventScroll: true });
    },
    qrv: function (el) {
      var rv = VB.assign({ d: null, t: '' }, rvRaw()), ids = String(rv.t || '').split(' ').filter(Boolean), i = ids.indexOf(el.dataset.id);
      if (el.checked && i < 0) ids.push(el.dataset.id); else if (!el.checked && i >= 0) ids.splice(i, 1);
      rv.t = ids.join(' '); put('meta', 'rv', rv); render();
      var n = document.querySelector('[data-chg="qrv"][data-id="' + el.dataset.id + '"]'); if (n) n.focus({ preventScroll: true });
    },
    /* Fjöldinn í hópnum, beint úr gátlistunum. Síðan teiknast upp þegar farið er úr reitunum. */
    /* Svör í uppsetningunni. Tölur og texti teiknast upp þegar farið er úr reitnum, val strax. */
    su: function (el) {
      var f = el.dataset.f, v = el.value, n = v === '' ? null : Math.max(0, Math.round(VB.num(v))), hh;
      if (!setupRaw()) putSetup({});
      if (f === 'ad' || f === 'as' || f === 'rs') { hh = VB.assign({ ad: null, ch: null }, hhRaw()); hh[f] = n; put('meta', 'hh', hh); }
      else if (f.indexOf('ag.') === 0) {
        var ag = VB.assign({}, setupRec().ag || {}); ag[f.slice(3)] = n; putSetup({ ag: ag });
        var tot = VB.bandTotal(ag); if (tot != null) { hh = VB.assign({ ad: null, ch: null }, hhRaw()); hh.ch = tot; put('meta', 'hh', hh); }
      }
      else if (f.indexOf('pn.') === 0) { var pid = f.slice(3), d = VB.DEFAULT_PLACES.filter(function (x) { return x.id === pid; })[0]; placePut(pid, { n: String(v).trim() || (d ? d.n : pid) }); }
      else if (f.indexOf('sl.') === 0) placePut(f.slice(3), { sl: n });
      else if (f.indexOf('ty.') === 0) placePut(f.slice(3), { ty: v });
      else if (f.indexOf('ac.') === 0) placePut(f.slice(3), { ac: v });
      else if (f === 'c') placePut('C', { dv: el.checked ? 1 : 0 });
      if (el.tagName === 'SELECT' || el.type === 'checkbox') render(); else S.dirty = true;
    },
    qhh: function (el) { var h = VB.assign({ ad: null, ch: null }, hhRaw()); h[el.dataset.f] = el.value === '' ? null : Math.max(0, Math.round(VB.num(el.value))); put('meta', 'hh', h); S.dirty = true; },
    bk: function (el) { var o = bookOpt(), u = { ad: o.ad, ch: o.ch }; u[el.dataset.f] = Math.max(0, Math.round(VB.num(el.value))); S.ui.bk = u; var o2 = bookOpt(), m = byId('bk-m'), f = byId('bk-for'); if (m) { m.disabled = !o2.own; m.checked = o2.marks; } if (f) f.textContent = bookFor(); },
    bkm: function (el) { S.ui.bkm = el.checked; var f = byId('bk-for'); if (f) f.textContent = bookFor(); },
    filter: function (el) { var f = el.dataset.f; S.f[f] = f === 'cat' ? +el.value : el.value; render(); var n = byId(el.id); if (n) n.focus(); },
    field: function (el) {
      var it = itemById(el.dataset.id); if (!it) return;
      var r = VB.assign(VB.blankRec(), rawRec(it) || {}), f = el.dataset.f, v = el.value;
      if (f === 'tq') { r.tq = v === '' ? null : Math.max(0, VB.num(v)); r.ov = 0; }
      else if (f === 'wk') { r.wk = v === '' || !(VB.num(v) > 0) ? null : VB.num(v); r.ov = 0; }
      else if (f === 'sh') { r.sh = VB.num(v) >= 2 ? Math.round(VB.num(v)) : null; r.ov = 0; }
      else if (f === 'pr') r.pr = VB.prOf({ pr: v }) || null;
      else if (f === 'rv') r.rv = v || null;
      else r[f] = v.trim().slice(0, 600);
      put(docOf(it), it.id, r);
      patchItem(it.id);
      if (f === 'tq' || f === 'wk' || f === 'sh') { var dl = byId('d-' + it.id) && byId('d-' + it.id).querySelector('.spec'); if (dl) dl.outerHTML = specHtml(it); }
    },
    qp: function (el) {
      var it = itemById(el.dataset.id); if (!it) return;
      /* Talning á staðnum: móttökur sem voru skráðar fyrir hana eru hluti af henni (ct). */
      put(docOf(it), it.id, VB.markCount(VB.setPlaceQty(rawRec(it), el.dataset.p, el.value, it.q ? it.q[2] : (it.un || '')), el.dataset.p, Date.now()));
      patchItem(it.id);
    },
    ppv: function (el) {
      var it = itemById(el.dataset.id); if (!it) return;
      put(docOf(it), it.id, VB.setVerified(rawRec(it), el.dataset.p, el.checked, today()));
      patchItem(it.id);
    },
    /* Ónothæft á einum stað: skráða magnið stendur þar áfram en telst ekki nýtanlegt. Aðrir staðir haldast óbreyttir. */
    bad: function (el) {
      var it = itemById(el.dataset.id); if (!it) return;
      put(docOf(it), it.id, VB.setBad(rawRec(it), el.dataset.p, el.checked));
      patchItem(it.id);
    },
    edit: function (el) {
      var it = itemById(el.dataset.id); if (!it) return;
      var id = it.id, f = el.dataset.f, v = el.value, val;
      if (f === 'n') { val = v.trim().slice(0, 160); if (!val) { val = it.own ? it.n : BASE[id].n; el.value = val; } }
      else if (f === 'm' || f === 'v') val = v.trim().slice(0, 600);
      else if (f === 't' || f === 'c') val = +v;
      else if (f === 'kc') val = v === '' ? null : Math.max(0, VB.num(v));
      else if (f === 'q') {
        var n = VB.num(byId('eq-' + id).value), per = byId('ep-' + id).value, un = byId('eu-' + id).value.trim().slice(0, 12) || 'stk.', bq = it.own ? null : BASE[id].q;
        val = (per && n > 0) ? [n, per, un].concat(bq && bq[1] === per && bq.length > 3 ? bq.slice(3) : []) : [];
      }
      else val = v;
      saveEdit(it, f, val);
      var nit = itemById(id), node = byId('it-' + id);
      if (node && nit) {
        node.querySelector('.it-n').textContent = nit.n;
        node.querySelector('.b-t').textContent = VB.TIERS[nit.t - 1].n; node.querySelector('.b-k').textContent = nit.k;
        node.querySelector('.edb').innerHTML = nit.ed ? '<span class="b own">Breytt</span>' : '';
        node.querySelector('.marks [data-v="v"]').textContent = VB.TYPES[nit.k].done;
        var dl = node.querySelector('.spec'); if (dl) dl.outerHTML = specHtml(nit);
        if (f === 'c') { var sg = byId('eg-' + id); if (sg) sg.innerHTML = groupOpts(nit.c, nit.g); toast('Atriðið er fært í flokkinn ' + catName(nit.c) + '.'); }
        if (f === 't' && nit.t > horizon()) toast('Atriðið er nú á þrepinu ' + VB.TIERS[nit.t - 1].n + ' og sést þegar það þrep er valið.');
      }
      patchItem(id);
      if (f === 'c' || f === 'g' || f === 't' || f === 'k') S.dirty = true;       /* listinn raðast upp á nýtt þegar innslætti lýkur */
    },
    hname: function (el) {
      var key = el.dataset.k, f = el.dataset.f, v = el.value.trim(), base = headBase(key), rec = VB.assign({}, live(D('edits')[key]) || {}), any = false, k;
      delete rec.u;
      if (!v || v === base[f]) { delete rec[f]; if (!v) el.value = base[f] || ''; } else rec[f] = v;
      for (k in rec) if (VB.has(rec, k)) any = true;
      if (any) put('edits', key, rec); else if (live(D('edits')[key])) drop('edits', key);
      S.dirty = true;
    },
    tfilter: function (el) { var f = el.dataset.f; S.t[f] = f === 'cat' ? +el.value : el.value; render(); var n = byId(el.id); if (n) n.focus(); },
    pl: function (el) {
      var it = itemById(el.dataset.id); if (!it) return;
      var r = VB.assign(VB.blankRec(), rawRec(it) || {}); r.pl = el.value;
      put(docOf(it), it.id, r);
      if (el.dataset.keep) { patchItem(it.id); return; }
      render();
      var n = byId(el.id); if (n) n.focus();
    },
    cpl: function (el) { S.ui.cpl = el.value; render(); var n = byId('c-pl'); if (n) n.focus(); },
    hh: function (el) {
      var h = VB.assign({ ad: null, ch: null }, hhRaw()), f = el.dataset.f;
      if (f === 'cf') h.cf = el.value === '' ? null : Math.max(0.1, Math.min(1.5, VB.num(el.value)));
      else if (f === 'kc') { h.kc = el.value === '' ? null : Math.max(800, Math.min(6000, Math.round(VB.num(el.value)))); h.kcd = h.kc == null ? null : today(); if (h.kc != null) el.value = h.kc; var kd = byId('hh-kcd'); if (kd) kd.textContent = h.kc == null ? '' : 'Ykkar viðmið var sett ' + fmtDate(h.kcd) + '.'; }
      else if (f === 'ri') h.ri = el.checked ? 1 : 0;
      else if (f === 'nt') h.nt = el.value.trim().slice(0, 300);
      else h[f] = el.value === '' ? null : Math.max(0, Math.round(VB.num(el.value)));
      put('meta', 'hh', h);
      var sm = byId('hh-sum'); if (sm) sm.textContent = groupText(household());
      var io = byId('hh-iso'); if (io) io.innerHTML = isotype(household());
    },
    gu: function (el) {
      var key = 'gu.' + el.dataset.id, cur = live(D('meta')[key]), f = el.dataset.f; if (!cur) return;
      var rec = { n: cur.n || '', ad: cur.ad == null ? null : cur.ad, ch: cur.ch == null ? null : cur.ch, as: cur.as == null ? null : cur.as };
      rec[f] = f === 'n' ? el.value.trim().slice(0, 60) : (el.value === '' ? null : Math.max(0, Math.round(VB.num(el.value))));
      put('meta', key, rec);
      var sm = byId('hh-sum'); if (sm) sm.textContent = groupText(household());
      var io = byId('hh-iso'); if (io) io.innerHTML = isotype(household());
    },
    onlypr: function (el) { S.ui.onlyPr = el.checked; render(); var n = byId('tk-pr'); if (n) n.focus(); },
    layer: function (el) {
      var file = el.files && el.files[0]; if (!file) return;
      var fr = new FileReader();
      fr.onload = function () { importLayer(String(fr.result)); };
      fr.onerror = function () { toast('Ekki tókst að lesa skrána.'); };
      fr.readAsText(file);
    },
    place: function (el) {
      var key = 'pl.' + el.dataset.id, cur = null;
      places().forEach(function (p) { if (p.id === el.dataset.id) cur = p; });
      var rec = VB.assign({}, cur || { n: '', nt: '', vd: null }); delete rec.id; delete rec.u; rec.dv = cur && cur.dv ? 1 : 0;
      if (el.dataset.f === 'dv') rec.dv = el.checked ? 1 : 0;
      else rec[el.dataset.f] = el.dataset.f === 'vd' ? (el.value || null) : el.value.trim();
      put('meta', key, rec);
      if (el.dataset.f === 'vd') softRender();
    },
    ev: function (el) {
      var e = activeEvent(); if (!e) return; var f = el.dataset.f, patch = {};
      if (f === 'st') { var d = new Date(el.value); if (isNaN(d)) return; patch.st = d.toISOString(); }
      else patch[f] = el.value;
      saveEvent(e, patch);
      if (f === 'st') { var sp = byId('ev-span'); if (sp) sp.textContent = fmtSpan(Date.now() - new Date(patch.st).getTime()); }
    },
    svc: function (el) { var e = activeEvent(); if (!e) return; var sv = VB.assign({}, e.sv); sv[el.dataset.f] = el.value; saveEvent(e, { sv: sv }); },
    bal: function (el) {
      var id = el.dataset.id, b = live(D('bal')[id]); if (!b) return;
      var f = el.dataset.f, v = el.value, rec = VB.assign({}, b);
      rec[f] = (f === 's0' || f === 'mn' || f === 'pr') ? (v === '' ? null : VB.num(v)) : (f === 'sm' ? +v : v.trim());
      put('bal', id, rec);
      if (f === 'sm') softRender(); else patchBal(id);
    },
    balrow: function (el) {
      var id = el.dataset.id, b = live(D('bal')[id]); if (!b) return;
      var rows = (b.rows || []).map(function (r) { return VB.assign({}, r); });
      while (rows.length < 12) rows.push({});
      rows[+el.dataset.i][el.dataset.f] = el.value === '' ? null : VB.num(el.value);
      put('bal', id, VB.assign({}, b, { rows: rows }));
      patchBal(id);
    },
    'import': function (el) {
      var file = el.files && el.files[0]; if (!file) return;
      var rs = byId('bk-rs'); S.ui.restore = !!(rs && rs.checked);
      var fr = new FileReader();
      fr.onload = function () { importText(String(fr.result), null); };
      fr.onerror = function () { toast('Ekki tókst að lesa skrána.'); };
      fr.readAsText(file);
    }
  };

  var FORM = {
    rc: function (f) {
      var x = S.ui.rc; if (!x) return;
      x.q = f.elements.q.value; x.pl = f.elements.pl.value; x.ref = f.elements.ref.value.trim();
      receiptConfirm('');
    },
    /* Leit af forsíðu: allir flokkar í einum lista. */
    find: function (f) {
      var q = f.elements.q.value.trim(); if (!q) { f.elements.q.focus(); return; }
      S.ui.count = false; S.f = { cat: -1, type: '', st: '', pr: '', q: q.slice(0, 80) }; go('listinn');
    },
    additem: function (f) {
      var n = f.elements.n.value.trim(); if (!n) return;
      var c = +f.elements.c.value, id = uid('E');
      var tn = VB.num(f.elements.tn.value), tu = f.elements.tu.value.trim().slice(0, 12);
      put('custom', id, { n: n.slice(0, 140), c: c, t: +f.elements.t.value, k: f.elements.k.value, m: f.elements.m.value.trim().slice(0, 200), q: tn > 0 ? [tn, 'h', tu || 'stk.'] : null });
      S.f = { cat: c, type: '', st: '', pr: '', q: '' }; S.open[id] = true; S.ui.scrollTo = 'it-' + id;
      if (+f.elements.t.value > horizon()) setPref(hzKey(), +f.elements.t.value);
      render(); toast('Atriðinu var bætt við listann.');
    },
    log: function (f) {
      var e = activeEvent(); if (!e) return;
      var a = f.elements.a.value.trim(); if (!a) return;
      var log = (e.log || []).concat([{ t: new Date().toISOString(), a: a.slice(0, 300), d: f.elements.d.value.trim().slice(0, 300) }]).slice(-120);
      saveEvent(e, { log: log }); render(); var n = byId('lg-a'); if (n) n.focus();
    },
    drill: function (f) {
      put('drills', uid('d'), { sc: f.dataset.v, d: f.elements.d.value || today(), nt: f.elements.nt.value.trim().slice(0, 300) });
      S.ui.drill = null; render(); toast('Æfingin var skráð.');
    },
    person: function (f) {
      var n = f.elements.n.value.trim(); if (!n) return;
      var roles = []; f.querySelectorAll('input[name="role"]:checked').forEach(function (c) { roles.push(c.value); });
      function v(name) { return f.elements[name].value.trim().slice(0, 500); }
      put('people', f.dataset.id || uid('n'), { n: n.slice(0, 80), kd: f.elements.kd.value, ar: v('ar'), roles: roles, ct: v('ct'), mt: v('mt'), of: v('of'), nd: v('nd'), nt: v('nt'), ok: f.elements.ok.checked, cf: f.elements.cf.value || '' });
      S.ui.person = null; render(); toast('Skráningin var vistuð.');
    }
  };

  /* ---------- Ræsing ---------- */
  function boot() {
    S.docs = loadLocal(); bump();
    var snap = byId('vb-snapshot');
    if (snap) { try { S.docs = VB.mergeDocs(S.docs, VB.readBundle(JSON.parse(snap.textContent))).docs; saveLocal(); } catch (e) { /* neyðarútgáfa án gagna */ } }
    runMigrate(); bump();
    if (window.VB_I18N) { VB_I18N.init(); VB_I18N.userText(isUserText); }
    chrome();
    document.addEventListener('input', function(e) {
      if (e.target.closest('#ab-lab')) {
        S.ui.splitResult=null;
        var out=document.querySelector('.vb-ab-result'); if(out) out.textContent='';
        byId('ab-msg').textContent='Ýttu á Reikna æfingu eftir breytingar.';
      }
    });
    document.addEventListener('click', function (e) {
      var el = e.target.closest('[data-act]'); if (!el || el.disabled) return;
      var fn = ACT[el.dataset.act]; if (fn) fn(el, e);
    });
    document.addEventListener('change', function (e) { var el = e.target.closest('[data-chg]'); if (el) CHG[el.dataset.chg](el, e); });
    document.addEventListener('input', function (e) {
      var kind = e.target.dataset.inp;
      if (kind !== 'search' && kind !== 'tsearch') return;
      clearTimeout(boot.t);
      boot.t = setTimeout(function () {
        if (kind === 'search') { S.f.q = e.target.value.trim(); var lb = byId('list-body'); if (lb) lb.innerHTML = listBody(); }
        else { S.t.q = e.target.value.trim(); var tb = byId('til-body'); if (tb) tb.innerHTML = tilBody(); }
      }, 180);
    });
    document.addEventListener('submit', function (e) { var f = e.target.closest('form[data-form]'); if (!f) return; e.preventDefault(); FORM[f.dataset.form](f); });
    document.addEventListener('focusout', function () {
      if (!S.dirty) return;
      setTimeout(function () { var a = document.activeElement; if (S.dirty && !(a && /^(INPUT|TEXTAREA|SELECT)$/.test(a.tagName))) render(); }, 60);
    });
    document.addEventListener('toggle', function (e) {
      var t = e.target; if (!t.classList) return;
      if (t.classList.contains('vb-extra')) {
        var shut = S.ui.extraShut = S.ui.extraShut || {};
        if (t.open) { S.ui.extra = t.dataset.id; delete shut[t.dataset.id]; } else { shut[t.dataset.id] = 1; if (S.ui.extra === t.dataset.id) S.ui.extra = null; }
      }
      if (t.classList.contains('spec-d')) { if (t.open) S.ui.spec = t.dataset.id; else if (S.ui.spec === t.dataset.id) S.ui.spec = null; }
      if (t.classList.contains('q-prev')) (S.ui.qp = S.ui.qp || {})[t.dataset.t] = t.open;
      if (t.classList.contains('ref')) S.ui.refOpen = t.open;
      else if (t.classList.contains('edt')) { if (t.open) S.ui.edit = t.dataset.id; else if (S.ui.edit === t.dataset.id) S.ui.edit = null; }
    }, true);
    window.addEventListener('hashchange', route);
    setInterval(function () { var e = activeEvent(), sp = byId('ev-span'); if (e && sp) sp.textContent = fmtSpan(Date.now() - new Date(e.st).getTime()); }, 30000);
    route();
    connect();
    /* Getur þessi heimsókn sótt skrár? Gestir á deilitengli geta það ekki alltaf, og þá er bókin sýnd á skjánum. */
    if (inClaude) Promise.resolve().then(function () { return window.claude.use('downloads'); }).then(function (dl) { S.dl = !!dl; }, function () { S.dl = false; })
      .then(function () { if (S.dl === false && (S.view === 'bok' || S.view === 'gat')) softRender(); });
    document.addEventListener('keydown', bookKeys);
    window.addEventListener('resize', fitBook);
  }
  boot();
})();
