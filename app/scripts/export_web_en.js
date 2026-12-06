/* Enska útgáfan af listauppskrift vefsins: sömu listar, sömu auðkenni og sama röð og í íslensku útgáfunni,
   með yfirförnum enskum texta úr i18n_en.js. Íslenska útgáfan er alltaf grunnurinn; þetta skrifar aðeins parið.
   Keyrt: node scripts/export_web_en.js <íslensk listar.csv> <úttaksmappa> [lists.en.json úr pakkanum til samanburðar]
   Skrifar listar.en.csv og samanburdur.json. Ekkert sótt af neti, engin persónugögn. */
'use strict';
const fs = require('fs'), path = require('path');
const ROOT = path.resolve(__dirname, '..');
const [, , CSV, OUT, PKG] = process.argv;
if (!CSV || !OUT) { console.error('Notkun: node scripts/export_web_en.js <listar.csv> <úttaksmappa> [lists.en.json]'); process.exit(2); }

/* i18n án vafra: sama þýðing og appið notar */
global.window = global;
global.document = { documentElement: { getAttribute() { return null; }, setAttribute() {} }, addEventListener() {}, querySelectorAll() { return []; }, getElementById() { return null; }, createElement() { return { style: {} }; }, body: null };
global.localStorage = { getItem() { return 'en'; }, setItem() {} };
Object.defineProperty(global, 'navigator', { value: { languages: ['en-GB'] }, configurable: true });
global.location = { search: '', hash: '' };
global.MutationObserver = function () { this.observe = function () {}; this.disconnect = function () {}; };
require(path.join(ROOT, 'src/i18n_en.js')); require(path.join(ROOT, 'src/i18n.js')); require(path.join(ROOT, 'src/i18n_mynstur.js'));
const I = window.VB_I18N; I.set('en');

function parseCsv(txt) {
  const rows = []; let row = [], cell = '', q = false;
  txt = txt.replace(/^﻿/, '');
  for (let i = 0; i < txt.length; i++) {
    const c = txt[i];
    if (q) { if (c === '"') { if (txt[i + 1] === '"') { cell += '"'; i++; } else q = false; } else cell += c; }
    else if (c === '"') q = true;
    else if (c === ',') { row.push(cell); cell = ''; }
    else if (c === '\n') { row.push(cell); rows.push(row); row = []; cell = ''; }
    else if (c !== '\r') cell += c;
  }
  if (cell || row.length) { row.push(cell); rows.push(row); }
  return rows;
}
function csvCell(v) { v = v == null ? '' : String(v); return /[",\n;]/.test(v) ? '"' + v.replace(/"/g, '""') + '"' : v; }

const TEXT = ['texti', 'tegund', 'flokkur', 'vidmid', 'vidmid_uppruni', 'fyrirvarar', 'skyring', 'profun', 'abending', 'uppruni', 'skilyrdi'];
const rows = parseCsv(fs.readFileSync(CSV, 'utf8'));
const head = rows.shift();
const out = [head.join(',')], held = [], pending = [];
const lists = {};
rows.forEach(r => {
  if (r.length < head.length) return;
  const o = {}; head.forEach((h, i) => { o[h] = r[i]; });
  (lists[o.listi] = lists[o.listi] || []).push(o.id);
  TEXT.forEach(h => {
    if (!o[h]) return;
    const parts = h === 'fyrirvarar' ? o[h].split(' | ') : [o[h]];
    const en = parts.map(p => {
      const x = I.tr(p);
      if (typeof x === 'string') return x;
      (x === false ? held : pending).push({ id: o.id, reitur: h, is: p });
      return p;                                   /* stendur á íslensku og er talið upp í samanburdur.json */
    });
    o[h] = en.join(' | ');
  });
  out.push(head.map(h => csvCell(o[h])).join(','));
});
fs.mkdirSync(OUT, { recursive: true });
fs.writeFileSync(path.join(OUT, 'listar.en.csv'), '﻿' + out.join('\n') + '\n');

const cmp = { listar: {}, bida: pending, haldid: held };
if (PKG && fs.existsSync(PKG)) {
  const pk = JSON.parse(fs.readFileSync(PKG, 'utf8'));
  const enRows = parseCsv(fs.readFileSync(path.join(OUT, 'listar.en.csv'), 'utf8')); const eh = enRows.shift();
  const ours = {}; enRows.forEach(r => { const o = {}; eh.forEach((h, i) => { o[h] = r[i]; }); ours[o.id] = o; });
  pk.lists.forEach(L => {
    const ids = []; (L.groups || []).forEach(g => (g.items || []).forEach(it => ids.push(it.id)));
    const mine = lists[L.slug] || [];
    const pit = id => L.groups.flatMap(g => g.items).find(i => i.id === id) || {};
    const diff = ids.filter(id => ours[id] && ours[id].texti !== pit(id).label);
    // fyrirvarar (cautions) og, á yfirferðarblaðinu, skýring verklags (note): þar sem appið segir það sama í styttra máli
    const caut = ids.filter(id => ours[id] && (ours[id].fyrirvarar || '') !== (pit(id).cautions || []).join(' | '));
    const note = L.slug === 'yfirferd' ? ids.filter(id => ours[id] && (ours[id].skyring || '') !== (pit(id).note || '')) : [];
    cmp.listar[L.slug] = { sama_rod: JSON.stringify(ids) === JSON.stringify(mine), fjoldi_pakki: ids.length, fjoldi_okkar: mine.length,
      vantar_hja_okkur: ids.filter(id => mine.indexOf(id) < 0), nytt_hja_okkur: mine.filter(id => ids.indexOf(id) < 0), annar_texti: diff,
      annar_fyrirvari: caut, onnur_skyring: note };
  });
}
fs.writeFileSync(path.join(OUT, 'samanburdur.json'), JSON.stringify(cmp, null, 1) + '\n');
console.log('listar.en.csv:', out.length - 1, 'línur;', 'bíða:', pending.length, 'haldið:', held.length,
  PKG ? 'samanburður: ' + Object.entries(cmp.listar).map(([k, v]) => k + (v.sama_rod ? ' sama röð' : ' ÓLÍK röð') + (v.annar_texti.length ? ', ' + v.annar_texti.length + ' annar texti' : '')).join('; ') : '');
