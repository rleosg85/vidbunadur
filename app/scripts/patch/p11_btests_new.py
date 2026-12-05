    # ---------- L. Útgáfa 0.11: kerfið hjá þeim sem fá það deilt. Bókin á skjánum, gestir án einkasvæðis og án niðurhals ----------
    def shadow(page, js):
        return page.evaluate("() => { var r = document.querySelector('#bookview .bv-host').shadowRoot; return (" + js + "); }")
    GUEST = "window.claude = { use: function () { return Promise.resolve(null); } };"                       # opnað af deilitengli: ekkert einkasvæði, enginn notandi, ekkert niðurhal
    VIEWER = MOCK.replace("var user = { id: function () { return Promise.resolve('u_test'); } };",          # boðinn gestur sem fær aðeins að skoða
                          "var user = { id: function () { return Promise.resolve('u_test'); }, can: function (n) { (window.__can = window.__can || []).push(n); return Promise.resolve(window.__may); } };")
    assert VIEWER != MOCK
    DENY = MOCK.replace("set: function (data) { store.writes.push(['set', id, Object.keys(data.r).length]); store.docs[full] = JSON.parse(JSON.stringify(data)); store.notify(); return Promise.resolve(); },",
                        "set: function (data) { store.writes.push(['set', id, 'hafnað']); return Promise.reject({ code: 'invalid_argument', message: 'write below the minimum level' }); },")
    assert DENY != MOCK
    DENY_OWNER = DENY.replace("var user = { id: function () { return Promise.resolve('u_test'); } };", "var user = { id: function () { return Promise.resolve('u_test'); }, can: function () { return Promise.resolve(true); } };")
    assert DENY_OWNER != DENY
    NOSAVE = MOCK.replace("var downloads = { save: function (req) { window.__downloads.push({ filename: req.filename, text: String(req.data) }); return Promise.resolve({ status: 'saved' }); } };",
                          "var downloads = { save: function (req) { window.__downloads.push({ filename: req.filename, denied: 1 }); return Promise.reject({ code: 'unavailable', message: 'saves unusable in this view' }); } };")
    assert NOSAVE != MOCK

    ctx = browser.new_context(viewport={'width': 1280, 'height': 900}, locale='is-IS', accept_downloads=True)
    page = ctx.new_page(); watch(page, 'L')
    page.goto(URL)
    expect(page.locator('.q-lead')).to_contain_text('Gátlistar heimilisins fyrir rof á rafmagni, vatni og aðföngum, frá þremur dögum til heils árs.')   # fyrsta heimsókn: hvað þetta er
    expect(page.locator('.q-hh')).to_contain_text('Það sem þú skráir er vistað hjá þér, og aðrir sem opna síðuna sjá það ekki.')
    commit(page, '#q-ad', '2'); commit(page, '#q-ch', '2'); page.locator('#q-ch').blur()
    expect(page.locator('.q-lead')).not_to_contain_text('Gátlistar heimilisins')                              # og ekki lengur þegar fjöldinn er kominn
    page.locator('#ql-V01-1-01 input').click()
    page.goto(URL + '#bok')
    expect(page.locator('#h-bs')).to_have_text('Sækja eða skoða')
    expect(page.locator('[data-act="book"]')).to_have_count(11); expect(page.locator('[data-act="bookview"]')).to_have_count(1)
    page.locator('[data-act="bookview"]').click()                                                            # bókin á skjánum: sömu sextán blöð og í skránni
    expect(page.locator('#bookview')).to_be_visible()
    expect(page.locator('#bookview')).to_have_attribute('role', 'dialog'); expect(page.locator('#bookview')).to_have_attribute('aria-modal', 'true')
    expect(page.locator('#bookview .bv-t')).to_have_text('Viðbúnaðarbókin')
    expect(page.locator('#bookview .bv-n')).to_have_text('Svona prentast þetta á A4. Til að prenta er skráin sótt.')
    expect(page.locator('#bookview [data-act="bookclose"]')).to_be_focused()
    assert shadow(page, "r.querySelectorAll('.pg').length") == 16
    assert shadow(page, "r.querySelectorAll('.ten li').length") == 10 and shadow(page, "r.querySelector('.ten li b').textContent") == '36 L'
    assert shadow(page, "r.querySelectorAll('.box.on').length") >= 1                                         # hökin fylgja
    assert shadow(page, "[...r.querySelectorAll('.vb-p')].filter(e => getComputedStyle(e).backgroundImage === 'none').length") == 0
    assert shadow(page, "[...r.querySelectorAll('use')].filter(u => !r.querySelector(u.getAttribute('href'))).length") == 0
    assert shadow(page, "r.querySelector('.bar') === null")                                                  # prenthnappur skrárinnar á ekki heima á skjánum
    assert shadow(page, "getComputedStyle(r.querySelector('.bkroot')).color") == 'rgb(17, 17, 17)'           # litir kerfisins leka ekki inn í blöðin
    assert page.evaluate("getComputedStyle(document.querySelector('.lead h1')).fontSize") != shadow(page, "getComputedStyle(r.querySelector('h1')).fontSize")   # og stílar bókarinnar ekki út
    assert page.evaluate("document.documentElement.classList.contains('bv-open')")
    expect(page.locator('#bookview [data-act="bookzoom"]')).to_be_hidden()                                   # blaðið kemst fyrir á tölvuskjá
    page.keyboard.press('Tab'); expect(page.locator('#bookview .bv-scroll')).to_be_focused()                 # Tab fer ekki út fyrir bókina
    page.keyboard.press('Tab'); expect(page.locator('#bookview [data-act="bookclose"]')).to_be_focused()
    page.keyboard.press('Shift+Tab'); expect(page.locator('#bookview .bv-scroll')).to_be_focused()
    page.keyboard.press('Escape')
    expect(page.locator('#bookview')).to_have_count(0); expect(page.locator('[data-act="bookview"]')).to_be_focused()
    assert not page.evaluate("document.documentElement.classList.contains('bv-open')")
    page.locator('[data-act="bookview"]').click(); page.locator('#bookview [data-act="bookclose"]').click()
    expect(page.locator('#bookview')).to_have_count(0)
    with page.expect_download() as d: page.locator('[data-act="book"][data-v=""]').click()                   # og skráin er óbreytt
    html = pathlib.Path(d.value.path()).read_text(encoding='utf-8')
    assert html.count('<section class="pg') == 16 and 'onclick="window.print()"' in html and '@font-face' in html and 'úr Viðbúnaðarkerfinu 0.11.' in html
    ok('0.11: bókin opnast á skjánum í lokuðu tré, með hökum, myndum og lyklaborði, og skráin er óbreytt')
    ctx.close()

    ctx = browser.new_context(viewport={'width': 390, 'height': 844}, locale='is-IS', device_scale_factor=2)   # gestur á deilitengli, í síma
    ctx.add_init_script(GUEST)
    page = ctx.new_page(); watch(page, 'L-gestur')
    page.goto(URL)
    expect(page.locator('#sync')).to_have_text('Vistað á þessu tæki')
    commit(page, '#q-ad', '1'); commit(page, '#q-ch', '0'); page.locator('#q-ch').blur()
    page.locator('#ql-V04-1-01 input').click()
    expect(page.locator('#ql-V04-1-01')).to_have_attribute('data-st', 'on')
    expect(page.locator('#sync')).to_have_text('Vistað á þessu tæki')                                         # engin villa: gögnin eru á tækinu
    expect(page.locator('.q-foot [data-act="bookview"]')).to_have_text('Skoða þennan lista á skjánum')
    expect(page.locator('.q-foot [data-act="book"]')).to_have_count(0)
    page.locator('.q-foot [data-act="bookview"]').click()
    expect(page.locator('#bookview .bv-t')).to_have_text('Fyrstu þrír dagarnir')
    expect(page.locator('#bookview .bv-n')).to_have_text('Svona prentast þetta á A4. Niðurhal er ekki í boði í þessari heimsókn.')
    assert shadow(page, "r.querySelectorAll('.pg').length") == 1 and shadow(page, "r.querySelectorAll('.box.on').length") == 1
    zoom = float(shadow(page, "r.querySelector('.bkroot').style.zoom")); assert 0.4 < zoom < 0.5, zoom       # blaðið fellt að skjánum
    assert page.evaluate("document.querySelector('#bookview .bv-scroll').scrollWidth <= document.querySelector('#bookview .bv-scroll').clientWidth")
    page.locator('#bookview [data-act="bookzoom"]').click()                                                  # full stærð, skrunað til hliðar
    assert float(shadow(page, "r.querySelector('.bkroot').style.zoom")) == 1
    expect(page.locator('#bookview [data-act="bookzoom"]')).to_have_text('Fella að skjá'); expect(page.locator('#bookview [data-act="bookzoom"]')).to_have_attribute('aria-pressed', 'true')
    assert page.evaluate("document.querySelector('#bookview .bv-scroll').scrollWidth > document.querySelector('#bookview .bv-scroll').clientWidth")
    assert page.evaluate('document.documentElement.scrollWidth <= document.documentElement.clientWidth + 1')  # síðan sjálf flæðir ekki
    page.locator('#bookview [data-act="bookclose"]').click()
    page.goto(URL + '#bok')
    expect(page.locator('#h-bs')).to_have_text('Skoða'); expect(page.locator('#bk-nodl')).to_contain_text('gestum sem opna síðuna af deilitengli')
    expect(page.locator('[data-act="book"]')).to_have_count(0); expect(page.locator('[data-act="bookview"]')).to_have_count(11)
    expect(page.locator('.lead')).not_to_contain_text('sótt sem ein skrá')
    page.locator('[data-act="bookview"][data-v=""]').click()
    assert shadow(page, "r.querySelectorAll('.pg').length") == 16
    page.screenshot(path=str(OUT / 'simi-gestur-bokin.png'))
    page.keyboard.press('Escape')
    page.goto(URL + '#meira')
    expect(page.locator('main')).to_contain_text('Þessi heimsókn hefur ekki einkasvæði. Það á við um þá sem opna síðuna af deilitengli')
    expect(page.locator('main')).to_contain_text('Aðrir sem opna síðuna sjá það ekki.')
    page.reload(); page.goto(URL + '#gat')
    expect(page.locator('#ql-V04-1-01')).to_have_attribute('data-st', 'on')                                   # hakið lifir á tækinu milli heimsókna
    ok('0.11: gestur á deilitengli: engin villa, gögnin á tækinu, og bókin og listarnir opnast á skjánum þar sem niðurhal er ekki í boði')
    ctx.close()

    ctx = browser.new_context(viewport={'width': 1280, 'height': 900}, locale='is-IS')                         # boðinn gestur sem fær aðeins að skoða
    ctx.add_init_script("window.__may = false;" + VIEWER)
    page = ctx.new_page(); watch(page, 'L-skodandi')
    page.goto(URL)
    expect(page.locator('#sync')).to_have_text('Vistað á þessu tæki')
    assert page.evaluate('window.__can') == ['data.write']
    commit(page, '#q-ad', '2'); commit(page, '#q-ch', '1'); page.locator('#q-ch').blur()
    page.locator('#ql-V01-1-01 input').click(); page.wait_for_timeout(900)
    assert page.evaluate('window.__db.writes') == [] and page.evaluate('window.__db.subs.length') == 0        # ekkert reynt: hvorki lesið né skrifað í einkasvæði
    expect(page.locator('#sync')).to_have_text('Vistað á þessu tæki')
    page.goto(URL + '#meira')
    expect(page.locator('main')).to_contain_text('Þú skoðar kerfið sem gestur og hefur ekki einkasvæði við þessa síðu.')
    page.goto(URL + '#bok'); expect(page.locator('#h-bs')).to_have_text('Sækja eða skoða')                      # niðurhal er til hjá þessum gesti
    ctx.close()
    ctx = browser.new_context(viewport={'width': 1280, 'height': 900}, locale='is-IS')                         # eigandi: má skrifa, allt eins og áður
    ctx.add_init_script("window.__may = true;" + VIEWER)
    page = ctx.new_page(); watch(page, 'L-eigandi')
    page.goto(URL); expect(page.locator('#sync')).to_have_text('Vistað')
    commit(page, '#q-ad', '2'); commit(page, '#q-ch', '1'); page.locator('#q-ch').blur()
    page.locator('#ql-V01-1-01 input').click()
    page.wait_for_function("window.__db.writes.some(w => w[1] === 'i01')", timeout=30000)
    expect(page.locator('#sync')).to_have_text('Vistað')
    ctx.close()
    ctx = browser.new_context(viewport={'width': 1280, 'height': 900}, locale='is-IS')                         # ekkert sagt um réttinn, og fyrsta skrifi hafnað: gestur það sem eftir er
    ctx.add_init_script(DENY)
    page = ctx.new_page(); watch(page, 'L-hafnad')
    page.goto(URL); expect(page.locator('#sync')).to_have_text('Vistað')
    commit(page, '#q-ad', '2'); commit(page, '#q-ch', '0'); page.locator('#q-ch').blur()
    page.wait_for_function("window.__db.writes.length >= 1", timeout=30000)
    expect(page.locator('#sync')).to_have_text('Vistað á þessu tæki')
    n = page.evaluate('window.__db.writes.length')
    page.locator('#ql-V01-1-01 input').click(); page.wait_for_timeout(900)
    assert page.evaluate('window.__db.writes.length') == n                                                    # hætt að reyna
    expect(page.locator('#ql-V01-1-01')).to_have_attribute('data-st', 'on'); expect(page.locator('#sync')).to_have_text('Vistað á þessu tæki')
    page.goto(URL + '#meira'); expect(page.locator('main')).to_contain_text('Þú skoðar kerfið sem gestur')
    expect(page.locator('[data-act="retry"]')).to_have_count(0)
    ctx.close()
    ctx = browser.new_context(viewport={'width': 1280, 'height': 900}, locale='is-IS')                         # eigandi sem má skrifa en skrifi er hafnað: raunveruleg villa, ekki falin
    ctx.add_init_script(DENY_OWNER)
    page = ctx.new_page(); watch(page, 'L-villa')
    page.goto(URL); expect(page.locator('#sync')).to_have_text('Vistað')
    commit(page, '#q-ad', '2'); commit(page, '#q-ch', '0'); page.locator('#q-ch').blur()
    expect(page.locator('#sync')).to_have_text('Aðeins vistað á þessu tæki')
    page.goto(URL + '#meira'); expect(page.locator('main')).to_contain_text('Vistun í einkasvæðið mistókst (invalid_argument)')
    expect(page.locator('[data-act="retry"]')).to_have_count(1)
    ok('0.11: sá sem má ekki skrifa í einkasvæði er gestur án villu, og raunveruleg villa hjá eiganda er áfram sýnd')
    ctx.close()

    ctx = browser.new_context(viewport={'width': 1280, 'height': 900}, locale='is-IS')                         # niðurhali hafnað þegar á reynir: bókin á skjáinn
    ctx.add_init_script(NOSAVE)
    page = ctx.new_page(); watch(page, 'L-nidurhal')
    page.goto(URL + '#bok'); expect(page.locator('#h-bs')).to_have_text('Sækja eða skoða')
    page.locator('[data-act="book"][data-v="tiu"]').click()
    expect(page.locator('#bookview .bv-t')).to_have_text('Tíu atriði fyrst')
    expect(page.locator('#bookview .bv-n')).to_have_text('Niðurhal er ekki í boði í þessari heimsókn, svo þetta er sýnt hér á skjánum.')
    assert page.evaluate('window.__downloads.length') == 1
    page.keyboard.press('Escape')
    expect(page.locator('#h-bs')).to_have_text('Skoða'); expect(page.locator('[data-act="book"]')).to_have_count(0)   # og síðan man það út heimsóknina
    page.locator('[data-act="bookview"][data-v="yfir"]').click()
    expect(page.locator('#bookview .bv-t')).to_have_text('Yfirferð tvisvar á ári')
    assert page.evaluate('window.__downloads.length') == 1
    ok('0.11: niðurhali hafnað: blaðið opnast á skjánum og síðan býður ekki niðurhal aftur í þeirri heimsókn')
    ctx.close()

