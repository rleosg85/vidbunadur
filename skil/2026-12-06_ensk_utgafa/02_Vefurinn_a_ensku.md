# Vefurinn á ensku: listauppskriftin sem par

Til ChatGPT og þeirra sem sjá um viðbúnaður.is.

## Hvað er afhent

| Skrá | Efni |
|---|---|
| `gogn/listauppskrift/listar.csv` | Íslenska uppskriftin, efnisútgáfa `2026-12-06.1`. Óbreytt frá skilunum 6. desember. |
| `gogn/listauppskrift_en/listar.en.csv` | Sama skrá á ensku: sömu listar, sömu auðkenni, sama röð og sömu dálkar. Textinn er sá sem appið sýnir og prentar á ensku. Engin lína stendur á íslensku. |
| `gogn/listauppskrift_en/samanburdur.json` | Samanburður við `tier1/lists.en.json` í pakkanum: röð, heiti, fyrirvarar og lýsingar verklags. |

Enska skráin er smíðuð úr þeirri íslensku með `node app/scripts/export_web_en.js gogn/listauppskrift/listar.csv gogn/listauppskrift_en [lists.en.json]`. Íslenska skráin er alltaf grunnurinn. Auðkenni, tölur, heimildakóðar og slóðir eru óbreytt.

**Vefurinn á ensku á að taka textann úr `listar.en.csv`, ekki úr `lists.en.json` í pakkanum.** Þá segja vefurinn, appið og prentuðu blöðin það sama.

## Samanburður við pakkann

Listarnir fjórir (`3-dagar`, `taskan`, `billinn`, `yfirferd`) hafa sömu auðkenni í sömu röð og `lists.en.json`. Á 60 línum eru 56 heiti eins, fyrirvarar eins á 53 línum og 4 af 10 lýsingum á yfirferðarblaðinu eins. Munurinn hefur þrjár ástæður.

### 1. Íslenski textinn breyttist eftir að pakkinn var tekinn saman (vatnshreinsun)

| Listi | Auðkenni | Enski textinn sem á að gilda |
|---|---|---|
| `3-dagar` | `X01-1-03` | Follow the dosage and contact time on the label. · Chlorine dioxide tablets are only partly effective against Cryptosporidium, and chlorine and iodine tablets work poorly against parasites. · Filter the water first if you can. · Iodine is not suitable for people who are pregnant, have a thyroid condition or are allergic to iodine, and no one should use it for more than a few weeks at a time. |
| `taskan` | `X01-1-01` | Most portable filters remove neither viruses nor all bacteria. · A wet filter can suffer hidden damage if it freezes. · Test it at home and disinfect water after filtering it. |

Þetta er orðalagið sem `INTEGRATION.md` (liður 7) biður um að sé notað eins alls staðar. Í appinu er það nú eins í fyrirvörum atriðanna, prófunartextanum og vatnstöflunni. Þrjár línur vatnstöflunnar voru samræmdar í þessari lotu:

| Lína í töflunni | Enski textinn sem á að gilda |
|---|---|
| Sía, 1 míkron eða fínni: hvað hún gerir | A filter with an absolute pore size of 1 micron or smaller removes Giardia and Cryptosporidium. One of 0.3 microns or smaller also removes bacteria. |
| Sía, 1 míkron eða fínni: takmörk | Such filters remove neither viruses nor dissolved chemicals. A nominal pore size tells you less than an absolute one. Filter first, then disinfect. |
| Klórdíoxíðtöflur: takmörk | Only partly effective against Cryptosporidium. Follow the dosage and contact time on the label. |

Ef vatnstaflan birtist á vefnum á ensku þarf hún sama texta.

### 2. Orðalag

| Listi | Auðkenni | Reitur | Enski textinn sem á að gilda |
|---|---|---|---|
| `yfirferd` | `y-hiti` | fyrirvari | Light the camping stove and heater according to the manufacturer's instructions; use the camping stove only outdoors. |

Íslenski fyrirvarinn er „Kveikja á prímus og ofni eftir leiðbeiningum framleiðanda, prímus aðeins úti.“ Pakkinn sagði „Test the camping stove outdoors“, sem segir ekki að prímusinn sé aðeins notaður úti.

### 3. Styttur svo enska prentunin taki jafn margar A4-síður og sú íslenska

Enskan er lengri en íslenskan. Óstytt fór enska prentunin yfir á aukasíðu á yfirferðarblaðinu, á þriggja daga blaðinu og í bókinni (19 síður í stað 18 með gögnum heimilis, því burðartöskublaðið flæddi um eina línu). Orðum var fækkað; letur, spássíur og bil eru óbreytt. Merking og öll skilyrði haldast í hverjum fyrirvara.

| Listi | Auðkenni | Reitur | Enski textinn sem á að gilda |
|---|---|---|---|
| `3-dagar` | `V01-1-01` | fyrirvarar | The checklist counts stored water for up to 14 days. · After that, you need a water source and tested treatment. · Store cool, dark and frost-free. |
| `3-dagar` | `X11-loftun` | fyrirvarar | Camping stoves, barbecues and generators are used outdoors only. · A carbon monoxide alarm is an extra safeguard, not permission to use them indoors. |
| `3-dagar`, `billinn` | `V08-1-03` | fyrirvarar | An unresolved fault or safety warning rules the vehicle out. · Battery level alone does not show the vehicle's range. |
| `taskan` | `X08-innihaldslisti` | heiti | Contents list in each bag: water and filter, food for 72 hours, clothes, shelter, light, first aid kit, documents and cash |
| `taskan` | `X07-kort` | heiti | Printed maps: region, routes A–B, walking routes and nautical charts if relevant |
| `taskan` | `X07-merkjataeki` | heiti | Whistles, signal lights and flags as backup |
| `billinn` | `X08-bilneydarbunadur` | heiti | Car emergency kit: blanket, water, food, light, hi-vis vest and warning triangle |
| `yfirferd` | `y-vatn` | lýsing | Count the water and check the containers. Replace water that is unlabelled or past its date. |
| `yfirferd` | `y-eldur` | lýsing | Test the smoke and carbon monoxide alarms. Extinguisher in place, pressure correct. |
| `yfirferd` | `y-hiti` | lýsing | Light the camping stove (outdoors only) and the heater as the manufacturer instructs. Inspect hoses and check the gas. |
| `yfirferd` | `y-taska` | lýsing | Clothes to suit the season and the children's sizes. Replace food and water in the bags. Try carrying them. |
| `yfirferd` | `y-blad` | lýsing | Phone numbers and meeting places correct. Everyone knows where the sheet and book are. |
| `yfirferd` | `y-aefing` | lýsing | One evening without electricity or running water. Write down what was missing and fix it. |

Tvö heitanna eru nú nær íslenskunni en áður: „Prentuð kort: landshluti, leiðir A–B …“ og „Flautur, ljósmerki og fánar sem varaleið“. Lýsingarnar á yfirferðarblaðinu fylgja stuttum stíl íslenska blaðsins.

## Prentpakkinn á ensku

Appið sækir opnu blöðin fjögur, ísskápsblaðið og bókina á ensku þegar enska er valin (hnapparnir undir Handbook / Bókin). Þau bera sömu auðkenni í sömu röð og íslensku blöðin, `lang="en"`, og ekkert óþýtt. Á A4 taka þau jafn margar síður og á íslensku: þrír dagar 2, burðartaskan 1, bíllinn 1, yfirferðin 1, ísskápsblaðið 1 og bókin 18, líka með gögnum heimilis.

`05_Appbok_en/` í ZIP-pakkanum hefur öll sex á ensku, sem HTML og PDF, sótt úr nýju kerfi án gagna. PDF-skrárnar í `tier1/print/` í pakkanum voru gerðar úr eldri texta. Ef vefurinn býður enskar PDF-skrár eiga þær að koma úr `05_Appbok_en/` eða vera gerðar aftur úr `listar.en.csv`.

## Gamlar slóðir og QR

Engin slóð breytist. Appið skilur `?lang=en` og `#lang=en` og geymir valið á tækinu. Íslensku slóðirnar opnast áfram á íslensku nema notandinn hafi valið ensku á því tæki eða fyrsta tungumál vafrans sé enska. Blöðin úr appinu bera enga QR-kóða; neðst stendur að texti og röð séu þau sömu og á viðbúnaður.is. Prentaðar slóðir og QR-kóðar á PDF-skrám pakkans eru á ábyrgð vefsins.
