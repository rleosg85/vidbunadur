# Rýni Claude á lagi 1 og samanburðargögn

6. desember 2026. Svar við „Vidbunadur_Lag1_Heildarpakki_til_Claude_2026-12-05“. Fylgir lestrarröðinni í `00_LESTU_FYRST_CLAUDE.md` og sniðinu í `03_ryni/02_Skil_fra_Claude.md`.

**Byggingar sem voru prófaðar**

| Hluti | Auðkenni |
| --- | --- |
| Opinn vefur, birtur | viðbúnaður.is, vefútgáfa `2026.12.05.3` |
| Opinn vefur, staðbundinn | `04_vefur` úr pakkanum ykkar, byggður í einangruðu afriti. `build.mjs` og `verify.mjs` stóðust. |
| App, birt | `1796511636-f266` (útgáfa 0.12), commit `6c50f2fe24925b246c78a8816ee24daa555257c4`, efnisútgáfa `2026-12-05.1` |
| App, drög að 0.13 | commit `d9bb15b` á greininni `claude/rynisvar-lag1`. Ekki birt og ekki komið á GitHub. |
| Prufugrein fyrir eina breytingu | `prufa/V04-1-01`, commit `e216e18`. Aðeins staðbundin. |

## Í stuttu máli

- **Prentleiðin virkar.** Frá forsíðu að auðu PDF eru tveir smellir á síma. Enginn reikningur þarf, og leiðin virkar þótt JavaScript sé óvirkt.
- **Í rafmagnsleysi vantar eitt blað.** Þriggja daga listinn er undirbúningslisti á tveimur síðum. „Aðgerðablað þegar rafmagn fer“ (V04-1-03) er síðasta línan á síðu 2 og vísar ekki í neitt blað. Tillaga að ísskápsmiða á einni A4-síðu fylgir.
- **Bein leið inn í virkjun er þegar til.** Slóð appsins með `#byrja` opnar fyrsta skref virkjunar beint (prófað í birta appinu sem gestur). Vefurinn getur vísað þangað með `/kerfi/byrja`, án gagna í slóðinni.
- **Auðkenni, heiti og röð allra 60 lína samsvara.** Hins vegar vantar fyrirvara um öryggi barna, kolmónoxíð, lyf, vatnshreinsun og persónuvernd á 14 atriði á vefnum. `efni-naesta.json` leggur til fullan texta. `bera-saman.mjs` skilar 18 breytingum (útgangskóði 1) og engri á auðkennum, heitum eða röð.
- **Ein breyting fór alla leið.** Breyting á V04-1-01 í prufugrein skilaði sér í listauppskrift, `lists.json`, PDF, HTML og nýrri appbyggingu. `bera-saman.mjs` fann nákvæmlega eina breytingu. Eldra hak úr 0.11 hélst.
- **Villa fannst í samvinnufrumgerð 0.12.** Tvö tilboð til ólíkra heimila gátu lofað sömu einingunum. Í dæminu endaði heimili á −20. Frumgerðin er lokuð og geymir engin gögn notenda. Lagað í drögum að 0.13, með prófum fyrir afturköllun, tvítekið loforð og þekju.

## Ferð gestsins

### Leið A: að prenta lista

Lesið sem foreldri á síma sem hefur aldrei séð vefinn.

1. Slær inn vidbunadur.is og lendir á viðbúnaður.is (308). Efst stendur „Viðbúnaður byrjar heima.“ og hnappurinn „Opna 3 daga listann“.
2. Listinn opnast með titli, einni setningu og hnappnum „Sækja A4-lista (PDF)“. Annar smellur gefur autt PDF. Þetta virkar líka þegar JavaScript er óvirkt.
3. Foreldrið hakar við á símanum. Staðan „1 af 27 atriðum merkt. Hök vistast í þessum vafra.“ birtist, en neðst á síðunni, um 2.600 punktum fyrir neðan fyrsta hakið. Á síma sést hún ekki þegar hakað er. Sé vistun lokuð gildir það sama um „Vistun er óvirk“. Án JavaScript hverfa hökin við endurhleðslu og ekkert segir frá því.
4. PDF-skjalið er tvær A4-síður: 27 línur, stutt slóð, QR-kóði og „Eigin viðbætur“. Fyrsta síðan byrjar á tíu atriðum.

**Með augum foreldris í rafmagnsleysi.** Blaðið segir hvað á að vera til, en ekki hvað á að gera núna. Sá sem stendur í myrkri með barn á handleggnum leitar að fyrsta verkinu, hvar ljósið er og hvert fjölskyldan fer. Línan sem svarar því (V04-1-03) er sú síðasta á blaði 2 og vísar ekki í neitt blað. Letrið er 10,6 pt í heitum og 9,2 pt í athugasemdum: læsilegt við borð, en tæpt við höfuðljós. Ísskápsmiðinn (kafli 3 og mappan `04_Isskapsmidi`) svarar þessu á einni síðu og vísar á lengri listann.

### Leið B: að skrá heimilið

1. „Opna kerfið“ er í haus hverrar síðu og í hliðarstiku listanna. Það fer á `/kerfi` og þaðan á appið hjá Claude (302).
2. Áður en appið birtist sér gesturinn enska texta hýsingarinnar: „Content is user-generated and unverified.“ og „Sign in to see this artifact's data“. Appið sjálft segir „Vistað á þessu tæki“.
3. Appið opnast á „Stutta leiðin“: annar gátlisti með „3 dagar 0/27“ og spjaldinu „Virkja mitt viðbúnaðarkerfi: Byrja“. Hökin af vefnum fylgja ekki með, og ekkert á vefnum varaði við því.
4. „Byrja“ opnar þrjár spurningar: hverja, hvar og hve lengi. „Ljúka síðar“ er á hverju skrefi og fer aftur á Stuttu leiðina. Ekkert vistast fyrr en spurningu er svarað.
5. Eftir lokun og opnun stendur „Uppsetningin bíður og svörin eru vistuð. Halda áfram“. Hök í appinu haldast í appinu og hök á vefnum haldast á vefnum.

**Mat.** Leiðin virkar, en sá sem ætlaði að skrá heimilið fer fyrst í gegnum annan gátlista. Slóðin `#byrja` sleppir því og gefur sama „Ljúka síðar“ til baka.

### Segja vefur, prent og app sama hlutinn?

| Atriði | Staða |
| --- | --- |
| Auðkenni, heiti og röð | Já. 60 línur á fjórum listum, 59 auðkenni. Staðfest með prófi ykkar og með `profa_samsvorun.py`, sem les nú `data-item`. |
| Athugasemdir og fyrirvarar | Nei. 14 atriði vantar fyrirvara sem appið hefur. Tillaga í `efni-naesta.json`. |
| Fjöldi lína | Vefurinn sýnir alltaf 27 og 12. Appið felur línur um börn þegar engin börn eru skráð: 24 og 11 fyrir tvo fullorðna. |
| Útgáfumerki | Vefur og PDF vísa í `manifest.229f86211bc1b5cf.json`. Sú skrá tilheyrir birtingarumhverfi Claude og segir ekkert um efnið. Efnisútgáfan sést hvorki á vef né á PDF. |
| Næsta bygging | Já, ef breytingar fara um sameiginlegan útflutning. Prófað með V04-1-01 (kafli 4, ferð 4). |

## 1 · Niðurstöður

Ein lína fyrir hvert frávik. „Staðfest“ merkir að hegðunin sem lýst er sást í tilgreindri byggingu. „Frávik“ merkir að vandinn sást.

| Auðkenni eða slóð | Hvað sá notandi? | Áhrif | Tillaga | Ábyrgð | Prófun og sönnun |
| --- | --- | --- | --- | --- | --- |
| V04-1-03 á `/gatlistar/3-dagar` og í `3-dagar.pdf` | „Aðgerðablað þegar rafmagn fer“ er síðasta lína á blaði 2, án tengils og án blaðs. | Í rofinu sjálfu er ekkert blað sem segir hvað gera á fyrst. | Birta ísskápsmiðann (kafli 3) sem `/gatlistar/isskapur` og PDF. Eftir birtingu fái V04-1-03 athugasemdina: „Ísskápsmiðinn „Þegar rafmagnið fer“ er á viðbúnaður.is/gatlistar/isskapur. Hengið hann þar sem allir sjá.“ | Bæði. Lag 1 birtir síðu og PDF úr `isskapsmidi.json`. Lag 2 staðfestir að skrefin samsvari aðgerðablaði appsins og prentar sama blað úr Rof í 0.13. | Frávik: staðbundin bygging 2026.12.05.3, enginn tengill í HTML eða PDF. Tillagan prófuð sem mynd: ein síða, meginmál 12 pt, QR les í gráu við 150 dpi. |
| „Opna kerfið“ í hliðarstiku lista, undir „Viltu telja birgðir?“ | Upphaf: viðbúnaður.is/gatlistar/3-dagar. Raunverulegur áfangastaður: `/kerfi` (302), síðan appið á „Stutta leiðin“ með öðrum gátlista. Vænt: fyrsta skref virkjunar. | Sá sem vill skrá heimilið sér fyrst lista sem hann hefur þegar farið yfir. | Ný slóð `/kerfi/byrja`, 302 á `https://claude.ai/artifact/B9RgRFMELLQrCActoP3HSY#byrja`. `/kerfi` helst óbreytt. Tengillinn heiti „Skrá heimilið: þrjár spurningar“. Engin gögn fara í slóðina. | Bæði. Lag 1 bætir leiðinni í `worker/index.js` og breytir tenglinum. Lag 2 heldur `#byrja` stöðugu, og vafraprófið OP-03 staðfestir það við hverja byggingu. | Staðfest á birtu appi 1796511636-f266, gestur: `#byrja` opnar „skref 1 af 3“, „Ljúka síðar“ fer á `#gat` og ekkert vistast fyrr en svarað er. `/kerfi/byrja` skilar 404 í staðbundinni byggingu 2026.12.05.3. |
| Texti við „Opna kerfið“ á listasíðum | Núverandi: „Í Viðbúnaðarkerfinu geturðu skráð hvað er til og skoðað þarfir heimilisins.“ | Gesturinn býst við að hökin fylgi með. | Nýr texti: „Í Viðbúnaðarkerfinu skráir þú heimilið og það sem er til. Kerfið opnast hjá Claude. Hökin á þessari síðu fylgja ekki með.“ | Lag 1 | Staðfest á birtum vef og birtu appi: vefur 2 af 27, app 0 af 27 strax á eftir. |
| `#framvinda` og `#vistun` á listasíðum í síma | Vistunarskilaboðin birtast neðst, á eftir öllum línum. Þegar fyrsta hakið er sett eru þau um 2.600 punktum neðar. | Notandi með lokaða vistun veit ekki að hökin hverfa. | Setja stöðulínuna beint undir hnappana efst á mjóum skjá, eða festa hana neðst á skjánum. | Lag 1 | Frávik: Playwright 390×844 með lokaða vistun. Hakið var 2.212 punktum ofan við skjáinn þegar skilaboðin sáust. Textinn sjálfur er réttur. |
| Listasíður án JavaScript | Hægt er að haka, en hökin hverfa við endurhleðslu. Engin skilaboð. | Sá sem treystir hökunum missir þau. | Bæta við `<noscript><p>Hök vistast ekki án JavaScript. Sæktu A4-listann og hakaðu við á pappír.</p></noscript>` við hliðina á PDF-hnappnum. | Lag 1 | Frávik: Playwright, JS óvirkt. 27 hakreitir, 0 noscript, hak horfið eftir endurhleðslu. PDF-leiðin stóðst (200, `%PDF-`). |
| www.viðbúnaður.is | Upphaf: www.viðbúnaður.is/gatlistar/3-dagar. Raunverulegur áfangastaður: sama síða undir sérstökum uppruna (canonical vísar á aðallén). Vænt: 308 á viðbúnaður.is, eins og hjá vidbunadur.is. | Hök á öðru hýsilheitinu sjást ekki á hinu. | 308 frá www.viðbúnaður.is á aðallénið. Á `/um-vidmid` undir „Prent og vistun“ bætist við: „Hök sem voru sett á www.viðbúnaður.is fyrir [dagsetning] sjást ekki á viðbúnaður.is.“ | Lag 1 | Staðfest á birtum vef: 2 hök á aðalléni, 0 af 27 á www. |
| V08-1-03 á `3-dagar` og `billinn` | Hak á öðrum listanum sést ekki á hinum. | Eðlilegt: listarnir eiga við ólík tilefni, og bíllinn er yfirfarinn í hvoru samhengi. | Halda hökunum aðskildum. Sama heiti og sama athugasemd á báðum listum, úr sameiginlegum útflutningi (tillaga í `efni-naesta.json`). | Bæði. Lag 2 skilar athugasemdinni og Lag 1 birtir hana óbreytta á báðum. | Staðfest á birtum vef og staðbundið. Í prufubyggingu var heiti og athugasemd eins á báðum listum í HTML, PDF og uppskrift. |
| 14 atriði á 3-dagar og taskan (tafla 1a) | Fyrirvara appsins vantar, meðal annars um rafhlöður og börn, lyf, joð, formúlu, rafstöð og kolmónoxíðskynjara, PIN, ferðasíur og brottför án töskunnar. | Prentað blað segir minna um öryggi en appið um sama atriði. | Texti í töflu 1a og í `efni-naesta.json`. | Bæði. Lag 2 á merkinguna og Lag 1 orðalagið. Lag 1 tekur fyrsta skrefið og Lag 2 staðfestir með `bera-saman.mjs` og samsvörunarprófinu. | Frávik: `profa_samsvorun.py` (strangt) fann 32 fyrirvara sem vantar á fjórum listum. `bera-saman.mjs` á tillöguna: 18 breytingar, útgangskóði 1. |
| PDF-fótur og listasíður: útgáfumerki | „Gagnaútgáfa manifest.229f86211bc1b5cf.json · 2026-12-05“. Efnisútgáfan sést hvergi. | Ekki hægt að tengja blað við efni appsins. Skráin tilheyrir birtingarumhverfi Claude, ekki appinu. | PDF-fótur: „Efnisútgáfa 2026-12-05.1 · vefútgáfa [númer] · [dags.]“. Á listasíðu bætist „Efnisútgáfa 2026-12-05.1“ í línuna „Vefútgáfa …“ og eigindið `data-efni="2026-12-05.1"`. Í `efni.json`: `build: "1796511636-f266"` og nýir reitir `efnisutgafa` og `commit`. | Bæði. Lag 2 skilar `app-utgafa.json` (fylgir). Lag 1 breytir sniðmátum. Samsvörunarprófið staðfestir. | Frávik: samsvörunarprófið fann ekki efnisútgáfu á neinum lista. |
| Fjöldi lína í appi og á vef | Vefur: „27 atriði“. App með tvo fullorðna og engin börn: „0 af 24“. Taskan 12 á móti 11. | Gestur heldur að línur vanti. | Lag 2 (0.13): undir listanum stendur „3 línur um börn eru faldar því engin börn eru skráð.“ Lag 1: V09-1-02, X09-nafnmidi og X08-barnataska fái „Á aðeins við ef börn eru á heimilinu.“ | Bæði. Lag 2 fyrst, Lag 1 staðfestir með sama talningarprófi. | Staðfest á birtu appi, gestur: 0 af 24 eftir „Fullorðnir 2“. |
| Haus á 320 px með 200% letri | Merki, „Opna kerfið“ og valmynd komast ekki fyrir. Valmyndin fer út fyrir skjáinn. Löng orð eins og „Skyndihjálpartaska“ ná út fyrir. | Sá sem notar stórt letur nær ekki í valmyndina án þess að skruna til hliðar. | Undir 360 px fari „Opna kerfið“ inn í valmyndina. Bæta við `overflow-wrap: anywhere` og `hyphens: auto` (síðan er merkt `lang="is"`). | Lag 1 | Frávik: Playwright 320×568, rótarletur 200%, síðubreidd 470 px. |
| Snertifletir í síma | Valmyndarhnappur 38×38, „Opna kerfið“ í haus 36 px hár, brauðmolar 22 px. Hakreitirnir eru heilar línur, 56 px eða meira. | Erfitt með annarri hendi. | Valmynd og haushnappur verði minnst 44×44. | Lag 1 | Staðfest staðbundið, mæling á 390 px. |
| `/gatlistar` | Kortaheiti eru `h3` beint á eftir `h1`. | Skjálesari fær stökk í fyrirsögnum. | `h2` fyrir kortaheiti, eða `h2` yfir kortunum. | Lag 1 | Frávik: axe 4.14.1, `heading-order`. Aðrar síður án athugasemda. |
| Prentun úr vafra og autt PDF | Prentun með hökum: hök sjást og línan „Viðbúnaður.is · dags. · Vefútgáfa · slóð“. Autt PDF: QR, „Blað 1“, „Gagnaútgáfa“. Hvorugt segir hvort það er. | Á ísskápnum sést ekki hvort blaðið sýnir stöðu eða er autt. | Prentun úr vafra fái prentlínuna „Prentað úr vafra með hökum þessa tækis, [dags.]“. Autt PDF fái undir titli „Autt eintak. Hakaðu við með penna.“ | Lag 1 | Staðfest staðbundið: Chromium-prentun 2 síður með hökum, autt PDF 2 síður. Greinanleg á útliti, ekki á texta. |
| Án nets | Vefurinn hefur engan service worker. Bókamerkt síða opnast ekki án nets. PDF-skjalið hefur innfelld eða stöðluð letur og engin ytri gögn. | Sá sem treystir bókamerki er án lista. | Undir PDF-hnappnum: „Vistaðu PDF-skjalið í símanum. Það opnast án nets.“ Service worker bíður ákvörðunar. | Lag 1 | Staðfest staðbundið: endurhleðsla án nets gaf ERR_INTERNET_DISCONNECTED. PDF skoðað með pypdf. Óprófað á síma í flugstillingu. |
| Inngangur í appið | Enskur texti hýsingarinnar: „Content is user-generated and unverified.“, „Sign in“ og „Sign in to see this artifact's data“. | Gestur heldur að hann þurfi að skrá sig inn. | Appið getur ekki breytt þessu. Vefurinn segir við `/kerfi`-tenglana: „Kerfið opnast hjá Claude. Þar birtist ensk tilkynning um innskráningu. Án innskráningar vistast skráningin aðeins í þessum vafra.“ | Bæði. Lag 1 setur textann. Lag 2 tryggir að hann sé áfram réttur („Vistað á þessu tæki“ og texti undir Meira). | Staðfest á birtu appi 1796511636-f266, gestur í innbyggðum vafra. |
| Appið, Meira: eyðing gests | „Eyða öllum þínum færslum á öllum tækjum?“, þótt gögn gests séu aðeins á tækinu. | Villandi. | Gestur sér „Eyða öllum færslum á þessu tæki, í þessum vafra?“. | Lag 2 | Lagað í drögum 0.13 (d9bb15b), vafrapróf. Birt app óbreytt. |
| Samvinnufrumgerð 0.12 | Tvö tilboð til ólíkra heimila gátu bæði verið samþykkt umfram eign. A með 40, 30 til B og 30 til C: 60 frátekin, laust −20, og eftir afhendingu á A −20. | Sömu einingum lofað tvisvar. | Tilboð tekur frá strax. Tvítekið tilboð er hafnað nema það sé merkt viðbót. Afturköllun og þekja bætast við. | Lag 2 | Frávik í 0.12, sjá `03_Prof/05_Samvinna/villa_i_0.12.txt`. Lagað í 0.13-drögum: 10 samvinnupróf, þar af 1000 handahófsraðir. Sterkari handahófsprófið fellir 0.12 í 37. röð. |
| Magn: 14 daga þak | Í appinu stendur „3 L á mann á dag, talið í mest 14 daga“, líka þegar 3 mánuðir eru valdir. | Getur virst sem villa. | Útskýring í kafla 2. Lag 2 (0.13): við magnið á lengri þrepum stendur „168 L, geymt í 14 daga. Eftir það vatnsból.“ | Lag 2 | Staðfest á birtu appi og staðbundið: 168 L fyrir fjóra í 90 daga. |
| Fullyrðingar á forsíðu (Suðurnes, Úkraína, aðfangakeðjur, fjölþáttaógnir) | Fjórar fullyrðingar með fjórum heimildum. Setningin um vetraróveður hefur enga heimild. | Traust ræðst af því að fullyrðing standist heimild, svæði og dagsetningu. | Sjá „Traust og heimildir“ í kafla 2. | Lag 1 | Óprófað í þessari lotu: vefsókn á heimildirnar þurfti samþykki sem ekki fékkst. |

### Tafla 1a · Fyrirvarar sem vantar á vefinn

Sama efni er í `efni-naesta.json` og `02_Samanburdur/breytingar.csv`. Athugasemd vefsins er haldið þar sem hún er til, og fyrirvaranum bætt aftan við.

| Auðkenni | Listi | Fyrirvari appsins | Núverandi texti vefsins | Tillaga að nýjum texta | Heimild |
| --- | --- | --- | --- | --- | --- |
| V01-1-01 | 3-dagar | Listinn telur geymt vatn í mest 14 daga. / Eftir það þarf vatnsból og prófaða hreinsun. / Geyma svalt og dimmt, frostvarið. | Rauði krossinn miðar við minnst 3 lítra á mann á dag, eða minnst 9 lítra á mann fyrir þrjá daga. | Rauði krossinn miðar við minnst 3 lítra á mann á dag, eða minnst 9 lítra á mann fyrir þrjá daga. Geymt vatn er fyrir fyrstu dagana. Í lengra rofi þarf vatnsból og prófaða hreinsun. | óbreytt |
| V04-1-01 | 3-dagar | Geyma lausar rafhlöður þar sem börn ná ekki til. | (engin) | Geymdu lausar rafhlöður þar sem börn ná ekki til. | óbreytt |
| V05-1-01 | 3-dagar | Samkvæmt gildandi fyrirmælum fyrir hvern notanda / Staðfesta geymsluhita, fyrningu og aðgengi fullorðinna. / Þetta eru einkagögn heimilisins. | (engin) | Samkvæmt gildandi fyrirmælum hvers og eins. Athugaðu geymsluhita og fyrningu. Upplýsingar um lyf eru einkamál heimilisins. | óbreytt |
| V05-1-02 | 3-dagar | Geyma örugglega frá börnum. | (engin) | Geymdu þar sem börn ná ekki til. | óbreytt |
| X01-1-03 | 3-dagar | Fylgja merkingu um skammt og biðtíma. / Klórdíoxíðtöflur drepa Cryptosporidium ef rétt er notað, klór- og joðtöflur ekki. / Joð hentar hvorki þunguðum konum né fólki með skjaldkirtilssjúkdóma og ekki lengur en nokkrar vikur. | Fylgdu leiðbeiningum á umbúðum og tilmælum vatnsveitu um vatnið á þínu svæði. | Fylgdu leiðbeiningum á umbúðum og tilmælum vatnsveitu um vatnið á þínu svæði. Klórdíoxíðtöflur vinna á Cryptosporidium ef leiðbeiningum er fylgt, klór- og joðtöflur ekki. Joð hentar hvorki þunguðum konum, fólki með skjaldkirtilssjúkdóm né fólki með joðofnæmi, og ekki lengur en nokkrar vikur í senn. | ný: https://www.cdc.gov/water-emergency/about/ |
| V09-1-02 | 3-dagar | Formúla aðeins ef barnið notar hana. / Sé hún notuð þarf örugga gjöf og rétta blöndun samkvæmt leiðbeiningum. | (engin) | Formúla aðeins ef barnið notar hana. Sé hún notuð þarf örugga gjöf og rétta blöndun samkvæmt leiðbeiningum. | ný: https://www.cdc.gov/infant-feeding-emergencies-toolkit/php/faqs.html |
| V11-1-01 | 3-dagar | Samkvæmt leiðbeiningum um viðkomandi rými og búnað / Fullorðnir kunna að koma börnunum út og hringja í 112. | (engin) | Fylgdu leiðbeiningum um búnaðinn og rýmið. Allir fullorðnir kunna að koma börnunum út og hringja í 112. | óbreytt |
| X11-loftun | 3-dagar | Prímus, grill og rafstöð eru aðeins notuð úti. / Kolmónoxíðskynjari er viðbótarvörn, ekki leyfi. | Prímus og útigrill á að nota utandyra. Loftræsting gerir þau ekki hæf til notkunar inni. | Prímus, útigrill og rafstöð á að nota utandyra. Loftræsting gerir þau ekki hæf til notkunar inni og kolmónoxíðskynjari er viðbótarvörn, ekki leyfi. | óbreytt |
| V12-1-01 | 3-dagar | Upphæð og geymslustaður eiga eingöngu heima í einkagögnum. | (engin) | Skrifaðu hvorki upphæð né geymslustað á listann. | óbreytt |
| V12-1-02 | 3-dagar | Merkja útgáfudag einkamöppu, geyma þurrt og halda kortanúmerum og PIN utan hennar. | (engin) | Geymdu þurrt og merktu dagsetningu. Kortanúmer og PIN eiga hvorki heima í möppunni né á listanum. | óbreytt |
| V08-1-03 | 3-dagar og billinn | Við óleysta bilun eða viðvörun sem skerðir öryggi fellur bíllinn út. / Rafhlöðustaða ein segir ekki til um ferðagetu. | (engin) | Bíll með óleysta bilun eða viðvörun sem skerðir öryggi telst ekki ökuhæfur. Hleðslustaða ein segir ekki til um hve langt bíllinn kemst. | óbreytt |
| V08-1-04 | 3-dagar | Sleppa tösku ef hún tefur brottför við beina hættu. | (engin) | Við beina hættu er farið strax, líka án töskunnar. | óbreytt |
| X01-1-01 | taskan | Slíkar síur taka ekki veirur. / Blaut sía sem frýs getur skemmst án þess að það sjáist. / Prófa heima og sótthreinsa vatnið eftir síun. | (engin) | Ferðasíur taka ekki veirur, svo sótthreinsa þarf vatnið eftir síun. Blaut sía sem frýs getur skemmst án þess að það sjáist. Prófaðu síuna heima. | ný: https://www.cdc.gov/water-emergency/about/ |
| X02-neydarskammtar | taskan | Aðeins það sem viðkomandi getur borðað, og vatn og eldun sem máltíðin þarf fylgir með. | (engin) | Veldu mat sem hver og einn getur borðað og hafðu með vatnið og eldunina sem máltíðin þarf. | óbreytt |

Fullyrðingarnar um klórdíoxíð, joð og ferðasíur voru bornar saman við síðu CDC um öruggt vatn í neyð (geymt eintak frá 3. desember 2026). Joðofnæmi stendur þar, en vantar í fyrirvara appsins. Því er bætt við í 0.13.

Með þessum athugasemdum er „Fyrstu þrír dagarnir“ áfram tvær A4-síður. `check_pdfs.py` staðfesti allan texta.

## 2 · Gögn til samanburðar

### Skrár

| Skrá | Hvað |
| --- | --- |
| `efni-naesta.json` (í rót) | Opinbera efnisskráin á sniði `02_tengingar/efni.json`. Heiti, lýsingar, kaflaheiti, röð og auðkenni eru óbreytt. Bætt er við athugasemdum og þremur heimildum. Efst eru `build`, `efnisutgafa`, `appUtgafa` og `commit`. `release` er merkt `tillaga-eftir-2026.12.05.3`, því vefurinn úthlutar sjálfur næsta númeri. |
| `02_Samanburdur/app-utgafa.json` | Appmanifest: birting `1796511636-f266`, commit, efnisútgáfa, sha256 og stærð allra birtra skráa, sha256 listauppskrifta og `seed.js` (`569ad3fe…`). Kemur í stað `manifest.229f…json`. |
| `02_Samanburdur/bera-saman-uttak.json` | Úttak `node 06_sannprofun/bera-saman.mjs 02_tengingar/efni.json efni-naesta.json`, keyrt úr rót afrits af pakkanum ykkar. Útgangskóði 1. |
| `02_Samanburdur/breytingar.csv` | Hver munur, flokkaður sem vefritstjórn eða efnismerking, með ástæðu og heimildakóðum appsins. |
| `02_Samanburdur/source-recipe-naesta.json` | Sama snið og `source-recipe.json` ykkar, úr 0.12. `seedSha256` er fingrafar `seed.js`. Fingrafarið ykkar fyrir 0.11 (`34982e49…`) samsvarar `seed.js` í 0.11. |
| `02_Samanburdur/source-recipe-samanburdur.json` | 0.11 og 0.12 borin saman fyrir öll 59 auðkennin. Heiti, heimildakóðar og magnreglur eru eins. |
| `02_Samanburdur/lists-naesta.json` | Sama efni á sniði `site/lists.json`, tilbúið fyrir `generate_pdfs.py` og `build.mjs`. |
| `02_Samanburdur/Vorpun.md` og `uppskrift_i_vef.py` | Vörpun milli listauppskriftar og `efni.json`, og skrifta sem smíðar `lists.json` úr uppskrift og ritstjórn vefsins. |

### Niðurstaða `bera-saman.mjs`

```text
previous: release 2026.12.05.3, build manifest.229f86211bc1b5cf.json, date 2026-12-05
next:     release tillaga-eftir-2026.12.05.3, build 1796511636-f266, date 2026-12-05
changes:  18 (15 × note, 3 × source). Engin á auðkennum, heitum, röð, köflum, lýsingum eða listum.
útgangskóði: 1
```

### Endurnefningar, sameiningar og fellingar

Engar í 0.12. Öll 59 auðkennin eru óbreytt frá 0.11, og eldri hök á vefnum og í appinu haldast. Ef lína verður endurnefnd síðar, á auðkennið að haldast og aðeins heitið að breytast. Þá helst hakið. Sé lína felld út, á vefurinn að halda hakinu í geymslu en hætta að sýna það, og samrunaskriftan skráir það sem frávik.

### Vefritstjórn og breytt efnismerking

- **Vefritstjórn, samþykkt og óbreytt (14):** fjórar lýsingar lista, þrjú kaflaheiti á listum með einum kafla, og sjö athugasemdir sem ná yfir fyrirvara appsins: X02-1-01, X08-brusar, X09-einnotableyjur, y-hiti og magnviðmiðin fyrir salernispappír, sápu og nafnmiða.
- **Breytt efnismerking (18):** fyrirvararnir í töflu 1a og þrjár heimildir.

Prófaða röðin gildir aðeins um 72 klst. listann. Á lengri þrepum appsins eru fleiri línur í annarri röð, og vefurinn birtir þær ekki.

### Það sem þarf sérstaka rýni

| Svið | Staða |
| --- | --- |
| Magnreglur og 14 daga þak | Aðeins tvær reglur hafa þak: drykkjarvatn (3 L á mann á dag) og einnota bleyjur (6 á barn á dag), báðar í mest 14 daga. Magnið er dagsviðmið × fjöldi × lægri talan af völdum dögum og 14. Fyrir fjóra í 90 daga eru það 168 L, ekki 1.080 L. Þakið þýðir að appið mælir ekki með að geyma vatn fyrir allt tímabilið. Eftir fyrstu tvær vikurnar á vatn að koma úr vatnsbóli með prófaðri hreinsun. Það telst aðeins þegar bólið er staðfest, hreinsunin prófuð og afköstin mæld á staðnum. Fyrir bleyjur taka taubleyjur við. Þakið er mat verkefnisins, ekki opinbert viðmið. |
| Vatnsbirgðir og vatnsöflun | Í 90 daga prófinu greindi appið þetta að: „Geymt vatn dugar í 3 daga. Engin vatnsleið er skráð á staðnum: ból, hreinsun og mæld afköst vantar.“ Vefinn vantar þessa aðgreiningu. Tillagan að V01-1-01 bætir henni við. |
| Sápa, rúllur og bleyjur | Sápa (8 g á mann á dag) ber kóðann SPHERE. Talan samsvarar 250 g á mann á mánuði, en útgáfa og staðall eru ekki skráð í appinu. Það þarf að lesa og skrá áður en merkingin „Magnviðmið appsins“ breytist. Rúllur og bleyjur eru mat verkefnisins. Merking vefsins er rétt eins og hún er. |
| Geymsluþol | Appið heldur ekki enn utan um lotur og fyrningardaga (stendur undir Meira). Yfirferðarlistinn á vefnum er eina áminningin. |
| Þekja | Í samvinnu telst aðeins eigið og laust magn til þekju (0.13-drög, prófað). Í „Hvað brestur fyrst?“ telst aðeins það sem er talið og skráð á staðinn. Það sem er á leiðinni telst ekki. |
| Myndir og tákn | 433 tákn eru úr Lucide (ISC-leyfi) og 75 eru teiknuð fyrir verkefnið. Myndirnar 82 voru búnar til með myndgerð OpenAI fyrir verkefnið og þeim fylgir ekkert opið leyfi. Eigandinn ákveður endurdreifingu. |
| Heimildakóðar | „Mat“ merkir tillögu verkefnisins, ekki opinbert viðmið. Vefurinn á að halda þeirri aðgreiningu. |

### Traust og heimildir á forsíðu

Ekki prófað í þessari lotu: vefsókn á heimildirnar þurfti samþykki sem ekki fékkst. Þetta þarf að bera saman:

1. „Í febrúar 2024 rofnaði heitavatnslögnin frá Svartsengi í eldgosi … Almannavarnir báðu íbúa að spara rafmagn.“ Heimild: frétt Almannavarna um neyðarstig. Athuga dagsetningu og hvort beiðnin um rafmagnssparnað stendur í sömu frétt eða annarri.
2. „Vetraróveður getur líka lokað vegum og skilið heimili eftir án rafmagns og netsambands.“ Engin heimild. Appið hefur heimild um aftakaveðrið í desember 2019 sem má nota.
3. Kornflutningar um Svartahaf og matvælaverð. Heimild: Ráð ESB (opnaðist ekki sjálfvirkt hjá ykkur).
4. „Íslensk heimili reiða sig líka á vörur sem koma sjóleiðina.“ Heimild: frétt Stjórnarráðsins um skýrslu um aðfangakeðjur á Norðurlöndum. Athuga hvort skýrslan segir þetta um Ísland eða aðeins almennt.
5. Fjölþáttaógnir. Halda lýsingu á tegund ógnar aðgreindri frá spá, eins og rýnispurning ykkar segir.

## 3 · Ákvarðanir

### Ísskápsmiðinn

Tillaga: ein A4-síða, „Þegar rafmagnið fer“, í `04_Isskapsmidi/` (PDF, efni sem JSON, mynd í lit og í gráu). Þrír hlutar:

1. **Fyrst, í þessari röð.** Fimm stutt skref, stytt úr aðgerðablaði appsins (s1 til s5): fólkið fyrst og 112, ljós og útvarp með FM-tíðni sem er fyllt út, vatn og kælir, hiti án elds inni (prímus, grill og rafstöð aðeins úti), vera eða fara.
2. **Hvar er það?** Sex línur til að fylla út með penna: vasaljós og rafhlöður, útvarp, drykkjarvatn, skyndihjálpartaska, teppi og hlý föt, tengiliðablaðið.
3. **Ef síminn virkar ekki.** Hvar fjölskyldan hittist, hver sækir börnin, og hvern þið lítið til.

Neðst eru 112, stutt slóð og QR á þriggja daga listann, og efnisútgáfan. Meginmál er 12 pt. Engin símanúmer, PIN eða felustaðir eiga að fara á blaðið. Tengiliðablaðið (V07-1-02) er sér blað, og miðinn segir aðeins hvar það er.

Hver gerir hvað: Lag 1 birtir síðuna og PDF úr `isskapsmidi.json`. Lag 2 prentar sama blað úr Rof í 0.13, og efnið fer í sameiginlega útflutninginn sem listi með auðkennið `isskapur`.

Bíður raunprófs: heimili prentar blaðið, slökkt er á ljósum og það finnur fyrsta verkið við höfuðljós. Prófið sem þið lögðuð til (afhenda óvönu heimili blaðið og slökkva á skjánum) á við hér óbreytt.

### Leið inn í virkjun

- `/kerfi` helst og opnar appið á Stuttu leiðinni.
- Ný slóð `/kerfi/byrja` fer á `…#byrja`. Ekkert um heimilið fer í slóðina.
- Leiðin til baka er „Ljúka síðar“ í appinu, sem fer á `#gat`. Ekkert vistast fyrr en svarað er.
- Aðgerðablaðið er einnig á stöðugri slóð, `…#rof` (prófað sem gestur). Vefurinn getur vísað þangað sem „Opna aðgerðablaðið í kerfinu“, en ísskápsmiðinn á vefnum á ekki að vera háður appinu.

### Sameiginlegur efnisútflutningur

- **Appið skilar listauppskrift** (auðkenni, heiti, röð, kaflar, fyrirvarar, magnreglur, heimildakóðar og efnisútgáfa) og `app-utgafa.json`.
- **Vefurinn heldur ritstjórnarskrá** á sniði `efni.json`: lýsingar, kaflaheiti, og orðalag athugasemda og heimilda eftir auðkenni.
- **`uppskrift_i_vef.py` sameinar** þetta í `site/lists.json`. Heiti koma alltaf úr appinu, og orðalag athugasemda alltaf úr ritstjórn vefsins.
- **Prófanir við hverja útgáfu:**
  - `bera-saman.mjs` sýnir efnisbreytingar.
  - `profa_samsvorun.py --rod --born --an-fyrirvara` staðfestir auðkenni, heiti og röð.
  - Fyrirvarar eru staðfestir eftir auðkenni. Í 0.13 fær hver fyrirvari auðkenni í uppskriftinni (t.d. `V04-1-01#1`), og vefurinn merkir athugasemdina með `data-fv="V04-1-01#1"`. Þá getur orðalagið verið vefsins án þess að merkingin glatist.
- **Útgáfumerki:** `efni-ÁÁÁÁ-MM-DD.n` í báðum geymslum. Merkin `app-v0.12` og `efni-2026-12-05.1` bíða þess að eigandinn setji þau á commit `6c50f2f` (lotan fékk ekki að ýta merkjum).

### Eigandi hverrar afgreiðslu

| Afgreiðsla | Eigandi |
| --- | --- |
| Síður, prentblöð, sniðmát, orðalag athugasemda, leiðir á léni | Lag 1 |
| Auðkenni, heiti, röð, merking fyrirvara, magnreglur, heimildaskrá, aðgerðablað | Lag 2 |
| Ísskápsmiðinn | Efnið frá Lagi 2, síðan og prentið hjá Lagi 1 |
| Birting, leyfi efnis og mynda, hýsing hópa, þjónustustarfsmaður (service worker), www-tilvísun, merki á GitHub | Eigandinn |

### Það sem bíður raunprófs með heimili eða fagaðila

- **Heimili:**
  - Ísskápsmiðinn við höfuðljós.
  - Tveir gestir: annar prentar og hinn skráir heimilið strax.
  - PDF á síma í flugstillingu.
  - QR-kóði skannaður af raunprentuðu blaði.
  - Skjálesari (VoiceOver og TalkBack).
  - Notkun með annarri hendi meðan haldið er á barni.
- **Tveir raunverulegir reikningar á tveimur tækjum** fyrir samvinnu. Allt hingað til er með tilbúnum heimilum á einu tæki.
- **Fagaðilar:**
  - Vatnsveita eða heilbrigðiseftirlit: vatnshreinsun og töflur.
  - Slökkvilið: kolmónoxíð, rafstöð, gas og eldsneytisbrúsar.
  - Lyfjafræðingur: geymsla lyfja.
  - Heilsugæsla eða ljósmóðir: formúla og ungbörn.
  - Almannavarnir: samræmi við „Verum viðbúin“.

## 4 · Prófanir á ferðunum sjö

| Ferð | Hvað var gert | Niðurstaða | Staða |
| --- | --- | --- | --- |
| 1 · Fyrsta heimsókn á síma, JS óvirkt eða vistun lokuð | Playwright 390×844 á staðbundinni byggingu 2026.12.05.3. Leið frá forsíðu að PDF. Síðan JS virkt en `localStorage` lokað, og fyrsta hak sett. | Tveir smellir að PDF (200, `%PDF-`, 53.610 bæti), enginn reikningur. Með lokaða vistun stóð „Vistun er óvirk. Hökin haldast meðan síðan er opin.“, en neðst á síðunni. Án JS hurfu hökin við endurhleðslu og engin skilaboð birtust. | Staðfest leið. Frávik í staðsetningu skilaboða og án JS. |
| 2 · Prentun í lit og svarthvítu, PDF án nets | Chromium-prentun með þremur hökum. Autt PDF skoðað. Bæði teiknuð í gráu. QR lesinn úr gráu við 150 dpi. Letur og ytri gögn skoðuð. | A4 í réttri stærð (595×842). QR á öllum fjórum blöðum vísar á rétta slóð (punycode). Prentun með hökum og autt PDF eru greinanleg á útliti, ekki á texta. PDF hefur engin ytri gögn. Endurhleðsla síðu án nets mistekst. | Staðfest staðbundið. Óprófað á raunprenti og síma í flugstillingu. |
| 3 · Sami notandi, tvö lög og eldri gögn | Í innbyggðum vafra, sem gestur, á birtum vef 2026.12.05.3 og birtu appi 1796511636-f266. Hak á vef, inn í appið, virkjun hafin og hætt, hak í appi, lokað og opnað. Eldri gögn úr 0.11 prófuð staðbundið. | Vefur: 2 af 27 héldust, aðskilin eftir lista og uppruna. App: „Magnið er fyrir 2 manns. Uppsetningin bíður og svörin eru vistuð.“ og 1 af 24 héldust. Ekkert fór milli laga. Gögn úr 0.11 opnuðust með sínum hökum og stað. Prófgögnum var eytt á báðum stöðum. | Staðfest á birtum byggingum (`ferd3_birt.json`). |
| 4 · Ein breyting á V04-1-01 í prufugrein | Heiti breytt í `seed.js` á greininni `prufa/V04-1-01` (commit `e216e18`). Appið smíðað og uppskrift flutt út. `uppskrift_i_vef.py`, síðan `generate_pdfs.py`, `check_pdfs.py`, `build.mjs` og `verify.mjs`. | Sama nýja heiti í uppskrift, HTML (`data-item="V04-1-01"`), PDF og appinu. Eldra hak úr 0.11 hélst og efnisútgáfan sást undir Meira. `bera-saman.mjs` (efni-naesta á móti prufu): ein breyting. V08-1-03 hafði sama heiti og athugasemd á báðum listum í HTML, PDF og uppskrift. | Staðfest staðbundið (`03_Breyting_V04-1-01/nidurstada.json`). |
| 5 · 90 dagar, óskiptur hópur á A og B, B án rafmagns | Birt bygging 0.12 (staðbundið eintak, sama sha256). Gervigögn: tveir fullorðnir og tvö ung börn, rafmagn á B virkar ekki, og vatn og hiti þar „Veit ekki“. 40 L á B, 36 L á A, 8 teppi á A og 6 send á B, og tvær línur hakaðar á töskulistanum. | Óþekkt sést sem „Veit ekki“. Á B: „Geymt vatn dugar í 3 daga. Engin vatnsleið er skráð á staðnum.“ Teppin: „6 á leiðinni“, og þau teljast ekki á B fyrr en tekið er á móti þeim. Taskan: 2/12, en burðartöskur eru gátlisti en ekki staður. | Staðfest. Gat: appið getur ekki enn sagt hvað kemur á B í burðartöskum. Lag 2 leggur til „Burður“ sem sérstakan stað. |
| 6 · Tvö heimili, tengsl rofna tímabundið | Bókhald samvinnu (0.13-drög). Sama loforð um 10 af 40 skráð á tveimur tækjum A án nets. Síminn tengist og B samþykkir án nets. Spjaldtölvan tengist og samþykkið er sent aftur. Síðan lokast leiðin og A afturkallar. | Aðeins 10 frátekin. Seinna loforðið fékk „árekstur: sams konar tilboð er þegar opið (o-A1)“. Endursending breytti engu. Þekja B helst 6 af 18 þar til afhent er. Afturköllunin sést hjá B. Annað heimili sér hvorki staði, bókanir, heildarmagn né neitt um börn (OP-14 með tilbúnu leikskóladæmi). | Staðfest staðbundið í prófum og frumgerð. Óprófað með tveimur reikningum. |
| 7 · Lag 2 eða ytri skiptiþjónusta óaðgengileg | Vefurinn keyrður staðbundið með allar ytri beiðnir stöðvaðar. Æð-hluti frumgerðarinnar skoðaður. | Vefurinn sendi engar beiðnir út fyrir lénið. `/kerfi` er eina tengingin við appið, og prentleiðin er óháð henni. Autt PDF hefur engin ytri gögn. Í Æð: drög eru aðeins á tækinu, „Afhenda Æð“ er óvirkt, og „Hætta við“ stofnar ekkert. | Staðfest staðbundið. Óprófað: raunveruleg Æð-tenging, sem bíður gestaslóðar. |

## 5 · Listar

### Lag 1 getur gert strax

- Leiðin `/kerfi/byrja`, nýr texti og tengill undir „Viltu telja birgðir?“, og textinn um enska innskráningartilkynningu.
- 308 frá www.viðbúnaður.is á aðallénið.
- Stöðulínan efst á mjóum skjá og `<noscript>`-texti.
- Athugasemdir úr `efni-naesta.json`, eða eigið orðalag sem nær yfir sömu fyrirvara.
- Efnisútgáfa á listasíðum og í PDF-fæti í stað `manifest.229f…json`, og `build: "1796511636-f266"` í opnu JSON.
- Merkingarnar „Autt eintak“ og „Prentað úr vafra með hökum“.
- Snertifletir að minnsta kosti 44×44, `h2` á `/gatlistar`, og línuskipting við stórt letur.
- Ísskápsmiðinn sem síða og PDF.

### Lag 2 breytir

Gert í drögum að 0.13 (`d9bb15b`):

- Samvinna lofar sömu einingum aðeins einu sinni.
- Afturköllun, afþökkun og þekja bætast við, með prófum og nýju dæmi í frumgerðinni.
- Eyðingartexti gests er leiðréttur.
- Samsvörunarprófið les `data-item`.

Næst:

- Auðkenni á hvern fyrirvara í listauppskrift.
- Joðofnæmi í fyrirvara X01-1-03.
- Skýring við magn á lengri þrepum („168 L, geymt í 14 daga“).
- Talning faldra barnalína.
- Ísskápsmiðinn prentaður úr Rof.
- „Burður“ sem staður fyrir burðartöskur.
- Ný listauppskrift með efnisútgáfu `2026-12-06.1` þegar fyrirvararnir hafa verið samþykktir.

### Ákvarðanir eigandans

- **Ísskápsmiðinn:** samþykkja efnið og línuna „Börnin sækir“.
- **Sameiginlegur efnisútflutningur:** hvort orðalagið úr `efni-naesta.json` fari í loftið óbreytt eða eftir yfirlestur fagaðila.
- **Hök á vef og í appi:** hvort þau eigi að geta flust með vali notandans. Það kallar á snið og innflutning, aldrei gögn í slóð.
- **Service worker** fyrir vefinn.
- **Leyfi** fyrir myndir og tákn ef aðrir prenta efnið undir eigin nafni.
- **GitHub:** merkin `app-v0.12` og `efni-2026-12-05.1` á commit `6c50f2f`, og hvort greinin `claude/rynisvar-lag1` fari á GitHub og í PR.
- **Raunpróf:** hverjir lesa yfir öryggistextana (listi í kafla 3).

## 6 · Hvað var prófað hvar

**Í birtu appi (1796511636-f266), gestur í innbyggðum vafra, 5. desember kl. 23:44 til 23:47:**

- `#byrja` og `#rof` opnast beint.
- „Ljúka síðar“ fer aftur á Stuttu leiðina.
- Hök af vefnum fylgja ekki inn í appið.
- Uppsetning í bið og hak héldust eftir lokun.
- Barnalínur eru faldar án barna.
- Eyðing prófgagna tókst.

**Á birtum vef (2026.12.05.3):**

- Hök eru geymd eftir lista og eftir uppruna.
- www.viðbúnaður.is er sérstakur uppruni.
- „Opna kerfið“ fer á appið.

**Staðbundið:**

- Allur vefurinn úr `04_vefur`.
- Ferðir 1, 2, 4, 5, 6 og 7.
- axe, lyklaborð, stórt letur og snertifletir.
- PDF og QR.
- Prufugreinin.
- Drög að 0.13: core 55, samvinna 10 og vafri 72 standast.

**Ókeyrt:**

- Raunsími og raunprent.
- Skjálesari.
- Tveir reikningar á tveimur tækjum.
- Raunveruleg Æð-tenging.
- Heimildir á forsíðu, því vefsókn þurfti samþykki.
- Yfirlestur fagaðila.
