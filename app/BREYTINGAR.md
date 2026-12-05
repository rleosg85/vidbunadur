# Viðbúnaðarkerfið 0.7: afgreiðsla á útgáfu ChatGPT 0.6.1

4. desember 2026. Birt útgáfa: `1796407492-41b1`. Grunnur að næsta afhendingarpakka. Engin persónugögn.

## Hvað barst

- `Vidbunadarkerfid_v0.6.1.html` (1.490.459 bæti): breytt smíði ChatGPT á kerfinu, ekki rýniskrár á umsömdu skilasniði.
- Zip-skráin sem fylgdi er afhendingarpakkinn v0.6 óbreyttur (sama sha256).
- Skráin var lesin sem gögn. Mismunur við v0.6 var lesinn í heild: `core.js` 28 línur, `app.js` 189 línur, `style.css` 53 línur, `seed.js` tvö atriði, þrjár heimildir og þrjár töfluraðir, og nýtt `visuals`-lag.

## Tekið upp

| Úr 0.6.1 | Afgreiðsla |
|---|---|
| Tákn (509) og kort tákna á 909 atriði, 110 undirflokka og 15 flokka | Tekið upp sem hreinsuð gögn (`assets/visuals`), kóðinn endurskrifaður. 508 tákn, merkið teiknað í kerfinu. |
| 36 myndir | Teknar upp, minnkaðar í 160 px (582 → 224 KB), teiknaðar sem bakgrunnur. |
| X06-brennsla: brennsla á pappír og timbri → geymsla flokkaðs úrgangs | Tekið upp eftir lestur á 9. gr. laga nr. 55/2003. |
| X03-varahitunarprof: varfærnara heiti og aðferð | Tekið upp með orðalagsbreytingu. |
| Heimildir URGLOG, UNORK, GRCO og þriðja slóð á AV | Teknar upp eftir að hver slóð var opnuð og lesin. |
| Töfluraðir: Orka, Börn, Kolmónoxíðskynjari | Teknar upp, orðalag samræmt. |
| Ónothæf atriði teljast ekki í greiningunni | Tekið upp, en miðað við virka merkingu (sjá neðar). |
| Eldsneyti telst aðeins með samhæfu tæki | Tekið upp sem gögn (`pairs` í `SEED.needs`), steinolía bætt við. |
| Vatn: prófuð hreinsun gefur ekki óendanlega daga | Tekið upp með leið að „dugar“: staðfest ból, prófuð hreinsun og mæld afköst (`cap`). |
| Óprófað telst óvissa í fyrirsögn Stöðunnar | Tekið upp. |
| Samanbrotnir hlutar á atriðaspjaldi | Tekið upp að hluta: lýsing og viðmið sjást strax. |
| Æfing með hóp á A og B | Tekið upp, orðalag og fleirtala löguð. |
| Leiðartenglar í Rofi og Samvinna heimila | Tekið upp. |
| Letur ekki sótt frá Google | Tekið upp, og letrið fylgir nú kerfinu sjálfu. |

## Leyst á annan veg eða ekki tekið upp

| Úr 0.6.1 | Ástæða |
|---|---|
| Atriði merkt „vantar“ teljast ekki þótt magn sé skráð | Reglan las geymdu merkinguna. Merkt fyrst og talið á eftir gaf núll. Nú ræður virk merking, og skráð magn telst nema atriðið sé ónothæft. |
| Eldsneytispör skrifuð inn í reikniregluna | Flutt í gögn. Steinolíuofn átti ekkert eldsneyti í reglunni. |
| Stöðutákn sem línutákn | Ekki tekið upp. Stöðumerkin eru áfram sama mynstur og í rörunum. |
| Hillan „Síðast skráð“ á forsíðu | Ekki tekið upp. Nauðsynjasúlurnar taka plássið. |
| „Nauðsynjarnar tíu“ sem samanbrotinn listi | Leyst á annan veg: súlur á forsíðu og spjald undir hverri línu á Stöðunni. |
| Tákn framan við aðalfyrirsögn | Ekki tekið upp. |
| `visuals` sem skilyrði fyrir að kerfið ræsist | Leyst: kerfið virkar án sjónlags (prófað). |
| Litir skrifaðir beint í stílinn | Ekki tekið upp. Allt notar litabreytur kerfisins. |

## Fundið við yfirferð

- 322 af 509 táknum eru eins og tákn í Lucide (ISC-leyfi), 167 þeirra undir öðru heiti. Enginn leyfistexti fylgdi. Honum var bætt við og hann birtist undir Meira.
- Uppruna myndanna 36 er ekki hægt að staðfesta úr skránni: engin lýsigögn.
- `applyMark` bar saman við geymda merkingu, ekki þá sem notandinn sér. Lagað.
- „1 börn“ í æfingunni. Lagað.

## Nýtt umfram 0.6.1

- Forsíða: leit yfir alla flokka, ein súla á nauðsyn þar sem hún stendur verst, næsta skref eitt og sér.
- Staðan: lína í greiningunni opnar atriðin sem ráða (60 ólík atriði), talið beint á staðinn.
- Listinn: þéttari röð. Leit nefnir það sem passar á lengri þrepum.
- Nýtt atriði: X03-steinolia. Alls 910 atriði og 40 heimildir.
- Smíðin hafnar táknum sem vantar og öllu sem sótt væri af netinu.

## Opið

1. Mynd vantar fyrir „Salerni án fráveitu“.
2. Matarviðmið listans gefa 2.900–3.300 kcal en greiningin deilir með 2.100.
3. Einingar hópsins eru ekki festar á staði. Æfingin er aðeins hvað-ef.
4. Uppruni og leyfi myndanna 36 þarf staðfestingu áður en kerfið fer til annarra.

## Próf

`node test/core.test.js`: 37 standast. `python3 test/browser_test.py`: 43 standast, engar villur í console.

# Útgáfa 0.8: sjónræn yfirferð

4. desember 2026. Birt útgáfa: `1796410882-cb42`. Eigandinn bað um yfirferð á öllum myndum, táknum og merki, og „mjög sjónrænt“ kerfi.

- Nýtt merki: hús með hæðarmæli (`BRAND` í `app.js`).
- Myndreitur á hverju atriði (`tile`), með stöðumerki á horninu. Listinn, Til, talning, Staðan.
- Myndir á fyrirsögnum flokka, stöðum (A, B, Bíll, Hjá öðrum), línum nauðsynja og undir rörunum fimmtán.
- Hópurinn sem myndtákn (`isotype`), á forsíðu og Hópi.
- Tákn á þrepum, tegundum og sviðsmyndum.
- 40 atriði til viðbótar fengu mynd eftir heiti (`PIC_RULES`, `PIC_SKIP` í `build_visuals.py`). Alls 77.
- Hvert form geymt einu sinni: 508 heiti, 329 form (`ALIAS`).
- Villa frá 0.7 löguð: `import_visuals.py` las ekki eigindi með tölustaf (x1, y2), svo strik duttu úr sjö táknum.
- Öll tákn mæld: stærð, miðja, klipping. Ekkert gallað.

Vantar: myndir (46 í `09b_Myndabeidni.csv`, 10 í forgangi), þar á meðal fyrir salerni. Prentblöðin eru án merkis.

Próf: 37 á reiknireglum, 44 í vafra.

# Útgáfa 0.9: afgreiðsla á rýni ChatGPT á 0.8

4. desember 2026. Birt útgáfa: `1796417718-ec1a`. Birtu skrárnar sex eru þær sömu og voru prófaðar (sha256 borið saman). Pakkinn: `Vidbunadarkerfid_v0.8_Ryni_myndir_og_stofnanaprof_til_Claude.zip` (sha256 byrjar á `c50207233d79`). Lesinn sem gögn, ekkert úr honum keyrt.

## Staðfest áður en nokkru var breytt

Dæmin þrjú úr rýninni voru endurkeyrð á 0.8 og reyndust rétt. Allt þrennt voru villur í 0.8:

1. Vatn: ból staðfest á A og sía og vinnuæfing á B gáfu B `ok` og óendanlega daga, með geymt vatn ótalið. `src` leit ekki á stað og `cap` leit á hak en ekki lítra.
2. Matur: 4 kg af hrísgrjónum merkt ónothæf gáfu 0 daga í greiningunni en 14.400 kcal og rúma þrjá daga í samantektinni, og 14 kg en ekki 18 á innkaupalista.
3. Viður: 3 m³ og 0,7 m³ á viku gáfu 30 daga í hitun og aðra 30 í eldun, án þess að segja að þetta væri sami stafli.

## Tekið upp

- **Vatn.** Innflæði telst aðeins þegar ból (`X01-2-01`), prófuð hreinsun og mæld afköst (`V01-3-03`) eru öll staðfest á sama stað. Afköstin eru tala í lítrum á dag á staðnum, ekki hak. `X01-3-14` er nú `sup`: styður matið, gefur enga daga. Daglegt uppgjör: geymt + innflæði − þörf (`waterLedger`). Óstaðfest leið lengir aldrei þekkta endingu. Ef hún myndi duga er staðan „óstaðfest“.
- **Tala á stað (`pp`, `un`) og staðfesting á stað (`vp`).** Ból og afköst eru talin og staðfest á hverjum stað fyrir sig (`ppRank`, `setVerified`). Tölurnar leggjast ekki saman, staðfesting á A gildir ekki á B, og ný tala er óstaðfest þar til hún er staðfest. Merking á atriðinu öllu getur ekki staðfest stað. Eldri færsla án talna gildir aðeins á þeim eina stað sem hún var sett á.
- **Nýtanlegt magn.** Ein regla (`usableQty`, `usableAt`, `badAt`) fyrir stöðu, greiningu, samantekt, innkaup, CSV og prent. Skráð magn stendur í eignayfirliti.
- **Ónothæft á einum stað (`bp`).** Umfram tillöguna: „B helst sjálfstæður“ í viðmótsdæminu kallaði á það. Gátreitur við hvern stað.
- **Samnýtt eldsneyti.** `uses` í `needsAt`: sami forði í tveimur nauðsynjum er ein birgðatala. `sh` á færslu: aðskilin not margfalda vikunotkunina. Aðeins not sem tæki er til fyrir á staðnum teljast.
- **Kamína er ekki eldunartæki.** `X03-kamina` farin úr eldun. Eldað á viði: `X02-eldavel`.
- **Matur.** Reikniviðmið heimilis (`hh.kc`, dagsett í `hh.kcd`), sjálfgefið 2.100. Karfan reiknuð úr listanum hverju sinni (`basket`), tilbúnar máltíðir sér. Fasta talan „2.900 og 3.300“ farin úr töflu 2.
- **Vistun.** `saveLocal` skilar niðurstöðu. Villa: „Breyting óvistuð“ í haus og borði á öllum síðum, „Vista afrit“ úr minni, „Reyna aftur“. Heppnuð skrif: „Vistað á þessu tæki“.
- **Viðmót V-01 til V-05.** Fyrsta talning á tómu eintaki, engar tómar súlur, forsenda við hvern stað, aðgerðablað án skráningar efst í Rofi og æfing undir eigin fyrirsögn, talið/nýtanlegt/vantar upp á viðmið.
- **Atriðatextar.** Fimm breytingar úr `Breytingar.csv`, endurorðaðar (`scripts/edits_v09.py`), og `X02-eldavel` að auki.
- **Myndir.** 46 PNG fluttar inn sem 160 px WebP (`scripts/import_pics09.py`, kort í `assets/visuals/pics09.json`): 17 atriði, 19 undirflokkar, 3 nauðsynjar, staður C og 15 sviðsmyndir. Fjögur atriði sem rýnin nefndi fóru í `PIC_SKIP`. Uppruni og leyfi í `CREDITS`: 433 heiti úr Lucide 1.8.0, 75 teiknuð fyrir verkefnið, myndirnar úr myndgerð OpenAI og án opins leyfis.

## Ekki tekið upp, og hvers vegna

- Ný röð í töflu 1, „Afköst staðfestrar vatnsleiðar“: aðferðataflan vísar aðeins í skráðar heimildir (það er prófað) og engin þeirra fjallar um mæld afköst. Efnið er á atriðinu og í texta greiningarinnar.
- EPA sem heimild á `V01-3-03`: sú síða fjallar um sótthreinsun.
- WCAG22, PV90 og RKHEIM í heimildaskrá: engin tillaga vísaði í þær og þær voru ekki lesnar.
- „Vistun mistókst“ fyrir einkasvæðið: orðað „Aðeins vistað á þessu tæki“, því staðarafritið er til þegar svo stendur á.

## Frávik frá tillögum

- Vatn sem á prófaða síu en ekkert staðfest ból var „óstaðfest“ í 0.8. Nú ræður geymda vatnið og staðan er „þrýtur“ eða „vantar“. „Óstaðfest“ þýðir alls staðar: myndi duga ef það væri staðfest.
- Staðfesting á stað nær aðeins til bóls og afkasta. Prófun á búnaði (sía, ofn, eldavél) er enn merkt á atriðið: sía sem er til á tveimur stöðum og prófuð einu sinni telst prófuð á báðum. Opið.

## Samþykkisprófin sautján

| Próf | Staða | Hvar |
|---|---|---|
| V01, V02 | Stenst | kjarni og vafri |
| M01, M02, M03 | Stenst | kjarni og vafri (M02 í kjarna) |
| E01, E02 | Stenst | kjarni og vafri |
| F01 | Stenst | kjarni. Móttaka er aðeins skráð einu sinni og endurtekinn innlestur breytir engu. „Á leið“ sem sía í Til bíður (V-06). |
| G01 | Stenst | vafri: geymsla hafnar, viðvörun, afrit, endurheimt í nýju samhengi |
| G02 | Að hluta | neyðarútgáfa og endurheimt afrits eru prófuð í vafra. Uppsett tæki í flugham er óprófað. |
| V03 | Bíður | þarf tímalínu. Yfirferðardagur á mælingu fellir innflæðið þegar hann er liðinn. |
| E03 | Bíður | orkupör: rafhlöður, útvarp, hleðslubanki, rafstöð |
| H01 | Bíður | skipting hóps á staði sem vistuð sviðsmynd. Æfingin á A og B er til en óvistuð. |
| D01, L01 | Bíður | deiling milli heimila, lotur |
| A01, S01 | Bíður | þarf fólk: skjálesari, svarthvítt prent, afleysing eftir 90 daga |

## Próf

`node test/core.test.js`: 45 standast (37 eldri, 8 ný). `python3 test/browser_test.py`: 50 standast (44 eldri, 6 ný), engar villur í console.

# Útgáfa 0.10: stutta leiðin, einfalt viðmót og bókin

4. desember 2026. Birt útgáfa: `1796424593-7d40`. Birtu skrárnar sex eru þær sömu og voru prófaðar (sha256 borið saman). Tilefnið er gagnrýni eigandans á 0.9: kerfið kallar á of mikla skráningu og viðhald, það vantar einfalda gátlista sem krefjast lítillar orku og athygli, einföldun inni í kerfinu sem hægt er að grípa í, og bók til prentunar.

## Hvað var of þungt

Í 0.9 þarf hvert atriði merkingu, og til að greiningin segi eitthvað þarf magn á stað, yfirferðardag og oft staðfestingu á stað. Atriðin eru 910. Sá sem hefur klukkutíma á mánuði kemst aldrei í gegn, og kerfið sýnir honum þá tómar súlur og „óvíst“.

## Tekið upp

- **Gátlistar (`quick` í grunnlistanum, `scripts/edits_v10.py`).** 22 birgðalínur sem eyðast á dag, 98 línur um búnað og ráðstafanir á þrepunum fjórum (21, 24, 28, 25), burðartaskan 12 línur og bíllinn 11. Hver lína er atriði sem var þegar í listanum: ekkert nýtt atriði og enginn nýr texti um það.
- **Tíu atriði fyrst (`quick.first`).** Hlutmengi fyrsta þrepsins í þeirri röð sem gott er að byrja á. Setningin með hverri línu í bókinni er tekin orðrétt úr prófunartexta atriðisins (það er prófað).
- **Hak er merkingin „til“ á sömu færslu (`quickTick`, `quickState`, `quickCount`).** Það sem hakað er við stendur því í Til og Listanum. Á birgðum geymir færslan `sd`: dagana sem hakað var við. Á lengra þrepi stendur línan þá „að hluta“. Talið magn ræður alltaf og hak breytir því ekki. Hak er mat en ekki talning og gefur enga daga í greiningunni „Hvað brestur fyrst?“: hún er óbreytt.
- **Einfalt viðmót er sjálfgefið (`prefs.sm`).** Fimm flipar: Gátlistar, Til, Rof, Bókin, Meira. Allt kerfið er einum smelli frá undir Meira og neðst í gátlistunum, og valið geymist með gögnunum. Öll svæði opnast áfram af slóð. Einfalda viðmótið á sitt eigið þrep (`prefs.qz`) og byrjar á fyrstu þremur dögunum, líka hjá þeim sem hafa valið lengra þrep í öllu kerfinu.
- **Fjöldinn er spurður í gátlistunum sjálfum** þegar hann er óskráður: tveir reitir, fullorðnir og börn.
- **Yfirferð tvisvar á ári (`meta.rv`).** Tíu línur og einn dagur fyrir allt, í stað yfirferðardags á hverju atriði. Línurnar eru hönnunartillaga.
- **Bókin (`buildBook`).** Ein HTML-skrá á A4, sótt úr kerfinu og prentuð úr vafra: forsíða, tíu atriði fyrst, aðgerðablað þegar rafmagn fer, fólkið og fundarstaðir, fyrstu þrír dagarnir, birgðirnar fyrir öll tímabilin á einu blaði, þrjú lengri þrep, burðartaskan og bíllinn, yfirferð, og fimm töflur úr listanum (1, 2, 11, 14, 15). Sextán blöð. Prentuð fyrir skráðan hóp með hökum, fyrir aðra stærð án haka, eða án fjölda með viðmiðum á mann. Stök blöð fást líka. Letur, tákn og myndir fylgja skránni og hún sækir ekkert af neti.
- **Magn í heilum tölum (`quickQty`)** þar sem einingin er stykki, rúllur, pakkar og þess háttar, og í grömmum eða millilítrum undir einum. Aðeins í gátlistum og bók: viðmið listans og greiningin eru óbreytt.
- **Veiðitæki, vopn og öryggisráðstafanir fá ekki stað sjálfkrafa** þegar hakað er við (flokkar 14 og 15). Annað fer á fyrsta dvalarstaðinn, svo það teljist einhvers staðar.

## Opið

- Viðmið sem eru sett á heimili (salernispokar, gas til eldunar, dósaopnari) teljast einu sinni fyrir allan hópinn, þótt hann sé skráður sem þrjár einingar. Þangað til er ráðið að prenta bók fyrir hverja einingu.
- Sá sem aðeins hakar fær enga daga í greiningunni. Það er rétt, en „Staðan“ segir honum þá lítið. Óleyst hvort og hvernig hak á að birtast þar.
- Val á línum í gátlistana, tíu atriði fyrst og yfirferðarlínurnar eru mat og hafa ekki verið rýnd af öðrum.
- Prófað í Chrome á tölvu, líka í símabreidd. Ekki á raunverulegum síma og bókin hefur ekki verið prentuð á pappír.
- Afhendingarpakkinn til ChatGPT lýsir 0.9.

## Próf

`node test/core.test.js`: 52 standast (45 eldri, 7 ný). `python3 test/browser_test.py`: 59 standast (50 eldri, 9 ný), engar villur í console. Eldri vafraprófin keyra í öllu kerfinu og velja það undir Meira eins og notandi gerir.

Fundið við prófun: ræsiskrifta í prófunum sem las `localStorage` við upphaf endurhleðslu fékk stundum tómt svar (5 af 24 skiptum) og skrifaði þá yfir gögn prófsins. Prófin voru löguð. Kerfið sjálft les geymsluna seinna í hleðslunni og sýndi vandann ekki í 24 endurtekningum, en þetta er skráð hér því tap á staðargögnum væri alvarlegt.

# Útgáfa 0.11: tilbúið til deilingar

5. desember 2026. Birt útgáfa: `1796481131-0c85`. Birtu skrárnar sex eru þær sömu og voru prófaðar (sha256 borið saman). Tilefnið: eigandinn ætlar að deila síðunni með fyrstu skoðendum.

## Það sem deiling breytir

- Sá sem opnar síðuna af deilitengli, og boðinn gestur með skoðunar- eða athugasemdarétt, má ekki skrifa í gagnagrunn síðunnar, ekki heldur í sitt eigið svæði (`data/users/<id>/`). Þetta stendur í lýsingu á getu síðunnar og var staðfest með prófun: skrifi á stiginu `view` er hafnað, á stiginu `interact` ekki. Á einkaáskrift eru allir aðrir en eigandinn „utan“ og fá stigið `view`.
- Einkasvæði hvers og eins er lokað öllum öðrum, eigandanum líka. Reglur gagnagrunnsins eru sjálfgefnar og engin útgáfa hefur opnað `data/users`. Birtu skrárnar geyma engin persónugögn (leitað að nöfnum, samsetningu hópsins og auðkennum).
- Hjálparsíða Claude nefnir niðurhal skráa sem rétt sem bætist við með athugasemdarétti. Því er ekki gengið út frá að gestur á tengli geti sótt bókina.

## Tekið upp

- **Gestur án villu.** Ef `user.can('data.write')` svarar neitandi er ekki tengst einkasvæðinu: gögnin eru á tækinu og staðan er „Vistað á þessu tæki“. Ef ekkert er sagt um réttinn og fyrsta skrifi er hafnað (`invalid_argument`) gildir það sama út heimsóknina. Eigandi sem má skrifa sér áfram raunverulega villu og hnappinn „Reyna aftur“.
- **Bókin á skjánum (`bookParts`, `showBook`).** Sömu sextán blöð og í skránni, sýnd yfir síðunni í lokuðu tré (shadow DOM) svo stílar bókarinnar og kerfisins rekist ekki á. Blaðið er fellt að breidd skjásins, og á síma má stækka í fulla stærð. Esc lokar og Tab fer ekki út fyrir. Skráin sem er sótt er óbreytt.
- **Þar sem niðurhal er ekki í boði** opnast bókin og stöku blöðin á skjánum, og hnappar og textar segja það. Sama gerist ef niðurhali er hafnað þegar á reynir.
- **Fyrsta heimsókn.** Ein setning um hvað kerfið er, og að það sem skráð er sé vistað hjá viðkomandi og aðrir sem opna síðuna sjái það ekki. Textinn undir Meira um hvar gögnin eru á nú við gesti.
- Biðtexti síðunnar áður en kerfið ræsir er hlutlaus.

## Óbreytt

Reiknikjarninn, grunnlistinn og gátlistarnir. Aðeins útgáfunúmerið breytist í `core.js`.

## Opið

- Ekki prófað með raunverulegum gesti. Hegðun gesta er leidd af lýsingu á getu síðunnar og prófuð með eftirlíkingu.
- Gestur sem getur ekki sótt skrár getur ekki prentað bókina sjálfur. Eigandinn getur sent PDF.
- Gögn gesta eru aðeins í vafra þeirra og geta horfið ef vafrinn hreinsar geymsluna.
- Enginn ætti að fá ritstjórarétt (Editor) að síðunni nema eigandinn treysti viðkomandi fyrir gögnunum: ritstjóri getur birt nýjan kóða og nýjar reglur.

## Próf

`node test/core.test.js`: 52 standast. `python3 test/browser_test.py`: 63 standast (59 eldri, 4 ný), engar villur í console.

# Útgáfa 0.12: fyrsta uppsetning heimilis, listauppskrift til vefsins og samvinna sem frumgerð

5. desember 2026. Birt útgáfa: `1796511636-f266`. Birtu skrárnar sex eru þær sömu og voru prófaðar (sha256 borið saman; `index.html` og `visuals.js` óbreyttar frá 0.11). Tilefnið: afhending ChatGPT 5. desember, fyrsta vinnulota Claude í verkáætlun Viðbúnaðar.is.

## Núllstaða áður en nokkru var breytt

Birt 0.11 (`1796481131-0c85`) er sama smíð og sú staðbundna (sha256). Kóðinn er ekki í git og hefur aldrei verið. Grunnlistinn er 0.9-listinn óbreyttur, 910 atriði, auk gátlistanna úr 0.10.

## Tekið upp

- **Efnisútgáfa `2026-12-05.1`** (`efni` í grunnlistanum). Hún stendur undir Meira, á forsíðu bókarinnar og neðst á hverri prentsíðu, í eigindinu `data-efni` og í listauppskriftinni til vefsins.
- **Fyrirvarar (`fv`, 18 atriði) og uppruni viðmiða (`vh`, 70 atriði)** í `scripts/edits_v12.py`. Fyrirvari er setning úr texta atriðisins sjálfs sem varðar öryggi, skilyrði eða einkagögn. Smíðin prófar að hver setning standi orðrétt í atriðinu. Enginn nýr texti um atriði.
- **Listauppskrift til vefsins (`scripts/export_web.js`).** Þriggja daga listinn, taskan, bíllinn og yfirferðin. Hver lína ber auðkenni, texta, heimild, fyrirvara, viðmið og tákn, og dæmi um magn fyrir fjögur heimili. Með fylgja tákn og myndir, samsvörunarpróf (`scripts/profa_samsvorun.py`, aðeins staðalsafn Python), sýnishorn sem stenst það og prófdæmið um V04-1-01.
- **Virkja mitt viðbúnaðarkerfi (`#byrja`).** Þrjár stuttar spurningar: hverja, hvar og hve lengi. „Óákveðið“ er alls staðar gilt svar. Svörin vistast jafnóðum og aðgerðablaðið er einum smelli frá á hverju skrefi. Eftir það kemur ein setning um forsendurnar og eitt næsta verk. Valfrjálst: þarfir heimilisins, skipting milli staða, gestir, hvað gerist ef leiðin til B lokast, og samvinna. Svörin um samvinnu eru vistuð en ekki birt neinum.
- **Eitt næsta verk (`nextTasks`).** Á fyrsta þrepi ganga tíu atriði fyrst fyrir. Á lengri þrepum koma vatn og hiti á stöðunum fyrst. Svar af spjaldinu er mat ykkar og gefur staðnum enga getu í greiningunni. „Annað verk“ sleppir verki í bili.
- **Hvað virkar á stað þegar rafmagn fer (`ow`, `oh`, `oe`).** Svarmöguleikar: virkar og hefur verið prófað, á að virka en er óprófað, virkar ekki, eða veit ekki. Spurt er í uppsetningunni og aftur undir Hópur.
- **Þarfir heimilisins (`quick.nd`).** Sex þarfir bæta línum á gátlistann, og hver lína er atriði sem var þegar í listanum.
- **Eldri notendur** opna sína stöðu eins og áður. Uppsetningin er boðin en ekki þvinguð.
- **Fyrirvarar á prentblöðum bókarinnar.** Á þriggja daga blaðinu eru þeir neðanmáls og blaðið er nú tvær síður: listinn að framan og fyrirvararnir á bakhliðinni. Annars staðar standa þeir í línunni sjálfri, og þau blöð haldast ein síða. Til þess eru línur á blaðinu „Tíu atriði fyrst“ ögn þéttari (bil 3,3 mm í 2,5 mm) og líka línur birgðataflna (1,1 mm í 0,95 mm). Letrið er óbreytt. Bókin öll fer úr 16 síðum í 17.
- Þegar stað er breytt undir Hópur halda nú allir reitir staðarins sér, líka nýju svörin um rafmagnsrof.

## Samvinna heimila: frumgerð, ekki útgefin

- `src/samvinna.js` og `proto/samvinna.src.html` eru smíðuð í `dist/samvinna.html`, sérstaka síðu sem aðeins eigandinn sér. Heimilin eru tilbúin og ekkert er vistað eða sent.
- Reglurnar:
  - Heimili sér eigið magn. Annað heimili sér aðeins það sem því var boðið. Sá sem er utan hóps sér ekkert.
  - Tilboð gefur möguleika. Samþykki með opna leið gefur skilyrt aðgengi. Afhending sem bæði heimili staðfesta færir eignina.
  - Aðgerð ber auðkenni og tekur aðeins gildi einu sinni.
  - Úthlutun fer aldrei yfir boðið magn.
  - Farartæki og ökumaður lofast ekki tveimur verkum á sama tíma.
  - Flutningur milli staða er áætlun þar til tekið er við.
  - Við úrsögn fer óafgreitt í endurskoðun.
- Raunverulegir hópar eru ekki komnir. Gestur á tengli hefur stigið `view` og má ekki skrifa, ekki einu sinni í eigið svæði. Samkvæmt lýsingu hýsingarinnar gæti einn lokaður hópur orðið til innan síðunnar: eigandinn býður hverju heimili sem þátttakanda (Contributor, stigið `interact`) og setur reglur á sameiginlega slóð, svo hvert heimili skrifi aðeins sína línu og gestir á tengli sjái ekkert. Allir þátttakendur væru þá sami hópurinn. Þetta er óprófað og bíður ákvörðunar eigandans.

## Æð

Kynning, drög og forskoðun eru aðeins í frumgerðinni. Engin slóð á Æð er virk og ekkert í appinu vísar þangað. Ekki tókst að prófa gestaslóðina héðan, því síðan hafnar sjálfvirkri sókn (robots).

## Óbreytt

Reikningur á magni og dögum, greiningin „Hvað brestur fyrst?“ og texti grunnlistans.

## Opið

- **Hýsta appið opnast ekki án nets.** Án nets er neyðarútgáfan, ein HTML-skrá, leiðin. Hálfkláruð uppsetning opnast í henni án nets (prófað).
- **Sameining tækis og reiknings** er sjálfvirk á hverja færslu, nýjasta vinnur. Forskoðun áður en sameinað er, eins og afhendingin biður um, er ekki komin.
- **Þarfir heimilisins** eru ekki í bókinni. Það bíður ákvörðunar eigandans.
- **Röðun næsta verks og val á þörfum** er mat sem enginn annar hefur rýnt.
- **Prófun:** Prófað í Chrome, í síma- og tölvubreidd og í eftirlíkingu af birtingarramma Claude. Ekki á raunverulegum síma og ekki með raunverulegum gesti.

## Próf

- `node test/core.test.js`: 55 standast (52 eldri, 3 ný).
- `node test/samvinna.test.js`: 6 standast (nýtt).
- `python3 test/browser_test.py`: 71 standast (63 eldri, 8 ný), engar villur í console.

Nýju vafraprófin ná yfir OP-02 (í appinu), OP-03, OP-04 og OP-10, samsvörun bókar og listauppskriftar, þarfir, reiti staða og frumgerð samvinnunnar. Gögn úr 0.11 eru prófuð úr `test/fixtures/eldri_0_11.json`. Það afrit var tekið úr birtu 0.11-smíðinni með tilbúnu heimili.
