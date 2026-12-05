"""Ber form táknanna saman við Lucide (lucide-static úr npm, lesið sem texti) og skrifar assets/visuals/lucide_match.json.
Keyrt: python3 -I scripts/lucide_match.py <mappa með .svg úr lucide-static/icons>. Niðurstaðan fylgir verkefninu svo pakkagerðin þurfi ekki safnið."""
import io, json, os, re, sys
A = "assets/visuals/"
sym = json.load(io.open(A + "symbols.json", encoding="utf-8"))
def norm(svg):
    out = []
    for tag, attrs in re.findall(r"<(path|circle|rect|line|polyline|polygon|ellipse)\b([^>]*?)/?>", svg):
        a = dict(re.findall(r'([a-zA-Z][a-zA-Z0-9-]*)="([^"]*)"', attrs))
        for k in ("stroke", "fill", "stroke-width", "stroke-linecap", "stroke-linejoin", "class", "fill-opacity"): a.pop(k, None)
        out.append((tag, tuple(sorted((k, re.sub(r"\s+", " ", v.strip())) for k, v in a.items()))))
    return json.dumps(sorted(out))
luc = {}
for f in sorted(os.listdir(sys.argv[1])):
    if f.endswith(".svg"): luc.setdefault(norm(io.open(os.path.join(sys.argv[1], f), encoding="utf-8").read()), f[:-4])
match = {k: luc.get(norm(v), "") for k, v in sym.items()}
strip = lambda k: re.sub(r"^(obj|action|nav|state|mark|flow|place|people|event|infra|future|level|type|winter|cat|sub)-(\d\d-)?", "", k)
same = sum(1 for k, v in match.items() if v and strip(k) == v)
json.dump({"lucide_version": sys.argv[2] if len(sys.argv) > 2 else "", "match": match}, io.open(A + "lucide_match.json", "w", encoding="utf-8"), ensure_ascii=False, indent=0, sort_keys=True)
print("tákn", len(match), "| eins og í Lucide", sum(1 for v in match.values() if v), "| þar af sama heiti", same, "| finnast ekki", sum(1 for v in match.values() if not v))
