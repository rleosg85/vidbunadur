# Viðbúnaðarkerfið 0.14: íslenska og enska

6. desember 2026. Svar við enska pakkanum (`Vidbunadur_EN_Tier1_Tier2_Claude_2026-12-06.zip`) og beiðninni „Uppfærðu núna allt, og bjóðum upp á útgáfu á ensku“. Unnið í röð pakkans: samanburður við 0.12, rofi á hverju lagi, enski textinn yfirfarinn eftir skjám, kvikar setningar, próf og birting.

## Afhending

| Atriði | Staða |
|---|---|
| Grein og commit | `claude/lota-a-rett-astand`. Kóðinn sem smíðar birtinguna er commit `f467f436e238791d8f0f6580a880bd250cf9f151` (fjögur commit með kóða í þessari lotu: `b7e2791`, `bfae6a6`, `167ea3e`, `f467f43`). Skilaskjölin koma í næsta commit á sömu grein. Ekkert á `main` og engin merki. |
| Framleiðsla | **Birt.** https://claude.ai/artifact/B9RgRFMELLQrCActoP3HSY, birting `1796574150-ef48`. Fyrsta enska birtingin fyrr í dag var `1796572424-a4b5`; 0.12 var `1796511636-f266`. Opinber eins og áður, keyrsluútgáfa 0.2.100, getur `db`, `downloads` og `user`. |
| Prufuumhverfi | https://claude.ai/artifact/H5LPUMPn1ZDjaG7Un2bfPg, birting `1796574140-2509`. Sömu níu skrár og í framleiðslu, sama sha256. Heitið er enn „0.13, prufa“. |
| Útgáfur | App 0.14. Efnisútgáfa óbreytt `2026-12-06.1`: enskan er birtingarlag, ekki nýtt efni. |
| Parið | `gogn/listauppskrift` (íslenska) og `gogn/listauppskrift_en` (enska) í sama commit. Sjá `02_Vefurinn_a_ensku.md`. |
| Samvinnufrumgerðin | Óbreytt, aðeins á íslensku (birting `1796558569-715b`). |
| Útgáfukvittun | `04_Utgafukvittun_0.14.json`. |

Framleiðsla keyrir nú kóða af grein sem er ekki komin á `main`. PR #2 ber hann; eigandinn sameinar.

## Hvernig tungumálið er valið

- **Rofinn.** „Íslenska / English“ í haus á öllum skjám, bæði í einfalda viðmótinu og öllu kerfinu, og aftur undir Meira / More. Hann breytir aðeins birtingunni: síða, kafli, hök, heimili, sviðsmynd og staðir haldast.
- **Röðin.** Vísbending í slóð (`?lang=en` eða `#lang=en`) gengur fyrst og geymist. Síðan val sem er geymt á tækinu (`vidbunadur:mal`). Síðan merking neyðarútgáfu (`data-mal`). Síðast tungumál vafrans: enska ef fyrsta tungumálið er enska, annars íslenska.
- **Geymsla.** Valið er geymt á tækinu einu. Það fer ekki í afrit, einkasvæðið eða gögn sem gestir sjá.
- **Niðurhal.** Bókin, stök blöð, opnu blöðin fjögur, prentblöð og neyðarútgáfan fara út á því tungumáli sem er valið. Neyðarútgáfan ber báðar málgerðir og rofann með sér og opnast án nets.
- **Raunveruleg hýsing.** Í birtingarumhverfinu (sama skoðari og keyrsla, með skránum úr framleiðslu) opnast appið á ensku í enskum vafra, rofinn virkar og engar villur koma í console. Á claude.ai sjálfu tókst ekki að prófa: síðan biður gest að skrá sig inn áður en appið opnast, og innbyggði vafrinn er ekki innskráður. Óvíst er hvort `?lang=en` í slóð claude.ai berst inn í appið, því appið keyrir í ramma á öðru léni. Rofinn og tungumál vafrans virka óháð því. Vefurinn ætti því að segja enskum gestum að velja English efst, frekar en að treysta á slóðina.

## Yfirferð enska textans

Pakkinn kom með 3.024 vélþýðingum. Þær sem birtast í appinu, 2.704 talsins, voru allar bornar saman við íslenskuna, ein og ein, eftir skjám og flokkum. Sérfræðiröðin fyrst (vatn, hiti, heilsa, börn og umönnun, eldvarnir, veiðar, öryggi), síðan rýming, samvinna og merking móttöku, allt viðmótið, og loks aðrir flokkar, heiti og heimildir.

| Svæði | Samþykkt | Leiðrétt |
|---|---:|---:|
| Sérfræðiröðin og heimildatöflur | 105 | 469 |
| Rýming (8) og samvinna (13) | 23 | 148 |
| Viðmót appsins | 471 | 677 |
| Matur, orka, hreinlæti, fjarskipti, skjöl, verkfæri | 110 | 444 |
| Heiti flokka og heimildaskrá | 139 | 121 |
| **Alls** | **848** | **1.859** |

69% vélþýðinganna þurftu leiðréttingu. Dæmi um villur sem hefðu farið út: „Spruces are protected“ fyrir friðun grenja (refa), „baking soda“ fyrir vítissóda, „tranquilizers“ fyrir róandi hlut barns, „Ice is only gone if…“ um ísöryggi, „The route is difficult for adults with children“ þar sem stóð að leiðin væri fær, „Iodine tables“, „Pressure tanks“ fyrir þrýstiumbúðir, „Fire gel“ fyrir brunagel og „Kerosene stove“ fyrir hitara.

Talningin nær líka yfir þrjár línur vatnstöflunnar (síur og klórdíoxíðtöflur) sem ChatGPT hafði ritstýrt. Þær sögðu annað en fyrirvararnir við X01-1-01 og X01-1-03, til dæmis að virkni klórdíoxíðs á Cryptosporidium „færi eftir aðferð og vöru“ þar sem íslenskan segir að það virki aðeins að hluta. Nú er orðalagið eins í fyrirvörum, prófunartexta og töflu, eins og `INTEGRATION.md` (liður 7) biður um.

Merking móttöku er eins alls staðar: magn á leiðinni telst á hvorugum staðnum fyrr en viðtakandi skráir móttöku; ósk eða boð er ekki afhending; skemmt eða ókomið bætist ekki við áfangastaðinn.

Auk þess skrifaði Claude enskan texta við 264 setningar sem bættust við í 0.13 og 0.14, 101 sniðmát fyrir setningar með tölum og mynstur í `app/src/i18n_mynstur.js` fyrir setningar sem raðast saman úr hlutum. Hver kvik setning fær eina heila enska setningu með réttri fleirtölu.

**Þetta er yfirferð Claude, ekki undirskrift sérfræðings.** Pakkinn bað Claude að fullgilda þessa flokka, og það var gert á móti íslenska frumtextanum, en enginn lyfjafræðingur, heilbrigðisfulltrúi eða slökkviliðsmaður hefur lesið enskuna. Mælt er með að sérfræðingur lesi flokka 1, 5, 9 og 11 og lagasamantektir 14 og 15 áður en enska útgáfan er kynnt sérstaklega. Ef eigandinn vill loka þeim aftur nægir að taka viðkomandi `yfirferd_*.json` úr `app/i18n/en/claude/` og smíða: þá birtast þeir á íslensku með merkingunni „English text pending review“.

## Haldið og óþýtt

- **Ritstjórnarhald.** Níu atriði um skotvopn standa með hlutlausri enskri fyrirsögn (t.d. „Hunting equipment record“). Þrír lýsingartextar þeirra standa á íslensku, merktir „Icelandic only, English pending review“. Ekkert annað er lokað.
- **Óþýtt.** Ekkert. Skrið á ensku (`test/enska_skrid.py`) smellir á hvern hnapp á hverjum skjá, í tómu kerfi og með raunhæfum gögnum, og les líka merki skjálesara. Fyrsta umferð fann 141 setningu og 940 merki skjálesara á íslensku. Síðasta umferð fann ekkert nema skráningu notandans.
- **Skráning notandans** er aldrei þýdd: heiti staða, eigin atriði, valheiti og athugasemdir standa eins og þau voru skrifuð. Sjálfgefin heiti staða sem verða til við uppsetningu á íslensku eru skráning og standa því á íslensku.

## Próf

| Svíta | Niðurstaða |
|---|---|
| Kjarnapróf | 59 standast |
| Samvinnupróf | 12 standast |
| Úttektardæmi | 10 af 10 |
| Vafrapróf (íslenska) | 78 standast, engar villur í console |
| Leið til baka (0.12 ↔ 0.14) | 3 standast |
| Samstaða opnu blaðanna við uppskriftina | 4 listar, 0 frávik |
| **Enska (`test/enska_test.py`)** | **15 standast** |
| Skrið á ensku | 0 óþýdd |

Allar svíturnar voru keyrðar á lokasmíðinni (commit `f467f43`), sem er sú sem er birt.

Ensku prófin: sjálfgefið tungumál eftir vafra; vísbending í slóð sem geymist; skýrt val gengur fyrir vafranum; rofinn sést á öllum skjám; útlit án hliðarskruns og án klippts texta á síma og tölvu; skipti halda síðu, hökum og öllum skráðum gögnum; **jafngildi** (sama uppbygging, sama staða og sömu tölur á sex skjám á íslensku og ensku); enginn skjár sýnir `undefined`, `NaN` eða `null`; opnu blöðin og gátlistablöðin á ensku með sömu röð atriða; **prentun á A4** (opnu blöðin, ísskápsblaðið og bókin með gögnum heimilis taka jafn margar síður á ensku og íslensku); prentblöð og bók; neyðarútgáfan án nets; leið gests (forsíða, þrír dagar, ísskápsblaðið, appið); öryggislokun; og að engin lokuð færsla beri enskan texta.

Skriðið merkir níu strengi sem eru þó á ensku: þeir bera skráningu notandans úr prófgögnunum (staðinn „Varahúsið (B)“ og eigið atriði „Vatnstankur 200 L í geymslu“) eða orð með stöfum sem skriðið telur íslenska („purée“, „Æð.is“).

## Prentun á A4

Enskan tekur meira pláss en íslenskan. Óstytt fór enska prentunin yfir á aukasíðu á þriggja daga blaðinu, yfirferðarblaðinu og í bókinni með gögnum heimilis (19 síður í stað 18). Orðum var fækkað þar til síðurnar urðu jafn margar; letur, spássíur og bil eru óbreytt, og hver fyrirvari heldur merkingu sinni og öllum skilyrðum. Stytt var: fjögur heiti í burðartösku og bíl, fyrirvarar við V01-1-01, X11-loftun og V08-1-03, sex lýsingar á yfirferðarblaðinu og fóturinn á opnu blöðunum. Allur listinn með enska textanum sem gildir er í `02_Vefurinn_a_ensku.md`.

| Blað | Síður á íslensku | Síður á ensku |
|---|---:|---:|
| Fyrstu þrír dagarnir | 2 | 2 |
| Burðartaskan | 1 | 1 |
| Bíllinn | 1 | 1 |
| Yfirferð tvisvar á ári | 1 | 1 |
| Tíu atriði fyrst (ísskápsblaðið) | 1 | 1 |
| Bókin, með gögnum fjögurra manna heimilis | 18 | 18 |

Breytingar á eldri prófum: útgáfan er lesin úr kóðanum í stað `0.13` (tveir staðir), og í OP-02 er texti V04-1-01 talinn tvisvar í smíðinni (grunnurinn og lykill enska textans).

## Villur sem nýju prófin fundu

- Bókin, stök blöð og opnu blöðin fóru út **á íslensku** þótt enska væri valin: þýðingin hljóp yfir skjal merkt `lang="is"`. Lagað.
- Þúsundaskil: `2.100` stóð óbreytt á ensku. Lagað (`2,100`).
- Breytuheiti rakst á í mynstrum og gaf „Water, undefined“. Lagað; prófið á `undefined` gætir þess.
- Þrepastikan klippti „1 year or longer“ á tölvuskjá. Nú „1 year+“, eins og „1 ár+“.
- Enska prentunin var lengri: bókin með gögnum heimilis 19 síður á móti 18. Lagað með styttri texta (sjá „Prentun á A4“).
- Vatnstaflan sagði annað um síur og klórdíoxíðtöflur en fyrirvarar atriðanna. Samræmt.

## Íslenskur texti sem breyttist eftir pakkann

Sjá `03_Islenska_breytt_eftir_pakka.json`. Fimm reitir breyttust og einn bættist við, allir í vatnshreinsun: `X01-1-01` (v, fyrirvari 1) og `X01-1-03` (v, fyrirvarar 2 og 3, nýr fyrirvari 4). Auk þess heimildartexti HFERD og efnisútgáfan. Enskan fylgir nýja textanum. Vefurinn á ensku þarf að fylgja; hann á að taka textann úr `listar.en.csv` (sjá `02_Vefurinn_a_ensku.md`).

## Það sem bíður

| Verk | Hver |
|---|---|
| Sameina PR #2 í `main` (framleiðsla keyrir hann nú) og merkja `app-v0.14` | Eigandinn |
| Birta enska lista á vefnum úr `listar.en.csv` (17 textar eru aðrir en í pakkanum, þar á meðal fyrirvarar við X01-1-01 og X01-1-03) og nota ensku PDF-skrárnar úr `05_Appbok_en/` eða gera prentpakkann aftur | ChatGPT og vefaðili |
| Sérfræðingur lesi ensku í flokkum 1, 5, 9, 11 og lagasamantektum 14 og 15 | Eigandinn velur |
| Samvinnufrumgerðin á ensku | Claude, ef óskað |
| Ensk sjálfgefin heiti staða þegar uppsetning fer fram á ensku | Claude, ef óskað |
