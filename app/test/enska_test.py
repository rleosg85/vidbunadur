"""Vafrapróf á ensku útgáfunni (0.14). Keyrt með: python3 test/enska_test.py   (eftir browser_test.py, sem skrifar test/out/afrit.json)

Prófar: sjálfgefið tungumál, vísbendingu í slóð og val sem geymist; að skiptin haldi síðu, stöðu og skráningu óbreyttri;
jafngildi útreikninga á íslensku og ensku; neyðarútgáfu á ensku án nets; prentblöð og bók á ensku með sömu röð og á íslensku;
og öryggislokun: engin óyfirfarin vélþýðing á öryggisleiðbeiningum fer út, og haldin atriði sýna íslenskuna merkta.
"""
import json, pathlib, re, subprocess, sys
from playwright.sync_api import sync_playwright, expect

ROOT = pathlib.Path(__file__).resolve().parent.parent
URL = (ROOT / 'dist/standalone.html').as_uri()
OUT = ROOT / 'test/out/enska'; OUT.mkdir(parents=True, exist_ok=True)
BK = ROOT / 'test/out/afrit.json'
errors, passed = [], []


def ok(name):
    passed.append(name); print('ok  ', name)


def watch(page, tag):
    page.on('console', lambda m: errors.append((tag, m.type, m.text)) if m.type == 'error' else None)
    page.on('pageerror', lambda e: errors.append((tag, 'pageerror', str(e))))


def lang(page):
    return page.evaluate("document.documentElement.getAttribute('lang')")


def full(page):
    """Allt kerfið (ekki einfalda viðmótið), eins og notandi velur undir Meira / More."""
    page.goto(URL + '#meira'); page.locator('#mode-row [data-v="0"]').click(); page.wait_for_timeout(250)


def load_fixture(page):
    page.goto(URL + '#meira')
    page.locator('#bk-in').set_input_files(str(BK))
    page.wait_for_function("() => document.querySelector('[data-act=\"impok\"]') || (document.querySelector('#toast') || {}).textContent")
    if page.locator('[data-act="impok"]').count(): page.locator('[data-act="impok"]').click()
    page.wait_for_timeout(300)


def storage(page):
    return page.evaluate("() => { const o = {}; for (let i = 0; i < localStorage.length; i++) { const k = localStorage.key(i); if (k !== 'vidbunadur:mal') o[k] = localStorage.getItem(k); } return o; }")


STRUCT = """() => [...document.querySelectorAll('#app *')].map(e => [e.tagName, e.dataset.act || '', e.dataset.id || '', e.dataset.v || '', e.dataset.c || '',
    (e.getAttribute('class') || '').split(/\\s+/).filter(c => c && !c.startsWith('i18n')).sort().join('.')]).filter(x => x[1] || x[2] || x[3] || x[4] || x[5])"""
NUMS = """() => { const H = (window.VB_EN && window.VB_EN.held) || {}, skip = new Set(Object.values(H));
  ((window.VB_SEED && window.VB_SEED.items) || []).forEach(i => { if (H[i.id]) skip.add(i.n); });
  const w = document.createTreeWalker(document.querySelector('#app'), NodeFilter.SHOW_TEXT); const out = []; let n;
  while ((n = w.nextNode())) { const el = n.parentElement, d = el.closest('[data-id]');
    if (el.closest('.i18n-tag') || (d && H[d.dataset.id]) || skip.has(n.textContent.trim())) continue; out.push(n.textContent); } return out.join(' '); }"""


def numbers(text, en):
    """Tölur úr texta skjás, óháð sniði: íslenska 2.100 / 0,7 og enska 2,100 / 0.7 verða sama tala. Klukkutímar á ensku (14:00) teljast sem ein tala."""
    if en:
        text = re.sub(r'(\d{1,2}):00\b', r'\1', text)
        toks = re.findall(r'\d{1,3}(?:,\d{3})+(?:\.\d+)?|\d+(?:\.\d+)?', text)
        return sorted(float(t.replace(',', '')) for t in toks)
    toks = re.findall(r'\d{1,3}(?:\.\d{3})+(?:,\d+)?|\d+(?:,\d+)?', text)
    return sorted(float(t.replace('.', '').replace(',', '.')) for t in toks)


with sync_playwright() as p:
    browser = p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--no-sandbox'])

    # ---------- 1. Sjálfgefið tungumál, vísbending í slóð og val sem geymist ----------
    for loc, want in (('en-GB', 'en'), ('en-US', 'en'), ('is-IS', 'is'), ('de-DE', 'is')):
        c = browser.new_context(locale=loc); pg = c.new_page(); watch(pg, 'mal-' + loc)
        pg.goto(URL + '#heim'); pg.wait_for_timeout(200)
        assert lang(pg) == want, (loc, lang(pg))
        c.close()
    ok('sjálfgefið: enska ef fyrsta tungumál vafrans er enska, annars íslenska')

    c = browser.new_context(locale='is-IS'); pg = c.new_page(); watch(pg, 'slod')
    pg.goto(URL + '?lang=en#gat'); pg.wait_for_timeout(250)
    assert lang(pg) == 'en' and pg.evaluate('location.hash') == '#gat'
    pg.goto(URL + '#gat'); pg.wait_for_timeout(200)
    assert lang(pg) == 'en', 'valið á að geymast á tækinu'
    expect(pg.locator('#lang-top [data-v="en"]')).to_have_attribute('aria-pressed', 'true')
    c.close()
    ok('vísbending í slóð (?lang=en) gildir og geymist á tækinu')

    c = browser.new_context(locale='en-GB'); pg = c.new_page(); watch(pg, 'val')
    pg.goto(URL + '#gat'); assert lang(pg) == 'en'
    pg.locator('#lang-top [data-act="lang"][data-v="is"]').click(); pg.wait_for_timeout(200)
    assert lang(pg) == 'is'
    pg.reload(); pg.wait_for_timeout(250)
    assert lang(pg) == 'is', 'skýrt val gengur fyrir tungumáli vafrans'
    assert pg.evaluate("localStorage.getItem('vidbunadur:mal')") == 'is'
    c.close()
    ok('skýrt val gengur fyrir tungumáli vafrans og helst eftir endurhleðslu')

    # rofinn sést á hverju lagi: haus í einfalda viðmótinu og öllu kerfinu, og undir Meira
    c = browser.new_context(locale='en-GB'); pg = c.new_page(); watch(pg, 'lag')
    pg.goto(URL + '#gat'); pg.wait_for_timeout(200)
    expect(pg.locator('#lang-top')).to_be_visible()
    expect(pg.locator('#lang-top [data-v="is"]')).to_have_text('Íslenska')
    expect(pg.locator('#lang-top [data-v="en"]')).to_have_text('English')
    full(pg)
    for v in ('heim', 'listinn', 'til', 'rof', 'netid', 'meira'):
        pg.goto(URL + '#' + v); pg.wait_for_timeout(120)
        expect(pg.locator('#lang-top')).to_be_visible()
    expect(pg.locator('#lang-meira')).to_be_visible()
    c.close()
    ok('rofinn Íslenska / English sést í haus á öllum skjám og undir Meira')

    # útlit á ensku: engin hliðarskrun á síma eða tölvu, og ekkert klippist í þrepastikunni eða flipunum
    for vp in ({'width': 375, 'height': 800}, {'width': 1280, 'height': 900}):
        c = browser.new_context(locale='en-GB', viewport=vp); pg = c.new_page(); watch(pg, 'utlit-%d' % vp['width'])
        for mode in ('1', '0'):
            pg.goto(URL + '#meira'); pg.wait_for_timeout(150)
            if pg.locator('#mode-row [data-v="%s"]' % mode).count(): pg.locator('#mode-row [data-v="%s"]' % mode).click(); pg.wait_for_timeout(200)
            for v in ('gat', 'heim', 'listinn', 'til', 'rof', 'netid', 'meira', 'bok'):
                pg.goto(URL + '#' + v); pg.wait_for_timeout(150)
                over = pg.evaluate("document.documentElement.scrollWidth - document.documentElement.clientWidth")
                assert over <= 1, 'hliðarskrun á ensku: %s %s %dpx' % (vp['width'], v, over)
                clip = pg.evaluate("""() => [...document.querySelectorAll('[data-act="hz"], .tabs-top a, #lang-top button')]
                  .filter(e => e.offsetParent !== null && e.scrollWidth > e.clientWidth + 1).map(e => e.textContent.trim())""")
                assert not clip, 'klipptur texti á ensku (%s, %s): %r' % (vp['width'], v, clip)
        c.close()
    ok('útlit á ensku: engin hliðarskrun á síma eða tölvu og ekkert klippist í þrepastiku, flipum eða tungumálarofa')

    # ---------- 2. Skipti halda síðu, stöðu og skráningu óbreyttri ----------
    c = browser.new_context(locale='is-IS', accept_downloads=True); pg = c.new_page(); watch(pg, 'skipti')
    full(pg); load_fixture(pg)
    pg.goto(URL + '#listinn'); pg.wait_for_timeout(250)
    before = storage(pg)
    checked_before = pg.evaluate("[...document.querySelectorAll('#app input[type=checkbox]')].map(e => (e.id || e.name) + ':' + e.checked)")
    pg.locator('#lang-top [data-act="lang"][data-v="en"]').click(); pg.wait_for_timeout(300)
    assert lang(pg) == 'en' and pg.evaluate('location.hash') == '#listinn'
    checked_after = pg.evaluate("[...document.querySelectorAll('#app input[type=checkbox]')].map(e => (e.id || e.name) + ':' + e.checked)")
    assert checked_before == checked_after, 'hök og reitir haldast'
    for v in ('heim', 'yfirlit', 'til', 'gat', 'rof', 'netid', 'vetur', 'meira'):
        pg.goto(URL + '#' + v); pg.wait_for_timeout(150)
    assert storage(pg) == before, 'tungumálaskipti og skoðun skjáa á ensku breyta engum skráðum gögnum'
    ok('skipti halda síðu, hökum og öllum skráðum gögnum óbreyttum')

    # ---------- 3. Jafngildi: sama röð, sama staða og sömu tölur á íslensku og ensku ----------
    res = {}
    for code in ('is', 'en'):
        pg.evaluate("v => { localStorage.setItem('vidbunadur:mal', v); }", code)
        for v in ('heim', 'yfirlit', 'listinn', 'til', 'gat', 'vetur'):
            pg.goto(URL + '#' + v); pg.reload(); pg.wait_for_timeout(300)
            assert lang(pg) == code
            res[(code, v)] = (pg.evaluate(STRUCT), numbers(pg.evaluate(NUMS), code == 'en'))
    diff = {}
    for v in ('heim', 'yfirlit', 'listinn', 'til', 'gat', 'vetur'):
        s_is, n_is = res[('is', v)]; s_en, n_en = res[('en', v)]
        assert s_is == s_en, 'uppbygging skjásins %s er ólík milli tungumála' % v
        if n_is != n_en: diff[v] = {'is': n_is, 'en': n_en}
    (OUT / 'jafngildi.json').write_text(json.dumps(diff, ensure_ascii=False, indent=1), encoding='utf-8')
    assert not diff, 'tölur eru ólíkar milli tungumála á: %s' % list(diff)
    assert storage(pg) == before
    ok('jafngildi: sömu atriði, sama staða og sömu tölur á sex skjám á íslensku og ensku')
    bad = {}
    pg.evaluate("localStorage.setItem('vidbunadur:mal', 'en')")
    for v in ('byrja', 'gat', 'bok', 'heim', 'yfirlit', 'listinn', 'til', 'rof', 'netid', 'vetur', 'meira'):
        pg.goto(URL + '#' + v); pg.reload(); pg.wait_for_timeout(250)
        txt = pg.evaluate("document.querySelector('#app').innerText")
        hit = re.findall(r'.{0,40}\b(?:undefined|NaN|null|\[object Object\])\b.{0,20}', txt)
        if hit: bad[v] = hit[:3]
    assert not bad, 'ógildur texti á ensku: %r' % bad
    ok('enginn skjár sýnir undefined, NaN eða null á ensku')

    # ---------- 4. Prentblöð og bók á ensku: sömu blöð og sama röð og á íslensku ----------
    def grab(act, v=None):
        pg.goto(URL + ('#bok' if act == 'book' else '#meira')); pg.wait_for_timeout(200)
        sel = '[data-act="%s"]' % act + ('[data-v="%s"]' % v if v is not None else '')
        with pg.expect_download() as d:
            pg.locator(sel).first.click()
        return pathlib.Path(d.value.path()).read_text(encoding='utf-8')
    out = {}
    for code in ('is', 'en'):
        pg.evaluate("v => { localStorage.setItem('vidbunadur:mal', v); }", code); pg.reload(); pg.wait_for_timeout(250)
        out[code] = {'print': grab('print'), 'book': grab('book', '')}
    for kind in ('print', 'book'):
        a, b = out['is'][kind], out['en'][kind]
        ids_is = re.findall(r'data-id="([^"]+)"', a); ids_en = re.findall(r'data-id="([^"]+)"', b)
        assert ids_is == ids_en, '%s: röð atriða er ólík' % kind
        assert a.count('<section') == b.count('<section'), '%s: fjöldi blaða er ólíkur' % kind
        assert re.search(r'<html[^>]*lang="en"', b), '%s: enska skráin merkir sig ekki á ensku' % kind
        pend = [x for x in re.findall(r'<span lang="is" class="(i18n-p[^"]*)">(.*?)</span>', b) if 'i18n-b' not in x[0]]
        assert not pend, '%s: texti bíður þýðingar: %r' % (kind, [x[1][:80] for x in pend[:5]])
    assert 'The first three days' in out['en']['book'] or 'First three days' in out['en']['book']
    assert 'Fyrstu þrír dagarnir' not in re.sub(r'<[^>]+lang="is"[^>]*>.*?</[^>]+>', '', out['en']['book'], flags=re.S)
    (OUT / 'bok-en.html').write_text(out['en']['book'], encoding='utf-8'); (OUT / 'prentblod-en.html').write_text(out['en']['print'], encoding='utf-8')
    # opnu blöðin (sama texti og röð og á vefnum) og gátlistablöðin, hvert fyrir sig
    def part(v, code, i):
        pg.evaluate("v => { localStorage.setItem('vidbunadur:mal', v); }", code); pg.goto(URL + '#bok'); pg.reload(); pg.wait_for_timeout(200)
        pg.evaluate("([v, id]) => { var b = document.createElement('button'); b.dataset.act = 'book'; b.dataset.v = v; b.id = id; document.querySelector('#app').appendChild(b); }", [v, 'bk-%s-%d' % (code, i)])
        with pg.expect_download() as d:
            pg.locator('#bk-%s-%d' % (code, i)).click()
        return pathlib.Path(d.value.path()).read_text(encoding='utf-8')
    for i, v in enumerate(('3-dagar', 'taskan', 'billinn', 'yfirferd', 'tiu', 't1', 't2', 't3', 't4')):
        a, b = part(v, 'is', i), part(v, 'en', i)
        assert re.findall(r'data-id="([^"]+)"', a) == re.findall(r'data-id="([^"]+)"', b), v
        pend = [x for x in re.findall(r'<span lang="is" class="(i18n-p[^"]*)">(.*?)</span>', b) if 'i18n-b' not in x[0]]
        assert not pend and re.search(r'<html[^>]*lang="en"', b), (v, pend[:3])
        if v == '3-dagar': (OUT / 'opid-blad-3-dagar-en.html').write_text(b, encoding='utf-8')
    ok('opnu blöðin fjögur og gátlistablöðin á ensku: sama röð atriða og á íslensku, ekkert óþýtt')
    # prentað á A4: enska útgáfan tekur jafn margar síður og sú íslenska (texti styttur þar sem þarf, letur aldrei minnkað)
    pages = {}
    pp = browser.new_page()
    for i, v in enumerate(('3-dagar', 'taskan', 'billinn', 'yfirferd', 'tiu', '')):
        for code in ('is', 'en'):
            f = OUT / ('sidur-%s-%s.html' % (code, v or 'bok')); f.write_text(part(v, code, 100 + i), encoding='utf-8')
            pp.goto(f.as_uri()); pp.wait_for_timeout(400)
            pdf = pp.pdf(format='A4', print_background=True, prefer_css_page_size=True)
            pages[(v or 'bok', code)] = len(re.findall(rb'/Type\s*/Page[^s]', pdf))
    pp.close()
    bad = {k: (pages[(k, 'is')], pages[(k, 'en')]) for k in {x[0] for x in pages} if pages[(k, 'is')] != pages[(k, 'en')]}
    assert not bad, 'síðufjöldi á ensku er annar en á íslensku: %r' % bad
    ok('prentað á A4: opnu blöðin, ísskápsblaðið og bókin taka jafn margar síður á ensku og íslensku (%s)' % ', '.join('%s %d' % (k, pages[(k, 'en')]) for k in ('3-dagar', 'taskan', 'billinn', 'yfirferd', 'tiu', 'bok')))
    ok('prentblöð og bók á ensku: sömu blöð og sama röð atriða og á íslensku')

    # ---------- 5. Neyðarútgáfan á ensku, án nets ----------
    pg.evaluate("localStorage.setItem('vidbunadur:mal', 'en')"); pg.goto(URL + '#meira'); pg.reload(); pg.wait_for_timeout(250)
    with pg.expect_download() as d:
        pg.locator('[data-act="offline"]').click()
    em = OUT / 'neydarutgafa-en.html'; d.value.save_as(em)
    html = em.read_text(encoding='utf-8')
    assert 'id="src-i18n-en"' in html and 'id="src-i18n"' in html and 'id="src-i18n-m"' in html and 'data-mal="en"' in html
    c2 = browser.new_context(locale='is-IS'); off = c2.new_page(); watch(off, 'neyd'); reqs = []
    off.on('request', lambda r: reqs.append(r.url))
    off.goto(em.as_uri() + '#heim'); off.wait_for_timeout(400)
    assert lang(off) == 'en', 'neyðarútgáfan opnast á því tungumáli sem hún var sótt á'
    off.locator('#lang-top [data-act="lang"][data-v="is"]').click(); off.wait_for_timeout(200)
    assert lang(off) == 'is'
    assert [u for u in reqs if not u.startswith(('file:', 'data:', 'blob:'))] == []
    c2.close()
    ok('neyðarútgáfan opnast á ensku án nets og getur skipt yfir á íslensku')

    # ---------- 6. Leið gests: forsíða → 3 dagar → ísskápsblaðið → appið ----------
    c3 = browser.new_context(locale='en-GB', accept_downloads=True); g = c3.new_page(); watch(g, 'gestur')
    g.goto(URL); g.wait_for_timeout(250)
    assert lang(g) == 'en'
    expect(g.locator('#app')).to_contain_text('three days')
    g.goto(URL + '#bok'); g.wait_for_timeout(200)
    with g.expect_download() as d:
        g.locator('[data-act="book"][data-v="tiu"]').click()
    sheet = pathlib.Path(d.value.path()).read_text(encoding='utf-8')
    assert re.search(r'<html[^>]*lang="en"', sheet) and 'First ten items' in sheet
    g.goto(URL + '#gat'); g.wait_for_timeout(200)
    assert g.locator('#app .i18n-p').count() == 0, 'ekkert bíður þýðingar á gátlistunum'
    c3.close()
    ok('leið gests á ensku: forsíða, þriggja daga listi, ísskápsblaðið og appið')

    # ---------- 7. Öryggislokun: haldin atriði standa á íslensku, merkt; engin óyfirfarin öryggisþýðing ----------
    pg.evaluate("localStorage.setItem('vidbunadur:mal', 'en')"); full(pg)
    pg.goto(URL + '#listinn'); pg.reload(); pg.wait_for_timeout(250)
    if pg.locator('#app [data-act="hz"][data-v="4"]').count(): pg.locator('#app [data-act="hz"][data-v="4"]').first.click(); pg.wait_for_timeout(250)
    if pg.locator('#app [data-act="cat"][data-v="14"]').count(): pg.locator('#app [data-act="cat"][data-v="14"]').first.click(); pg.wait_for_timeout(300)
    names = pg.evaluate("() => document.querySelector('#app').innerText")
    held = json.loads((lambda t: t[t.index('{'):t.rindex('}') + 1])((ROOT / 'src/i18n_en.js').read_text(encoding='utf-8')))['held']
    shown = [v for v in held.values() if v in names]
    assert shown, 'haldin atriði sjást ekki í flokki 14 á lengsta þrepinu'
    assert 'Haglabyssa' not in names.replace('Icelandic only', ''), 'haldið heiti birtist í stað hlutlausrar fyrirsagnar'
    for hid in ('X14-haglabyssa', 'X14-haglaskot'):
        t_ = pg.locator('#app [data-act="toggle"][data-id="%s"]' % hid)
        if t_.count(): t_.first.click(); pg.wait_for_timeout(250)
    tags = pg.locator('#app .i18n-tag').count()
    blocked = pg.evaluate("[...document.querySelectorAll('#app .i18n-b')].map(e => e.getAttribute('lang'))")
    assert tags >= 1 and blocked and all(x == 'is' for x in blocked), (tags, blocked[:3])
    ok('öryggislokun: %d haldin atriði með hlutlausri fyrirsögn, %d textar á íslensku með merkingu' % (len(shown), tags))
    c.close()
    browser.close()

# Pakkinn sjálfur: engin lokuð færsla ber enskan texta
src = (ROOT / 'src/i18n_en.js').read_text(encoding='utf-8')
EN = json.loads(src[src.index('{'):src.rindex('}') + 1])
bad = [k for k, v in EN['d'].items() if isinstance(v, list) and v[1] == 2 and v[0] != k]
assert not bad, 'lokuð færsla ber enskan texta: %r' % bad[:3]
assert EN['meta']['counts']['birt_vel'] == 0 if 'counts' in EN['meta'] else True
ok('pakkinn: lokaðar færslur bera aðeins íslenskuna (%d), engin vélþýðing birtist óyfirfarin' % sum(1 for v in EN['d'].values() if isinstance(v, list) and v[1] == 2))

if errors:
    print('VILLUR:', errors[:10]); sys.exit(1)
print('\nenska: %d próf stóðust' % len(passed))
