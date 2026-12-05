    # ---------- M. Útgáfa 0.12: fyrsta uppsetning heimilis, eitt næsta verk, fyrirvarar á blaði og eldri gögn ----------
    def docs_of(page):
        return json.loads(page.evaluate("localStorage.getItem('vb.cache.v1')"))['docs']

    # OP-03: nýtt heimili á síma. Tveir fullorðnir og tvö ung börn, staðir A og B, 90 dagar. Ekkert rafmagn á B; vatn og hiti þar óstaðfest.
    ctx = browser.new_context(viewport={'width': 390, 'height': 844}, locale='is-IS', device_scale_factor=2)
    page = ctx.new_page(); watch(page, 'M-OP03')
    page.goto(URL)
    expect(page.locator('.q-setup h2')).to_have_text('Virkja mitt viðbúnaðarkerfi')
    expect(page.locator('.nexttask')).to_have_count(0)                                                        # nýtt tæki: ekkert verk fyrr en eitthvað er skráð
    page.screenshot(path=str(OUT / 'm-uppsetning-0-nytt.png'))
    page.locator('.q-setup [data-act="sustart"]').click()
    expect(page.locator('main h1')).to_have_text('Hverja eruð þið að undirbúa?'); assert page.evaluate('location.hash') == '#byrja'
    expect(page.locator('.su-sos a[href="#rof"]')).to_have_count(1)                                          # aðgerðablaðið er einum smelli frá á hverju skrefi
    commit(page, '#su-ad', '2'); commit(page, '#su-y', '2')
    page.locator('.su-nav [data-act="sustep"][data-v="1"]').click()
    expect(page.locator('main h1')).to_have_text('Hvar dveljið þið?'); expect(page.locator('.su-sos a[href="#rof"]')).to_have_count(1)
    page.locator('[data-act="suset"][data-f="b"][data-v="y"]').click()
    page.locator('[data-act="pq"][data-id="A"][data-q="ow"][data-v="p"]').click()
    page.locator('[data-act="pq"][data-id="B"][data-q="oe"][data-v="n"]').click()
    for q in ['ow', 'oh']:                                                                                     # óstaðfest er „Veit ekki“
        expect(page.locator('[data-act="pq"][data-id="B"][data-q="%s"][data-v=""]' % q)).to_have_attribute('aria-pressed', 'true')
    page.screenshot(path=str(OUT / 'm-uppsetning-2-hvar.png'), full_page=True)
    page.locator('.su-nav [data-act="sustep"][data-v="2"]').click()
    expect(page.locator('main h1')).to_have_text('Hve langt tímabil?')
    page.locator('[data-act="suset"][data-f="tier"][data-v="3"]').click()
    expect(page.locator('[data-act="suset"][data-f="tier"][data-v="3"]')).to_have_attribute('aria-pressed', 'true')
    expect(page.locator('[data-act="suset"][data-f="tier"][data-v="3"]')).to_contain_text('90 dagar')
    page.locator('.su-nav [data-act="sudone"]').click()
    expect(page.locator('main h1')).to_have_text('Fyrsta áætlunin')
    expect(page.locator('#su-sent')).to_have_text('2 fullorðnir og 2 ung börn · A og B · þrír mánuðir.')
    expect(page.locator('.nexttask .nt-t')).to_have_text('Staðfestu hvaða vatn er aðgengilegt á B þegar rafmagn fer.')   # leiðir til athugunar á B
    expect(page.locator('.nexttask')).to_contain_text('Það bætir engu við birgðir eða getu staðarins í greiningunni.')
    expect(page.locator('.nexttask')).not_to_contain_text('á eftir')                                           # eitt verk í senn, enginn bunki
    page.screenshot(path=str(OUT / 'm-uppsetning-3-aaetlun.png'), full_page=True)
    page.locator('.navb[data-v="5"]').click()
    expect(page.locator('main h1')).to_have_text('Hverjir eru hvar?')
    for f in ['sp', 'gs']:                                                                                     # skipting og gestir óákveðin
        expect(page.locator('[data-act="suset"][data-f="%s"][data-v=""]' % f)).to_have_attribute('aria-pressed', 'true')
    expect(page.locator('main')).to_contain_text('Óákveðin skipting er gild staða: enginn er talinn á tveimur stöðum í einu.')
    d = docs_of(page)
    assert d['meta']['hh'].get('rs') is None and not d['meta']['hh'].get('ri'), 'óákveðnir gestir bæta engu við'
    assert d['meta']['pl.B'].get('ow', '') == '' and d['meta']['pl.B'].get('oh', '') == '' and d['meta']['pl.B'].get('vd') is None, 'B fær enga staðfesta getu'
    assert not any(v for k, v in d.items() if re.match(r'i\d\d$', k)), 'uppsetningin skráir ekkert á atriði'
    page.goto(URL + '#gat')
    expect(page.locator('h3.q-h')).to_have_text(['Birgðir í 90 daga', 'Búnaður og ráðstafanir'])
    expect(page.locator('#ql-X09-einnotableyjur')).to_have_count(1)                                            # barnalína á 90 daga listanum
    expect(page.locator('#ql-X02-hveiti')).to_contain_text('40 kg')                                            # fyrir fjögur: ekki tvöfalt þótt dvalið sé á A og B
    expect(page.locator('#ql-V01-1-01')).to_contain_text('168 L')
    expect(page.locator('#q-asm')).to_contain_text('Forsendur: 2 fullorðnir og 2 ung börn · A og B · þrír mánuðir.')
    page.screenshot(path=str(OUT / 'm-uppsetning-4-listinn.png'))
    page.locator('.nexttask [data-act="pq"][data-v="e"]').click()                                              # svarað beint af spjaldinu
    expect(page.locator('#toast')).to_have_text('Svarið er skráð.')
    expect(page.locator('.nexttask .nt-t')).to_have_text('Prófaðu vatnið á B án rafmagns.')
    page.locator('.nexttask [data-act="tskip"]').click()                                                       # sleppt í bili: næsta verk tekur við
    expect(page.locator('.nexttask .nt-t')).to_have_text('Staðfestu hvaða hiti er heima þegar rafmagn fer.')
    page.goto(URL + '#netid')
    expect(page.locator('[data-act="pq"][data-id="B"][data-q="ow"][data-v="e"]')).to_have_attribute('aria-pressed', 'true')   # sama svar í Hópi
    expect(page.locator('[data-act="pq"][data-id="B"][data-q="oe"][data-v="n"]')).to_have_attribute('aria-pressed', 'true')
    assert page.evaluate('document.documentElement.scrollWidth <= document.documentElement.clientWidth + 1')
    ok('0.12 (OP-03): nýtt heimili á síma: 90 dagar og barnalína, óákveðin skipting og gestir hækka ekkert, B fær enga staðfesta getu og næsta verk er athugun á B')
    ctx.close()

    # OP-10: aðgerðablaðið innan úr hálfkláraðri uppsetningu. Svörin bíða óbreytt.
    ctx = browser.new_context(viewport={'width': 1280, 'height': 900}, locale='is-IS')
    page = ctx.new_page(); watch(page, 'M-OP10')
    page.goto(URL); page.locator('.q-setup [data-act="sustart"]').click()
    commit(page, '#su-ad', '3'); commit(page, '#su-u', '1')
    page.locator('.su-nav [data-act="sustep"][data-v="1"]').click()
    page.locator('[data-act="suset"][data-f="b"][data-v="n"]').click()
    page.locator('.su-sos a[href="#rof"]').click()
    expect(page.locator('main h1').first).to_have_text('Þegar rafmagn fer')
    expect(page.locator('.su-wait')).to_contain_text('Uppsetningin bíður og svörin eru vistuð.')
    page.go_back()
    expect(page.locator('main h1')).to_have_text('Hvar dveljið þið?')
    expect(page.locator('[data-act="suset"][data-f="b"][data-v="n"]')).to_have_attribute('aria-pressed', 'true')
    page.locator('.su-prog [data-act="sustep"][data-v="0"]').click()
    expect(page.locator('#su-ad')).to_have_value('3'); expect(page.locator('#su-u')).to_have_value('1')
    page.goto(URL + '#gat'); expect(page.locator('#q-asm')).to_contain_text('Uppsetningin bíður og svörin eru vistuð.')
    ok('0.12 (OP-10): aðgerðablaðið opnast úr miðri uppsetningu án þess að ljúka henni, og svörin bíða óbreytt')
    ctx.close()

    # OP-04: hálfkláruð uppsetning opnuð aftur án nets úr skránni sjálfri. Vistun bregst á miðri leið: viðvörun og afrit með svarinu.
    ctx = browser.new_context(viewport={'width': 390, 'height': 844}, locale='is-IS', accept_downloads=True)
    page = ctx.new_page(); watch(page, 'M-OP04')
    page.goto(URL); page.locator('.q-setup [data-act="sustart"]').click()
    commit(page, '#su-ad', '2'); commit(page, '#su-e', '1')
    page.locator('.su-nav [data-act="sustep"][data-v="1"]').click()
    page.locator('[data-act="suset"][data-f="b"][data-v="y"]').click()
    commit(page, '#su-pb', 'Sumarbústaður')
    page.close(); ctx.set_offline(True)
    page = ctx.new_page(); watch(page, 'M-OP04-aftur'); net = []
    page.on('request', lambda r: net.append(r.url) if not r.url.startswith(('file:', 'data:', 'blob:')) else None)
    page.goto(URL)
    expect(page.locator('#q-asm')).to_contain_text('Uppsetningin bíður og svörin eru vistuð.')
    page.locator('#q-asm a[href="#byrja"]').click()
    expect(page.locator('main h1')).to_have_text('Hvar dveljið þið?')
    expect(page.locator('#su-pb')).to_have_value('Sumarbústaður')
    expect(page.locator('[data-act="suset"][data-f="b"][data-v="y"]')).to_have_attribute('aria-pressed', 'true')
    page.evaluate("(() => { window.__si = Storage.prototype.setItem; Storage.prototype.setItem = function () { throw new DOMException('full', 'QuotaExceededError'); }; })()")
    page.locator('[data-act="suset"][data-f="gs"][data-v="n"]').click() if page.locator('[data-act="suset"][data-f="gs"]').count() else page.locator('[data-act="suset"][data-f="b"][data-v=""]').click()
    expect(page.locator('#savefail')).to_be_visible(); expect(page.locator('#sync')).to_have_text('Breyting óvistuð')
    with page.expect_download() as dl: page.locator('#savefail [data-act="backupnow"]').click()
    saved = json.loads(pathlib.Path(dl.value.path()).read_text(encoding='utf-8'))['docs']['meta']
    assert saved['setup']['b'] == '' and saved['setup']['ag']['e'] == 1 and saved['pl.B']['n'] == 'Sumarbústaður', saved['setup']   # síðasta svarið er í afritinu
    assert json.loads(page.evaluate("window.__si.call(localStorage, 'x', 'y') || localStorage.getItem('vb.cache.v1')"))['docs']['meta']['setup']['b'] == 'y', 'tækið geymdi það ekki'
    assert net == [], net                                                                                      # ekkert sótt á net
    ok('0.12 (OP-04): hálfkláruð uppsetning opnast aftur án nets með vistuðu svörunum, og þegar vistun bregst sést villan og afritið geymir svarið')
    ctx.close()

    # OP-04: eldri notandi. Gögn úr 0.11 opnast í sinni stöðu: hökin, fjöldinn og staðurinn haldast, og uppsetningin er boðin en ekki þvinguð.
    OLD11 = (ROOT / 'test/fixtures/eldri_0_11.json').read_text(encoding='utf-8')
    ctx = browser.new_context(viewport={'width': 1280, 'height': 900}, locale='is-IS')
    page = ctx.new_page(); watch(page, 'M-eldri')
    page.goto(URL); page.evaluate("s => localStorage.setItem('vb.cache.v1', s)", OLD11); page.reload()
    expect(page.locator('#ql-V04-1-01')).to_have_attribute('data-st', 'on'); expect(page.locator('#ql-V07-1-01')).to_have_attribute('data-st', 'on')
    expect(page.locator('.q-setup')).to_have_count(0)
    expect(page.locator('#q-asm')).to_contain_text('Staðir, tímabil og þarfir heimilisins:')
    expect(page.locator('.nexttask')).to_be_visible()
    assert page.evaluate('location.hash') in ('', '#gat')
    assert page.locator('.nexttask').get_attribute('data-task') == 'it:V02-1-01'                              # fyrsta af tíu sem er ekki komið
    page.goto(URL + '#netid'); expect(page.locator('#pn-B')).to_have_value('Sumarhús')
    assert 'setup' not in docs_of(page)['meta'], 'engin uppsetning skráð án þess að notandinn biðji um hana'
    ok('0.12 (OP-04): gögn úr 0.11 opnast í sinni stöðu: hök, fjöldi og staður haldast, og uppsetningin er boðin en ekki þvinguð')
    ctx.close()

    # OP-02, appið: texti V04-1-01 breytist í nýrri efnisútgáfu. Eldra hak helst og breytingin býr ekki til staðfestingu á rafhlöðum.
    src = (ROOT / 'dist/standalone.html').read_text(encoding='utf-8')
    assert src.count('Höfuðljós eða vasaljós og réttar rafhlöður') == 1 and src.count('"v":"2026-12-05.1"') == 1
    (OUT / 'efnisbreyting.html').write_text(src.replace('Höfuðljós eða vasaljós og réttar rafhlöður', 'Höfuðljós eða vasaljós, og rafhlöður sem passa')
                                            .replace('"v":"2026-12-05.1"', '"v":"2026-12-05.2-prof"'), encoding='utf-8')
    URL2 = (OUT / 'efnisbreyting.html').as_uri()
    ctx = browser.new_context(viewport={'width': 1280, 'height': 900}, locale='is-IS')
    page = ctx.new_page(); watch(page, 'M-OP02')
    page.goto(URL); commit(page, '#q-ad', '2'); commit(page, '#q-ch', '0'); page.locator('#q-ch').blur()
    page.locator('#ql-V04-1-01 input').click(); expect(page.locator('#ql-V04-1-01')).to_have_attribute('data-st', 'on')
    before = docs_of(page)['i04']['V04-1-01']
    assert before['o'] == 'h' and before['p'] == 'n', before
    page.goto(URL2)
    expect(page.locator('#ql-V04-1-01 .ql-n')).to_have_text('Höfuðljós eða vasaljós, og rafhlöður sem passa')
    expect(page.locator('#ql-V04-1-01')).to_have_attribute('data-st', 'on')                                      # eldra hak helst
    page.wait_for_timeout(300)
    assert docs_of(page)['i04']['V04-1-01'] == before, 'orðalagsbreyting skrifar ekkert á færsluna, og engin staðfesting verður til'
    page.goto(URL2 + '#meira'); expect(page.locator('#ver')).to_contain_text('Efnisútgáfa 2026-12-05.2-prof.')
    ok('0.12 (OP-02): ný efnisútgáfa breytir texta V04-1-01; eldra hak helst og færslan er óbreytt, svo engin staðfesting verður til')
    ctx.close()

    # Listauppskriftin til vefsins og blöð bókarinnar: sömu auðkenni, sama efnisútgáfa og fyrirvararnir orðréttir.
    vef = OUT / 'vefur'
    r = subprocess.run(['node', str(ROOT / 'scripts/export_web.js'), str(vef), 'próf'], capture_output=True, text=True)
    assert r.returncode == 0, r.stderr
    ctx = browser.new_context(viewport={'width': 1280, 'height': 900}, locale='is-IS', accept_downloads=True)
    page = ctx.new_page(); watch(page, 'M-samsvorun')
    page.goto(URL); commit(page, '#q-ad', '2'); commit(page, '#q-ch', '2'); page.locator('#q-ch').blur()
    page.goto(URL + '#bok')
    with page.expect_download() as dl: page.locator('[data-act="book"][data-v="t1"]').click()
    t1 = OUT / 'blad-3-dagar.html'; t1.write_text(pathlib.Path(dl.value.path()).read_text(encoding='utf-8'), encoding='utf-8')
    r = subprocess.run([sys.executable, '-I', str(ROOT / 'scripts/profa_samsvorun.py'), str(vef / 'uppskrift_3-dagar.json'), str(t1), '--born'], capture_output=True, text=True)
    assert r.returncode == 0 and 'Stenst.' in r.stdout, r.stdout
    h = t1.read_text(encoding='utf-8')
    assert 'data-efni="2026-12-05.1"' in h and h.count('data-fv=') == 15 and '<h2>Fyrirvarar</h2>' in h
    with page.expect_download() as dl: page.locator('[data-act="book"][data-v="tiu"]').click()
    tiu = pathlib.Path(dl.value.path()).read_text(encoding='utf-8'); i = tiu.find('data-id="V04-1-01"')
    assert i > 0 and 'Geyma lausar rafhlöður þar sem börn ná ekki til.' in tiu[i:tiu.find('</li>', i)]           # á blaðinu „Tíu atriði fyrst“ stendur fyrirvarinn í línunni
    with page.expect_download() as dl: page.locator('[data-act="book"][data-v="taska"]').click()
    tb = pathlib.Path(dl.value.path()).read_text(encoding='utf-8'); i = tb.find('data-id="X08-brusar"')
    assert i > 0 and 'Aðeins brúsar sem eru gerðir fyrir eldsneytið.' in tb[i:tb.find('</li>', i)]
    ok('0.12: þriggja daga blaðið stenst samsvörunarprófið við listauppskriftina til vefsins: auðkenni, efnisútgáfa og fyrirvarar orðréttir')
    ctx.close()

    # Þarfir heimilisins bæta línum á listann og taka þær aftur. Hópur heldur svörum uppsetningarinnar þegar staðnum er breytt.
    ctx = full_context(viewport={'width': 1280, 'height': 900}, locale='is-IS')
    page = ctx.new_page(); watch(page, 'M-tharfir')
    page.goto(URL + '#byrja')
    expect(page.locator('main h1')).to_have_text('Hverja eruð þið að undirbúa?')
    commit(page, '#su-ad', '2')
    page.locator('.su-nav [data-act="sustep"][data-v="1"]').click()
    page.locator('[data-act="suset"][data-f="b"][data-v="y"]').click()
    page.locator('[data-act="pq"][data-id="B"][data-q="oh"][data-v="p"]').click()
    page.locator('.su-more summary').first.click()
    page.locator('#su-ty-B').select_option('sum'); commit(page, '#su-sl-B', '6'); page.locator('#su-ac-B').select_option('y')
    page.locator('.su-nav [data-act="sustep"][data-v="2"]').click(); page.locator('.su-nav [data-act="sudone"]').click()
    page.locator('.navb[data-v="4"]').click()
    expect(page.locator('main h1')).to_have_text('Hvað þarf að ganga upp?')
    page.locator('[data-act="sutog"][data-f="nd"][data-v="dyr"]').click(); page.locator('[data-act="sutog"][data-f="nd"][data-v="kael"]').click()
    page.goto(URL + '#gat')
    expect(page.locator('h3.q-h').first).to_have_text('Fyrir ykkar heimili')
    for iid in ['X02-1-02', 'X04-laekningataeki', 'V05-2-01', 'X05-lyfjakaelimaelir']:
        expect(page.locator('#ql-' + iid)).to_have_count(1)
    page.goto(URL + '#byrja'); page.locator('.navb[data-v="4"]').click() if page.locator('.navb[data-v="4"]').count() else None
    page.locator('[data-act="sutog"][data-f="nd"][data-v="dyr"]').click()
    page.goto(URL + '#gat'); expect(page.locator('#ql-X02-1-02')).to_have_count(0); expect(page.locator('#ql-V05-2-01')).to_have_count(1)
    page.goto(URL + '#netid')
    commit(page, '#pt-B', 'Lykill hjá nágranna')
    b = docs_of(page)['meta']['pl.B']
    assert b['nt'] == 'Lykill hjá nágranna' and b['oh'] == 'p' and b['ty'] == 'sum' and b['sl'] == 6 and b['ac'] == 'y' and b['dv'] == 1, b
    ok('0.12: þarfir bæta línum á listann og taka þær aftur, og Hópur heldur svörum uppsetningarinnar þegar staðnum er breytt')
    ctx.close()

    # Samvinnufrumgerðin: tilbúin heimili, ekkert sent. A, B og sá sem er utan hóps sjá hvert sitt, og heildin helst.
    ctx = browser.new_context(viewport={'width': 1280, 'height': 900}, locale='is-IS')
    page = ctx.new_page(); watch(page, 'M-samvinna'); net = []
    page.on('request', lambda r: net.append(r.url) if not r.url.startswith(('file:', 'data:')) else None)
    page.goto((ROOT / 'dist/samvinna.html').as_uri())
    expect(page.locator('.proto')).to_contain_text('Frumgerð á þessu tæki, með tilbúnum heimilum')
    def vals(who):
        return page.evaluate("w => Object.fromEntries([...document.querySelectorAll('[aria-label=\"Það sem ' + w + ' sér\"] dl.vals dt')].map(dt => [dt.textContent, dt.nextElementSibling.textContent]))", who)
    page.locator('#next').click()                                                                            # tilboð
    assert vals('Heimili B')['Skilyrt aðgengi frá hópi'] == '0 stk.' and vals('Heimili B')['Möguleiki, óstaðfest'] == '10 stk.'
    page.locator('#next').click()                                                                            # samþykkt, leiðin opin
    assert vals('Heimili A') == {'Eigið': '40 stk.', 'Þar af frátekið fyrir aðra': '10 stk.', 'Laust til eigin nota': '30 stk.'}, vals('Heimili A')
    assert vals('Heimili B')['Skilyrt aðgengi frá hópi'] == '10 stk.' and '40' not in page.locator('[aria-label="Það sem Heimili B sér"]').inner_text()
    expect(page.locator('[aria-label="Það sem Heimili C sér"]')).to_contain_text('Engar upplýsingar um hópinn')
    expect(page.locator('.audit b')).to_have_text('40 stk.')
    page.locator('#next').click()                                                                            # leiðin lokast
    assert vals('Heimili B')['Skilyrt aðgengi frá hópi'] == '0 stk.' and vals('Heimili B')['Leiðin lokuð, ekki aðgengilegt'] == '10 stk.'
    page.locator('#next').click()                                                                            # afhent
    assert vals('Heimili A')['Eigið'] == '30 stk.' and vals('Heimili B')['Eigið'] == '10 stk.'; expect(page.locator('.audit b')).to_have_text('40 stk.')
    page.locator('#next').click(); expect(page.locator('.res .msg.ok').first).to_contain_text('hunsuð')       # send aftur: ekkert breytist
    assert vals('Heimili A')['Eigið'] == '30 stk.'
    page.locator('.tab', has_text='Æð').click(); page.locator('[data-a="draft"]').click()
    expect(page.locator('pre.pv')).to_have_text('Tegund: Þjónusta, tilboð\nLýsing: Smáviðgerðir á heimili\nMagn eða tími: 2 klst.\nSvæði: Höfuðborgarsvæðið\nSkilmálar: Skipti eftir samkomulagi')
    expect(page.locator('button', has_text='Afhenda Æð')).to_be_disabled()
    page.locator('[data-a="cancel"]').click(); expect(page.locator('.msg.ok')).to_contain_text('ekkert var stofnað')
    assert net == [], net
    ok('0.12: samvinnufrumgerðin sýnir A, B og þann sem er utan hóps hvert sitt, heildin helst 40 og ekkert er sent')
    ctx.close()

