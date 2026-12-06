"""Skrið á ensku: smellir á hvern hnapp á hverjum skjá, í tómu kerfi og með raunhæfum gögnum, og skráir texta sem stendur enn á íslensku.

Bætir við enska_thekja.py: hún skoðar skjáina eins og þeir opnast, þetta skrið opnar líka spjöld, form, skref og staðfestingar.
Hnappar sem eyða, sækja skrár, afrita eða skipta um tungumál eru ekki snertir.

Úttak: test/out/enska/skrid.json  { "bida": { strengur: [hvar] }, "lokad": { strengur: [hvar] }, "villur": [...] }
Keyrt:  python3 test/enska_skrid.py [afrit.json]
"""
import json, pathlib, sys
from playwright.sync_api import sync_playwright

ROOT = pathlib.Path(__file__).resolve().parent.parent
URL = (ROOT / 'dist/standalone.html').as_uri()
OUT = ROOT / 'test/out/enska'; OUT.mkdir(parents=True, exist_ok=True)
BK = pathlib.Path(sys.argv[1]) if len(sys.argv) > 1 else ROOT / 'test/out/afrit.json'
VIEWS = ['byrja', 'gat', 'bok', 'heim', 'yfirlit', 'listinn', 'til', 'rof', 'netid', 'vetur', 'meira', 'innkaup']
FIX = ROOT / 'test/fixtures/heimili-v1.json'
SKIP = {'lang', 'vmode', 'wipe', 'wipeask', 'wipeno', 'baldel', 'baldelask', 'pldel', 'gudel', 'pdel', 'delitem',
        'editreset', 'hreset', 'rvclear', 'tilclear', 'impok', 'impno', 'decrypt', 'backup', 'backupnow', 'offline',
        'tasksfile', 'shopcsv', 'listcsv', 'invcsv', 'tilcsv', 'print', 'book', 'copysel', 'taskscopy', 'shopcopy',
        'bookview', 'bookzoom', 'bookclose', 'saveretry', 'retry', 'plrm', 'plcsv', 'rcx', 'plorder'}
PER_VIEW = 45
COLLECT = """() => {
  const t = e => e.textContent.replace(/\\s+/g, ' ').trim();
  const IS = /[áðéíóúýþæöÁÐÉÍÓÚÝÞÆÖ]/, I = window.VB_I18N, a = [];
  for (const e of document.querySelectorAll('#app [aria-label], #app [title], #app [placeholder], #app [alt]'))
    for (const k of ['aria-label', 'title', 'placeholder', 'alt']) { if (e.closest('[translate="no"]')) continue; const v = e.getAttribute(k); if (v && IS.test(v) && !(I && I.isUser(v))) a.push(k + '=' + v); }
  return { p: [...document.querySelectorAll('.i18n-p')].map(t).concat(a), b: [...document.querySelectorAll('.i18n-b')].map(t) };
}"""
bida, lokad, errors = {}, {}, []


def note(where, got):
    for s in got['p']:
        if s: bida.setdefault(s, set()).add(where)
    for s in got['b']:
        if s: lokad.setdefault(s, set()).add(where)


def save():
    out = {'bida': {k: sorted(v) for k, v in sorted(bida.items())}, 'lokad': {k: sorted(v) for k, v in sorted(lokad.items())}, 'villur': errors}
    (OUT / 'skrid.json').write_text(json.dumps(out, ensure_ascii=False, indent=1), encoding='utf-8')


def seed_plan(pg):
    """Innkaup: áætlun úr reiknivélinni lesin inn, vatn pantað og hluti þess móttekinn, svo skjárinn sýni lista, pöntun og móttöku."""
    pg.goto(URL + '#innkaup'); pg.wait_for_timeout(200)
    pg.locator('#pl-in').set_input_files(str(FIX)); pg.wait_for_timeout(200)
    note('innkaup:forskodun', pg.evaluate(COLLECT))
    pg.locator('[data-act="plok"]').click(); pg.wait_for_timeout(200)
    for li in pg.locator('#pl-act ul.shop').first.locator(':scope > li').all():
        cb = li.locator('input[data-chg="plomit"]')
        if li.get_attribute('data-id') != 'water' and cb.count() and cb.is_checked(): cb.uncheck(); pg.wait_for_timeout(80)
    pg.locator('[data-act="plorder"]').click(); pg.wait_for_timeout(200)
    pg.locator('article.order [data-act="rcopen"]').first.click(); pg.locator('#rc-q').fill('20')
    pg.locator('#rc-form button[type=submit]').click(); pg.wait_for_timeout(200)
    pg.locator('article.order [data-act="rcopen"]').first.click(); pg.locator('#rc-q').fill('70')
    pg.locator('#rc-form button[type=submit]').click(); pg.wait_for_timeout(200)
    note('innkaup:umfram', pg.evaluate(COLLECT))
    pg.locator('[data-act="rcno"]').click(); pg.wait_for_timeout(100)


def crawl(pg, label):
    for v in VIEWS:
        pg.goto(URL + '#' + v); pg.wait_for_timeout(200)
        note(label + ':' + v, pg.evaluate(COLLECT))
        acts = pg.evaluate("""() => { const seen = new Set(), out = [];
            for (const e of document.querySelectorAll('#app [data-act]')) {
              if (e.offsetParent === null) continue;
              const k = e.dataset.act + '|' + (e.dataset.v || '') + '|' + (e.dataset.id || '') + '|' + (e.dataset.c || '');
              if (seen.has(k)) continue; seen.add(k);
              out.push([e.dataset.act, e.dataset.v || null, e.dataset.id || null, e.dataset.c || null]); }
            return out; }""")
        n = 0
        for act, dv, did, dc in acts:
            if act in SKIP or n >= PER_VIEW: continue
            n += 1
            if pg.evaluate('location.hash') != '#' + v:
                pg.evaluate('h => { location.hash = h; }', '#' + v); pg.wait_for_timeout(150)
            sel = '#app [data-act="%s"]' % act + ''.join('[data-%s="%s"]' % (a, b.replace('"', '\\"')) for a, b in (('v', dv), ('id', did), ('c', dc)) if b)
            try:
                pg.locator(sel).first.click(timeout=800)
                pg.wait_for_timeout(120)
                note(label + ':' + v + ':' + act, pg.evaluate(COLLECT))
                pg.keyboard.press('Escape')
            except Exception:
                pass
        save()


with sync_playwright() as p:
    b = p.chromium.launch(executable_path='/usr/bin/google-chrome')
    for label, data in (('tomt', None), ('gogn', BK if BK.exists() else None)):
        ctx = b.new_context(locale='en-GB', accept_downloads=True)
        ctx.add_init_script("try{localStorage.setItem('vidbunadur:mal','en')}catch(e){}")
        pg = ctx.new_page()
        pg.on('pageerror', lambda e: errors.append(str(e)[:300]))
        pg.on('dialog', lambda d: d.dismiss())
        pg.goto(URL + '#meira'); pg.wait_for_timeout(300)
        if data:
            pg.locator('#bk-in').set_input_files(str(data)); pg.wait_for_timeout(400)
            if pg.locator('[data-act="impok"]').count(): pg.locator('[data-act="impok"]').click()
            pg.wait_for_timeout(300)
        seed_plan(pg)
        crawl(pg, label)
        pg.goto(URL + '#meira'); pg.wait_for_timeout(200)
        if pg.locator('[data-act="vmode"][data-v="1"]').count():
            pg.locator('[data-act="vmode"][data-v="1"]').click(); pg.wait_for_timeout(200)
            for v in ('gat', 'heim'):
                pg.goto(URL + '#' + v); pg.wait_for_timeout(200)
                note(label + ':einfalt:' + v, pg.evaluate(COLLECT))
        ctx.close()
    b.close()
save()
print('bíða:', len(bida), 'lokað:', len(lokad), 'villur:', len(errors))
