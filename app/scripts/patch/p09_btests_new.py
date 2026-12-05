    # ---------- J. Útgáfa 0.9: samþykkispróf úr rýni ChatGPT á 0.8, í viðmótinu ----------
    # G01 og V-05: tækið hafnar breytingu. Villan sést, afritið inniheldur síðustu færslu og hana má endurheimta á öðru tæki.
    ctx = browser.new_context(viewport={'width': 1280, 'height': 900}, locale='is-IS', accept_downloads=True)
    page = ctx.new_page(); watch(page, 'J-G01')
    page.goto(URL + '#listinn'); page.locator('#f-cat').select_option('1')
    page.locator('#it-V01-1-01 [data-v="h"]').click()
    expect(page.locator('#sync')).to_have_text('Vistað á þessu tæki'); expect(page.locator('#savefail')).to_be_hidden()
    page.evaluate("(() => { window.__si = Storage.prototype.setItem; Storage.prototype.setItem = function () { throw new DOMException('full', 'QuotaExceededError'); }; })()")
    page.locator('#it-V01-2-03 [data-v="v"]').click()                             # síðasta breytingin: tækið tekur ekki við henni
    expect(page.locator('#sync')).to_have_text('Breyting óvistuð'); expect(page.locator('#sync')).to_have_attribute('data-s', 'unsaved')
    expect(page.locator('#savefail')).to_be_visible(); expect(page.locator('#savefail')).to_have_attribute('role', 'alert')
    expect(page.locator('#savefail')).to_contain_text('Breyting óvistuð. Þetta tæki tók ekki við henni')
    assert page.evaluate("getComputedStyle(document.querySelector('header.bar')).position") == 'sticky'      # viðvörunin fylgir hausnum á öllum síðum
    page.screenshot(path=str(OUT / '09-g01-ovistad.png'))
    page.locator('[data-act="saveretry"]').click(); expect(page.locator('#toast')).to_contain_text('Tækið tekur enn ekki við')
    page.goto(URL + '#yfirlit'); expect(page.locator('#savefail')).to_be_visible()                           # á annarri síðu líka
    with page.expect_download() as d:
        page.locator('[data-act="backupnow"]').click()
    g01 = OUT / '09-g01-afrit.json'; g01.write_text(pathlib.Path(d.value.path()).read_text(encoding='utf-8'), encoding='utf-8')
    saved = json.loads(g01.read_text(encoding='utf-8'))
    assert saved['docs']['i01']['V01-2-03']['p'] == 'v' and saved['docs']['i01']['V01-1-01']['o'] == 'h', 'síðasta breytingin er í afritinu'
    assert 'V01-2-03' not in json.loads(page.evaluate("localStorage.getItem('vb.cache.v1')"))['docs']['i01'], 'tækið geymdi hana ekki'
    page.evaluate("(() => { Storage.prototype.setItem = window.__si; })()")
    page.locator('[data-act="saveretry"]').click()                                # tækið tekur aftur við: viðvörunin hverfur
    expect(page.locator('#savefail')).to_be_hidden(); expect(page.locator('#sync')).to_have_text('Vistað á þessu tæki')
    assert 'V01-2-03' in json.loads(page.evaluate("localStorage.getItem('vb.cache.v1')"))['docs']['i01']
    ctx.close()
    ctx = browser.new_context(viewport={'width': 1280, 'height': 900}, locale='is-IS')
    page = ctx.new_page(); watch(page, 'J-G01-nytt')
    page.goto(URL + '#meira'); page.locator('#bk-in').set_input_files(str(g01)); page.wait_for_timeout(300)
    page.goto(URL + '#listinn'); page.locator('#f-cat').select_option('1')
    expect(page.locator('#it-V01-2-03 .state')).to_contain_text('Tilbúið')         # nýtt tæki: síðasta færslan skilaði sér
    ctx.close()
    ok('0.9 G01: vistunarvilla er sýnileg í haus og á öllum síðum, afrit úr minni inniheldur síðustu færslu og endurheimtist á nýju tæki')

    # V01, V02, E01, E02 og M03: tilbúið dæmi lesið inn sem afrit. Tveir fullorðnir, þrepið þrír mánuðir.
    ctx = browser.new_context(viewport={'width': 1280, 'height': 900}, locale='is-IS', accept_downloads=True)
    page = ctx.new_page(); watch(page, 'J')
    TS9 = int(time.time() * 1000) - 60000
    r9 = lambda **kw: dict({'o': 'n', 'p': 'n', 'pd': None, 'q': None, 'un': '', 'pl': '', 'nt': '', 'rv': None, 'u': TS9, 'ov': 0}, **kw)
    n9 = lambda qp, un, **kw: r9(q=sum(qp.values()), qp=qp, un=un, **kw)
    done = dict(o='h', p='v', pd='2026-12-04', ov=1)
    b9 = OUT / 'synidaemi-09.json'
    b9.write_text(json.dumps({'app': 'vidbunadarkerfid', 'schema': 1, 'at': '2026-12-04T20:00:00.000Z', 'docs': {
        'meta': {'hh': {'ad': 2, 'ch': 0, 'u': TS9}, 'prefs': {'hz': 3, 'u': TS9}},
        'i01': {'V01-1-01': n9({'B': 12}, 'L'), 'X01-2-01': n9({'A': 1}, 'ból', vp={'A': '2026-12-04'}), 'X01-1-01': r9(pl='B', **done), 'X01-3-14': r9(pl='B', **done)},
        'i02': {'X02-eldavel': r9(pl='B', **done)},
        'i03': {'X03-kamina': r9(pl='B', **done), 'X03-eldividur': n9({'B': 3}, 'm³', wk=0.7)}}}), encoding='utf-8')
    page.goto(URL + '#meira'); page.locator('#bk-in').set_input_files(str(b9)); page.wait_for_timeout(300)
    page.goto(URL + '#yfirlit')
    wb = page.locator('#need-B-vatn')
    expect(wb.locator('.need-d')).to_have_text('dagur 3')                          # V01: ból á A, sía og vinnuæfing á B. Aðeins geymda vatnið telst: 12 L ÷ 6 L
    expect(wb.locator('.need-t')).to_contain_text('Ekkert vatnsból er staðfest á staðnum. Afköst óstaðfest á staðnum')
    expect(page.locator('.need-p').nth(1).locator('.need-ctx')).to_have_text('Miðað við að allur hópurinn, 2 alls, dvelji hér í 90 daga.')      # V-02: forsendan stendur við hvern stað
    page.locator('#nb-B-vatn').click()
    panel = page.locator('#np-B-vatn')
    expect(panel.locator('.np-h')).to_have_text(['Geymt vatn, talið í lítrum á staðnum', 'Vatnsból: fjöldi bóla sem eru staðfest á þessum stað', 'Mæld afköst: nýtanlegir lítrar á dag á þessum stað',
                                                'Hreinsiaðferðir: ein prófuð á staðnum dugar', 'Styður matið en gefur enga daga'])      # tölurnar sem ráða koma á undan aðferðunum níu
    expect(panel.locator('.crow-pp')).to_have_count(2)                             # ból og afköst: tala á þessum stað og staðfesting í sömu línu
    expect(panel.locator('#it-X01-2-01 .qty')).to_have_text('Heimili (A) 1 ból')
    expect(panel.locator('#it-X01-2-01 .cm')).to_have_text('Staðfest hér'); expect(panel.locator('#it-X01-2-01 .cm')).to_be_disabled()      # engin tala á B: ekkert að staðfesta þar
    commit(page, '#c-X01-2-01', '1')                                              # ból skráð á B: staðfestingin á A fylgir því ekki
    expect(panel.locator('#it-X01-2-01 .cm')).to_be_enabled(); expect(panel.locator('#it-X01-2-01 .cm')).to_have_attribute('aria-pressed', 'false')
    expect(wb.locator('.need-t')).to_contain_text('Vatnsból er skráð á staðnum en óstaðfest.')
    panel.locator('#it-X01-2-01 .cm').click()                                     # bólið á B staðfest: enn vantar mælinguna
    expect(panel.locator('#it-X01-2-01 .cm')).to_have_attribute('aria-pressed', 'true')
    expect(wb.locator('.need-d')).to_have_text('dagur 3'); expect(wb.locator('.need-t')).to_contain_text('engin mæling í lítrum á dag er skráð þar')
    commit(page, '#c-V01-3-03', '3')                                              # V02: 3 L á dag skráðir en óstaðfestir: lengir ekkert
    expect(wb.locator('.need-d')).to_have_text('dagur 3'); expect(wb.locator('.need-t')).to_contain_text('3 L á dag eru skráðir en mælingin er ekki staðfest þar')
    panel.locator('#it-V01-3-03 .cm').click()
    expect(wb.locator('.need-d')).to_have_text('dagur 5')                          # 12 L ÷ (6 − 3) = 4 heilir dagar, skortur á fimmta degi
    expect(wb.locator('.need-t')).to_contain_text('Geymt vatn og staðfest innflæði duga í 4 daga: skortur á 5. degi.')
    expect(page.locator('#wb-B dd')).to_have_text(['12 L', '3 L á dag', '6 L'])
    expect(page.locator('#wb-B .wl')).to_have_text('Daglegt uppgjör: dagur 1, 9 L eftir; dagur 2, 6 L eftir; dagur 3, 3 L eftir; dagur 4, 0 L eftir; dagur 5, skortur.')
    page.screenshot(path=str(OUT / '09-v02-vatn.png'))
    commit(page, '#c-V01-3-03', '8')                                              # ný tala er óstaðfest þar til hún er staðfest
    expect(wb).to_have_class(re.compile('n-untested')); expect(wb.locator('.need-d')).to_have_text('óstaðfest')
    expect(wb.locator('.need-t')).to_contain_text('gæti dugað út þrepið, 8 L á dag, en hún er óstaðfest')
    panel.locator('#it-V01-3-03 .cm').click()                                     # innflæði sem nær þörfinni, staðfest
    expect(wb).to_have_class(re.compile('n-ok')); expect(wb.locator('.need-d')).to_have_text('nær 90 dögum')
    expect(wb.locator('.need-t')).to_contain_text('Innflæðið nær þörfinni út þrepið miðað við þessar forsendur.')
    expect(page.locator('#wb-B dd').nth(1)).to_have_text('8 L á dag'); expect(page.locator('#wb-B .wl')).to_have_count(0)
    panel.locator('#it-V01-3-03 .cm').click()                                     # staðfestingin tekin af: leiðin gæti dugað en er óstaðfest
    expect(wb).to_have_class(re.compile('n-untested')); expect(wb.locator('.need-d')).to_have_text('óstaðfest')
    panel.locator('#it-V01-3-03 .cm').click(); expect(wb).to_have_class(re.compile('n-ok'))
    expect(page.locator('#need-A-vatn .need-t')).to_contain_text('Ekkert nýtanlegt geymt vatn er á staðnum. Engin hreinsiaðferð er skráð á staðnum.')   # A: bólið er þar, en tölurnar á B gefa A ekkert
    expect(page.locator('#need-A-vatn')).to_have_class(re.compile('n-none'))
    page.goto(URL + '#listinn'); page.locator('#f-cat').select_option('1')
    page.locator('#it-V01-3-03 .marks [data-v="v"]').click()                      # merking á atriðinu öllu staðfestir engan stað: hún vísar á staðina
    expect(page.locator('#toast')).to_contain_text('staðfest á hverjum stað fyrir sig'); expect(page.locator('#d-V01-3-03')).to_be_visible()
    expect(page.locator('#d-V01-3-03 .ppl:not([hidden])')).to_have_count(1); expect(page.locator('#d-V01-3-03 .ppl input[data-p="B"]')).to_be_checked()
    expect(page.locator('#it-V01-3-03 .state')).to_contain_text('Tilbúið')
    commit(page, '#qp-V01-3-03-A', '5')                                           # tala á A: óstaðfest þar, og B er óhreyfður
    expect(page.locator('#d-V01-3-03 .ppl:not([hidden])')).to_have_count(2); expect(page.locator('#d-V01-3-03 .ppl input[data-p="A"]')).not_to_be_checked()
    expect(page.locator('#it-V01-3-03 .state')).to_have_text('Til, óprófað')       # atriðið er ekki tilbúið fyrr en hver staður með tölu er staðfestur
    expect(page.locator('#it-V01-3-03 .qty')).to_have_text('Heimili (A) 5 L á dag, Móttökustaður (B) 8 L á dag')
    expect(page.locator('#d-V01-3-03 [data-f="tq"]')).to_have_count(0); expect(page.locator('#d-V01-3-03 .mvd')).to_have_count(0)      # ekkert samlagt viðmið og enginn flutningur milli staða
    commit(page, '#qp-V01-3-03-A', '')
    expect(page.locator('#it-V01-3-03 .state')).to_contain_text('Tilbúið')
    page.goto(URL + '#yfirlit')
    ok('0.9 V01 og V02: ból, hreinsun og mæld afköst þurfa að vera staðfest á sama stað, og daglegt uppgjör sýnir skortsdaginn')

    hb, eb = page.locator('#need-B-hiti'), page.locator('#need-B-eldun')
    expect(hb.locator('.need-d')).to_have_text('dagur 31'); expect(eb.locator('.need-d')).to_have_text('dagur 31')       # E02: ein sameiginleg notkun
    expect(hb.locator('.need-t')).to_contain_text('Þurr eldiviður er sami forði og í: Eldun án rafmagns. Ein birgðatala og ein notkun gilda um hvort tveggja saman.')
    page.goto(URL + '#listinn'); page.locator('#f-cat').select_option('3')
    page.locator('#it-X03-eldividur [data-act="toggle"]').click()
    expect(page.locator('#it-X03-eldividur .tile .vb-p')).to_have_class(re.compile('vb-p-firewood'))
    expect(page.locator('#sh-X03-eldividur option')).to_have_text(['Allt saman: sama keyrsla (eldun og hiti)', 'Hvort um sig: aðskilin not, eyðslan leggst saman'])
    expect(page.locator('#d-X03-eldividur .spec')).to_contain_text('0,7 m³ á viku: 9 m³ á þessu þrepi')
    page.locator('#sh-X03-eldividur').select_option('2')                           # E01: aðskilin not sem eyða hvort sínu
    expect(page.locator('#d-X03-eldividur .spec')).to_contain_text('0,7 m³ á viku í hvort um sig: 18 m³ á þessu þrepi')
    page.goto(URL + '#yfirlit')
    expect(page.locator('#need-B-hiti .need-d')).to_have_text('dagur 16'); expect(page.locator('#need-B-eldun .need-d')).to_have_text('dagur 16')
    expect(page.locator('#need-B-eldun .need-t')).to_contain_text('Notin eru aðskilin og eyðslan lögð saman.')
    expect(page.locator('.need-note')).to_contain_text('er ein birgðatala')
    ok('0.9 E01 og E02: sami viður í hitun og eldun er ein birgðatala, 30 dagar sameiginlega eða 15 þegar notin eru aðskilin')

    page.goto(URL + '#listinn'); page.locator('#f-cat').select_option('2')         # M03: karfan reiknuð úr listanum og sýnd undir töflunni
    page.locator('details.ref summary').click()
    expect(page.locator('.bk-t tbody tr')).to_have_count(4)
    expect(page.locator('.bk-t tbody tr').nth(1).locator('td')).to_have_text(['14', '42.860', '3.061', '6.300', '49.160'])
    expect(page.locator('.bk-t tbody tr').nth(3).locator('td').last).to_have_text('1.229.830')
    expect(page.locator('.ref-t').first).to_contain_text('reiknuð úr listanum hverju sinni')
    expect(page.locator('#g-2-eld .vb-p')).to_have_class(re.compile('vb-p-camp-stove'))                   # undirflokkur með mynd, og heitið stendur með
    expect(page.locator('#it-X02-thrystipottur .tile .vb-p')).to_have_count(0)                            # úr rýni: þrýstipottur sýndi venjulegan pott, nú línutákn
    expect(page.locator('#it-X02-dosafiskur .tile .vb-p')).to_have_class(re.compile('vb-p-canned-food'))
    commit(page, '#c-none', '') if False else None
    page.goto(URL + '#netid')
    expect(page.locator('#hh-kc')).to_have_attribute('placeholder', '2100')
    commit(page, '#hh-kc', '3000')
    expect(page.locator('#hh-kcd')).to_contain_text('Ykkar viðmið var sett')
    page.goto(URL + '#listinn'); page.locator('#f-cat').select_option('2'); page.locator('[data-act="lmode"][data-v="1"]').click()
    page.locator('#c-pl').select_option('B'); commit(page, '#c-X02-hrisgrjon', '7')                       # 25.200 kcal á B
    page.locator('[data-act="lmode"][data-v="0"]').click()
    page.goto(URL + '#yfirlit')
    expect(page.locator('#need-B-matur .need-t')).to_have_text('Talinn geymslumatur dugar í 4 daga miðað við 3.000 kcal á fullorðinn á dag.')   # 25.200 ÷ (2 × 3.000)
    facts = page.locator('.fact', has_text='Birgðir á móti viðmiði')
    expect(facts).to_contain_text('Skráð orka og reiknaðir dagar.'); expect(facts).to_contain_text('miðað við 3.000 kcal á fullorðinn á dag, reikniviðmið heimilisins.')
    expect(page.locator('#basket-line')).to_contain_text('Birgðamarkmið þrepsins. Ef öll viðmið um mat eru fyllt gefur geymsluvaran um 607.000 kcal, eða 3.370 kcal á fullorðinn á dag í 90 daga, og tilbúnar máltíðir 12.600 kcal til viðbótar')
    expect(page.locator('#basket-line')).to_contain_text('Það er 1,1 sinnum reikniviðmiðið, 3.000 kcal')
    page.goto(URL + '#netid'); commit(page, '#hh-kc', '')
    page.goto(URL + '#yfirlit')
    expect(page.locator('#need-B-matur .need-t')).to_have_text('Talinn geymslumatur dugar í 6 daga miðað við 2.100 kcal á fullorðinn á dag.')
    expect(page.locator('#basket-line')).to_contain_text('Það er 1,6 sinnum reikniviðmiðið, 2.100 kcal')
    ok('0.9 M03: karfan er reiknuð úr listanum, tilbúnar máltíðir taldar sér, og reikniviðmið heimilisins ræður dögunum')

    page.goto(URL + '#rof')                                                        # V-03: aðgerðablaðið efst og æfing undir eigin fyrirsögn
    expect(page.locator('.lead + .row button, .stack > .row button').first).to_have_text('Rof núna: skrá upphaf')
    expect(page.locator('[data-act="sheet"]')).to_have_text('Opna aðgerðablað án skráningar')
    page.locator('[data-act="sheet"]').click()
    assert page.evaluate("document.activeElement && document.activeElement.id") == 'h-s'
    expect(page.locator('#h-s')).to_have_text('Aðgerðablaðið: skrefin'); expect(page.locator('.steps li')).to_have_count(page.evaluate("VB.STEPS.length"))
    expect(page.locator('#h-dr')).to_have_text('Æfing')
    assert page.evaluate("!!(document.getElementById('h-s').compareDocumentPosition(document.querySelector('[data-act=\"evstart\"][data-v=\"1\"]')) & Node.DOCUMENT_POSITION_FOLLOWING)"), 'æfingin er neðar en aðgerðablaðið'
    expect(page.locator('#sc-S03 > .scen-art')).to_have_class(re.compile('vb-p-scen-s03')); expect(page.locator('#sc-S03 h3')).to_have_text(page.evaluate("VB_SEED.scen.find(s => s.id === 'S03').n"))
    expect(page.locator('.scen li.has-art > .scen-art')).to_have_count(15)                # hver sviðsmynd á sína mynd, og heitið stendur alltaf með
    page.locator('[data-act="evstart"][data-v="1"]').click()
    expect(page.locator('.drill-tag')).to_have_text('Æfing. Þetta er ekki raunverulegt rof.'); expect(page.locator('#h-dr')).to_have_count(0)
    page.locator('[data-act="evendask"]').click(); page.locator('[data-act="evend"]').click()
    expect(page.locator('.drill-tag')).to_have_count(0)
    assert page.evaluate("VBVisual.count.pictures") == 82 and page.evaluate("VBVisual.place('C')[1]") == 'place-c'
    page.goto(URL + '#listinn'); page.locator('#f-cat').select_option('6')
    expect(page.locator('#g-6-sal .vb-p')).to_have_class(re.compile('vb-p-toilet')); expect(page.locator('#g-6-sal')).to_contain_text('alerni')
    page.goto(URL + '#meira')
    expect(page.locator('main')).to_contain_text('433 eru úr táknasafninu Lucide 1.8.0'); expect(page.locator('main')).to_contain_text('Myndirnar eru 82')
    expect(page.locator('main')).to_contain_text('eigandi kerfisins ræður endurnotkun þeirra')
    ok('0.9 V-03 og myndir: aðgerðablað án skráningar efst, æfing sér, 46 nýjar myndir á undirflokkum, atriðum, nauðsynjum og sviðsmyndum')
    ctx.close()

    # M01 og V-04: talið, nýtanlegt og vantar upp á viðmið. Ónothæft á einum stað, og hinn staðurinn helst sjálfstæður.
    ctx = browser.new_context(viewport={'width': 1280, 'height': 900}, locale='is-IS', accept_downloads=True)
    page = ctx.new_page(); watch(page, 'J-M01')
    page.goto(URL + '#netid'); commit(page, '#hh-ad', '2'); commit(page, '#hh-ch', '0')
    page.goto(URL + '#listinn'); page.locator('#f-cat').select_option('2')
    it = page.locator('#it-X02-hrisgrjon'); it.locator('[data-act="toggle"]').click()
    commit(page, '#qp-X02-hrisgrjon-A', '4'); open_extra(page, 'X02-hrisgrjon'); commit(page, '#tq-X02-hrisgrjon', '10')
    expect(it.locator('.qty')).to_have_text('Talið 4 af 10 kg, vantar 6 upp á viðmið')
    expect(page.locator('#qs-X02-hrisgrjon dt')).to_have_text(['Talið', 'Nýtanlegt', 'Vantar upp á viðmið'])
    expect(page.locator('#qs-X02-hrisgrjon dd')).to_have_text(['4 kg', '4 kg', '6 kg'])
    expect(page.locator('#d-X02-hrisgrjon .badl:not([hidden])')).to_have_count(1)                        # aðeins þar sem eitthvað er talið
    page.locator('#d-X02-hrisgrjon .badl input[data-p="A"]').check()
    expect(it.locator('.qty')).to_have_text('Talið 4 af 10 kg, nýtanlegt 0, vantar 10 upp á viðmið'); expect(it.locator('.state')).to_have_text('Ónothæft')
    expect(page.locator('#qs-X02-hrisgrjon dd')).to_have_text(['4 kg', '0 kg', '10 kg']); expect(page.locator('#qs-X02-hrisgrjon .qs-bad')).to_have_count(1)
    page.goto(URL + '#yfirlit')
    expect(page.locator('#need-A-matur')).to_have_class(re.compile('n-none'))
    expect(page.locator('#need-A-matur .need-t')).to_have_text('Enginn nýtanlegur geymslumatur er talinn á staðnum. Merkt ónothæft og ekki talið með: Hvít hrísgrjón.')
    facts = page.locator('.fact', has_text='Birgðir á móti viðmiði')
    expect(facts).to_contain_text('gefur um 0 kcal og dugar hópnum í 0 daga'); expect(facts).to_contain_text('Um 14.400 kcal eru skráðar en merktar ónothæfar og teljast ekki með.')
    expect(facts).to_contain_text('0 ná viðmiðinu')
    page.goto(URL + '#til')
    expect(page.locator('#h-br')).to_have_text('Ónothæft')                         # eignayfirlitið: 4 kg standa áfram, með stað
    expect(page.locator('section[aria-labelledby="h-br"] .trow')).to_contain_text('Hvít hrísgrjón'); expect(page.locator('section[aria-labelledby="h-br"] .state')).to_have_text('Ónothæft: Heimili (A) 4 kg')
    page.goto(URL + '#meira')
    with page.expect_download() as d:
        page.locator('[data-act="shopcsv"]').click()
    shop = pathlib.Path(d.value.path()).read_text(encoding='utf-8-sig').strip().splitlines()
    assert shop[0].endswith(';Þrep;Nýtanlegt') and any('Hvít hrísgrjón;10;kg;4;10;2 vikur;0' in ln for ln in shop), [ln for ln in shop if 'hrísgrjón' in ln]
    with page.expect_download() as d:
        page.locator('[data-act="print"]').click()
    body = pathlib.Path(d.value.path()).read_text(encoding='utf-8')
    assert 'Talið 4 af 10 kg, nýtanlegt 0, vantar 10 upp á viðmið' in body and '<td>Ónothæft</td>' in body, 'prentið notar sama nýtanlega magnið'
    assert 'Raunverulegt rof' in body and 'Æfing' in body and 'Enginn nýtanlegur geymslumatur er talinn á staðnum' in body
    page.goto(URL + '#listinn'); page.locator('#f-cat').select_option('2')
    it = page.locator('#it-X02-hrisgrjon')                                        # spjaldið er enn opið frá því áðan
    commit(page, '#qp-X02-hrisgrjon-B', '10')                                     # B helst sjálfstæður
    expect(it.locator('.qty')).to_have_text('Talið 14 kg, nýtanlegt 10, viðmið 10'); expect(it.locator('.state')).to_have_text('Til, óprófað')
    expect(page.locator('#d-X02-hrisgrjon .badl input[data-p="B"]')).not_to_be_checked(); expect(page.locator('#d-X02-hrisgrjon .badl:not([hidden])')).to_have_count(2)
    page.locator('#d-X02-hrisgrjon [data-act="mark"][data-v="u"]').click()         # allt atriðið tekið úr notkun
    expect(it.locator('.qty')).to_have_text('Talið 14 af 10 kg, nýtanlegt 0, vantar 10 upp á viðmið')
    page.locator('#d-X02-hrisgrjon [data-act="mark"][data-v="u"]').click()         # og aftur í notkun: staðamerkin fara með
    expect(it.locator('.qty')).to_have_text('Talið 14 kg, viðmið 10'); expect(page.locator('#d-X02-hrisgrjon .badl input[data-p="A"]')).not_to_be_checked()
    page.goto(URL + '#yfirlit')
    expect(page.locator('.fact', has_text='Birgðir á móti viðmiði')).to_contain_text('dugar hópnum í 12 daga')      # 14 kg × 3.600 ÷ 4.200
    ok('0.9 M01 og V-04: talið, nýtanlegt og vantar upp á viðmið segja það sama í stöðu, samantekt, eignayfirliti, innkaupum og á prenti')
    ctx.close()

