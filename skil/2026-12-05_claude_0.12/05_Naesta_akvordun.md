# Næstu ákvarðanir eigandans

Í röð eftir því hve mikið hangir á þeim. Ef ekkert er ákveðið helst allt eins og það er í 0.12.

## 1. Hvar raunverulegir hópar eiga heima

Samvinnan er staðbundin frumgerð. Hún sannar reiknireglurnar en ekki aðgangsstýringu milli raunverulegra reikninga.

Gestur á tengli hefur aðeins stigið `view` og getur hvorki skrifað né gengið í hóp. Hýsingin þekkir hins vegar þátttakendur (Contributor, stigið `interact`), sem mega skrifa en ekki birta kóða. Þar eru líka reglur á slóðir, þar sem hver skrifar aðeins sína línu.

| Leið | Hvað fæst | Hvað fylgir |
|---|---|---|
| **A. Einn lokaður hópur innan síðunnar** | Þú býður hverju heimili sem þátttakanda að síðunni. Tilboð fara á sameiginlega slóð með reglum, eigin birgðir verða áfram í einkasvæði hvers og eins, og gestir á tengli sjá ekkert. | Allir þátttakendur eru einn og sami hópurinn. Þú, og hver sá sem fær ritstjórarétt, getið síðar breytt reglunum. Þetta er óprófað: fyrst þarf að prófa með tveimur reikningum á tveimur tækjum. |
| **B. Sér hýsing með reikningum og hópum** | Margir hópar, boð, afturköllun og saga. Hugsanlega sami innviður og Æð notar síðar. | Meiri vinna, rekstur og ábyrgð á gögnum annarra. |
| **C. Bíða** | Frumgerðin dugar til að ræða málið. | Engin samvinna í appinu í bili. |

**Tillaga Claude:** leið A sem lokuð prófun með tveimur heimilum sem þú treystir, áður en nokkrum öðrum er boðið. Það er minnsta skrefið sem sannar aðgangsstýringuna.

## 2. GitHub

Kóðinn og listagögnin eru á https://github.com/rleosg85/vidbunadur, grein `main`, commit `6c50f2f`. Skilin úr þessari lotu bíða sem tillaga (pull request) frá greininni `claude/skil-0.12`.

Það sem bíður þín:

- **Útgáfumerki.** Settu merkin `app-v0.12` og `efni-2026-12-05.1` á commit `6c50f2f`, á GitHub undir Releases. Lotan fékk ekki að ýta merkjum.
- **Leyfi.** Geymslan er opin öllum en hefur ekkert leyfi. Án þess má enginn annar nota kóðann eða efnið.
- **Vinnulag.** Á ChatGPT að setja vefinn í sömu geymslu, til dæmis í `vefur/`? Eiga allar breytingar á `main` að fara í gegnum tillögur (pull request)?

## 3. Appið án nets

Hýsta appið opnast ekki án nets. Neyðarútgáfan, allt appið í einni HTML-skrá sem sótt er undir Meira, opnast án nets með vistuðum svörum, og það er prófað.

Valkostir:

- Vefurinn bjóði neyðarútgáfuna líka til niðurhals.
- Smíða uppsetjanlega vefútgáfu (PWA) á eigin léni. Til þess þarf eigin hýsingu.

## 4. Viðmið eftir aldri barna

Uppsetningin spyr um aldursbil, en viðmiðin telja öll börn eins (barn = 0,7 í mat). Til dæmis telst bleyjuþörf fyrir öll börn, líka tíu ára. Á viðmið að fylgja aldursbilum, til dæmis bleyjur aðeins fyrir yngstu börnin?

Þetta er efnisákvörðun og þarf heimild. Hún heyrir undir ChatGPT og þig.

## 5. Þarfir heimilisins í bókinni

Línur úr þörfunum, til dæmis kæling lyfja eða aðstoð við brottför, birtast í appinu en ekki í prentbókinni. Prentað blað getur legið frammi, og þá sæist hvaða þarfir heimilið hefur.

Valkostir: prenta þær, prenta þær aðeins þegar beðið er sérstaklega um það, eða sleppa þeim.

## 6. Þriggja daga blaðið

Fyrirvarar um öryggi og einkagögn standa nú orðréttir á prentblöðunum. Á þriggja daga blaðinu komust þeir ekki fyrir á einni síðu. Blaðið er því tvær síður: listinn að framan og fyrirvararnir á bakhliðinni. Önnur blöð haldast ein síða.

Ef blaðið á að vera ein síða þarf styttri fyrirvara fyrir prentun, sem þú eða ChatGPT samþykkið. Þeir mega ekki missa merkingu.

## 7. Tengill í Æð

Ekki tókst að prófa gestaslóð Æðar héðan, því síðan hafnar sjálfvirkri sókn. Tengillinn er því óvirkur.

Til að virkja hann: opnaðu æð.is sjálfur sem óinnskráður gestur og staðfestu hvort þar er kynning, æfingaumhverfi eða raunþjónusta. Þá er tengillinn settur í appið.

## 8. Yfirferð á mati Claude

Eftirfarandi er mat Claude, og enginn annar hefur rýnt það:

- flokkun heimilda eftir uppruna (merkt „til yfirferðar“ í uppskriftinni);
- val á fyrirvörum og uppruna viðmiða;
- línur hverrar þarfar;
- röðun næsta verks.

## 9. Næsta lota hjá Claude, ef ekkert annað er ákveðið

Forskoðun áður en gögn tækis og reiknings eru sameinuð, og prófun á raunverulegum síma.
