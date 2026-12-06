# Birgjar, afgreiðsla og tekjur

Staðan 6. desember 2026. Þrjár merkingar eru notaðar:

- **Sannreynt**: Claude las heimildina þennan dag (slóðir neðst).
- **Skv. pakkanum**: úr innkaupaprófi ChatGPT (`04_INNKAUPAPROF.md`). Claude opnaði ekki þessar körfur.
- **Óþekkt**: liggur ekki fyrir. Óþekkt fjárhæð er skilin eftir auð, ekki áætluð.

Engin pöntun var lögð inn, enginn reikningur stofnaður og engin aðild sótt um.

## Niðurstaða fyrir hverja leið

| Leið | Niðurstaða | Rök | Ábyrgð | Næsta aðgerð | Gögn sem gætu breytt niðurstöðunni |
|---|---|---|---|---|---|
| Sjálfsafgreiðsla: innkaupalisti í appinu, CSV og handvirk móttaka | **Framkvæma núna** (í 0.15) | Þarf engan samning; ekkert fer út úr appinu | Claude (kóði), eigandi (birting) | Birta 0.15 eftir samþykki; sjálfboðaliðapróf | Niðurstöður sjálfboðaliða |
| Krónan, forritaskil (vöruleit, listi, karfa) | **Bíða** eftir heimildarleið fyrir utanaðkomandi þjónustu | Lykill er bundinn reikningi notandans; engin heimildarleið fyrir þriðja aðila er lýst; pöntun um forritaskilin er ekki komin | Eigandi | Spyrja Krónuna hvort og hvernig þjónusta eins og Viðbúnaður.is má vinna fyrir hönd viðskiptavinar | Skrifleg heimildarleið eða samstarfssamningur |
| iHerb (sápa V12, blautþurrkur V13) | **Bíða** eftir samþykktri aðild | Aðild þarf umsókn og samþykki; óstaðfest hvort sameiginleg körfuslóð má bera rakningu og hvort rakning virkar fyrir Ísland | Eigandi | Sækja um í gegnum samstarfsvettvang og fá svör um körfuslóðir og Ísland | Samþykkt aðild og svar iHerb |
| Amazon UK (dósaopnari, ljós) | **Bíða** eftir aðild og prófaðri afhendingu | Tenglar þurfa merkt snið úr aðild; afhending og gjöld til Íslands ráðast af hverri vöru og seljanda | Eigandi | Sækja um ef ljós og opnari eiga að vísa þangað; prófa afhendingu til Íslands fyrir hverja valda vöru | Þóknunarhlutfall vöruflokka, sendingarverð til Íslands |
| Aðrir birgjar úr Excel (Fjallakofinn, 66°Norður, Bláorka, TrekkInn, TechInn, Sports Direct UK) | **Bíða** | Ekkert um aðild, þóknun eða afhendingu var sannreynt hér | Eigandi og ChatGPT (vörugögn) | Velja einn innlendan búnaðarbirgi og skrá verð, afhendingu og skil með dagsetningu | Dagsett vörugögn |
| Heildarpakki: ein afhending, einn ábyrgðaraðili | **Prófa með einum birgi** | Engan kóða þarf til að prófa eftirspurn og verð | Eigandi | Verðfyrirspurn um sjö daga grunnpakka fyrir fjögurra manna heimili | Svar um verð, afhendingu, staðgengla og skil |

## Það sem liggur fyrir um hvern aðila

### Krónan

**Sannreynt.** [Forritaskil Krónunnar](https://kronan.is/kronan-public-api) eru REST-þjónusta. Aðgangslyklar eru búnir til í stillingum reiknings á kronan.is, fyrir einstakan notanda eða hóp, og aðgangur er opinn öllum með reikning sem skrá sig inn með Auðkenni. Síðan nefnir hvorki OAuth né heimild fyrir þriðja aðila. Hægt er að leita í vöruúrvali, halda innkaupalista, skoða og breyta virkri körfu og forskoða hvaða vörur komast í körfuna og heildarverð áður en þeim er bætt við. Pantanasaga sést og breyta má línum í virkri pöntun, en að leggja inn pöntun um forritaskilin er sagt fyrirhugað. Síðan segir ekkert um þjónustu þriðja aðila, viðskiptanotkun eða takmörk.

**Afleiðing.** Appið biður ekki um aðgangslykil notandans: hann veitir aðgang að reikningi viðskiptavinar og fellur undir sömu reglu og lykilorð. Þar til heimildarleið liggur fyrir fer listinn úr appinu sem CSV, og notandinn setur körfuna saman sjálfur.

**Skv. pakkanum.** Tvö sápustykki og pakki af blautþurrkum kostuðu 745 kr. samtals í Krónunni (vörur einar, án heimsendingar). Póstnúmerin 101 og 600 eru á afhendingarlista Krónunnar.

### iHerb

**Sannreynt.** [Skilmálar samstarfsins](https://www.iherb.com/lp/affiliate-terms-and-conditions) (síðast uppfærðir í nóvember 2025) krefjast umsóknar í gegnum samstarfsvettvang og samþykkis. Í skilmálunum á Awin er sjálfgefin þóknun 5,0% af keyptum vörum. Samstarfssíðan segir að kökur gildi í 7 daga og að tengja megi beint á hvaða vöru sem er. Rewards-kóðar rekjast ekki innan samstarfsins og útgefendur eiga að nota samstarfið, ekki Rewards.

**Skv. pakkanum.** Gestakarfa með Ísland valið: 2.987 kr. í vörum og 1.410 kr. í sendingu, samtals 4.397 kr. Sápan var með tveggja stykkja lágmarki og áætluð afhending 14.–16. desember. Gjöld og skattar við afhendingu og verð fyrir nákvæmt póstnúmer eru óstaðfest.

**Óþekkt.** Hvort sameiginleg körfuslóð má vera áfangaslóð með rakningu, og hvort rakning á pöntun frá Íslandi er prófanleg.

### Amazon UK

**Sannreynt.** Samkvæmt [spurningum og svörum](https://affiliate-program.amazon.co.uk/welcome/faq) mega þeir sem búa utan Bretlands taka þátt. [Samningurinn](https://affiliate-program.amazon.co.uk/gp/associates/agreement) krefst sérstaks merkts tengilsniðs. Frá 14. apríl 2026 þarf vara að vera send og greidd innan 180 daga til að teljast til þóknunar. Hjálparsíða segir að greitt sé um 60 dögum eftir lok mánaðar og að pantanir ættingja og vina geti fallið utan þóknunar.

**Óþekkt.** Þóknunarhlutfall fyrir ljós og dósaopnara, og sendingarverð og gjöld til Íslands fyrir hverja vöru.

## Tvær leiðir fyrir V12 og V13

Tillaga pakkans er að sýna tvær leiðir: bæta vöntuninni á venjulegan innkaupalista, eða opna vörur hjá seljanda með pakkastærð, lágmarksmagni og dagsettu verði. Í 0.15 eru sápa og blautþurrkur á innkaupalistanum sem línur *aðeins á áætlun*. Fyrri leiðin virkar því nú þegar, með seljanda sem frjálsum texta. Seinni leiðin bíður vörugagna. Reglan um lágmarksmagn (ef lágmarkið er tvö stykki og aðeins eitt vantar, spyrja áður en öðru er bætt við) verður smíðuð þegar vöruskráin ber lágmark.

Samanburður pakkans bendir til þess að innlenda leiðin sé mun ódýrari fyrir þessar tvær vörur (745 kr. án heimsendingar á móti 4.397 kr. með sendingu, ólík vörumerki). iHerb á því helst við þegar heimilið vill tiltekna vöru.

## Kostnaðardæmi

**Sölutengill.** Framlegð á mánuði = Σ (hæf vörukaup × þóknun) − rekstrarkostnaður.

| Liður | Gildi |
|---|---|
| Hæf vörukaup í iHerb-körfunni (án sendingar) | 2.987 kr. (skv. pakkanum) |
| Þóknun | 5,0% (sjálfgefið skv. skilmálum) |
| Þóknun á pöntun | 2.987 × 0,05 = 149 kr., ef sendingin telst ekki með |
| Rekstrarkostnaður á mánuði (vöruskrá, yfirferð tengla, bókhald) | óþekkt |
| Pantanir á mánuði til að standa undir sér | rekstrarkostnaður ÷ 149 kr. = óþekkt |

**Heildarpakki.** Framlegð á pakka = nettósöluverð − vörukostnaður − samsetning − greiðslugjöld − niðurgreidd sending − þjónusta − áætlaður skilakostnaður.

| Liður | Gildi |
|---|---|
| Nettósöluverð | óþekkt |
| Vörukostnaður | óþekkt |
| Samsetning | óþekkt |
| Greiðslugjöld | óþekkt |
| Niðurgreidd sending | óþekkt |
| Þjónusta | óþekkt |
| Áætlaður skilakostnaður | óþekkt |
| Framlegð á pakka | óþekkt |
| Pakkar á mánuði til að standa undir föstum kostnaði | fastur kostnaður ÷ framlegð á pakka = óþekkt |

Verðfyrirspurnin í töflunni efst fyllir í fyrstu fjóra liðina. Raunverð er aðeins notað úr staðfestri pöntun.

## Sjálfboðaliðapróf

**Markmið (tilraunaviðmið pakkans):** fjórir af fimm klára innkaupalistann á innan við þremur mínútum án aðstoðar.

**Undirbúningur.** Prufuumhverfið og prófskráin `heimili-v1.json` (tilbúið heimili, engin persónugögn). Hver þátttakandi notar eigin síma. Engin nöfn eru skráð, aðeins númer þátttakanda.

**Verkefni, lesið upp:** „Opnaðu áætlunina, veldu Heimili (A), og finndu hvað þarf að kaupa af vatni. Pantaðu vatnið. Nú koma 20 lítrar: skráðu það.“

**Skráð fyrir hvern þátttakanda**

| Mæling | Hvernig |
|---|---|
| Tími þar til réttur innkaupalisti sést | skeiðklukka frá því skráin er valin |
| Fjöldi skrefa | smellir og innslættir taldir |
| Fjöldi verslana sem listinn kallar á | talið af skjánum |
| Getur sagt hvað er til, hvað er pantað og hvað á eftir að berast | þrjár spurningar eftir móttöku, rétt eða rangt |
| Hvar hik eða villa varð | athugasemd prófanda |
| Hætti við og af hverju | athugasemd prófanda |

**Samanburður.** Sami þátttakandi setur sömu körfu saman án appsins, með prentuðum lista og vefverslun að eigin vali: tími, smellir og fjöldi afgreiðslna skráð eins.

## Næstu skref eigandans

1. Samþykkja eða hafna birtingu 0.15 í framleiðslu.
2. Senda Krónunni fyrirspurn um heimild fyrir utanaðkomandi þjónustu og hugsanlegt samstarf um vikupakka.
3. Ákveða hvort sækja á um aðild hjá iHerb og Amazon UK. Ef já: umsókn í nafni Viðbúnaður.is og spurning til iHerb um körfuslóðir og rakningu frá Íslandi.
4. Senda einum birgi verðfyrirspurn um sjö daga grunnpakka með einni afhendingu.
5. Finna fimm sjálfboðaliða fyrir prófið hér að ofan.

## Heimildir lesnar 6. desember 2026

- Krónan, forritaskil: https://kronan.is/kronan-public-api
- iHerb, samstarfsskilmálar: https://www.iherb.com/lp/affiliate-terms-and-conditions
- iHerb á Awin, skilmálar: https://ui.awin.com/merchant-profile-terms/76736
- iHerb, samstarfssíður: https://au.iherb.com/info/affiliates og https://iherb.com/affiliates
- Amazon UK, samningur: https://affiliate-program.amazon.co.uk/gp/associates/agreement
- Amazon UK, breytingar frá 14. apríl 2026: https://affiliate-program.amazon.co.uk/help/operating/compare
- Amazon UK, spurningar og svör: https://affiliate-program.amazon.co.uk/welcome/faq
- Amazon UK, greiðslur og pantanir tengdra aðila: https://affiliate-program.amazon.co.uk/gp/associates/network/help/t3/a3/
