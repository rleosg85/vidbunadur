"""Þekja ensku: opnar appið á ensku með raunhæfum gögnum, fer um alla skjái og bókina, og skráir texta sem stendur enn á íslensku.

Úttak: test/out/enska/thekja.json  { "skjáir": { skjár: [strengir] }, "allir": { strengur: fjöldi skjáa }, "lokad": [...] }
Notað til að finna það sem vantar á ensku. Prófin sjálf eru í browser_test.py.

Keyrt:  python3 test/enska_thekja.py [afrit.json]
"""
import json, pathlib, sys
from playwright.sync_api import sync_playwright, expect

ROOT = pathlib.Path(__file__).resolve().parent.parent
URL = (ROOT / 'dist/standalone.html').as_uri()
OUT = ROOT / 'test/out/enska'; OUT.mkdir(parents=True, exist_ok=True)
BK = pathlib.Path(sys.argv[1]) if len(sys.argv) > 1 else ROOT / 'test/out/afrit.json'
VIEWS = ['gat', 'bok', 'byrja', 'heim', 'yfirlit', 'listinn', 'til', 'rof', 'netid', 'vetur', 'meira']
errors = []
with sync_playwright() as p:
    b = p.chromium.launch(executable_path='/usr/bin/google-chrome')
    ctx = b.new_context(locale='en-GB', accept_downloads=True)
    ctx.add_init_script("try{localStorage.setItem('vidbunadur:mal','en')}catch(e){}")
    pg = ctx.new_page()
    pg.on('pageerror', lambda e: errors.append(str(e)))
    pg.goto(URL + '#meira')
    expect(pg.locator('html')).to_have_attribute('lang', 'en')
    if BK.exists():
        pg.locator('#bk-in').set_input_files(str(BK))
        pg.wait_for_timeout(400)
        if pg.locator('[data-act="impok"]').count(): pg.locator('[data-act="impok"]').click()
        pg.wait_for_timeout(300)
    if pg.locator('[data-act="vmode"][data-v="0"]').count(): pg.locator('[data-act="vmode"][data-v="0"]').click()
    res, allc = {}, {}
    for v in VIEWS + ['simple']:
        if v == 'simple':
            pg.goto(URL + '#meira'); pg.locator('[data-act="vmode"][data-v="1"]').click()
        pg.goto(URL + ('#bok' if v != 'bok' else '#gat')); pg.wait_for_timeout(150)
        pg.goto(URL + '#' + ('gat' if v == 'simple' else v)); pg.wait_for_timeout(250)
        got = pg.evaluate("[...document.querySelectorAll('#app .i18n-p')].map(e => e.textContent.replace(/\\s+/g,' ').trim())")
        blocked = pg.evaluate("[...document.querySelectorAll('#app .i18n-b')].map(e => e.textContent.replace(/\\s+/g,' ').trim())")
        res[v] = {'bida': sorted(set(got)), 'lokad': sorted(set(blocked))}
        for s in set(got): allc[s] = allc.get(s, 0) + 1
    # Bókin á skjánum: allir hlutar
    pg.goto(URL + '#bok'); pg.wait_for_timeout(200)
    parts = pg.evaluate("[...document.querySelectorAll('[data-act=\"book\"],[data-act=\"bookview\"]')].map(b => b.dataset.v || '')")
    book = set(); bblocked = set()
    for part in sorted(set(parts)):
        pg.evaluate("v => { var b = document.createElement('button'); b.dataset.act = 'bookview'; b.dataset.v = v; b.id='__bv'; document.body.appendChild(b); b.click(); b.remove(); }", part)
        pg.wait_for_timeout(500)
        sr = "document.querySelector('#bookview .bv-host').shadowRoot"
        for s in pg.evaluate("(" + sr + " ? [..." + sr + ".querySelectorAll('.i18n-p')] : []).map(e => e.textContent.replace(/\\s+/g,' ').trim())"): book.add(s)
        for s in pg.evaluate("(" + sr + " ? [..." + sr + ".querySelectorAll('.i18n-b')] : []).map(e => e.textContent.replace(/\\s+/g,' ').trim())"): bblocked.add(s)
        pg.keyboard.press('Escape'); pg.wait_for_timeout(150)
    res['bok-skjar'] = {'bida': sorted(book), 'lokad': sorted(bblocked)}
    for s in book: allc[s] = allc.get(s, 0) + 1
    b.close()
out = {'skjair': res, 'allir': dict(sorted(allc.items(), key=lambda x: (-x[1], x[0]))), 'villur': errors}
(OUT / 'thekja.json').write_text(json.dumps(out, ensure_ascii=False, indent=1), encoding='utf-8')
print({k: (len(v['bida']), len(v['lokad'])) for k, v in res.items()}, 'ólíkir strengir:', len(allc), 'villur:', len(errors))
