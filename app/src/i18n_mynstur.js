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

  /* Innkaup (0.15): pakkar af tiltekinni stærð („12 × 5 L“) og dagsetning ein og sér („1. jan. 2028“). */
  P(new RegExp('^' + N + ' × ' + N + ' (' + UNITS + ')$'), function (m) { return num(m[1]) + ' × ' + q(m[2], m[3]); });
  P(/^(\d{1,2}\. (?:jan\.|feb\.|mars|apr\.|maí|júní|júlí|ágú\.|sep\.|okt\.|nóv\.|des\.) \d{4})$/, function (m) { return date(m[1]); });
  P(/^((?:mán|þri|mið|fim|fös|lau|sun)\. \d{1,2}\. (?:jan\.|feb\.|mars|apr\.|maí|júní|júlí|ágú\.|sep\.|okt\.|nóv\.|des\.) kl\. \d{1,2}:\d{2})$/, function (m) { return date(m[1]); });
  /* Magn: „3 L á mann á dag, talið í mest 14 daga.“ og öll afbrigði þess */
  P(new RegExp('^' + N + ' (' + UNITS + ')(?: á (mann|fullorðinn|barn|heimili))?( á dag)?(?:, talið í mest ' + N + ' daga)?(\\.)?$'), function (m) {
    return q(m[1], m[2]) + (m[3] ? ' ' + PER[m[3]] : '') + (m[4] ? ' per day' : '') + (m[5] ? ', counted for up to ' + num(m[5]) + ' ' + pl(m[5], 'day', 'days') : '') + end(m[6]);
  });
  /* Magn á opnu atriði (qtyText í app.js), öll afbrigði:
     „Viðmið 42 L[, hakað við fyrir 3 daga]“ og „Talið 10[ af 42][ L][, nýtanlegt 8][, viðmið 42 | , vantar 32 upp á viðmið][, 5 á leiðinni]“.
     Eining sem er ekki í töflunni er skráning notandans og stendur óbreytt. */
  var UX = '(' + UNITS + '|[^,\\d][^,]*?)';
  P(new RegExp('^Viðmið ' + N + '(?: ' + UX + ')?(?:, hakað við fyrir ' + N + ' (?:dag|daga))?\\.?$'), function (m) {
    return 'Target ' + (m[2] ? q(m[1], m[2]) : num(m[1])) + (m[3] != null ? ', ticked for ' + num(m[3]) + ' ' + pl(m[3], 'day', 'days') : '');
  });
  P(new RegExp('^Talið ' + N + '(?: af ' + N + ')?(?: ' + UX + ')?(?:, nýtanlegt ' + N + ')?(?:, viðmið ' + N + '|, vantar ' + N + ' upp á viðmið)?(?:, ' + N + ' á leiðinni)?$'), function (m) {
    var w = m[3], head = m[2] != null ? num(m[1]) + ' of ' + (w ? q(m[2], w) : num(m[2])) : (w ? q(m[1], w) : num(m[1]));
    return 'Counted ' + head + (m[4] != null ? ', usable ' + num(m[4]) : '') + (m[5] != null ? ', target ' + num(m[5]) : '') +
      (m[6] != null ? ', ' + num(m[6]) + ' short of the target' : '') + (m[7] != null ? ', ' + num(m[7]) + ' in transit' : '');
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
  var TIERN = { '72 klst.': '72-hour', '2 vikur': '2-week', '3 mánuðir': '3-month', '1 ár+': '1-year-plus' };   /* tölustafir eins og í heitum þrepa */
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

  /* ---------- 0.14: kvikar setningar sem skrið á ensku fann (test/enska_skrid.py) ---------- */
  var TRE = '(72 klst\\.|2 vikur|3 mánuðir|1 ár\\+)';
  var TIERL = { '72 klst.': '72 hours', '2 vikur': '2 weeks', '3 mánuðir': '3 months', '1 ár+': '1 year or longer' };
  function tierP(x) { return 'the ' + TIERN[x] + ' tier'; }
  function str(x) { return typeof x === 'string'; }
  function isUserText(x) { return !!(I.isUser && I.isUser(x)); }
  /* Kóðar atriða og auðkenni standa óbreytt: „V01-1-01“, „X02-baunir“, „EP6z3uwhq“ */
  P(/^[VX]\d\d-[\w-]+$/, function (m) { return m[0]; });
  P(/^(?=[A-Za-z0-9_-]*\d)(?=[A-Za-z0-9_-]*[A-Za-z])[A-Za-z0-9_-]{6,}$/, function (m) { return m[0]; });
  /* Talning í listanum og á forsíðu */
  P(new RegExp('^' + N + ' af ' + N + ' atriðum á þrepinu ' + TRE + '(\\.? Áætlanir og færni eru merktar í hinum hamnum\\.)?$'), function (m) {
    return num(m[1]) + ' of ' + num(m[2]) + ' ' + pl(m[2], 'item', 'items') + ' in ' + tierP(m[3]) + (m[4] ? '. Plans and skills are marked in the other mode.' : '');
  });
  P(new RegExp('^' + N + ' atriði í ' + N + ' flokkum á þrepinu ' + TRE + '\\.? Veldu flokk eða leitaðu\\.$'), function (m) {
    return num(m[1]) + ' ' + pl(m[1], 'item', 'items') + ' in ' + num(m[2]) + ' ' + pl(m[2], 'category', 'categories') + ' in ' + tierP(m[3]) + '. Choose a category or search.';
  });
  P(new RegExp('^' + N + ' af ' + N + ' atriðum yfirfarin á þrepinu ' + TRE + '\\.?(?: Næsti flokkur: (.+?), ' + N + ' óyfirfari[ðn]\\.)?$'), function (m) {
    return num(m[1]) + ' of ' + num(m[2]) + ' items reviewed in ' + tierP(m[3]) + '.' + (m[4] ? ' Next category: ' + t(m[4]) + ', ' + num(m[5]) + ' not reviewed.' : '');
  });
  P(new RegExp('^Atriðið er nú á þrepinu ' + TRE + ' og sést þegar það þrep er valið\\.$'), function (m) {
    return 'The item is now in ' + tierP(m[1]) + ' and shows when that tier is selected.';
  });
  P(new RegExp('^Miðað við þrepið ' + TRE + '\\.? Fjöldi í hópnum er óskráður, svo viðmið á mann reiknast ekki\\.$'), function (m) {
    return 'Based on ' + tierP(m[1]) + '. The number of people in the group is not recorded, so per-person targets are not calculated.';
  });
  P(new RegExp('^Eitt úrbótaverk fyrir hverja þörf sem vantar eða er til að hluta á þrepinu ' + TRE + ', og sérstakt verk fyrir prófun eða yfirferð\\. ([\\s\\S]+)$'), function (m) {
    var r = tr(m[2]); return str(r) ? 'One improvement task for each need that is missing or only partly met in ' + tierP(m[1]) + ', and a separate task for testing or review. ' + r : r;
  });
  P(new RegExp('^([\\s\\S]*?) ?Þrepið er ' + TRE + ', ' + N + ' dag(?:ar|ur)\\.$'), function (m) {
    var a = m[1] ? tr(m[1]) : ''; if (m[1] && !str(a)) return a;
    return (a ? a + ' ' : '') + 'The tier is ' + TIERL[m[2]] + ', ' + num(m[3]) + ' ' + pl(m[3], 'day', 'days') + '.';
  });
  /* Hópurinn í orðum (groupText í app.js) */
  P(new RegExp('^Alls ' + N + ' (?:fullorðinn|fullorðnir) og ' + N + ' (?:barn|börn)(?: í ' + N + ' einingu(?:m)?)?\\.$'), function (m) {
    return 'In total ' + num(m[1]) + ' ' + pl(m[1], 'adult', 'adults') + ' and ' + num(m[2]) + ' ' + pl(m[2], 'child', 'children') + (m[3] ? ' in ' + num(m[3]) + ' ' + pl(m[3], 'unit', 'units') : '') + '.';
  });
  P(new RegExp('^' + N + ' (?:fullorðinn þarf|fullorðnir þurfa) aðstoð\\.$'), function (m) { return num(m[1]) + ' ' + pl(m[1], 'adult needs', 'adults need') + ' help.'; });
  P(new RegExp('^Þá (?:ber|bera) ' + N + ' (?:fullorðinn|fullorðnir) verkin og ' + N + ' (?:þarf|þurfa) umönnun\\.$'), function (m) {
    return 'Then ' + num(m[1]) + ' ' + pl(m[1], 'adult carries', 'adults carry') + ' the work and ' + num(m[2]) + ' ' + pl(m[2], 'needs', 'need') + ' care.';
  });
  P(new RegExp('^Laus pláss fyrir ' + N + ' (?:fullorðinn|fullorðna), (ekki )?talin með í birgðum\\.$'), function (m) {
    return 'Free space for ' + num(m[1]) + ' ' + pl(m[1], 'adult', 'adults') + ', ' + (m[2] ? 'not ' : '') + 'counted in supplies.';
  });
  /* Yfirlit flokks: „Vatn: 3 af 12 tilbúin, 2 göt, 5 óyfirfarin. Opna í listanum.“ og „3 af 12 tilbúin“ */
  P(new RegExp('^(?:(.+?): )?' + N + ' af ' + N + ' tilbúin(?:, ' + N + ' (?:gat|göt))?(?:, ' + N + ' óyfirfarin)?(\\. Opna í listanum\\.)?$'), function (m) {
    return (m[1] ? t(m[1]) + ': ' : '') + num(m[2]) + ' of ' + num(m[3]) + ' ready' + (m[4] ? ', ' + num(m[4]) + ' ' + pl(m[4], 'gap', 'gaps') : '') +
      (m[5] ? ', ' + num(m[5]) + ' not reviewed' : '') + (m[6] ? '. Open in the list.' : '');
  });
  /* Verk: „Fara yfir Vatn: 5 atriði óyfirfarin“ */
  P(new RegExp('^Fara yfir (.+?): ' + N + ' atriði óyfirfari[ðn]$'), function (m) {
    return 'Review ' + t(m[1]) + ': ' + num(m[2]) + ' ' + pl(m[2], 'item', 'items') + ' not reviewed';
  });
  P(new RegExp('^' + N + ' verk núna(?: af ' + N + ')?\\. Fyrst: (.+)\\.$'), function (m) {
    var a = tr(m[3]); return str(a) ? num(m[1]) + ' ' + pl(m[1], 'task', 'tasks') + ' now' + (m[2] ? ' of ' + num(m[2]) : '') + '. First: ' + a + '.' : a;
  });
  /* Magn með hópnum: „3 L á mann á dag, talið í mest 14 daga. Fyrir hópinn á þessu þrepi: 168 L.“ */
  P(/^([\s\S]+?)\.? Fyrir hópinn á þessu þrepi: (.+)$/, function (m) {
    var a = tr(m[1].replace(/ stk$/, ' stk.') + '.'), b = tr(m[2]);
    if (!str(a) || !str(b)) return !str(a) ? a : b;
    return a.replace(/\.$/, '') + '. For the group in this tier: ' + b + (/[.!?]$/.test(b) ? '' : '.');
  });
  P(/^Viðmið (\d[\s\S]*)$/, function (m) { var a = tr(m[1]); return str(a) ? 'Target ' + a : a; });
  /* Reitir með einingu: „Magn (L)“, „Mitt viðmið (kg)“ */
  P(/^(Magn|Mitt viðmið|Notkun okkar á viku|Talið, eftir stöðum) \((.+)\)$/, function (m) {
    var x = UEN[m[2]]; return t(m[1]) + ' (' + (x ? x[1] : m[2]) + ')';
  });
  /* Staðir: „Heimili (A) (3)“, „Þegar rafmagn fer: Varahúsið (B)“, „Heimili (A), miðað við …“ */
  var PL = '(.+? \\([A-ZÁÉÍÓÚÝÞÆÖ0-9]{1,3}\\))';
  function place(x) { var a = t(x); return str(a) ? a : x; }
  P(new RegExp('^' + PL + ' \\(' + N + '\\)$'), function (m) { return place(m[1]) + ' (' + num(m[2]) + ')'; });
  P(new RegExp('^Þegar rafmagn fer: ' + PL + '$'), function (m) { return 'When the power goes out: ' + place(m[1]); });
  P(new RegExp('^' + PL + ', miðað við það sem var talið þar fyrir rofið\\. Dagarnir sem liðnir eru dragast frá\\.$'), function (m) {
    return place(m[1]) + ', based on what was counted there before the disruption. The days that have passed are subtracted.';
  });
  /* Verk um athugun á stað (OUTAGE_Q í core.js): %s er „heima“, „á B“ eða „á „heiti““ */
  function at(x) { return x === 'heima' ? 'at home' : 'at ' + x.slice(2).replace(/^„(.*)“$/, '“$1”'); }
  var AT = '(heima|á .+?)';
  [['Staðfestu hvaða vatn er aðgengilegt %s þegar rafmagn fer', 'Confirm what water is available %s when the power goes out'],
   ['Prófaðu vatnið %s án rafmagns', 'Test the water supply %s without power'],
   ['Ákveddu hvaðan vatn kemur %s þegar rafmagn fer', 'Decide where water will come from %s when the power goes out'],
   ['Staðfestu hvaða hiti er %s þegar rafmagn fer', 'Confirm what heating there is %s when the power goes out'],
   ['Prófaðu upphitun %s án rafmagns', 'Test heating %s without power'],
   ['Ákveddu hvernig fólki er haldið heitu %s án rafmagns', 'Decide how people will be kept warm %s without power'],
   ['Staðfestu hvort rafmagn eða hleðsla fæst %s í rofi', 'Confirm whether power or charging is available %s during a disruption'],
   ['Prófaðu varaafl eða hleðslu %s', 'Test backup power or charging %s']].forEach(function (x) {
    var re = new RegExp('^' + x[0].replace(/[.*+?^${}()|[\]\\]/g, '\\$&').replace('%s', AT) + '(\\.)?$');
    P(re, function (m) { return x[1].replace('%s', at(m[1])) + end(m[2]); });
  });
  /* Rof í gangi: „Hófst sun. 6. des. kl. 14:05. Liðið:“ og lengdin „2 dagar 3 klst. 5 mín.“ */
  P(/^Hófst (.+?)\. Liðið:$/, function (m) { return 'Started ' + date(m[1]) + '. Elapsed:'; });
  P(new RegExp('^(?:' + N + ' (?:dagur|dagar))?(?: ?' + N + ' klst\\.)?(?: ?' + N + ' mín\\.)?$'), function (m) {
    if (m[1] == null && m[2] == null && m[3] == null) return null;
    var o = []; if (m[1] != null) o.push(num(m[1]) + ' ' + pl(m[1], 'day', 'days')); if (m[2] != null) o.push(num(m[2]) + ' h'); if (m[3] != null) o.push(num(m[3]) + ' min');
    return o.join(' ');
  });
  P(/^Tilbúið, staðfest (.+)$/, function (m) { return 'Ready, confirmed ' + date(m[1]); });
  P(/^Til, en ekki skráð á stað: (.+?)\.?$/, function (m) {
    var a = tr(m[1]); if (str(a)) return 'On hand, but not assigned to a place: ' + a.replace(/\.$/, '') + '.';
    var parts = m[1].split(', '), out = [];
    for (var i = 0; i < parts.length; i++) { var x = tr(parts[i]); if (!str(x)) return x; out.push(x); }
    return 'On hand, but not assigned to a place: ' + out.join(', ') + '.';
  });
  /* Listi af þekktum heitum, t.d. heimildir: „Almannavarnir, Rauði krossinn, Mat, ekki opinbert viðmið.“ */
  P(/^((?:[^,.]+, )+[^,.]+)\.?$/, function (m) {
    var s = m[1].replace('Mat, ekki opinbert viðmið', 'Mat§ ekki opinbert viðmið'), parts = s.split(', '), out = [];
    for (var i = 0; i < parts.length; i++) {
      var k = parts[i].replace('§', ','), x = tr(k);
      if (!str(x)) return null;
      out.push(x);
    }
    return out.join(', ') + (/\.$/.test(m[0]) ? '.' : '');
  });
  P(/^(.+), opið blað$/, function (m) { var a = tr(m[1]); return str(a) ? a + ', open sheet' : a; });
  /* Prentblöð og bók: „Tíu atriði fyrst. Prentað úr Viðbúnaðarkerfinu 6. des. 2026. Veldu A4 í prentglugganum.“ */
  P(/^(?:(.+?)\. )?Prentað úr Viðbúnaðarkerfinu (.+?)\.(?: Veldu A4 í prentglugganum\.)?$/, function (m) {
    var a = m[1] ? tr(m[1]) : ''; if (m[1] && !str(a)) return a;
    return (a ? a.replace(/\.$/, '') + '. ' : '') + 'Printed from the preparedness app on ' + date(m[2]) + '.' + (/Veldu A4/.test(m[0]) ? ' Choose A4 in the print dialogue.' : '');
  });
  /* Svör á prentblöðum: „Já. …“ / „Nei. …“ */
  P(/^(Já|Nei)\. ([\s\S]+)$/, function (m) { var a = tr(m[2]); return str(a) ? (m[1] === 'Já' ? 'Yes' : 'No') + '. ' + a : a; });
  /* Prentblöð: „Listinn, staða 6. des. 2026“ og „Þrepið 3 mánuðir, 90 dagar, staða 6. des. 2026. …“ */
  P(/^Listinn, staða (.+)$/, function (m) { return 'Full checklist, status ' + date(m[1]); });
  P(new RegExp('^Þrepið ' + TRE + ', ' + N + ' dag(?:ar|ur), staða (\\d{1,2}\\. [^ .]+\\.?(?: \\d{4})?)\\.(?: ([\\s\\S]+))?$'), function (m) {
    var a = m[4] ? tr(m[4]) : ''; if (m[4] && !str(a)) return a;
    return 'The ' + TIERN[m[1]] + ' tier, ' + num(m[2]) + ' ' + pl(m[2], 'day', 'days') + ', status ' + date(m[3]) + '.' + (a ? ' ' + a : '');
  });
  /* Skjálesaramerki: „Nánar: Neysluvatn í lokuðum ílátum“ */
  P(/^Nánar: (.+)$/, function (m) { var a = tr(m[1]); return str(a) ? 'Details: ' + a : (isUserText(m[1]) ? 'Details: ' + m[1] : a); });
  /* Skjálesaramerki á atriðum: „Staða: …“ og „Staður: …“ (heiti atriðis er grunnlisti eða skráning notandans) */
  function itemName(x) { var a = tr(x); return str(a) ? a : (isUserText(x) ? x : a); }
  P(/^(Staða|Staður): ([\s\S]+)$/, function (m) { var a = itemName(m[2]); return str(a) ? (m[1] === 'Staða' ? 'Status: ' : 'Place: ') + a : a; });
  /* Búnaður á stað (core.js): „Prófað á staðnum: FM-útvarp á rafhlöðum, og annað með sveif … til vara.“ Heitið getur innihaldið kommur. */
  P(/^(Til á staðnum en óprófað|Prófað á staðnum): ([\s\S]+?)\.$/, function (m) {
    var a = itemName(m[2]), h = tr(m[1] + ':');
    return str(a) && str(h) ? h + ' ' + a.replace(/\.$/, '') + '.' : (str(a) ? h : a);
  });
  /* Uppsetning: „Vatn heima þegar rafmagn fer“, „Hiti á „Varahúsið (B)“ þegar rafmagn fer“ */
  P(/^(Vatn|Hiti|Rafmagn eða hleðsla) (heima|á .+?) þegar rafmagn fer$/, function (m) { return t(m[1]) + ' ' + at(m[2]) + ' when the power goes out'; });
  /* Súlur nauðsynja: „Drykkjarvatn: vantar, Varahúsið (B). Ekkert nýtanlegt geymt vatn er á staðnum.“ */
  P(new RegExp('^([^:]+): (vantar|óvíst|óstaðfest|óprófað|þrotið|nær ' + N + ' dögum|dagur ' + N + '|' + N + ' dag(?:ur|ar) eftir)(?:, ' + PL + ')?\\. ([\\s\\S]+)$'), function (m) {
    var a = tr(m[1]), b = tr(m[2]), d = tr(m[7]);
    if (!str(a) || !str(b) || !str(d)) return !str(a) ? a : !str(b) ? b : d;
    return a + ': ' + b + (m[6] ? ', ' + place(m[6]) : '') + '. ' + d;
  });
  /* Síðufótur prentaðra blaða (CSS content): „Yfirferð tvisvar á ári, opið blað, efnisútgáfa 2026-12-06.1“ */
  P(/^(.+?), (opið blað, )?efnisútgáfa (\S+)$/, function (m) { var a = tr(m[1]); return str(a) ? a + (m[2] ? ', open sheet' : '') + ', content version ' + m[3] : a; });
})();
