"""Setur saman dist/site (skrár til birtingar) og dist/standalone.html (ein skrá, virkar án nets).
Letrið (src/font.css) er sett fremst í stílskrána svo það fylgi öllum útgáfum. Sjónlagið (visuals.js) hleðst á undan app.js."""
import os, shutil, re, sys
src, site = "src", "dist/site"
os.makedirs(site, exist_ok=True)
files = ["index.html", "style.css", "seed.js", "core.js", "visuals.js", "app.js"]
t = {f: open(os.path.join(src, f), encoding="utf-8").read() for f in files}
# Embed the public grocery picker so site, standalone and in-app downloads all work offline.
import base64
from pathlib import Path
pantry_path = Path(__file__).resolve().parents[2] / "vefur" / "reiknivel" / "index.html"
pantry_b64 = base64.b64encode(pantry_path.read_bytes()).decode("ascii")
pantry_marker = "null; /* build:pantry */"
assert t["app.js"].count(pantry_marker) == 1
t["app.js"] = t["app.js"].replace(pantry_marker, '"' + pantry_b64 + '";')
import subprocess
guide_path = pantry_path.parent.parent / "vidbunadaraaetlun" / "build.mjs"
guide_out = Path(site).resolve() / "vidbunadaraaetlun.html"
subprocess.run(["node", str(guide_path), str(guide_out)], check=True)
guide_marker = "null; /* build:guide */"
assert t["app.js"].count(guide_marker) == 1
t["app.js"] = t["app.js"].replace(guide_marker, '"' + base64.b64encode(guide_out.read_bytes()).decode("ascii") + '";')
t["style.css"] = open(os.path.join(src, "font.css"), encoding="utf-8").read() + t["style.css"]
for f in ["seed.js", "core.js", "visuals.js", "app.js"]:
    assert "</script" not in t[f].lower(), f + " inniheldur lokamerki script"
assert "</style" not in t["style.css"].lower()
# Hvert tákn sem kóðinn nefnir verður að vera til í sjónlaginu, og ekkert má sækja af netinu.
named = set(re.findall(r"icon\('([a-z0-9-]+)'\)", t["app.js"])) | set(re.findall(r"routeChoice\('[^']+','([a-z0-9-]+)'", t["app.js"]))
import json
alias = json.loads(re.search(r"var ALIAS = (\{.*?\});", t["visuals.js"]).group(1))      # sama form undir öðru heiti
missing = sorted(k for k in named if ('id="vb-' + alias.get(k, k) + '"') not in t["visuals.js"])
assert not missing, "tákn vantar í sjónlagið: %s" % missing
for f in ["style.css", "app.js", "core.js", "visuals.js", "index.html"]:
    assert not re.search(r"(?:src|href)\s*=\s*[\"']https?://", t[f]) and "fonts.googleapis" not in t[f] and "@import" not in t[f], f + " sækir efni af netinu"
for f in files:
    open(os.path.join(site, f), "w", encoding="utf-8").write(t[f])
sc = "script"
standalone = ('<!DOCTYPE html>\n<html lang="is">\n<head>\n<meta charset="utf-8">\n'
  '<meta name="viewport" content="width=device-width, initial-scale=1">\n<title>Viðbúnaðarkerfið</title>\n'
  '<style id="src-style">' + t["style.css"] + '</style>\n</head>\n<body>\n<div id="app"></div>\n'
  '<' + sc + ' id="src-seed">' + t["seed.js"] + '</' + sc + '>\n<' + sc + ' id="src-core">' + t["core.js"] + '</' + sc + '>\n'
  '<' + sc + ' id="src-visuals">' + t["visuals.js"] + '</' + sc + '>\n'
  '<' + sc + ' id="src-app">' + t["app.js"] + '</' + sc + '>\n</body>\n</html>\n')
open("dist/standalone.html", "w", encoding="utf-8").write(standalone)
for f in files: print("%8d  %s" % (len(t[f].encode("utf-8")), f))
print("%8d  standalone.html" % len(standalone.encode("utf-8")))
