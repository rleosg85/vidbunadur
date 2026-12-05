# Prófskýrsla: OP-01 til OP-10

Útgáfa 0.12, birting `1796511636-f266`, efnisútgáfa `2026-12-05.1`. 5. desember 2026.

Staða merkir: **staðfest**: allar væntingar uppfylltar í því umhverfi sem prófið á við. **féll**: vænting stóðst ekki. **ókeyrt**: ekki keyrt í því umhverfi sem prófið á við. Þar sem hluti prófs var keyrður stendur það í dálkinum „Hlutar“.

| Próf | Eigandi | Staða | Í birta appinu | Hlutar |
|---|---|---|---|---|
| OP-01 Prentun án reiknings | vefur | **ókeyrt** | ókeyrt |  |
| OP-02 Sama atriði, þrír birtingarstaðir | bæði lög | **ókeyrt** | ókeyrt | app: staðfest; bók appsins og uppskrift: staðfest; vefur, HTML og PDF: ókeyrt |
| OP-03 Óákveðin skipting og staður B í vetrarrofi | Claude | **staðfest** | staðfest |  |
| OP-04 Hálfkláruð vinna og eldri skráning | Claude | **staðfest** | ókeyrt |  |
| OP-05 40 einingar, afmarkað loforð og afhending | Claude | **ókeyrt** | ókeyrt | reiknireglur í frumgerð: staðfest; aðgangsstýring með aðskildum reikningum: ókeyrt |
| OP-06 Árekstur við samstillingu | Claude | **ókeyrt** | ókeyrt | reglur í frumgerð með hermdum tækjum: staðfest; tvö raunveruleg tæki og samstilling: ókeyrt |
| OP-07 Samnýtt ökutæki og flutningur frá A til B | Claude | **ókeyrt** | ókeyrt | reglur í frumgerð: staðfest; raunverulegir hópar: ókeyrt |
| OP-08 Kynning, afmörkuð drög og afturköllun | Claude og Æð | **ókeyrt** | ókeyrt | kynning, drög og hætt við í frumgerð: staðfest; gestaslóð Æðar: ókeyrt; samþætt afhending: ókeyrt |
| OP-09 Úrsögn og afrit við sambandsrof | Claude | **ókeyrt** | ókeyrt | reglur í frumgerð með hermdu tæki: staðfest; raunverulegir reikningar og tæki: ókeyrt |
| OP-10 Bráðaaðgerð innan úr uppsetningu | Claude | **staðfest** | staðfest |  |

Samantekt:

- **Staðfest:** OP-03, OP-04, OP-10.
- **Féll:** ekkert.
- **Ókeyrt:** OP-01, OP-02, OP-05, OP-06, OP-07, OP-08, OP-09.

OP-05 til OP-09 eru staðfest í staðbundinni frumgerð en ókeyrð með raunverulegum reikningum. OP-01 og vefhluti OP-02 bíða vefsins.

Í birta appinu, sem óinnskráður gestur, voru OP-03 og OP-10 keyrð og standast. Birta appið, birting 1796511636-f266, opnað 5. desember kl. 23:24 til 23:28 í innbyggða vafranum í Claude-appinu sem óinnskráður gestur (vistað á tækinu). Prófgögnunum var eytt á eftir.

## OP-01 Prentun án reiknings

- **Eigandi:** vefur
- **Umhverfi:** Opni vefurinn er ekki til enn.
- **Vænt:**
  - Gagnlegur HTML-listi og A4-skrá eru aðgengileg þótt Claude sé óaðgengilegt.
  - Engin krafa um reikning eða heimilissvör. Prentið sýnir útgáfu, dagsetningu og stutta slóð.
- **Raunútkoma:** Ekki keyrt: prófið á við vefinn. Claude afhendir listauppskriftina, sýnishorn og samsvörunarpróf sem vefurinn byggir á (02_Til_vefadilans). Til hliðsjónar: bók appsins sýnir efnisútgáfu á forsíðu og í fæti hverrar síðu, en appið sjálft er hýst hjá Claude.
- **Í birta appinu (ókeyrt):** Á við vefinn.
- **Staða:** ókeyrt

## OP-02 Sama atriði, þrír birtingarstaðir

- **Eigandi:** bæði lög
- **Umhverfi:** Sjálfstæða skráin dist/standalone.html (sami kóði og birting 1796511636-f266, sha256 borið saman), Google Chrome for Testing 158, Playwright 1.63. Vefhlutinn (HTML og PDF) er ekki til enn.
- **Vænt:**
  - Sama auðkenni og efnisútgáfa eru rekjanleg í öllum þremur birtingum.
  - Eldra hak varðveitist. Orðalagsbreyting býr ekki til staðfestingu á rafhlöðum.
- **Raunútkoma:** Appið: ný smíð þar sem texti V04-1-01 er breyttur og efnisútgáfan önnur. Eldra hak helst („til“) og færslan er óbreytt í geymslunni (o=h, p=n), svo engin staðfesting verður til. Nýja efnisútgáfan stendur undir Meira. Auðkennið og efnisútgáfan standa í listauppskriftinni og í bók appsins (data-id, data-efni, fótur). Þriggja daga blað bókarinnar stenst samsvörunarprófið við uppskriftina. Fundið og lagað í lotunni: fyrirvarar vantaði á prentblöðin. Vefurinn: ekki keyrt.
- **Próf:** test/browser_test.py: „0.12 (OP-02): ný efnisútgáfa breytir texta V04-1-01 …“; test/browser_test.py: „0.12: þriggja daga blaðið stenst samsvörunarprófið …“
- **Í birta appinu (ókeyrt):** Textabreyting var ekki prófuð í birtu appi. Það sem sást: „Útgáfa 0.12. Efnisútgáfa 2026-12-05.1.“ undir Meira, og þriggja daga blaðið á skjánum með neðanmálsnúmerum og kaflanum „Fyrirvarar“ (fyrirvarar 1 til 15).
- **Staða:** ókeyrt

## OP-03 Óákveðin skipting og staður B í vetrarrofi

- **Eigandi:** Claude
- **Umhverfi:** Sjálfstæða skráin dist/standalone.html (sami kóði og birting 1796511636-f266, sha256 borið saman), Google Chrome for Testing 158, Playwright 1.63, símabreidd 390 px. Líka keyrt í birta appinu, sjá birt_app.
- **Vænt:**
  - Valda 90 daga áætlunin og barnatengd atriði birtast.
  - Óákveðinn hópur eða gestafjöldi hækkar ekki skráða neyslu. Sama fólk er ekki talið á báðum stöðum samtímis.
  - Kerfið gefur ekki B staðfesta vatns- eða hitagetu. Næsta verk leiðir til athugunar.
- **Raunútkoma:** Listinn „Birgðir í 90 daga“ birtist, með barnalínunni X09-einnotableyjur. Magn er fyrir fjögur: hveiti 40 kg og vatn 168 L. Það tvöfaldast ekki þótt dvalið sé á A og B, og gestir (óákveðið) bæta engu við. Skipting og gestir standa sem „Óákveðið“. Vatn og hiti á B eru óþekkt og B er óstaðfestur. Uppsetningin skráir ekkert á atriði. Fyrsta verk: „Staðfestu hvaða vatn er aðgengilegt á B þegar rafmagn fer.“ Svar af spjaldinu er mat, bætir engu við getu, og næsta verk tekur við.
- **Próf:** test/browser_test.py: „0.12 (OP-03): nýtt heimili á síma …“; test/core.test.js: „útgáfa 0.12: verk um staði og eitt næsta verk í senn …“
- **Í birta appinu (staðfest):** Uppsetningin keyrð: 2 fullorðnir og 2 ung börn, B já, vatn á A virkar og prófað, rafmagn á B virkar ekki, þrír mánuðir. Setningin „2 fullorðnir og 2 ung börn · A og B · þrír mánuðir.“ Breyting á útreikningi: fjöldi 0 → 4, tímabil 3 dagar → 3 mánuðir. Næsta verk: „Staðfestu hvaða vatn er aðgengilegt á B þegar rafmagn fer.“ Listinn „Birgðir í 90 daga“ með vatn 168 L (14 dagar), bleyjur 168 stk. og hveiti 40 kg.
- **Staða:** staðfest

## OP-04 Hálfkláruð vinna og eldri skráning

- **Eigandi:** Claude
- **Umhverfi:** Sjálfstæða skráin dist/standalone.html (sami kóði og birting 1796511636-f266, sha256 borið saman), Google Chrome for Testing 158, Playwright 1.63. Án nets: vafrinn settur án sambands og skráin opnuð aftur.
- **Vænt:**
  - Staðbundið ferli opnar vistuð svör þar sem offline-útgáfa er studd. Óstudd umhverfi eru skráð sérstaklega.
  - Eldri notandi fer í sína stöðu. Villuboð er sýnilegt ef vistun mistekst og notandi getur varðveitt vinnuna.
- **Raunútkoma:** Neyðarútgáfan (ein HTML-skrá) opnast án nets með vistuðum svörum, og hálfkláruð uppsetning heldur áfram á sama skrefi. Engin beiðni fór á net. Óstutt umhverfi: hýsta appið hjá Claude opnast ekki án nets, og þar er neyðarútgáfan leiðin. Eldri notandi (gögn úr 0.11) fer í sína stöðu: hökin, fjöldinn og staðurinn haldast og engin uppsetning er þvinguð. Þegar tækið hafnaði vistun á miðri leið birtist „Breyting óvistuð“. Afritið („Vista afrit“) innihélt síðasta svarið.
- **Próf:** test/browser_test.py: „0.12 (OP-04): hálfkláruð uppsetning opnast aftur án nets …“; test/browser_test.py: „0.12 (OP-04): gögn úr 0.11 opnast í sinni stöðu …“
- **Í birta appinu (ókeyrt):** Hýsta appið þarf net, svo enduropnun án nets á ekki við þar. Eldri gögn voru ekki til í vafranum.
- **Staða:** staðfest

## OP-05 40 einingar, afmarkað loforð og afhending

- **Eigandi:** Claude
- **Umhverfi:** Frumgerð samvinnu: src/samvinna.js í Node 22 (test/samvinna.test.js) og dist/samvinna.html í Chrome 158. Tilbúin heimili, hermd tæki, enginn raunverulegur reikningur.
- **Vænt:**
  - Skrefin fjögur: tilboð, samþykkt og leið opin, leið lokast, afhending með eignayfirfærslu.
  - B sér aðeins framlagið, C sér engar hópupplýsingar. Prófa með aðskildum reikningum áður en raunhæfni aðgangsstýringar er staðfest.
- **Raunútkoma:** Í frumgerðinni standast öll fjögur skrefin töluna fyrir tölu. Tilboð: B hefur staðfest aðgengi 0, heildin er 40. Samþykkt: A 40/30/10, B eigið 0 og skilyrt 10. Leið lokast: B hefur 0 aðgengilegt og afhending er hafnað. Afhent: A 30, B 10, skilyrt 0, heildin 40. Endursending sömu afhendingar breytir engu, og ný afhending sama tilboðs er hafnað. B sér aldrei heildarmagn A og C sér ekkert. Ókeyrt með tveimur raunverulegum reikningum, því hópar eru ekki í hýsingunni.
- **Próf:** test/samvinna.test.js: „OP-05 …“; test/browser_test.py: „0.12: samvinnufrumgerðin sýnir A, B og þann sem er utan hóps hvert sitt …“
- **Í birta appinu (ókeyrt):** Samvinna er ekki í birta appinu.
- **Staða:** ókeyrt

## OP-06 Árekstur við samstillingu

- **Eigandi:** Claude
- **Umhverfi:** Frumgerð samvinnu: src/samvinna.js í Node 22 (test/samvinna.test.js) og dist/samvinna.html í Chrome 158. Tilbúin heimili, hermd tæki, enginn raunverulegur reikningur.
- **Vænt:**
  - Óstaðfestar aðgerðir teljast ekki til öruggrar þekju.
  - Staðfest úthlutun samanlagt fer aldrei yfir 10. Umframbeiðni fær sýnilega úrlausn og endursending skapar enga aukafærslu.
- **Raunútkoma:** Í frumgerðinni: beiðnir á tækjum án nets standa sem „bíður staðfestingar“ og teljast ekki með. Eftir samstillingu fékk B 8. Beiðni C um 7 fór „til úrlausnar“ með 2 laus, og það sást á tæki C. Endursending beiðni B bætti engu við. C tók 2 og staðfest úthlutun varð 10; beiðni um 3 var hafnað. Tæki sýna hvenær staðan var síðast staðfest. Ókeyrt á tveimur raunverulegum tækjum.
- **Próf:** test/samvinna.test.js: „OP-06 …“; test/samvinna.test.js: „handahófsraðir …“ (300 raðir: úthlutun fer aldrei yfir tilboð)
- **Í birta appinu (ókeyrt):** Samvinna er ekki í birta appinu.
- **Staða:** ókeyrt

## OP-07 Samnýtt ökutæki og flutningur frá A til B

- **Eigandi:** Claude
- **Umhverfi:** Frumgerð samvinnu: src/samvinna.js í Node 22 (test/samvinna.test.js) og dist/samvinna.html í Chrome 158. Tilbúin heimili, hermd tæki, enginn raunverulegur reikningur.
- **Vænt:**
  - Árekstur er sýnilegur og farartækið lofast ekki báðum á sama tíma.
  - Áætlaður flutningur aðgreindur frá birgðum á B. Eftir móttöku telst flutti hluturinn aðeins einu sinni.
- **Raunútkoma:** Í frumgerðinni: bókun A á bíl og ökumanni kl. 9 til 12 er staðfest. Bókun B kl. 10 til 11 fær „árekstur“, er ekki lofuð og áreksturinn sést hjá B. Bókun kl. 12 til 13 er staðfest. Hitari á leið frá A til B stendur sem „á leiðinni“ og er ekki talinn á B. Eftir móttöku er A með 0 og B með 2, og önnur móttaka breytir engu. Flutningsflokkarnir (burðartaska, fólksbíll, stærra farartæki) eru skráðir á bókun og flutning en hafa ekki áhrif á reikning.
- **Próf:** test/samvinna.test.js: „OP-07 …“
- **Í birta appinu (ókeyrt):** Samvinna er ekki í birta appinu.
- **Staða:** ókeyrt

## OP-08 Kynning, afmörkuð drög og afturköllun

- **Eigandi:** Claude og Æð
- **Umhverfi:** Frumgerð samvinnu: src/samvinna.js í Node 22 (test/samvinna.test.js) og dist/samvinna.html í Chrome 158. Tilbúin heimili, hermd tæki, enginn raunverulegur reikningur. Gestaslóð Æðar var ekki prófuð: síðan hafnar sjálfvirkri sókn (robots).
- **Vænt:**
  - Kynning flytur engin heimilisgögn. Hætt við stofnar enga aðild, birtingu eða úthlutun.
  - Við síðar samþætta afhendingu fara aðeins samþykkt drög. Opinber kynning er ekki merkt virk fyrr en gestaslóð er prófuð.
- **Raunútkoma:** Í frumgerðinni: einingin hefur engan netkóða (prófað) og síðan gerði engar beiðnir. Drög úr einu framlagi bera aðeins tegund, lýsingu, magn eða tíma, almennt svæði og skilmála. Staða, nákvæm staðsetning, aðrir í hópnum og birgðir eru síaðar út. „Hætta við“ eyðir drögunum og stofnar ekkert. „Afhenda Æð“ er óvirkt. Tengill í kynningu Æðar er óvirkur og merktur óstaðfestur. Ekkert í appinu vísar á Æð.
- **Próf:** test/samvinna.test.js: „OP-08 …“; test/browser_test.py: „0.12: samvinnufrumgerðin …“
- **Í birta appinu (ókeyrt):** Æð er ekki í birta appinu.
- **Staða:** ókeyrt

## OP-09 Úrsögn og afrit við sambandsrof

- **Eigandi:** Claude
- **Umhverfi:** Frumgerð samvinnu: src/samvinna.js í Node 22 (test/samvinna.test.js) og dist/samvinna.html í Chrome 158. Tilbúin heimili, hermd tæki, enginn raunverulegur reikningur.
- **Vænt:**
  - Aðgangur að nýjum gögnum fellur niður. Gömul prentuð eða ósamstillt afrit eru ekki sögð afturkölluð.
  - Óafgreidd samkomulög fá stöðu til endurskoðunar.
- **Raunútkoma:** Í frumgerðinni: eftir úrsögn sér B ekki ný tilboð og getur ekki beðið um neitt. Samþykkt loforð og úthlutun til B fá stöðuna „til endurskoðunar“ hjá A. Frátekið losnar ekki sjálfkrafa heldur bíður ákvörðunar A. Tæki B án nets sýnir eldra afrit með tímastimpli. Þegar það tengist aftur hverfa gögn hópsins af því, og textinn segir að prentuð blöð og eldri afrit séu ekki afturkölluð.
- **Próf:** test/samvinna.test.js: „OP-09 …“
- **Í birta appinu (ókeyrt):** Samvinna er ekki í birta appinu.
- **Staða:** ókeyrt

## OP-10 Bráðaaðgerð innan úr uppsetningu

- **Eigandi:** Claude
- **Umhverfi:** Sjálfstæða skráin dist/standalone.html (sami kóði og birting 1796511636-f266, sha256 borið saman), Google Chrome for Testing 158, Playwright 1.63, tölvubreidd 1280 px. Líka séð í eftirlíkingu af birtingarramma Claude og keyrt í birta appinu, sjá birt_app.
- **Vænt:**
  - Rof-blaðið opnast án þess að ljúka spurningunum.
  - Áður vistuð svör varðveitast.
- **Raunútkoma:** Tengillinn „Opna aðgerðablaðið“ er efst á hverju skrefi. Aðgerðablaðið „Þegar rafmagn fer“ opnaðist úr miðri uppsetningu, með borðanum „Uppsetningin bíður og svörin eru vistuð“. Til baka var komið á sama skref með sömu svörum. Gátlistarnir sögðu líka að uppsetningin biði.
- **Próf:** test/browser_test.py: „0.12 (OP-10): aðgerðablaðið opnast úr miðri uppsetningu …“
- **Í birta appinu (staðfest):** Á skrefi 2 var „Opna aðgerðablaðið“ valið. „Þegar rafmagn fer“ opnaðist með borðanum „Uppsetningin bíður og svörin eru vistuð“. „Halda áfram með uppsetninguna“ skilaði skrefi 2 með sömu svörum.
- **Staða:** staðfest

## Önnur próf

- node test/core.test.js: 55 standast.
- node test/samvinna.test.js: 6 standast.
- python3 test/browser_test.py: 71 standast, engar villur í console.

Prófað í Chrome, í síma- og tölvubreidd. Ekki á raunverulegum síma, með raunverulegum gesti eða með tveimur raunverulegum reikningum.
