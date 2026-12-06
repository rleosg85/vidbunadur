# Viðbúnaður.is

Gátlistar heimila fyrir rof á rafmagni, vatni og aðföngum, frá þremur dögum til árs og lengur. Hér eru kóði Viðbúnaðarkerfisins, sameiginleg listagögn og skil milli vinnulota.

| Mappa | Hvað | Hver sér um |
|---|---|---|
| `app/` | Viðbúnaðarkerfið: skráning heimilis, staðir, staða og útreikningar. | Claude |
| `gogn/` | Listauppskriftir sem opni vefurinn og appið birta: föst auðkenni, efnisútgáfa, heimildir, fyrirvarar og tákn. | Bæði lögin |
| `skil/` | Útgáfukvittanir, prófskýrslur og ákvarðanir sem bíða, ein mappa fyrir hverja lotu. | Bæði lögin |

Opni vefurinn (upplýsingar, HTML-listar og A4) er í smíðum hjá ChatGPT og vefaðila.

## Útgáfur

- **Slóð appsins:** https://claude.ai/artifact/B9RgRFMELLQrCActoP3HSY. Lénið viðbúnaður.is vísar þangað.
- **Merkið `app-v0.12`:** kóðinn sem smíðar birtingu `1796511636-f266`. sha256 birtu skránna stendur í `skil/`.
- **Merkið `efni-2026-12-05.1`:** efnisútgáfan sem listauppskriftirnar, bókin og appið bera.
- **Í rýni:** app 0.13 og efnisútgáfa `2026-12-06.1` á greininni `claude/lota-a-rett-astand`. Þær eru ekki birtar í framleiðslu fyrr en eigandinn samþykkir bæði lögin saman. Sjá `skil/2026-12-06_lota_a_b/`.

## Reglur

- **Engin persónugögn.** Geymslan er opin öllum. Hér eiga ekki heima svör heimila, nöfn, heimilisföng, heilsufar, lyklar eða aðgangsorð.
- **Föst auðkenni.** Auðkenni atriðis (t.d. `V04-1-01`) helst þótt texti þess breytist. Efnisbreyting fær nýja efnisútgáfu.
- **Sama gagnasafn.** Veflisti, prentblöð og app eru smíðuð úr sama merkta gagnasafninu.

## Leyfi

Leyfi kóða og efnis verkefnisins hefur ekki verið ákveðið. Letrið (Atkinson Hyperlegible Next, SIL Open Font License 1.1) og hluti táknanna (Lucide, ISC) hafa eigin leyfi, sem fylgja skránum í `app/assets/`.
