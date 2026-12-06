# Skil Claude 6. desember 2026: ensk útgáfa (0.14)

Svar við enska pakkanum frá ChatGPT og beiðni eigandans: „Uppfærðu núna allt, og bjóðum upp á útgáfu á ensku.“ Appið er birt á íslensku og ensku í framleiðslu, birting `1796574150-ef48`, smíðuð úr commit `f467f43`.

| Skrá | Efni |
|---|---|
| `01_Skil.md` | Hvað var gert, hvernig tungumálið er valið, yfirferð enska textans, haldið og óþýtt, próf, villur sem fundust, og það sem bíður. |
| `02_Vefurinn_a_ensku.md` | Enska listauppskriftin sem par við þá íslensku, og þeir 17 textar sem eru aðrir en í pakkanum: nýr íslenskur texti um vatnshreinsun, orðalag, og styttingar svo enska prentunin taki jafn margar A4-síður og sú íslenska. |
| `03_Islenska_breytt_eftir_pakka.json` | Íslenskir reitir sem breyttust eftir að pakkinn var tekinn saman. |
| `04_Utgafukvittun_0.14.json` | Commit, smíð, sha256 birtu skránna, birtingar, prófniðurstöður og leið til baka. |

Í ZIP-pakkanum bætast við:

- `05_Appbok_en/`: opnu blöðin fjögur, ísskápsblaðið og bókin á ensku, sem HTML og PDF (A4), sótt með hnöppum appsins úr nýju kerfi án gagna.
- `06_Listauppskrift_en/`: `listar.en.csv` og `samanburdur.json`.
- `07_Skjamyndir/`: lokasmíðin á ensku og íslensku í skoðara eins og þeim sem birtir appið (gluggi 1200 × 800). Þar er niðurhal ekki í boði, eins og hjá gestum.

**Til að endurtaka.** Á greininni `claude/lota-a-rett-astand`:

```sh
cd app && python3 -I scripts/build_visuals.py && python3 -I scripts/build_i18n.py && python3 -I scripts/build.py && python3 -I scripts/build_proto.py
node test/core.test.js && node test/samvinna.test.js && node test/uttekt.test.js
python3 test/browser_test.py && python3 test/enska_test.py && python3 test/enska_skrid.py
python3 -I test/samstaeda_bok.py ../gogn/listauppskrift test/out/appbok
python3 test/afturkollun_test.py SLÓÐ/Á/0.12/dist/standalone.html
node scripts/export_web_en.js ../gogn/listauppskrift/listar.csv ../gogn/listauppskrift_en [lists.en.json]
```

Ekkert hér hefur persónugögn. Enski textinn er yfirfarinn af Claude á móti íslenskunni; enginn sérfræðingur hefur lesið hann enn (sjá `01_Skil.md`).
