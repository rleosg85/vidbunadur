/* Heimilisáætlun úr reiknivélinni (viðbúnaður.is/reiknivel) og innkaup í appinu.

   Einn reiknikjarni fyrir vef og app. Reglurnar eru þær sömu og í vefur/reiknivel/index.html (reglur 2026-12-06.1):
   föllin hér að neðan eru flutt þaðan óbreytt að efni, svo sömu forsendur gefi sömu tölur á báðum stöðum.
   Kjarninn sækir ekkert á net og vistar ekkert. Appið leggur til birgðir á völdum stað og geymir áætlun,
   pantanir og móttökur í gögnum notandans.

   Í áætlunarskrá (snið vidbunadur-heimilisaaetlun, útgáfa 1) er hvorki heimili, staður né pöntunarnúmer.
   Stað velur notandinn í appinu. Sama efni gefur sama fingrafar, svo sama skrá verður aldrei að tveimur áætlunum,
   hvort sem tölur eru skráðar sem strengir eða tölur. */
(function (root, factory) {
  var VB = root.VB || (typeof require === 'function' ? require('./core.js') : null);
  var api = factory(VB);
  root.VBA = api;
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
})(typeof window !== 'undefined' ? window : globalThis, function (VB) {
  'use strict';
  var RULES = '2026-12-06.1', FORMAT = 'vidbunadur-heimilisaaetlun', MAX_BYTES = 1000000;

  /* ---------- Reglur reiknivélarinnar (óbreyttar frá vefnum) ----------
     Dagsetningar eru heilir UTC-dagar; bil telja upphafsdaginn með en ekki lokadaginn. */
  var dayMs = 86400000;
  function utcDate(y, m, d) { var t = new Date(0); t.setUTCFullYear(y, m, d); return t; }
  function addMonths(d, n) {
    var first = utcDate(d.getUTCFullYear(), d.getUTCMonth() + n, 1);
    var last = utcDate(first.getUTCFullYear(), first.getUTCMonth() + 1, 0);
    return utcDate(first.getUTCFullYear(), first.getUTCMonth(), Math.min(d.getUTCDate(), last.getUTCDate()));
  }
  function after(d, n, unit) {
    return unit === 'month' || unit === 'year' ? addMonths(d, n * (unit === 'year' ? 12 : 1)) : new Date(+d + n * (unit === 'week' ? 7 : 1) * dayMs);
  }
  function isoDate(d) { return d.toISOString().slice(0, 10); }
  function daysIn(a, b) { return Math.round((b - a) / dayMs); }
  /* Orkuviðmið eftir aldri (NNR 2023, viðauki 4, töflur 6 og 7). Yngri en eins árs teljast sér. */
  var AGE_BANDS = [
    { from: 0 }, { from: 1, f: 1099, m: 1099 }, { from: 4, f: 1506, m: 1506 }, { from: 7, f: 1864, m: 1864 },
    { from: 11, f: 2199, m: 2510 }, { from: 15, f: 2414, m: 3035 }, { from: 18, f: 2247, m: 2820 },
    { from: 25, f: 2151, m: 2701 }, { from: 51, f: 1984, m: 2462 }, { from: 71, f: 1960, m: 2414 }
  ];
  function reference(band, ref) { if (!band.from) return 0; return ref === 'f' ? band.f : ref === 'm' ? band.m : (band.f + band.m) / 2; }
  function ageMonths(p) { return Number(p.age) * (p.unit === 'y' ? 12 : 1); }
  function personUse(p, start, end) {
    var months = ageMonths(p), energy = 0, infantDays = 0, transitions = 0;
    for (var i = 0; i < AGE_BANDS.length; i++) {
      var band = AGE_BANDS[i], next = AGE_BANDS[i + 1];
      var left = band.from * 12 <= months ? start : addMonths(start, band.from * 12 - months);
      var right = !next ? end : next.from * 12 <= months ? start : addMonths(start, next.from * 12 - months);
      var days = Math.max(0, daysIn(left < start ? start : left, right > end ? end : right));
      if (!days) continue;
      transitions++;
      if (band.from === 0) infantDays += days;
      else energy += days * (p.kcal === '' ? reference(band, p.ref) : Number(p.kcal));
    }
    return { energy: energy, infantDays: infantDays, transitions: Math.max(0, transitions - 1) };
  }
  var SUPPLIES = [
    { id: 'tissue', name: 'Salernispappír', unit: 'rúllur', period: 7 },
    { id: 'nappies', name: 'Bleyjur', unit: 'stk.', period: 1 },
    { id: 'wipes', name: 'Blautþurrkur', unit: 'stk.', period: 1 },
    { id: 'soap', name: 'Sápa', unit: 'stk.', period: 30 }
  ];
  var DURABLE = [
    { id: 'lamp', name: 'Höfuðljós' }, { id: 'radio', name: 'Rafhlöðuknúið FM-útvarp' }, { id: 'firstaid', name: 'Skyndihjálpartaska' },
    { id: 'opener', name: 'Handvirkur dósaopnari' }, { id: 'power', name: 'Hleðslubanki með snúru' }
  ];
  /* Matvörur reiknivélarinnar. Orkan er úr vörulýsingu framleiðanda, fyrir alla pakkninguna. */
  var FOOD_CATALOG = [
    { id: 'oats', name: 'AXA hafragrjón, 750 g', energy: 2752.5, share: 30 },
    { id: 'crisp', name: 'Finn Crisp Original hrökkbrauð, 200 g', energy: 700, share: 20 },
    { id: 'beans', name: 'Heinz bakaðar baunir í tómatsósu, 415 g', energy: 323.7, share: 15 },
    { id: 'fish', name: 'ORA túnfiskur í chili, 185 g', energy: 497.65, share: 6 },
    { id: 'fruit', name: 'Ella’s Kitchen eplamauk, 70 g', energy: 35, share: 1 },
    { id: 'meal', name: 'John West túnfisk- og baunasalat, 220 g', energy: 334, share: 28 }
  ];
  function initialState(start) {
    var sup = {}, gear = {};
    SUPPLIES.forEach(function (r) { sup[r.id] = { rate: '', stock: 0, pack: 1, limit: '' }; });
    DURABLE.forEach(function (r) { gear[r.id] = { stock: 0, target: '' }; });
    return { start: start, duration: 3, unit: 'day', split: false, cycle: 30, waterRate: 3, waterPack: 5, waterStock: 0,
      foodPack: 2000, foodStock: 0, dietMargin: 0, pets: false, petWater: '', petFood: '', petWaterStock: 0, petFoodStock: 0, petPack: 1000,
      people: [{ age: 35, unit: 'y', ref: 'avg', kcal: '', milk: '' }], pantry: [], supplies: sup, gear: gear };
  }
  function numberOK(value, min, max, integer) {
    if (value === '' || value === null || value === undefined || typeof value === 'boolean') return false;
    var n = Number(value); return isFinite(n) && n >= min && n <= max && (!integer || Math.floor(n) === n);
  }
  function validState(s) {
    var start = new Date(s.start + 'T00:00:00Z');
    if (!/^\d{4}-\d{2}-\d{2}$/.test(s.start) || !isFinite(+start) || isoDate(start) !== s.start) return 'Veldu gilda upphafsdagsetningu.';
    if (!numberOK(s.duration, 1, 3660000, true) || ['day', 'week', 'month', 'year'].indexOf(s.unit) < 0) return 'Sláðu inn heilt tímabil sem er að minnsta kosti ein eining.';
    var end = after(start, Number(s.duration), s.unit);
    if (!isFinite(+end) || end.getUTCFullYear() > 9999) return 'Tímabilið nær út fyrir studd almanaksár.';
    if (s.split && !numberOK(s.cycle, 1, 3660000, true)) return 'Lengd innkaupalotu þarf að vera heiltala daga, a.m.k. einn dagur.';
    if (!s.people.length) return 'Bættu við a.m.k. einum heimilismanni.';
    if (s.pets && (!numberOK(s.petWater, 0, 10000) || !numberOK(s.petFood, 0, 1000000) || !numberOK(s.petWaterStock, 0, 1e9) || !numberOK(s.petFoodStock, 0, 1e10) || !numberOK(s.petPack, 1, 1e8))) return 'Skráðu daglega notkun, birgðir og fóðurpakkningu fyrir gæludýr.';
    for (var i = 0; i < s.people.length; i++) {
      var p = s.people[i];
      if (['y', 'mo'].indexOf(p.unit) < 0 || !numberOK(p.age, 0, p.unit === 'y' ? 120 : 1451, true)) return 'Athugaðu aldur hjá einstaklingi ' + (i + 1) + '.';
      if (['avg', 'f', 'm'].indexOf(p.ref) < 0 || (p.kcal !== '' && !numberOK(p.kcal, 1, 30000))) return 'Athugaðu matarorku hjá einstaklingi ' + (i + 1) + '.';
      if (ageMonths(p) < 12 && p.milk !== '' && !numberOK(p.milk, 0, 10000)) return 'Athugaðu skráða mjólkurnotkun hjá einstaklingi ' + (i + 1) + '.';
    }
    if (!numberOK(s.waterRate, 3, 1000) || !numberOK(s.waterPack, 0.01, 1e7) || !numberOK(s.foodPack, 1, 1e9) || !numberOK(s.dietMargin, 0, 100)) return 'Athugaðu vatn, orkuforða og pakkastærðir í reikniforsendum.';
    if (!numberOK(s.waterStock, 0, 1e12) || !numberOK(s.foodStock, 0, 1e12)) return 'Skráðu birgðir sem núll eða jákvæða tölu.';
    for (var j = 0; j < s.pantry.length; j++) { var f = s.pantry[j]; if (!numberOK(f.count, 0, 1e7) || !numberOK(f.energy, 1, 1e8) || !numberOK(f.share, 0, 100)) return 'Athugaðu fjölda, orku og innkaupahlutfall hverrar matarpakkningar.'; }
    if (s.pantry.reduce(function (sum, f) { return sum + Number(f.share); }, 0) > 100.000001) return 'Hlutföll matarkaupa mega samanlagt mest vera 100%.';
    for (var k = 0; k < SUPPLIES.length; k++) {
      var r = SUPPLIES[k], q = s.supplies[r.id];
      if ((q.rate !== '' && !numberOK(q.rate, 0, 1e6)) || !numberOK(q.stock, 0, 1e10) || !numberOK(q.pack, 1, 1e6, true) || (q.limit !== '' && !numberOK(q.limit, 0, 3660000, true))) return 'Athugaðu notkun, birgðir og pakkastærð fyrir ' + r.name.toLowerCase() + '.';
    }
    for (var g = 0; g < DURABLE.length; g++) { var d = DURABLE[g], gq = s.gear[d.id]; if (!numberOK(gq.stock, 0, 1e6, true) || (gq.target !== '' && !numberOK(gq.target, 0, 1e6, true))) return 'Athugaðu fjölda fyrir ' + d.name.toLowerCase() + '.'; }
    return '';
  }
  function windowUse(s, start, end) {
    var energy = 0, infantDays = 0, milk = 0, unknownMilkDays = 0, transitions = 0;
    s.people.forEach(function (p) {
      var u = personUse(p, start, end); energy += u.energy; infantDays += u.infantDays; transitions += u.transitions;
      if (p.milk === '') unknownMilkDays += u.infantDays; else milk += u.infantDays * Number(p.milk);
    });
    return { energy: Math.ceil(energy * (100 + Number(s.dietMargin)) / 100), infantDays: infantDays, milk: milk, unknownMilkDays: unknownMilkDays,
      transitions: transitions, water: daysIn(start, end) * s.people.length * Number(s.waterRate) };
  }
  function packCount(amount, pack) {
    var ratio = amount / pack;
    if (ratio <= 0) return 0;
    var nearest = Math.round(ratio), tolerance = Math.abs(ratio) * 2.220446049250313e-16 * 4;
    return Math.max(1, Math.abs(ratio - nearest) <= tolerance ? nearest : Math.ceil(ratio));
  }
  function stockRow(id, name, unit, total, lot, own, pack) {
    var shortage = Math.max(0, lot - own), remaining = Math.max(0, total - own);
    return { id: id, name: name, unit: unit, total: total, lot: lot, own: own, shortage: shortage, remaining: remaining, pack: pack, packages: packCount(shortage, pack) };
  }
  function calculate(s) {
    var error = validState(s);
    if (error) return { error: error };
    var start = new Date(s.start + 'T00:00:00Z'), end = after(start, Number(s.duration), s.unit), days = daysIn(start, end);
    var lotDays = s.split ? Math.min(days, Number(s.cycle)) : days, lotEnd = after(start, lotDays, 'day');
    var total = windowUse(s, start, end), lot = windowUse(s, start, lotEnd);
    var pantry = s.pantry.reduce(function (n, p) { return n + Number(p.count) * Number(p.energy); }, 0), foodOwned = Number(s.foodStock) + pantry;
    var rows = [
      stockRow('water', 'Vatnsbirgðir', 'L', total.water, lot.water, Number(s.waterStock), Number(s.waterPack)),
      stockRow('food', 'Matarorka, 1 árs og eldri', 'kcal', total.energy, lot.energy, foodOwned, Number(s.foodPack))
    ];
    var supplies = [];
    SUPPLIES.forEach(function (r) {
      var q = s.supplies[r.id]; if (q.rate === '') return;
      var limit = q.limit === '' ? days : Number(q.limit);
      supplies.push(stockRow(r.id, r.name, r.unit, Math.ceil(Math.min(days, limit) * Number(q.rate) / r.period), Math.ceil(Math.min(lotDays, limit) * Number(q.rate) / r.period), Number(q.stock), Number(q.pack)));
    });
    var gear = DURABLE.map(function (r) {
      var q = s.gear[r.id], base = r.id === 'lamp' ? Math.max(1, s.people.filter(function (p) { return ageMonths(p) >= 144; }).length) : 1;
      var target = q.target === '' ? base : Number(q.target);
      return stockRow(r.id, r.name, 'stk.', target, target, Number(q.stock), 1);
    });
    var foods = s.pantry.filter(function (p) { return Number(p.share) > 0; }).map(function (p) {
      return { name: String(p.name).trim() || 'Matarvara', share: Number(p.share), packages: packCount(rows[1].shortage * Number(p.share) / 100, Number(p.energy)) };
    });
    var petRows = s.pets ? [
      stockRow('petWater', 'Vatn fyrir gæludýr', 'L', days * s.petWater, lotDays * s.petWater, Number(s.petWaterStock), Number(s.waterPack)),
      stockRow('petFood', 'Venjulegt fóður', 'g', days * s.petFood, lotDays * s.petFood, Number(s.petFoodStock), Number(s.petPack))
    ] : [];
    return { start: start, end: end, days: days, lotDays: lotDays, total: total, lot: lot, rows: rows, supplies: supplies, gear: gear, pantry: pantry, foods: foods, petRows: petRows };
  }

  /* ---------- Lestur áætlunarskrár ----------
     Sama prófun og á vefnum. Villa skilar kóða og stuttri skýringu; appið breytir þá engu. */
  var TOP = ['start', 'duration', 'unit', 'split', 'cycle', 'waterRate', 'waterStock', 'waterPack', 'foodPack', 'foodStock', 'dietMargin', 'pets', 'petWater', 'petWaterStock', 'petFood', 'petFoodStock', 'petPack'];
  var CHECKED = { split: 1, pets: 1 };
  function fail(code, detail) { var e = new Error(detail || code); e.code = code; e.detail = detail || ''; return e; }
  function readPlan(doc) {
    if (!doc || typeof doc !== 'object' || Array.isArray(doc) || doc.format !== FORMAT) throw fail('format', 'Ekki áætlunarskrá úr reiknivélinni.');
    if (doc.version !== 1) throw fail('version', 'Óþekkt útgáfa áætlunar: ' + String(doc.version).slice(0, 20));
    if (!doc.plan || typeof doc.plan !== 'object') throw fail('format', 'Áætlun vantar í skrána.');
    var p = doc.plan;
    if (typeof p.start !== 'string') throw fail('value', 'Upphafsdagsetning vantar.');
    var s = initialState(p.start);
    function scalar(v) { if (['string', 'number'].indexOf(typeof v) < 0 || String(v).length > 100) throw fail('value', 'Ógilt gildi í skrá.'); return v; }
    TOP.forEach(function (key) {
      if (CHECKED[key]) { if (typeof p[key] !== 'boolean') throw fail('value', 'Ógild stilling.'); s[key] = p[key]; }
      else s[key] = scalar(p[key]);
    });
    if (!Array.isArray(p.people) || p.people.length > 500 || !Array.isArray(p.pantry) || p.pantry.length > 1000) throw fail('value', 'Ógildur fjöldi lína.');
    function pick(o, keys) { var out = {}; if (!o || typeof o !== 'object') throw fail('value', 'Ógild lína.'); keys.forEach(function (k) { out[k] = scalar(o[k]); }); return out; }
    s.people = p.people.map(function (o) { return pick(o, ['age', 'unit', 'ref', 'kcal', 'milk']); });
    var ids = {};
    s.pantry = p.pantry.map(function (o) {
      var item = pick(o, ['name', 'energy', 'count', 'share']);
      if (typeof item.name !== 'string' || !/^line-[0-9]{1,9}$/.test(o.id) || ids[o.id]) throw fail('value', 'Ógild matarlína.');
      ids[o.id] = 1; item.id = o.id;
      if (FOOD_CATALOG.some(function (f) { return f.id === o.catalog; })) item.catalog = o.catalog;
      return item;
    });
    if (!p.supplies || typeof p.supplies !== 'object' || !p.gear || typeof p.gear !== 'object') throw fail('value', 'Rekstrarvörur eða búnað vantar.');
    SUPPLIES.forEach(function (r) { s.supplies[r.id] = pick(p.supplies[r.id], ['rate', 'stock', 'pack', 'limit']); });
    DURABLE.forEach(function (r) { s.gear[r.id] = pick(p.gear[r.id], ['stock', 'target']); });
    var error = validState(s); if (error) throw fail('value', error);
    var sel = doc.selection;
    if (!sel || ['buy', 'fill'].indexOf(sel.water) < 0 || !Array.isArray(sel.omitted) || sel.omitted.some(function (v) { return typeof v !== 'string' || v.length > 50; })) throw fail('value', 'Ógilt pakkaval.');
    var out = { state: s, water: sel.water, open: sel.open === true, omitted: sel.omitted.slice(), reglur: typeof doc.reglur === 'string' ? doc.reglur.slice(0, 40) : '' };
    /* Tillaga að viðbót í næstu útgáfu: planId og revision. Lesið ef það er til, annars ræður fingrafarið. */
    if (typeof doc.planId === 'string' && /^[A-Za-z0-9._-]{1,64}$/.test(doc.planId)) out.planId = doc.planId;
    if (numberOK(doc.revision, 0, 1e9, true)) out.revision = Number(doc.revision);
    return out;
  }
  /* Les texta úr skrá. Of stór, skemmd eða ógild skrá kastar villu og ekkert breytist. */
  function readPlanText(text) {
    if (typeof text !== 'string') throw fail('json', 'Ekki texti.');
    if (text.length > MAX_BYTES) throw fail('size', 'Of stór skrá.');
    var doc; try { doc = JSON.parse(text); } catch (e) { throw fail('json', 'Ekki gilt JSON.'); }
    return readPlan(doc);
  }

  /* ---------- Fingrafar ----------
     Sama áætlun gefur sama fingrafar: lyklum raðað, tölur sem strengir og tölur jafngildar, afval óháð röð. */
  var NUMERIC = { duration: 1, cycle: 1, waterRate: 1, waterStock: 1, waterPack: 1, foodPack: 1, foodStock: 1, dietMargin: 1, petWater: 1, petWaterStock: 1, petFood: 1, petFoodStock: 1, petPack: 1,
    age: 1, kcal: 1, milk: 1, energy: 1, count: 1, share: 1, rate: 1, stock: 1, pack: 1, limit: 1, target: 1 };
  function canon(v, key) {
    if (Array.isArray(v)) return v.map(function (x) { return canon(x); });
    if (v && typeof v === 'object') { var o = {}; Object.keys(v).sort().forEach(function (k) { o[k] = canon(v[k], k); }); return o; }
    if (key && NUMERIC[key] && v !== '' && typeof v === 'string' && isFinite(Number(v))) return Number(v);
    return v;
  }
  function hash53(str, seed) {
    var h1 = 0xdeadbeef ^ (seed || 0), h2 = 0x41c6ce57 ^ (seed || 0);
    for (var i = 0; i < str.length; i++) { var ch = str.charCodeAt(i); h1 = Math.imul(h1 ^ ch, 2654435761); h2 = Math.imul(h2 ^ ch, 1597334677); }
    h1 = Math.imul(h1 ^ (h1 >>> 16), 2246822507) ^ Math.imul(h2 ^ (h2 >>> 13), 3266489909);
    h2 = Math.imul(h2 ^ (h2 >>> 16), 2246822507) ^ Math.imul(h1 ^ (h1 >>> 13), 3266489909);
    return (4294967296 * (2097151 & h2) + (h1 >>> 0)).toString(16);
  }
  function fingerprint(read) {
    var body = JSON.stringify(canon({ reglur: read.reglur || '', plan: read.state, selection: { water: read.water, open: !!read.open, omitted: read.omitted.slice().sort() } }));
    return hash53(body, 1) + hash53(body, 2);
  }
  function planKey(read) { return read.planId ? 'q' + String(read.planId).replace(/[^A-Za-z0-9._-]/g, '') : 'p' + fingerprint(read); }

  /* ---------- Vörpun á atriði appsins (vorpun-23) ----------
     bein: sama hlutur og sama eining. Án vörpunar fylgir línan áætluninni og móttaka er talin á henni.
     Sápa er í stykkjum á vefnum en grömmum í appinu og blautþurrkur eiga ekkert atriði enn: þær fylgja áætluninni. */
  var MAP = {
    water: { item: 'V01-1-01', unit: 'L' },
    lamp: { item: 'X04-hofudljos', unit: 'stk.' }, radio: { item: 'V07-1-01', unit: 'stk.' }, firstaid: { item: 'V05-1-02', unit: 'stk.' },
    opener: { item: 'V02-1-02', unit: 'stk.' }, power: { item: 'V04-1-02', unit: 'stk.' },
    tissue: { item: 'X06-salernispappir', unit: 'rúllur' }, nappies: { item: 'X09-einnotableyjur', unit: 'stk.' }
  };
  var PRODUCT_UNIT = 'pakkar';
  /* Eigið atriði fyrir matvöru úr áætlun: sama auðkenni af sama heiti, á hverju tæki. */
  function productId(name) { return VB.ownId('aaetlun:' + String(name).trim().toLowerCase()); }

  /* Línur áætlunar sem tengjast birgðum: það sem skráin segir að sé til, og hvert það á heima í appinu. */
  function stockLines(read) {
    var s = read.state, out = [];
    out.push({ id: 'water', kind: 'water', name: 'Drykkjarvatn', unit: 'L', plan: Number(s.waterStock), item: MAP.water.item });
    DURABLE.forEach(function (r) { out.push({ id: r.id, kind: 'gear', name: r.name, unit: 'stk.', plan: Number(s.gear[r.id].stock), item: MAP[r.id].item }); });
    SUPPLIES.forEach(function (r) {
      var q = s.supplies[r.id]; if (q.rate === '' && !(Number(q.stock) > 0)) return;
      out.push({ id: r.id, kind: 'supply', name: r.name, unit: r.unit, plan: Number(q.stock), item: MAP[r.id] ? MAP[r.id].item : null });
    });
    s.pantry.forEach(function (f) {
      var nm = String(f.name).trim() || 'Matarvara';
      out.push({ id: f.id, kind: 'product', name: nm, unit: PRODUCT_UNIT, plan: Number(f.count), item: productId(nm), energy: Number(f.energy), catalog: f.catalog || '', known: !!f.catalog });
    });
    if (Number(s.foodStock) > 0) out.push({ id: 'foodStock', kind: 'kcal', name: 'Annar matur til', unit: 'kcal', plan: Number(s.foodStock), item: null });
    if (s.pets) {
      out.push({ id: 'petWater', kind: 'pet', name: 'Vatn fyrir gæludýr', unit: 'L', plan: Number(s.petWaterStock), item: null });
      out.push({ id: 'petFood', kind: 'pet', name: 'Venjulegt fóður', unit: 'g', plan: Number(s.petFoodStock), item: null });
    }
    return out;
  }
  /* Forskoðun: hver lína fær flokk. auto: sjálfvirk samsvörun (sama tala, eða ekkert skráð í appinu og tala áætlunar skráð).
     choice: appið og áætlunin segja ólíkt og notandinn velur. plan: lína án atriðis í appinu, fylgir áætluninni.
     appAt(item) skilar nothæfu magni á völdum stað, eða null ef ekkert er skráð þar. */
  function preview(read, appAt) {
    return stockLines(read).map(function (l) {
      var x = VB.assign({}, l);
      if (!l.item || l.kind === 'kcal' || l.kind === 'pet') { x.cls = 'plan'; return x; }
      var a = appAt(l.item, l);
      x.app = a;
      if (a == null) x.cls = l.plan > 0 ? 'auto' : 'none';
      else x.cls = Math.abs(a - l.plan) < 1e-9 ? 'same' : 'choice';
      return x;
    });
  }

  /* ---------- Innkaupalisti ----------
     Sömu reglur og á vefnum, en birgðir koma úr appinu á völdum stað þar sem lína á atriði þar.
     avail[línu] er nothæft magn á staðnum. open[línu] er það sem er pantað og ekki komið.
     Vatn: geymt vatn telst í mest capDays daga (listauppskrift appsins, 14 dagar). Heildarnotkun tímabilsins sést samt,
     og það sem er umfram geymsluna er sýnt sér: það þarf staðfesta vatnsleið, ekki kaup núna. */
  function withStock(state, avail) {
    var s = JSON.parse(JSON.stringify(state));
    function has(k) { return Object.prototype.hasOwnProperty.call(avail, k) && avail[k] != null; }
    if (has('water')) s.waterStock = avail.water;
    DURABLE.forEach(function (r) { if (has(r.id)) s.gear[r.id].stock = Math.floor(avail[r.id]); });
    SUPPLIES.forEach(function (r) { if (has(r.id)) s.supplies[r.id].stock = avail[r.id]; });
    s.pantry.forEach(function (f) { if (has(f.id)) f.count = avail[f.id]; });
    if (has('petWater')) s.petWaterStock = avail.petWater;
    if (has('petFood')) s.petFoodStock = avail.petFood;
    if (has('foodStock')) s.foodStock = avail.foodStock;
    return s;
  }
  function shopping(read, avail, open, opts) {
    opts = opts || {}; avail = avail || {}; open = open || {};
    var omitted = {}; (opts.omitted || read.omitted || []).forEach(function (k) { omitted[k] = 1; });
    var s = withStock(read.state, avail), m = calculate(s);
    if (m.error) return { error: m.error };
    var people = s.people.length, rate = Number(s.waterRate), capDays = opts.capDays || 14;
    var lines = [];
    function line(o) {
      var need = o.need, has = Math.max(0, o.avail), op = Math.max(0, open[o.id] || 0);
      var missing = Math.max(0, need - has), buy = Math.max(0, missing - op);
      lines.push(VB.assign({ omitted: !!omitted[o.id], missing: round3(missing), open: round3(op), buy: round3(buy),
        packs: o.unit === 'kcal' ? 0 : packCount(buy, o.pack || 1) }, o, { avail: round3(has) }));
    }
    /* Vatn */
    var w = m.rows[0], cap = capDays * people * rate, needNow = Math.min(w.lot, cap);
    var full = rate * people > 0 ? Math.floor(Math.max(0, w.own) / (rate * people)) : 0;
    var water = { total: w.total, lot: w.lot, cap: cap, capDays: capDays, need: needNow, avail: w.own, fullDays: Math.min(full, m.days),
      firstDay: full < m.days ? full + 1 : null, beyond: Math.max(0, w.total - Math.max(cap, w.own)), capped: w.lot > cap };
    line({ id: 'water', kind: 'water', name: read.water === 'fill' ? 'Fylla drykkjarvatnsílát heima' : 'Drykkjarvatn til kaupa', unit: 'L', total: w.total,
      need: needNow, avail: w.own, pack: w.pack, item: MAP.water.item, fill: read.water === 'fill' });
    /* Matur: orka sem vantar skiptist á vörur eftir hlutfalli, eins og á vefnum. Afvalin vara lækkar ekki þörfina:
       orkan hennar stendur þá óvalin. */
    var f = m.rows[1], gap = f.shortage, chosen = 0, products = [];
    s.pantry.forEach(function (p) {
      var nm = String(p.name).trim() || 'Matarvara', share = Number(p.share), e = Number(p.energy);
      var packs = share > 0 && gap > 0 ? packCount(gap * share / 100, e) : 0, op = Math.max(0, open[p.id] || 0);
      var buy = Math.max(0, packs - op);
      products.push({ id: p.id, packs: packs });
      if (share > 0) {
        lines.push({ id: p.id, kind: 'product', name: nm, unit: PRODUCT_UNIT, energy: e, share: share, total: null, need: packs, avail: Math.max(0, Number(p.count)),
          missing: packs, open: op, buy: buy, pack: 1, packs: buy, item: productId(nm), catalog: p.catalog || '', omitted: !!omitted[p.id] });
        if (!omitted[p.id]) chosen += (op + buy) * e;
      }
    });
    var assigned = products.reduce(function (t, x) { var pp = s.pantry.filter(function (q) { return q.id === x.id; })[0]; return t + x.packs * Number(pp.energy); }, 0);
    var rest = Math.max(0, gap - assigned);
    if (rest > 0) lines.push({ id: 'food-rest', kind: 'kcal', name: 'Annar matur að eigin vali', unit: 'kcal', total: null, need: Math.ceil(rest), avail: 0,
      missing: Math.ceil(rest), open: 0, buy: Math.ceil(rest), pack: 1, packs: 0, item: null, omitted: !!omitted['food-rest'] });
    var food = { total: f.total, need: f.lot, own: f.own, gap: gap, chosen: round3(Math.min(chosen, gap)), unchosen: round3(Math.max(0, gap - chosen)) };
    /* Ungbarnamjólk: skráð notkun í lotunni. Eigin birgðir eru ekki í skránni og eru dregnar frá við innkaup. */
    if (m.lot.milk > 0) line({ id: 'milk', kind: 'milk', name: 'Tilbúin ungbarnamjólk', unit: 'L', total: m.total.milk / 1000, need: m.lot.milk / 1000, avail: avail.milk || 0, pack: 1, item: null });
    m.supplies.forEach(function (r) { line({ id: r.id, kind: 'supply', name: r.name, unit: r.unit, total: r.total, need: r.lot, avail: r.own, pack: r.pack, item: MAP[r.id] ? MAP[r.id].item : null }); });
    m.petRows.forEach(function (r) { line({ id: r.id, kind: 'pet', name: r.name, unit: r.unit, total: r.total, need: r.lot, avail: r.own, pack: r.pack, item: null }); });
    m.gear.forEach(function (r) { line({ id: r.id, kind: 'gear', name: r.name, unit: 'stk.', total: r.total, need: r.lot, avail: r.own, pack: 1, item: MAP[r.id].item }); });
    return { calc: m, days: m.days, lotDays: m.lotDays, people: people, start: isoDate(m.start), lines: lines, water: water, food: food,
      infant: { days: m.lot.infantDays, unknownMilkDays: m.lot.unknownMilkDays } };
  }
  function round3(x) { return Math.round(x * 1000) / 1000; }
  /* Áfylling heima: hve mörg ílát af gefinni stærð þarf, og hve mörg til viðbótar við tóm ílát sem eru til.
     Lítrar teljast fyrst þegar fyllt hefur verið á og það er skráð. */
  function containers(litres, pack, empty) {
    var total = packCount(VB.num(litres), VB.num(pack) || 1);
    return { total: total, extra: Math.max(0, total - Math.max(0, Math.floor(VB.num(empty)))) };
  }

  /* ---------- Pantanir og móttökur ----------
     Pöntun ber línur með auðkenni, magn og einingu. Hver móttaka ber eigið auðkenni og tekur gildi einu sinni:
     sama móttaka aftur, eða á öðru tæki, breytir engu. Móttaka umfram það sem er óafgreitt þarf úrlausn. */
  function receiptsOf(receipts, oid, lid) {
    var out = [];
    for (var k in receipts) if (Object.prototype.hasOwnProperty.call(receipts, k)) { var r = receipts[k]; if (r && !r.x && r.o === oid && (lid == null || r.ln === lid)) out.push(VB.assign({ id: k }, r)); }
    return out;
  }
  function orderView(order, oid, receipts) {
    var lines = (order.lines || []).map(function (l) {
      var got = receiptsOf(receipts, oid, l.id).reduce(function (t, r) { return t + Math.min(VB.num(r.q), VB.num(r.qo != null ? r.qo : r.q)); }, 0);
      var x = Math.max(0, VB.num(l.x)), open = Math.max(0, VB.num(l.q) - got - x);
      return VB.assign({}, l, { got: round3(got), open: round3(open), x: round3(x) });
    });
    var open = lines.reduce(function (t, l) { return t + l.open; }, 0);
    return { lines: lines, open: round3(open), done: open <= 0 };
  }
  /* Opið pantað magn eftir línu áætlunar, á einum stað. */
  function openByLine(orders, receipts, plan, place) {
    var out = {};
    for (var k in orders) if (Object.prototype.hasOwnProperty.call(orders, k)) {
      var o = orders[k]; if (!o || o.x || (plan && o.plan !== plan) || (place && o.pl !== place)) continue;
      orderView(o, k, receipts).lines.forEach(function (l) { out[l.id] = round3((out[l.id] || 0) + l.open); });
    }
    return out;
  }
  /* Móttekið á línu án atriðis í appinu (fylgir áætluninni), á einum stað. */
  function receivedByLine(receipts, plan, place) {
    var out = {};
    for (var k in receipts) if (Object.prototype.hasOwnProperty.call(receipts, k)) {
      var r = receipts[k]; if (!r || r.x || r.item || (plan && r.plan !== plan) || (place && r.pl !== place)) continue;
      out[r.ln] = round3((out[r.ln] || 0) + VB.num(r.q));
    }
    return out;
  }
  /* Athugun áður en móttaka er skráð: hve mikið er óafgreitt og hve mikið er umfram. */
  function receiptCheck(order, oid, lid, q, receipts) {
    var v = orderView(order, oid, receipts), l = v.lines.filter(function (x) { return x.id === lid; })[0];
    if (!l) return { ok: false, why: 'line' };
    q = VB.num(q);
    if (!(q > 0)) return { ok: false, why: 'qty', open: l.open };
    return { ok: true, open: l.open, over: round3(Math.max(0, q - l.open)) };
  }
  /* Móttökur sem eiga eftir að koma inn á færslu atriðis, t.d. eftir samstillingu við annað tæki eða innlestur afrits.
     recOf(atriði) skilar núverandi færslu. Skilar nýjum færslum; ekkert er skrifað hér. Móttaka sem er þegar komin inn,
     eða var skráð fyrir síðustu talningu á staðnum, breytir engu. */
  function reconcile(receipts, recOf) {
    var cur = {}, keys = Object.keys(receipts || {}).sort(function (a, b) { return VB.num(receipts[a] && receipts[a].at) - VB.num(receipts[b] && receipts[b].at) || (a < b ? -1 : 1); });
    keys.forEach(function (rid) {
      var rc = receipts[rid]; if (!rc || rc.x || !rc.item || !rc.pl) return;
      var rec = Object.prototype.hasOwnProperty.call(cur, rc.item) ? cur[rc.item] : recOf(rc.item);
      if (!VB.rcDue(rec, rid, rc)) return;
      var nr = VB.rcApply(rec, rid, rc); if (nr) cur[rc.item] = nr;
    });
    return Object.keys(cur).map(function (k) { return { item: k, rec: cur[k] }; });
  }
  /* Pöntun úr innkaupalista: valdar línur með magn til kaupa. Orkulína án vöru (annar matur) verður ekki pöntuð. */
  function orderFrom(shop, picked, meta) {
    var want = {}; (picked || []).forEach(function (k) { want[k] = 1; });
    var lines = shop.lines.filter(function (l) { return want[l.id] && !l.omitted && l.kind !== 'kcal' && l.buy > 0; }).map(function (l) {
      var q = l.kind === 'product' || l.kind === 'gear' ? l.buy : (l.packs > 0 && l.pack ? round3(l.packs * l.pack) : l.buy);
      /* Heiti er aðeins geymt fyrir matvöru (texti notandans eða vörunnar). Önnur heiti koma úr appinu á réttu tungumáli. */
      return { id: l.id, item: l.item || null, nm: l.kind === 'product' ? l.name : '', q: q, un: l.unit, pack: l.pack || 1, kind: l.kind, kc: l.energy || 0 };
    });
    return VB.assign({ lines: lines, st: 'opin' }, meta || {});
  }
  /* Móttaka sem ein aðgerð: skilar þeim færslum sem á að skrifa saman, svo móttakan sé annaðhvort óskráð eða skráð einu sinni.
     ctx: { order, oid, receipts, recOf }. op: { rid, lid, q, pl, at, ref, cap, all }.
     Umfram óafgreitt magn þarf úrlausn: cap skráir aðeins það sem er óafgreitt, all skráir allt og umframið telst sem viðbót. */
  function receive(ctx, op) {
    var receipts = ctx.receipts || {};
    if (Object.prototype.hasOwnProperty.call(receipts, op.rid)) return { dup: true, writes: [] };
    var chk = receiptCheck(ctx.order, ctx.oid, op.lid, op.q, receipts);
    if (!chk.ok) return { error: chk.why, writes: [] };
    if (chk.over > 0 && !op.cap && !op.all) return { over: chk.over, open: chk.open, writes: [] };
    var line = ctx.order.lines.filter(function (l) { return l.id === op.lid; })[0];
    var q = op.cap ? Math.min(VB.num(op.q), chk.open) : VB.num(op.q);
    if (!(q > 0)) return { error: 'qty', writes: [] };
    var rc = { o: ctx.oid, ln: op.lid, item: line.item || null, plan: ctx.order.plan || '', pl: op.pl || ctx.order.pl, q: round3(q), qo: round3(Math.min(q, chk.open)),
      un: line.un || '', at: op.at, ref: op.ref ? String(op.ref).slice(0, 60) : '' };
    var writes = [['orders', op.rid, rc]];
    if (rc.item) { var nr = VB.rcApply(ctx.recOf(rc.item), op.rid, rc); if (nr) writes.push(['item', rc.item, nr]); }
    return { writes: writes, rc: rc, extra: round3(Math.max(0, q - chk.open)) };
  }
  /* Hætta við það sem er óafhent á línu (eða allri pöntuninni): pantað magn sem kemur ekki. */
  function cancelOpen(order, oid, receipts, lid) {
    var v = orderView(order, oid, receipts), o = JSON.parse(JSON.stringify(order));
    o.lines.forEach(function (l) {
      if (lid && l.id !== lid) return;
      var cur = v.lines.filter(function (x) { return x.id === l.id; })[0];
      l.x = round3(VB.num(l.x) + cur.open);
    });
    if (orderView(o, oid, receipts).done) o.st = 'lokuð';
    return o;
  }
  /* Pantanir og móttökur eru í sama skjali: lykill sem byrjar á o er pöntun, á r móttaka. */
  function split(doc) {
    var orders = {}, receipts = {};
    for (var k in doc || {}) if (Object.prototype.hasOwnProperty.call(doc, k)) { var r = doc[k]; if (!r || r.x) continue; if (k.charAt(0) === 'o') orders[k] = r; else if (k.charAt(0) === 'r') receipts[k] = r; }
    return { orders: orders, receipts: receipts };
  }
  /* Auðkenni móttöku: af númeri afhendingar ef það er gefið, svo sama afhending verði aldrei talin tvisvar. */
  function receiptId(oid, lid, ref) { return 'r' + hash53(String(oid) + '|' + lid + '|' + String(ref).trim().toLowerCase(), 3); }

  return {
    RULES: RULES, FORMAT: FORMAT, MAX_BYTES: MAX_BYTES, SUPPLIES: SUPPLIES, DURABLE: DURABLE, FOOD_CATALOG: FOOD_CATALOG, MAP: MAP, PRODUCT_UNIT: PRODUCT_UNIT,
    utcDate: utcDate, addMonths: addMonths, after: after, isoDate: isoDate, daysIn: daysIn, personUse: personUse, initialState: initialState,
    numberOK: numberOK, validState: validState, windowUse: windowUse, packCount: packCount, calculate: calculate,
    readPlan: readPlan, readPlanText: readPlanText, fingerprint: fingerprint, planKey: planKey, canon: canon, hash53: hash53,
    productId: productId, stockLines: stockLines, preview: preview, withStock: withStock, shopping: shopping,
    receiptsOf: receiptsOf, orderView: orderView, openByLine: openByLine, receivedByLine: receivedByLine, receiptCheck: receiptCheck, receiptId: receiptId, reconcile: reconcile,
    orderFrom: orderFrom, receive: receive, cancelOpen: cancelOpen, split: split, containers: containers
  };
});
