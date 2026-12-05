# Viðbúnaðarkerfið (appið)

Útgáfa 0.12, efnisútgáfa 2026-12-05.1. Allar skipanir hér eru keyrðar úr þessari möppu (`app/`).

## Smíð

```
python3 -I scripts/build_visuals.py && python3 -I scripts/build.py && python3 -I scripts/build_proto.py
```

Þetta smíðar þrjár skrár:

- `dist/site/`: sex skrárnar sem eru birtar.
- `dist/standalone.html`: neyðarútgáfan, allt appið í einni skrá sem opnast án nets.
- `dist/samvinna.html`: frumgerð samvinnu með tilbúnum heimilum.

`src/seed.js` er grunnlistinn, 910 atriði, fullsmíðaður. Hann er upprunaskrá appsins í þessari geymslu. `scripts/build_seed.py` smíðaði hann úr rýniskjali sem er ekki hér, því það er vinnuskjal eigandans. Efnisbreytingar 0.5 til 0.12 eru í `scripts/edits_v*.py`.

## Próf

```
node test/core.test.js
node test/samvinna.test.js
python3 test/browser_test.py
```

Vafraprófin þurfa Playwright og Chrome. Gögn sem 0.11 skrifaði, notuð í prófinu á eldri notanda, eru í `test/fixtures/eldri_0_11.json`. Heimilið þar er tilbúið.

## Listauppskrift til vefsins

```
node scripts/export_web.js ../gogn/listauppskrift <birtingarauðkenni>
```

Samsvörunarprófið er `scripts/profa_samsvorun.py`.

## Hvar hlutirnir eru

| Hvað | Skrá |
|---|---|
| Reiknireglur, án viðmóts (keyrir líka í Node) | `src/core.js` |
| Viðmótið | `src/app.js` |
| Sjónlag: tákn, myndir og leyfistextar | `src/visuals.js` (smíðað úr `assets/visuals/`) |
| Samvinna heimila, frumgerð | `src/samvinna.js`, `proto/samvinna.src.html` |
| Breytingar frá 0.7, sem skriftur | `scripts/patch/` (til lestrar, ekki til að keyra aftur) |
| Breytingaskrá | `BREYTINGAR.md` |
