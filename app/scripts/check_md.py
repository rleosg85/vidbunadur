import re, json, sys
md = open(sys.argv[1], encoding="utf-8").read()
seed = json.load(open(sys.argv[2], encoding="utf-8"))
rows = re.findall(r"^\| (V\d{2}-\d-\d{2}) \| ([^|]+) \| ([^|]+) \| ([^|]+) \| ([^|]+) \| ([^|]+) \| ([^|]+) \|$", md, flags=re.M)
print("md rows:", len(rows))
by = {r[0]: r for r in rows}
diff = 0
for it in seed["items"]:
    r = by.get(it["id"])
    if not r: print("missing in md:", it["id"]); diff += 1; continue
    name, typ, m, v, s = r[2].strip(), r[3].strip(), r[4].strip(), r[5].strip(), r[6].strip()
    if (name, typ, m, v, s) != (it["n"], it["k"], it["m"], it["v"], " ".join(it["s"])):
        diff += 1
        print("DIFF", it["id"])
        for a, b in [(name, it["n"]), (typ, it["k"]), (m, it["m"]), (v, it["v"]), (s, " ".join(it["s"]))]:
            if a != b: print("   md :", a); print("   csv:", b)
print("differences:", diff)
