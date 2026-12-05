"""Einnota innflutningur á upprunaskrá táknanna sem ChatGPT skilaði með rýni á 0.8 (uppruni/Takn.csv).
Keyrt með: python3 -I scripts/import_takn09.py <mappa pakkans> . Skráin er lesin sem gögn.
Úttak: assets/visuals/takn_uppruni.json, heiti -> [uppruni, frumheiti]. Hvert heiti þarf að vera til í symbols.json og öfugt."""
import csv, io, json, os, sys
src, root = sys.argv[1], sys.argv[2]
A = os.path.join(root, "assets", "visuals")
syms = json.load(io.open(os.path.join(A, "symbols.json"), encoding="utf-8"))
rows = list(csv.DictReader(io.open(os.path.join(src, "uppruni", "Takn.csv"), encoding="utf-8-sig")))
print("dálkar:", list(rows[0].keys()), "| raðir:", len(rows))
out, kinds = {}, {}
for r in rows:
    k = r["heiti"].strip()
    assert k in syms and k not in out, k
    u, f = r["uppruni"].strip(), r["frumheiti"].strip()
    assert len(u) <= 80 and len(f) <= 60 and "<" not in u + f, k
    out[k] = [u, f]; kinds[u] = kinds.get(u, 0) + 1
assert set(out) == set(syms), sorted(set(syms) - set(out))[:5]
json.dump(out, io.open(os.path.join(A, "takn_uppruni.json"), "w", encoding="utf-8"), ensure_ascii=False, indent=0, sort_keys=True)
print(kinds)
