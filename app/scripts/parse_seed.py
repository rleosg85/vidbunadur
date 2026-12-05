import csv, json, sys, re, collections
src, out = sys.argv[1], sys.argv[2]
rows = []
with open(src, encoding="utf-8-sig", newline="") as f:
    r = csv.DictReader(f)
    cols = r.fieldnames
    for row in r:
        rows.append(row)
print("columns:", cols)
print("rows:", len(rows))
cats = collections.OrderedDict()
tiers = collections.Counter()
types = collections.Counter()
srcs = collections.Counter()
state_defaults = collections.Counter()
for row in rows:
    cats.setdefault(row["Þarfaflokkur"], 0)
    cats[row["Þarfaflokkur"]] += 1
    tiers[row["Þrep"]] += 1
    types[row["Tegund"]] += 1
    for s in row["Heimild eða mat"].split():
        srcs[s] += 1
    state_defaults[(row["Skráningarstaða"], row["Ástand eða sönnun"], row["Aðgengi í sviðsmynd"], row["Viðbúnaður fyrir valda sviðsmynd"])] += 1
print("categories:", len(cats))
for k, v in cats.items(): print("  ", v, k)
print("tiers:", dict(tiers))
print("types:", dict(types))
print("sources:", dict(srcs))
print("default states:", dict(state_defaults))
ids = [row["Auðkenni"] for row in rows]
assert len(ids) == len(set(ids)), "duplicate ids"
bad = [i for i in ids if not re.fullmatch(r"V\d{2}-[1-4]-\d{2}", i)]
print("bad ids:", bad)
nonempty_user = [row["Auðkenni"] for row in rows if any(row[c] for c in ["Raunmagn","Eining raunmagns","Staður","Síðast staðfest"])]
print("rows with prefilled user fields:", nonempty_user)
tier_code = {"72 klst.": 1, "2 vikur": 2, "3 mánuðir": 3, "1 ár+": 4}
cat_order = list(cats.keys())
seed = []
for row in rows:
    i = row["Auðkenni"]
    c = int(i[1:3]); t = int(i[4])
    assert cat_order[c-1] == row["Þarfaflokkur"], (i, row["Þarfaflokkur"])
    assert tier_code[row["Þrep"]] == t, (i, row["Þrep"])
    seed.append({"id": i, "c": c, "t": t, "n": row["Atriði"], "k": row["Tegund"],
                 "m": row["Magnviðmið eða mælieining"], "v": row["Aðstæður á Íslandi og sannprófun"],
                 "s": row["Heimild eða mat"].split()})
json.dump({"categories": cat_order, "items": seed}, open(out, "w", encoding="utf-8"), ensure_ascii=False, indent=0)
print("wrote", out, "items", len(seed))
