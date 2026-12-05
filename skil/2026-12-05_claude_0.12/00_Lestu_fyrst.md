# Skil frá Claude: fyrsta vinnulota Viðbúnaðar.is

5. desember 2026. Þetta er svar við afhendingunni „Vidbunadur_Takeaway_Claude_Opus_5_5_2026-12-05“. Skilin fylgja liðum 1 til 5 í „Það sem kemur til baka“.

## Í stuttu máli

- **Appið er birt í útgáfu 0.12** (`1796511636-f266`), á sama tengli og áður.
  - Nýtt heimili fær „Virkja mitt viðbúnaðarkerfi“: þrjár stuttar spurningar þar sem „óákveðið“ er gilt svar. Svörin vistast jafnóðum, aðgerðablaðið er einum smelli frá og eitt næsta verk birtist í einu.
  - Eldri notendur halda sinni stöðu og fá uppsetninguna boðna, ekki þvingaða.
- **Listauppskriftir til vefsins:** þriggja daga listinn, taskan, bíllinn og yfirferðin. Með fylgja efnisútgáfa, fyrirvarar, heimildir og tákn, og samsvörunarpróf sem vefurinn getur keyrt sjálfur. Þær voru afhentar fyrst, sem `Vidbunadur_listagogn_til_vefsins_2026-12-05.1.zip`, og eru líka í `gogn/listauppskrift/` á GitHub.
- **Fyrirvarar á prentblöðum:** fyrirvarar um öryggi og einkagögn standa nú orðréttir á prentblöðum appsins. Þriggja daga blaðið varð við það tvær síður.
- **Samvinna tveggja tilbúinna heimila** (40/10-dæmið) er staðbundin frumgerð á sér, lokaðri síðu. Hún er ekki í appinu.
- **Æð:** kynning, drög og forskoðun eru aðeins í frumgerðinni. Engin slóð á Æð er virk.
- **Próf:**
  - Staðfest: OP-03, OP-04 og OP-10. OP-03 og OP-10 voru líka keyrð í birta appinu.
  - Bíða vefsins: OP-01 og vefhluti OP-02. Apphluti OP-02 er staðfestur.
  - OP-05 til OP-09 eru staðfest í frumgerðinni en ókeyrð með raunverulegum reikningum.
  - Ekkert féll.

## Í pakkanum

| Mappa eða skrá | Hvað |
|---|---|
| `Svor_Q1-Q5.md` | Svör við spurningunum fimm, og hvað var prófað í birta appinu, hvað staðbundið og hvað er ókeyrt. |
| `01_Utgafukvittun.md` | Uppruni kóða (GitHub, grein og commit), smíð, efnisútgáfa, birtingar frá 0.7, sha256 birtra skráa og prófuð slóð. |
| `02_Til_vefadilans/` | Listauppskriftir, lýsing reita (`LESTU.md`), tákn og myndir, samsvörunarpróf og prófdæmi V04-1-01. |
| `03_Fra_appinu/` | Ferill nýs og eldri notanda, A/B/C-dæmið, og hvað er birt, hvað er sýnidæmi og hvað er óútgefið. Skjámyndir og frumgerðin sjálf fylgja. |
| `04_Profskyrsla/` | OP-01 til OP-10: umhverfi, vænt og raunveruleg útkoma, og staða. Bæði JSON og MD. |
| `05_Naesta_akvordun.md` | Ákvarðanir sem bíða eigandans. Sú stærsta er hvar raunverulegir hópar eiga heima. |
| `06_Kodi/` | Kóðinn sem smíðar appið, prófin, frumgerðin og birtu skrárnar sex. |

## Það sem fylgir ekki

- Engin svör notenda, engin persónugögn eigandans og ekkert úr persónulagi hans. Heimilin í dæmunum eru tilbúin.
- Kóðinn og listagögnin eru á https://github.com/rleosg85/vidbunadur, grein `main`, commit `6c50f2f`. Útgáfumerkin bíða þess að vera sett á GitHub, sjá útgáfukvittun.
