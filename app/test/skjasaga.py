"""Skjásaga á síma: frá reiknivélinni á vefnum að skráðri móttöku í appinu, með tilbúnu heimili.

Hver mynd er einn skjár (390 × 844, eins og sími sýnir hann), ekki samsett heil síða.
Sagan prófar líka tölurnar í skilgreiningunni á árangri: 24 L og eitt útvarp til, 60 L á innkaupalista og
ekkert útvarp; þegar 20 L berast og eru staðfestir á A standa þar 44 L og 40 L vantar enn.

Keyrt:  python3 test/skjasaga.py [SLÓÐ/Á/reiknivel/index.html]
Með slóð á reiknivélina (vefur/reiknivel/index.html á main) byrjar sagan á vefnum: áætlunin er opnuð þar,
vistuð með „Vista áætlun“ og sú skrá sem vefurinn býr til er lesin inn í appið. Án slóðar er
test/fixtures/heimili-v1.json lesin beint inn. Myndir og vistaða skráin fara í test/out/skjasaga.
"""
import json, pathlib, re, sys
from playwright.sync_api import sync_playwright, expect

ROOT = pathlib.Path(__file__).resolve().parent.parent
APP = (ROOT / 'dist/standalone.html').as_uri()
WEB = pathlib.Path(sys.argv[1]).resolve() if len(sys.argv) > 1 else None
FIX = ROOT / 'test/fixtures/heimili-v1.json'
OUT = ROOT / 'test/out/skjasaga'; OUT.mkdir(parents=True, exist_ok=True)
for old in OUT.glob('*.png'):
    old.unlink()
PHONE = dict(viewport={'width': 390, 'height': 844}, device_scale_factor=2, is_mobile=True, has_touch=True)
errors, shots = [], []

# Færir eininguna rétt undir fasta hausinn (.bar) svo hún sjáist eins og á síma
TOP = """([sel, gap]) => {
  const el = document.querySelector(sel); if (!el) return false;
  let hb = 0;
  for (const x of document.querySelectorAll('header, .bar, [class*="sticky"]')) {
    const cs = getComputedStyle(x), r = x.getBoundingClientRect();
    if ((cs.position === 'sticky' || cs.position === 'fixed') && r.top <= 1 && r.bottom > 0 && r.bottom < innerHeight / 2) hb = Math.max(hb, r.bottom);
  }
  window.scrollBy(0, el.getBoundingClientRect().top - hb - gap);
  return true;
}"""


def shot(page, name, sel=None, gap=12):
    if sel:
        assert page.evaluate(TOP, [sel, gap]), sel
    page.wait_for_timeout(250)
    p = OUT / name; page.screenshot(path=str(p)); shots.append(p.name); print('mynd', p.name)


def watch(page, tag):
    page.on('pageerror', lambda e: errors.append(tag + ': ' + str(e)))
    page.on('console', lambda m: m.type == 'error' and errors.append(tag + ': ' + m.text))


def docs(page):
    return json.loads(page.evaluate("localStorage.getItem('vb.cache.v1')") or '{"docs":{}}')['docs']


def water_at(page, place='A'):
    r = (docs(page).get('i01') or {}).get('V01-1-01') or {}
    return (r.get('qp') or {}).get(place)


def keep(page, name):
    """Sýnidæmi: þau skjöl gagnanna sem áætlun, pöntun og móttaka snerta (áætlanir, pantanir og móttökur, vatn, útvarp, matur)."""
    d = docs(page)
    out = {k: d[k] for k in ('plans', 'orders', 'custom', 'i01', 'i02', 'i07') if d.get(k)}
    (OUT / name).write_text(json.dumps(out, ensure_ascii=False, indent=1) + '\n', encoding='utf-8'); print('gögn', name)


def kv(loc, label):
    return loc.locator('.kv', has=loc.page.locator('span', has_text=re.compile('^' + re.escape(label) + '$'))).locator('b').first


with sync_playwright() as pw:
    browser = pw.chromium.launch()
    plan = FIX

    # ---------- 1. Vefurinn: áætlun opnuð og vistuð ----------
    if WEB:
        ctx = browser.new_context(locale='is-IS', accept_downloads=True, **PHONE)
        web = ctx.new_page(); watch(web, 'vefur')
        web.goto(WEB.as_uri())
        shot(web, '01-vefur-reiknivel.png')
        web.locator('#loadPlan').set_input_files(str(FIX))
        expect(web.locator('#planMessage')).to_contain_text('Áætlunin er opin')
        if not web.locator('#packageContents').is_visible():
            web.locator('#choosePack').click()
        expect(web.locator('#packageContents')).to_be_visible()
        shot(web, '02-vefur-heimilispakki.png', '#packageArea')
        with web.expect_download() as dl:
            web.locator('#savePlan').click()
        plan = OUT / 'Vidbunadur_aaetlun_af_vefnum.json'
        dl.value.save_as(str(plan))
        got, want = json.loads(plan.read_text(encoding='utf-8')), json.loads(FIX.read_text(encoding='utf-8'))
        assert (got['format'], got['version'], got['reglur']) == ('vidbunadur-heimilisaaetlun', 1, '2026-12-06.1'), got
        assert got['plan']['waterStock'] in (24, '24') and len(got['plan']['people']) == 4, got['plan']
        assert got['selection'] == want['selection'], got['selection']
        print('ok   vefurinn vistar v1-skrá: sama heimili, 24 L og sama val og í prófgögnunum')
        ctx.close()

    # ---------- 2. Appið: forskoðun, innkaupalisti, pöntun og móttaka ----------
    ctx = browser.new_context(locale='is-IS', **PHONE)
    page = ctx.new_page(); watch(page, 'app')
    page.goto(APP)
    page.locator('a[href="#innkaup"]').first.click()
    expect(page.locator('main h1')).to_have_text('Innkaup')
    shot(page, '03-app-innkaup.png')
    page.locator('#pl-in').set_input_files(str(plan))
    expect(page.locator('#pl-prev')).to_be_visible(); expect(page.locator('#pl-place')).to_have_value('A')
    assert water_at(page) is None                                                     # forskoðun skrifar ekkert
    shot(page, '04-app-forskodun.png', '#pl-prev')
    page.locator('[data-act="plok"]').click()
    expect(page.locator('#toast')).to_have_text('Áætlunin er lesin inn.')
    w = page.locator('#pl-act ul.shop').first.locator(':scope > li[data-id="water"]')
    expect(kv(w, 'Til á staðnum')).to_have_text('24 L'); expect(kv(w, 'Vantar')).to_have_text('60 L')
    expect(page.locator('#pl-act ul.shop').first.locator(':scope > li[data-id="radio"]')).to_have_count(0)
    assert water_at(page) == 24
    keep(page, 'gogn-eftir-innflutning.json')
    page.wait_for_timeout(2600)                                                       # tilkynningin hverfur
    shot(page, '05-app-innkaupalisti.png', '#pl-next')
    for li in page.locator('#pl-act ul.shop').first.locator(':scope > li').all():
        cb = li.locator('input[data-chg="plomit"]')
        if li.get_attribute('data-id') != 'water' and cb.count() and cb.is_checked():
            cb.uncheck(); page.wait_for_timeout(100)
    page.locator('#pl-seller').fill('Krónan'); page.locator('[data-act="plorder"]').click()
    expect(page.locator('#toast')).to_contain_text('Pöntun skráð')
    assert water_at(page) == 24                                                       # pöntun hækkar ekkert
    shot(page, '06-app-pontun.png', 'article.order')
    page.locator('article.order [data-act="rcopen"]').first.click()
    page.locator('#rc-q').fill('20'); page.locator('#rc-ref').fill('KR-1001')
    shot(page, '07-app-mottaka.png', '#rc-form')
    page.locator('#rc-form button[type=submit]').click()
    expect(page.locator('#toast')).to_have_text('Móttaka skráð.')
    assert water_at(page) == 44
    expect(kv(w, 'Til á staðnum')).to_have_text('44 L'); expect(kv(w, 'Vantar')).to_have_text('40 L')
    keep(page, 'gogn-eftir-mottoku.json')
    page.wait_for_timeout(2600)
    shot(page, '08-app-eftir-mottoku.png', '#pl-next')
    print('ok   árangur á síma: 60 L á lista og ekkert útvarp; 20 L móttekin á A gefa 44 L og 40 L vantar enn')

    # ---------- 3. Sama staða á ensku ----------
    page.locator('.lang [data-act="lang"][data-v="en"]').first.click()
    expect(page.locator('main h1')).to_have_text('Shopping')
    expect(kv(w, 'On hand here')).to_have_text('44 L'); expect(kv(w, 'Missing')).to_have_text('40 L')
    shot(page, '09-app-enska.png', '#pl-next')
    print('ok   enska: sömu tölur')
    ctx.close(); browser.close()

if errors:
    print('\n'.join(errors)); sys.exit(1)
print('%d myndir í %s, engar villur í console' % (len(shots), OUT.relative_to(ROOT)))
