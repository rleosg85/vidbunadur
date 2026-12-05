"""Útgáfa 0.7, seinni hluti: atriðaspjald, talningarröð, leit, Meira, aðgerðir og ræsing. Keyrt einu sinni á src/app.js á eftir fyrri hlutanum."""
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
    return a, s.index('\n  }\n', a) + len('\n  }')

def replace_fn(name, new):
    global s
    a, b = fn_span(name); s = s[:a] + new.strip('\n') + s[b:]

# ---------- Rof: línurnar þar opna flokkinn í talningu eins og áður
rep("needList(ev.pl, span / 86400000)", "needList(ev.pl, span / 86400000, true)")

# ---------- Atriðaspjaldið: staðan fremst í línunni, tenglarnir í sömu línu, tákn atriðisins fremst
replace_fn('itemHtml', """
  function itemHtml(it, st, hl) {
    var r = recOf(it) || VB.blankRec(), mk = VB.markOf(r), open = !!S.open[it.id], id = esc(it.id);
    hl = hl || 'h3';
    function b(v, label) { return '<button type="button" data-act="mark" data-id="' + id + '" data-v="' + v + '" aria-pressed="' + (mk === v) + '">' + esc(label) + '</button>'; }
    return '<article class="item" id="it-' + id + '">' +
      '<div class="item-head">' + itemIcon(it) + '<div><' + hl + ' class="it-n">' + esc(it.n) + '</' + hl + '><p class="meta">' + glyph(st) +
      '<span class="state">' + esc(stateText(it, r, st)) + '</span><span class="qty">' + esc(qtyText(it)) + '</span>' +
      '<span class="b b-t">' + esc(VB.TIERS[it.t - 1].n) + '</span><span class="b b-k">' + esc(it.k) + '</span>' +
      (it.own ? '<span class="b own">Eigið atriði</span>' : '') + '<span class="edb">' + (it.ed ? '<span class="b own">Breytt</span>' : '') + '</span><span class="prb">' + prBadge(it) + '</span>' +
      '<span class="item-acts"><button type="button" class="link more" data-act="toggle" data-id="' + id + '" aria-expanded="' + open + '" aria-controls="d-' + id + '">' + (open ? 'Loka' : 'Nánar og magn') + '</button>' +
      '<button type="button" class="link more" data-act="edit" data-id="' + id + '">Breyta</button></span></p></div></div>' +
      '<div class="marks" role="group" aria-label="Staða: ' + esc(it.n) + '">' + b('m', 'Vantar') + b('p', 'Í vinnslu') + b('h', 'Til') + b('v', VB.TYPES[it.k].done) + '</div>' +
      '<div class="detail" id="d-' + id + '"' + (open ? '' : ' hidden') + '>' + (open ? detailHtml(it) : '') + '</div></article>';
  }
""")

# ---------- Lýsing og viðmið sjást strax. Sannprófun, sönnun, stoð og auðkenni eru einum smelli neðar.
a, b = fn_span('specHtml'); old = s[a:b]
cut1 = "    if (it.v) h += '<div><dt>Sannprófun</dt><dd>' + esc(it.v) + '</dd></div>';"
cut2 = "    return h + '<div><dt>Auðkenni</dt><dd>' + id + '</dd></div></dl>';"
assert old.count(cut1) == 1 and old.count(cut2) == 1
i1, i2 = old.index(cut1), old.index(cut2)
more_body = old[i1:i2 + len(cut2)]
new_spec = old[:i1] + "    return h + '</dl>';\n  }\n" + \
    "  function specMore(it) {\n    var id = esc(it.id), h = '<dl class=\"spec spec-m\">';\n" + more_body + "\n  }"
s = s[:a] + new_spec + s[b:]

rep("""h = '<div class="vb-spec">' + visual.picture(visual.item(it)[1],'vb-detail-art') + '<details><summary>Viðmið, sannprófun og heimildir</summary>' + specHtml(it) + '</details></div>';""",
    """h = '<div class="vb-spec">' + visual.picture(visual.item(it)[1], 'vb-detail-art') + specHtml(it) +
      '<details class="spec-d" data-id="' + id + '"' + (S.ui.spec === it.id ? ' open' : '') + '><summary>Sannprófun og heimildir</summary>' + specMore(it) + '</details></div>';""")
rep("""    h += '<details class="vb-extra" data-id="'+id+'"'+(S.ui.extra===it.id?' open':'')+'><summary>Eigin viðmið og athugasemdir</summary><div class="fields">';""",
    """    /* Opið þegar eitthvað er skráð þar, og á birgðum án viðmiðs: þar ræður vikunotkunin því hve lengi þær duga. */
    var xo = !(S.ui.extraShut && S.ui.extraShut[it.id]) && (S.ui.extra === it.id || own || wk || !!VB.prOf(raw) || !!raw.rv || !!raw.nt || (it.k === 'Birgðir' && !it.q));
    h += '<details class="vb-extra" data-id="' + id + '"' + (xo ? ' open' : '') + '><summary>Eigin viðmið, notkun og athugasemdir</summary><div class="fields">';""")

# ---------- Talningarröð: staðurinn má koma að utan, og táknið situr með heitinu
replace_fn('countRow', """
  function countRow(it, st, place) {
    var id = esc(it.id), a = amounts(it), pl = place || countPlace(), pq = VB.placeQty(a.r);
    return '<div class="crow" id="it-' + id + '">' + glyph(st) + '<label class="cn" for="c-' + id + '"><span class="cn-n">' + itemIcon(it) + esc(it.n) + '</span><span class="qty">' + esc(qtyText(it)) + '</span></label>' +
      '<span class="cq"><input type="number" inputmode="decimal" step="any" min="0" id="c-' + id + '" data-chg="qp" data-id="' + id + '" data-p="' + esc(pl) + '" value="' + (pq[pl] == null ? '' : esc(pq[pl])) + '"><span class="cu">' + esc(a.un) + '</span></span></div>';
  }
""")

# ---------- Leit: það sem passar á lengri þrepum er nefnt
rep("""    var its = items(), hz = horizon(), td = today(), f = S.f, cm = !!S.ui.count, shown = 0, total = 0, groups = {}, h = '';""",
    """    var its = items(), hz = horizon(), td = today(), f = S.f, cm = !!S.ui.count, shown = 0, total = 0, beyond = 0, groups = {}, h = '';""")
rep("""      if (it.t > hz || (cm && !countable(it))) return; total++;
      var st = VB.statusOf(recOf(it), td);
      if (!matches(it, st)) return; shown++;""",
    """      var st = VB.statusOf(recOf(it), td);
      if (it.t > hz) { if (f.q && !cm && matches(it, st)) beyond++; return; }
      if (cm && !countable(it)) return; total++;
      if (!matches(it, st)) return; shown++;""")
rep("""    if (S.ui.bulk && S.ui.bulk.length) h += '<p class="note">' + S.ui.bulk.length + ' atriði voru merkt sem vantar.""",
    """    if (beyond) h += '<p class="note">' + beyond + ' atriði til viðbótar ' + VB.plural(beyond, 'passar', 'passa') + ' við leitina á lengri þrepum. <button type="button" class="link" data-act="hz" data-v="4">Sýna öll þrep</button></p>';
    if (S.ui.bulk && S.ui.bulk.length) h += '<p class="note">' + S.ui.bulk.length + ' atriði voru merkt sem vantar.""")

# ---------- Meira: reglurnar í greiningunni og leyfi fyrir tákn, myndir og letur
rep("""Hún nær til vatns, matar, eldunar, hita, svefnbúnaðar, ljóss, hreinlætis, salernis, bleyja og útvarps. Lyf og heilsa eru ekki reiknuð.</p>' +""",
    """Hún nær til vatns, matar, eldunar, hita, svefnbúnaðar, ljóss, hreinlætis, salernis, bleyja og útvarps. Lyf og heilsa eru ekki reiknuð.</p>' +
      '<p class="prose">Reglurnar eru varfærnar. Það sem er merkt ónothæft telst ekki. Eldsneyti telst aðeins með tæki sem brennir því og er á staðnum. Vatn umfram geymt vatn telst aðeins þegar bólið er staðfest, hreinsun prófuð og afköst mæld á staðnum.</p>' +
      (visual.credits ? '<p class="prose">' + esc(visual.credits) + '</p><details class="vb-guide"><summary>Leyfistextar fyrir tákn og letur</summary><pre class="lic">' + esc(visual.license) + '</pre></details>' : '') +""")

# ---------- Uppfærsla eftir breytingu: greiningin á Stöðunni fylgir með
rep("""  function patchItem(id) {
    var node = byId('it-' + id), it = itemById(id); if (!node || !it) return;""",
    """  function patchItem(id) {
    if (S.view === 'yfirlit') patchNeeds();
    var node = byId('it-' + id), it = itemById(id); if (!node || !it) return;""")

# ---------- Aðgerðir
rep("""    deststock: function() {
      S.t={cat:0,type:'',st:'',pl:'B',q:''};go('til');
    },""",
    """    deststock: function () { S.t = { cat: 0, type: '', st: '', pl: 'B', q: '' }; go('til'); },
    /* Staðan: lína í greiningunni opnar atriðin sem ráða. Ein er opin í einu, svo hvert atriði er aðeins einu sinni á síðunni. */
    need: function (el) {
      var p = el.dataset.p, id = el.dataset.id, key = needKey(p, id);
      S.ui.need = S.ui.need === key ? null : key;
      var sec = byId('need-sec'); if (sec) sec.outerHTML = needsSection();
      var b = byId('nb-' + p + '-' + id); if (b) { b.focus(); b.scrollIntoView({ block: 'nearest' }); }
    },
    needopen: function (el) { S.ui.need = needKey(el.dataset.p, el.dataset.id); S.ui.scrollTo = 'nb-' + el.dataset.p + '-' + el.dataset.id; S.ui.keepScroll = true; go('yfirlit'); },""")
rep("""  var FORM = {
""", """  var FORM = {
    /* Leit af forsíðu: allir flokkar í einum lista. */
    find: function (f) {
      var q = f.elements.q.value.trim(); if (!q) { f.elements.q.focus(); return; }
      S.ui.count = false; S.f = { cat: -1, type: '', st: '', pr: '', q: q.slice(0, 80) }; go('listinn');
    },
""")
rep("""      if (t.classList.contains('vb-extra')) { if (t.open) S.ui.extra=t.dataset.id; else if(S.ui.extra===t.dataset.id) S.ui.extra=null; }""",
    """      if (t.classList.contains('vb-extra')) {
        var shut = S.ui.extraShut = S.ui.extraShut || {};
        if (t.open) { S.ui.extra = t.dataset.id; delete shut[t.dataset.id]; } else { shut[t.dataset.id] = 1; if (S.ui.extra === t.dataset.id) S.ui.extra = null; }
      }
      if (t.classList.contains('spec-d')) { if (t.open) S.ui.spec = t.dataset.id; else if (S.ui.spec === t.dataset.id) S.ui.spec = null; }""")
io.open(P, 'w', encoding='utf-8').write(s)
c = io.open('src/core.js', encoding='utf-8').read()
assert c.count("var VERSION = '0.6';") == 1
io.open('src/core.js', 'w', encoding='utf-8').write(c.replace("var VERSION = '0.6';", "var VERSION = '0.7';"))
print('app.js', len(s))
