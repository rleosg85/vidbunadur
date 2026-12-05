"""Útgáfa 0.10: gátlistar, stutta leiðin inn í kerfið.

Hver lína í gátlista er atriði sem er þegar til í grunnlistanum. Hér er aðeins valið og raðað: engin ný
staðhæfing og ekkert nýtt viðmið. Magnið á línunni er viðmið atriðisins, reiknað fyrir hópinn og þrepið.

  stock   Birgðir sem eyðast á dag. Línan birtist frá og með þrepi atriðisins og magnið fylgir þrepinu.
  gear    Búnaður og ráðstafanir, það sem er útvegað eða ákveðið einu sinni. Raðað á þrep hér.
  bag     Burðartaskan.
  car     Bíllinn.
  review  Yfirferð tvisvar á ári. Verklag, merkt Mat: tillaga, ekki opinbert viðmið.
"""

STOCK = [
    "V01-1-01",
    "X06-salernispappir", "X06-sapa", "X06-salernispokar", "X06-thekjuefni", "X09-einnotableyjur",
    "X02-hveiti", "X02-hrisgrjon", "X02-hafrar", "X02-pasta", "X02-baunir",
    "X02-dosafiskur", "X02-dosakjot", "X02-dosagraenmeti", "X02-olia", "X02-sykur", "X02-salt", "X02-mjolkurduft",
    "X02-dvitamin", "X02-gas", "X06-thvottaefni",
    "X02-hveitikorn",
]

GEAR = {
    1: [
        "X01-1-03",
        "V02-1-01", "V02-1-02", "X02-1-01",
        "V03-1-01",
        "V04-1-01", "V04-1-02",
        "V07-1-01", "V07-1-02",
        "V05-1-01", "V05-1-02",
        "X06-fotusalerni",
        "V09-1-02", "X09-nafnmidi",
        "V11-1-01", "X11-loftun",
        "V12-1-01", "V12-1-02",
        "V08-1-03", "V08-1-04",
        "V04-1-03",
    ],
    2: [
        "V01-2-03", "X01-2-06", "X01-2-08",
        "X02-velta",
        "X03-svefnpoki", "X03-gasofn", "X03-gasfordi", "V11-2-01",
        "V05-2-01", "X05-verkjalyf", "V05-2-02",
        "X06-handthvottastod", "X06-klor",
        "X07-pmr", "V07-2-01",
        "X15-motsstadur", "V08-2-01", "X13-nagrannar",
        "X15-lasar", "X15-ognarhlutverk", "X15-brottfor",
        "X14-veidistangir", "X14-onglar", "X14-veidirettur",
    ],
    3: [
        "V01-3-01", "X01-3-12", "X01-3-13", "X01-3-05", "X01-3-07",
        "X02-eldavel", "X02-kornmylla", "X02-grofsalt", "X02-fraesafn", "X02-utsaedi",
        "X03-kamina", "X03-eldividur",
        "X04-solarsella", "X04-oliulampi",
        "X05-fagfolk",
        "X06-kamar",
        "V10-1-01", "X10-axir",
        "X14-skotvopnaleyfi", "X14-veidikort", "X14-byssuskapur", "X14-haglabyssa", "X14-haglaskot", "X14-silunganet",
        "X15-sjalfsvorn", "X15-vaktaskra", "X15-hjalparbeidnir",
        "X12-dvolab",
    ],
    4: [
        "X01-4-02", "X01-4-04", "X01-4-07",
        "X02-grodurhus", "X02-gardverkfaeri", "X02-jardhysi", "X02-krukkur", "X02-reykofn", "X02-hjallur", "X02-haenur",
        "X03-vidarskyli", "X03-garn",
        "X04-solarkerfi", "X04-rafgeymar",
        "X06-moltusalerni",
        "X07-flokkabaekur",
        "X08-reidhjol",
        "V10-4-02",
        "X14-riffill22", "X14-veidiriffill", "X14-sjostangir", "X14-veidarfaeralager",
        "X15-svaedissamstarf",
        "X12-skiptilager", "V13-4-02",
    ],
}

BAG = [
    "X08-bakpoki", "X08-innihaldslisti", "X01-1-01", "X02-neydarskammtar", "X03-alteppi", "X04-hofudljos",
    "X05-sjukratoskur", "X07-kort", "X07-attaviti", "X07-merkjataeki", "X08-vatnsheldirpokar", "X08-barnataska",
]

CAR = [
    "V08-1-03", "X08-bilneydarbunadur", "X08-varadekk", "X08-dekkjavidgerd", "X08-startbanki", "X08-drattartog",
    "X08-bilskofla", "X08-bilverkfaeri", "X04-bilhledsla", "X08-brusar", "X08-vetrardekk",
]

# Yfirferðin er verklag. Hver lína vísar í flokkinn sem hún á við, svo myndin fylgi.
REVIEW = [
    ("y-vatn", 1, "Vatn", "Telja vatnið og skoða ílátin. Skipta um vatn sem er ómerkt eða komið fram yfir merkingu umbúða."),
    ("y-matur", 2, "Matur", "Nota það elsta í daglegri matargerð og kaupa nýtt í staðinn. Skoða dagsetningar."),
    ("y-lyf", 5, "Lyf og sjúkrakassi", "Telja skammta af nauðsynlegum lyfjum og skoða fyrningu. Fylla á það sem hefur verið notað úr sjúkrakassanum."),
    ("y-ljos", 4, "Ljós, útvarp og hleðsla", "Kveikja á hverju ljósi og á útvarpinu. Hlaða hleðslubanka. Skipta um rafhlöður sem eru orðnar slappar."),
    ("y-eldur", 11, "Skynjarar og slökkvitæki", "Prófa reykskynjara og kolmónoxíðskynjara. Slökkvitæki á sínum stað og þrýstingur í lagi."),
    ("y-hiti", 3, "Eldun og hiti", "Kveikja á prímus og ofni eftir leiðbeiningum framleiðanda, prímus aðeins úti. Skoða slöngur og telja gas."),
    ("y-bill", 8, "Bíllinn", "Dekk eftir árstíð, neyðarbúnaður í bílnum og eldsneyti á tanki."),
    ("y-taska", 8, "Burðartöskur", "Föt eftir árstíð og stærð barna. Endurnýja mat og vatn í töskunum. Prófa að bera þær."),
    ("y-blad", 7, "Tengiliðablaðið", "Símanúmer og fundarstaðir réttir. Allir vita hvar blaðið og bókin eru."),
    ("y-aefing", 13, "Æfing", "Ein kvöldstund án rafmagns og rennandi vatns. Skrifa niður hvað vantaði og bæta úr því."),
]

DAILY = ("pd", "ad", "bd", "hd", "ed")


# Tíu atriði fyrst: það sem skiptir mestu fyrstu þrjá dagana, í þeirri röð sem gott er að byrja á.
# Val og röð er hönnunartillaga („Mat“). Hver lína er atriði af fyrsta þrepinu, og setningin með henni
# er tekin orðrétt úr prófunartexta atriðisins sjálfs, svo ekkert nýtt er fullyrt hér.
FIRST = [
    ("V01-1-01", "Geyma svalt og dimmt, frostvarið."),
    ("V02-1-01", "Telja heilar máltíðir sem fjölskyldan borðar, t.d. kunnuglegan dósamat, hrökkbrauð og ávaxtamauk."),
    ("V04-1-01", "Prófa leiðina frá svefnstað að útgangi með hendur lausar."),
    ("V07-1-01", "Finna Rás 1 eða Rás 2 þar sem búið er og skrá staðbundna tíðni á pappír."),
    ("V03-1-01", "Máta ull eða önnur hlý lög, húfur og vettlinga."),
    ("V05-1-01", "Telja raunverulega tiltæka skammta."),
    ("V05-1-02", "Fara yfir plástra, umbúðir, hanska og hitamæli."),
    ("V04-1-02", "Prófa á símum allra fullorðinna."),
    ("X02-1-01", "Prímus og gasgrill eru aðeins notuð úti."),
    ("V07-1-02", "112, nánustu tengiliðir, fundarstaður og heimildir um staðbundnar tilkynningar."),
]


def apply(items, ref, sources, extra):
    by_id = {it["id"]: it for it in items}
    every = STOCK + [i for t in sorted(GEAR) for i in GEAR[t]] + BAG + CAR
    for iid in every:
        assert iid in by_id, "gátlisti vísar í atriði sem er ekki til: " + iid
        assert not by_id[iid].get("pp"), "atriði sem er talið á hverjum stað á ekki heima í gátlista: " + iid
    for iid in STOCK:
        q = by_id[iid].get("q")
        assert q and q[1] in DAILY, "birgðalína þarf viðmið á dag: " + iid
    gear = [i for t in sorted(GEAR) for i in GEAR[t]]
    assert sorted(GEAR) == [1, 2, 3, 4]
    assert len(set(STOCK)) == len(STOCK) and len(set(gear)) == len(gear) and not (set(STOCK) & set(gear)), "sama atriði tvisvar í þrepalistunum"
    assert len(set(BAG)) == len(BAG) and len(set(CAR)) == len(CAR)
    for t, ids in GEAR.items():
        for iid in ids:
            q = by_id[iid].get("q")
            assert not (q and q[1] in DAILY), "atriði með viðmið á dag á heima í birgðum: " + iid
    ncats = max(it["c"] for it in items)
    assert len(set(r[0] for r in REVIEW)) == len(REVIEW)
    for rid, c, n, d in REVIEW:
        assert 1 <= c <= ncats and n and d and d.endswith(".") and not n.endswith("."), rid
    assert len(FIRST) == 10 and len(set(f[0] for f in FIRST)) == 10
    for iid, hint in FIRST:
        it = by_id[iid]
        assert iid in STOCK or iid in GEAR[1], "tíu atriði fyrst eru af fyrsta þrepinu: " + iid
        assert it["t"] == 1 and it["c"] != 9, iid
        assert hint and hint in (it.get("v") or ""), "setningin þarf að standa í prófunartexta atriðisins: " + iid
    extra["quick"] = {
        "first": [{"id": iid, "h": hint} for iid, hint in FIRST],
        "stock": list(STOCK),
        "gear": {str(t): list(GEAR[t]) for t in sorted(GEAR)},
        "bag": list(BAG),
        "car": list(CAR),
        "review": [{"id": rid, "c": c, "n": n, "d": d} for rid, c, n, d in REVIEW],
    }
    return 0
