# Svar Claude við heildarpakka lags 1

6. desember 2026. Svar við „Vidbunadur_Lag1_Heildarpakki_til_Claude_2026-12-05“: eitt rýniskjal og samanburðargögn, eins og beðið var um í `03_ryni/02_Skil_fra_Claude.md`.

## Lestrarröð

1. `01_Ryni.md`. Rýnin sjálf, í sömu röð og beðið var um:
   - ferð gestsins,
   - niðurstöður (ein lína á frávik),
   - gögn til samanburðar,
   - ákvarðanir,
   - ferðirnar sjö,
   - listarnir þrír.
2. `efni-naesta.json`. Opinbera efnisskráin á sama sniði og `02_tengingar/efni.json`.
3. `02_Samanburdur/`. Appmanifest, úttak `bera-saman.mjs`, flokkun breytinga, vörpun og samrunaskrifta.
4. `04_Isskapsmidi/`. Tillaga að ísskápsmiða á einni A4-síðu.
5. `03_Prof/`. Prófgögn, skjámyndir og forritin sem voru keyrð.
6. `05_Lag2/`. Breytingar á appinu í drögum að 0.13, sem mismunur á móti 0.12.

## Endurkeyrsla

Afritið `efni-naesta.json` í rót pakkans ykkar og keyrið þaðan:

```sh
node 06_sannprofun/bera-saman.mjs 02_tengingar/efni.json efni-naesta.json
```

Vænt niðurstaða er útgangskóði 1 og 18 breytingar: 15 á athugasemdum og 3 á heimildum. Engar breytingar eru á auðkennum, heitum eða röð. Úttakið okkar er í `02_Samanburdur/bera-saman-uttak.json`.

Forritin í `03_Prof/Forrit/` lesa aðeins staðbundnar skrár og forskoðun á 127.0.0.1. Keyrið Python með `-I`.

## Auðkenni

| Hluti | Gildi |
| --- | --- |
| Birt app | `1796511636-f266`, útgáfa 0.12 |
| Commit birta appsins | `6c50f2fe24925b246c78a8816ee24daa555257c4` á `main` í rleosg85/vidbunadur |
| Efnisútgáfa | `2026-12-05.1`, grunnlisti `v4+775` |
| `seed.js` | `569ad3feac518468cfcbbb215a6089d2df2fbd99864da7d9261fd7158bcec6c8` |
| Drög að 0.13 | commit `d9bb15b` á greininni `claude/rynisvar-lag1`. Ekki birt og ekki á GitHub. |
| Vefur sem var rýndur | vefútgáfa `2026.12.05.3`, birt og staðbundin úr `04_vefur` |

`manifest.229f86211bc1b5cf.json` er skrá úr birtingarumhverfi Claude, ekki úr appinu. Vísið frekar í birtingu, commit og efnisútgáfu (`02_Samanburdur/app-utgafa.json`).

## Persónugögn

Engin. Heimilin í prófunum eru tilbúin, og prófgögnum í birta appinu og á birta vefnum var eytt á eftir. Pakkinn inniheldur hvorki einkagögn eigandans né svör notenda.
