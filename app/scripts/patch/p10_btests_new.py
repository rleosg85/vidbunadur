    # ---------- K. Útgáfa 0.10: gátlistar, einfalt viðmót og bókin. Nýtt eintak án stillinga: einfalda viðmótið er sjálfgefið ----------
    def stored(page, doc, key):
        return page.evaluate("([d, k]) => ((JSON.parse(localStorage.getItem('vb.cache.v1')).docs[d] || {})[k]) || null", [doc, key])
    ctx = browser.new_context(viewport={'width': 1280, 'height': 900}, locale='is-IS', accept_downloads=True)
    page = ctx.new_page(); watch(page, 'K')
    page.goto(URL)
    expect(page.locator('.tabs-top a')).to_have_text(['Gátlistar', 'Til', 'Rof', 'Bókin', 'Meira'])
    expect(page.locator('.tabs-top a[aria-current="page"]')).to_have_text('Gátlistar')
    expect(page.locator('.lead h1')).to_have_text('Stutta leiðin')
    expect(page.locator('.brand')).to_have_attribute('href', '#gat')
    expect(page.locator('[data-act="hz"][data-v="1"]')).to_have_attribute('aria-pressed', 'true')   # einfalda viðmótið byrjar á fyrstu þremur dögunum
    expect(page.locator('.q-hh')).to_be_visible()                                 # fjöldinn er óskráður: spurt hér, ekki á öðru svæði
    expect(page.locator('#ql-V01-1-01 .ql-q')).to_have_text('3 L á mann á dag, talið í mest 14 daga')
    with page.expect_download() as d: page.goto(URL + '#bok'); page.locator('[data-act="book"][data-v="birgdir"]').click()
    blank = pathlib.Path(d.value.path()).read_text(encoding='utf-8')
    assert '<th>Viðmið</th>' in blank and '3 L á mann á dag, talið í mest 14 daga' in blank and 'Margfaldaðu viðmiðið með fjöldanum' in blank
    assert 'class="box on"' not in blank and 'hálffyllt' not in blank
    page.goto(URL + '#gat')
    commit(page, '#q-ad', '2'); commit(page, '#q-ch', '2'); page.locator('#q-ch').blur()
    expect(page.locator('.q-lead')).to_contain_text('Magnið er fyrir 4 manns.')
    expect(page.locator('.q-hh')).to_have_count(0)
    expect(page.locator('h3.q-h')).to_have_text(['Tíu atriði fyrst', 'Birgðir í 3 daga', 'Búnaður og ráðstafanir'])
    expect(page.locator('.qls')).to_have_count(3)
    expect(page.locator('.qls').first.locator('.ql')).to_have_count(10)
    expect(page.locator('.qls').first.locator('.ql').first).to_have_attribute('id', 'ql-V01-1-01')
    expect(page.locator('.ql')).to_have_count(27)
    expect(page.locator('[data-act="qlist"]')).to_have_text(['3 dagar0/27', 'Taskan0/12', 'Bíllinn0/11', 'Yfirferð0/10'])
    expect(page.locator('#ql-V01-1-01 .ql-q')).to_have_text('36 L')
    expect(page.locator('#ql-X06-salernispappir .ql-q')).to_have_text('2 rúllur')   # heilar tölur þar sem einingin er stykki
    expect(page.locator('#ql-X06-sapa .ql-q')).to_have_text('100 g')
    expect(page.locator('#ql-V04-1-01 .ql-q')).to_have_count(0)                     # ekkert viðmið um fjölda: ekkert magn á línunni
    ok('0.10: nýtt eintak opnast í einfalda viðmótinu, á fyrstu þremur dögunum, með tíu atriði fremst og magn fyrir hópinn')

    page.locator('#ql-V01-1-01 input').click()                                    # eitt hak, ekkert talið
    expect(page.locator('#ql-V01-1-01')).to_have_attribute('data-st', 'on')
    expect(page.locator('#ql-V01-1-01 input')).to_be_checked(); expect(page.locator('#ql-V01-1-01 input')).to_be_focused()
    expect(page.locator('[data-act="qlist"][data-v="threp"] .qchip-n')).to_have_text('1/27')
    expect(page.locator('#q-sum')).to_contain_text('1 af 27 komið.')
    expect(page.locator('.tabs-top .tabn')).to_have_text('1')                     # og talan á flipanum Til hækkar um leið
    r = stored(page, 'i01', 'V01-1-01')
    assert (r['o'], r['p'], r['sd'], r['pl'], r['ov']) == ('h', 'n', 3, 'A', 1), r    # sama færsla og „til“ í listanum, og dagarnir sem hakað er við
    assert r.get('q') is None and not r.get('qp'), r                              # ekkert magn er búið til
    page.locator('#ql-V04-1-01 input').click()
    expect(page.locator('#ql-V04-1-01')).to_have_attribute('data-st', 'on')
    assert stored(page, 'i04', 'V04-1-01').get('sd') is None                      # búnaður geymir enga daga
    page.locator('#ql-V04-1-01 .ql-i').click()                                    # nánar: lýsing og leið í listann, engin skráning
    expect(page.locator('#ql-V04-1-01 .ql-m')).to_contain_text('Prófa leiðina frá svefnstað að útgangi')
    expect(page.locator('#ql-V04-1-01 .ql-i')).to_have_attribute('aria-expanded', 'true')
    page.locator('#ql-V04-1-01 .ql-i').click(); expect(page.locator('.ql-m')).to_have_count(0)
    page.locator('[data-act="hz"][data-v="2"]').click()                           # lengra þrep: hakið náði aðeins þremur dögum
    expect(page.locator('#h-qt')).to_have_text('Tvær vikur')
    expect(page.locator('h3.q-h')).to_have_text(['Birgðir í 14 daga', 'Búnaður og ráðstafanir'])
    expect(page.locator('#ql-V01-1-01')).to_have_attribute('data-st', 'part')
    expect(page.locator('#ql-V01-1-01 .ql-s')).to_have_text('Hakað við fyrir 3 daga.')
    expect(page.locator('#ql-V01-1-01 .ql-q')).to_have_text('168 L')
    expect(page.locator('#ql-V01-1-01 input')).to_have_attribute('aria-checked', 'mixed')
    expect(page.locator('#q-sum')).to_contain_text('0 af 45 komið, 1 að hluta.')
    expect(page.locator('.q-prev')).to_have_count(1)                              # búnaður fyrri þrepa er ofan við listann
    expect(page.locator('.q-prev summary')).to_have_text(re.compile('Fyrstu þrír dagarnir.*1 af 21 komið'))
    assert page.evaluate("document.querySelector('.q-prevs').compareDocumentPosition(document.querySelector('.qls:not(.q-prev .qls)')) & Node.DOCUMENT_POSITION_FOLLOWING")
    page.locator('.q-prev summary').click()
    expect(page.locator('.q-prev #ql-V04-1-01')).to_have_attribute('data-st', 'on')
    page.locator('#ql-V01-1-01 input').click()                                    # hakað við fyrir tvær vikur
    expect(page.locator('#ql-V01-1-01')).to_have_attribute('data-st', 'on')
    expect(page.locator('.q-prev')).to_have_attribute('open', '')                 # opið fyrra þrep helst opið þegar síðan teiknast upp
    assert stored(page, 'i01', 'V01-1-01')['sd'] == 14
    page.locator('#ql-X14-veidistangir input').click()                            # veiðitæki og vopn fá ekki stað sjálfkrafa
    r = stored(page, 'i14', 'X14-veidistangir'); assert (r['o'], r['pl']) == ('h', ''), r
    page.locator('#ql-X02-hveiti input').click()
    assert stored(page, 'i02', 'X02-hveiti')['sd'] == 14
    page.locator('#ql-X02-hveiti input').click()                                  # hak tekið af
    expect(page.locator('#ql-X02-hveiti')).to_have_attribute('data-st', 'off')
    r = stored(page, 'i02', 'X02-hveiti'); assert (r['o'], r['sd'], r['ov']) == ('n', None, 0), r
    ok('0.10: hak er merkingin „til“ á sömu færslu, birgðir bera dagana sem hakað er við, og lengra þrep sýnir þær að hluta')

    page.locator('.tabs-top a[data-view="til"]').click()                          # hökin standa annars staðar í kerfinu, og Til er á flipa í einfalda viðmótinu
    expect(page).to_have_url(re.compile('#til$')); expect(page.locator('.tabs-top a[aria-current="page"] span').first).to_have_text('Til')
    expect(page.locator('#til-V04-1-01')).to_be_visible(); expect(page.locator('#til-V01-1-01')).to_be_visible()
    page.goto(URL + '#listinn'); page.locator('#f-cat').select_option('1')
    expect(page.locator('#it-V01-1-01 [data-v="h"]')).to_have_attribute('aria-pressed', 'true')
    expect(page.locator('#it-V01-1-01 .qty')).to_have_text('Viðmið 168 L, hakað við fyrir 14 daga')
    page.goto(URL + '#yfirlit')                                                   # hak er mat en ekki talning: engir dagar í greiningunni
    expect(page.locator('#need-A-vatn .need-d')).to_have_text('óvíst')
    expect(page.locator('#need-A-vatn')).to_contain_text('Geymt vatn er ótalið')
    page.goto(URL + '#listinn'); page.locator('#f-cat').select_option('1')
    page.locator('#it-V01-1-01 [data-act="toggle"]').click(); commit(page, '#qp-V01-1-01-A', '24')   # talið magn tekur við
    page.goto(URL + '#gat')
    expect(page.locator('#ql-V01-1-01')).to_have_attribute('data-st', 'part')
    expect(page.locator('#ql-V01-1-01 .ql-s')).to_contain_text('24')
    page.locator('#ql-V01-1-01 input').click()                                    # hak breytir ekki töldu magni
    expect(page.locator('#toast')).to_have_text('Hér ræður talið magn. Breyttu því í listanum.')
    expect(page.locator('#ql-V01-1-01')).to_have_attribute('data-st', 'part'); expect(page.locator('#ql-V01-1-01 .ql-m')).to_be_visible()
    r = stored(page, 'i01', 'V01-1-01'); assert r['qp'] == {'A': 24} and r['q'] == 24, r
    page.locator('#ql-V01-1-01 [data-act="goto"]').click()
    expect(page).to_have_url(re.compile('#listinn$')); expect(page.locator('#it-V01-1-01')).to_be_visible()
    page.goto(URL + '#yfirlit')
    expect(page.locator('#need-A-vatn .need-d')).to_have_text('dagur 3')          # 24 L ÷ 12 L á dag: tveir heilir dagar, skortur á þriðja
    ok('0.10: hökin sjást í Til og Listanum, gefa enga daga í greiningunni, og talið magn ræður þar sem það er til')

    page.goto(URL + '#gat'); page.locator('[data-act="qlist"][data-v="taska"]').click()
    expect(page.locator('#h-qt')).to_have_text('Burðartaskan'); expect(page.locator('.ql')).to_have_count(12)
    expect(page.locator('#ql-X08-bakpoki .ql-q')).to_have_text('2 stk.')
    page.locator('[data-act="qlist"][data-v="bill"]').click()
    expect(page.locator('#h-qt')).to_have_text('Bíllinn'); expect(page.locator('.ql')).to_have_count(11)
    page.locator('[data-act="qlist"][data-v="yfir"]').click()                     # ein yfirferð tvisvar á ári í stað yfirferðardags á hverju atriði
    expect(page.locator('#h-qy')).to_have_text('Yfirferð tvisvar á ári'); expect(page.locator('[data-chg="qrv"]')).to_have_count(10)
    expect(page.locator('#rv-when')).to_have_text('Engin yfirferð skráð enn.')
    expect(page.locator('[data-act="rvdone"]')).to_be_disabled()
    for i in range(10): page.locator('[data-chg="qrv"]').nth(i).click()
    expect(page.locator('[data-act="qlist"][data-v="yfir"] .qchip-n')).to_have_text('10/10')
    expect(page.locator('[data-act="rvdone"]')).to_be_enabled()
    page.reload(); page.locator('[data-act="qlist"][data-v="yfir"]').click()
    expect(page.locator('[data-chg="qrv"]:checked')).to_have_count(10)            # hökin geymast milli heimsókna
    page.locator('[data-act="rvdone"]').click()
    expect(page.locator('#rv-when')).to_contain_text('Síðast farið yfir'); expect(page.locator('#rv-when')).to_contain_text('Næst í')
    expect(page.locator('[data-chg="qrv"]:checked')).to_have_count(0)
    rv = stored(page, 'meta', 'rv'); assert re.match(r'^\d{4}-\d{2}-\d{2}$', rv['d']) and rv['t'] == '', rv
    ok('0.10: burðartaskan, bíllinn og yfirferð tvisvar á ári: tíu línur, einn dagur skráður og hökin hreinsuð')

    page.goto(URL + '#meira')                                                     # allt kerfið er einum smelli frá, og valið geymist
    expect(page.locator('#mode-row [data-v="1"]')).to_have_attribute('aria-pressed', 'true')
    page.locator('#mode-row [data-v="0"]').click()
    expect(page.locator('.tabs-top a')).to_have_count(7)
    assert page.evaluate("[...document.querySelectorAll('.tabs-top a')].map(a => a.dataset.view)") == ['heim', 'til', 'listinn', 'yfirlit', 'rof', 'netid', 'meira']
    expect(page.locator('.tabs-top .tabn')).to_have_text('3')                     # vatnið, ljósið og veiðistangirnar: það sem hakað var við er talið á flipanum Til
    expect(page).to_have_url(re.compile('#heim$')); expect(page.locator('.brand')).to_have_attribute('href', '#heim')
    expect(page.locator('[data-act="hz"][data-v="3"]')).to_have_attribute('aria-pressed', 'true')    # allt kerfið á sitt þrep: þrír mánuðir, óháð gátlistunum
    expect(page.locator('.qdoor')).to_contain_text('Stutta leiðin')               # stutta leiðin er fremst á forsíðu alls kerfisins
    assert stored(page, 'meta', 'prefs')['sm'] == 0
    page.reload()
    expect(page.locator('.tabs-top a')).to_have_count(7)
    page.goto(URL + '#gat')                                                       # gátlistarnir eru áfram til í öllu kerfinu
    expect(page.locator('.lead h1')).to_have_text('Stutta leiðin'); expect(page.locator('.tabs-top a[aria-current="page"]')).to_have_count(0)
    page.goto(URL + '#heim'); page.locator('.qdoor [data-act="vmode"]').click()
    expect(page.locator('.tabs-top a')).to_have_count(5)
    assert page.evaluate("[...document.querySelectorAll('.tabs-top a')].map(a => a.dataset.view)") == ['gat', 'til', 'rof', 'bok', 'meira']
    expect(page).to_have_url(re.compile('#gat$'))
    expect(page.locator('[data-act="hz"][data-v="2"]')).to_have_attribute('aria-pressed', 'true')    # og gátlistarnir sitt: tvær vikur, þar sem frá var horfið
    pf = stored(page, 'meta', 'prefs'); assert pf['qz'] == 2 and 'hz' not in pf, pf
    for view in ['heim', 'til', 'listinn', 'yfirlit', 'netid', 'vetur']:          # hin svæðin opnast áfram af slóð
        page.goto(URL + '#' + view); expect(page.locator('main h1, main h2').first).to_be_visible()
    page.goto(URL + '#meira')
    expect(page.locator('.navl a[href="#heim"]')).to_contain_text('Forsíða alls kerfisins')
    ok('0.10: skipt milli einfalds viðmóts og alls kerfisins, valið geymist og öll svæði opnast áfram af slóð')

    page.goto(URL + '#bok')                                                       # bókin: ein skrá til prentunar, smíðuð úr sömu listum
    expect(page.locator('.lead h1')).to_have_text('Bókin')
    expect(page.locator('#bk-ad')).to_have_value('2'); expect(page.locator('#bk-ch')).to_have_value('2')
    expect(page.locator('#bk-m')).to_be_checked(); expect(page.locator('#bk-m')).to_be_enabled()
    expect(page.locator('[data-act="book"]')).to_have_count(11)
    with page.expect_download() as d: page.locator('[data-act="book"][data-v=""]').click()
    assert re.match(r'^vidbunadarbokin-\d{4}-\d{2}-\d{2}\.html$', d.value.suggested_filename), d.value.suggested_filename
    expect(page.locator('#toast')).to_have_text('Bókin er sótt. Opnaðu skrána og prentaðu.')
    book = OUT / 'vidbunadarbokin-prof.html'; d.value.save_as(book)
    html = book.read_text(encoding='utf-8')
    assert html.count('<section class="pg') == 16, html.count('<section class="pg')
    for needle in ['<title>Viðbúnaðarbókin, ', '@page{size:A4', 'print-color-adjust:exact', '@font-face', 'Tíu atriði fyrst', 'Þegar rafmagn fer', 'Fólkið okkar og fundarstaðir', 'Birgðirnar',
                   'Fyrstu þrír dagarnir', 'Tvær vikur', 'Þrír mánuðir', 'Ár og lengur', 'Burðartaskan', 'Bíllinn', 'Yfirferð tvisvar á ári', 'Vatn: aðferðir og takmörk', 'Lög í hnotskurn',
                   'Magnið er fyrir 4 manns: 2 fullorðna og 2 börn.', 'Neyðarnúmer: 112', 'Skrifið ekki PIN, lykilorð eða felustaði í bókina.', 'Fyllt box er komið, hálffyllt er komið að hluta.']:
        assert needle in html, needle
    assert 'class="box on"' in html and 'class="box part"' in html                # hökin fylgja: ljósið er komið, vatnið að hluta á móti 36 L
    assert not re.search(r'(src|href)\s*=\s*["\']?https?:', html) and 'url(http' not in html and '<script' not in html      # ekkert sótt af neti og engin forrit
    assert 'sýnd undir töflunni' not in html and 'sýnd í kerfinu' in html           # textinn vísar í kerfið þar sem hann vísaði í skjáinn
    bp = ctx.new_page(); watch(bp, 'K-bok'); bp.goto(book.as_uri())
    assert bp.evaluate("document.querySelectorAll('.pg').length") == 16
    assert bp.evaluate("[...document.querySelectorAll('.vb-p')].filter(e => getComputedStyle(e).backgroundImage === 'none').length") == 0     # hver mynd fylgir skránni
    assert bp.evaluate("[...document.querySelectorAll('use')].filter(u => !document.querySelector(u.getAttribute('href'))).length") == 0
    assert bp.evaluate("document.fonts.check('11pt \"Atkinson Hyperlegible Next\"')")
    assert bp.evaluate("document.querySelectorAll('.ten li').length") == 10 and bp.evaluate("document.querySelectorAll('.sm4 tbody tr').length") == 22
    assert bp.evaluate("document.querySelector('.ten li b').textContent") == '36 L'
    assert bp.evaluate("[...document.querySelectorAll('.sm4 tbody tr')][0].querySelectorAll('.sc b').length") == 4
    assert bp.evaluate("[...document.querySelectorAll('.sm4 tbody tr')][0].textContent").replace('\xa0', ' ').count('168 L') == 3
    assert bp.evaluate("document.querySelectorAll('.sm4 .sx').length") == 17                                                               # 15 vörur bætast við á tveimur vikum og ein á þremur mánuðum
    bp.close()
    ok('0.10: bókin er ein skrá á A4 með sextán blöðum, myndum, letri og hökum, og sækir ekkert af neti')

    commit(page, '#bk-ad', '1'); commit(page, '#bk-ch', '0')                       # prentað fyrir annað heimili: magnið fylgir fjöldanum en hökin ekki
    expect(page.locator('#bk-m')).to_be_disabled(); expect(page.locator('#bk-m')).not_to_be_checked()
    with page.expect_download() as d: page.locator('[data-act="book"][data-v="tiu"]').click()
    assert re.match(r'^gatlisti-tiu-\d{4}-\d{2}-\d{2}\.html$', d.value.suggested_filename)
    ten = pathlib.Path(d.value.path()).read_text(encoding='utf-8')
    assert ten.count('<section class="pg') == 1 and '<b>9 L</b>' in ten and 'class="box on"' not in ten and 'Vatnið er fyrir 1 mann í þrjá daga.' in ten
    with page.expect_download() as d: page.locator('[data-act="book"][data-v="t3"]').click()
    t3 = pathlib.Path(d.value.path()).read_text(encoding='utf-8')
    assert t3.count('<section class="pg') == 2 and 'Birgðir í 90 daga' in t3 and 'Fyrir 1 mann' in t3 and 'Einnota bleyjur' not in t3    # engin börn: engar barnalínur
    page.reload()
    expect(page.locator('#bk-ad')).to_have_value('2')                             # valið fyrir prentun breytir ekki skráðum hópi
    page.goto(URL + '#gat'); page.locator('[data-act="qlist"][data-v="threp"]').click()
    with page.expect_download() as d: page.locator('.q-foot [data-act="book"]').click()
    assert re.match(r'^gatlisti-t2-', d.value.suggested_filename)
    ok('0.10: stök blöð og bók fyrir annað heimili: magnið fylgir fjöldanum, hökin fylgja aðeins eigin hópi')
    ctx.close()

    ctx = browser.new_context(viewport={'width': 390, 'height': 844}, locale='is-IS', device_scale_factor=2)
    page = ctx.new_page(); watch(page, 'K-simi')
    page.goto(URL)
    expect(page.locator('.tabs-bottom a')).to_have_text(['Gátlistar', 'Til', 'Rof', 'Bókin', 'Meira'])
    commit(page, '#q-ad', '9'); commit(page, '#q-ch', '4'); page.locator('#q-ch').blur()
    expect(page.locator('.q-lead')).to_contain_text('Magnið er fyrir 13 manns.')
    assert len(set(page.evaluate("[...document.querySelectorAll('.qchip')].map(e => e.offsetTop)"))) == 1      # listarnir fjórir í einni röð á síma
    expect(page.locator('#ql-V01-1-01 .ql-q')).to_have_text('117 L')
    page.locator('#ql-V01-1-01 input').click()
    for hz in ['1', '2', '3', '4']:
        page.locator('[data-act="hz"][data-v="%s"]' % hz).click()
        for kind in ['threp', 'taska', 'bill', 'yfir']:
            page.locator('[data-act="qlist"][data-v="%s"]' % kind).click()
            sw = page.evaluate('document.documentElement.scrollWidth'); cw = page.evaluate('document.documentElement.clientWidth')
            assert sw <= cw + 1, 'gátlistar á síma flæða til hliðar: þrep %s, %s (%d > %d)' % (hz, kind, sw, cw)
    for view in ['bok', 'til', 'rof', 'meira']:
        page.goto(URL + '#' + view); page.wait_for_timeout(100)
        sw = page.evaluate('document.documentElement.scrollWidth'); cw = page.evaluate('document.documentElement.clientWidth')
        assert sw <= cw + 1, 'einfalda viðmótið á síma flæðir til hliðar: %s (%d > %d)' % (view, sw, cw)
    page.goto(URL + '#gat'); page.locator('[data-act="qlist"][data-v="threp"]').click(); page.screenshot(path=str(OUT / 'simi-einfalt-gat.png'))
    ok('0.10: einfalda viðmótið á síma: fimm flipar, listarnir í einni röð og engin hliðarskrun')
    ctx.close()

