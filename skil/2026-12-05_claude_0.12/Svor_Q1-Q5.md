# Svör við spurningunum fimm

5. desember 2026. Viðbúnaðarkerfið 0.12, efnisútgáfa 2026-12-05.1.

## Q1. Hvaða birta útgáfa, kóði og grunngögn eiga saman?

| Lag | Hvað | Auðkenni |
|---|---|---|
| Birt app | Viðbúnaðarkerfið 0.12 | Birting `1796511636-f266`, https://claude.ai/artifact/B9RgRFMELLQrCActoP3HSY. Lénið viðbúnaður.is vísar þangað. |
| Kóði | https://github.com/rleosg85/vidbunadur, grein `main` | Commit `6c50f2fe24925b246c78a8816ee24daa555257c4` |
| Grunngögn | Grunnlisti `v4+775`, 910 atriði í 15 flokkum, efnisútgáfa `2026-12-05.1` | `app/src/seed.js` og listauppskriftirnar í `gogn/listauppskrift/` í sama commit |

**Sönnun.** Smíð úr þessum commit gefur sex skrár með nákvæmlega sömu sha256 og birtingin, og þær eru taldar upp í útgáfukvittuninni. Í birta appinu stendur „Útgáfa 0.12. Efnisútgáfa 2026-12-05.1.“ undir Meira. Það sást í birta appinu 5. desember kl. 23:24 til 23:28.

**Samanburður við 0.9** (`1796417718-ec1a`): sami grunnlisti með sömu 910 atriðum og sömu auðkennum. `V04-1-01` er enn „Höfuðljós eða vasaljós og réttar rafhlöður“. Ofan á 0.9 hafa bæst gátlistarnir (0.10) og í 0.12 efnisútgáfa, fyrirvarar á 18 atriðum, uppruni viðmiða á 70 atriðum og sex þarfir heimilisins. Enginn texti atriðis var saminn upp á nýtt.

**Merki.** `app-v0.12` og `efni-2026-12-05.1` eru til á commit `6c50f2f` í vinnueintakinu, en komust ekki á GitHub. Lotan fékk ekki að ýta merkjum (HTTP 403), aðeins greininni. Þau má setja handvirkt á GitHub, á sama commit.

## Q2. Getur Claude afhent þriggja daga listann svo vefurinn og appið birti sama efni?

Já. Það var fyrsta afhending þessarar lotu: `Vidbunadur_listagogn_til_vefsins_2026-12-05.1.zip`. Sama efni er í `gogn/listauppskrift/` á GitHub.

- **Uppskriftin.** `uppskrift_3-dagar.json` hefur 27 línur í sömu röð og appið sýnir þær: tíu atriði fyrst, fimm birgðalínur og tólf línur um búnað og ráðstafanir. Hver lína ber auðkenni, texta, heimildir og uppruna þeirra, fyrirvara, viðmið og tákn. Lína sem á aðeins við börn er merkt sem slík.
- **Samsvörunarprófið** (`profa_samsvorun.py`) staðfestir að síða beri sömu auðkenni, sömu efnisútgáfu, sama texta og sömu fyrirvara, og með `--rod` sömu röð. Sýnishornið stenst það. Þriggja daga blaðið í bók appsins stenst það líka, með og án barnalína.
- **Prófdæmið um V04-1-01** fylgir (`samsvorun/prof_V04-1-01.json`).

## Q3. Getur nýtt heimili valið 90 daga og fengið eitt gagnlegt verk, á meðan eldri notandi heldur sinni skráningu?

Já.

**Í birta appinu**, sem óinnskráður gestur:

1. Tveir fullorðnir og tvö ung börn.
2. Staður B til, vatn á A virkar og er prófað, rafmagn á B virkar ekki.
3. Þrír mánuðir.

Útkoman:

- **Setningin:** „2 fullorðnir og 2 ung börn · A og B · þrír mánuðir.“
- **Breyting á útreikningi:** fjöldi 0 → 4, tímabil 3 dagar → 3 mánuðir.
- **Næsta verk:** „Staðfestu hvaða vatn er aðgengilegt á B þegar rafmagn fer.“
- **Listinn** „Birgðir í 90 daga“ sýnir vatn 168 L (talið í mest 14 daga), einnota bleyjur 168 stk. og hveiti 40 kg. Það er magn fyrir fjögur, ekki tvöfaldað þótt dvalið sé á A og B.
- **Aðgerðablaðið** opnaðist úr miðri uppsetningu og svörin héldust.

**Staðbundið** (sami kóði) var líka prófað:

- Hálfkláruð uppsetning opnast aftur án nets úr neyðarútgáfunni.
- Óákveðin skipting og gestir hækka ekkert.
- Þegar vistun bregst sést villan og afritið geymir síðasta svarið.
- **Eldri notandi:** gögn sem 0.11 skrifaði opnast í sinni stöðu. Hökin, fjöldinn og staðurinn haldast og engin uppsetning er þvinguð.

Eldri notandi var ekki prófaður í birta appinu, því þar voru engin eldri gögn í vafranum.

## Q4. Er hægt að sýna 10 af 40 boðnar, fráteknar og afhentar án tvítalningar?

Já, í staðbundinni frumgerð með tilbúnum heimilum (`samvinna_frumgerd.html`, reglurnar í `app/src/samvinna.js`):

| Skref | A | B | C (utan hóps) | Heild hópsins |
|---|---|---|---|---|
| Tilboð | eigið 40 | möguleiki 10, staðfest 0 | ekkert | 40 |
| Samþykkt, leið opin | eigið 40, laust 30, frátekið 10 | skilyrt aðgengi 10 | ekkert | 40 |
| Leið lokast | eigið 40, frátekið 10 | aðgengilegt 0; afhending hafnað | ekkert | 40 |
| Afhent, bæði staðfesta | eigið 30 | eigið 10 | ekkert | 40 |
| Sama afhending send aftur | eigið 30 | eigið 10 | ekkert | 40 |

B sér aldrei heildarmagn A. Úthlutun fer aldrei yfir boðið magn; það stóðst í 300 handahófsröðum.

Þetta sannar reiknireglurnar, ekki aðgangsstýringu milli raunverulegra reikninga. Samvinnan er ekki í birta appinu.

## Q5. Hvað er hægt að prófa núna í tengingunni við Æð og hvað bíður?

| Núna, í frumgerðinni | Bíður staðfestrar samþættingar |
|---|---|
| Kynningarspjaldið „Kanna vörur og þjónustu í Æð“, með óvirkum tengli merktum óstaðfestum. | Staðfest gestaslóð Æðar. Hún náðist ekki héðan, því síðan hafnar sjálfvirkri sókn. Eigandinn opnar hana sem gestur og staðfestir hvort þar er kynning, æfingaumhverfi eða raunþjónusta. |
| Drög úr einu framlagi með forskoðun: tegund, lýsing, magn eða tími, almennt svæði og skilmálar. Staða, nákvæm staðsetning, aðrir í hópnum og birgðir fara ekki með. | Samþykkt snið á milli verkefnanna, afturköllun og villumeðferð, prófuð með gervigögnum. |
| Afrita texta draganna og hætta við. Að hætta við stofnar hvorki aðild, birtingu né úthlutun. | Afhending valinna draga til Æðar með sérstöku samþykki. Þar ræður notandinn birtingu og aðild. |
| Einingin hefur engan netkóða og frumgerðin gerði engar beiðnir (prófað). | Raunviðskipti, sem eru óvirk í Æð og utan þessarar lotu. |

## Hvað var prófað hvar

**Í birta appinu.** Birting `1796511636-f266`, 5. desember kl. 23:24 til 23:28, í innbyggða vafranum sem óinnskráður gestur. Gögnin vistuðust aðeins á tækinu, og prófgögnunum var eytt á eftir.

- Útgáfa og efnisútgáfa undir Meira.
- Uppsetningin frá upphafi til fyrstu áætlunar (OP-03), með setningu, breytingu á útreikningi og næsta verki.
- 90 daga listinn með magni fyrir fjögur.
- Aðgerðablaðið úr miðri uppsetningu og aftur til baka (OP-10).
- Þriggja daga blaðið á skjánum með neðanmálsnúmerum og öllum 15 fyrirvörunum. Gestur fær það á skjá, því niðurhal er ekki í boði á deilitengli.

**Staðbundið**, á sama kóða (sha256 eins):

- 55 kjarnapróf, 6 samvinnupróf og 71 vafrapróf.
- OP-02 (í appinu), OP-03, OP-04 (án nets, eldri gögn, vistun bregst) og OP-10.
- Samsvörun bókar og uppskriftar, þarfir og reitir staða.
- Frumgerðin: reglur OP-05 til OP-09.
- Eftirlíking af birtingarramma Claude: appið ræsir, uppsetningin opnast og aðgerðablaðið líka.

**Ókeyrt:**

- OP-01 og vefhluti OP-02 bíða vefsins.
- OP-05 til OP-09 með aðskildum reikningum á tveimur tækjum.
- Gestaslóð Æðar og samþætt afhending.
- Innskráður eigandi með einkasvæði í birta appinu.
- Raunverulegur sími.
- Forskoðun á sameiningu tækja, sem er ekki smíðuð.
