# Frá appinu: nýtt heimili, eldri notandi og A/B/C-dæmið

Allar skjámyndir í `skjamyndir/` eru af tilbúnum heimilum.

## Hvað er hvar

| | Hvað | Hvar |
|---|---|---|
| **Virkar og er birt** (0.12) | Virkja mitt viðbúnaðarkerfi; eitt næsta verk; svör um rafmagnsrof á stöðum; þarfir heimilisins; efnisútgáfa í appi og bók; fyrirvarar á prentblöðum; eldri gögn haldast. | Appið, birting `1796511636-f266` |
| **Staðbundið sýnidæmi** | Samvinna tveggja heimila (40/10), tvö tæki án nets, farartæki og flutningur, úrsögn, og Æð: kynning, drög og forskoðun. Tilbúin heimili, ekkert vistað eða sent. | `samvinna_frumgerd.html`, líka birt sér og lokuð |
| **Óútgefið** | Raunverulegir hópar og boð milli heimila; innskráning og sameining tækja með forskoðun; afhending til Æðar; virkur tengill í Æð. | Hvergi. Bíður ákvarðana í `05_Naesta_akvordun.md`. |

## Nýtt heimili

Prófað sem OP-03 á síma (390 px).

1. **Fyrsta heimsókn** (`01_nytt_heimili_simi.png`). Gátlistarnir opnast strax. Efst er boðið „Virkja mitt viðbúnaðarkerfi“, þrjár stuttar spurningar. Þeir sem vilja ekki svara þeim geta skráð aðeins fjöldann í tvo reiti, og magnið á listunum reiknast af honum.
2. **Hverja eruð þið að undirbúa?** Fjöldi fullorðinna og börn eftir aldri (yngri en 2 ára, 2 til 9 ára, 10 til 17 ára). Þar sem hópur er þegar skipt í einingar undir Hópur er samantekt hans sýnd í staðinn.
3. **Hvar dveljið þið?** (`02_uppsetning_hvar_simi.png`). Valheiti á heimilinu (A), og hvort annar staður er til (B: já, nei eða óákveðið). Fyrir hvern stað er spurt hvað virkar þegar rafmagn fer: vatn, hiti, og rafmagn eða hleðsla. Svarmöguleikar: virkar og hefur verið prófað, á að virka en er óprófað, virkar ekki, eða veit ekki. Húsnæði, svefnpláss og lyklar eru valfrjáls.
4. **Hve langt tímabil?** Þrír dagar, tvær vikur, þrír mánuðir eða ár og lengur. Þar má líka svara hvað rofnar og hvort er dvalið heima eða farið. Óákveðið er gilt svar alls staðar.
5. **Fyrsta áætlunin** (`03_fyrsta_aaetlunin_simi.png`). Forsendurnar í einni setningu, til dæmis „2 fullorðnir og 2 ung börn · A og B · þrír mánuðir.“ Við hverja forsendu er tengill til að breyta henni. Svo kemur eitt næsta verk. Í OP-03 er það „Staðfestu hvaða vatn er aðgengilegt á B þegar rafmagn fer.“ Undir „Nánar“ eru þrjár valfrjálsar spurningar: þarfir heimilisins, hverjir eru hvar, og samvinna.
6. **Gátlistinn** (`04_listinn_og_naesta_verk_simi.png`). Listinn er fyrir valið tímabil, magnið er fyrir hópinn og næsta verk stendur efst. Svar beint af spjaldinu er skráð sem mat og gefur staðnum enga getu í greiningunni. „Annað verk“ sleppir verkinu í bili.

Aðrir eiginleikar sem prófin staðfesta:

- **Vistun.** Hvert svar vistast um leið. Hálfkláruð uppsetning bíður („Uppsetningin bíður og svörin eru vistuð“), líka í neyðarútgáfunni án nets.
- **Aðgerðablaðið** er einum smelli frá á hverju skrefi, og svörin haldast þegar farið er til baka.
- **Óákveðin skipting og gestir** hækka ekki magnið, og sama fólk er ekki talið á tveimur stöðum.
- **Þarfir.** Hver valin þörf bætir línum á gátlistann undir „Fyrir ykkar heimili“, og línurnar hverfa ef hún er tekin af. Línurnar eru atriði sem voru þegar í listanum.

Persónuvernd: spurt er um valheiti, aldursbil og fjölda, ekki nöfn, heimilisföng, heilsu eða felustaði. Svörin eru í einkasvæði notandans eða í vafranum hans og fara hvergi annað.

## Eldri notandi

`05_eldri_notandi_simi.png`. Gögn úr 0.11 opnast eins og þau voru: hökin, fjöldinn og staðurinn haldast. Engin uppsetning er þvinguð. Í gátlistunum stendur ein lína, „Staðir, tímabil og þarfir heimilisins: Virkja mitt viðbúnaðarkerfi“, og næsta verk er fyrsta atriðið af tíu sem er ekki komið. Prófað með afriti af gögnum sem 0.11 skrifaði (`test/fixtures/eldri_0_11.json`, tilbúið heimili).

Sameining tækis og reiknings er sú sama og áður: hver færsla fyrir sig og nýjasta færslan vinnur, svo tvíteknar færslur hækka ekki talningu. Forskoðun á sameiningu, sem afhendingin biður um, er ekki komin.

## A/B/C-dæmið: 40 einingar og 10 boðnar

Heimili A á 40 einingar og býður B 10. C er utan hóps. Skjámyndir: `10_samvinna_1_tilbod.png` til `10_samvinna_5_send_aftur.png`.

| Skref | A sér | B sér | C sér | Heild hópsins (prófsýn) |
|---|---|---|---|---|
| 1. A býður B 10 | eigið 40, laust 40 | möguleika á 10, staðfest aðgengi 0 | ekkert | 40 |
| 2. B samþykkir, leiðin opin | eigið 40, laust 30, frátekið 10 | eigið 0, skilyrt aðgengi 10 | ekkert | 40 |
| 3. Leiðin lokast fyrir afhendingu | eigið 40, frátekið 10 | aðgengilegt úr sendingu 0, leið lokuð 10; afhending hafnað | ekkert | 40 |
| 4. Leiðin opnast og bæði staðfesta afhendingu | eigið 30 | eigið 10, skilyrt 0 | ekkert | 40 |
| 5. Sama afhending send aftur | eigið 30 | eigið 10 | ekkert | 40 |

- **B sér aðeins framlagið.** Heildarmagn A (40) kemur aldrei fram hjá B. C sér engar upplýsingar um hópinn.
- **Heild hópsins** er prófsýn, sem ekkert heimili sér. Hún sannar að ekkert telst tvisvar.
- **Önnur dæmi í frumgerðinni:**
  - Tvö tæki án nets (OP-06).
  - Einn bíll og einn ökumaður með tvær beiðnir á sama tíma, og flutningur hitara frá A til B (OP-07).
  - Úrsögn (OP-09).
  - Æð: kynning, drög, forskoðun og hætt við (OP-08).

Reglurnar eru í `06_Kodi/src/samvinna.js` og prófaðar í `06_Kodi/test/samvinna.test.js`.

Þetta er staðbundin frumgerð með tilbúnum heimilum. Hún sannar reiknireglurnar, ekki aðgangsstýringu milli raunverulegra reikninga. Hún er óprófuð með tveimur reikningum á tveimur tækjum.
