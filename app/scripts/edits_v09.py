"""Útgáfa 0.9: það sem tekið var upp úr rýni ChatGPT á 0.8 (4. desember 2026), eftir að dæmin þrjú voru endurkeyrð og staðfest.

Tillögurnar komu í Breytingar.csv og Toflur.csv. Þær voru lesnar sem gögn og orðaðar upp á nýtt hér.
Engin ný heimild fór inn: WCAG22, PV90 og RKHEIM voru í Heimildir.csv en engin tillaga vísaði í þær og þær voru ekki lesnar.
Tillaga um að vísa í EPA á afkastaatriðinu var ekki tekin upp: sú heimild fjallar um sótthreinsun, ekki mæld afköst. Engin persónugögn."""

# Breyttur texti á atriðum. n heiti, m viðmið eða skýring, v sannprófun.
EDITS = {
 "X01-2-01": {
  "n": "Vatnsból kortlögð og staðfest á hverjum stað",
  "m": "Fjöldi bóla sem gengið hefur verið að, skráður á hvern stað fyrir sig: aðalból og varaból. Valheiti, fjarlægð, hæðarmunur, árstíð og það sem er ofar í vatnasviðinu fara í athugasemd.",
  "v": "Skrá ár, læki, vötn, lindir og brunna í göngufæri. Merkja hvað er ofar: búfé, rotþrær, byggð og vegir. Grunnvatn er fyrsti kostur þar sem það fæst. Vatn úr á eða vatni er hrávatn þar til það er hreinsað. Staðfestingin gildir aðeins á þeim stað og við þær aðstæður sem voru kannaðar: ból á einum stað segir ekkert um annan, og sumarleið er óstaðfest í frosti."},
 "V01-3-03": {
  "n": "Mæld afköst vatnsleiðar á dvalarstað",
  "m": "Nýtanlegir lítrar á sólarhring sem komast alla leið í hreina geymslu, skráðir á þann stað þar sem mælt var. Greiningin ber töluna saman við dagsþörf hópsins á staðnum.",
  "v": "Mæla við þær aðstæður sem reynir á: frá bóli, gegnum hreinsun og í hreint ílát. Skrá ból, aðferð, dag, aðstæður, rekstrarvörur og hver vann verkið í athugasemd. Staðfesta vatnsgæði, rétt til vatnstöku og aðgengi í frosti. Setja yfirferðardag fyrir vetur: mæling að sumri gildir ekki sjálfkrafa í frosti. Merking án tölu gefur enga daga."},
 "X01-3-14": {
  "m": "Mínútur á dag fyrir dagsþörfina, mælt. Styður afkastamælinguna á sama stað en gefur ein og sér enga daga í greiningunni.",
  "v": "Sækja, forhreinsa, sía, sótthreinsa og mæla. Skrá mínútur, hver leysir af í veikindum og hvað fellur niður annars staðar á meðan. Nýtanlegu lítrarnir fara á atriðið um mæld afköst. Prófa líka þegar einn fullorðinn er með börnin: þá sækir enginn vatn."},
 "X03-kamina": {
  "m": "Uppsetning og reykháfur eftir byggingarreglum, skoðað af fagmanni. Þetta atriði telst til hitunar. Ef eldað er á kamínunni, skráðu hana líka undir Mat sem viðareldavél eða kamínu með hellu.",
  "v": "Prófa á staðnum og skrá til hvaða nota prófið tók: hitun, eldun eða hvort tveggja. Mæla heildarnotkun á viði í dæmigerðri lotu."},
 "X02-eldavel": {
  "m": "Tæki sem hægt er að elda á með viði. Kamína sem aðeins hitar telst ekki hér.",
  "v": "Elda eina máltíð á tækinu og skrá viðarnotkunina."},
 "X03-eldividur": {
  "m": "Einn stafli er ein birgðafærsla, líka þegar hann fer bæði í hitun og eldun. Mældu notkun á köldum degi og skráðu hana sem vikunotkun: heildarnotkun ef sama keyrsla hitar og eldar, annars notkunina í hvort um sig og merktu notin aðskilin. Þá reiknast bæði viðmiðið og hve lengi viðurinn endist.",
  "v": "Skrá magn í einni einingu, til dæmis m³. Bera reiknaða endingu saman við það sem er eftir í raun að lokinni æfingu."},
}

# Atriði sem eru talin á hverjum stað fyrir sig og leggjast ekki saman milli staða: un eining, pp = 1.
PER_PLACE = {
 "X01-2-01": "ból",
 "V01-3-03": "L á dag",
}

# Raðir í viðmiðunartöflum sem breytast: (tafla, heiti raðar) -> svið.
REF_ROWS = {
 ("2", "Orka"): {"a": "Orka er reiknuð úr því sem er talið og nýtanlegt. Karfan sem fæst ef öll viðmið þrepsins eru fyllt er reiknuð úr listanum hverju sinni og sýnd undir töflunni, með og án tilbúinna máltíða.",
                 "l": "2.100 kcal á mann á dag er upphafsviðmið við skipulag neyðaraðstoðar fyrir heilt þýði, ekki þörf einstaklings. Það er endurmetið eftir aldri, heilsu, vinnu og kulda. Heimilið getur sett eigið reikniviðmið undir Hópur. Reiknuð orka segir ekkert um vatn og eldun.",
                 "s": ["UNORK", "Mat"]},
}
# Ný röð í töflu 1, „Afköst staðfestrar vatnsleiðar“, var lögð til en ekki tekin: aðferðataflan vísar aðeins í skráðar heimildir
# (það er prófað) og engin þeirra fjallar um mæld afköst. Efnið er á atriðinu V01-3-03 og í texta greiningarinnar.
NEW_REF_ROWS = {}

# Nauðsynjar. cap er atriðið sem ber mæld afköst í lítrum á dag á staðnum. sup styður matið en gefur enga daga.
# Kamínan er farin úr eldun: tæki telst aðeins til þeirra nota sem það er skráð fyrir.
NEEDS = {
 "vatn": {"cap": ["V01-3-03"], "sup": ["X01-3-14"]},
 "eldun": {"eq": ["X02-1-01", "X02-eldavel"], "pairs": [["X02-gas", ["X02-1-01"]], ["X03-eldividur", ["X02-eldavel"]]]},
}


def apply(items, ref, sources, extra):
    by_id = {it["id"]: it for it in items}
    codes = set(c for s in sources for c in s["codes"]) | {"Mat"}
    for iid, e in EDITS.items():
        assert iid in by_id, iid
        for k, v in e.items():
            assert k in ("n", "m", "v"), (iid, k)
            assert isinstance(v, str) and v.strip() == v and v, (iid, k)
            by_id[iid][k] = v
    for iid, un in PER_PLACE.items():
        it = by_id[iid]
        assert "q" not in it, iid          # ekkert samlagt viðmið: talan er borin saman við þörf á hverjum stað
        it["un"] = un; it["pp"] = 1
    for (c, name), e in REF_ROWS.items():
        rows = [r for r in ref[c]["rows"] if r["n"] == name]
        assert len(rows) == 1, (c, name)
        for k, v in e.items():
            if k == "s":
                for code in v: assert code in codes, code
            rows[0][k] = v
    for c, rows in NEW_REF_ROWS.items():
        have = set(r["n"] for r in ref[c]["rows"])
        for r in rows:
            assert r["n"] not in have, r["n"]
            for code in r["s"]: assert code in codes, code
            ref[c]["rows"].append(dict(r))
    needs = {nd["id"]: nd for nd in extra["needs"]}
    for nid, e in NEEDS.items():
        assert nid in needs, nid
        needs[nid].update(e)
    for nd in extra["needs"]:
        eq = set(nd.get("eq", []))
        for key in ("cap", "sup", "src", "store"):
            for iid in nd.get(key, []): assert iid in by_id, (nd["id"], iid)
        for iid in nd.get("cap", []): assert by_id[iid].get("pp") == 1, iid
        for iid in nd.get("src", []): assert by_id[iid].get("pp") == 1, iid
        for fuel, devs in nd.get("pairs", []):
            assert fuel in by_id and by_id[fuel]["k"] == "Birgðir", fuel
            assert fuel in nd.get("alt", []), (nd["id"], fuel)
            for d in devs: assert d in eq, (nd["id"], d)
        if nd.get("pairs"):
            paired = set(d for _, devs in nd["pairs"] for d in devs)
            assert paired == eq, (nd["id"], sorted(eq - paired))
    return 0
