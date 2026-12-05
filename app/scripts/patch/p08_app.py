"""Útgáfa 0.8: sjónræn yfirferð. Nýtt merki, myndreitir á atriðum, myndir á flokkum, stöðum og nauðsynjum, hópurinn sem myndtákn,
tákn á þrepum, tegundum og sviðsmyndum. Keyrt einu sinni á src/app.js (útgáfa 0.7)."""
import io, re
P = 'src/app.js'; s = io.open(P, encoding='utf-8').read()

def rep(old, new, count=1):
    global s
    assert s.count(old) == count, (s.count(old), old[:90])
    s = s.replace(old, new)

# ---------- Sjónlagið má enn vanta
rep("""    cat: function () { return ['', '']; }, sub: function () { return ''; }, item: function () { return ['', '']; }, need: function () { return ['', '']; } };""",
    """    cat: function () { return ['', '']; }, sub: function () { return ''; }, item: function () { return ['', '']; }, need: function () { return ['', '']; },
    place: function () { return ['', '']; }, scen: {}, tiers: [], types: {}, people: {} };""")

# ---------- Merkið: hús með hæðarmæli
a = s.index("  /* Merkið: hæðarmælir með fyllingu"); b = s.index("\n", s.index("  var BRAND = ", a)) + 1
s = s[:a] + """  /* Merkið: hús með hæðarmæli. Fyllingin er það sem er, strikið fyrir ofan hana er það sem þarf. */
  var BRAND = '<svg class="brand-m" viewBox="0 0 24 24" aria-hidden="true" focusable="false"><path class="bm-f" d="M3.9 13.6h16.2v5.6a1.5 1.5 0 0 1-1.5 1.5H5.4a1.5 1.5 0 0 1-1.5-1.5z"/><path class="bm-l" d="M8.6 10.1h6.8"/><path class="bm-t" d="M3.9 10.9 12 3.5l8.1 7.4v8.3a1.5 1.5 0 0 1-1.5 1.5H5.4a1.5 1.5 0 0 1-1.5-1.5z"/></svg>';
""" + s[b:]

# ---------- Hjálparföll: myndreitur, tákn tegundar og þreps, mynd staðar, hópurinn sem myndtákn
rep("""  function itemIcon(it) { return icon(visual.item(it)[0]); }""",
    """  function itemIcon(it) { return icon(visual.item(it)[0]); }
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
    return '<p class="iso" aria-hidden="true">' + o + '</p>';
  }""")

# ---------- Haus: tákn á þrepunum
rep("""      VB.TIERS.map(function (t) { return '<button type="button" data-act="hz" data-v="' + t.id + '">' + esc(t.n) + '</button>'; }).join('') +""",
    """      VB.TIERS.map(function (t) { return '<button type="button" data-act="hz" data-v="' + t.id + '">' + tierIcon(t.id) + esc(t.n) + '</button>'; }).join('') +""")

# ---------- Forsíða: hópurinn sem myndtákn ofan við textann
rep("""    h += '<section class="lead lead-find"><div><h1>Það sem er og það sem þarf</h1><p>' + esc(persons() ? groupText(household()) : 'Hópurinn er óskráður.')""",
    """    h += '<section class="lead lead-find"><div><h1>Það sem er og það sem þarf</h1>' + (persons() ? isotype(household()) : '') + '<p>' + esc(persons() ? groupText(household()) : 'Hópurinn er óskráður.')""")

# ---------- Atriði: myndreitur fremst, staðan í línunni án merkis, tákn á þrepi og tegund
rep("""      '<div class="item-head">' + itemIcon(it) + '<div><' + hl + ' class="it-n">' + esc(it.n) + '</' + hl + '><p class="meta">' + glyph(st) +
      '<span class="state">' + esc(stateText(it, r, st)) + '</span><span class="qty">' + esc(qtyText(it)) + '</span>' +
      '<span class="b b-t">' + esc(VB.TIERS[it.t - 1].n) + '</span><span class="b b-k">' + esc(it.k) + '</span>' +""",
    """      '<div class="item-head">' + tile(it, st) + '<div><' + hl + ' class="it-n">' + esc(it.n) + '</' + hl + '><p class="meta">' +
      '<span class="state">' + esc(stateText(it, r, st)) + '</span><span class="qty">' + esc(qtyText(it)) + '</span>' +
      '<span class="b b-t">' + tierIcon(it.t) + esc(VB.TIERS[it.t - 1].n) + '</span><span class="b b-k">' + typeIcon(it.k) + esc(it.k) + '</span>' +""")
rep("""    return '<div class="crow" id="it-' + id + '">' + glyph(st) + '<label class="cn" for="c-' + id + '"><span class="cn-n">' + itemIcon(it) + esc(it.n) + '</span>""",
    """    return '<div class="crow" id="it-' + id + '">' + tile(it, st) + '<label class="cn" for="c-' + id + '"><span class="cn-n">' + esc(it.n) + '</span>""")
rep("""    return '<div class="trow" id="til-' + id + '">' + glyph(x.st) + '<div class="tn"><button type="button" class="tn-b" data-act="tilopen" data-id="' + id + '" aria-expanded="false">' + itemIcon(it) + esc(it.n) + '</button>' +""",
    """    return '<div class="trow" id="til-' + id + '">' + tile(it, x.st) + '<div class="tn"><button type="button" class="tn-b" data-act="tilopen" data-id="' + id + '" aria-expanded="false">' + esc(it.n) + '</button>' +""")
rep("""      rows.map(function (it) { return '<div class="trow">' + glyph('gap') + '<div class="tn">""", """      rows.map(function (it) { return '<div class="trow">' + tile(it, 'gap') + '<div class="tn">""")
rep("""        return '<li><button type="button" data-act="goto" data-id="' + esc(r.it.id) + '">' + glyph(r.st) + '<span><span class="t">'""",
    """        return '<li><button type="button" data-act="goto" data-id="' + esc(r.it.id) + '">' + tile(r.it, r.st) + '<span><span class="t">'""")

# ---------- Flokkar, staðir og nauðsynjar með mynd
rep("""<h2 id="c-' + c.id + '">' + sectionIcon(c.id) + esc(c.n) + '</h2>""", """<h2 id="c-' + c.id + '">' + catArt(c.id, 'h-art') + esc(c.n) + '</h2>""")
rep("""<h3 class="sub" id="tc-' + c.id + '">' + esc(c.n) + ' <span class="hint">'""", """<h3 class="sub" id="tc-' + c.id + '">' + catArt(c.id, 'h-art s') + esc(c.n) + ' <span class="hint">'""")
rep("""'<div class="need-p"><h3>' + esc(p.n) + '</h3>' + needList(p.id) + '</div>'""", """'<div class="need-p"><h3>' + placeArt(p.id, 'h-art s') + esc(p.n) + '</h3>' + needList(p.id) + '</div>'""")
rep("""      var inner = '<span class="need-n">' + icon(visual.need(x.id)[0]) + esc(x.n) + '</span>""",
    """      var nv = visual.need(x.id), inner = '<span class="need-n">' + (visual.picture(nv[1], 'need-art') || icon(nv[0])) + '<span>' + esc(x.n) + '</span></span>""")
rep("""<span class="gl">' + sectionIcon(c.id) + esc(c.short) + '</span><span class="gn">' + k.ready + '/' + app + '</span></button>';""",
    """<span class="gl">' + catArt(c.id, 'gl-art') + '<span>' + esc(c.short) + '</span></span><span class="gn">' + k.ready + '/' + app + '</span></button>';""")

# ---------- Sviðsmyndir með tákni
rep("""        return '<li id="sc-' + s.id + '"><h3>' + esc(s.n) + '</h3><dl>""", """        return '<li id="sc-' + s.id + '"><h3>' + (visual.scen[s.id] ? icon(visual.scen[s.id]) : '') + esc(s.n) + '</h3><dl>""")

# ---------- Til, tómt: mynd með fyrsta skrefinu
rep("""    if (!all.length) return h + '<p class="prose">Ekkert er merkt enn. Opnaðu Listann, merktu það sem þú átt eða hefur aðgang að, og það birtist hér.</p>""",
    """    if (!all.length) return h + '<p class="prose empty">' + visual.picture('backpack', 'empty-art') + '<span>Ekkert er merkt enn. Opnaðu Listann, merktu það sem þú átt eða hefur aðgang að, og það birtist hér.</span></p>""")

# ---------- Meira: merkið og útgáfan
rep("""<h2 id="h-um">Um kerfið</h2></div>' +""", """<h2 id="h-um">Um kerfið</h2></div><div class="colophon">' + BRAND + '<div><strong>Viðbúnaðarkerfið</strong><span>Það sem er og það sem þarf</span></div></div>' +""")
io.open(P, 'w', encoding='utf-8').write(s)
c = io.open('src/core.js', encoding='utf-8').read()
assert c.count("var VERSION = '0.7';") == 1
io.open('src/core.js', 'w', encoding='utf-8').write(c.replace("var VERSION = '0.7';", "var VERSION = '0.8';"))
print('app.js', len(s))
