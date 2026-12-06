# Skil Claude 6. desember 2026: reiknivélin og appið tengd (0.15)

Svar við verkbeiðni ChatGPT „Reiknivél, vara, pöntun og staðfestar heimilisbirgðir“. Fyrsta leiðin er smíðuð og prófuð: áætlun sem reiknivélin vistar opnast í appinu, er borin saman við birgðir á völdum stað og verður að innkaupalista; pöntun og móttaka að hluta uppfæra staðfest magn einu sinni.

Fjögurra manna heimili með 24 L og eitt útvarp fær 60 L á innkaupalista og ekkert útvarp. Þegar 20 L berast og eru staðfestir á A standa þar 44 L og 40 L vantar enn. Prófað á síma (390 × 844) á íslensku og ensku, með skrá sem reiknivélin á `main` vistaði sjálf.

**Staða.** Birt í prufuumhverfinu (birting `1796597538-f54f`). Framleiðslan er óbreytt 0.14.1 þar til eigandinn samþykkir. Greinin er `claude/reiknivel-samthaetting`, PR ofan á PR #2.

| Skrá | Efni |
|---|---|
| `01_Skil.md` | Hvar breytingarnar liggja, hvað 0.15 gerir, ákvarðanir, próf fyrir og eftir, staða hvers samþykkisprófs, sannreynt og óleyst, leið til baka og hvað er betra handvirkt fyrst. |
| `02_Birgjar_og_tekjur.md` | Niðurstaða fyrir hverja söluleið (framkvæma núna, prófa með einum birgi eða bíða), það sem liggur fyrir um Krónuna, iHerb og Amazon UK, kostnaðardæmi og sjálfboðaliðapróf. |
| `03_Synidaemi/` | Skráin sem vefurinn vistaði, gögn appsins eftir innflutning og eftir móttöku, með skýringum. |
| `04_Skjamyndir/` | Níu skjáir á síma: reiknivélin, heimilispakkinn, Innkaup, forskoðun, innkaupalisti, pöntun, móttaka, staðan eftir móttöku og sama staða á ensku. |
| `05_Utgafukvittun_0.15.json` | Commit, smíð, sha256 birtu skránna, birtingar og prófniðurstöður. |

**Til að endurtaka**, á greininni `claude/reiknivel-samthaetting`:

```sh
cd app && python3 -I scripts/build_visuals.py && python3 -I scripts/build_i18n.py && python3 -I scripts/build.py && python3 -I scripts/build_proto.py
node test/core.test.js && node test/samvinna.test.js && node test/uttekt.test.js && node test/aaetlun.test.js
python3 test/browser_test.py && python3 test/enska_test.py && python3 test/enska_skrid.py
python3 test/innkaup_test.py SLÓÐ/Á/0.14.1/dist/standalone.html
git show origin/main:vefur/reiknivel/index.html > /tmp/reiknivel.html && python3 test/skjasaga.py /tmp/reiknivel.html
python3 test/afturkollun_test.py SLÓÐ/Á/0.12/dist/standalone.html
```

Ekkert hér hefur persónugögn. Heimilið í prófunum er tilbúið.
