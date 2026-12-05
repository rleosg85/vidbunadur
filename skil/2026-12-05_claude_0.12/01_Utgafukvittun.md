# Útgáfukvittun

5. desember 2026, kl. 23:00 (UTC). Útgáfa 0.12 af Viðbúnaðarkerfinu, birt sem appið á Viðbúnaður.is.

## Uppruni

| Atriði | Staða |
|---|---|
| Uppruni kóða | https://github.com/rleosg85/vidbunadur (opin geymsla). Kóðinn er í `app/`, listagögnin í `gogn/`. Sami kóði fylgir í `06_Kodi/`. |
| Grein og commit | `main`, commit `6c50f2fe24925b246c78a8816ee24daa555257c4`. Smíð úr honum gefur sömu sha256 og birtingin (sjá neðar). |
| Merki | `app-v0.12` og `efni-2026-12-05.1` eru til á þessum commit í vinnueintakinu en komust ekki á GitHub: lotan fékk ekki að ýta merkjum (HTTP 403). Þau má setja á commit `6c50f2f` á GitHub. |
| Smíð | Úr `app/`: `python3 -I scripts/build_visuals.py && python3 -I scripts/build.py && python3 -I scripts/build_proto.py` |
| Efnisútgáfa | `2026-12-05.1`. Grunnlisti `v4+775` frá 4. desember 2026, 910 atriði í 15 flokkum. |
| Útgáfa appsins | `0.12` |
| Birting | `1796511636-f266` |
| Slóð | https://claude.ai/artifact/B9RgRFMELLQrCActoP3HSY. Lénið viðbúnaður.is vísar þangað (302, staðfest 5. desember). |
| Aðgangur | Opið öllum með tengli. Hver og einn skráir aðeins í sitt einkasvæði eða í sinn vafra. |

## Birtingar frá 0.7

| Útgáfa | Birting | Dags. | Í stuttu máli |
|---|---|---|---|
| 0.7 | `1796407492-41b1` | 4. des. | Afgreiðsla á útgáfu ChatGPT 0.6.1 |
| 0.8 | `1796410882-cb42` | 4. des. | Myndir, tákn og merki |
| 0.9 | `1796417718-ec1a` | 4. des. | Rýni ChatGPT á 0.8, sautján samþykkispróf |
| 0.10 | `1796424593-7d40` | 4. des. | Gátlistar, einfalt viðmót og bókin |
| 0.11 | `1796481131-0c85` | 5. des. | Tilbúið til deilingar, gestir án villu |
| 0.12 | `1796511636-f266` | 5. des. | Fyrsta uppsetning heimilis, listauppskrift, fyrirvarar á prentblöðum |

Núllstaða áður en nokkru var breytt: birt 0.11 var sama smíð og sú staðbundna (sha256 allra sex skráa). Grunnlistinn í 0.12 er sá sami og í 0.9. Nýtt er aðeins merking á því sem var til fyrir: efnisútgáfa, fyrirvarar og uppruni viðmiða.

## Birtu skrárnar

sha256 skránna sem eru birtar, borið saman við staðbundnu smíðina eftir birtingu. Allar sex eru eins.

| Skrá | Bæti | sha256 |
|---|---|---|
| `index.html` | 773 | `0f954cc76f5eaa9ed30a519748d4038c36a7e8a8769337fe7677a4283504991a` |
| `app.js` | 266.777 | `db34f1e6dc9b047c264bb87b93fdc3b83c49d3f3bdf2f01bd522e88f4b35d20f` |
| `core.js` | 72.512 | `f657e965248384c58a2357cc77bc7dedcdc41f5a646e5dc49004b894926b2cfa` |
| `seed.js` | 250.737 | `569ad3feac518468cfcbbb215a6089d2df2fbd99864da7d9261fd7158bcec6c8` |
| `style.css` | 92.191 | `5589aa627ded2340e3f0804d82fcdfcd42a3bf587f1a6bfb97505e70c70117de` |
| `visuals.js` | 914.807 | `2ee6c4aeb2dd123dcfb135530730225800724f05f6d0b12bb446b3c0e64ee025` |

`index.html` og `visuals.js` eru óbreyttar frá 0.11.

Aðrar skrár úr sömu smíð:

| Skrá | sha256 | Hvað |
|---|---|---|
| `standalone.html` | `14b2954724c207822315a9a51738438aa9e95953476042a35d9fa9322a667620` | Neyðarútgáfan: allt appið í einni skrá, opnast án nets. |
| `samvinna.html` | `fbc3237c99c01ff2696eb70ab27c13e2b5e4f3620ded60e193fdfda1c3acf919` | Frumgerð samvinnu, birt sér og lokuð (aðeins eigandinn sér hana), birting `1796511934-c851`. |

## Prófað

- `node test/core.test.js`: 55 standast.
- `node test/samvinna.test.js`: 6 standast.
- `python3 test/browser_test.py`: 71 standast og engar villur í console.

Prófað í Google Chrome for Testing 158 með Playwright 1.63, á sjálfstæðu skránni í 390 px og 1280 px breidd. Það er sami kóði og birtur er. Prófin standast líka þegar þau eru keyrð úr GitHub-eintakinu. Appið var líka opnað í eftirlíkingu af birtingarramma Claude: það ræsti án villu, uppsetningin opnaðist og aðgerðablaðið opnaðist úr henni.

**Prófuð slóð:** https://claude.ai/artifact/B9RgRFMELLQrCActoP3HSY, 5. desember kl. 23:24 til 23:28, í innbyggða vafranum sem óinnskráður gestur.

- Útgáfan og efnisútgáfan sáust undir Meira.
- Uppsetningin og fyrsta áætlunin (OP-03) voru keyrðar.
- 90 daga listinn sýndi magn fyrir fjögur.
- Aðgerðablaðið opnaðist úr miðri uppsetningu (OP-10).
- Þriggja daga blaðið sást á skjánum með fyrirvörunum.

Prófgögnunum var eytt á eftir.

Ekki prófað á raunverulegum síma, með raunverulegum gesti eða með tveimur raunverulegum reikningum.

## Persónugögn

Birtu skrárnar og þessi pakki voru leituð. Engin nöfn eigandans eða fjölskyldu hans fundust, ekkert úr persónulagi hans og engin svör notenda. Heimilin í dæmunum eru tilbúin.
