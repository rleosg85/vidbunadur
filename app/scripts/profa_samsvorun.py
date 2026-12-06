#!/usr/bin/env python3
"""Ber HTML-útgáfu gátlista saman við listauppskrift úr Viðbúnaðarkerfinu.

Notkun:  python3 -I profa_samsvorun.py uppskrift_3-dagar.json listi.html [--rod] [--born] [--sleppa-utgafu] [--an-fyrirvara]

Prófið les línur sem bera eigindið data-id, eða hakreit með eigindinu data-item (eins og á Viðbúnaður.is), og þá
telst stakið utan um hakreitinn vera línan. Efnisútgáfuna les það í eigindinu data-efni (á hvaða staki sem er) eða
í textanum „Efnisútgáfa <númer>“. Það staðfestir:
  1. efnisútgáfa síðunnar er sú sama og uppskriftarinnar,
  2. hver lína uppskriftarinnar er á síðunni, nema lína með skilyrði (börn) ef --born er ekki gefið,
  3. engin lína er á síðunni sem er ekki í uppskriftinni,
  4. texti línunnar stendur orðrétt innan línunnar, og hver fyrirvari hennar innan línunnar eða í staki á sömu
     síðu sem ber eigindið data-fv með auðkenni línunnar, t.d. neðanmálsgrein (bil jöfnuð í báðum),
  5. með --rod: línurnar eru í sömu röð og í uppskriftinni.
Með --sleppa-utgafu verður vöntun á efnisútgáfu athugasemd en ekki frávik. Með --an-fyrirvara er orðalag fyrirvara
ekki borið saman (fyrir síðu sem orðar fyrirvarana á sinn hátt); þá eru auðkenni, heiti og röð borin saman.
Skilar 0 ef allt stenst, annars 1. Aðeins staðalsafn Python. Les engin net."""
import html.parser, json, re, sys

def norm(s):
    return re.sub(r"\s+", " ", (s or "").replace(" ", " ")).strip()

class Lines(html.parser.HTMLParser):
    VOID = {"br", "img", "hr", "meta", "link", "input", "source", "col", "area", "base", "wbr", "use", "path"}
    def __init__(self):
        super().__init__(convert_charrefs=True)
        self.stack, self.lines, self.notes, self.efni, self.text = [], [], [], set(), []
    def item_in_parent(self, a):
        # Hakreitur með data-item: stakið sem umlykur hann (t.d. <label>) verður línan.
        if a.get("data-item") and self.stack and self.stack[-1][1] is None:
            rec = {"id": a["data-item"].strip(), "text": []}
            self.lines.append(rec)
            self.stack[-1] = (self.stack[-1][0], rec)
    def handle_starttag(self, tag, attrs):
        a = dict(attrs)
        if a.get("data-efni"): self.efni.add(a["data-efni"].strip())
        if tag in self.VOID:
            self.item_in_parent(a)
            return
        rec = None
        if a.get("data-id"):
            rec = {"id": a["data-id"].strip(), "text": []}
            self.lines.append(rec)
        elif a.get("data-fv"):
            rec = {"id": a["data-fv"].strip(), "text": []}
            self.notes.append(rec)
        self.stack.append((tag, rec))
    def handle_startendtag(self, tag, attrs):
        a = dict(attrs)
        if a.get("data-efni"): self.efni.add(a["data-efni"].strip())
        self.item_in_parent(a)
    def handle_endtag(self, tag):
        for i in range(len(self.stack) - 1, -1, -1):
            if self.stack[i][0] == tag:
                del self.stack[i:]
                return
    def handle_data(self, data):
        self.text.append(data)
        for _, rec in self.stack:
            if rec is not None: rec["text"].append(data)

def main(argv):
    args = [a for a in argv if not a.startswith("--")]
    if len(args) != 2:
        print(__doc__); return 2
    rod, born = "--rod" in argv, "--born" in argv
    skip_ver, no_fv = "--sleppa-utgafu" in argv, "--an-fyrirvara" in argv
    notes_out = []
    rec = json.load(open(args[0], encoding="utf-8"))
    p = Lines(); p.feed(open(args[1], encoding="utf-8").read()); p.close()
    errors, ver = [], rec["efnisutgafa"]
    page = norm(" ".join(p.text))
    if ver not in p.efni and ("Efnisútgáfa " + ver) not in page:
        (notes_out if skip_ver else errors).append("efnisútgáfa %s finnst ekki á síðunni (fannst: %s)" % (ver, ", ".join(sorted(p.efni)) or "engin"))
    want = [a for k in rec["kaflar"] for a in k["atridi"] if born or not a.get("skilyrdi")]
    got, notes = {}, {}
    for ln in p.lines:
        got.setdefault(ln["id"], []).append(norm(" ".join(ln["text"])))
    for nt in p.notes:
        notes.setdefault(nt["id"], []).append(norm(" ".join(nt["text"])))
    for a in want:
        if a["id"] not in got:
            errors.append("línu vantar: %s %s" % (a["id"], a["texti"])); continue
        t = " ".join(got[a["id"]])
        if norm(a["texti"]) not in t:
            errors.append("texti %s er annar: vænt „%s“" % (a["id"], a["texti"]))
        tf = t + " " + " ".join(notes.get(a["id"], []))
        for f in ([] if no_fv else (a.get("fyrirvarar") or [])):
            if norm(f) not in tf:
                errors.append("fyrirvara vantar í %s: „%s“" % (a["id"], f))
    known = {a["id"] for k in rec["kaflar"] for a in k["atridi"]}
    for i in got:
        if i not in known:
            errors.append("lína sem er ekki í uppskriftinni: %s" % i)
    if rod:
        order, seen = [], set()
        for ln in p.lines:
            if ln["id"] in known and ln["id"] not in seen:
                seen.add(ln["id"]); order.append(ln["id"])
        exp = [i for i in [a["id"] for k in rec["kaflar"] for a in k["atridi"]] if i in got]
        if order != exp:
            for n, (x, y) in enumerate(zip(order, exp), 1):
                if x != y:
                    errors.append("röð víkur frá í línu %d: %s í stað %s" % (n, x, y)); break
    print("Listi: %s | efnisútgáfa %s | línur á síðu %d | vænt %d" % (rec["listi"]["id"], ver, len(got), len(want)))
    for e in notes_out:
        print("ATHUGASEMD: " + e)
    for e in errors:
        print("FELLUR: " + e)
    print("Stenst." if not errors else "%d frávik." % len(errors))
    return 0 if not errors else 1

if __name__ == "__main__":
    sys.exit(main(sys.argv[1:]))
