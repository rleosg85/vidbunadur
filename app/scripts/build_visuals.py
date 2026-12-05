"""Smíðar src/visuals.js (tákn og myndir) og src/font.css (letrið) úr assets/.
Gögnin í assets/visuals komu úr útgáfu ChatGPT 0.6.1 og voru hreinsuð með scripts/import_visuals.py.
Myndirnar 46 sem bættust við í 0.9 komu með rýni ChatGPT á 0.8 og voru fluttar inn með scripts/import_pics09.py.
Kóðinn sem hér er skrifaður í visuals.js er skrifaður hér, ekki tekinn úr þeirri skrá."""
import base64, io, json, os, re

A = "assets/visuals"
maps = json.load(io.open(os.path.join(A, "maps.json"), encoding="utf-8"))
symbols = json.load(io.open(os.path.join(A, "symbols.json"), encoding="utf-8"))
lucide = io.open(os.path.join(A, "LUCIDE_LICENSE.txt"), encoding="utf-8").read().strip()
ofl = io.open("assets/font/OFL.txt", encoding="utf-8").read().strip()

# Nauðsynjarnar tíu: [tákn, mynd]. Mynd vantar fyrir salerni, þar er táknið notað.
NEEDS = {
    "vatn": ["cat-01", "water"], "matur": ["cat-02", "food"], "eldun": ["obj-cooking-pot", "pot"], "hiti": ["obj-heater", "shelter"],
    "svefn": ["obj-sleeping-bag", "sleeping-bag"], "ljos": ["obj-lantern", "power"], "hreinl": ["obj-soap-bar", "hygiene"],
    "salerni": ["obj-toilet", ""], "bleyjur": ["sub-09-bleyj", "diaper"], "bod": ["obj-radio", "radio"],
}
# Atriði sem bættust við eftir að táknakortið var gert.
EXTRA_ICONS = {"X03-steinolia": ["obj-fuel", ""]}
# Staðir: [tákn, mynd]. Sviðsmyndir, þrep og tegundir: tákn.
PLACES = {"A": ["place-a", "shelter"], "B": ["place-b", "house-b"], "BILL": ["place-car", "transport"], "C": ["place-c", ""], "LAN": ["people-shared", "households"]}
SCEN = {"G1": "infra-power", "G2": "obj-shield", "G3": "obj-mountain-snow", "G4": "winter-build", "S01": "obj-cloud-snow", "S02": "infra-heat",
        "S03": "obj-mountain", "S04": "obj-cloud-fog", "S05": "obj-triangle-alert", "S06": "infra-water", "S07": "obj-cloud-rain", "S08": "infra-payment",
        "S09": "obj-heart-pulse", "S10": "infra-freight", "S11": "obj-home-shield"}
TIERS = ["level-72h", "level-14d", "level-90d", "level-1y"]
TYPES = {"Birgðir": "type-stock", "Búnaður": "type-equipment", "Færni": "type-skill", "Áætlun": "type-plan"}
PEOPLE = {"ad": "people-adult", "ch": "people-child"}
# Myndir á fleiri atriði: aðeins þar sem heiti atriðisins nefnir hlutinn sem myndin sýnir. (regluleg segð á heiti, mynd)
PIC_RULES = [
    (r"höfuðljós", "headlamp"), (r"vasaljós", "flashlight"), (r"\bkerti\b|kerti og", "candle"), (r"\blukt|olíulamp", "power"),
    (r"hleðslubank|rafhlöðubank", "powerbank"), (r"sólarsell|sólarraf|sólarhleðslutæki|sólarljós", "solar"), (r"\brafstöð", "generator"),
    (r"útvarp|stuttbylgjuviðtæki", "radio"), (r"talstöð|handstöð", "handheld"), (r"áttavit", "compass"),
    (r"svefnpok", "sleeping-bag"), (r"ullarteppi|\bteppi\b", "blanket"), (r"hitamæl", "thermometer"),
    (r"bakpok|burðartask|viðlagatask|neyðartask", "backpack"), (r"skyndihjálpartask|sjúkratask|sjúkrakass", "health"),
    (r"\bsápa\b|handsáp", "hygiene"), (r"bleyj", "diaper"), (r"\bpel(i|ar)\b|ungbarnablanda", "baby-bottle"), (r"bílstól", "car-seat"),
    (r"slökkvitæki", "fire"), (r"hrísgrjón", "rice"), (r"\bsultu?r?\b", "jam"), (r"\bpottur|þrýstipott|suðupott", "pot"),
    (r"ferðasía|vatnssía|síuhylki|kolasía", "filter"), (r"neysluvatn|vatnsbrús|matvælahæfir brúsar", "water"),
    (r"\bfræ\b|fræsafn|útsæði", "seeds"), (r"skilríki|vegabréf", "documents"), (r"verkfærataska|grunnverkfæri|handverkfæri", "tools"),
]
# Heitið nefnir hlutinn, en atriðið fjallar um annað (kerti í vél, teppi fyrir glugga, kassi undir útvarp). Þau fá ekki mynd.
PIC_SKIP = {"X08-bilvarahlutir", "X14-motorvarahlutir", "X03-eittrymi", "X08-bilneydarbunadur", "X14-batabunadur", "X09-hjalpartaeki", "X09-koppur",
            "X10-rafsuda", "X15-hljodoglykt", "X15-oryggisrymi", "X04-malmkassi", "X07-tidnitafla", "X02-hnetur", "X02-girding", "X14-aflakassi", "X04-hljodogljos",
            # Úr rýni ChatGPT á 0.8: varapakkning sýndi heilan pott, þrýstipottur venjulegan pott, bleyjufata bleyju og bílatalstöð handstöð.
            "X02-nidurpakkning", "X02-thrystipottur", "X09-bleyjufata", "X07-bilastod"}
# Myndirnar 46 úr 0.9: kortið segir hvert hver þeirra fer. Undirflokkar og sviðsmyndir fá mynd við heiti sitt, sem stendur alltaf með.
P09 = json.load(io.open(os.path.join(A, "pics09.json"), encoding="utf-8"))
GPICS, SCENP = {}, {}
NAV = {"gat": "obj-list-checks", "bok": "obj-book-open", "heim": "obj-house", "til": "nav-stock", "listinn": "nav-list", "yfirlit": "nav-overview", "rof": "nav-outage",
       "netid": "nav-network", "vetur": "nav-winter", "meira": "nav-more"}

for k, v in EXTRA_ICONS.items():
    assert k not in maps["icons"], k
    maps["icons"][k] = v
for pic, tg in sorted(P09.items()):
    for iid in tg.get("items", []): maps["icons"][iid] = [maps["icons"][iid][0], pic]
    for g in tg.get("groups", []): assert g in maps["groups"] and g not in GPICS, g; GPICS[g] = pic
    for nid in tg.get("needs", []): NEEDS[nid] = [NEEDS[nid][0], pic]
    for pid in tg.get("places", []): PLACES[pid] = [PLACES[pid][0], pic]
    for sid in tg.get("scen", []): assert sid in SCEN and sid not in SCENP, sid; SCENP[sid] = pic
# Heiti atriðanna koma úr grunnlistanum. Þau eru aðeins lesin hér til að velja mynd.
_t = io.open("src/seed.js", encoding="utf-8").read()
_seed = json.JSONDecoder().raw_decode(_t[_t.index("{", _t.index("window.VB_SEED")):])[0]
added = []
for it in _seed["items"]:
    v = maps["icons"].get(it["id"])
    if not v or v[1] or it["id"] in PIC_SKIP: continue
    for rx, pic in PIC_RULES:
        if re.search(rx, it["n"], re.I):
            maps["icons"][it["id"]] = [v[0], pic]; added.append((pic, it["id"], it["n"])); break
pics = {}
for f in sorted(os.listdir(os.path.join(A, "pics"))):
    if f.endswith(".webp"):
        pics[f[:-5]] = base64.b64encode(open(os.path.join(A, "pics", f), "rb").read()).decode("ascii")
for k, v in list(NEEDS.items()) + list(maps["cats"].items()) + list(maps["icons"].items()):
    assert v[0] in symbols, (k, v)
    assert v[1] == "" or v[1] in pics, (k, v)
for v in list(maps["groups"].values()) + list(NAV.values()) + list(SCEN.values()) + TIERS + list(TYPES.values()) + list(PEOPLE.values()):
    assert v in symbols, v
for k, v in PLACES.items():
    assert v[0] in symbols and (v[1] == "" or v[1] in pics), (k, v)
assert set(SCEN) == set(x["id"] for x in _seed["scen"]), "sviðsmynd án tákns"
for pic, iid, n in added: assert pic in pics, pic
for pic in P09: assert pic in pics, pic
for iid in PIC_SKIP: assert not maps["icons"].get(iid, ["", ""])[1], iid
assert set(SCENP) == set(SCEN), "sviðsmynd án myndar"
N_NEW = len(P09); N_OLD = len(pics) - N_NEW

# Sama form undir fleiri en einu heiti er geymt einu sinni. Hin heitin vísa á það.
canon, alias = {}, {}
for k in sorted(symbols, key=lambda k: (0 if k.startswith("obj-") else 1, k)):
    body = symbols[k]
    if body in canon: alias[k] = canon[body]
    else: canon[body] = k
symbols = {k: v for k, v in symbols.items() if k not in alias}

sprite = "".join('<symbol id="vb-%s" viewBox="0 0 24 24">%s</symbol>' % (k, symbols[k]) for k in sorted(symbols))
assert "'" not in sprite and "\\" not in sprite and "</script" not in sprite.lower()
css = "".join(".vb-p-%s{background-image:url(data:image/webp;base64,%s)}" % (k, v) for k, v in pics.items())
J = lambda o: json.dumps(o, ensure_ascii=False, separators=(",", ":"), sort_keys=True)
# Tölurnar um táknin eru úr uppruni/Takn.csv sem ChatGPT skilaði með rýni á 0.8: 433 heiti úr Lucide 1.8.0 og 75 teiknuð fyrir verkefnið.
credits = ("Táknin eru línutákn undir 508 heitum: 433 eru úr táknasafninu Lucide 1.8.0 (ISC-leyfi), sum með breyttu heiti, og 75 voru teiknuð fyrir verkefnið í sama stíl. "
           "Myndirnar eru %d: %d fylgdu útgáfu 0.6.1 frá ChatGPT og %d bættust við í útgáfu 0.9. Þær voru allar búnar til með myndgerð OpenAI fyrir þetta verkefni. "
           "Þeim fylgir ekkert opið leyfi og eigandi kerfisins ræður endurnotkun þeirra. Letrið er Atkinson Hyperlegible Next (SIL Open Font License 1.1). "
           "Allt fylgir kerfinu og ekkert er sótt af netinu.") % (len(pics), N_OLD, N_NEW)
license_text = "TÁKN: LUCIDE\n\n" + lucide + "\n\n\nLETUR: ATKINSON HYPERLEGIBLE NEXT\n\n" + ofl

js = """/* Viðbúnaðarkerfið – sjónlag: tákn, myndir og leyfistextar. Smíðað af scripts/build_visuals.py úr assets/visuals.
   Engin persónugögn. Ekkert er sótt af netinu. Leyfistextar táknasafnsins Lucide og letursins eru í breytunni LICENSE hér að neðan. */
window.VBVisual = (function () {
  'use strict';
  var ICONS = %(icons)s;
  var GROUPS = %(groups)s;
  var CATS = %(cats)s;
  var NEEDS = %(needs)s;
  var NAV = %(nav)s;
  var PLACES = %(places)s, SCEN = %(scen)s, TIERS = %(tiers)s, TYPES = %(types)s, PEOPLE = %(people)s;
  var GPICS = %(gpics)s, SCENP = %(scenp)s;
  var ALIAS = %(alias)s;
  var SYMBOLS = '%(sprite)s';
  var PICS = %(picnames)s;
  var PIC_CSS = '%(css)s';
  var CREDITS = %(credits)s;
  var LICENSE = %(license)s;

  var known = {}, seed = {}, re = /id="vb-([a-z0-9-]+)"/g, m;
  while ((m = re.exec(SYMBOLS))) known[m[1]] = 1;
  ((window.VB_SEED && window.VB_SEED.items) || []).forEach(function (it) { seed[it.id] = it; });
  try {
    var st = document.createElement('style');
    st.id = 'vb-pics'; st.textContent = PIC_CSS;
    document.head.appendChild(st);
  } catch (e) { /* án mynda virkar allt annað */ }

  function pad(c) { c = String(c); return c.length < 2 ? '0' + c : c; }
  function key(k) { return known[k] === 1 ? k : (ALIAS[k] && known[ALIAS[k]] === 1 ? ALIAS[k] : ''); }
  function has(k) { return key(k) !== ''; }
  function icon(k) { return '<svg aria-hidden="true" focusable="false" class="vb-i"><use href="#vb-' + (key(k) || 'obj-box') + '"></use></svg>'; }
  /* Mynd sem bakgrunnur: vafrinn afkóðar hverja mynd einu sinni þótt hún sé teiknuð oft. */
  function picture(k, cls) { return PICS.indexOf(k) >= 0 ? '<span class="vb-p vb-p-' + k + (cls ? ' ' + cls : '') + '" aria-hidden="true"></span>' : ''; }
  function cat(c) { return CATS[c] || ['obj-box', '']; }
  function sub(c, g) { return GROUPS[pad(c) + ':' + g] || cat(c)[0]; }
  /* Mynd undirflokks, ef hún er til. Heitið stendur alltaf með henni. */
  function subPic(c, g) { return GPICS[pad(c) + ':' + g] || ''; }
  /* Atriði sem notandinn hefur breytt eða búið til fær tákn undirflokksins: myndin á við upprunalega textann. */
  function item(it) {
    var o = seed[it.id];
    if (o && ICONS[it.id] && o.n === it.n && o.g === it.g && o.c === it.c && o.k === it.k) return ICONS[it.id];
    return [sub(it.c, it.g), ''];
  }
  function need(id) { return NEEDS[id] || ['obj-box', '']; }
  function place(id) { return PLACES[id] || ['place-custom', '']; }
  return {
    sprite: '<svg width="0" height="0" class="vb-defs" aria-hidden="true" focusable="false"><defs>' + SYMBOLS + '</defs></svg>',
    nav: NAV, icon: icon, picture: picture, cat: cat, sub: sub, subPic: subPic, item: item, need: need, place: place, has: has,
    scen: SCEN, scenPic: SCENP, tiers: TIERS, types: TYPES, people: PEOPLE,
    credits: CREDITS, license: LICENSE, count: { symbols: Object.keys(known).length + Object.keys(ALIAS).length, shapes: Object.keys(known).length, pictures: PICS.length }
  };
})();
""" % {"icons": J(maps["icons"]), "groups": J(maps["groups"]), "cats": J(maps["cats"]), "needs": J(NEEDS), "nav": J(NAV), "sprite": sprite,
       "picnames": J(sorted(pics)), "css": css, "places": J(PLACES), "scen": J(SCEN), "gpics": J(GPICS), "scenp": J(SCENP), "tiers": J(TIERS), "types": J(TYPES), "people": J(PEOPLE), "alias": J(alias), "credits": J(credits), "license": J(license_text)}
assert "</script" not in js.lower()
io.open("src/visuals.js", "w", encoding="utf-8").write(js)

font = base64.b64encode(open("assets/font/atkinson-hyperlegible-next-latin-wght-normal.woff2", "rb").read()).decode("ascii")
font_css = ("/* Letur: Atkinson Hyperlegible Next, breytilegt, latneskt stafasett. Copyright 2020-2024 The Atkinson Hyperlegible Next Project Authors.\n"
            "   SIL Open Font License 1.1. Leyfistextinn fylgir í visuals.js og birtist undir Meira. Letrið fylgir kerfinu og er ekki sótt af netinu. */\n"
            "@font-face{font-family:\"Atkinson Hyperlegible Next\";font-style:normal;font-weight:200 800;font-display:swap;"
            "src:url(data:font/woff2;base64," + font + ") format(\"woff2\")}\n")
assert "</style" not in font_css.lower()
io.open("src/font.css", "w", encoding="utf-8").write(font_css)
print("visuals.js %d bæti | form %d, heiti %d | myndir %d | font.css %d bæti" % (len(js.encode("utf-8")), len(symbols), len(symbols) + len(alias), len(pics), len(font_css)))
print("atriði með mynd: %d (þar af %d ný eftir heiti)" % (sum(1 for v in maps["icons"].values() if v[1]), len(added)))
if os.environ.get("VB_SHOW"):
    for pic, iid, n in sorted(added): print("   %-13s %-22s %s" % (pic, iid, n[:80]))
