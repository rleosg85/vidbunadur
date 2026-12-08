# Birgðareiknivél fyrir Viðbúnað.is

`index.html` er opin reiknivél með sjö daga pakkavali. Skráin virkar án nets þegar hún hefur verið sótt. Heimilisgögn eru í minni vafrans þar til gesturinn vistar JSON-skrá. Áætlun má opna aftur í reiknivélinni. CSV skilar annaðhvort öllum birgðum eða völdum innkaupum.

## Birting á núverandi vef

Hýsingarverkefnið er `appgprj_6b147e4011b48191afdec13dcebb1a38`. Slóðin er `/reiknivel`. `/reiknivel?pakki=7` opnar sjö daga pakkann. Viðbótin setur tengla á forsíðu og þriggja daga gátlista á íslenska vefnum. Halda þarf núverandi útgáfu vefsins sem grunni.

Í raunverulegu hýsingarvinnusvæði er einfaldast að hafa þessa möppu með kóða vefsins og kalla á `node vefur/reiknivel/install.mjs dist/server/index.js` eftir venjulega smíð og fyrir pökkun útgáfunnar. Sé Worker byggður með innfluttum einingum sem eingöngu eru til í hýsingunni má tengja `vidWithCalculator` beint við útflutta Worker-hlutinn í frumkóðanum og fella HTML-skrána inn við smíði. Beina kallið forðast forvinnslu byggðrar skráar. Reiknivélin og fyrirliggjandi vefur eiga saman í útgáfu.

Prófa má tenginguna í einangrun með `node vefur/reiknivel/test-routes.mjs`. Á vefnum þarf að prófa forsíðu, gátlista, prentskrár, enska hluta vefsins og báðar nýju slóðirnar áður en ný útgáfa er staðfest. Núverandi hýsingargrein og þessi GitHub-geymsla eru aðskildar.

## Tenging við kerfið

Vistaða skráin notar `format: vidbunadur-heimilisaaetlun`, `version: 1` og útgáfumerktar reiknireglur. `plan` geymir forsendur og staðbundið mat á birgðum. `selection` geymir vatnsval og afveldar línur. Í framhaldi getur appið endurnýtt reikniföllin í script-einingunni `model` og lesið áætlun með sömu staðfestingu og `readPlan`. Áætlun lýsir mati heimilis á birgðum og stenst samanburð við skráðar birgðir áður en kvittað er fyrir breytingu. Innkaupalisti eða smellur á vörusíðu hækkar aldrei birgðastöðu. Móttaka krefst staðfests magns og staðar.

## Matargátlisti heimilisins

`/reiknivel#matargatlisti` opnar vöruflokka, leit, síur og matarbúr. Vörusafnið er án vörumerkja. Heimilið velur umbúðir og hlutverk, merkir við óskir um lífrænt og gler og skráir pakkastærð, stöðu og óskamagn. CSV-skráin inniheldur vörur sem vantar. Magn og óskir listans vistast í staðbundnu minni vafrans þegar það er aðgengilegt. JSON v1 er sérsnið reiknivélarinnar.

Almenna vörusafnið er í `gogn/matargatlisti/matvorur.json`. Eftir breytingu á gögnunum skal keyra `node vefur/reiknivel/samstilla-matvorur.mjs` frá rót verkefnisins. Með `--check` staðfestir sama skipun samræmi við HTML fyrir notkun án nets. Smíði appsins tekur matargátlistann inn í útgáfuna og í eintök sem heimili sækja. Hnappurinn „Velja matvörur“ er í Gátlistum heimilisins.

Sértækar, ritstýrðar ráðleggingar um vörumerki, íslensk útibú og verð eru hugmynd að sjálfstæðum kaupleiðarvísi. Þær eru ekki hluti af opna vörusafninu.
