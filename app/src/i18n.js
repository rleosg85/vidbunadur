/* Viðbúnaðarkerfið – tungumál birtingar (íslenska eða enska).
 *
 * Appið er skrifað á íslensku og reiknar á íslensku. Enskan er lag ofan á birtinguna: eftir hverja teikningu er texti
 * borinn saman við þýðingaminnið (window.VB_EN, smíðað af scripts/build_i18n.py) og skipt út. Gögn, auðkenni, magn,
 * útreikningar og texti sem notandinn skrifaði breytast aldrei við tungumálaskipti.
 *
 * Reglur:
 *  - Val notandans er geymt á tækinu (vidbunadur:mal). Vísbending í slóð (?lang=en eða #lang=en) frá enska vefnum gildir
 *    og er geymd. Annars ræður tungumál vafrans: íslenska ef hún er meðal tungumála hans, enska ef fyrsta tungumálið er enska.
 *  - Texti með translate="no" (það sem notandinn skrifaði) er aldrei þýddur.
 *  - Vélþýðing á öryggisleiðbeiningum sem bíður yfirferðar er ekki sýnd: íslenski textinn stendur með merkinu
 *    „Icelandic only, English pending review“. Fyrirvari hverfur aldrei.
 *  - Texti sem engin þýðing er til fyrir stendur á íslensku, merktur lang="is", og skjárinn segir að hluti hans bíði.
 */
(function () {
  'use strict';
  var EN = window.VB_EN || { d: {}, k: {}, units: {}, held: {} };
  var KEY = 'vidbunadur:mal', lang = 'is', obs = null, seen = {}, hooks = [];
  var done = window.WeakSet ? new WeakSet() : null;   // textahnútar sem búið er að þýða: aldrei þýddir tvisvar
  var userFn = null;                                   // segir hvort texti er skráning notandans (nöfn, athugasemdir, staðir)
  function isUser(s) { if (!userFn) return false; if (userFn(s)) return true; var m = /^(.*) \([A-ZÁÉÍÓÚÝÞÆÖÐ0-9]{1,3}\)$/.exec(s); return !!(m && userFn(m[1])); }
  var ATTRS = ['aria-label', 'title', 'placeholder', 'alt'];
  var SKIP = 'script,style,textarea,noscript,[translate="no"],[lang="is"],.i18n-tag';

  function norm(s) { return String(s == null ? '' : s).replace(/\s+/g, ' ').trim(); }
  function stored() { try { var v = localStorage.getItem(KEY); return v === 'en' || v === 'is' ? v : null; } catch (e) { return null; } }
  function store(v) { try { localStorage.setItem(KEY, v); } catch (e) { /* geymsla lokuð: valið gildir á meðan síðan er opin */ } }
  function hinted() {
    var m = /(?:^|[?#&])(?:lang|mal)=(en|is)(?![\w-])/i.exec(String(location.search || '') + '&' + String(location.hash || '').replace(/^#/, '&'));
    return m ? m[1].toLowerCase() : null;
  }
  function browser() {
    var ls = []; try { ls = (navigator.languages && navigator.languages.length ? navigator.languages : [navigator.language || '']).map(function (x) { return String(x).toLowerCase(); }); } catch (e) { }
    if (ls.some(function (x) { return /^(is|isl)\b/.test(x); })) return 'is';
    return ls.length && /^en\b/.test(ls[0]) ? 'en' : 'is';
  }
  /* Neyðarútgáfa ber tungumálið sem hún var sótt á (data-mal), svo hún opnast eins á nýju tæki */
  function docHint() { var v = document.documentElement.getAttribute('data-mal'); return v === 'en' || v === 'is' ? v : null; }
  function initial() { var h = hinted(); if (h) { store(h); return h; } return stored() || docHint() || browser(); }

  /* ---------- Orðabók og mynstur ---------- */
  function entry(s) { return Object.prototype.hasOwnProperty.call(EN.d, s) ? EN.d[s] : null; }
  function exact(s) {
    var e = entry(s); if (e) return e[1] < 2 ? e[0] : false;
    // Punktur aftast: fyrirvarar eru stundum prentaðir með punkti sem minnið hefur ekki, og öfugt
    var m = /^(.*?)([.:])$/.exec(s);
    if (m) { e = entry(m[1]); if (e) return e[1] < 2 ? (/[.!?:]$/.test(e[0]) ? e[0] : e[0] + m[2]) : false; }
    e = entry(s + '.'); if (e) return e[1] < 2 ? e[0].replace(/\.$/, '') : false;
    return null;
  }
  var PAT = [];
  /* Mynstur fyrir breytilegar setningar: [reglulegt segð á íslensku, fall sem skilar heilli enskri setningu eða null]. */
  function pattern(re, fn) { PAT.push([re, fn]); }
  function sentences(s) {
    var out = [], cur = '', i, ch;
    for (i = 0; i < s.length; i++) {
      ch = s[i]; cur += ch;
      if ((ch === '.' || ch === '!' || ch === '?') && s[i + 1] === ' ' && /[A-ZÁÉÍÓÚÝÞÆÖÐ„"(0-9]/.test(s[i + 2] || '') && !/(?:^|\s)(?:t\.d|m\.a|o\.s\.frv|u\.þ\.b|þ\.e|stk|nr|kl|des|jan|feb|mar|apr|jún|júl|ágú|sep|okt|nóv)\.$/i.test(cur)) {
        out.push(cur.trim()); cur = ''; i++;
      }
    }
    if (cur.trim()) out.push(cur.trim());
    return out;
  }
  /* tr: heill texti → enska, null ef engin þýðing, false ef þýðingin bíður öryggisyfirferðar */
  function tr(s) {
    s = norm(s); if (!s) return s;
    if (!/[A-Za-zÁÉÍÓÚÝÞÆÖÐáéíóúýþæöð]/.test(s)) return s;            // tölur og tákn eingöngu
    var x = exact(s); if (typeof x === 'string') return x;
    var held = x === false;          // til í minninu en bíður yfirferðar: yfirfarin sniðmát og setningar ganga samt fyrir
    for (var i = 0; i < PAT.length; i++) { var m = PAT[i][0].exec(s); if (m) { var o = PAT[i][1](m); if (typeof o === 'string') return o; if (o === false) held = true; } }
    if (EN.tpl) { var tk = tplKey(s); if (tk.k !== s && Object.prototype.hasOwnProperty.call(EN.tpl, tk.k)) return fillTpl(EN.tpl[tk.k], tk); }
    var parts = sentences(s);
    if (parts.length > 1) {
      var res = [], blocked = false, unknown = false;
      for (var j = 0; j < parts.length; j++) { var y = tr(parts[j]); if (y === false) blocked = true; else if (y == null) unknown = true; res.push(y); }
      if (!blocked && !unknown) return res.join(' ');
      if (blocked) return false;
    }
    return held ? false : null;
  }
  function t(s) { var x = tr(s); return x == null || x === false ? norm(s) : x; }   // notað af mynstrum fyrir hluta setninga
  /* Sniðmát: tölur verða #, dagsetningar @ og tilvitnanir „%“. Enska sniðmátið vísar í {0}, {0:one|other}, {d0} og {q0}. */
  var DATE_RE = /(\d{1,2})\. (?:janúar|febrúar|mars|apríl|maí|júní|júlí|ágúst|september|október|nóvember|desember|(?:jan|feb|mar|apr|jún|júl|ágú|sep|okt|nóv|des)\.?)( \d{4})?/g;
  function tplKey(s) {
    var x = { n: [], d: [], q: [] };
    x.k = s.replace(/„([^“]*)“/g, function (a, q) { x.q.push(q); return '„%“'; })
      .replace(DATE_RE, function (a) { x.d.push(a); return '@'; })
      .replace(/\d+(?:[.,]\d+)*/g, function (a) { x.n.push(a); return '#'; });
    return x;
  }
  function fillTpl(en, x) {
    return en.replace(/\{(\d+):([^|}]*)\|([^}]*)\}/g, function (a, i, one, other) { return pl(x.n[+i], one, other); })
      .replace(/\{d(\d+)\}/g, function (a, i) { return date(x.d[+i]); })
      .replace(/\{q(\d+)\}/g, function (a, i) { return t(x.q[+i]); })
      .replace(/\{(\d+)\}/g, function (a, i) { return num(x.n[+i]); });
  }

  /* ---------- Birting ---------- */
  function skip(el) { return !el || (el.closest ? !!el.closest(SKIP) : false); }
  function ctxKey(el) { return el && el.getAttribute ? el.getAttribute('data-i18n') : null; }
  function mark(node, core, blocked) {
    var p = node.parentNode, s = document.createElement('span');
    s.setAttribute('lang', 'is'); s.className = 'i18n-p' + (blocked ? ' i18n-b' : '');
    p.insertBefore(s, node); s.appendChild(node);
    if (blocked) { var tag = document.createElement('span'); tag.className = 'i18n-tag'; tag.textContent = 'Icelandic only, English pending review: '; p.insertBefore(tag, s); }
    seen[core] = (seen[core] || 0) + 1;
  }
  function doText(n) {
    if (done && done.has(n)) return;
    var v = n.nodeValue; if (!v || !/[A-Za-zÁÉÍÓÚÝÞÆÖÐáéíóúýþæöð]/.test(v)) return;
    var p = n.parentNode; if (!p || p.nodeType !== 1 || skip(p)) return;
    var core = norm(v), k = ctxKey(p), out = null;
    if (k && Object.prototype.hasOwnProperty.call(EN.k, k)) out = EN.k[k];
    if (out == null) out = tr(core);
    if (typeof out === 'string') { if (out !== core) n.nodeValue = (/^\s/.test(v) ? ' ' : '') + out + (/\s$/.test(v) ? ' ' : ''); if (done) done.add(n); return; }
    if (out === null && isUser(core)) { if (done) done.add(n); return; }   // skráning notandans stendur óbreytt
    mark(n, core, out === false);
  }
  function doAttrs(el) {
    if (skip(el)) return;
    for (var i = 0; i < ATTRS.length; i++) {
      var a = ATTRS[i], v = el.getAttribute(a); if (!v) continue;
      var out = tr(v); if (typeof out === 'string' && out !== norm(v)) el.setAttribute(a, out);
    }
  }
  function apply(root) {
    if (!root) return;
    if (root.nodeType === 3) { doText(root); return; }
    if (root.nodeType !== 1 && root.nodeType !== 9 && root.nodeType !== 11) return;
    if (root.nodeType === 1) { if (skip(root)) return; doAttrs(root); }
    var w = (root.ownerDocument || root).createTreeWalker(root, 5 /* element + text */, null), list = [], n;
    while ((n = w.nextNode())) list.push(n);
    for (var i = 0; i < list.length; i++) { n = list[i]; if (n.nodeType === 3) doText(n); else if (n.hasAttribute && ATTRS.some(function (a) { return n.hasAttribute(a); })) doAttrs(n); }
  }
  function note() {
    var main = document.getElementById('main'); if (!main) return;
    var have = lang === 'en' && !!main.querySelector('.i18n-p'), el = document.getElementById('i18n-note');
    if (have && !el) {
      el = document.createElement('p'); el.id = 'i18n-note'; el.className = 'i18n-note'; el.setAttribute('role', 'note');
      el.textContent = 'Some text on this screen is still in Icelandic while the English translation is reviewed.';
      main.insertBefore(el, main.firstChild);
    } else if (!have && el) el.parentNode.removeChild(el);
  }
  function run(roots) {
    if (obs) obs.disconnect();
    try { roots.forEach(apply); note(); } finally { if (obs) watch(); }
  }
  function watch() { obs.observe(document.body, { childList: true, subtree: true, characterData: true, attributes: true, attributeFilter: ATTRS }); }
  function start() {
    if (obs || !window.MutationObserver || !document.body) return;
    obs = new MutationObserver(function (list) {
      if (lang !== 'en') return;
      var roots = [];
      list.forEach(function (m) {
        if (m.type === 'childList') for (var i = 0; i < m.addedNodes.length; i++) roots.push(m.addedNodes[i]);
        else { if (m.type === 'characterData' && done) done.delete(m.target); roots.push(m.target); }
      });
      run(roots);
    });
    watch();
  }
  function setLang(v, keep) {
    lang = v === 'en' ? 'en' : 'is';
    if (!keep) store(lang);
    document.documentElement.setAttribute('lang', lang);
    if (lang === 'en') { start(); run([document.body]); document.title = t(document.title); }
    hooks.forEach(function (f) { try { f(lang); } catch (e) { } });
  }

  /* Skrá sem er sótt (bókin, opin blöð): þýdd áður en hún fer af tækinu */
  function translateHtml(html) {
    if (lang !== 'en' || !window.DOMParser) return html;
    var doc = new DOMParser().parseFromString(html, 'text/html');
    /* Skjalið er merkt á íslensku; merkingin er færð á ensku áður en þýtt er, annars teldist allt skráð á íslensku og stæði óþýtt. */
    doc.documentElement.setAttribute('lang', 'en');
    if (doc.body && doc.body.getAttribute('lang') === 'is') doc.body.setAttribute('lang', 'en');
    apply(doc.body); doc.title = t(doc.title);
    Array.prototype.forEach.call(doc.querySelectorAll('style'), function (st) {
      st.textContent = st.textContent.replace(/content:"([^"]*)"/g, function (all, s) { var x = tr(s); return typeof x === 'string' ? 'content:"' + x.replace(/"/g, '') + '"' : all; });
    });
    return '<!DOCTYPE html>\n' + doc.documentElement.outerHTML;
  }

  /* ---------- Tölur, dagsetningar og einingar á ensku ---------- */
  var MON = { 'jan': 'Jan', 'feb': 'Feb', 'mar': 'Mar', 'apr': 'Apr', 'maí': 'May', 'jún': 'Jun', 'júl': 'Jul', 'ágú': 'Aug', 'sep': 'Sep', 'okt': 'Oct', 'nóv': 'Nov', 'des': 'Dec' };
  var MONL = { 'janúar': 'January', 'febrúar': 'February', 'mars': 'March', 'apríl': 'April', 'maí': 'May', 'júní': 'June', 'júlí': 'July', 'ágúst': 'August', 'september': 'September', 'október': 'October', 'nóvember': 'November', 'desember': 'December' };
  /* Íslenskt talnasnið yfir á enskt í einni umferð: punktur á undan þremur síðustu tölustöfum er þúsundaskil (2.100 → 2,100), komma er tugabrot (0,7 → 0.7). */
  function num(s) {
    return String(s).replace(/\d+(?:[.,]\d+)*/g, function (x) {
      return x.replace(/[.,]/g, function (c, i) { return c === ',' ? '.' : (/^\d{3}(?!\d)/.test(x.slice(i + 1)) ? ',' : '.'); });
    });
  }
  function date(s) {
    return String(s).replace(/(\d{1,2})\. (janúar|febrúar|mars|apríl|maí|júní|júlí|ágúst|september|október|nóvember|desember)( \d{4})?/g, function (a, d, m, y) { return d + ' ' + MONL[m] + (y || ''); })
      .replace(/(\d{1,2})\. (jan|feb|mar|apr|maí|jún|júl|ágú|sep|okt|nóv|des)\.?( \d{4})?/g, function (a, d, m, y) { return d + ' ' + MON[m] + (y || ''); })
      .replace(/\b(mán|þri|mið|fim|fös|lau|sun)\. /g, function (a, w) { return { 'mán': 'Mon', 'þri': 'Tue', 'mið': 'Wed', 'fim': 'Thu', 'fös': 'Fri', 'lau': 'Sat', 'sun': 'Sun' }[w] + ' '; })
      .replace(/\bkl\. (\d{1,2})(?::(\d{2}))?/g, function (a, h, mi) { return 'at ' + (h.length < 2 ? '0' + h : h) + ':' + (mi || '00'); });
  }
  function unit(u, n) {
    var x = EN.units[u] || EN.units[u + '.'];
    if (!x) return t(u);
    return Math.abs(parseFloat(String(n).replace(',', '.'))) === 1 ? x[0] : x[1];
  }
  function pl(n, one, other) { return Math.abs(parseFloat(String(n).replace(',', '.'))) === 1 ? one : other; }

  window.VB_I18N = {
    init: function () { setLang(initial(), true); return lang; },
    set: function (v) { setLang(v, false); },
    lang: function () { return lang; },
    on: function (f) { hooks.push(f); },
    tr: tr, t: t, num: num, date: date, unit: unit, pl: pl, pattern: pattern, norm: norm,
    translateHtml: translateHtml,
    apply: function (root) { if (lang === 'en') run([root || document.body]); },
    pending: function () { return Object.keys(seen).sort(); },
    resetPending: function () { seen = {}; },
    held: function (id) { return Object.prototype.hasOwnProperty.call(EN.held, id) ? EN.held[id] : null; },
    userText: function (fn) { userFn = fn; },
    isUser: function (s) { return isUser(norm(s)); },
    meta: EN.meta || {}
  };
})();
