# Viðbúnaðarkerfið 0.13: lota A og hluti Claude í lotu B

6. desember 2026. Svar við heildarúttektinni frá sama degi. Hér er skilað fyrstu tveimur skrefunum í röð pakkans. Skref 3 til 5 bíða og hvert hefur nefndan ábyrgðaraðila (sjá „Það sem bíður“).

## Afhending

| Atriði | Staða |
|---|---|
| Rýnigrein og commit | `claude/lota-a-rett-astand`, commit `dd2e6db4cf4a2434f0c09a1db17123458b210a07`. Skilaskjölin bætast við í næsta commit á sömu grein. Ekkert á `main` og engin merki. |
| Efnisútgáfa | `2026-12-06.1`, tekur við af `2026-12-05.1`. Listauppskriftin er í `gogn/listauppskrift`. |
| Prufuumhverfi | https://claude.ai/artifact/H5LPUMPn1ZDjaG7Un2bfPg, birting `1796558662-d72c`. Aðeins eigandinn hefur aðgang. Keyrsluútgáfa 0.2.100 og getur `db`, `downloads` og `user`, eins og í framleiðslu. Skrárnar sex bera sama sha256 og smíðin úr `dd2e6db`. |
| Framleiðsla | Óbreytt: 0.12, birting `1796511636-f266`, efnisútgáfa `2026-12-05.1`. Birting 0.13 er ákvörðun eigandans. |
| Samvinnufrumgerð | Einkaeintak, birting `1796558569-715b`. Fyrri útgáfa `1796511934-c851` er geymd í sögu. |
| Útgáfukvittun | `03_Utgafukvittun_2026-12-06.1.json`, staða `review`. |

## Lota A: rétt ástand

Útgönguskilyrði lotunnar standast: W1, W2, G1, G2 og M1 standast, og öll 61 eldri próf 0.12 standast (55 kjarnapróf og 6 samvinnupróf). Fimm þeirra þurftu breytingu, og 14 línum í eldri vafraprófum var breytt. Gerð er grein fyrir hverri breytingu hér að neðan.

**Vatn (W1, W2, W3, W4, D1).** Ein skilgreining á nothæfu drykkjarvatni (`drinkWater` í `core.js`) er nú notuð í yfirliti, þörf á stað og áætlun. Vatn sem er merkt ónothæft á stað telst ekki með. Vatn til eldamennsku og þrifa telst ekki til drykkjar og sést sér sem önnur not. Yfirlitið sýnir hvern stað fyrir sig og forsenduna, minnst 3 L á mann á dag. Ef birgðirnar ná ekki tímabilinu kemur fram fyrsti dagur án drykkjarvatns og hve margir dagar þurfa staðfesta vatnsleið. Í dæmi W1 sýndi 0.12 72 L og 6 daga. Nú sýnir yfirlitið 36 L á A, sem duga í 3 daga, og að 36 L á B séu merkt ónothæf og ekki talin.

**Samvinna (G1, G2).** Tilboð tekur magnið frá strax, svo tvö samþykkt tilboð geta ekki lofað meiru en er til (G1, frá drögunum `d9bb15b`). Flutningur tekur nú líka frá á upphafsstað. Brottför færir magnið á leiðina. Móttaka sama flutnings tvisvar breytir engu, og hætta má við áætlaðan flutning (G2). Í 1.000 slembiröðum fer enginn staður undir núll og heildin breytist aldrei.

**Tvö tæki (M1).** Þegar tvö tæki skrá ólíkt á sama tíma geymast báðar athuganir. Vinnugildið er lægra magnið þar til valið er, og niðurstaðan er sú sama í hvora átt sem lesið er. Borði efst á síðum segir frá ósamræminu. Undir Meira velur notandinn útgáfuna sem gildir. Áður en afrit er lesið inn kemur forskoðun: hvað bætist við, hvað breytist, hvað endurheimtist og hvað stangast á. Þar má hætta við án breytinga.

## Lota B, hluti Claude: eitt rekjanlegt almannaefni

**Vatnssetningarnar tvær eru leiðréttar við uppruna**, í grunnlistanum sjálfum (`app/scripts/edits_v13.py`). Heimildin er síða CDC um vatnshreinsun á ferðalögum. Eintak síðunnar frá 5. desember var lesið 6. desember.

| Auðkenni | Eldri setning | Ný setning |
|---|---|---|
| X01-1-01 | Slíkar síur taka ekki veirur. | Flestar ferðasíur taka hvorki veirur né allar bakteríur. |
| X01-1-03 | Klórdíoxíðtöflur drepa Cryptosporidium ef rétt er notað, klór- og joðtöflur ekki. | Klórdíoxíðtöflur vinna aðeins að hluta á Cryptosporidium og klór- og joðtöflur vinna illa á sníkjudýrum. |
| X01-1-03 | (engin) | Sía vatnið fyrst ef hægt er. |
| X01-1-03 | Joð hentar hvorki þunguðum konum né fólki með skjaldkirtilssjúkdóma og ekki lengur en nokkrar vikur. | Joð hentar hvorki þunguðum konum, fólki með skjaldkirtilssjúkdóma né fólki með ofnæmi fyrir joði, og enginn ætti að nota það lengur en nokkrar vikur í senn. |

Eldri setningin um klórdíoxíð sagði meira en heimildin. Hún stangaðist líka á við töflu kerfisins um vatn, sem sagði þegar „aðeins að hluta“. Því ber X01-1-03 nú sýnilega **leiðréttingu á öryggistexta**: í nánari upplýsingum í appinu, á opnu blaði, í bókinni og sem reitinn `leidretting` í uppskriftinni. Auðkennin haldast, svo eldri hök, athugasemdir og útprentanir má rekja. Full smíð grunnlistans úr hráefni skilar sömu `seed.js`, bæti fyrir bæti. Hráefnið er ekki í geymslunni, því í einni skrá þess eru einkagögn, en smíðin var keyrð hér og breytingin sjálf er í geymslunni. Í uppskriftinni breyttust aðeins þessar tvær línur, lýsing heimildarinnar `HFERD` og útgáfureitirnir.

**Opin blöð í appinu eru appbókin í samanburðinum.** Undir Bókin → Opin blöð eru gátlistarnir fjórir: sama röð og sami texti og í uppskriftinni. Þar eru hvorki hök, fjöldi, breytingar notandans né persónuupplýsingar. Línur um börn standa með skilyrði sínu. Hver lína ber `data-id`, síðan `data-efni`, og fótur hverrar prentaðrar síðu segir efnisútgáfuna. Vafraprófið sækir blöðin með hnöppum appsins. `app/test/samstaeda_bok.py` ber þau saman við uppskriftina: fingrafar, röð, útgáfu, heiti, fyrirvara, skilyrði og leiðréttingu. Niðurstaðan er 27, 12, 11 og 10 línur, engin frávik. Blöðin fjögur eru í `05_Appbok` í pakkanum, sem HTML og PDF. Prentuð í PDF standast þau líka textahluta samanburðarins: hvert heiti, skilyrði og fyrirvari er á blaðinu, og efnisútgáfan stendur á hverri síðu.

Pakkans eigin skriftum (`prof/*.cjs`, `samstaeda.py`) var ekki hleypt í keyrslu hér. Dæmin voru því skrifuð upp á nýtt í eigin próf með sömu reglum: `test/uttekt.test.js` og `test/samstaeda_bok.py`. Vefaðilinn getur keyrt `samstaeda.py --book` á blöðin í `05_Appbok` um leið og vefurinn er smíðaður úr `2026-12-06.1`.

## Samanburður við 0.12

| Mæling | 0.12 (`6c50f2f`) | 0.13 (`dd2e6db`) |
|---|---|---|
| Dæmi úttektar W1, W2, W3, W4, D1, M1, G1, G2 | 3 af 8 | 8 af 8 |
| Viðbótardæmi W1b og W4b (þörf á stað, skýring á skorti) | 1 af 2 | 2 af 2 |
| Kjarnapróf (`core.test.js`) | 55 | 59 |
| Samvinnupróf (`samvinna.test.js`) | 6 | 12 |
| Vafrapróf (`browser_test.py`) | 71 | 78 |
| Leið til baka (`afturkollun_test.py`) | ekki til | 3 |
| Opin blöð borin saman við uppskrift | ekki til | 4 listar, 0 frávik |
| W1 í yfirliti | 72 L, 6 dagar | 36 L, 3 dagar, B ekki talið |
| G2: tveir flutningar á 8 af 10 | A fer í −6 | A 2, B 8, seinni flutningi hafnað |
| M1: sama tími, 3 og 8 | ræðst af röð, engin tilkynning | báðar geymdar, 3 gildir þar til valið er, borði og val |
| Vatnssetningar | tvær undantekningar hjá vefnum | leiðréttar við uppruna |

Allar prófanir voru keyrðar á sömu smíð og fór í prufuumhverfið. Vafraprófin keyra í Chrome án nets. Kjarna- og samvinnuprófin keyra í Node. Skýrslur dæmanna eru í `04_Samanburdur`.

## Ný og breytt próf

**Breytt eldri próf (5):**

- *Kjarni, vatn (0.9):* 132 L af vatni til eldamennsku töldust áður 14 daga drykkjarvatn. Nú telst það sem önnur not: 3 dagar, 36 L drykkjarvatn og 132 L annað. Þetta er villan W2 sjálf.
- *Kjarni, útgáfa (0.10):* `VERSION` er nú `0.13`.
- *Kjarni, efnisútgáfa (0.12):* efnisútgáfan er nú `2026-12-06.1` og vísar í þá fyrri. Hin skilyrðin í prófinu eru óbreytt: 18 atriði með fyrirvara, hver fyrirvari orðréttur í texta atriðisins og uppruni viðmiða.
- *Samvinna, OP-07:* staðarsýnin hefur nú fleiri reiti (frátekið í ferð, laust). Prófið ber saman reitina sem það á við og staðfestir að hitarinn sé frátekinn á A meðan hann bíður ferðar.
- *Samvinna, slembiraðir (í drögunum `d9bb15b`):* prófið varð strangara: ekkert lofast umfram eign og engin eign fer undir núll.

Í vafraprófunum var 14 línum eldri prófa breytt:

- Vatnstexti á stað bætir nú við fyrsta degi án drykkjarvatns (W4).
- Fjórir innlestrar afrits fara í gegnum forskoðunina (M1). Eftir eyðingu segir hún að færslur endurheimtist, ekki að þær séu nýjar.
- Þrjár talningar á hnöppum bókarinnar eru 15 í stað 11, því fjögur opin blöð bættust við.
- Sex staðhæfingar um útgáfu lesa efnisútgáfuna úr grunninum og búast við 0.13, í stað fastra talna 0.12 og `2026-12-05.1`.

**Ný próf:**

- `test/uttekt.test.js`: dæmi úttektarinnar W1 til G2, og W1b og W4b. Keyrist á hvaða appmöppu sem er, svo bera má 0.12 og 0.13 saman.
- Kjarni: M1 í tveimur prófum (sameining og forskoðun), leiðrétting efnis 2026-12-06.1, og úreltur árekstur sem eldri útgáfa skrifaði yfir.
- Samvinna: OP-11 til OP-15 og slembiraðir á stöðum.
- Vafri: Ú (vatn í yfirliti og gátlista), Ú2 (M1: borði, val og forskoðun afrits) og Ó (opin blöð borin saman við uppskrift).
- `test/afturkollun_test.py` og `test/samstaeda_bok.py`.

## Afrit og leið til baka

- **Framleiðsla fyrir breytingu.** Birting `1796511636-f266` var skoðuð 6. desember. Allar sex skrárnar bera sama sha256 og app-útgáfuskrá 0.12. Smíð úr `6c50f2f` skilar þeim bæti fyrir bæti, ásamt neyðarútgáfunni. Framleiðslu var ekki breytt.
- **Leið til baka fyrir appið.** Eftir birtingu 0.13 er farið til baka með því að smíða `6c50f2f` og birta skrárnar sex á sömu slóð. Einnig má velja fyrri birtingu úr sögu síðunnar.
- **Leið til baka fyrir efnið.** Uppskrift `2026-12-05.1` er í `gogn/listauppskrift` á `6c50f2f`, með fingraförum í `skrar.json`.
- **Gögn heimila.** Þau búa í geymslu hvers notanda, ekki í útgáfunni, og útgáfuskipti skrifa ekki yfir þau. Prófið `afturkollun_test.py` les afrit úr 0.13 inn í 0.12. Afritið ber árekstur tveggja tækja. Hak og fjöldi haldast, og öll svæði opnast. Breyting er gerð í 0.12, og afrit þaðan opnast aftur í 0.13 án þess að gamli áreksturinn vakni. Áður en heimili skipta um útgáfu ættu þau samt að sækja afrit undir Meira.

## Það sem bíður

| Verk | Ábyrgð | Lota |
|---|---|---|
| Smíða veflistana fjóra og PDF úr `2026-12-06.1`, fella vatnsundantekningarnar niður, sýna leiðréttinguna á X01-1-03 og keyra `samstaeda.py --book` á `05_Appbok`. Síðan L1, L2 og L3. | Vefaðili | B |
| Samþykkja almannaefnið og birta 0.13 og vefinn saman. Kvittunin fer þá úr `review` í samþykkt. Sameina grein og ákveða leyfi geymslunnar. | Eigandi | B |
| Skref 3: fyrsti notandi velur prent, áætlun eða skref í yfirstandandi rofi. Nafnlaust samhengi úr lagi 1 í lag 2 (L6). Einnig H1 og H2. | Claude (móttaka), vefaðili (inngangur) | C |
| Skref 4: 90 daga æfing með A og B, skilyrtum framlögum, umönnun, frárennsli og vetrarfærð (H7, framsetning W4). | Claude | C og E |
| Skref 5: tveir símar, tveir reikningar og gestur. Flugstilling, afrit, endurheimt og afturkallaður aðgangur (O1 til O4, A1 handvirkt, A2). | Claude og tilraunastjóri. Eigandi samþykkir áður en raunheimili koma inn. | D |
| Samræmd útgáfuæfing beggja laga (R1) og auðkennasaga (L7). | Eigandi, vefaðili og Claude | eftir birtingu |
| Yfirferð 120 viðmiða sem vantar sérstaka upprunamerkingu (R2). | Eigandi og fagritstjóri | E |

Staða allra 35 prófa er í `02_Samthykkisprof_stada.csv`. Af 19 P0-prófum standast 7. Þrjú standast í hermi og bíða raunverulegra tækja eða reikninga. Í fimm stenst hluti Claude og hinn hlutinn bíður. Þrjú bíða alveg. Eitt (L1) er vefaðilans og var ekki endurkeyrt hér.
