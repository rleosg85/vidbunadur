"""Útgáfa 0.7: það sem tekið var upp úr útgáfu ChatGPT 0.6.1 (4. desember 2026) eftir sannprófun á heimildum,
og gögn fyrir hertar reglur í greiningunni „Hvað brestur fyrst?“. Engin persónugögn.

Heimildirnar þrjár voru opnaðar og lesnar 4. desember 2026 áður en þær fóru inn."""

SOURCES = [
 {"codes": ["URGLOG"], "t": "Lög nr. 55/2003 um meðhöndlun úrgangs, 9. gr.: opin brennsla úrgangs er óheimil. Undantekning er skipulagðar brennur með starfsleyfi, svo sem áramótabrennur. Lesið 4. desember 2026.",
  "links": [{"t": "Lög nr. 55/2003", "u": "https://www.althingi.is/lagas/nuna/2003055.html"}]},
 {"codes": ["UNORK"], "t": "UNHCR, UNICEF, WFP og WHO, Food and Nutrition Needs in Emergencies: 2.100 kcal á mann á dag er upphafsviðmið við skipulag fyrir heilt þýði, ekki þörf einstaklings. Það er endurmetið eftir hitastigi, aldurssamsetningu, heilsu og vinnuálagi. Lesið 4. desember 2026.",
  "links": [{"t": "Food and Nutrition Needs in Emergencies", "u": "https://emergency.unhcr.org/sites/default/files/2024-01/Food%20and%20nutrition%20needs%20in%20emergencies%202004.pdf"}]},
 {"codes": ["GRCO"], "t": "Bandaríska sóttvarnastofnunin CDC um kolmónoxíð: skynjari við hvert svefnrými, rafhlöður yfirfarnar reglulega og skynjaranum skipt út eftir leiðbeiningum framleiðanda. Rafstöðvar, kol og útileguprímusar eru aldrei notuð inni. Lesið 4. desember 2026.",
  "links": [{"t": "CDC um kolmónoxíð", "u": "https://www.cdc.gov/carbon-monoxide/about/index.html"}]},
]
# Viðbótarslóðir á heimildir sem voru til.
SOURCE_LINKS = {
 "AV": [{"t": "frétt um útgáfu bæklingsins", "u": "https://www.almannavarnir.is/frettir/almannavarnadeild-gefur-ut-baeklinginn-verum-vidbuin/"}],
}

# Breytt atriði. X06-brennsla lýsti brennslu á pappír og timbri þegar sorphirða stöðvast. Það stangast á við 9. gr. laga nr. 55/2003.
EDITS = {
 "X06-brennsla": {
  "n": "Tímabundin geymsla flokkaðs úrgangs þegar sorphirða stöðvast",
  "m": "Úrgangur er flokkaður, honum lokað og hann geymdur þannig að hann valdi hvorki mengun né hættu. Opin brennsla úrgangs er óheimil. Staðfestu næstu móttöku hjá sveitarfélaginu.",
  "v": "Hópurinn finnur ílátin og getur sýnt hvar börn og dýr komast ekki í úrganginn og hvernig hann kemst í móttöku.",
  "s": ["URGLOG", "Mat"]},
 "X03-varahitunarprof": {
  "n": "Varahitun og hitatap mæld í vetraraðstæðum",
  "m": "Skráðu útihita, innihita, tímalengd og eldsneytisnotkun. Notaðu aðeins búnað sem er ætlaður rýminu samkvæmt leiðbeiningum framleiðanda. Æft með vakandi umsjón og varaleið tilbúna, ekki meðan sofið er.",
  "v": "Mæling, tími og varaleið liggja fyrir. Kolmónoxíðskynjari er þar sem brennt er. Óvissa um lengri rekstur er skráð.",
  "s": ["CO", "Mat"]},
}

# Nýtt atriði: steinolían var áður aðeins hluti af ofninum og því ótalin. Eldsneyti þarf eigið magn til að greiningin geti talið daga.
NEW_ITEMS = [
 {"id": "X03-steinolia", "c": 3, "t": 3, "k": "Birgðir", "a": 1, "g": "hiti", "after": "X03-steinoliuofn",
  "n": "Steinolía fyrir steinolíuofn",
  "m": "Lítrar á staðnum. Mældu notkun ofnsins á köldum degi og skráðu hana sem vikunotkun. Þá reiknast hve lengi olían endist.",
  "v": "Aðeins eldsneyti sem framleiðandi ofnsins tilgreinir. Geymt í merktum brúsum ætluðum eldsneyti, utan íbúðarrýmis og fjarri hitagjöfum.",
  "s": ["Mat"]},
]

# Raðir í viðmiðunartöflum: (tafla, heiti raðar) -> svið sem breytast.
REF_ROWS = {
 ("2", "Orka"): {"l": "2.100 kcal á mann á dag er upphafsviðmið við skipulag neyðaraðstoðar fyrir heilt þýði, ekki þörf einstaklings. Það er endurmetið eftir aldri, heilsu, vinnu og kulda. Reiknuð orka segir ekkert um vatn og eldun.", "s": ["UNORK", "Mat"]},
 ("2", "Börn"): {"l": "Sjálfgefið hlutfall er 0,7 og það er stillanleg forsenda fyrir samanburð við birgðir. Ung börn þurfa minna og unglingar jafn mikið og fullorðnir. Mældu notkun heimilisins áður en matardagar ráða áætlun."},
 ("11", "Kolmónoxíðskynjari"): {"a": "Viðvörun þar sem brennt er inni og við svefnrými. Staðsetning, prófun og endurnýjun eftir leiðbeiningum framleiðanda.", "s": ["CO", "GRCO"]},
}

# Nauðsynjar: pairs = eldsneyti og tækin sem brenna því, cap = atriði sem staðfesta mæld afköst vatnsöflunar á staðnum.
NEEDS = {
 "vatn": {"cap": ["V01-3-03", "X01-3-14"]},
 "eldun": {"pairs": [["X02-gas", ["X02-1-01"]], ["X03-eldividur", ["X02-eldavel", "X03-kamina"]]]},
 "hiti": {"alt": ["X03-gasfordi", "X03-eldividur", "X03-steinolia"],
          "pairs": [["X03-gasfordi", ["X03-gasofn"]], ["X03-eldividur", ["X03-kamina"]], ["X03-steinolia", ["X03-steinoliuofn"]]]},
}


def apply(items, ref, sources, extra):
    by_id = {it["id"]: it for it in items}
    codes = set(c for s in sources for c in s["codes"])
    for s in SOURCES:
        assert not (set(s["codes"]) & codes), s["codes"]
        sources.append(s)
    codes = set(c for s in sources for c in s["codes"]) | {"Mat"}
    for code, links in SOURCE_LINKS.items():
        hit = [s for s in sources if code in s["codes"]]
        assert len(hit) == 1, code
        have = set(l["u"] for l in hit[0]["links"])
        hit[0]["links"].extend(l for l in links if l["u"] not in have)

    for iid, e in EDITS.items():
        assert iid in by_id, iid
        for k, v in e.items():
            assert k in ("n", "m", "v", "s"), (iid, k)
            if k == "s":
                for c in v: assert c in codes, (iid, c)
            by_id[iid][k] = list(v) if k == "s" else v

    for new in NEW_ITEMS:
        it = dict(new); after = it.pop("after")
        assert it["id"] not in by_id and after in by_id, it["id"]
        for c in it["s"]: assert c in codes, c
        prev = by_id[after]
        assert (prev["c"], prev["t"]) == (it["c"], it["t"])
        it["ix"] = prev["ix"] + 0.5
        items.append(it); by_id[it["id"]] = it

    for (c, name), e in REF_ROWS.items():
        rows = [r for r in ref[c]["rows"] if r["n"] == name]
        assert len(rows) == 1, (c, name)
        for k, v in e.items():
            if k == "s":
                for code in v: assert code in codes, code
            rows[0][k] = v

    needs = {nd["id"]: nd for nd in extra["needs"]}
    for nid, e in NEEDS.items():
        assert nid in needs, nid
        needs[nid].update(e)
    for nd in extra["needs"]:
        eq = set(nd.get("eq", []))
        for iid in nd.get("cap", []): assert iid in by_id, iid
        for fuel, devs in nd.get("pairs", []):
            assert fuel in by_id and by_id[fuel]["k"] == "Birgðir", fuel
            assert fuel in nd.get("alt", []), (nd["id"], fuel)
            for d in devs: assert d in eq, (nd["id"], d)
        if nd.get("pairs"):
            paired = set(d for _, devs in nd["pairs"] for d in devs)
            assert paired == eq, (nd["id"], sorted(eq - paired))
    return len(NEW_ITEMS)
