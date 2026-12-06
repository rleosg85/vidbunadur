/* Listauppskriftir til opna vefsins (Viðbúnaður.is), smíðaðar úr sama grunnlista og appið notar.
   Keyrt: node scripts/export_web.js <úttaksmappa> [birtingarauðkenni appsins]
   Les src/seed.js, src/core.js og src/visuals.js eftir smíði, og tákn og myndir úr assets/visuals.
   Skrifar aðeins almenn gögn: engin persónugögn, ekkert sótt af neti. */
'use strict';
const fs = require('fs'), path = require('path'), crypto = require('crypto');
const ROOT = path.resolve(__dirname, '..');
const OUT = path.resolve(process.argv[2] || 'out_web');
const BIRT = process.argv[3] || 'óstaðfest';

global.window = {};
global.document = { createElement: () => ({}), head: { appendChild() {} } };
require(path.join(ROOT, 'src/seed.js'));
require(path.join(ROOT, 'src/visuals.js'));
const VB = require(path.join(ROOT, 'src/core.js'));
const SEED = window.VB_SEED, V = window.VBVisual, QK = SEED.quick, EFNI = SEED.efni;
const byId = {}; SEED.items.forEach(i => { byId[i.id] = i; });
const B = id => byId[id] || null;
const keep = (it, c) => VB.quickList([it.id], B, c).length > 0;   /* sama sía og appið: línur barna falla út þegar engin börn eru */
const symbols = JSON.parse(fs.readFileSync(path.join(ROOT, 'assets/visuals/symbols.json'), 'utf8'));
const uppruni = JSON.parse(fs.readFileSync(path.join(ROOT, 'assets/visuals/takn_uppruni.json'), 'utf8'));
const pics09 = JSON.parse(fs.readFileSync(path.join(ROOT, 'assets/visuals/pics09.json'), 'utf8'));
const APP = fs.readFileSync(path.join(ROOT, 'src/app.js'), 'utf8');
const DAGS = new Date().toISOString().slice(0, 10);

function assert(c, m) { if (!c) { console.error('VILLA: ' + m); process.exit(1); } }
assert(EFNI && EFNI.v, 'efnisútgáfu vantar í grunnlistann');

/* Uppruni heimilda. Flokkunin er mat Claude til yfirferðar: hvaðan heimildin kemur, ekki hve áreiðanleg hún er. */
const FLOKKAR = {
  AV: 'Almannavarnir', RK: 'Rauði krossinn', Mat: 'Mat verkefnisins',
  RYM: 'Opinber stofnun á Íslandi', OVED: 'Opinber stofnun á Íslandi', GOS: 'Opinber stofnun á Íslandi', MAST: 'Opinber stofnun á Íslandi',
  ELD: 'Lög og reglur á Íslandi', PV: 'Lög og reglur á Íslandi', NEYD: 'Lög og reglur á Íslandi', VEITA: 'Opinber stofnun á Íslandi',
  NEYSL: 'Lög og reglur á Íslandi', ASKA: 'Opinber stofnun á Íslandi', VOPN: 'Lög og reglur á Íslandi', VEIDI: 'Lög og reglur á Íslandi',
  LAX: 'Lög og reglur á Íslandi', SJOR: 'Lög og reglur á Íslandi', HGL: 'Lög og reglur á Íslandi', MATVAT: 'Opinber stofnun á Íslandi',
  MATFL: 'Opinber stofnun á Íslandi', SKEL: 'Opinber stofnun á Íslandi', SEL: 'Lög og reglur á Íslandi', SJLOG: 'Lög og reglur á Íslandi',
  VVAR: 'Lög og reglur á Íslandi', SVEFN: 'Opinber stofnun á Íslandi', URGLOG: 'Lög og reglur á Íslandi',
  VAT: 'Erlend stofnun eða alþjóðlegur staðall', CO: 'Erlend stofnun eða alþjóðlegur staðall', HREINS: 'Erlend stofnun eða alþjóðlegur staðall',
  EPA: 'Erlend stofnun eða alþjóðlegur staðall', SPHERE: 'Erlend stofnun eða alþjóðlegur staðall', FLUOR: 'Erlend stofnun eða alþjóðlegur staðall',
  USDA: 'Erlend stofnun eða alþjóðlegur staðall', NCH: 'Erlend stofnun eða alþjóðlegur staðall', HFERD: 'Erlend stofnun eða alþjóðlegur staðall',
  UNORK: 'Erlend stofnun eða alþjóðlegur staðall', GRCO: 'Erlend stofnun eða alþjóðlegur staðall',
  LDS: 'Reynsla og samfélagsheimild', SELCO: 'Reynsla og samfélagsheimild', KART: 'Reynsla og samfélagsheimild', BT: 'Tæknilýsing'
};
const HEIMILDIR = {};
SEED.sources.forEach(s => s.codes.forEach(c => { HEIMILDIR[c] = s; }));
function flokkur(code) {
  if (FLOKKAR[code]) return FLOKKAR[code];
  const s = HEIMILDIR[code]; if (s && FLOKKAR[s.codes[0]]) return FLOKKAR[s.codes[0]];
  assert(false, 'heimild án flokks: ' + code);
}
function heimild(code) {
  if (code === 'Mat') return { kodi: 'Mat', flokkur: 'Mat verkefnisins', lysing: 'Mat verkefnisins: forsenda eða tillaga, ekki opinbert viðmið.', tenglar: [] };
  const s = HEIMILDIR[code]; assert(s, 'óþekkt heimild ' + code);
  return { kodi: code, kodar: s.codes, flokkur: flokkur(code), lysing: s.t, tenglar: (s.links || []).map(l => ({ heiti: l.t, slod: l.u })) };
}

/* Tákn og myndir: sama val og appið gerir (VBVisual.item). */
const taknNotud = {}, myndirNotadar = {};
function takn(it) {
  const v = V.item(it), m = /#vb-([a-z0-9-]+)"/.exec(V.icon(v[0])), lina = m ? m[1] : 'obj-box';
  assert(symbols[lina], 'tákn finnst ekki: ' + lina);
  taknNotud[lina] = 1;
  const out = { lina: lina, lina_skra: 'takn/' + lina + '.svg', lina_uppruni: (uppruni[lina] || ['óþekkt'])[0] };
  if (v[1] && V.picture(v[1])) {
    myndirNotadar[v[1]] = 1;
    out.mynd = v[1]; out.mynd_skra = 'myndir/' + v[1] + '.webp';
    out.mynd_uppruni = pics09[v[1]] ? 'OpenAI-myndgerð fyrir verkefnið, bættist við í 0.9' : 'OpenAI-myndgerð fyrir verkefnið, úr útgáfu ChatGPT 0.6.1';
  }
  return out;
}

const DAEMI = [['1+0', 1, 0], ['2+0', 2, 0], ['2+2', 2, 2], ['4+3', 4, 3]];
const A_ORD = { p: 'mann', pd: 'mann á dag', a: 'fullorðinn', ad: 'fullorðinn á dag', b: 'barn', bd: 'barn á dag', h: 'heimili', hd: 'heimili á dag', e: 'mann', ed: 'mann á dag' };

function atridi(it, rod, kafli, dagar, abending) {
  const q = it.q || null, fv = it.fv || [], uppr = [];
  (it.s || []).forEach(c => { const f = c === 'Mat' ? 'Mat verkefnisins' : flokkur(c); if (uppr.indexOf(f) < 0) uppr.push(f); });
  let vidmid = null;
  if (q) {
    assert(it.vh, 'viðmið án heimildar: ' + it.id);
    vidmid = { texti: VB.targetText(it), magn: q[0], eining: q[2], a: A_ORD[q[1]] || q[1], kodi: q[1], hamark_daga: q[4] || null,
      hamark_uppruni: q[4] ? 'Mat verkefnisins' : null, heimild: it.vh, uppruni: it.vh === 'Mat' ? 'Mat verkefnisins' : flokkur(it.vh), skrad: SEED.date };
  }
  const magn = {};
  DAEMI.forEach(d => {
    const c = { ad: d[1], ch: d[2], days: dagar };
    if (!keep(it, c)) { magn[d[0]] = null; return; }
    const T = VB.target(it, c, null);
    magn[d[0]] = T != null ? VB.quickQty(T, VB.unitOf(it, null)) : '';
  });
  return {
    rod: rod, kafli: kafli, id: it.id, texti: it.n, tegund: it.k, flokkur: { id: it.c, heiti: SEED.cats[it.c - 1].n }, threp: it.t,
    skyring: it.m || '', profun: it.v || '', abending: abending || '', fyrirvarar: fv.slice(), vidmid: vidmid,
    heimildir: (it.s || []).slice(), uppruni: uppr,
    skilyrdi: keep(it, { ad: 1, ch: 0 }) ? null : 'Aðeins ef börn eru í hópnum',
    leidretting: it.lr ? { efnisutgafa: it.lr.v, dags: it.lr.d, texti: it.lr.t } : null,
    takn: takn(it), magn_daemi: magn
  };
}

/* Listarnir fjórir. Fyrirsagnir og inngangar eru þeir sömu og í appinu: prófað hér að neðan. */
const LISTAR = [];
(function () {
  const L = VB.quickLines(QK, B, 1, { days: 3 }), hint = {};
  (QK.first || []).forEach(x => { hint[x.id] = x.h; });
  let rod = 0; const kaflar = [];
  [['fyrst', 'Tíu atriði fyrst', 'Það sem skiptir mestu. Byrjaðu hér ef tíminn er naumur.', L.first],
   ['birgdir', 'Birgðir í 3 daga', '', L.stock],
   ['bunadur', 'Búnaður og ráðstafanir', '', L.gear]].forEach(k => {
    kaflar.push({ id: k[0], heiti: k[1], inngangur: k[2], atridi: k[3].map(it => atridi(it, ++rod, k[0], 3, hint[it.id])) });
  });
  LISTAR.push({ id: '3-dagar', heiti: 'Fyrstu þrír dagarnir', slod_tillaga: '/gatlistar/3-dagar', threp: 1, dagar: 3,
    lysing: 'Rafmagn, vatn og verslun geta fallið út í nokkra daga. Þetta er grunnurinn sem allt annað byggir á.', kaflar: kaflar });
})();
[['taskan', 'Burðartaskan', '/gatlistar/taskan', 'Ein taska á hvern fullorðinn, tilbúin við útganginn.', QK.bag],
 ['billinn', 'Bíllinn', '/gatlistar/billinn', '', QK.car]].forEach(x => {
  let rod = 0;
  const list = VB.quickList(x[4], B, { days: 3 });
  LISTAR.push({ id: x[0], heiti: x[1], slod_tillaga: x[2], threp: 1, dagar: 3, lysing: x[3],
    kaflar: [{ id: x[0], heiti: x[1], inngangur: x[3], atridi: list.map(it => atridi(it, ++rod, x[0], 3, '')) }] });
});
(function () {
  let rod = 0;
  LISTAR.push({ id: 'yfirferd', heiti: 'Yfirferð tvisvar á ári', slod_tillaga: '/gatlistar/yfirferd', threp: null, dagar: null,
    lysing: 'Vor og haust. Ein yfirferð heldur öllu við.',
    kaflar: [{ id: 'yfirferd', heiti: 'Yfirferð tvisvar á ári', inngangur: 'Skrifið dagsetninguna efst í dálkinn og hakið við hverja línu.',
      atridi: QK.review.map(r => ({ rod: ++rod, kafli: 'yfirferd', id: r.id, texti: r.n, tegund: 'Verklag', flokkur: { id: r.c, heiti: SEED.cats[r.c - 1].n },
        skyring: r.d, fyrirvarar: (r.fv || []).slice(), vidmid: null, heimildir: ['Mat'], uppruni: ['Mat verkefnisins'], skilyrdi: null, leidretting: null,
        takn: (function () { const k = V.cat(r.c); const m = /#vb-([a-z0-9-]+)"/.exec(V.icon(k[0])); const lina = m[1]; taknNotud[lina] = 1;
          const o = { lina: lina, lina_skra: 'takn/' + lina + '.svg', lina_uppruni: (uppruni[lina] || ['óþekkt'])[0] };
          if (k[1] && V.picture(k[1])) { myndirNotadar[k[1]] = 1; o.mynd = k[1]; o.mynd_skra = 'myndir/' + k[1] + '.webp';
            o.mynd_uppruni = pics09[k[1]] ? 'OpenAI-myndgerð fyrir verkefnið, bættist við í 0.9' : 'OpenAI-myndgerð fyrir verkefnið, úr útgáfu ChatGPT 0.6.1'; }
          return o; })() })) }] });
})();

/* Fyrirsagnir og inngangar sem eiga að vera þær sömu og í appinu. */
['Tíu atriði fyrst', 'Það sem skiptir mestu. Byrjaðu hér ef tíminn er naumur.', 'Búnaður og ráðstafanir', 'Fyrstu þrír dagarnir', 'Burðartaskan',
 'Ein taska á hvern fullorðinn, tilbúin við útganginn.', 'Bíllinn', 'Yfirferð tvisvar á ári'].forEach(t => assert(APP.indexOf(t) >= 0, 'textinn er ekki í appinu: ' + t));
assert(APP.indexOf("Birgðir í ' + dayWord(c.days)") >= 0, 'fyrirsögn birgða í appinu hefur breyst');

/* Fyrirvarar standa orðrétt í texta atriðanna. */
LISTAR.forEach(l => l.kaflar.forEach(k => k.atridi.forEach(a => a.fyrirvarar.forEach(s => {
  assert((a.skyring + ' ' + (a.profun || '')).indexOf(s) >= 0, 'fyrirvari ekki í texta: ' + a.id);
}))));
const aLista = {}; LISTAR.forEach(l => l.kaflar.forEach(k => k.atridi.forEach(a => { aLista[a.id] = a; })));
(EFNI.breytt || []).forEach(b => {
  assert(aLista[b.id], 'breytt atriði er ekki á listunum: ' + b.id);
  assert(!b.ast === !aLista[b.id].leidretting, 'leiðrétting á öryggistexta á að vera merkt á línunni: ' + b.id);
});
const n3 = LISTAR[0].kaflar.reduce((n, k) => n + k.atridi.length, 0);
assert(n3 === 27, 'þriggja daga listinn á að vera 27 línur, er ' + n3);

/* Skrifa. */
function mkdir(p) { fs.mkdirSync(p, { recursive: true }); }
mkdir(OUT); mkdir(path.join(OUT, 'takn')); mkdir(path.join(OUT, 'myndir')); mkdir(path.join(OUT, 'samsvorun'));
const haus = {
  snid: 'vidbunadur-listauppskrift/1', efnisutgafa: EFNI.v, efnisutgafa_dags: EFNI.d, fyrri_efnisutgafa: EFNI.fyrri || null,
  breytingar: (EFNI.breytt || []).map(b => ({ id: b.id, reitir: b.reitir.slice(), oryggi: !!b.ast, skyring: b.skyring })),
  grunnlisti: { utgafa: SEED.version, dags: SEED.date, atridi: SEED.items.length },
  app: { utgafa: VB.VERSION, birting: BIRT, slod: 'https://claude.ai/artifact/B9RgRFMELLQrCActoP3HSY' },
  buid_til: DAGS, uppruni_skrar: 'scripts/export_web.js úr src/seed.js, src/core.js og src/visuals.js'
};
const skrar = {};
function skrifa(nafn, efni) {
  const p = path.join(OUT, nafn); fs.writeFileSync(p, efni);
  skrar[nafn] = crypto.createHash('sha256').update(efni).digest('hex');
}
LISTAR.forEach(l => {
  const kodar = {};
  l.kaflar.forEach(k => k.atridi.forEach(a => { a.heimildir.forEach(c => { kodar[c] = 1; }); if (a.vidmid) kodar[a.vidmid.heimild] = 1; }));
  const obj = Object.assign({}, haus, { listi: { id: l.id, heiti: l.heiti, slod_tillaga: l.slod_tillaga, threp: l.threp, dagar: l.dagar, lysing: l.lysing }, kaflar: l.kaflar,
    heimildir: Object.keys(kodar).sort().reduce((o, c) => { o[c] = heimild(c); return o; }, {}) });
  skrifa('uppskrift_' + l.id + '.json', JSON.stringify(obj, null, 2) + '\n');
});

/* Ein CSV-skrá með öllum línum, fyrir töflureikni. */
function csvCell(v) { v = v == null ? '' : String(v); return /[",\n;]/.test(v) ? '"' + v.replace(/"/g, '""') + '"' : v; }
const cols = ['listi', 'kafli', 'rod', 'id', 'texti', 'tegund', 'flokkur', 'threp', 'vidmid', 'vidmid_heimild', 'vidmid_uppruni', 'hamark_daga', 'fyrirvarar',
  'skyring', 'profun', 'abending', 'heimildir', 'uppruni', 'skilyrdi', 'takn', 'mynd'].concat(DAEMI.map(d => 'magn_' + d[0])).concat(['efnisutgafa', 'leidretting']);
const rows = [cols.join(',')];
LISTAR.forEach(l => l.kaflar.forEach(k => k.atridi.forEach(a => {
  const r = { listi: l.id, kafli: k.id, rod: a.rod, id: a.id, texti: a.texti, tegund: a.tegund, flokkur: a.flokkur.heiti, threp: a.threp == null ? '' : a.threp,
    vidmid: a.vidmid ? a.vidmid.texti : '', vidmid_heimild: a.vidmid ? a.vidmid.heimild : '', vidmid_uppruni: a.vidmid ? a.vidmid.uppruni : '',
    hamark_daga: a.vidmid && a.vidmid.hamark_daga ? a.vidmid.hamark_daga : '', fyrirvarar: a.fyrirvarar.join(' | '), skyring: a.skyring, profun: a.profun || '',
    abending: a.abending || '', heimildir: a.heimildir.join(' '), uppruni: a.uppruni.join(', '), skilyrdi: a.skilyrdi || '', takn: a.takn.lina, mynd: a.takn.mynd || '',
    efnisutgafa: EFNI.v, leidretting: a.leidretting ? a.leidretting.texti : '' };
  DAEMI.forEach(d => { r['magn_' + d[0]] = a.magn_daemi ? (a.magn_daemi[d[0]] == null ? 'á ekki við' : a.magn_daemi[d[0]]) : ''; });
  rows.push(cols.map(c => csvCell(r[c])).join(','));
})));
skrifa('listar.csv', '﻿' + rows.join('\n') + '\n');

/* Tákn sem SVG-skrár og myndir sem WebP, aðeins þau sem listarnir nota. */
Object.keys(taknNotud).sort().forEach(k => {
  const svg = '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" width="24" height="24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">' + symbols[k] + '</svg>\n';
  skrifa('takn/' + k + '.svg', svg);
});
Object.keys(myndirNotadar).sort().forEach(k => {
  const src = path.join(ROOT, 'assets/visuals/pics', k + '.webp'); assert(fs.existsSync(src), 'mynd finnst ekki: ' + k);
  skrifa('myndir/' + k + '.webp', fs.readFileSync(src));
});
skrifa('takn/LUCIDE_LICENSE.txt', fs.readFileSync(path.join(ROOT, 'assets/visuals/LUCIDE_LICENSE.txt')));
const tm = ['tegund,heiti,skra,uppruni'];
Object.keys(taknNotud).sort().forEach(k => tm.push(['lína', k, 'takn/' + k + '.svg', csvCell((uppruni[k] || ['óþekkt'])[0] + (uppruni[k] && uppruni[k][1] ? ': ' + uppruni[k][1] : ''))].join(',')));
Object.keys(myndirNotadar).sort().forEach(k => tm.push(['mynd', k, 'myndir/' + k + '.webp', pics09[k] ? 'OpenAI-myndgerð fyrir verkefnið, bættist við í 0.9' : 'OpenAI-myndgerð fyrir verkefnið, úr útgáfu ChatGPT 0.6.1'].join(',')));
skrifa('takn_og_myndir.csv', '﻿' + tm.join('\n') + '\n');

/* Samsvörun: vænt magn fyrir tilbúin heimili, og prófdæmið um V04-1-01. */
const daemi = { efnisutgafa: EFNI.v, skyring: 'Vænt magn á hverri línu fyrir tilbúin heimili, reiknað með sömu reglum og appið. null merkir að línan á ekki við (engin börn). Tómur strengur merkir að atriðið hefur ekkert tölulegt viðmið.',
  heimili: DAEMI.map(d => ({ id: d[0], fullordnir: d[1], born: d[2] })), listar: {} };
LISTAR.forEach(l => { if (l.id === 'yfirferd') return; daemi.listar[l.id] = {}; l.kaflar.forEach(k => k.atridi.forEach(a => { daemi.listar[l.id][a.id] = a.magn_daemi; })); });
skrifa('samsvorun/vaent_magn.json', JSON.stringify(daemi, null, 2) + '\n');
const v04 = LISTAR[0].kaflar[0].atridi.filter(a => a.id === 'V04-1-01')[0];
assert(v04 && v04.rod === 3, 'V04-1-01 á að vera þriðja lína');
skrifa('samsvorun/prof_V04-1-01.json', JSON.stringify({
  id: 'OP-02', atridi: 'V04-1-01', efnisutgafa: EFNI.v,
  nuverandi: { listi: '3-dagar', kafli: 'fyrst', rod: v04.rod, texti: v04.texti, fyrirvarar: v04.fyrirvarar, takn: v04.takn.lina, mynd: v04.takn.mynd },
  prof: [
    'Opna þriggja daga listann á vefnum (HTML), í prentskránni (PDF) og í appinu. Línan V04-1-01 er sú þriðja í öllum þremur, með sama texta og sömu efnisútgáfu.',
    'Í HTML ber línan eigindið data-id="V04-1-01" og síðan eigindið data-efni="' + EFNI.v + '". PDF ber efnisútgáfuna á hverri síðu.',
    'Prófútgáfa efnis breytir texta línunnar, t.d. í „Höfuðljós eða vasaljós, og rafhlöður sem passa“, og fær nýtt efnisnúmer. Auðkennið helst.',
    'Í appinu: heimili sem hafði hakað við V04-1-01 fyrir breytinguna hefur enn hakað eftir hana. Breytingin býr ekki til neina staðfestingu á rafhlöðum og breytir ekki merkingunni.',
    'Fyrirvarinn „Geyma lausar rafhlöður þar sem börn ná ekki til.“ stendur í öllum þremur birtingum.'
  ],
  appid_profad: 'Próf í test/browser_test.py (útgáfa 0.12): eldra hak á V04-1-01 helst þegar texti atriðisins breytist í nýrri smíð.'
}, null, 2) + '\n');
fs.copyFileSync(path.join(ROOT, 'scripts/profa_samsvorun.py'), path.join(OUT, 'samsvorun/profa_samsvorun.py'));
skrar['samsvorun/profa_samsvorun.py'] = crypto.createHash('sha256').update(fs.readFileSync(path.join(OUT, 'samsvorun/profa_samsvorun.py'))).digest('hex');

/* Sýnishorn af HTML sem stenst prófið: hrátt, án útlits. Sýnir hvaða eigindi prófið les. */
function esc(s) { return String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c])); }
const l3 = LISTAR[0];
let html = '<!DOCTYPE html>\n<html lang="is">\n<head>\n<meta charset="utf-8">\n<title>' + esc(l3.heiti) + ', sýnishorn</title>\n</head>\n<body data-efni="' + esc(EFNI.v) + '">\n<h1>' + esc(l3.heiti) + '</h1>\n<p>Efnisútgáfa ' + esc(EFNI.v) + '</p>\n';
l3.kaflar.forEach(k => {
  html += '<h2>' + esc(k.heiti) + '</h2>\n<ul>\n';
  k.atridi.forEach(a => {
    html += '<li data-id="' + esc(a.id) + '"><span>' + esc(a.texti) + '</span>' + (a.vidmid ? ' <span>' + esc(a.vidmid.texti) + '</span>' : '') +
      a.fyrirvarar.map(f => ' <small>' + esc(f) + '</small>').join('') + '</li>\n';
  });
  html += '</ul>\n';
});
html += '</body>\n</html>\n';
skrifa('samsvorun/synishorn_3dagar.html', html);

skrifa('skrar.json', JSON.stringify({ efnisutgafa: EFNI.v, buid_til: DAGS, sha256: skrar }, null, 2) + '\n');
console.log('listauppskriftir: ' + LISTAR.map(l => l.id + ' ' + l.kaflar.reduce((n, k) => n + k.atridi.length, 0)).join(', ') +
  ' | tákn ' + Object.keys(taknNotud).length + ' | myndir ' + Object.keys(myndirNotadar).length + ' | efni ' + EFNI.v);
