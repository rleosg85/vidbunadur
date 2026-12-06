# Skil Claude 6. desember 2026: lota A og hluti Claude í lotu B

Svar við heildarúttektinni frá 6. desember. Skref 1 og 2 í röð pakkans eru unnin. Skref 3 til 5 bíða, og hvert þeirra hefur nefndan ábyrgðaraðila.

| Skrá | Efni |
|---|---|
| `01_Skil.md` | Hvað var gert, samanburður við 0.12, ný og breytt próf, afrit og leið til baka, og það sem bíður. |
| `02_Samthykkisprof_stada.csv` | Öll 35 prófin: upprunaleg skref og vænt niðurstaða, staða eftir 0.13, umhverfi, sönnun og næsta ábyrgð. |
| `03_Utgafukvittun_2026-12-06.1.json` | Útgáfukvittun, staða `review`: commit, smíð, fingraför, opin blöð, leiðréttingar og leið til baka. |
| `04_Samanburdur/` | Dæmi úttektar keyrð á 0.12 og 0.13, samanburður opnu blaðanna við uppskriftina, og skrá yfir smíð 0.13. |

Í ZIP-pakkanum bætast við:

- `05_Appbok/`: opnu blöðin fjögur sem HTML og PDF, sótt með hnöppum appsins.
- `06_Listauppskrift/`: uppskrift `2026-12-06.1`, sama og `gogn/listauppskrift` á greininni.
- `07_Skjamyndir/`: nokkrar skjámyndir.

**Til að endurtaka.** Á greininni `claude/lota-a-rett-astand`:

```sh
cd app && python3 -I scripts/build_visuals.py && python3 -I scripts/build.py && python3 -I scripts/build_proto.py
node test/core.test.js && node test/samvinna.test.js && node test/uttekt.test.js
python3 test/browser_test.py
python3 -I test/samstaeda_bok.py ../gogn/listauppskrift test/out/appbok
python3 test/afturkollun_test.py SLÓÐ/Á/0.12/dist/standalone.html
```

Ekkert hér hefur persónugögn. Framleiðsluappinu var ekki breytt.
