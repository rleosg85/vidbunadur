"""Les listana í scripts/lists/*.txt og bætir þeim við viðmiðunargögnin: flokkar 2–15, undirflokkar, viðmið um magn og heimildir."""
import glob, os, re
import edits_v05

KIND = {"B": "Birgðir", "U": "Búnaður", "F": "Færni", "A": "Áætlun"}
TARGET = re.compile(r"^([0-9]+(?:\.[0-9]+)?)\s+(pd|ad|bd|hd|ed|h|p|a|b)(?:@(\d+)|<(\d+))?\s+(\S.*)$")

# Viðmið fyrir eldri atriði sem höfðu aðeins texta.
OLD_TARGETS = {
    "V01-1-01": "3 pd<14 L",
}

SOURCES = [
 {"codes": ["LDS"], "t": "Ársforði á fullorðinn samkvæmt Kirkju Jesú Krists hinna síðari daga heilögu og háskólaútgáfum í Utah og Kaliforníu: 181 kg korn, 27 kg baunir, 27 kg sykur eða hunang, 7 kg mjólkurduft, 9 L olía og 3,6 kg salt. Sá forði gefur næga orku en vantar kalk og A-, C-, B12- og E-vítamín. Lesið 3. desember 2026.",
  "links": [{"t": "Long-Term Food and Water Storage", "u": "https://churchofjesuschrist.org/study/manual/food-and-water-storage/long-term-food-and-water-storage"},
            {"t": "Food Storage for Emergencies (USU og UC)", "u": "https://class.ucanr.edu/sites/default/files/2020-03/322172.pdf"}]},
 {"codes": ["USDA"], "t": "Bandaríska landbúnaðarráðuneytið, Complete Guide to Home Canning: súrlítil matvæli á borð við kjöt, fisk og grænmeti eru aðeins soðin niður undir þrýstingi.", "links": []},
 {"codes": ["SELCO"], "t": "Selco Begovic lifði ár í umsetinni borg í Bosníu á tíunda áratugnum, án rafmagns, rennandi vatns og matardreifingar. Frásagnir hans um skipti, hópa og hvað reyndist verðmætt. Reynsla eins manns, ekki rannsókn. Lesið 3. desember 2026.",
  "links": [{"t": "Selco um skipti þegar kerfið er hrunið", "u": "https://www.theorganicprepper.com/?p=15150"},
            {"t": "Umfjöllun um The SHTF Anthology", "u": "https://www.offgridweb.com/preparation/surviving-the-unthinkable-lessons-from-the-balkan-wars/"}]},
 {"codes": ["VOPN"], "t": "Vopnalög nr. 16/1998: skotvopnaleyfi, geymsla skotvopna og skotfæra, bönnuð vopn, vopnaburður og skotskýlingarbúnaður. Lesið 3. desember 2026.",
  "links": [{"t": "Vopnalög nr. 16/1998", "u": "https://www.althingi.is/lagas/nuna/1998016.html"}]},
 {"codes": ["VEIDI"], "t": "Lög nr. 64/1994 um vernd, friðun og veiðar á villtum fuglum og villtum spendýrum: veiðikort, veiðiréttur landeigenda, bannaðar veiðiaðferðir, veiðitímar, eggjataka og hreindýr. Lesið 3. desember 2026.",
  "links": [{"t": "Lög nr. 64/1994", "u": "https://www.althingi.is/lagas/nuna/1994064.html"}]},
 {"codes": ["LAX"], "t": "Lög nr. 61/2006 um lax- og silungsveiði: veiðiréttur fylgir landi og veiðifélög skipuleggja veiðina.",
  "links": [{"t": "Lög nr. 61/2006", "u": "https://www.althingi.is/lagas/nuna/2006061.html"}]},
 {"codes": ["SJOR"], "t": "Fiskistofa og lög nr. 116/2006 um stjórn fiskveiða: öllum er heimilt að veiða til eigin neyslu með sjóstöng og handfærum án sjálfvirknibúnaðar, en aflann má ekki selja.",
  "links": [{"t": "Heimildir til veiða", "u": "https://island.is/heimildir-til-veida"}]},
 {"codes": ["HGL"], "t": "Almenn hegningarlög nr. 19/1940, 12. gr. um neyðarvörn og 13. gr. um neyðarrétt. Dómar sýna að neyðarvörn er túlkuð þröngt.",
  "links": [{"t": "Almenn hegningarlög nr. 19/1940", "u": "https://www.althingi.is/lagas/nuna/1940019.html"}]},
]

REF = {
 "14": {"title": "Veiðar: leyfi og reglur í hnotskurn", "cols": ["Veiði", "Hver má og hvað þarf", "Athugið"],
  "note": "Yfirlit, ekki lögfræðiráðgjöf. Veiðitímar og friðanir breytast milli ára.",
  "rows": [
   ("Fuglar og villt spendýr", "Veiðikort og skotvopnaleyfi. Landeigandi einn má veiða á eigin landi. Á afréttum og almenningum mega íslenskir ríkisborgarar og þeir sem eiga hér lögheimili veiða.", "Veiðitímar ráðast af reglugerð hvers árs.", ["VEIDI"]),
   ("Bannaðar aðferðir", "Eitur, snörur, net (nema háfur á lunda), fótbogar, ljós, hljóðupptökur, rafeindamið til næturskota og vélknúin farartæki.", "Byssa má ekki taka fleiri en tvö skot og haglabyssa ekki vera stærri en nr. 12.", ["VEIDI"]),
   ("Minkur og refur", "Minkur er ófriðaður. Refur er veiddur þar sem friðun hefur verið aflétt.", "Greni eru friðuð á grenjatíma, 1. maí til 31. júlí.", ["VEIDI"]),
   ("Hreindýr", "Leyfi, verklegt skotpróf á síðustu tólf mánuðum og leiðsögumaður.", "Kvóti er ákveðinn árlega.", ["VEIDI"]),
   ("Egg", "Eggjataka telst til veiða en krefst ekki veiðikorts.", "Aðeins þar sem hefð og réttur er fyrir.", ["VEIDI"]),
   ("Sjór", "Öllum er heimilt að veiða til eigin neyslu með sjóstöng og handfæri án sjálfvirkni.", "Aflann má ekki selja.", ["SJOR"]),
   ("Lax og silungur", "Veiðiréttur fylgir landi.", "Kannaðu hvort veiðifélag fer með réttinn við B og hvaða veiðarfæri og tími eru leyfð.", ["LAX"]),
  ]},
 "15": {"title": "Lög í hnotskurn: það sem má og má ekki", "cols": ["Efni", "Reglan", "Athugið"],
  "note": "Yfirlit, ekki lögfræðiráðgjöf. Kerfið miðar við gildandi lög.",
  "rows": [
   ("Neyðarvörn", "Verk sem er nauðsynlegt til að verjast eða afstýra ólögmætri árás, sem er hafin eða vofir yfir, er refsilaust.", "Vörnin má ekki vera augljóslega hættulegri en árásin og tjónið sem af henni mátti vænta gaf tilefni til. Dómstólar túlka regluna þröngt.", ["HGL"]),
   ("Farið út fyrir mörkin", "Þeim sem fer út fyrir mörk neyðarvarnar af því að hann varð svo skelfdur eða forviða að hann gat ekki fullkomlega gætt sín er ekki refsað.", "Á þetta hefur sjaldan verið fallist.", ["HGL"]),
   ("Skotvopn", "Leyfi lögreglustjóra, 20 ára aldur og námskeið.", "Geymd í viðurkenndum byssuskáp, skotfæri í sér læstri hirslu. Flutt óhlaðin í umbúðum.", ["VOPN"]),
   ("Bannað að eiga", "Piparúði, táragas og önnur gasvopn, rafmagnsvopn, kylfur sem ekki eru ætlaðar til íþrótta, fjaðrahnífar, lásbogar og slöngubyssur.", "Hnífar með lengra blað en 12 cm eru aðeins leyfðir til heimilis eða vinnu.", ["VOPN"]),
   ("Vopnaburður", "Bannaður á almannafæri.", "", ["VOPN"]),
   ("Skotheld vesti og hjálmar", "Aðeins með leyfi lögreglustjóra.", "", ["VOPN"]),
  ]},
}


def parse_target(s, where):
    m = TARGET.match(s)
    assert m, "viðmið skilst ekki: %r (%s)" % (s, where)
    q = [float(m.group(1)), m.group(2), m.group(5).strip()]
    if q[0] == int(q[0]): q[0] = int(q[0])
    if m.group(3) or m.group(4):
        q.append(int(m.group(3) or 0)); q.append(int(m.group(4) or 0))
    return q


def apply(items, cats, groups, ref, sources):
    by_id = {it["id"]: it for it in items}
    for i, it in enumerate(items): it["ix"] = 1000 + i
    all_codes = set(c for s in sources + SOURCES + edits_v05.SOURCES for c in s["codes"]) | {"Mat"}
    cat = None; cur = None; n_new = 0; seen_slug = set()
    for path in sorted(glob.glob(os.path.join("scripts", "lists", "*.txt"))):
        for ln_no, line in enumerate(open(path, encoding="utf-8"), 1):
            line = line.strip()
            where = "%s:%d" % (os.path.basename(path), ln_no)
            if not line or line.startswith("#"): continue
            if line.startswith("cat "):
                p = [x.strip() for x in line[4:].split("|")]
                cat = int(p[0])
                if len(p) > 1:
                    assert cat == len(cats) + 1, where
                    cats.append({"id": cat, "n": p[1], "short": p[2], "sub": p[3]})
                assert 1 <= cat <= len(cats), where
                groups.setdefault(str(cat), []); cur = None
                continue
            if line.startswith(">"):
                cur = line[1:].strip()
                assert any(g["id"] == cur for g in groups[str(cat)]), where
                continue
            if line.startswith("group "):
                gid, n, short = [x.strip() for x in line[6:].split("|")]
                assert not any(g["id"] == gid for g in groups[str(cat)]), where
                groups[str(cat)].append({"id": gid, "n": n, "short": short})
                continue
            if line.startswith("old "):
                p = line[4:].split()
                it = by_id.get(p[0]); assert it and it["c"] == cat, where
                assert any(g["id"] == p[1] for g in groups[str(cat)]), where
                it["g"] = p[1]
                continue
            p = [x.strip() for x in line.split("|")]
            assert 3 <= len(p) <= 6, where
            slug, tk, name = p[0], p[1], p[2]
            assert re.fullmatch(r"[a-z0-9]+", slug), "auðkenni: %r (%s)" % (slug, where)
            assert re.fullmatch(r"[1-4][BUFA]", tk), where
            iid = "X%02d-%s" % (cat, slug)
            assert iid not in by_id and (cat, slug) not in seen_slug, "tvítekið: " + iid
            seen_slug.add((cat, slug))
            assert cur, "atriði án undirflokks (%s)" % where
            it = {"id": iid, "c": cat, "t": int(tk[0]), "k": KIND[tk[1]], "a": 1, "g": cur, "n": name, "m": "", "v": "", "s": [], "ix": n_new}
            if len(p) > 3 and p[3] not in ("", "-"): it["q"] = parse_target(p[3], where)
            if len(p) > 4 and p[4] not in ("", "-"):
                for tok in p[4].split():
                    if "=" in tok:
                        k, v = tok.split("=", 1); assert k == "kc", where; it["kc"] = int(v)
                    else:
                        assert tok in all_codes, "óþekkt heimild %s (%s)" % (tok, where); it["s"].append(tok)
            if len(p) > 5: it["m"] = p[5]
            if not it["s"]: it["s"] = ["Mat"]
            items.append(it); by_id[iid] = it; n_new += 1
    for iid, spec in OLD_TARGETS.items():
        by_id[iid]["q"] = parse_target(spec, iid)
    for it in items:
        if it["c"] >= 1 and str(it["c"]) in groups:
            assert it.get("g") and any(g["id"] == it["g"] for g in groups[str(it["c"])]), "vantar undirflokk: " + it["id"]
    for c, r in REF.items():
        for row in r["rows"]:
            for code in row[3]: assert code in all_codes, code
        ref[c] = {"title": r["title"], "note": r["note"], "cols": r["cols"],
                  "rows": [{"n": x[0], "a": x[1], "l": x[2], "s": x[3]} for x in r["rows"]]}
    sources.extend(SOURCES)
    sources.extend(edits_v05.SOURCES)
    extra = edits_v05.finish(items, groups, ref, sources, parse_target)
    return n_new, extra
