# Vörpun milli listauppskriftar appsins og efni.json

Appið skilar listunum sem listauppskrift (`uppskrift_<listi>.json`, snið `vidbunadur-listauppskrift/1`). Vefurinn birtir `efni.json`. Hér er hvaða reitur kemur hvaðan. Sama vörpun er í `uppskrift_i_vef.py`, sem býr til `site/lists.json` vefsins úr uppskriftinni og ritstjórn vefsins.

## Hver á hvaða reit

| efni.json | Kemur úr | Á reitinn |
| --- | --- | --- |
| `release` | stillingum vefsins | Lag 1 |
| `build` | `app.birting` í uppskriftinni, nú `1796511636-f266` | Lag 2 |
| `date` | dagsetningu vefútgáfu | Lag 1 |
| `efnisutgafa` (nýr reitur) | `efnisutgafa` í uppskriftinni, nú `2026-12-05.1` | Lag 2 |
| `lists[].slug` | `listi.id` | Lag 2 |
| `lists[].title` | `listi.heiti` (vefurinn má orða sjálfur) | Lag 1 |
| `lists[].description` | ritstjórn vefsins. `listi.lysing` er texti appsins | Lag 1 |
| `lists[].groups[].title` | ritstjórn vefsins eftir röð kafla. `kaflar[].heiti` er heiti appsins | Lag 1 |
| `items[].id` | `kaflar[].atridi[].id` | Lag 2 |
| `items[].label` | `kaflar[].atridi[].texti`, orðrétt | Lag 2 |
| röð línanna | röð `atridi` í uppskriftinni | Lag 2 |
| `items[].note` | ritstjórn vefsins, sem verður að ná yfir hvern lið í `fyrirvarar` | bæði: Lag 2 á merkinguna, Lag 1 orðalagið |
| `items[].source` | ritstjórn vefsins. Uppskriftin hefur heimildakóða í `heimildir` og tengla í `heimildir` efst í skránni | bæði |

Reitir sem vefurinn birtir ekki en þarf að vita af: `skilyrdi` (lína á aðeins við ef börn eru í hópnum), `vidmid` (magnregla, heimild og hámark daga), `magn_daemi`, `takn` og `uppruni`.

## Það sem breytist ekki í þessari lotu

- Engin lína var endurnefnd, sameinuð eða felld út. Öll 59 auðkennin (60 línur) eru eins í 0.11 og 0.12. Heiti, heimildakóðar og magnreglur þeirra eru óbreytt (`source-recipe-samanburdur.json`).
- Eldri hök á vefnum (`vidbunadur:veflisti:<listi>`) og í appinu (eftir auðkenni) haldast því óbreytt.
- Prófaða röðin er röðin á 72 klst. listanum („Fyrstu þrír dagarnir“). Lengri þrep appsins (2 vikur, 3 mánuðir, 1 ár+) hafa aðra röð og fleiri línur, og vefurinn birtir þau ekki.

## Vefritstjórn og efnismerking

`breytingar.csv` skráir hverja línu sem er ólík milli laga, með flokkun:

- **vefritstjórn** (14 línur): orðalag vefsins er annað en appsins en merkingin sú sama. Lýsingar listanna, kaflaheiti á listum með einum kafla, og athugasemdir sem ná yfir fyrirvara appsins (X02-1-01, X08-brusar, X09-einnotableyjur, y-hiti og þrjú magnviðmið). Helst óbreytt.
- **efnismerking** (18 breytingar): öryggis- eða persónuverndarfyrirvari appsins sem vefinn vantar. `efni-naesta.json` leggur til fullan texta: 15 athugasemdir á 14 auðkennum (V08-1-03 á báðum listum) og 3 heimildir.

## Endurkeyrsla

Úr rót pakkans ykkar, eftir að `efni-naesta.json` hefur verið afritað þangað:

```sh
node 06_sannprofun/bera-saman.mjs 02_tengingar/efni.json efni-naesta.json
```

Skipunin skilar útgangskóða 1 og 18 breytingum: 15 á `note` og 3 á `source`. Engin breyting er á auðkennum, heitum, röð, köflum eða lýsingum. Úttakið fylgir í `bera-saman-uttak.json`.

Til að smíða vefinn úr uppskriftinni (tillaga að sameiginlegum útflutningi):

```sh
python3 -I uppskrift_i_vef.py <mappa með uppskrift_*.json> efni-naesta.json site/lists.json --grunnur site/lists.json
python3 -I scripts/generate_pdfs.py site/lists.json site/print --date 2026-12-06
python3 -I scripts/check_pdfs.py site/lists.json site/print
node scripts/build.mjs && node scripts/verify.mjs
```

Skriftan fellur ekki á nýrri línu í appinu, en hún skráir hana sem frávik („vantar ritstjórn vefsins“). Lína sem hverfur úr appinu er skráð á sama hátt, því hak á vefnum missir þá línuna sína.
