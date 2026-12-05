"""Útgáfa 0.12, bókin: fyrirvarar atriða standa orðréttir á sama blaði og línan.

Númer við línuna vísar á fyrirvarann neðst á blaðinu. Hver fyrirvari er í staki með data-fv og auðkenni línunnar,
svo samsvörunarprófið finnur hann. Fyrirvarar eru ekki styttir til að blaðið haldist ein síða: frekar lengist blaðið."""
import json, subprocess
pairs = [
 # 1. Hjálparföll: safna fyrirvörum blaðsins og skila þeim neðst.
 ["    function legend() { return marked ? ' Fyllt box er komið, hálffyllt er komið að hluta.' : ''; }",
  "    function legend() { return marked ? ' Fyllt box er komið, hálffyllt er komið að hluta.' : ''; }\n"
  "    /* Fyrirvarar: setningar úr texta atriðis um öryggi, skilyrði eða einkagögn. Orðréttar, á sama blaði og línan. */\n"
  "    var fvs = [];\n"
  "    function fvReset() { fvs = []; return ''; }\n"
  "    function fvText(it) { return (it.fv || []).map(function (x) { return /[.!?]$/.test(x) ? x : x + '.'; }).join(' '); }\n"
  "    /* Í birgðatöflum stendur fyrirvarinn í reit vörunnar: taflan er þétt og blaðið fyllt. */\n"
  "    function fvInline(it) { return it && it.fv && it.fv.length ? '<span class=\"fvi\">' + esc(fvText(it)) + '</span>' : ''; }\n"
  "    function fvMark(it) { if (!it || !it.fv || !it.fv.length) return ''; fvs.push(it); return '<sup class=\"fvm\">' + fvs.length + '</sup>'; }\n"
  "    function fvBlock() {\n"
  "      if (!fvs.length) return '';\n"
  "      var h = '<div class=\"fvb\"><h2>Fyrirvarar</h2><ol class=\"fvl\">' + fvs.map(function (it, i) {\n"
  "        return '<li data-fv=\"' + esc(it.id) + '\"><b>' + (i + 1) + '</b>' + esc(it.fv.map(function (x) { return /[.!?]$/.test(x) ? x : x + '.'; }).join(' ')) + '</li>';\n"
  "      }).join('') + '</ol></div>';\n"
  "      fvs = []; return h;\n"
  "    }"],
 # 2. Merki við línurnar.
 ["'</td><td class=\"nm\">' + esc(it.n) + '</td><td class=\"rule\">' + esc(VB.targetText(it)) + '</td><td class=\"amt\">'",
  "'</td><td class=\"nm\">' + esc(it.n) + (t === 1 ? fvMark(it) : fvInline(it)) + '</td><td class=\"rule\">' + esc(VB.targetText(it)) + '</td><td class=\"amt\">'"],
 ["'</span><span class=\"gt\">' + esc(it.n) + (a ? '<b>' + esc(a) + '</b>' : '') + '</span></li>';",
  "'</span><span class=\"gt\">' + esc(it.n) + (inl ? '' : fvMark(it)) + (a ? '<b>' + esc(a) + '</b>' : '') + (inl ? fvInline(it) : '') + '</span></li>';"],
 ["    function gearList(list, c) {", "    function gearList(list, c, inl) {"],
 # Burðartaskan og bíllinn: fáir fyrirvarar, svo þeir standa í línunni.
 ["Taskan er skilin eftir ef hún tefur brottför við beina hættu.') + gearList(VB.quickList(QK.bag, itemById, c), c) +",
  "Taskan er skilin eftir ef hún tefur brottför við beina hættu.') + gearList(VB.quickList(QK.bag, itemById, c), c, true) +"],
 ["'<div><h1>Bíllinn</h1></div></div>' + gearList(VB.quickList(QK.car, itemById, c), c) +",
  "'<div><h1>Bíllinn</h1></div></div>' + gearList(VB.quickList(QK.car, itemById, c), c, true) +"],
 # Birgðatöflur: ögn þéttari línur fyrir fyrirvarana, svo heilt ár haldist á einu blaði.
 ["'.cl-r td{padding:1.1mm 1.5mm}", "'.cl-r td{padding:.95mm 1.5mm}"],
 ["'</td><td class=\"nm\">' + esc(it.n) + '</td>' + (n ? '' : '<td class=\"rule\">'",
  "'</td><td class=\"nm\">' + esc(it.n) + fvInline(it) + '</td>' + (n ? '' : '<td class=\"rule\">'"],
 # 3. Þrep: hver síða fær sína fyrirvara, á eftir neðanmálinu.
 ["      var gear = '<h2>Búnaður og ráðstafanir</h2>' + gearList(qGear(t, c), c);\n"
  "      if (split) return '<section class=\"pg\">' + head(TIER_PIC[t - 1], TIER_LONG[t - 1], TIER_LEDE[t - 1]) + stockOne(t) + (tail ? '<p class=\"sm\">' + tail + '</p>' : '') + '</section>' +\n"
  "        '<section class=\"pg\">' + head(TIER_PIC[t - 1], TIER_LONG[t - 1], '') + gear + (tail ? '<p class=\"sm\">' + tail + '</p>' : '') + '</section>';\n"
  "      return '<section class=\"pg\">' + head(TIER_PIC[t - 1], TIER_LONG[t - 1], TIER_LEDE[t - 1]) + (withStock ? stockOne(t) : '') + gear +\n"
  "        '<p class=\"sm\">' + (alone ? '' : t === 1 ? 'Birgðir fyrir lengri tímabil eru á næsta blaði, „Birgðirnar“. ' : 'Birgðir fyrir þetta tímabil eru á blaðinu „Birgðirnar“. ') + tail + '</p></section>';",
  "      function gear() { return '<h2>Búnaður og ráðstafanir</h2>' + gearList(qGear(t, c), c); }\n"
  "      if (split) return '<section class=\"pg\">' + fvReset() + head(TIER_PIC[t - 1], TIER_LONG[t - 1], TIER_LEDE[t - 1]) + stockOne(t) + (tail ? '<p class=\"sm\">' + tail + '</p>' : '') + fvBlock() + '</section>' +\n"
  "        '<section class=\"pg\">' + fvReset() + head(TIER_PIC[t - 1], TIER_LONG[t - 1], '') + gear() + (tail ? '<p class=\"sm\">' + tail + '</p>' : '') + fvBlock() + '</section>';\n"
  "      return '<section class=\"pg\">' + fvReset() + head(TIER_PIC[t - 1], TIER_LONG[t - 1], TIER_LEDE[t - 1]) + (withStock ? stockOne(t) : '') + gear() +\n"
  "        '<p class=\"sm\">' + (alone ? '' : t === 1 ? 'Birgðir fyrir lengri tímabil eru á næsta blaði, „Birgðirnar“. ' : 'Birgðir fyrir þetta tímabil eru á blaðinu „Birgðirnar“. ') + tail + '</p>' + fvBlock() + '</section>';"],
 # 4. Tíu atriði fyrst: fyrirvararnir standa í línunni sjálfri, á eftir ábendingunni, svo blaðið haldist ein síða.
 ["          var r = rec(it), T = VB.target(it, c, r), a = T != null ? VB.quickQty(T, VB.unitOf(it, r)) : '', sub = (T == null && it.q ? VB.targetText(it) + '. ' : '') + (hint[it.id] || '');",
  "          var r = rec(it), T = VB.target(it, c, r), a = T != null ? VB.quickQty(T, VB.unitOf(it, r)) : '', sub = (T == null && it.q ? VB.targetText(it) + '. ' : '') + withFv(hint[it.id] || '', it);"],
 ["    /* Tíu atriði fyrst: blaðið sem dugar þegar tíminn er naumur. */",
  "    /* Fyrirvarar sem standa ekki þegar í ábendingunni bætast aftan við hana. */\n"
  "    function withFv(h, it) {\n"
  "      var add = (it.fv || []).map(function (x) { return /[.!?]$/.test(x) ? x : x + '.'; }).filter(function (x) { return h.indexOf(x) < 0; });\n"
  "      return (h + (h && add.length ? ' ' : '') + add.join(' ')).trim();\n"
  "    }\n"
  "    /* Tíu atriði fyrst: blaðið sem dugar þegar tíminn er naumur. */"],
 ["'.ten{list-style:none;margin:0;padding:0}.ten li{display:flex;align-items:center;gap:5mm;padding:3.3mm 0;border-bottom:.6pt solid #8a9499;break-inside:avoid}'",
  "'.ten{list-style:none;margin:0;padding:0}.ten li{display:flex;align-items:center;gap:5mm;padding:2.5mm 0;border-bottom:.6pt solid #8a9499;break-inside:avoid}'"],
 # 5. Birgðirnar.
 ["      var list = VB.quickList(QK.stock, itemById, C(4)).filter(keep), caps = [];",
  "      var list = VB.quickList(QK.stock, itemById, C(4)).filter(keep), caps = []; fvReset();"],
 ["        (caps.length ? esc(caps.join('. ')) + '.' : '') + legend() + '</p></section>';",
  "        (caps.length ? esc(caps.join('. ')) + '.' : '') + legend() + '</p>' + fvBlock() + '</section>';"],
 # 6. Burðartaskan og bíllinn.
 ["      return '<section class=\"pg\">' + head('backpack', 'Burðartaskan',",
  "      return '<section class=\"pg\">' + fvReset() + head('backpack', 'Burðartaskan',"],
 ["        (n || o.marks ? '<p class=\"sm\">' + (n ? 'Magnið er fyrir ' + folkN + '.' : '') + legend() + '</p>' : '') + '</section>';",
  "        (n || o.marks ? '<p class=\"sm\">' + (n ? 'Magnið er fyrir ' + folkN + '.' : '') + legend() + '</p>' : '') + fvBlock() + '</section>';"],
 # 7. Útlit fyrirvaranna: tíu punkta letur, tveir dálkar, númerið hangir út fyrir.
 ["        '.gl{columns:2;column-gap:9mm;list-style:none;margin:0;padding:0;border-top:.9pt solid #111}',",
  "        '.gl{columns:2;column-gap:9mm;list-style:none;margin:0;padding:0;border-top:.9pt solid #111}',\n"
  "        '.fvm{font-size:7.5pt;font-weight:700;margin-left:.8mm;vertical-align:super;line-height:0}.fvb{margin-top:3mm;break-inside:avoid}.fvi{display:block;font-size:9.5pt;line-height:1.25;color:#333;margin-top:.5mm}.fvb h2{margin-top:2mm}',\n"
  "        '.fvl{columns:2;column-gap:9mm;margin:0;padding:0;list-style:none;font-size:10pt;line-height:1.3}.fvl li{break-inside:avoid;margin:0 0 1.4mm;padding-left:6.5mm;text-indent:-6.5mm}.fvl b{display:inline-block;width:6.5mm;text-indent:0}',"],
]
subprocess.run(['python3', 'scripts/patch/rep.py', 'src/app.js'], input=json.dumps(pairs).encode(), check=True)
print('p12_book:', len(pairs), 'pör')
