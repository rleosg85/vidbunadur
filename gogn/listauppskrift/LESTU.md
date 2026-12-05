# Til vefaðilans: listauppskriftir úr Viðbúnaðarkerfinu

Hér eru gátlistarnir sem vefurinn birtir: þriggja daga listinn, burðartaskan, bíllinn og yfirferðin. Þeir eru smíðaðir úr sama grunnlista og appið notar og bera sömu auðkenni og sömu efnisútgáfu. Vefurinn þarf hvorki reikning né Claude til að birta þá eða prenta.

Efnisútgáfa `2026-12-05.1`. App 0.12, birting `1796511636-f266`.

## Skrárnar í `listauppskrift/`

| Skrá | Hvað |
|---|---|
| `uppskrift_3-dagar.json` | Fyrstu þrír dagarnir: 27 línur í þremur köflum, tíu atriði fyrst, birgðir og búnaður. |
| `uppskrift_taskan.json` | Burðartaskan, 12 línur. |
| `uppskrift_billinn.json` | Bíllinn, 11 línur. |
| `uppskrift_yfirferd.json` | Yfirferð tvisvar á ári, 10 línur. |
| `listar.csv` | Allar línurnar í einni töflu (UTF-8 með BOM, opnast í Excel). |
| `takn/*.svg` | Línutákn: 42 skrár, lína í `currentColor`. 19 eru teikningar verkefnisins og 23 úr Lucide 1.8.0. Leyfi Lucide fylgir í `takn/LUCIDE_LICENSE.txt`. |
| `myndir/*.webp` | Myndir: 20 skrár. |
| `takn_og_myndir.csv` | Uppruni hvers tákns og hverrar myndar. |
| `samsvorun/profa_samsvorun.py` | Samsvörunarpróf: ber HTML-síðu saman við uppskrift. Aðeins staðalsafn Python, les ekkert af neti. |
| `samsvorun/synishorn_3dagar.html` | Hrátt sýnishorn sem stenst prófið. Það sýnir hvaða eigindi prófið les, ekki útlit. |
| `samsvorun/vaent_magn.json` | Vænt magn á hverri línu fyrir fjögur tilbúin heimili. |
| `samsvorun/prof_V04-1-01.json` | Prófdæmið OP-02: sama atriði í þremur birtingum. |
| `skrar.json` | sha256 allra skráa hér. |

## Reitir í uppskrift

Efst í skránni:

| Reitur | Merking |
|---|---|
| `snid` | `vidbunadur-listauppskrift/1`. Breytist ef reitir breytast. |
| `efnisutgafa`, `efnisutgafa_dags` | Efnisútgáfan og dagsetning hennar. Sama númer stendur í appinu og bókinni. |
| `grunnlisti` | Útgáfa grunnlistans, dagsetning og fjöldi atriða. |
| `app` | Útgáfa appsins, birting og slóð. |
| `listi` | `id`, `heiti`, `slod_tillaga` (t.d. `/gatlistar/3-dagar`), `threp`, `dagar` og `lysing`. |
| `kaflar` | Kaflar listans í röð. Hver hefur `id`, `heiti`, `inngangur` og `atridi`. |
| `heimildir` | Allar heimildir sem línurnar nefna, eftir kóða: `flokkur`, `lysing` og `tenglar`. |

Í hverri línu (`atridi`):

| Reitur | Merking |
|---|---|
| `rod` | Röð línunnar í listanum, frá 1. |
| `kafli` | Auðkenni kaflans. |
| `id` | Auðkenni atriðisins, t.d. `V04-1-01`. Helst óbreytt þótt texti breytist. Þetta er lykillinn sem tengir vef, prentskrá og app. |
| `texti` | Heiti línunnar eins og það birtist. |
| `tegund`, `flokkur`, `threp` | Tegund (búnaður, birgðir, verklag og þess háttar), flokkur grunnlistans (1 til 15) og þrep (1 til 4). |
| `skyring` | Viðmið atriðisins í orðum (texti grunnlistans). |
| `profun` | Hvernig er prófað að atriðið virki (texti grunnlistans). |
| `abending` | Stutt setning sem fylgir línunni á blaðinu „Tíu atriði fyrst“. Tómt annars. |
| `fyrirvarar` | Setningar sem varða öryggi, skilyrði eða einkagögn, orðréttar úr `skyring` eða `profun`. Þær mega ekki falla út þegar texti er styttur. |
| `vidmid` | Talan á bak við magnið, eða `null`. `texti` er viðmiðið í orðum. `magn`, `eining` og `a` (á mann, á fullorðinn, á barn, á heimili, á dag) eru talan sjálf. `hamark_daga` er hámark daga sem talið er. `heimild` og `uppruni` segja hvaðan talan kemur, og `Mat` merkir mat verkefnisins. |
| `heimildir`, `uppruni` | Heimildakóðar línunnar og flokkur uppruna þeirra. |
| `skilyrdi` | `Aðeins ef börn eru í hópnum`, eða `null`. |
| `takn` | `lina` og `lina_skra`: táknið. `mynd` og `mynd_skra`: myndin, þar sem hún er til. Uppruni beggja fylgir. |
| `magn_daemi` | Magn fyrir 1+0, 2+0, 2+2 og 4+3 (fullorðnir + börn) á þessu tímabili. `null`: línan á ekki við. Tómt: ekkert tölulegt viðmið. |

Flokkun heimilda eftir uppruna (Almannavarnir, opinber stofnun á Íslandi, lög og reglur, erlend stofnun og svo framvegis) er mat Claude og bíður yfirferðar. Hún segir hvaðan heimildin kemur, ekki hve áreiðanleg hún er.

## Svo samsvörunarprófið standist

Í HTML-síðu listans:

1. Hver lína ber eigindið `data-id` með auðkenni atriðisins.
2. Efnisútgáfan stendur á síðunni, annaðhvort í eigindinu `data-efni` (á hvaða staki sem er) eða sem textinn „Efnisútgáfa 2026-12-05.1“.
3. Texti línunnar stendur orðréttur innan línunnar.
4. Hver fyrirvari stendur orðréttur, annaðhvort innan línunnar eða í staki á sömu síðu sem ber `data-fv` með auðkenni línunnar, til dæmis neðanmáls.
5. Engin lína er á síðunni sem er ekki í uppskriftinni. Línur með `skilyrdi` mega falla út.
6. Með `--rod` þarf röðin að vera sú sama og í uppskriftinni.

Prófið er keyrt svona:

```
python3 -I profa_samsvorun.py uppskrift_3-dagar.json listi.html --rod
```

Bætið `--born` við ef síðan sýnir líka línur fyrir börn. Prófið skilar 0 ef allt stenst, annars 1 og lista yfir frávik.

## Prentun (OP-01)

A4-skráin á að opnast án reiknings og án spurninga. Á hverri síðu þarf að standa efnisútgáfan, dagsetning og stutt slóð. Í prentbók appsins standa fyrirvararnir neðanmáls á þriggja daga blaðinu, sem varð við það tvær síður: listinn að framan og fyrirvararnir á bakhliðinni. Vefurinn má leysa þetta á annan veg, svo lengi sem fyrirvararnir fylgja.

## Bók appsins til samanburðar

Prentbók appsins ber sömu auðkenni (`data-id`) og sömu efnisútgáfu (`data-efni` og fótur hverrar síðu). Þriggja daga blað hennar stenst samsvörunarprófið við `uppskrift_3-dagar.json`, líka með `--born`. Röðin er önnur, því birgðataflan kemur á undan búnaðinum. Þetta er prófað í `test/browser_test.py`.

## Ekki hér

Engin persónugögn og engin svör heimila. Ekkert sem vefurinn sækir af neti. Myndirnar eru OpenAI-myndgerð fyrir verkefnið. Táknin eru að hluta teikningar verkefnisins og að hluta úr Lucide. Uppruni hverrar skrár stendur í `takn_og_myndir.csv`.
