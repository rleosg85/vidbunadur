"""Útgáfa 0.12: efnisútgáfa, fyrirvarar og uppruni viðmiða, og þarfir heimilisins.

Ekkert nýtt atriði og engin ný staðhæfing. Hér er aðeins merkt það sem er þegar í grunnlistanum:

  efni     Efnisútgáfan. Sama númer stendur í appinu, í bókinni og í listauppskriftinni til vefsins.
  fv       Fyrirvarar: setningar úr texta atriðisins (m eða v) sem varða öryggi, skilyrði eða einkagögn.
           Orðrétt. Styttur prenttexti á að halda þeim. Prófað hér að hver setning standi í atriðinu.
  vh       Hvaða heimild ber töluna í viðmiði atriðisins (q). Mat merkir mat verkefnisins.
           Hámarksdagar í viðmiði (q[4]) eru alltaf mat verkefnisins.
  quick.nd Þarfir heimilisins úr uppsetningunni og atriðin sem hver þörf bætir á gátlistann.
           Aðeins atriði sem eru þegar í listanum. Svörin eru einkagögn og fara hvergi.
"""

EFNI = {"v": "2026-12-05.1", "d": "2026-12-05", "grunnur": "v4+775"}

FV = {
    # Tíu atriði fyrst
    "V01-1-01": ["Listinn telur geymt vatn í mest 14 daga.", "Eftir það þarf vatnsból og prófaða hreinsun.", "Geyma svalt og dimmt, frostvarið."],
    "V02-1-01": ["Skrá ofnæmi og dagsetningar."],
    "V04-1-01": ["Geyma lausar rafhlöður þar sem börn ná ekki til."],
    "V05-1-01": ["Samkvæmt gildandi fyrirmælum fyrir hvern notanda", "Staðfesta geymsluhita, fyrningu og aðgengi fullorðinna.", "Þetta eru einkagögn heimilisins."],
    "V05-1-02": ["Geyma örugglega frá börnum."],
    "X02-1-01": ["Prímus og gasgrill eru aðeins notuð úti."],
    # Birgðir í 3 daga
    "X09-einnotableyjur": ["Merktu „Á ekki við“ ef ekkert barn notar bleyjur."],
    # Búnaður og ráðstafanir
    "X01-1-03": ["Fylgja merkingu um skammt og biðtíma.", "Klórdíoxíðtöflur drepa Cryptosporidium ef rétt er notað, klór- og joðtöflur ekki.",
                 "Joð hentar hvorki þunguðum konum né fólki með skjaldkirtilssjúkdóma og ekki lengur en nokkrar vikur."],
    "V09-1-02": ["Formúla aðeins ef barnið notar hana.", "Sé hún notuð þarf örugga gjöf og rétta blöndun samkvæmt leiðbeiningum."],
    "V11-1-01": ["Samkvæmt leiðbeiningum um viðkomandi rými og búnað", "Fullorðnir kunna að koma börnunum út og hringja í 112."],
    "X11-loftun": ["Prímus, grill og rafstöð eru aðeins notuð úti.", "Kolmónoxíðskynjari er viðbótarvörn, ekki leyfi."],
    "V12-1-01": ["Upphæð og geymslustaður eiga eingöngu heima í einkagögnum."],
    "V12-1-02": ["Merkja útgáfudag einkamöppu, geyma þurrt og halda kortanúmerum og PIN utan hennar."],
    "V08-1-03": ["Við óleysta bilun eða viðvörun sem skerðir öryggi fellur bíllinn út.", "Rafhlöðustaða ein segir ekki til um ferðagetu."],
    "V08-1-04": ["Sleppa tösku ef hún tefur brottför við beina hættu."],
    # Burðartaskan og bíllinn
    "X01-1-01": ["Slíkar síur taka ekki veirur.", "Blaut sía sem frýs getur skemmst án þess að það sjáist.", "Prófa heima og sótthreinsa vatnið eftir síun."],
    "X02-neydarskammtar": ["Aðeins það sem viðkomandi getur borðað, og vatn og eldun sem máltíðin þarf fylgir með."],
    "X08-brusar": ["Aðeins brúsar sem eru gerðir fyrir eldsneytið.", "Magnið sem má geyma ræðst af húsnæðinu."],
}

# Heimildin sem ber töluna. Rauði krossinn er heimild um 3 L á mann á dag (sjá heimildaskrána), Sphere um sápuna.
VH = {
    "V01-1-01": "RK", "X06-sapa": "SPHERE",
    "V07-1-01": "Mat", "X06-salernispappir": "Mat", "X06-salernispokar": "Mat", "X06-thekjuefni": "Mat", "X09-einnotableyjur": "Mat",
    "V02-1-02": "Mat", "X06-fotusalerni": "Mat", "X09-nafnmidi": "Mat",
    "X08-bakpoki": "Mat", "X02-neydarskammtar": "Mat", "X03-alteppi": "Mat", "X04-hofudljos": "Mat", "X07-attaviti": "Mat",
    "X07-merkjataeki": "Mat", "X08-vatnsheldirpokar": "Mat", "X08-barnataska": "Mat",
    "X08-varadekk": "Mat", "X08-dekkjavidgerd": "Mat", "X08-startbanki": "Mat", "X08-drattartog": "Mat", "X08-bilskofla": "Mat",
    "X08-bilverkfaeri": "Mat", "X04-bilhledsla": "Mat", "X08-brusar": "Mat",
    # Lengri þrep. Ársforðinn á mann er úr heimildinni LDS, sápa og þvottaefni úr Sphere. Annað er mat verkefnisins:
    # heimildirnar CO, GAS, EPA, VOPN, VVAR og fleiri varða öryggi og lög, ekki fjöldann.
    "X02-hveiti": "LDS", "X02-hrisgrjon": "LDS", "X02-hafrar": "LDS", "X02-pasta": "LDS", "X02-baunir": "LDS", "X02-olia": "LDS",
    "X02-sykur": "LDS", "X02-salt": "LDS", "X02-mjolkurduft": "LDS", "X02-hveitikorn": "LDS", "X06-thvottaefni": "SPHERE",
    "X02-dosafiskur": "Mat", "X02-dosakjot": "Mat", "X02-dosagraenmeti": "Mat", "X02-dvitamin": "Mat", "X02-gas": "Mat",
    "V11-2-01": "Mat", "X02-eldavel": "Mat", "X02-kornmylla": "Mat", "X02-krukkur": "Mat", "X02-grofsalt": "Mat", "X02-haenur": "Mat",
    "X02-utsaedi": "Mat", "X03-gasofn": "Mat", "X03-kamina": "Mat", "X03-svefnpoki": "Mat", "X04-oliulampi": "Mat", "X04-solarsella": "Mat",
    "X05-verkjalyf": "Mat", "X06-handthvottastod": "Mat", "X06-klor": "Mat", "X07-pmr": "Mat", "X08-reidhjol": "Mat", "X10-axir": "Mat",
    "X14-onglar": "Mat", "X14-veidistangir": "Mat", "X14-sjostangir": "Mat", "X14-silunganet": "Mat", "X14-byssuskapur": "Mat",
    "X14-haglabyssa": "Mat", "X14-riffill22": "Mat", "X14-veidiriffill": "Mat", "X14-skotvopnaleyfi": "Mat", "X14-veidikort": "Mat",
}

# Yfirferðin: fyrirvari í texta línunnar sjálfrar.
REVIEW_FV = {"y-hiti": ["Kveikja á prímus og ofni eftir leiðbeiningum framleiðanda, prímus aðeins úti."]}

# Þarfir sem uppsetningin spyr um og atriðin sem hver þeirra bætir á listann. Röð: eins og í spurningunni.
NEEDS = [
    ("barn", "Matur sem hentar barni", ["X09-ungbarnablanda"]),
    ("brott", "Aðstoð við brottför", ["X09-hreyfihamladir", "V08-1-02"]),
    ("leid", "Aðgengileg leið út", ["V11-1-02", "X11-flottastigi"]),
    ("kael", "Kæling eða hleðsla á nauðsynlegum búnaði", ["X04-laekningataeki", "V05-2-01", "X05-lyfjakaelimaelir"]),
    ("umon", "Umönnun", ["V05-3-01", "V05-3-02"]),
    ("dyr", "Gæludýr", ["X02-1-02"]),
]


def apply(items, ref, sources, extra):
    by_id = {it["id"]: it for it in items}
    codes = {c for s in sources for c in s["codes"]}
    quick = extra["quick"]
    listed = set(quick["stock"]) | set(quick["bag"]) | set(quick["car"])
    for t in quick["gear"].values():
        listed |= set(t)
    for iid, sentences in FV.items():
        it = by_id[iid]
        assert iid in listed, "fyrirvarar eru merktir á atriði gátlistanna: " + iid
        text = (it.get("m") or "") + " " + (it.get("v") or "")
        for s in sentences:
            assert s in text, "fyrirvari þarf að standa orðrétt í atriðinu: %s: %s" % (iid, s)
        it["fv"] = list(sentences)
    for iid, code in VH.items():
        it = by_id[iid]
        assert iid in listed and it.get("q"), "viðmiðsheimild á aðeins við atriði með viðmið: " + iid
        assert code == "Mat" or (code in codes and code in it["s"]), (iid, code)
        it["vh"] = code
    # hvert atriði í gátlistunum með viðmið fær uppruna tölunnar
    for iid in listed:
        if by_id[iid].get("q"):
            assert iid in VH, "viðmið án skráðrar heimildar: " + iid
    for r in quick["review"]:
        if r["id"] in REVIEW_FV:
            for s in REVIEW_FV[r["id"]]:
                assert s in r["d"], r["id"]
            r["fv"] = list(REVIEW_FV[r["id"]])
    nd = []
    for code, label, ids in NEEDS:
        for iid in ids:
            it = by_id[iid]
            assert not it.get("pp"), "þörf bætir ekki við atriði sem er talið á hverjum stað: " + iid
        nd.append({"id": code, "n": label, "items": list(ids)})
    quick["nd"] = nd
    extra["efni"] = dict(EFNI)
    return 0
