"""Les sjónlag úr skrá frá ChatGPT (v0.6.1) og skrifar hreinsuð gögn í assets/visuals.
Skráin er ótraust: aðeins gögn eru tekin (táknakort, teikniskipanir og myndir), enginn kóði.
Keyrt einu sinni: python3 -I scripts/import_visuals.py <src-visuals.js> <úttaksmappa>"""
import base64, io, json, os, re, sys
from PIL import Image

SRC, OUT = sys.argv[1], sys.argv[2]
t = io.open(SRC, encoding="utf-8").read()
KEY = re.compile(r"^[a-z0-9]+(?:-[a-z0-9]+)*$")
ITEM = re.compile(r"^[VX]\d\d-[A-Za-z0-9-]+$")


def obj_after(marker):
    i = t.index(marker); j = t.index("{", i)
    return json.JSONDecoder().raw_decode(t[j:])[0]


icons, groups, cats = obj_after("const icons = "), obj_after("groups = "), obj_after("categories = ")
for k, v in icons.items():
    assert ITEM.match(k) and isinstance(v, list) and len(v) == 2 and KEY.match(v[0]) and (v[1] == "" or KEY.match(v[1])), k
for k, v in groups.items():
    assert re.match(r"^\d\d:[a-z0-9-]+$", k) and isinstance(v, str) and KEY.match(v), k
for k, v in cats.items():
    assert re.match(r"^\d{1,2}$", k) and len(v) == 2 and KEY.match(v[0]) and KEY.match(v[1]), k

# ---------- Tákn: aðeins þekkt stök og eigindi komast í gegn
i = t.index("sprite:'"); j = t.index("</svg>'", i)
sprite = t[i:j].replace('\\"', '"')
assert "\\" not in sprite and "<script" not in sprite.lower() and "href" not in sprite.lower() and " on" not in re.sub(r'="[^"]*"', "", sprite).lower()
SHAPES = {"path": {"d"}, "rect": {"x", "y", "width", "height", "rx", "ry"}, "circle": {"cx", "cy", "r"}, "ellipse": {"cx", "cy", "rx", "ry"},
          "line": {"x1", "y1", "x2", "y2"}, "polyline": {"points"}}
PAINT = {"fill": re.compile(r"^(none|currentColor)$"), "stroke": re.compile(r"^(none|currentColor)$"), "fill-opacity": re.compile(r"^0?\.\d+$"),
         "stroke-width": re.compile(r"^\d+(\.\d+)?$"), "stroke-linecap": re.compile(r"^round$"), "stroke-linejoin": re.compile(r"^round$")}
NUM = re.compile(r"^-?\d*\.?\d+$")
PATH = re.compile(r"^[MmLlHhVvCcSsQqTtAaZz0-9eE .,\-]+$")
DEFAULT = {"fill": "none", "stroke": "currentColor", "stroke-width": "1.8", "stroke-linecap": "round", "stroke-linejoin": "round"}
symbols, skipped = {}, []
for sid, vb, body in re.findall(r'<symbol id="vb-([a-z0-9-]+)" viewBox="([0-9 ]+)">(.*?)</symbol>', sprite, re.S):
    if vb != "0 0 24 24": skipped.append(sid); continue      # merkið er teiknað í kerfinu sjálfu
    out, stack = [], []
    for close, tag, attrs, selfc in re.findall(r"<(/?)([a-zA-Z]+)\b([^>]*?)(/?)>", body):
        a = dict(re.findall(r'([a-zA-Z][a-zA-Z0-9-]*)="([^"]*)"', attrs))     # x1, y2 o.s.frv. hafa tölustaf í heitinu
        assert len(a) == attrs.count('="'), (sid, attrs[:80])                    # ekkert eigindi má detta út ólesið
        if tag == "g":
            if close:
                if stack.pop(): out.append("</g>")
                continue
            assert set(a) <= set(PAINT), (sid, a)
            keep = {k: v for k, v in a.items() if DEFAULT.get(k) != v}
            for k, v in keep.items(): assert PAINT[k].match(v), (sid, k, v)
            stack.append(bool(keep))
            if keep: out.append("<g" + "".join(' %s="%s"' % kv for kv in sorted(keep.items())) + ">")
            continue
        assert tag in SHAPES and not close, (sid, tag)
        parts = []
        for k, v in a.items():
            if k in SHAPES[tag]:
                ok = PATH.match(v) if k in ("d", "points") else NUM.match(v)
                assert ok, (sid, tag, k, v[:40])
                parts.append((k, v))
            else:
                assert k in PAINT and PAINT[k].match(v), (sid, tag, k, v)
                if DEFAULT.get(k) != v: parts.append((k, v))
        out.append("<" + tag + "".join(' %s="%s"' % kv for kv in parts) + "/>")
    assert not stack, sid
    symbols[sid] = "".join(out)
used = set(v[0] for v in icons.values()) | set(groups.values()) | set(v[0] for v in cats.values())
assert not [u for u in used if u not in symbols], [u for u in used if u not in symbols][:5]

# ---------- Myndir: afkóðaðar, opnaðar og vistaðar aftur í 160 px
pics = re.findall(r'"([a-z0-9-]+)":"data:image/webp;base64,([A-Za-z0-9+/=]+)"', t)
os.makedirs(os.path.join(OUT, "pics"), exist_ok=True)
total = 0
for name, b64 in pics:
    assert KEY.match(name)
    raw = base64.b64decode(b64, validate=True)
    assert raw[:4] == b"RIFF" and raw[8:12] == b"WEBP", name
    im = Image.open(io.BytesIO(raw)); im.load()
    assert im.size == (256, 256), (name, im.size)
    im = im.convert("RGBA").resize((160, 160), Image.LANCZOS)
    p = os.path.join(OUT, "pics", name + ".webp"); im.save(p, "WEBP", quality=80, method=6); total += os.path.getsize(p)
names = set(n for n, _ in pics)
for k, v in list(icons.items()) + list(cats.items()):
    assert v[1] == "" or v[1] in names, (k, v)

json.dump({"icons": icons, "groups": groups, "cats": cats}, io.open(os.path.join(OUT, "maps.json"), "w", encoding="utf-8"), ensure_ascii=False, indent=0, sort_keys=True)
json.dump(symbols, io.open(os.path.join(OUT, "symbols.json"), "w", encoding="utf-8"), ensure_ascii=False, indent=0, sort_keys=True)
print("tákn:", len(symbols), "sleppt:", skipped, "| kort:", len(icons), len(groups), len(cats), "| myndir:", len(pics), total, "bæti")
print("táknagögn:", sum(len(v) for v in symbols.values()), "stafir (voru", len(sprite), ")")
