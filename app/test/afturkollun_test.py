"""Leið til baka: gögn sem 0.13 skrifar opnast í 0.12, og afrit úr 0.12 opnast aftur í 0.13.

Ef birta þarf 0.12 aftur eftir að heimili hefur notað 0.13 má ekkert glatast af því sem heimilið skráði.
Prófið býr til raunverulegt afrit í 0.13 með árekstri tveggja tækja (tv), les það inn í 0.12, sækir afrit
úr 0.12 og les það aftur inn í 0.13. Notar aðeins tilbúin gögn.

Keyrt:  python3 test/afturkollun_test.py SLÓÐ/Á/0.12/standalone.html
(0.12 er smíðuð úr commit 6c50f2f: cd app && python3 -I scripts/build_visuals.py && python3 -I scripts/build.py)
"""
import json, pathlib, sys
from playwright.sync_api import sync_playwright, expect

ROOT = pathlib.Path(__file__).resolve().parent.parent
NEW = (ROOT / 'dist/standalone.html').as_uri()
OLD = pathlib.Path(sys.argv[1]).resolve().as_uri() if len(sys.argv) > 1 else None
OUT = ROOT / 'test/out/afturkollun'; OUT.mkdir(parents=True, exist_ok=True)
errors, passed = [], []


def ok(name):
    passed.append(name); print('ok  ', name)


def watch(page, tag):
    page.on('pageerror', lambda e: errors.append(tag + ': ' + str(e)))
    page.on('console', lambda m: m.type == 'error' and errors.append(tag + ': ' + m.text))


def commit(page, sel, value):
    loc = page.locator(sel); loc.fill(value); loc.dispatch_event('change')


def backup(page, path):
    page.goto(page.url.split('#')[0] + '#meira')
    with page.expect_download() as d: page.locator('[data-act="backup"]').click()
    d.value.save_as(path)
    return json.loads(path.read_text(encoding='utf-8'))


def records(bundle):
    docs = bundle.get('docs') or bundle.get('data') or {}
    return {k: v for k, v in docs.items() if isinstance(v, dict)}


if not OLD:
    print(__doc__); sys.exit(2)

with sync_playwright() as p:
    b = p.chromium.launch(executable_path='/usr/bin/google-chrome')
    # 1. Heimili í 0.13: fjöldi, hak á ljósi og talið vatn
    c13 = b.new_context(accept_downloads=True, locale='is-IS'); pg = c13.new_page(); watch(pg, '0.13')
    pg.goto(NEW); commit(pg, '#q-ad', '2'); commit(pg, '#q-ch', '2'); pg.locator('#q-ch').blur()
    pg.locator('#ql-V04-1-01 input').click(); expect(pg.locator('#ql-V04-1-01')).to_have_attribute('data-st', 'on')
    pg.wait_for_timeout(300)
    a = backup(pg, OUT / 'a-013.json')
    raw = json.dumps(a, ensure_ascii=False)
    assert '"V04-1-01"' in raw, 'hakið er í afritinu'
    # 2. Annað tæki skráði sama atriði á sama tíma með öðru efni: áreksturinn verður til við innlestur
    other = json.loads(raw)
    def find(o):
        if isinstance(o, dict):
            if 'V04-1-01' in o and isinstance(o['V04-1-01'], dict) and 'u' in o['V04-1-01']: return o
            for v in o.values():
                r = find(v)
                if r is not None: return r
        return None
    holder = find(other); assert holder is not None, 'færslan V04-1-01 fannst ekki í afritinu'
    rec = dict(holder['V04-1-01']); rec['nt'] = 'Skráð á hinu tækinu'; holder['V04-1-01'] = rec
    (OUT / 'b-annad-taeki.json').write_text(json.dumps(other, ensure_ascii=False), encoding='utf-8')
    pg.goto(NEW + '#meira'); pg.locator('#bk-in').set_input_files(str(OUT / 'b-annad-taeki.json'))
    expect(pg.locator('#imp-preview')).to_contain_text('stangast á'); pg.locator('[data-act="impok"]').click()
    expect(pg.locator('#toast')).to_contain_text('Ósamræmi bíður vals: 1')
    cbk = backup(pg, OUT / 'c-013-med-arekstri.json')
    assert '"tv"' in json.dumps(cbk), 'báðar athuganir eru geymdar í afritinu'
    ok('0.13 skrifar afrit með árekstri tveggja tækja (báðar athuganir geymdar)')
    c13.close()

    # 3. Til baka í 0.12: afritið úr 0.13 opnast, hak og fjöldi haldast, ekkert hrynur
    c12 = b.new_context(accept_downloads=True, locale='is-IS'); old = c12.new_page(); watch(old, '0.12')
    old.goto(OLD + '#meira'); old.locator('#bk-in').set_input_files(str(OUT / 'c-013-med-arekstri.json'))
    expect(old.locator('#toast')).to_contain_text('Afrit lesið inn')
    old.goto(OLD + '#gat'); expect(old.locator('#ql-V04-1-01')).to_have_attribute('data-st', 'on')
    expect(old.locator('main')).to_contain_text('4 manns')
    # 0.12 skrifar færsluna upp á nýtt (hak af og á): hún þekkir ekki tv og skilur athuganirnar eftir með eldri tíma
    old.locator('#ql-V04-1-01 input').click(); expect(old.locator('#ql-V04-1-01')).to_have_attribute('data-st', 'off')
    old.locator('#ql-V04-1-01 input').click(); expect(old.locator('#ql-V04-1-01')).to_have_attribute('data-st', 'on')
    old.wait_for_timeout(300)
    for view in ['heim', 'til', 'listinn', 'yfirlit', 'netid', 'meira']:
        old.goto(OLD + '#' + view); expect(old.locator('main h1, main h2').first).to_be_visible()
    d12 = backup(old, OUT / 'd-012.json')
    assert '"V04-1-01"' in json.dumps(d12)
    ok('0.12 les afrit úr 0.13: hak og fjöldi haldast og öll svæði opnast')
    c12.close()

    # 4. Aftur fram í 0.13: afrit úr 0.12 opnast og skráningin er enn til staðar
    c2 = b.new_context(accept_downloads=True, locale='is-IS'); pg = c2.new_page(); watch(pg, '0.13 aftur')
    pg.goto(NEW + '#meira'); pg.locator('#bk-in').set_input_files(str(OUT / 'd-012.json'))
    pg.wait_for_function("() => document.querySelector('[data-act=\"impok\"]') || /bætti engu/.test((document.querySelector('#toast') || {}).textContent || '')")
    if pg.locator('[data-act="impok"]').count(): pg.locator('[data-act="impok"]').click()
    pg.goto(NEW + '#gat'); expect(pg.locator('#ql-V04-1-01')).to_have_attribute('data-st', 'on')
    expect(pg.locator('#cf-banner')).to_have_count(0)                     # nýrri skráning í 0.12 leysti áreksturinn: hann vaknar ekki aftur
    ok('0.13 les afrit sem 0.12 skrifaði: skráningin er enn til staðar og úreltur árekstur vaknar ekki aftur')
    c2.close(); b.close()

print('\n%d próf um leið til baka stóðust%s' % (len(passed), ', engar villur í console' if not errors else ''))
if errors:
    print('\n'.join(errors[:20])); sys.exit(1)
