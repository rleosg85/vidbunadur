"""Smíðar src/seed.js úr gögnum ChatGPT (CSV + rýni) og viðbótum úr opinberu gátlistunum."""
import json, re, sys
raw = json.load(open("work/seed_raw.json", encoding="utf-8"))
md = open("inbox_zip/01_Heildarryni_v2.md", encoding="utf-8").read()

def table_after(heading_regex, md):
    m = re.search(heading_regex, md, flags=re.M)
    assert m, heading_regex
    rest = md[m.end():]
    lines = []
    started = False
    for ln in rest.split("\n"):
        if ln.startswith("|"):
            started = True
            lines.append(ln)
        elif started:
            break
    rows = [[c.strip() for c in ln.strip().strip("|").split("|")] for ln in lines]
    return rows[0], rows[2:]

# --- flokkar og undirflokkar (kafli 6)
h, rows = table_after(r"^## 6\. Flokkatré", md)
subs = {r[0]: r[1] for r in rows}
cats = []
for i, name in enumerate(raw["categories"], 1):
    assert name in subs, name
    cats.append({"id": i, "n": name, "short": name.split()[0], "sub": subs[name]})

# --- sviðsmyndir (kafli 4): aðalæfing + önnur íslensk tilvik
h1, base = table_after(r"^\*\*Aðalæfing útgáfu 2\.\*\*.*$", md)
h2, other = table_after(r"^Önnur íslensk tilvik.*$", md)
def strip_refs(s):
    return re.sub(r"\s*\[[A-Z, ]+\]", "", s).strip()
scen = []
for i, r in enumerate(base, 1):
    scen.append({"id": "G%d" % i, "g": 1, "n": r[0], "inf": strip_refs(r[1]), "dur": strip_refs(r[2]), "mv": strip_refs(r[3]), "tst": strip_refs(r[4])})
for i, r in enumerate(other, 1):
    scen.append({"id": "S%02d" % i, "g": 2, "n": r[0], "inf": strip_refs(r[1]), "dur": strip_refs(r[2]), "mv": strip_refs(r[3]), "tst": strip_refs(r[4])})

# --- heimildir (kafli 7, aftast)
h3, srows = table_after(r"^### Heimildir, lesnar.*$", md)
sources = []
for code, text in srows:
    links = re.findall(r"\[([^\]]+)\]\((https://[^)]+)\)", text)
    plain = re.sub(r"\[([^\]]+)\]\((https://[^)]+)\)", r"\1", text)
    sources.append({"codes": [c.strip() for c in code.split("·")], "t": plain, "links": [{"t": t, "u": u} for t, u in links]})
# Verkefnaskjöl eigandans styðja ekkert atriði og slóðirnar vísa í einkaskjöl. Þau eiga ekki heima í grunngögnunum.
PRIVATE_HOSTS = ("drive.google.com", "docs.google.com")
sources = [s for s in sources if not any(h in l["u"] for l in s["links"] for h in PRIVATE_HOSTS)]
src_codes = set(c for s in sources for c in s["codes"])
used = set(c for it in raw["items"] for c in it["s"])
print("source codes used but not explained:", sorted(used - src_codes - {"Mat"}))

items = [dict(it) for it in raw["items"]]

# --- viðbætur: atriði sem eru á opinberu gátlistunum (Verum viðbúin / viðlagakassi RK)
#     en vantaði sem sérstök viðmið í lista ChatGPT. Auðkenni með X svo þau rekist ekki á V-röðina.
extra = [
 {"id": "X02-1-01", "c": 2, "t": 1, "k": "Búnaður", "a": 1,
  "n": "Eldunarbúnaður: prímus eða gasgrill, gaskútur og eldfæri",
  "m": "Prófaðar máltíðir á tiltækt gas og eldfæri á vísum stað",
  "v": "Er á gátlista almannavarna og í viðlagakassa Rauða krossins. Elda eina máltíð til prófunar. Prímus og gasgrill eru aðeins notuð úti. Um geymslu á gasi, sjá V11-2-02.",
  "s": ["AV", "RK", "CO"]},
 {"id": "X04-1-01", "c": 4, "t": 1, "k": "Birgðir", "a": 1,
  "n": "Kerti og eldfæri",
  "m": "Fjöldi kerta og eldfæri á vísum stað",
  "v": "Er á gátlista almannavarna. Kerti eru opinn eldur: aldrei án eftirlits, þar sem börn ná ekki til og fjarri brennanlegu efni. Vasaljós er fyrsti kostur.",
  "s": ["AV", "Mat"]},
 {"id": "X02-1-02", "c": 2, "t": 1, "k": "Birgðir", "a": 1,
  "n": "Fóður og nauðsynjar gæludýra",
  "m": "Dagskammtar á hvert dýr",
  "v": "Almannavarnir og Rauði krossinn telja þarfir gæludýra með í heimilisáætlun. Merkja „Á ekki við“ ef engin dýr eru á heimilinu.",
  "s": ["AV", "RK"]},
]
ids = set(it["id"] for it in items)
for e in extra:
    assert e["id"] not in ids
    items.append(e)

# --- vatnsflokkurinn byggður upp: ból, síun, sótthreinsun, eiming, mælingar, geymsla, rekstur
sys.path.insert(0, "scripts")
import water
by_id = {it["id"]: it for it in items}
for iid, (g, meth) in water.EXISTING.items():
    by_id[iid]["g"] = g
    if meth: by_id[iid]["meth"] = meth
gids = [g[0] for g in water.GROUPS]
seen = set(by_id)
for (iid, t, k, g, n, m, v, src, meth) in water.ITEMS:
    assert iid not in seen, iid
    assert re.fullmatch(r"X01-%d-\d{2}" % t, iid), iid
    assert g in gids and k in ("Birgðir", "Búnaður", "Færni", "Áætlun"), iid
    seen.add(iid)
    it = {"id": iid, "c": 1, "t": t, "k": k, "a": 1, "g": g, "n": n, "m": m, "v": v, "s": src}
    if meth: it["meth"] = meth
    items.append(it)
assert all(it.get("g") for it in items if it["c"] == 1)
sources = sources + water.SOURCES
all_codes = set(c for s_ in sources for c in s_["codes"]) | {"Mat"}
for it in items:
    for c in it["s"]: assert c in all_codes, (it["id"], c)
for row in water.REF["rows"]:
    for c in row[3]: assert c in all_codes, row[0]
groups = {"1": [{"id": g, "n": n, "short": sh} for g, n, sh in water.GROUPS]}
ref = {"1": {"title": water.REF["title"], "note": water.REF["note"], "rows": [{"n": r[0], "a": r[1], "l": r[2], "s": r[3]} for r in water.REF["rows"]]}}
items.sort(key=lambda it: (it["c"], it["t"], 0 if it["id"].startswith("V") else 1, it["id"]))
import lists
n_new, extra = lists.apply(items, cats, groups, ref, sources)
import edits_v07
n_new += edits_v07.apply(items, ref, sources, extra)
import edits_v09
n_new += edits_v09.apply(items, ref, sources, extra)
import edits_v10
n_new += edits_v10.apply(items, ref, sources, extra)
import edits_v12
n_new += edits_v12.apply(items, ref, sources, extra)
import edits_v13
n_new += edits_v13.apply(items, ref, sources, extra)
items.sort(key=lambda it: (it["c"], it["t"], it["ix"]))
for nd in extra["needs"]:
    for key in ("all", "alt"):
        for iid in nd.get(key, []):
            it = next(x for x in items if x["id"] == iid)
            assert it["k"] == "Birgðir", iid
assert len(set(it["id"] for it in items)) == len(items)

seed = {"version": "v4+%d" % sum(1 for it in items if it.get("a")), "date": "2026-12-04", "cats": cats, "items": items, "scen": scen, "sources": sources}

def dump_records(arr):
    return "[\n" + ",\n".join(json.dumps(x, ensure_ascii=False, separators=(",", ":")) for x in arr) + "\n]"
out = []
out.append("/* Viðbúnaðarkerfið – viðmiðunargögn. Viðmiðunarlisti v2 frá ChatGPT (135 atriði, V-auðkenni) og viðbætur með X-auðkenni. Engin persónugögn. */")
out.append("window.VB_SEED = {")
out.append('"version": %s,' % json.dumps(seed["version"]))
out.append('"date": %s,' % json.dumps(seed["date"]))
out.append('"cats": ' + dump_records(cats) + ",")
out.append('"items": ' + dump_records(items) + ",")
out.append('"scen": ' + dump_records(scen) + ",")
out.append('"sources": ' + dump_records(sources) + ",")
out.append('"groups": ' + json.dumps(groups, ensure_ascii=False, separators=(",", ":")) + ",")
out.append('"ref": ' + json.dumps(ref, ensure_ascii=False, separators=(",", ":")) + ",")
out.append('"alias": ' + json.dumps(extra["alias"], ensure_ascii=False, separators=(",", ":")) + ",")
out.append('"needs": ' + dump_records(extra["needs"]) + ",")
out.append('"quick": ' + json.dumps(extra["quick"], ensure_ascii=False, separators=(",", ":")) + ",")
out.append('"efni": ' + json.dumps(extra["efni"], ensure_ascii=False, separators=(",", ":")))
out.append("};")
js = "\n".join(out) + "\n"
assert "</script" not in js.lower()
open("src/seed.js", "w", encoding="utf-8").write(js)
print("items:", len(items), "cats:", len(cats), "scen:", len(scen), "sources:", len(sources), "bytes:", len(js.encode("utf-8")))
import collections
print("new from lists:", n_new, dict(collections.Counter(it["c"] for it in items)))
