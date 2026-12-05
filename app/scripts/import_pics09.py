"""Einnota innflutningur á myndunum 46 sem ChatGPT skilaði með rýni á 0.8 (4. desember 2026).
Keyrt með: python3 -I scripts/import_pics09.py <mappa pakkans> . Pakkinn er lesinn sem gögn og ekkert úr honum er keyrt.
Hver PNG-mynd er afkóðuð, minnkuð í 160 px og kóðuð upp á nýtt sem WebP, svo engin lýsigögn fylgja yfir.
Kortið í assets/visuals/pics09.json segir hvert hver mynd fer. Hvert mark er sannreynt á móti grunnlistanum."""
import csv, io, json, os, struct, sys
from PIL import Image

src, root = sys.argv[1], sys.argv[2]
A = os.path.join(root, "assets", "visuals")
t = io.open(os.path.join(root, "src", "seed.js"), encoding="utf-8").read()
seed = json.JSONDecoder().raw_decode(t[t.index("{", t.index("window.VB_SEED")):])[0]
ids = set(it["id"] for it in seed["items"])
groups = set("%02d:%s" % (int(c), g["id"]) for c, gs in seed["groups"].items() for g in gs)
needs = set(n["id"] for n in seed["needs"]); scen = set(s["id"] for s in seed["scen"])
have = set(f[:-5] for f in os.listdir(os.path.join(A, "pics")) if f.endswith(".webp"))

rows = list(csv.DictReader(io.open(os.path.join(src, "Myndir.csv"), encoding="utf-8-sig")))
assert len(rows) == 46, len(rows)
out = {}
for r in rows:
    key = r["lykill"]
    assert key.replace("-", "").isalnum() and key == key.lower() and len(key) <= 20, key
    assert key not in have or key in out or os.environ.get("VB_REDO"), "lykill er þegar til: " + key
    path = os.path.join(src, "myndir", os.path.basename(r["skra"]))
    b = open(path, "rb").read()
    assert b[:8] == b"\x89PNG\r\n\x1a\n" and struct.unpack(">II", b[16:24]) == (512, 512), key
    im = Image.open(io.BytesIO(b)); assert im.format == "PNG"
    small = im.convert("RGBA").resize((160, 160), Image.LANCZOS)
    clean = Image.frombytes("RGBA", small.size, small.tobytes())
    clean.save(os.path.join(A, "pics", key + ".webp"), "WEBP", quality=80, method=6)
    tg = {"items": [], "groups": [], "needs": [], "places": [], "scen": []}
    for tok in r["a_vid"].split():
        if tok.startswith("naudsyn:"): assert tok[8:] in needs, tok; tg["needs"].append(tok[8:])
        elif tok.startswith("undirflokkur:"):
            _, c, g = tok.split(":"); k = "%02d:%s" % (int(c), g); assert k in groups, tok; tg["groups"].append(k)
        elif tok.startswith("stadur:"): assert tok[7:] in ("A", "B", "C", "BILL", "LAN"), tok; tg["places"].append(tok[7:])
        elif tok.startswith("svidsmynd:"): assert tok[10:] in scen, tok; tg["scen"].append(tok[10:])
        else: assert tok in ids, tok; tg["items"].append(tok)
    out[key] = {k: v for k, v in tg.items() if v}
json.dump(out, io.open(os.path.join(A, "pics09.json"), "w", encoding="utf-8"), ensure_ascii=False, indent=1, sort_keys=True)
print(len(out), "myndir í", os.path.join(A, "pics"), "| mörk:", sum(len(v) for t in out.values() for v in t.values()))
