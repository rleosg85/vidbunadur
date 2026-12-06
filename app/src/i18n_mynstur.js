/* Viðbúnaðarkerfið – breytilegar setningar á ensku.
   Hver íslensk setning með tölum eða nöfnum fær heila enska setningu með nefndum gildum og réttri fleirtölu.
   Útreikningurinn sjálfur er óbreyttur: hér er aðeins texti lesinn og skrifaður. Föst orð og setningar eru í
   þýðingaminninu (i18n_en.js); lengri setningar með tölum eru sniðmát þar (tpl). */
(function () {
  'use strict';
  var I = window.VB_I18N; if (!I) return;
  var P = I.pattern, t = I.t, tr = I.tr, num = I.num, pl = I.pl, unit = I.unit, date = I.date;
  var N = '(-?\\d+(?:[.,]\\d+)*)';
  var UNITS = 'L|kg|g|ml|dl|cl|m|m²|m³|Wh|kWh|km|cm|mm|kcal|stk\\.|sett|rúllur|rúlla|dagskammtar|dagskammtur|máltíðir|máltíð|pakkar|pakki|kort|leyfi|pör|par|ból|dagar|daga|dag|klst\\.|mín\\.|vikur|viku|mánuðir|mánuði|ár|kassar|flöskur|dósir|töflur|skammtar|lítrar|lítra';
  var UEN = {
    'L': ['L', 'L'], 'kg': ['kg', 'kg'], 'g': ['g', 'g'], 'ml': ['ml', 'ml'], 'dl': ['dl', 'dl'], 'cl': ['cl', 'cl'], 'm': ['m', 'm'], 'm²': ['m²', 'm²'], 'm³': ['m³', 'm³'],
    'Wh': ['Wh', 'Wh'], 'kWh': ['kWh', 'kWh'], 'km': ['km', 'km'], 'cm': ['cm', 'cm'], 'mm': ['mm', 'mm'], 'kcal': ['kcal', 'kcal'],
    'stk.': ['item', 'items'], 'sett': ['set', 'sets'], 'rúllur': ['roll', 'rolls'], 'rúlla': ['roll', 'rolls'], 'dagskammtar': ['daily dose', 'daily doses'],
    'dagskammtur': ['daily dose', 'daily doses'], 'máltíðir': ['meal', 'meals'], 'máltíð': ['meal', 'meals'], 'pakkar': ['pack', 'packs'], 'pakki': ['pack', 'packs'],
    'kort': ['card', 'cards'], 'leyfi': ['licence', 'licences'], 'pör': ['pair', 'pairs'], 'par': ['pair', 'pairs'], 'ból': ['water source', 'water sources'],
    'dagar': ['day', 'days'], 'daga': ['day', 'days'], 'dag': ['day', 'days'], 'klst.': ['hour', 'hours'], 'mín.': ['minute', 'minutes'],
    'vikur': ['week', 'weeks'], 'viku': ['week', 'weeks'], 'mánuðir': ['month', 'months'], 'mánuði': ['month', 'months'], 'ár': ['year', 'years'],
    'kassar': ['box', 'boxes'], 'flöskur': ['bottle', 'bottles'], 'dósir': ['tin', 'tins'], 'töflur': ['tablet', 'tablets'], 'skammtar': ['dose', 'doses'],
    'lítrar': ['litre', 'litres'], 'lítra': ['litre', 'litres']
  };
  function u(n, w) { var x = UEN[w]; return x ? pl(n, x[0], x[1]) : t(w); }
  function q(n, w) { return num(n) + ' ' + u(n, w); }
  var PER = { 'mann': 'per person', 'fullorðinn': 'per adult', 'barn': 'per child', 'heimili': 'per household' };
  function end(s) { return s ? '.' : ''; }

  /* Magn: „3 L á mann á dag, talið í mest 14 daga.“ og öll afbrigði þess */
  P(new RegExp('^' + N + ' (' + UNITS + ')(?: á (mann|fullorðinn|barn|heimili))?( á dag)?(?:, talið í mest ' + N + ' daga)?(\\.)?$'), function (m) {
    return q(m[1], m[2]) + (m[3] ? ' ' + PER[m[3]] : '') + (m[4] ? ' per day' : '') + (m[5] ? ', counted for up to ' + num(m[5]) + ' ' + pl(m[5], 'day', 'days') : '') + end(m[6]);
  });
  P(new RegExp('^Viðmið ' + N + ' (' + UNITS + ')\\.?$'), function (m) { return 'Target ' + q(m[1], m[2]); });
  P(new RegExp('^Talið ' + N + ' (' + UNITS + '), viðmið ' + N + '$'), function (m) { return 'Counted ' + q(m[1], m[2]) + ', target ' + num(m[3]); });
  P(new RegExp('^Talið ' + N + ' af ' + N + ' (' + UNITS + '), vantar ' + N + ' upp á viðmið$'), function (m) {
    return 'Counted ' + num(m[1]) + ' of ' + q(m[2], m[3]) + ', ' + num(m[4]) + ' short of the target';
  });
  /* Staðir með magni: „Heimili (A) 2 stk., Varahúsið (B) 9 stk.“ – heiti staða eru skráning notandans og standa óbreytt */
  P(new RegExp('^(.+? \\([A-ZÁÉÍÓÚÝÞÆÖ0-9]{1,3}\\)) ' + N + ' (' + UNITS + ')(, .+)?$'), function (m) {
    var out = [m[1] + ' ' + q(m[2], m[3])], rest = m[4] ? m[4].slice(2) : '';
    var re = new RegExp('^(.+? \\([A-ZÁÉÍÓÚÝÞÆÖ0-9]{1,3}\\)) ' + N + ' (' + UNITS + ')(?:, |$)');
    while (rest) { var x = re.exec(rest); if (!x) return null; out.push(x[1] + ' ' + q(x[2], x[3])); rest = rest.slice(x[0].length); }
    return out.join(', ');
  });
  /* Staða flokks: „2 til, 1 í vinnslu, 1 vantar, 47 óyfirfarin“ */
  P(new RegExp('^' + N + ' til, (?:' + N + ' í vinnslu, )?' + N + ' vantar, ' + N + ' óyfirfarin?[nð]?$'), function (m) {
    return num(m[1]) + ' have it, ' + (m[2] != null ? num(m[2]) + ' in progress, ' : '') + num(m[3]) + ' missing, ' + num(m[4]) + ' not reviewed';
  });
  /* Framvinda: „2 af 27 komið, 1 að hluta.“ */
  P(new RegExp('^' + N + ' af ' + N + ' komið(?:, ' + N + ' að hluta)?(\\.)?$'), function (m) {
    return num(m[1]) + ' of ' + num(m[2]) + ' in place' + (m[3] ? ', ' + num(m[3]) + ' partly' : '') + end(m[4]);
  });
  P(new RegExp('^' + N + ' af ' + N + ' atriðum$'), function (m) { return num(m[1]) + ' of ' + num(m[2]) + ' items'; });
  P(new RegExp('^' + N + ' atriði$'), function (m) { return num(m[1]) + ' ' + pl(m[1], 'item', 'items'); });
  P(new RegExp('^' + N + ' (dagar|daga)$'), function (m) { return num(m[1]) + ' ' + pl(m[1], 'day', 'days'); });
  P(new RegExp('^dagur ' + N + '$'), function (m) { return 'day ' + num(m[1]); });
  P(new RegExp('^Fyrir ' + N + ' manns$'), function (m) { return 'For ' + num(m[1]) + ' ' + pl(m[1], 'person', 'people'); });
  P(new RegExp('^Birgðir í ' + N + ' daga$'), function (m) { return 'Supplies for ' + num(m[1]) + ' ' + pl(m[1], 'day', 'days'); });
  P(new RegExp('^Alls ' + N + ' (fullorðinn|fullorðnir) og ' + N + ' (barn|börn)\\.$'), function (m) {
    return 'In total ' + num(m[1]) + ' ' + pl(m[1], 'adult', 'adults') + ' and ' + num(m[3]) + ' ' + pl(m[3], 'child', 'children') + '.';
  });
  /* Flokkur og þrep: „Hiti og skjól, 72 klst.“ */
  var TIER = { '72 klst.': '72 hours', '2 vikur': '2 weeks', '3 mánuðir': '3 months', '1 ár+': '1 year or longer', 'Ár og lengur': '1 year or longer' };
  P(/^(.+), (72 klst\.|2 vikur|3 mánuðir|1 ár\+)$/, function (m) { var a = tr(m[1]); return typeof a === 'string' ? a + ', ' + TIER[m[2]] : null; });
  P(/^Opna: (.+)$/, function (m) { var a = tr(m[1]); return typeof a === 'string' ? 'Open: ' + a : null; });
  /* „Óvíst hve lengi dugar: Sápa (ótalið), Salernispappír (ótalið).“ */
  P(/^Óvíst hve lengi dugar: (.+)\.$/, function (m) {
    var parts = m[1].split(/, (?=[A-ZÁÉÍÓÚÝÞÆÖ])/), out = [];
    for (var i = 0; i < parts.length; i++) {
      var x = /^(.*?)( \(ótalið\))?$/.exec(parts[i]), a = tr(x[1]);
      if (typeof a !== 'string') return null;
      out.push(a + (x[2] ? ' (not counted)' : ''));
    }
    return 'Unknown how long it will last: ' + out.join(', ') + '.';
  });
  /* Dagsetningar einar sér og með stuttum orðum */
  P(/^Síðast æft (.+?)(\.)?$/, function (m) { return /\d/.test(m[1]) ? 'Last practised ' + date(m[1]) + end(m[2]) : null; });
  P(/^Tilbúið, prófað (.+)$/, function (m) { return 'Ready, tested ' + date(m[1]); });
  P(/^Æfing (.+)$/, function (m) { return /\d/.test(m[1]) ? 'Exercise ' + date(m[1]) : null; });
  P(/^Athuga aftur (kl\. .+)$/, function (m) { return 'Check again ' + date(m[1]); });
  P(/^Virkja mitt viðbúnaðarkerfi, skref (\d+) af (\d+)$/, function (m) { return 'Set up your household, step ' + m[1] + ' of ' + m[2]; });

  /* Þrep inni í setningu */
  var TIERN = { '72 klst.': '72-hour', '2 vikur': 'two-week', '3 mánuðir': 'three-month', '1 ár+': 'one-year-plus' };
  var T = '(72 klst\\.|2 vikur|3 mánuðir|1 ár\\+)';
  P(new RegExp('^Þrepið ' + T + ' nær líka yfir þau sem á undan koma\\.$'), function (m) { return 'The ' + TIERN[m[1]] + ' tier also covers the tiers before it.'; });
  P(new RegExp('^Þrepið ' + T + '\\.?$'), function (m) { return 'The ' + TIERN[m[1]] + ' tier.'; });
  P(new RegExp('^Þrepið er ' + T + ', ' + N + ' dagar\\.$'), function (m) { return 'The tier is ' + TIER[m[1]] + ', ' + num(m[2]) + ' days.'; });
  P(new RegExp('^' + N + ' af ' + N + ' atriðum yfirfarin á þrepinu ' + T + '\\.$'), function (m) { return num(m[1]) + ' of ' + num(m[2]) + ' items reviewed for the ' + TIERN[m[3]] + ' tier.'; });
  P(new RegExp('^' + N + ' atriði í ' + N + ' flokkum á þrepinu ' + T + '\\.$'), function (m) { return num(m[1]) + ' items in ' + num(m[2]) + ' categories for the ' + TIERN[m[3]] + ' tier.'; });
  P(new RegExp('^Miðað við þrepið ' + T + ' og ' + N + ' manns\\.$'), function (m) { return 'Based on the ' + TIERN[m[1]] + ' tier and ' + num(m[2]) + ' ' + pl(m[2], 'person', 'people') + '.'; });
  P(new RegExp('^Eitt úrbótaverk fyrir hverja þörf sem vantar eða er til að hluta á þrepinu ' + T + ', og sérstakt verk fyrir prófun eða yfirferð\\.$'), function (m) {
    return 'One task to fix each need that is missing or only partly in place for the ' + TIERN[m[1]] + ' tier, and a separate task for testing or review.';
  });
  P(/^Næsti flokkur: (.+), (\d+) óyfirfarin?[nð]?\.$/, function (m) { var c = tr(m[1]); return typeof c === 'string' ? 'Next category: ' + c + ', ' + m[2] + ' not reviewed.' : null; });

  /* Listar af heitum með litlum staf: aðferðir við vatn, hlutverk */
  function lowList(s, re) {
    var parts = s.split(re || /, /), out = [];
    for (var i = 0; i < parts.length; i++) {
      var x = parts[i], a = tr(x); if (typeof a !== 'string') a = tr(x.charAt(0).toUpperCase() + x.slice(1));
      if (typeof a !== 'string') return null;
      out.push(a.charAt(0).toLowerCase() + a.slice(1));
    }
    return out.join(', ');
  }
  P(/^(\d+) af (\d+) aðferðum til að gera vatn drykkjarhæft (er tilbúin|eru tilbúnar)(?:: (.+?))?\.$/, function (m) {
    var l = m[4] ? lowList(m[4]) : ''; if (l === null) return null;
    return m[1] + ' of ' + m[2] + ' ways of making water safe to drink ' + (m[3] === 'er tilbúin' ? 'is' : 'are') + ' ready' + (l ? ': ' + l : '') + '.';
  });
  P(/^Til en óprófað: (.+)\.$/, function (m) { var l = lowList(m[1]); return l === null ? null : 'Available but untested: ' + l + '.'; });
  P(/^Ómönnuð hlutverk: (.+)\.$/, function (m) { var l = lowList(m[1]); return l === null ? null : 'Roles with no one assigned: ' + l + '.'; });

  /* Vatn á stöðum: heiti staða eru skráning notandans */
  P(new RegExp('^(.+): ' + N + ' L duga í$'), function (m) { return m[1] + ': ' + num(m[2]) + ' L will last'; });
  P(/^Ekki talið, merkt ónothæft: (.+)\.$/, function (m) { var l = tr(m[1]); return typeof l === 'string' ? 'Not counted, marked unusable: ' + l + '.' : null; });
  P(new RegExp('^Ekki talið til drykkjar: ' + N + ' L til annarra nota \\((.+)\\)\\.$'), function (m) {
    var l = lowList(m[2]); return l === null ? null : 'Not counted as drinking water: ' + num(m[1]) + ' L for other uses (' + l + ').';
  });
  P(/^Það verður drykkjarvatn þegar það er skráð undir „(.+)“\.$/, function (m) { return 'It counts as drinking water once it is recorded under “' + t(m[1]) + '”.'; });
  P(/^(.+ \([A-ZÁÉÍÓÚÝÞÆÖ0-9]{1,3}\)) og (.+ \([A-ZÁÉÍÓÚÝÞÆÖ0-9]{1,3}\))\.$/, function (m) { return m[1] + ' and ' + m[2] + '.'; });
  P(/^(.+): mest (\d+) daga\.$/, function (m) { var a = tr(m[1]); return typeof a === 'string' ? a + ': up to ' + m[2] + ' days.' : null; });
  P(/^(.+?): vantar frá fyrsta degi\.$/, function (m) { return m[1] + ': missing from day one.'; });

  /* Flutningar: „6. des. 2026: 5 af 6 komu heil, Ullarteppi, Heimili (A) → Varahúsið (B)“ */
  P(new RegExp('^(.+?): ' + N + ' af ' + N + ' komu heil, (.+), (.+?) → (.+)$'), function (m) {
    var a = tr(m[4]); return 'On ' + date(m[1]) + ': ' + num(m[2]) + ' of ' + num(m[3]) + ' arrived intact, ' + (typeof a === 'string' ? a : m[4]) + ', ' + m[5] + ' → ' + m[6];
  });
  var MONTHS = { 'janúar': 'January', 'febrúar': 'February', 'mars': 'March', 'apríl': 'April', 'maí': 'May', 'júní': 'June', 'júlí': 'July', 'ágúst': 'August', 'september': 'September', 'október': 'October', 'nóvember': 'November', 'desember': 'December' };
  P(/^Fyrsti skortur: (janúar|febrúar|mars|apríl|maí|júní|júlí|ágúst|september|október|nóvember|desember) \(mánuður (\d+)\)\.$/, function (m) { return 'First shortage: ' + MONTHS[m[1]] + ' (month ' + m[2] + ').'; });
  P(/^Stóð í (.+?)\.\.? (\d+) af (\d+) skrefum lokið, (\d+) færsl(?:a|ur) í dagbók\.$/, function (m) {
    return 'Lasted ' + m[1].replace(/ mín$/, ' min').replace(/ klst$/, ' h') + '. ' + m[2] + ' of ' + m[3] + ' steps done, ' + m[4] + ' log ' + pl(m[4], 'entry', 'entries') + '.';
  });
  /* Verk fyrir Verkin: „Ljúka: Neysluvatn í lokuðum ílátum“ */
  var VERB = { 'Útvega': 'Get', 'Læra': 'Learn', 'Gera áætlun': 'Make a plan', 'Laga eða endurnýja': 'Fix or replace', 'Ljúka': 'Finish',
    'Yfirfara': 'Review', 'Fara yfir': 'Check', 'Telja og staðfesta': 'Count and confirm', 'Prófa': 'Test', 'Sýna í verki': 'Demonstrate', 'Æfa': 'Practise' };
  P(/^(Útvega|Læra|Gera áætlun|Laga eða endurnýja|Ljúka|Yfirfara|Fara yfir|Telja og staðfesta|Prófa|Sýna í verki|Æfa): (.+?)(\.)?$/, function (m) {
    var a = tr(m[2]); return typeof a === 'string' ? VERB[m[1]] + ': ' + a + end(m[3]) : (a === false ? false : null);
  });
  P(/^Fyrst: (.+)\.$/, function (m) { var a = tr(m[1]); return typeof a === 'string' ? 'First: ' + a + '.' : a; });
  P(new RegExp('^' + N + ' verk núna(?: af ' + N + ')?\\.$'), function (m) { return num(m[1]) + ' ' + pl(m[1], 'task', 'tasks') + ' now' + (m[2] ? ' of ' + num(m[2]) : '') + '.'; });
  /* Staða á forsíðu: „1 tilbúið, 6 til en óprófuð og 2 í vinnslu“ */
  P(new RegExp('^' + N + ' tilbúi[ðn], ' + N + ' til en óprófu?[ðu]ð? og ' + N + ' í vinnslu$'), function (m) {
    return num(m[1]) + ' ready, ' + num(m[2]) + ' available but untested and ' + num(m[3]) + ' in progress';
  });
  /* Kóðar heimilda standa óbreyttir */
  P(/^[A-ZÁÉÍÓÚÝÞÆÖ]{2,8}(?:, [A-ZÁÉÍÓÚÝÞÆÖ]{2,8})*$/, function (m) { return m[0]; });
  /* Heimildir: „Titill, KÓÐI“ og listar titla */
  P(/^(.+), ([A-ZÁÉÍÓÚÝÞÆÖ]{2,8})$/, function (m) { var a = tr(m[1]); return typeof a === 'string' ? a + ', ' + m[2] : null; });
})();
