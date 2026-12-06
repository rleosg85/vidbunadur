# Sýnidæmi um innflutning og móttöku

Tilbúið fjögurra manna heimili úr `prof/heimili-v1.json` í pakkanum (sama skrá og `app/test/fixtures/heimili-v1.json`). Engin persónugögn. Skrárnar urðu til í `app/test/skjasaga.py` 6. desember 2026; sömu skref sjást á myndunum í `04_Skjamyndir/`.

| Skrá | Hvað hún sýnir |
|---|---|
| `1_Vefurinn_vistar_aaetlun.json` | Áætlunin eins og reiknivélin á `main` vistar hana með *Vista áætlun*: snið `vidbunadur-heimilisaaetlun`, útgáfa 1, reglur `2026-12-06.1`, `plan` og `selection`. Þetta er skráin sem appið las inn. |
| `2_Gogn_eftir_innflutning.json` | Gögn appsins eftir samþykkta forskoðun á stað A. |
| `3_Gogn_eftir_mottoku.json` | Eftir pöntun á 60 L hjá „Krónan“ og móttöku á 20 L með afhendingarnúmeri `KR-1001`. |

## Eftir innflutning

- `plans.p1669f849c4de051b6d5fc45a0103`: áætlunin. Lykillinn er fingrafar innihaldsins, svo sama skrá aftur, líka á öðru tæki, gefur sama lykil og breytir engu. Svæðin: `rv` reglur, `pl` staður, `st` áætlunin sjálf, `w` vatn keypt (`buy`) eða fyllt á heima, `om` afvaldar línur, `ch` val notanda þar sem tölur stönguðust á, `cf` ágreiningur sem bíður vals, `ec` tóm ílát til áfyllingar.
- `i01.V01-1-01`: drykkjarvatn, 24 L á A (`qp`). `ct` er tíminn þegar talan var skráð á staðnum.
- `i07.V07-1-01`: eitt útvarp á A. Þess vegna er ekkert útvarp á innkaupalistanum.
- `custom.EPdaak6t` og `i02.EPdaak6t`: Finn Crisp úr áætluninni varð eigið atriði í Mat, með orku í pakka (`kc`). Heiti vörunnar er ekki þýtt.

## Eftir móttöku

- `orders.omxcftidx8d5j`: pöntunin, staða `opin`, ein lína: 60 L vatn í 5 L pakkningum.
- `orders.r1002a9e1225f98`: móttakan, 20 L á A, `ref` `KR-1001`. Auðkennið er reiknað af pöntun, línu og afhendingarnúmeri. Sama afhending skráð aftur, á þessu tæki eða öðru, fær sama auðkenni og breytir engu.
- `i01.V01-1-01`: 44 L á A, og `ri` geymir að móttakan `r1002a9e1225f98` (20 L) er komin inn. Innkaupalistinn sýnir þá 44 L til, 40 L í pöntun og 40 L sem vantar.

Pöntunin ein og sér breytti engu í birgðunum: vatnið var 24 L eftir pöntun og hækkaði fyrst við móttöku.
