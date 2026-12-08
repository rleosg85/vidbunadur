# Viðbúnaðaráætlun heimilisins

Íslenskur leiðarvísir fyrir löng rafmagns- og netsambandsrof. Efnið byggir á 16 ráðgjafalistum með 81 verkefnum. Hvert atriði fær auðkenni, röð, fyrsta tímabil, almennan forgang, aðgerð og sannprófun. Markmið heimilisins og viðkvæm kerfi færa viðkomandi verkefni framar. Staðfestingar geymast milli heimsókna. Þegar valið er lengra tímabil opnast þau atriði aftur sem krefjast nýs mats á magni eða úthaldi. Áhættuval og hitakerfi vistast á tækinu og í niðurhali. Sjö mánaða prófun notar 210 daga áætlunarviðmið. Vetraræfingin sameinar vatnsmat, varastað, vernd fólks og afleysingu. Almennar vörur í matarbúrinu og ritstýrðar vörutillögur hafa ólík hlutverk.

- Vefslóðir eru `/`, `/forsida` og `/vidbunadaraaetlun`. `/eldri-forsida` veitir áfram aðgang að fyrri forsíðu. Aðrar slóðir, enska efnið, prentskjöl og reiknivél fara sína fyrri leið.
- `node vefur/vidbunadaraaetlun/build.mjs` framleiðir sjálfstætt HTML-skjal úr þessum skrám með reiknivélinni og matargátlistanum til notkunar án nets.
- Byggið heimiliskerfið frá möppunni `app` með `python scripts/build.py`. Uppsetningin les `app/dist/standalone.html` eða þriðja viðfang Node-ferlisins (slóð eftir Worker-skrá). Heimiliskerfið birtist á `/kerfi/heimili` og áætlanir á `/kerfi/aaetlanir`.
- Í hýsingarverkefninu skal nota núverandi smíð og `node vefur/reiknivel/install.mjs dist/server/index.js` á nýbyggðan upphaflegan Worker. Hýsingu, virkum lénum og aðgangi er haldið á sama verkefni.
- Prófa með `node vefur/vidbunadaraaetlun/test.mjs`, `node vefur/reiknivel/test-calc.cjs`, `node vefur/reiknivel/test-matargatlisti.cjs` og `node vefur/reiknivel/test-routes.mjs`.
- Áætlun og tímabil vistast í vafranum. „Sækja áætlun án nets“ býr til færanlegt eintak með stöðu, mælingum og sjálfstæðum reiknitækjum. Útgefin HTML-skrá er almenn og hefur engin gögn heimilis.
- Heimildir eru skráðar í `data.json` með tilvísun frá viðkomandi lista. Þriggja daga grunnurinn styðst við íslenskar heimildir. Forgangur, lengri tímabil og heimilispróf eru ritstjórnarval Viðbúnaðar.is.
