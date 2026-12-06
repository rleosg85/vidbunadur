# Skil: áætlun úr reiknivélinni, innkaupalisti, pöntun og móttaka (app 0.15)

Svar við verkbeiðni ChatGPT 6. desember 2026, „Reiknivél, vara, pöntun og staðfestar heimilisbirgðir“. Fyrsta afhendingin er í kóða og prófuð. Hún er birt í prufuumhverfinu. Framleiðslan er óbreytt (0.14.1) þar til eigandinn samþykkir birtingu.

## 1. Hvar breytingarnar liggja og hvað var borið saman

| | |
|---|---|
| Grein | `claude/reiknivel-samthaetting`, ofan á `claude/lota-a-rett-astand` (PR #2, oddur `be80496` = 0.14.1) |
| Commit | `c6948da` kjarni, viðmót og próf · `a13a82c` enska · `47ae7fc` skjásaga, þrepaval á ensku · `fcf92f9` sýnidæmi · `6e8b51f` próf á leið til baka · og þessi skjöl |
| Smíð í prufu | úr `47ae7fc` (síðari commit breyta aðeins prófum og skjölum) |
| Borið saman | app 0.14.1 (`be80496`, framleiðsla `1796592078-6108`) og 0.15 |
| Vefurinn | `main` `3c98cdd`, `vefur/reiknivel/index.html`, Git-blob `d65a5ffb…`: sami blob og `vefur/index.html` í pakkanum. Vefnum var ekki breytt. |
| Reglur | `2026-12-06.1`, eins á vef og í appi |

`main` og vefurinn standa óbreytt. Greinin rekst ekki á `vefur/reiknivel` á `main`: hún snertir aðeins `app/` og `skil/`.

## 2. Hvað 0.15 gerir

Ný síða, **Innkaup**, undir *Meira*. Leið að henni er líka á forsíðunni og efst í gátlistunum.

1. **Opna áætlun.** Notandinn velur skrána sem *Vista áætlun* í reiknivélinni bjó til. Ekkert er sent neitt og skráin breytir engu fyrr en forskoðun er samþykkt. Skrá sem er skemmd, of stór (yfir 1 MB), á röngu sniði eða í óþekktri útgáfu er hafnað með skýringu og fyrri staða helst.
2. **Forskoðun.** Notandinn velur stað (sjálfgefið A). Hver lína fær einn af fjórum flokkum:
   - *sama tala*: appið og áætlunin segja það sama, ekkert að gera;
   - *verður skráð*: appið hefur enga tölu á staðnum og talan úr áætluninni er skráð (hægt að afvelja);
   - *val*: appið og áætlunin stangast á; tala appsins gildir þar til notandinn velur;
   - *aðeins á áætlun*: lína sem varpast ekki á atriði appsins (gæludýr, sápa, blautþurrkur). Hún er varðveitt og sýnd. Eigin matvara úr áætluninni verður eigið atriði í Mat.
   *Hætta við* skrifar ekkert.
3. **Innkaupalisti fyrir staðinn.** Hver lína sýnir Þörf, Til á staðnum, Í pöntun og Vantar, og fjölda pakkninga (til dæmis 12 × 5 L). Varanlegur búnaður er aðeins keyptur upp að markmiði, óháð tímabili: eitt útvarp til, ekkert útvarp keypt. Efst stendur *Næsta skref*. Línur má afvelja; óvalin matvara sýnir hve mikil orka vantar þá. Vatn má kaupa eða fylla á heima (ílát reiknuð). Fyrir langt tímabil sést heildarnotkun, innkaupalota, heilir dagar og fyrsti ótryggi dagur saman. Það sem er umfram 14 daga geymsluviðmiðið sést sér og er ekki keypt.
4. **Panta valið.** Notandinn skrifar seljanda ef hann vill. Pöntunin geymir línur og magn. **Pöntun hækkar aldrei birgðir.**
5. **Skrá móttöku.** Magn sem kom, staður og afhendingarnúmer (valfrjálst). Birgðir hækka aðeins hér.
6. **Sækja innkaupalista** sem CSV: vöruheiti og magn, engar upplýsingar um heimilið.

Allt virkar á íslensku og ensku. Heiti vara úr áætluninni eru ekki þýdd.

### Gögn

Tvö ný skjöl bætast við einkagögn notandans, `plans` og `orders` (pantanir og móttökur). Móttaka er skráð í pöntunina og í birgðafærslu atriðisins í sömu vistun. Birgðafærslan man hvaða móttökur eru komnar inn (`ri`) og hvenær talið var á staðnum (`ct`).

- **Auðkenni áætlunar.** Skrá án `planId` fær fingrafar af innihaldinu: lyklar raðaðir, tölur sem strengir lesnar sem tölur, afvalið raðað. Sama skrá gefur sama lykil á öllum tækjum. Vefurinn vistaði áætlunina aftur í skjásögunni og hún fékk sama lykil og upprunalega skráin (`p1669f849c4de051b6d5fc45a0103`). Skrá með `planId` og `revision` (tillaga pakkans) fær lykil af `planId` og ný útgáfa tekur við af þeirri eldri.
- **Auðkenni móttöku.** Með afhendingarnúmeri er auðkennið reiknað af pöntun, línu og númeri og er því það sama á öllum tækjum. Án númers fær hver móttaka nýtt auðkenni, svo tvær lögmætar móttökur með sama magni teljast báðar.
- **Rof í vistun.** Eftir samstillingu fer appið yfir móttökur sem eru skráðar en ekki komnar í birgðir og bætir þeim inn einu sinni. Móttaka sem var skráð áður en talið var á staðnum bætist ekki ofan á talninguna.
- **Eldri útgáfur.** 0.14.1 og eldri hunsa `plans` og `orders`, bæði við lestur og samstillingu.

### Reiknikjarninn

`app/src/aaetlun.js` er sjálfstæður kjarni sem vinnur án nets og án skjás, í vafra og í Node. Reglur vefsins (`2026-12-06.1`) eru fluttar óbreyttar: aldursbil og orka, notkun á tímabili, innkaupalota og pakkningar. Ofan á þær koma lestur skrár, fingrafar, samanburður við birgðir á stað, innkaupalisti, pöntun og móttaka. Tillaga: vefurinn hleður sömu skrá í stað eigin afrits af reglunum, svo einn kjarni þjóni báðum. Það er ekki gert í þessari afhendingu, því vefnum er ekki breytt án samþykkis.

## 3. Ákvarðanir og rök

- **Staður er valinn í appinu.** Skráin ber engan stað, ekkert heimilisauðkenni og ekkert pöntunarnúmer.
- **Talning appsins gildir.** Engin tala er yfirskrifuð án vals notandans (IN03).
- **Varanlegur búnaður er ekki keyptur aftur** þótt tímabilið lengist (CA04).
- **Vatn umfram 14 daga** er sýnt sem framreiknuð notkun, ekki sem innkaup. 14 daga viðmiðið kemur úr verkefnislýsingu appsins; vefurinn framreiknar til loka tímabilsins. Bæði sjást samtímis (ST02).
- **Engir sölutenglar í 0.15.** Seljandi er frjáls texti. Tenglar bíða vörugagna með verði, dagsetningu og uppruna, og samþykktrar aðildar þar sem þóknun er greidd (sjá `02_Birgjar_og_tekjur.md`).
- **Ekkert fer út.** Appið sækir ekkert á netið og sendir ekkert. CSV-listinn ber aðeins vöruheiti og magn.

## 4. Próf: fyrir og eftir

Keyrt 6. desember 2026 á sömu vél. 0.14.1 = `be80496`, 0.15 = smíð úr `47ae7fc` með prófum úr `6e8b51f`.

| Prófasafn | 0.14.1 | 0.15 |
|---|---:|---:|
| `node test/core.test.js` | 59 | 59 |
| `node test/samvinna.test.js` | 12 | 12 |
| `node test/uttekt.test.js` | 10 af 10 | 10 af 10 |
| `node test/aaetlun.test.js` (nýtt) | – | 26 |
| `python3 test/browser_test.py` | 78 | 78 |
| `python3 test/enska_test.py` | 15 | 15 |
| `python3 test/innkaup_test.py SLÓÐ/0.14.1` (nýtt) | – | 12 |
| `python3 test/skjasaga.py SLÓÐ/reiknivel/index.html` (nýtt) | – | 3 athuganir, 9 skjámyndir |
| `python3 test/afturkollun_test.py SLÓÐ/0.12` | 3 | 3 |
| `python3 test/enska_skrid.py` | – | 0 óþýdd |

Engar villur í console í neinu vafraprófi. Í `browser_test.py` breyttist ein festing: leiðirnar á forsíðunni eru sex, Innkaup bættust við. Fjöldi prófa er sá sami.

**Frávik og athugasemdir**

- Skrið á ensku fann fjórar óþýddar setningar sem gögn úr áætluninni drógu fram í eldra efni. Þær eru þýddar í `a13a82c`. Eftir standa 12 ábendingar sem allar eru eiginnöfn inni í enskum texta (staðurinn „Varahúsið (B)“, „Æð.is“, vöruheitið „Finn Crisp Original hrökkbrauð“, eigið atriði) eða ensk orð með broddstaf („purée“).
- Skjásagan fann tvær villur í ensku á síma, báðar frá 0.14: síðasta þrepið („1 year+“) klipptist af og tilkynningin um ensku var merkt óþýdd. Hvort tveggja er lagað í `47ae7fc` og prófað frá 320 til 1200 punkta breiddar.
- Prófskrár pakkans (`vefur/test-calc.cjs`, `vefur/test-routes.mjs`, `prof/profa-daemi.cjs`) voru ekki keyrðar. Tölurnar sem þær prófa eru í `aaetlun.test.js`: vika fyrir fjóra 84 L, 60 L vantar, 12 pakkar, 49.350 kcal og tvö höfuðljós; ár 366 dagar og 4.392 L; ungbarn 31 dagur, 18,6 L og 29 × 1.099 kcal.

## 5. Samþykkisprófin (`prof/samthykkisprof.csv`)

| Nr | Staða | Hvar prófað |
|---|---|---|
| IN01 | ✓ | kjarni, innkaup á síma, skjásaga með skrá sem vefurinn vistaði |
| IN02 | ✓ | sama skrá tvisvar á sama tæki; á öðru tæki gefur sama skrá sama lykil (kjarni), ekki prófað á tveimur raunverulegum tækjum |
| IN03 | ✓ | kjarni og innkaup |
| IN04 | ✓ | kjarni og innkaup |
| ST01 | ✓ | kjarni |
| ST02 | ✓ | kjarni og viðmót (langt tímabil) |
| ST03 | ✓ | kjarni og innkaup |
| ST04 | að hluta | tvær ólíkar móttökur á tveimur tækjum án nets teljast báðar eftir samstillingu. Tvær ólíkar handtalningar á sama hlut sameinast í sömu niðurstöðu á báðum tækjum (síðasta skráning gildir), en sýnileg úrlausn ágreinings er ekki smíðuð |
| CA01 | ✓ | kjarni |
| CA02 | ✓ útreikningur | kjarni; auð mjólkurskráning fær eigin athugasemd í appinu, án sérstaks prófs |
| CA03 | ✓ | kjarni |
| CA04 | ✓ | kjarni og innkaup |
| PU01 | bíður | engin vörugögn með verði og fáanleika eftir póstnúmeri; enginn hnappur lofar einni afgreiðslu |
| PU02 | bíður | engir sölutenglar í 0.15 |
| RC01 | ✓ | kjarni, innkaup og skjásaga |
| RC02 | ✓ | kjarni og innkaup |
| RC03 | ✓ | kjarni |
| UX01 | að hluta | sími í Chromium (390 × 844, snerting), íslenska og enska, vistun og endurhleðsla, CSV, skjálesaramerki yfirfarin með skriði. Ekki prófað í raunverulegum farsímavafra, án nets eftir fyrstu opnun eða við prentun Innkaupa |
| UX02 | bíður | opinberu slóðirnar eru prófaðar eftir samþykkta birtingu |

## 6. Sannreynt, óleyst og háð birgjum

**Sannreynt**
- Skrá sem reiknivélin á `main` vistar opnast í appinu og gefur sömu tölur og prófskráin.
- Skilgreiningin á árangri: 24 L og eitt útvarp til; 60 L á innkaupalista og ekkert útvarp; eftir 20 L móttekna á A standa þar 44 L og 40 L vantar; næsta skref sést allan tímann.
- Sama skrá og sama móttaka tvisvar breyta engu. Hætt við óafhent magn lokar pöntuninni.
- 0.14.1 les afrit úr 0.15 og sýnir birgðirnar (64 L).
- Prufuumhverfið opnast í skoðara gripa með Innkaup-síðunni og engum villum.

**Óleyst**
- Sýnileg úrlausn þegar tvær handtalningar stangast á (ST04).
- Próf í raunverulegum síma, án nets, og prentun Innkaupa (UX01).
- Vefurinn hleður ekki enn sama kjarna og appið.
- Fleiri vörur í varpinu: sápa og blautþurrkur eiga engin atriði í gátlistum appsins og standa sem *aðeins á áætlun*.
- Fimm sjálfboðaliða prófið (lýst í `02_Birgjar_og_tekjur.md`).

**Háð birgjum eða samningum**
- Verð, fáanleiki eftir póstnúmeri og sendingarkostnaður (PU01).
- Sölutenglar með þóknun og merkingu (PU02): aðild að hverju samstarfi.
- Karfa í gegnum forritaskil verslunar: heimild viðskiptavinar og samningur.
- Heildarpakki með einni afhendingu: samningsbundinn afgreiðsluaðili.

## 7. Leið til baka

Framleiðslan er 0.14.1. Ef 0.15 verður birt og þarf að draga hana til baka:

1. **Fyrst afrit í 0.15:** *Meira → Gögn og afrit → Sækja afrit.* Afritið geymir allt, líka áætlanir, pantanir og móttökur.
2. **Birta 0.14.1 aftur** á sama grip úr `be80496` (sömu skref og við birtingu 0.14.1).
3. **Birgðir haldast.** Móttaka er skráð í sömu birgðafærslur og 0.14.1 notar, svo allt sem kom sést áfram á réttum stað. Prófað: 0.14.1 les afrit úr 0.15 og sýnir 64 L á A.
4. **Áætlanir og pantanir** sjást ekki í 0.14.1. Hjá notanda með samstillingu standa þær óhreyfðar í geymslu hans: 0.14.1 hvorki les né skrifar skjöl sem það þekkir ekki. Á tæki án samstillingar heldur 0.14.1 þeim ekki í minni tækisins, en afritið úr skrefi 1 geymir þær. Þegar 0.15 eða nýrri kemur aftur birtast þær úr geymslunni eða með því að lesa afritið inn.

Tillaga fyrir næstu útgáfu: að appið haldi óþekktum skjölum í minni tækisins, svo afturhvarf frá síðari útgáfu tapi engu á tæki án samstillingar heldur.

## 8. Betra sem handvirkt skref í fyrstu útgáfu

- **Móttaka** er skráð með höndunum. Smellur á vörusíðu eða í körfu, eða skilaboð frá verslun, skrá ekkert sem móttekið.
- **Seljandi** er frjáls texti í stað vörutengla, þar til vörugögn og aðild liggja fyrir.
- **Karfa í verslun:** CSV-listinn er tekinn með í búðina eða í vefverslun. Forritaskil Krónunnar krefjast aðgangslykils notandans sjálfs; appið á ekki að biðja um hann (sjá `02_Birgjar_og_tekjur.md`).
- **Varp á vörum** (sápa, blautþurrkur, gæludýr): sýnt sem *aðeins á áætlun* þar til gátlistarnir fá samsvarandi atriði.
- **Ágreiningur um talningu:** notandinn velur, appið giskar ekki.

## 9. Það sem bíður eigandans

- Samþykki fyrir birtingu 0.15 í framleiðslu. Eftir birtingu prófa ég báðar opinberu slóðirnar, prentun og niðurhal, og skrái útgáfukvittun.
- Ákvörðun um birgja og samninga (`02_Birgjar_og_tekjur.md`, „Næstu skref eigandans“).
