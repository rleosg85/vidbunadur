/* Samvinna heimila: staðbundin frumgerð (útgáfa 0.13, drög).
   Bókhald aðgerða þar sem hver aðgerð ber einkvæmt auðkenni og tekur gildi einu sinni. Ekkert hér er sent eða vistað,
   og engin aðgerð sækir neitt á net. Raunverulegir hópar þurfa aðskilda reikninga og aðgangsstýringu sem hefur ekki verið
   prófuð: þetta er sýnidæmi með tilbúnum heimilum, til að prófa reglurnar áður en hópar verða að veruleika.

   Reglur:
   - Heimili sér eigið heildarmagn. Annað heimili sér aðeins það sem því var boðið. Sá sem er utan hóps sér ekkert.
   - Tilboð gefur möguleika, ekki aðgengi. Samþykkt tilboð með opna leið gefur skilyrt aðgengi. Afhending færir eign.
   - Sömu einingar lofast aðeins einu sinni: tilboð tekur magnið frá um leið og það er gert. Sams konar tilboð til sama
     viðtakanda á meðan annað er opið er hafnað nema það sé merkt sem viðbót (tvítekið loforð af tveimur tækjum).
   - Gefandi getur afturkallað tilboð og viðtakandi afþakkað það fram að afhendingu. Afhending er ekki afturkölluð.
   - Þekja telur aðeins það sem heimilið á sjálft og hefur ekki lofað öðrum. Skilyrt aðgengi frá öðrum sést en telst ekki.
   - Heild hópsins breytist aldrei við tilboð, samþykki, lokaða leið eða afhendingu: ekkert er talið tvisvar.
   - Aðgerð án sambands bíður staðfestingar og telst ekki til öruggrar þekju. Endursending sömu aðgerðar breytir engu.
   - Úthlutun úr tilboði fer aldrei yfir boðið magn. Umframbeiðni fær sýnilega úrlausn.
   - Sama farartæki eða sami ökumaður lofast ekki tveimur verkum á sama tíma.
   - Flutningur milli staða er áætlun þar til hann er móttekinn. Fluttur hlutur telst einu sinni.
   - Við úrsögn fellur aðgangur að nýjum gögnum niður. Óafgreidd samkomulög fara í endurskoðun. Eldri afrit eru ekki sögð afturkölluð. */
(function (root, factory) {
  if (typeof module === 'object' && module.exports) module.exports = factory();
  else root.VBS = factory();
})(typeof self !== 'undefined' ? self : this, function () {
  'use strict';
  var OPEN = ['tilboð', 'samþykkt'], LIVE = ['staðfest', 'til endurskoðunar'];
  function clone(o) { return JSON.parse(JSON.stringify(o)); }
  function n(x) { x = Number(x); return isFinite(x) ? x : 0; }
  function get(m, a, b) { return (m[a] && m[a][b]) || 0; }
  function add(m, a, b, q) { m[a] = m[a] || {}; m[a][b] = get(m, a, b) + q; if (!m[a][b]) delete m[a][b]; }

  /* Nýtt bókhald. o: { hh: { A: 'Heimili A', ... }, members: ['A', 'B'] } */
  function ledgerNew(o) {
    var s = { v: 1, hh: {}, members: {}, left: {}, own: {}, at: {}, offers: {}, books: {}, moves: {}, applied: {}, log: [], clock: 0 };
    Object.keys((o && o.hh) || {}).forEach(function (k) { s.hh[k] = { n: o.hh[k] }; });
    ((o && o.members) || []).forEach(function (k) { s.members[k] = true; });
    return s;
  }
  function note(s, op, res, why) { s.log.push({ id: op.id, type: op.type, by: op.by, t: op.t || 0, res: res, why: why || '' }); return s; }
  /* Það sem heimili hefur lofað öðrum af vöru: frátekið (samþykkt eða úthlutað) og í boði (bíður svars). */
  function locked(s, who, item) {
    var r = { fratekid: 0, bodid: 0 };
    Object.keys(s.offers).forEach(function (k) {
      var o = s.offers[k]; if (o.from !== who || o.item !== item) return;
      if (o.to !== '*') {
        if (o.st === 'samþykkt' || o.st === 'til endurskoðunar') r.fratekid += o.qty;
        else if (o.st === 'tilboð') r.bodid += o.qty;
        return;
      }
      var live = 0, done = 0;
      Object.keys(o.alloc).forEach(function (h) { var a = o.alloc[h]; if (LIVE.indexOf(a.st) >= 0) live += a.qty; else if (a.st === 'afhent') done += a.qty; });
      r.fratekid += live;
      if (o.st === 'tilboð') r.bodid += Math.max(0, o.qty - live - done);
    });
    return r;
  }
  function reservedBy(s, who, item) { var l = locked(s, who, item); return l.fratekid + l.bodid; }
  function openTwin(s, op) {
    return Object.keys(s.offers).map(function (k) { return s.offers[k]; }).filter(function (o) {
      return o.from === op.by && o.to === op.to && o.item === op.item && (o.st === 'tilboð' || o.st === 'samþykkt');
    })[0];
  }
  function allocTotal(o) { return Object.keys(o.alloc).reduce(function (t, h) { var a = o.alloc[h]; return t + (a.st === 'staðfest' || a.st === 'afhent' || a.st === 'til endurskoðunar' ? a.qty : 0); }, 0); }
  function overlaps(a, b) { return a.from < b.to && b.from < a.to; }

  /* Ein aðgerð. Skilar nýju bókhaldi; það gamla er óbreytt. Aðgerð með auðkenni sem hefur þegar verið afgreitt breytir engu. */
  function ledgerApply(s0, op) {
    if (!op || !op.id) throw new Error('aðgerð án auðkennis');
    if (s0.applied[op.id]) return s0;
    var s = clone(s0), by = op.by, o, m, q = n(op.qty);
    s.applied[op.id] = 1; s.clock = Math.max(s.clock, n(op.t));
    switch (op.type) {
      case 'stock': add(s.own, by, op.item, q - get(s.own, by, op.item)); return note(s, op, 'skráð');
      case 'place': add(s.at, op.place, op.item, q - get(s.at, op.place, op.item)); return note(s, op, 'skráð');
      case 'offer':
        if (!s.members[by]) return note(s, op, 'hafnað', 'utan hóps');
        if (op.to !== '*' && !s.members[op.to]) return note(s, op, 'hafnað', 'viðtakandi er ekki í hópnum');
        var laust = get(s.own, by, op.item) - reservedBy(s, by, op.item), twin = openTwin(s, op);
        if (q <= 0 || q > laust) return note(s, op, 'hafnað', 'ekki nóg laust');
        if (twin && !op.vidbot) return note(s, op, 'árekstur', 'sams konar tilboð er þegar opið (' + twin.oid + '): staðfestu viðbót ef þetta er nýtt loforð');
        s.offers[op.oid] = { oid: op.oid, from: by, to: op.to, item: op.item, unit: op.unit || '', qty: q, st: 'tilboð', route: 'opin', alloc: {}, issues: [], t: n(op.t), rd: op.rd || '' };
        return note(s, op, 'skráð');
      case 'accept':
        o = s.offers[op.oid];
        if (!o || o.to !== by || o.st !== 'tilboð') return note(s, op, 'hafnað', 'ekkert opið tilboð til þessa heimilis');
        if (get(s.own, o.from, o.item) < reservedBy(s, o.from, o.item)) return note(s, op, 'árekstur', 'gefandi á ekki lengur nóg til: tilboðið bíður nýrrar talningar');
        o.st = 'samþykkt'; return note(s, op, 'skráð');
      case 'route':
        o = s.offers[op.oid];
        if (!o || !(s.members[by])) return note(s, op, 'hafnað', 'ekkert tilboð');
        o.route = op.open ? 'opin' : 'lokuð'; return note(s, op, 'skráð');
      case 'deliver':
        o = s.offers[op.oid]; var to = o && (o.to === '*' ? op.to : o.to), qty = o && (o.to === '*' ? ((o.alloc[op.to] || {}).qty || 0) : o.qty);
        if (!o || (o.to === '*' ? (o.alloc[op.to] || {}).st !== 'staðfest' : o.st !== 'samþykkt')) return note(s, op, 'hafnað', 'ekkert samþykkt til afhendingar');
        if (o.route !== 'opin') return note(s, op, 'hafnað', 'leiðin er lokuð');
        if (!op.both) return note(s, op, 'hafnað', 'bæði heimili staðfesta eignayfirfærslu');
        if (get(s.own, o.from, o.item) < qty) return note(s, op, 'hafnað', 'ekki nóg til hjá gefanda');
        add(s.own, o.from, o.item, -qty); add(s.own, to, o.item, qty);
        if (o.to === '*') o.alloc[op.to].st = 'afhent'; else o.st = 'afhent';
        return note(s, op, 'skráð');
      case 'request':
        o = s.offers[op.oid];
        if (!o || o.to !== '*' || !s.members[by] || o.st !== 'tilboð') return note(s, op, 'hafnað', 'ekkert opið hóptilboð');
        if (o.alloc[by] && o.alloc[by].st === 'staðfest') return note(s, op, 'hafnað', 'beiðni þegar staðfest');
        var free = o.qty - allocTotal(o);
        if (q <= free) { o.alloc[by] = { qty: q, st: 'staðfest', t: n(op.t) }; return note(s, op, 'skráð'); }
        o.issues.push({ by: by, want: q, free: free, st: 'til úrlausnar', t: n(op.t) });
        return note(s, op, 'árekstur', 'aðeins ' + free + ' laus af ' + o.qty);
      case 'resolve':
        o = s.offers[op.oid]; var is = o && o.issues.filter(function (x) { return x.by === by && x.st === 'til úrlausnar'; })[0];
        if (!is) return note(s, op, 'hafnað', 'ekkert til úrlausnar');
        var fr = o.qty - allocTotal(o);
        if (q > 0 && q <= fr) { o.alloc[by] = { qty: q, st: 'staðfest', t: n(op.t) }; is.st = 'leyst: ' + q + ' tekin'; }
        else if (q > 0) return note(s, op, 'hafnað', 'aðeins ' + fr + ' laus');
        else is.st = 'leyst: hætt við';
        return note(s, op, 'skráð');
      case 'book':
        var clash = [];
        Object.keys(s.books).forEach(function (k) {
          var b = s.books[k]; if (b.st !== 'staðfest') return;
          (op.res || []).forEach(function (r) { if (b.res.indexOf(r) >= 0 && overlaps(b, op)) clash.push(r + ' er frátekinn fyrir „' + b.task + '“'); });
        });
        s.books[op.bid] = { bid: op.bid, by: by, res: (op.res || []).slice(), from: op.from, to: op.to, task: op.task, cat: op.cat || '', st: clash.length ? 'árekstur' : 'staðfest', why: clash };
        return note(s, op, clash.length ? 'árekstur' : 'skráð', clash.join('; '));
      /* Flutningur milli staða (úttekt G2): áætlun tekur magnið frá á upphafsstað, brottför færir það á leiðina og
         móttaka á áfangastaðinn. Enginn staður fer undir núll og sama magn verður ekki sent í tvær ferðir. */
      case 'move':
        if (s.moves[op.mid]) return note(s, op, 'hafnað', 'flutningur með þessu auðkenni er þegar til');
        if (q <= 0 || q > freeAt(s, op.from, op.item)) return note(s, op, 'hafnað', 'ekki nóg á staðnum utan annarra flutninga');
        s.moves[op.mid] = { mid: op.mid, by: by, item: op.item, qty: q, from: op.from, to: op.to, cat: op.cat || '', st: 'áætlað' };
        return note(s, op, 'skráð');
      case 'depart':
        m = s.moves[op.mid];
        if (!m || m.st !== 'áætlað') return note(s, op, 'hafnað', 'enginn áætlaður flutningur');
        if (get(s.at, m.from, m.item) < m.qty) return note(s, op, 'hafnað', 'ekki nóg á upphafsstað');
        add(s.at, m.from, m.item, -m.qty); m.st = 'á leiðinni';
        return note(s, op, 'skráð');
      case 'receive':
        m = s.moves[op.mid];
        if (!m || (m.st !== 'áætlað' && m.st !== 'á leiðinni')) return note(s, op, 'hafnað', 'enginn flutningur á leiðinni');
        if (m.st === 'áætlað') {                                   /* móttaka án skráðrar brottfarar: brottför og móttaka í einu */
          if (get(s.at, m.from, m.item) < m.qty) return note(s, op, 'hafnað', 'ekki nóg á upphafsstað');
          add(s.at, m.from, m.item, -m.qty);
        }
        add(s.at, m.to, m.item, m.qty); m.st = 'móttekið';
        return note(s, op, 'skráð');
      case 'unmove':
        m = s.moves[op.mid];
        if (!m || m.st !== 'áætlað') return note(s, op, 'hafnað', 'aðeins áætlaður flutningur er felldur niður');
        m.st = 'hætt við'; return note(s, op, 'skráð');
      case 'withdraw':
        o = s.offers[op.oid];
        if (!o) return note(s, op, 'hafnað', 'ekkert tilboð');
        if (o.st === 'afhent') return note(s, op, 'hafnað', 'þegar afhent: afhending er ekki afturkölluð');
        if (o.st === 'afturkallað' || o.st === 'afþakkað') return note(s, op, 'hafnað', 'þegar ' + o.st);
        if (by === o.from) {
          o.st = 'afturkallað'; o.wd = { by: by, t: n(op.t) };
          Object.keys(o.alloc).forEach(function (h) { if (LIVE.indexOf(o.alloc[h].st) >= 0) o.alloc[h].st = 'afturkallað'; });
          o.issues.forEach(function (x) { if (x.st === 'til úrlausnar') x.st = 'lokað: tilboðið var afturkallað'; });
          return note(s, op, 'skráð');
        }
        if (o.to === by) { o.st = 'afþakkað'; o.wd = { by: by, t: n(op.t) }; return note(s, op, 'skráð'); }
        if (o.to === '*' && o.alloc[by] && LIVE.indexOf(o.alloc[by].st) >= 0) { o.alloc[by].st = 'afþakkað'; return note(s, op, 'skráð'); }
        return note(s, op, 'hafnað', 'aðeins gefandi eða viðtakandi getur afturkallað');
      case 'leave':
        if (!s.members[by]) return note(s, op, 'hafnað', 'ekki í hópnum');
        s.members[by] = false; s.left[by] = n(op.t);
        Object.keys(s.offers).forEach(function (k) {
          var x = s.offers[k];
          if ((x.from === by || x.to === by) && OPEN.indexOf(x.st) >= 0) x.st = 'til endurskoðunar';
          if (x.alloc[by] && x.alloc[by].st === 'staðfest') x.alloc[by].st = 'til endurskoðunar';
        });
        return note(s, op, 'skráð');
      default: return note(s, op, 'hafnað', 'óþekkt aðgerð');
    }
  }

  /* Það sem eitt heimili sér af einni vöru. Utan hóps: ekkert. */
  function hasLeft(s, who) { return Object.prototype.hasOwnProperty.call(s.left, who); }
  function ledgerView(s, who, item) {
    if (!s.members[who]) return hasLeft(s, who) ? { member: false, left: s.left[who], note: 'Aðgangur að nýjum gögnum hópsins féll niður við úrsögn. Eldri afrit og prentuð blöð eru ekki afturkölluð.' } : { member: false };
    var eigid = get(s.own, who, item), l = locked(s, who, item), fr = l.fratekid + l.bodid;
    var v = { member: true, eigid: eigid, lausar: Math.max(0, eigid - fr), fratekid: l.fratekid, bodid: l.bodid, yfirlofad: Math.max(0, fr - eigid), ostadfest: 0, skilyrt: 0, lokad: 0, adgengilegt: 0, offers: [] };
    Object.keys(s.offers).forEach(function (k) {
      var o = s.offers[k]; if (o.item !== item) return;
      var mine = o.from === who, forMe = o.to === who || (o.to === '*' && o.from !== who);
      if (!mine && !forMe) return;
      if (mine) { v.offers.push({ oid: o.oid, dir: 'út', to: o.to, qty: o.qty, st: o.st, route: o.route, alloc: clone(o.alloc), issues: clone(o.issues) }); return; }
      var a = o.to === '*' ? o.alloc[who] : null, issue = o.issues.filter(function (x) { return x.by === who; });
      var q = o.to === '*' ? (a ? a.qty : 0) : o.qty, st = o.to === '*' ? (a ? a.st : o.st) : o.st;
      if (st === 'tilboð') v.ostadfest += o.to === '*' ? o.qty - allocTotal(o) : q;
      if (st === 'samþykkt' || st === 'staðfest') { if (o.route === 'opin') v.skilyrt += q; else v.lokad += q; }
      /* Hitt heimilið sér aðeins framlagið: magnið sem var boðið, stöðuna og leiðina. */
      v.offers.push({ oid: o.oid, dir: 'inn', from: o.from, qty: o.to === '*' ? o.qty : q, mine: q, st: st, route: o.route, issues: clone(issue) });
    });
    v.adgengilegt = v.skilyrt;
    return v;
  }
  /* Þekja eins heimilis á vöru miðað við þörf. Aðeins eigið og laust magn telst. Skilyrt aðgengi, óstaðfest tilboð,
     lokaðar leiðir og aðgerðir sem bíða á tæki sjást en teljast ekki. */
  function ledgerCoverage(s, who, item, need) {
    var v = ledgerView(s, who, item), thorf = Math.max(0, n(need));
    if (!v.member) return { member: false };
    var t = Math.min(v.lausar, thorf);
    return { member: true, thorf: thorf, telst: v.lausar, hlutfall: thorf ? Math.round(t / thorf * 100) / 100 : 1, vantar: Math.max(0, thorf - v.lausar),
      telst_ekki: { skilyrt: v.skilyrt, ostadfest: v.ostadfest, lokad: v.lokad, lofad_odrum: v.fratekid + v.bodid } };
  }
  /* Prófsýn: heild hópsins á vöru, það sem núverandi heimili hópsins eiga. Ekkert heimili sér hana; hún sannar að ekkert telst tvisvar. */
  function ledgerAudit(s, item) {
    var t = 0; Object.keys(s.own).forEach(function (h) { if (s.members[h]) t += get(s.own, h, item); });
    return t;
  }
  /* Allar einingar í bókhaldinu, líka hjá þeim sem hafa sagt sig úr hópnum: engin aðgerð býr til einingar eða eyðir þeim. */
  function ledgerTotal(s, item) { return Object.keys(s.own).reduce(function (t, h) { return t + get(s.own, h, item); }, 0); }
  /* Það sem er á stað og ekki frátekið í áætlaða ferð. */
  function freeAt(s, place, item) {
    var r = get(s.at, place, item);
    Object.keys(s.moves).forEach(function (k) { var m = s.moves[k]; if (m.from === place && m.item === item && m.st === 'áætlað') r -= m.qty; });
    return r;
  }
  /* Staður: á staðnum (líka það sem er frátekið í ferð), frátekið í ferð, laust, og það sem er á leið hingað (áætlað eða farið af stað). */
  function placeView(s, place, item) {
    var onWay = 0, out = 0, gone = 0;
    Object.keys(s.moves).forEach(function (k) {
      var m = s.moves[k]; if (m.item !== item) return;
      if (m.to === place && (m.st === 'áætlað' || m.st === 'á leiðinni')) onWay += m.qty;
      if (m.from === place && m.st === 'áætlað') out += m.qty;
      if (m.from === place && m.st === 'á leiðinni') gone += m.qty;
    });
    var here = get(s.at, place, item);
    return { a_stadnum: here, a_leidinni: onWay, fratekid_i_ferd: out, laust: Math.max(0, here - out), yfirfratekid: Math.max(0, out - here), farid_af_stad: gone };
  }
  /* Prófsýn: allt magn vöru á stöðum og á leiðinni. Flutningur breytir engu um það. */
  function placeTotal(s, item) {
    var t = 0;
    Object.keys(s.at).forEach(function (p) { t += get(s.at, p, item); });
    Object.keys(s.moves).forEach(function (k) { var m = s.moves[k]; if (m.item === item && m.st === 'á leiðinni') t += m.qty; });
    return t;
  }
  function bookingsOf(s, who) { return Object.keys(s.books).map(function (k) { return s.books[k]; }).filter(function (b) { return b.by === who; }); }

  /* Tæki: síðasta staðfesta afrit, tímastimpill þess og aðgerðir sem bíða sambands. */
  function deviceNew(s, who, t) { return { who: who, copy: clone(s), synced: t == null ? 0 : t, outbox: [] }; }
  function deviceDo(d, op) { d = clone(d); d.outbox.push(op); return d; }
  function devicePending(d) { return d.outbox.map(function (op) { return { id: op.id, type: op.type, qty: op.qty, st: 'bíður staðfestingar' }; }); }
  /* Samstilling: aðgerðirnar fara í bókhaldið í röð, og tækið fær nýtt afrit. Úrsögn tekur gögn hópsins af tækinu. */
  function deviceSync(s, d, t) {
    var out = s; d = clone(d);
    d.outbox.forEach(function (op) { out = ledgerApply(out, op); });
    d.outbox = []; d.synced = t == null ? 0 : t;
    d.copy = out.members[d.who] ? clone(out) : ledgerNew({ hh: {} });
    if (!out.members[d.who]) d.copy.left[d.who] = hasLeft(out, d.who) ? out.left[d.who] : (t == null ? 0 : t);
    return { ledger: out, device: d };
  }

  /* Æð: kynning, drög og forskoðun. Slóðin er óvirk þar til gestaslóð hefur verið prófuð. Ekkert hér sendir gögn. */
  var AED = { heiti: 'Æð', slod: null, stada: 'óstaðfest', skyring: 'Tengill í Æð verður virkur þegar gestaslóð hefur verið prófuð og staðfest hvort hún er kynning, æfingaumhverfi eða raunþjónusta.' };
  var AED_FIELDS = ['tegund', 'lysing', 'magn', 'svaedi', 'skilmalar'];
  /* Drög úr einu framlagi: aðeins reitirnir sem notandinn sér í forskoðun. Staða, nákvæm staðsetning, aðrir í hópnum og birgðir fara ekki með. */
  function aedDraft(src) {
    var d = { stada: 'drög á tæki' };
    AED_FIELDS.forEach(function (k) { if (src && src[k] != null && src[k] !== '') d[k] = String(src[k]); });
    return d;
  }
  function aedPreview(d) {
    var L = { tegund: 'Tegund', lysing: 'Lýsing', magn: 'Magn eða tími', svaedi: 'Svæði', skilmalar: 'Skilmálar' };
    return AED_FIELDS.filter(function (k) { return d[k]; }).map(function (k) { return L[k] + ': ' + d[k]; }).join('\n');
  }
  /* Hætt við: drögin hverfa og ekkert verður til. */
  function aedCancel(drafts) { return { drafts: [], created: { adild: 0, birting: 0, uthlutun: 0 }, removed: (drafts || []).length }; }

  return { ledgerNew: ledgerNew, ledgerApply: ledgerApply, ledgerView: ledgerView, ledgerCoverage: ledgerCoverage, ledgerAudit: ledgerAudit, ledgerTotal: ledgerTotal, placeView: placeView, placeTotal: placeTotal, bookingsOf: bookingsOf,
    deviceNew: deviceNew, deviceDo: deviceDo, devicePending: devicePending, deviceSync: deviceSync,
    AED: AED, AED_FIELDS: AED_FIELDS, aedDraft: aedDraft, aedPreview: aedPreview, aedCancel: aedCancel };
});
