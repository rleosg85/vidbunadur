# Viðbúnaðaráætlun heimilisins

Íslenskur leiðarvísir fyrir löng rafmagns- og netsambandsrof. Efnið byggir á tólf ráðgjafalistum. Hvert atriði fær auðkenni, röð, fyrsta tímabil, almennan forgang, aðgerð og sannprófun. Markmið heimilisins og viðkvæm kerfi færa viðkomandi verkefni framar. Staðfest atriði geymast þegar heimilið skiptir um tímabil. Almennar vörur í matarbúrinu og ritstýrðar vörutillögur hafa ólík hlutverk.

- Vefslóðir eru `/`, `/forsida` og `/vidbunadaraaetlun`. `/eldri-forsida` veitir áfram aðgang að fyrri forsíðu. Aðrar slóðir, enska efnið, prentskjöl og reiknivél fara sína fyrri leið.
- `node vefur/vidbunadaraaetlun/build.mjs` framleiðir sjálfstætt HTML-skjal úr þessum skrám með reiknivélinni og matargátlistanum til notkunar án nets.
- Í hýsingarverkefninu skal nota núverandi smíð og `node vefur/reiknivel/install.mjs dist/server/index.js` á nýbyggðan upphaflegan Worker. Hýsingu, virkum lénum og aðgangi er haldið á sama verkefni.
- Prófa með `node vefur/vidbunadaraaetlun/test.mjs`, `node vefur/reiknivel/test-calc.cjs`, `node vefur/reiknivel/test-matargatlisti.cjs` og `node vefur/reiknivel/test-routes.mjs`.
- Áætlun og tímabil vistast í vafranum. „Sækja áætlun án nets“ býr til færanlegt eintak með stöðu, mælingum og sjálfstæðum reiknitækjum. Útgefin HTML-skrá er almenn og hefur engin gögn heimilis.
- Heimildir eru skráðar í `data.json` með tilvísun frá viðkomandi lista. Þriggja daga grunnurinn styðst við íslenskar heimildir. Forgangur, lengri tímabil og heimilispróf eru ritstjórnarval Viðbúnaðar.is.
