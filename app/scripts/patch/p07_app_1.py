"""Útgáfa 0.7, fyrri hluti: grunnur, forsíða og nauðsynjar. Keyrt einu sinni á src/app.js (grunnur: útgáfa ChatGPT 0.6.1, yfirfarin lína fyrir línu)."""
import io, re
P = 'src/app.js'; s = io.open(P, encoding='utf-8').read()

def rep(old, new, count=1):
    global s
    assert s.count(old) == count, (s.count(old), old[:90])
    s = s.replace(old, new)

def fn_span(name):
    m = re.search(r'^  function ' + re.escape(name) + r'\(', s, re.M)
    assert m, name
    a = m.start(); line_end = s.index('\n', a); line = s[a:line_end]
    if line.count('{') == line.count('}') and line.rstrip().endswith('}'):
        return a, line_end
    b = s.index('\n  }\n', a) + len('\n  }')
    return a, b

def replace_fn(name, new):
    global s
    a, b = fn_span(name); s = s[:a] + new.strip('\n') + s[b:]

def remove_fn(name):
    global s
    a, b = fn_span(name); s = s[:a].rstrip(' ') + s[b:].lstrip('\n')
    if not s[:a].endswith('\n'): s = s[:a] + '\n' + s[a:]

# ---------- 1. Sjónlagið má vanta án þess að kerfið stöðvist
rep("  var visual = window.VBVisual, icon = visual.icon;\n",
    "  /* Sjónlagið (tákn og myndir) er sér skrá. Ef hún hleðst ekki virkar kerfið áfram án þeirra. */\n"
    "  var visual = window.VBVisual || { sprite: '', nav: {}, credits: '', license: '', icon: function () { return ''; }, picture: function () { return ''; },\n"
    "    cat: function () { return ['', '']; }, sub: function () { return ''; }, item: function () { return ['', '']; }, need: function () { return ['', '']; } };\n"
    "  var icon = visual.icon;\n"
    "  /* Merkið: hæðarmælir með fyllingu, sama mynd og kerfið notar fyrir stöðu. */\n"
    "  var BRAND = '<svg class=\"brand-m\" viewBox=\"0 0 24 24\" aria-hidden=\"true\" focusable=\"false\"><path class=\"bm-f\" d=\"M8.5 12h7v4.5a3.5 3.5 0 0 1-7 0z\"/><rect class=\"bm-t\" x=\"7\" y=\"2.5\" width=\"10\" height=\"19\" rx=\"5\"/></svg>';\n"
    "  var NEED_SHORT = { vatn: 'Vatn', matur: 'Matur', eldun: 'Eldun', hiti: 'Hiti', svefn: 'Svefn', ljos: 'Ljós', hreinl: 'Hreinlæti', salerni: 'Salerni', bleyjur: 'Bleyjur', bod: 'Útvarp' };\n"
    "  var NEED_W = { none: 0, 'short': 0, unknown: 1, untested: 2, ok: 3 };\n"
    "  var ROLE = { store: 'Geymt vatn, talið í lítrum á staðnum', meth: 'Hreinsiaðferðir: ein prófuð á staðnum dugar', src: 'Vatnsból', cap: 'Mæld afköst: annað atriðið staðfest á staðnum dugar',\n"
    "    food: 'Geymslumatur með orkugildi, talinn á staðnum', per: 'Eitt á mann', eq: 'Búnaður: einn á staðnum dugar', fuel: 'Eldsneyti: telst aðeins með tæki sem brennir því',\n"
    "    all: 'Rekstrarvörur: sú sem fyrst þrýtur ræður', cover: 'Margnota lausn í stað rekstrarvöru' };\n")

# ---------- 2. Haus: eigið merki
rep("""'<header class="bar"><div class="bar-in"><a class="brand" href="#heim">' + icon('brand') + 'Viðbúnaðarkerfið</a>' +""",
    """'<header class="bar"><div class="bar-in"><a class="brand" href="#heim">' + BRAND + 'Viðbúnaðarkerfið</a>' +""")

# ---------- 3. Teikning: engin tákn í aðalfyrirsögn, og greiningin fær eigin spjöld í stað lista neðst
rep("""    var title = byId('main').querySelector('h1');
    if (title && S.view !== 'heim') title.insertAdjacentHTML('afterbegin', icon(visual.nav[S.view]));
""", "")
rep("""    if (S.view === 'yfirlit') byId('main').insertAdjacentHTML('beforeend',coreGuide()+splitLab());
""", """    if (S.view === 'yfirlit') byId('main').insertAdjacentHTML('beforeend', splitLab());
""")
rep("""<p>Skráið hvað býðst, hver má ráðstafa því og hvernig má draga boð til baka. Teljið afhent magn þegar viðtakandi staðfestir móttöku.</p>""",
    """<p>Skráðu hvað býðst, hver má ráðstafa því og hvernig boð er dregið til baka. Afhent magn telst þegar viðtakandi staðfestir móttöku.</p>""")

# ---------- 4. Forsíðan
remove_fn('shelf')
remove_fn('coreGuide')
rep("""    h += '<section class="lead"><h1>Það sem er og það sem þarf</h1><p>' + esc(persons() ? groupText(household()) : 'Hópurinn er óskráður.') + ' Þrepið er ' + esc(VB.TIERS[hz - 1].n) + ', ' + ctx().days + ' dagar.</p></section>';
    h += shelf(hv) + coreGuide();
""", """    var ns = nx >= 0 ? steps[nx] : null;
    var nextHtml = ns ? '<h2 id="h-leid">Næsta skref: ' + esc(ns.n.charAt(0).toLowerCase() + ns.n.slice(1)) + '</h2><p>' + esc(ns.t) + '</p><div class="row">' + ns.a.replace('class="btn s"', 'class="btn s p"') + '</div>'
      : '<h2 id="h-leid">Skrefunum sex er lokið á þessu þrepi</h2><p>Lengdu þrepið eða æfðu aftur. Yfirferðardagarnir segja til um hvenær næst þarf að prófa.</p>';
    h += '<section class="lead lead-find"><div><h1>Það sem er og það sem þarf</h1><p>' + esc(persons() ? groupText(household()) : 'Hópurinn er óskráður.') + ' Þrepið er ' + esc(VB.TIERS[hz - 1].n) + ', ' + ctx().days + ' dagar.</p></div>' +
      '<form class="find" data-form="find" role="search"><label for="find-q">Finna atriði í listanum</label><div class="find-r"><input type="search" id="find-q" name="q" autocomplete="off" placeholder="Til dæmis sía eða rafhlöður"><button class="btn p" type="submit">' + icon('action-search') + 'Leita</button></div></form></section>';
""")
rep("""    h += '<section aria-label="Leiðin"><details class="vb-guide"><summary>Leiðin í sex skrefum</summary><ol class="steps guide">' + steps.map(function (x, i) {""",
    """    h += needTubes();
    h += '<section aria-labelledby="h-leid" class="next">' + nextHtml + '<details class="vb-guide"><summary>Öll skrefin sex</summary><ol class="steps guide">' + steps.map(function (x, i) {""")

# ---------- 5. Stöðumerkið er áfram teiknað í stíl: sama mynstur og í rörunum
replace_fn('glyph', """  function glyph(st) { return '<span class="g s-' + st + '" aria-hidden="true"></span>'; }""")

# ---------- 6. Nauðsynjar: súlur á forsíðu, línur með spjaldi á Stöðunni
rep("""    if (x.st === 'untested') return x.id === 'vatn' ? 'afköst óstaðfest' : 'óprófað';""",
    """    if (x.st === 'untested') return x.id === 'vatn' ? 'óstaðfest' : 'óprófað';""")
replace_fn('needList', """
  function needPct(x, H) { return x.st === 'ok' ? 100 : x.days ? Math.max(3, Math.min(100, Math.round(x.days / H * 100))) : 0; }
  function needKey(pid, id) { return pid + '|' + id; }
  /* Atriðin sem ráða mati á einni nauðsyn á einum stað. Það sem hefur viðmið um magn er talið beint á staðinn, annað er merkt á spjaldi. */
  function needPanel(d, pid) {
    var td = today(), h = '';
    VB.needParts(d, items(), rawRec).forEach(function (p) {
      var quick = p.role === 'store' || p.role === 'food' || p.role === 'all' || p.role === 'per' || p.role === 'fuel';
      h += '<h4 class="np-h">' + esc(ROLE[p.role] || '') + '</h4>';
      p.ids.forEach(function (id) {
        var it = itemById(id); if (!it) return;
        var st = VB.statusOf(recOf(it), td);
        h += (quick && it.q) ? countRow(it, st, pid) : itemHtml(it, st, 'h5');
      });
    });
    return h + '<p class="np-f"><button type="button" class="link" data-act="needgo" data-c="' + (d.c || 0) + '" data-p="' + esc(pid) + '">Telja allan flokkinn á þessum stað</button></p>';
  }
  /* plain: línurnar opna flokkinn í talningu, eins og í atviki. Annars opnast spjald með atriðunum sem ráða. */
  function needList(pid, gone, plain) {
    var H = ctx().days, p = esc(pid);
    return '<ul class="needs">' + needRows(pid).map(function (x) {
      var d = needDef(x.id), id = esc(x.id), open = !plain && S.ui.need === needKey(pid, x.id);
      var inner = '<span class="need-n">' + icon(visual.need(x.id)[0]) + esc(x.n) + '</span><span class="need-bar" aria-hidden="true"><span style="width:' + needPct(x, H) + '%"></span></span>' +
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
    if (!rows.length) return '';
    return '<section aria-labelledby="h-nt"><div class="sec-h"><h2 id="h-nt">Nauðsynjarnar</h2><p class="hint">Hve lengi hver þeirra dugar af ' + H + ' dögum' + (many ? ', á þeim stað þar sem hún stendur verst' : '') + '. Veldu súlu til að sjá atriðin sem ráða og telja þau.</p></div><div class="ntubes">' +
      rows.map(function (w) {
        var x = w.x, v = visual.need(x.id), pct = needPct(x, H), tag = needTag(x, H), nm = NEED_SHORT[x.id] || x.n;
        return '<button type="button" class="ntube n-' + x.st + '" data-act="needopen" data-id="' + esc(x.id) + '" data-p="' + esc(w.p.id) + '" aria-label="' + esc(x.n + ': ' + tag + (many ? ', ' + w.p.n : '') + '. ' + x.t) + '">' +
          '<span class="tube" aria-hidden="true"><span class="seg" style="flex-grow:' + pct + '"></span><span class="seg-e" style="flex-grow:' + (100 - pct) + '"></span></span>' +
          (visual.picture(v[1], 'ntube-p') || '<span class="ntube-p ntube-i">' + icon(v[0]) + '</span>') +
          '<span class="ntube-n">' + esc(nm) + '</span><span class="ntube-d">' + esc(tag) + '</span>' + (many ? '<span class="ntube-w">' + esc(w.p.n) + '</span>' : '') + '</button>';
      }).join('') + '</div></section>';
  }
""")
replace_fn('needsSection', """
  function needsSection() {
    var hz = horizon(), H = ctx().days, sp = stayPlaces();
    if (!persons() || !sp.length) return '';
    return '<section aria-labelledby="h-n" id="need-sec"><div class="sec-h"><h2 id="h-n">Hve lengi dugar hver nauðsyn?</h2><p class="hint">Þrepið ' + esc(VB.TIERS[hz - 1].n) + ', ' + H + ' dagar. Hver staður er metinn eins og allur hópurinn dvelji þar, og aðeins það sem er talið og skráð á staðinn telst með. Veldu línu til að sjá atriðin sem ráða og telja þau.</p></div>' +
      '<div class="need-ps">' + sp.map(function (p) { return '<div class="need-p"><h3>' + esc(p.n) + '</h3>' + needList(p.id) + '</div>'; }).join('') + '</div>' +
      '<p class="hint need-note">Heilsa, umönnun og hver getur leyst hvern af fá ekki dagatölu og þarf að meta sér. Eldun og hiti eru metin hvort í sínu lagi, en sami viðarforði nýtist aðeins einu sinni.</p></section>';
  }
""")
rep("""    h += '<section class="lead"><h1>' + esc(lead.h) + '</h1><p>' + esc(lead.p) + '</p>' + (lead.a ? '<p class="row" style="margin-top:14px">' + lead.a + '</p>' : '') + '</section>';
    h += needsSection();""",
    """    h += '<section class="lead" id="need-lead"><h1>' + esc(lead.h) + '</h1><p>' + esc(lead.p) + '</p>' + (lead.a ? '<div class="row" style="margin-top:14px">' + lead.a + '</div>' : '') + '</section>';
    h += needsSection();""")
io.open(P, 'w', encoding='utf-8').write(s)
print('app.js', len(s))
