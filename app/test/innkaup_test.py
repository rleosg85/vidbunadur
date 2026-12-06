"""Innkaup (0.15) í vafra, á síma: áætlun úr reiknivélinni, forskoðun, innkaupalisti, pöntun og móttaka.

Fylgir samþykkisprófum ChatGPT 6. desember (IN01–IN04, ST03, RC01–RC02, UX01) og skilgreiningunni á árangri:
fjögurra manna heimili með 24 L og eitt útvarp fær 60 L á innkaupalista og ekkert útvarp; þegar 20 L berast standa
44 L á staðnum og 40 L vantar enn. Notar aðeins tilbúin gögn (test/fixtures/heimili-v1.json).

Keyrt:  python3 test/innkaup_test.py [SLÓÐ/Á/0.14.1/standalone.html]
Með slóð á 0.14.1 er líka prófað að fara til baka: birgðir sem 0.15 skráði sjást í 0.14.1.
"""
import json, pathlib, re, sys
from playwright.sync_api import sync_playwright, expect

ROOT = pathlib.Path(__file__).resolve().parent.parent
URL = (ROOT / 'dist/standalone.html').as_uri()
OLD = pathlib.Path(sys.argv[1]).resolve().as_uri() if len(sys.argv) > 1 else None
FIX = ROOT / 'test/fixtures/heimili-v1.json'
OUT = ROOT / 'test/out/innkaup'; OUT.mkdir(parents=True, exist_ok=True)
errors, passed = [], []
PHONE = dict(viewport={'width': 390, 'height': 844}, device_scale_factor=2, is_mobile=True, has_touch=True)


def ok(name):
    passed.append(name); print('ok  ', name)


def watch(page, tag):
    page.on('pageerror', lambda e: errors.append(tag + ': ' + str(e)))
    page.on('console', lambda m: m.type == 'error' and errors.append(tag + ': ' + m.text))


def docs(page):
    return json.loads(page.evaluate("localStorage.getItem('vb.cache.v1')") or '{"docs":{}}')['docs']


def water_at(page, place='A'):
    r = (docs(page).get('i01') or {}).get('V01-1-01') or {}
    return (r.get('qp') or {}).get(place)


def open_plan(page, path=FIX):
    page.locator('#pl-in').set_input_files(str(path))


def only(page, keep):
    """Afvelur allar línur innkaupalistans nema þær sem eru taldar upp."""
    for li in page.locator('#pl-act ul.shop').first.locator(':scope > li').all():
        cb = li.locator('input[data-chg="plomit"]')
        if li.get_attribute('data-id') not in keep and cb.count() and cb.is_checked():
            cb.uncheck(); page.wait_for_timeout(120)


def shop_line(page, lid):
    return page.locator('#pl-act ul.shop').first.locator(':scope > li[data-id="%s"]' % lid)


def kv(loc, label):
    return loc.locator('.kv', has=loc.page.locator('span', has_text=re.compile('^' + re.escape(label) + '$'))).locator('b').first


def receive(page, q, ref='', mode=None):
    page.locator('article.order [data-act="rcopen"]').first.click()
    page.locator('#rc-q').fill(str(q)); page.locator('#rc-ref').fill(ref)
    page.locator('#rc-form button[type=submit]').click()
    if mode: page.locator('[data-act="rcmode"][data-v="%s"]' % mode).click()


with sync_playwright() as pw:
    browser = pw.chromium.launch()

    # ---------- Árangur: frá áætlun að móttöku, á síma ----------
    ctx = browser.new_context(locale='is-IS', accept_downloads=True, **PHONE)
    page = ctx.new_page(); watch(page, 'P1')
    page.goto(URL)
    expect(page.locator('.q-plan a[href="#innkaup"]')).to_be_visible()                # leiðin úr gátlistunum
    page.locator('.q-plan a[href="#innkaup"]').click()
    expect(page.locator('main h1')).to_have_text('Innkaup')
    expect(page.locator('.tabs-top a[data-view="meira"]')).to_have_attribute('aria-current', 'page')
    open_plan(page)
    prev = page.locator('#pl-prev')
    expect(prev).to_be_visible(); expect(page.locator('#pl-place')).to_have_value('A')
    expect(prev.locator('li[data-id="water"]')).to_have_attribute('data-cls', 'auto')
    expect(prev.locator('li[data-id="radio"]')).to_have_attribute('data-cls', 'auto')
    expect(prev.locator('li[data-id="petWater"]')).to_have_attribute('data-cls', 'plan')
    assert water_at(page) is None and not docs(page).get('plans')                     # forskoðun breytir engu
    page.screenshot(path=str(OUT / 'simi-1-forskodun.png'), full_page=True)
    page.locator('[data-act="plok"]').click()
    expect(page.locator('#toast')).to_have_text('Áætlunin er lesin inn.')
    assert water_at(page) == 24
    w = shop_line(page, 'water')
    expect(w.locator('.shop-n')).to_have_text('12 × 5 L')
    expect(kv(w, 'Þörf')).to_have_text('84 L'); expect(kv(w, 'Til á staðnum')).to_have_text('24 L'); expect(kv(w, 'Vantar')).to_have_text('60 L')
    expect(shop_line(page, 'radio')).to_have_count(0)                                 # eitt útvarp til: ekkert útvarp keypt
    expect(page.locator('#pl-act details li[data-id="radio"]')).to_have_count(1)
    expect(page.locator('#pl-next')).to_contain_text('Veldu það sem á að panta')
    page.screenshot(path=str(OUT / 'simi-2-innkaupalisti.png'), full_page=True)
    ok('IN01 og árangur: 24 L og útvarp í skránni, 24 L skráðir á A, 60 L (12 × 5 L) á innkaupalista og ekkert útvarp')

    only(page, ['water'])
    page.locator('#pl-seller').fill('Krónan'); page.locator('[data-act="plorder"]').click()
    expect(page.locator('#toast')).to_contain_text('Pöntun skráð')
    order = page.locator('article.order').first
    expect(order.locator('h3')).to_have_text('Krónan'); expect(order.locator('.pl-h .b')).to_have_text('Opin')
    ol = order.locator('.shop-l[data-id="water"]')
    expect(kv(ol, 'Pantað')).to_have_text('60 L'); expect(kv(ol, 'Óafhent')).to_have_text('60 L')
    assert water_at(page) == 24                                                        # pöntun hækkar ekkert
    expect(shop_line(page, 'water').locator('.b')).to_have_text('Í pöntun')
    receive(page, 20, 'KR-1001')
    expect(page.locator('#toast')).to_have_text('Móttaka skráð.')
    assert water_at(page) == 44
    w = shop_line(page, 'water')
    expect(kv(w, 'Til á staðnum')).to_have_text('44 L'); expect(kv(w, 'Í pöntun')).to_have_text('40 L'); expect(kv(w, 'Vantar')).to_have_text('40 L')
    expect(page.locator('#pl-next')).to_contain_text('Skráðu móttöku þegar sendingin kemur')
    page.screenshot(path=str(OUT / 'simi-3-mottaka.png'), full_page=True)
    ok('árangur: 20 L berast og eru staðfestir á A: 44 L þar og 40 L vantar enn; næsta skref er að skrá móttöku')

    receive(page, 20, ' kr-1001')                                                      # sama afhending aftur
    expect(page.locator('#toast')).to_have_text('Þessi móttaka er þegar skráð. Ekkert breyttist.')
    assert water_at(page) == 44
    open_plan(page)                                                                    # sama skrá aftur
    expect(page.locator('#toast')).to_have_text('Þessi áætlun er þegar opin. Ekkert breyttist.')
    assert water_at(page) == 44 and len([k for k, v in docs(page)['plans'].items() if not v.get('x')]) == 1
    ok('IN02 og RC01: sama afhending og sama áætlun aftur breyta engu: ein áætlun, 44 L')

    receive(page, 20)                                                                  # r2 án afhendingarnúmers
    assert water_at(page) == 64
    order.locator('[data-act="rcx"]').first.click()
    expect(page.locator('#toast')).to_have_text('Óafhent magn fellt niður.')
    expect(order.locator('.pl-h .b')).to_have_text('Lokuð')
    w = shop_line(page, 'water')
    expect(kv(w, 'Til á staðnum')).to_have_text('64 L'); expect(kv(w, 'Vantar')).to_have_text('20 L'); expect(kv(w, 'Í pöntun')).to_have_text('0 L')
    expect(order.locator('details.vb-guide li')).to_have_count(2)
    ok('RC02: r2 gefur 64 L, hætt við óafhent 20 L: pöntun lokuð, 20 L vantar og ekkert í pöntun')

    page.reload(); page.wait_for_timeout(300)                                          # vistað, lokað og opnað aftur
    expect(kv(shop_line(page, 'water'), 'Til á staðnum')).to_have_text('64 L')
    page.goto(URL + '#til'); page.wait_for_timeout(200)
    expect(page.locator('main')).to_contain_text('Neysluvatn í lokuðum ílátum')
    ok('UX01: staðan helst eftir endurhleðslu og vatnið stendur í því sem er til')
    bundle_path = OUT / 'afrit-0.15.json'
    page.goto(URL + '#meira')
    with page.expect_download() as d: page.locator('[data-act="backup"]').click()
    d.value.save_as(bundle_path)
    bundle = json.loads(bundle_path.read_text(encoding='utf-8'))
    assert bundle['docs'].get('plans') and bundle['docs'].get('orders')
    ctx.close()

    # ---------- IN03: áætlun 24 L en appið 18 L ----------
    ctx = browser.new_context(locale='is-IS', **PHONE)
    ctx.add_init_script("""if (!localStorage.getItem('vb.cache.v1')) localStorage.setItem('vb.cache.v1', JSON.stringify({ v: 1, docs: {
      i01: { 'V01-1-01': { o: 'h', p: 'v', pd: '2026-12-01', q: 18, qp: { A: 18 }, un: 'L', pl: '', nt: '', rv: null, ct: { A: 5 }, u: 5 } } } }));""")
    page = ctx.new_page(); watch(page, 'IN03')
    page.goto(URL + '#innkaup'); open_plan(page)
    li = page.locator('#pl-prev li[data-id="water"]')
    expect(li).to_have_attribute('data-cls', 'choice')
    expect(kv(li, 'Áætlunin')).to_have_text('24 L'); expect(kv(li, 'Appið')).to_have_text('18 L')
    page.locator('[data-act="plno"]').click()
    expect(page.locator('#toast')).to_have_text('Hætt við. Ekkert var lesið inn.')
    assert water_at(page) == 18 and not docs(page).get('plans')
    open_plan(page)
    page.locator('#pl-prev input[data-chg="plpick"][value="app"]').check()
    page.locator('[data-act="plok"]').click()
    w = shop_line(page, 'water')
    expect(kv(w, 'Vantar')).to_have_text('66 L'); expect(w.locator('.shop-n')).to_have_text('14 × 5 L')
    assert water_at(page) == 18
    ok('IN03: hætt við breytir engu; skýrt val um að halda 18 L gefur 66 L eða 14 fimm lítra pakkningar')
    ctx.close()

    # ---------- Ósamræmi sem bíður vals á listanum ----------
    ctx = browser.new_context(locale='is-IS', **PHONE)
    ctx.add_init_script("""if (!localStorage.getItem('vb.cache.v1')) localStorage.setItem('vb.cache.v1', JSON.stringify({ v: 1, docs: {
      i01: { 'V01-1-01': { o: 'h', p: 'n', pd: null, q: 18, qp: { A: 18 }, un: 'L', pl: '', nt: '', rv: null, u: 5 } } } }));""")
    page = ctx.new_page(); watch(page, 'CF')
    page.goto(URL + '#innkaup'); open_plan(page); page.locator('[data-act="plok"]').click()
    expect(page.locator('#pl-cf li[data-id="water"]')).to_be_visible()
    expect(kv(shop_line(page, 'water'), 'Til á staðnum')).to_have_text('18 L')
    page.locator('#pl-cf [data-act="plres"][data-v="plan"]').click()
    expect(page.locator('#pl-cf')).to_have_count(0)
    assert water_at(page) == 24
    expect(kv(shop_line(page, 'water'), 'Vantar')).to_have_text('60 L')
    ok('ósamræmi án vals: tala appsins gildir og línan bíður vals; tala áætlunarinnar skráð þegar hún er valin')
    ctx.close()

    # ---------- IN04: höfnun og óþekkt vara ----------
    ctx = browser.new_context(locale='is-IS', **PHONE)
    page = ctx.new_page(); watch(page, 'IN04')
    page.goto(URL + '#innkaup')
    bad = OUT / 'skemmd.json'; bad.write_text('{"format": "vidbunadur-heimilisaaetlun", ', encoding='utf-8')
    open_plan(page, bad); expect(page.locator('#pl-err')).to_have_text('Skráin er skemmd eða ekki JSON. Ekkert var lesið inn.')
    v2 = json.loads(FIX.read_text(encoding='utf-8')); v2['version'] = 2
    p2 = OUT / 'utgafa-2.json'; p2.write_text(json.dumps(v2), encoding='utf-8')
    open_plan(page, p2); expect(page.locator('#pl-err')).to_have_text('Áætlunin er af útgáfu sem þetta app les ekki. Ekkert var lesið inn.')
    assert not docs(page).get('plans')
    own = json.loads(FIX.read_text(encoding='utf-8'))
    own['plan']['pantry'].append({'id': 'line-2', 'name': 'Heimabakað rúgbrauð', 'energy': 1800, 'count': 1, 'share': 10})
    p3 = OUT / 'eigin-vara.json'; p3.write_text(json.dumps(own), encoding='utf-8')
    open_plan(page, p3)
    expect(page.locator('#pl-err')).to_have_count(0)
    expect(page.locator('#pl-prev li[data-id="line-2"]')).to_contain_text('Ný vara: skráð sem eigið atriði.')
    page.locator('[data-act="plok"]').click()
    cust = [v for v in docs(page)['custom'].values() if v.get('n') == 'Heimabakað rúgbrauð']
    assert cust and cust[0]['c'] == 2 and cust[0]['kc'] == 1800, cust
    expect(shop_line(page, 'line-2')).to_be_visible()
    ok('IN04: skemmd skrá og óþekkt útgáfa breyta engu; gild skrá heldur eigin vöru sem eigin atriði í Mat')
    ctx.close()

    # ---------- Móttaka umfram pöntun og áfylling heima ----------
    ctx = browser.new_context(locale='is-IS', **PHONE)
    page = ctx.new_page(); watch(page, 'RC')
    page.goto(URL + '#innkaup'); open_plan(page); page.locator('[data-act="plok"]').click()
    only(page, ['water']); page.locator('[data-act="plorder"]').click()
    receive(page, 70)
    expect(page.locator('#rc-form [role="alert"]')).to_contain_text('Meira kom en er óafhent á línunni.')
    assert water_at(page) == 24
    page.locator('[data-act="rcmode"][data-v="all"]').click()
    assert water_at(page) == 94
    expect(page.locator('article.order .pl-h .b')).to_have_text('Komin')
    ok('móttaka umfram pöntun þarf val; allt skráð: 94 L á A og pöntunin komin')
    ctx.close()
    fill = json.loads(FIX.read_text(encoding='utf-8')); fill['selection']['water'] = 'fill'
    pf = OUT / 'afylling.json'; pf.write_text(json.dumps(fill), encoding='utf-8')
    ctx = browser.new_context(locale='is-IS', **PHONE)
    page = ctx.new_page(); watch(page, 'ST03')
    page.goto(URL + '#innkaup'); open_plan(page, pf); page.locator('[data-act="plok"]').click()
    w = shop_line(page, 'water')
    expect(w.locator('strong').first).to_have_text('Fylla drykkjarvatnsílát heima')
    page.locator('#pl-ec').fill('3'); page.locator('#pl-ec').dispatch_event('change')
    w = shop_line(page, 'water')
    expect(kv(w, 'Ílát alls')).to_have_text('12'); expect(kv(w, 'Til viðbótar')).to_have_text('9')
    assert water_at(page) == 24
    ok('ST03: áfylling heima: 12 ílát alls og 9 til viðbótar; lítrar hækka ekki fyrr en móttaka er skráð')
    ctx.close()

    # ---------- Enska ----------
    ctx = browser.new_context(locale='en-GB', **PHONE)
    page = ctx.new_page(); watch(page, 'EN')
    page.goto(URL + '#innkaup')
    expect(page.locator('main h1')).to_have_text('Shopping')
    open_plan(page); expect(page.locator('#h-plp')).to_have_text('Plan preview')
    assert page.locator('main .i18n-p').count() == 0
    page.locator('#pl-place').select_option('B'); expect(page.locator('#pl-prev li[data-id="water"]')).to_have_attribute('data-cls', 'auto')
    page.locator('#pl-place').select_option('A')
    page.locator('[data-act="plok"]').click()
    expect(page.locator('#toast')).to_have_text('The plan has been imported.')
    w = shop_line(page, 'water')
    expect(w.locator('strong').first).to_have_text('Drinking water to buy'); expect(w.locator('.shop-n')).to_have_text('12 × 5 L')
    expect(kv(w, 'Need')).to_have_text('84 L'); expect(kv(w, 'On hand here')).to_have_text('24 L'); expect(kv(w, 'Missing')).to_have_text('60 L')
    only(page, ['water']); page.locator('[data-act="plorder"]').click()
    receive(page, 20)
    expect(page.locator('#toast')).to_have_text('Receipt recorded.')
    w = shop_line(page, 'water')
    expect(kv(w, 'On hand here')).to_have_text('44 L'); expect(kv(w, 'Missing')).to_have_text('40 L')
    expect(page.locator('#pl-next')).to_have_text('Next step: Record a receipt when the delivery arrives.')
    assert page.locator('main .i18n-p').count() == 0
    receive(page, 70); expect(page.locator('#rc-form [role="alert"]')).to_contain_text('More arrived than is still outstanding on this line.')
    assert page.locator('main .i18n-p').count() == 0
    page.locator('[data-act="rcno"]').click()
    page.screenshot(path=str(OUT / 'simi-en-mottaka.png'), full_page=True)
    page.locator('#lang-top [data-v="is"]').click()
    expect(kv(shop_line(page, 'water'), 'Til á staðnum')).to_have_text('44 L')
    ok('enska: sama leið og sömu tölur, ekkert óþýtt; skipt yfir í íslensku án þess að neitt breytist')
    ctx.close()

    # ---------- Leið til baka: 0.14.1 opnar afrit sem 0.15 skrifaði ----------
    if OLD:
        ctx = browser.new_context(locale='is-IS', **PHONE)
        page = ctx.new_page(); watch(page, 'OLD')
        page.goto(OLD + '#meira')
        page.locator('#bk-in').set_input_files(str(bundle_path))
        page.locator('[data-act="impok"]').click()
        expect(page.locator('#toast')).to_contain_text('Afrit lesið inn')
        assert water_at(page) == 64
        kept = docs(page); saved = json.loads(pathlib.Path(bundle_path).read_text(encoding='utf-8'))['docs']
        assert 'plans' not in kept and 'orders' not in kept                                # 0.14.1 þekkir þau ekki og geymir ekki á tækinu
        assert saved.get('plans') and saved.get('orders')                                  # afritið úr 0.15 geymir þau
        ok('leið til baka: 0.14.1 les afrit úr 0.15 og vatnið á A er 64 L; áætlun og pantanir eru í afritinu en ekki á tækinu í 0.14.1')
        ctx.close()

    browser.close()

if errors:
    print('VILLUR Í CONSOLE:'); [print('  ' + e) for e in errors]
    sys.exit(1)
print('%d próf á innkaupum stóðust, engar villur í console' % len(passed))
