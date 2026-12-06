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
- **Í framleiðslu:** app 0.14.1 á íslensku og ensku, efnisútgáfa `2026-12-06.1`, birting `1796592078-6108`. Kóðinn er á greininni `claude/lota-a-rett-astand` (PR #2), commit `428e2a8`, og bíður sameiningar í `main`. Sjá `skil/2026-12-06_ensk_utgafa/` (0.14).
- **0.15 í prufu, bíður samþykkis:** síðan Innkaup les áætlun sem reiknivélin vistar, ber hana saman við birgðir á völdum stað, býr til innkaupalista og skráir pöntun og móttöku; birgðir hækka aðeins við móttöku. Greinin `claude/reiknivel-samthaetting`, prufubirting `1796597538-f54f`. Sjá `skil/2026-12-06_reiknivel_samthaetting/`.
- **0.14.1:** kerfið gefur sér hvorki hóp né lengra þrep. Allt kerfið byrjar á 72 klst. eins og gátlistarnir, og forsíðan býður „Skrá hópinn“ eða „Breyta hópi“. Hver notandi skráir sinn hóp, sitt þrep og sín atriði; það er vistað í hans eigin svæði og aðrir sjá það ekki.
- **Enska:** rofinn „Íslenska / English“ er efst á hverjum skjá. Enski textinn er í `app/i18n/en/` (pakki ChatGPT og yfirferð Claude), listauppskriftin á ensku í `gogn/listauppskrift_en/`.
- **Merkin `app-v0.12` og `efni-2026-12-05.1`:** fyrri útgáfan, birting `1796511636-f266`.

## Reglur

- **Engin persónugögn.** Geymslan er opin öllum. Hér eiga ekki heima svör heimila, nöfn, heimilisföng, heilsufar, lyklar eða aðgangsorð.
- **Föst auðkenni.** Auðkenni atriðis (t.d. `V04-1-01`) helst þótt texti þess breytist. Efnisbreyting fær nýja efnisútgáfu.
- **Sama gagnasafn.** Veflisti, prentblöð og app eru smíðuð úr sama merkta gagnasafninu.

## Leyfi

Leyfi kóða og efnis verkefnisins hefur ekki verið ákveðið. Letrið (Atkinson Hyperlegible Next, SIL Open Font License 1.1) og hluti táknanna (Lucide, ISC) hafa eigin leyfi, sem fylgja skránum í `app/assets/`.
