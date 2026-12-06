"""Vafrapróf á Viðbúnaðarkerfinu. Keyrt með: python3 test/browser_test.py"""
import json, pathlib, re, subprocess, sys, time
from playwright.sync_api import sync_playwright, expect

ROOT = pathlib.Path(__file__).resolve().parent.parent
URL = (ROOT / 'dist/standalone.html').as_uri()
OUT = ROOT / 'test/out'
_seed_txt = (ROOT / 'src/seed.js').read_text(encoding='utf-8')
EV = json.JSONDecoder().raw_decode(_seed_txt[_seed_txt.index('{', _seed_txt.index('window.VB_SEED')):])[0]['efni']['v']   # efnisútgáfan sem prófin miða við (0.13: lesin úr grunninum)
APPV = re.search(r"var VERSION = '([^']+)'", (ROOT / 'src/core.js').read_text(encoding='utf-8')).group(1)   # útgáfa appsins, lesin úr kóðanum (0.14)
OUT.mkdir(exist_ok=True)
errors, passed = [], []

def watch(page, tag):
    page.on('console', lambda m: errors.append((tag, m.type, m.text)) if m.type == 'error' else None)
    page.on('pageerror', lambda e: errors.append((tag, 'pageerror', str(e))))

def ok(name):
    passed.append(name)
    print('ok  ', name)

def open_extra(page, iid):
    """Eigin viðmið, notkun og athugasemdir eru einum smelli neðar á spjaldinu, nema þar sem eitthvað er þegar skráð."""
    d = page.locator('#d-%s details.vb-extra' % iid)
    if d.evaluate('e => !e.open'): d.locator('summary').click()
    expect(d).to_have_attribute('open', '')

def import_backup(page, path):
    """0.13: innlestur afrits sýnir fyrst forskoðun. Ef afritið bætir einhverju við er „Lesa inn“ valið, annars kemur skilaboðið beint."""
    page.locator('#bk-in').set_input_files(str(path))
    page.wait_for_function("() => document.querySelector('[data-act=\"impok\"]') || /bætti engu|ekki gilt|Afritið er/.test((document.querySelector('#toast') || {}).textContent || '')")
    if page.locator('[data-act="impok"]').count():
        page.locator('[data-act="impok"]').click()

def commit(page, sel, value):
    """Skrifar í reit og lætur change-atburðinn skila sér."""
    loc = page.locator(sel)
    loc.fill(value)
    loc.dispatch_event('change')

MOCK = r"""
window.__db = { docs: {}, writes: [], subs: [] };
window.__downloads = [];
(function () {
  var store = window.__db;
  function snap() {
    var docs = Object.keys(store.docs).map(function (full) {
      var body = store.docs[full];
      return { id: full.split('/').pop(), exists: true, data: function () { return JSON.parse(JSON.stringify(body)); }, metadata: { fromCache: false, hasPendingWrites: false } };
    });
    return { docs: docs, size: docs.length, empty: !docs.length, metadata: { fromCache: false, hasPendingWrites: false }, docChanges: function () { return []; } };
  }
  store.notify = function () { store.subs.forEach(function (cb) { setTimeout(function () { cb(snap()); }, 0); }); };
  function merge(t, s) { for (var k in s) { if (s[k] && typeof s[k] === 'object' && !Array.isArray(s[k]) && t[k] && typeof t[k] === 'object') merge(t[k], s[k]); else t[k] = s[k]; } }
  var db = { collection: function (path) { return {
    path: path,
    doc: function (id) { var full = path + '/' + id; return {
      id: id, path: full,
      set: function (data) { store.writes.push(['set', id, Object.keys(data.r).length]); store.docs[full] = JSON.parse(JSON.stringify(data)); store.notify(); return Promise.resolve(); },
      update: function (data) {
        if (!store.docs[full]) return Promise.reject({ code: 'invalid_argument', message: 'no such document' });
        store.writes.push(['update', id, Object.keys(data.r)]); merge(store.docs[full], JSON.parse(JSON.stringify(data))); store.notify(); return Promise.resolve();
      }
    }; },
    onSnapshot: function (next) { store.subs.push(next); setTimeout(function () { next(snap()); }, 40); return function () {}; }
  }; } };
  var user = { id: function () { return Promise.resolve('u_test'); } };
  var downloads = { save: function (req) { window.__downloads.push({ filename: req.filename, text: String(req.data) }); return Promise.resolve({ status: 'saved' }); } };
  window.claude = { use: function (name) { return Promise.resolve({ db: db, user: user, downloads: downloads }[name] || null); } };
})();
"""

with sync_playwright() as p:
    browser = p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--no-sandbox'])
    def full_context(base=URL, tier=3, **kw):
        """Frá 0.10 opnast nýtt eintak í einfalda viðmótinu. Prófin á öllu kerfinu velja því „Allt kerfið“ undir Meira, eins og notandi gerir,
        áður en prófið sjálft hefst. Frá 0.14.1 byrjar allt kerfið á 72 klst.; prófin velja þrjá mánuði í stikunni efst, eins og þau miðuðu
        við áður, nema tier=None (prófið á sjálfgefnu þrepi). Hjálparsíðan er opin á meðan samhengið lifir. Prófin á einfalda viðmótinu (K)
        nota hreint eintak. (Stillingin er ekki skrifuð í geymsluna úr ræsiskriftu: lestur úr localStorage við upphaf endurhleðslu skilar
        stundum tómu í þessum vafra.)"""
        c = browser.new_context(**kw)
        t = c.new_page(); t.goto(base + '#meira'); t.locator('#mode-row [data-v="0"]').click()
        expect(t.locator('.tabs-top a')).to_have_count(7)
        if tier:
            t.locator('[data-act="hz"][data-v="%d"]' % tier).click()
            expect(t.locator('[data-act="hz"][data-v="%d"]' % tier)).to_have_attribute('aria-pressed', 'true')
        t.wait_for_timeout(300)
        return c

    # ---------- A. Ein skrá, engin tenging: listinn, staða, vatnsdagar, geymsla ----------
    ctx = full_context(tier=None, viewport={'width': 1280, 'height': 900}, locale='is-IS', accept_downloads=True)   # sjálfgefið þrep prófað hér
    page = ctx.new_page(); watch(page, 'A')
    page.goto(URL)
    # forsíðan er leiðarvísir kerfisins: það sem er, það sem þarf, hvað brestur fyrst, og næsta skref
    expect(page.locator('.tabs-top a')).to_have_text(['Forsíða', 'Til', 'Listinn', 'Staðan', 'Rof', 'Hópur', 'Meira'])
    expect(page.locator('.tabs-top a').first).to_have_attribute('aria-current', 'page')
    expect(page.locator('.lead h1')).to_have_text('Það sem er og það sem þarf')
    expect(page.locator('.lead-find p').first).to_have_text('Hópurinn er óskráður. Þrepið er 72 klst., 3 dagar.')   # kerfið gefur sér hvorki hóp né lengra þrep
    expect(page.locator('.lead-find .hint')).to_contain_text('aðrir sem opna síðuna sjá það ekki')
    expect(page.locator('.lead-find a[href="#netid"]')).to_have_text('Skrá hópinn')          # hópurinn er skráður frá forsíðunni, ekki gefinn
    expect(page.locator('.door')).to_have_count(3)
    expect(page.locator('.door-1 .door-h')).to_have_text('Telja það sem ég á')      # tómt eintak: engin núlltala, heldur fyrsta verkið (V-01)
    expect(page.locator('.door-1 .door-n')).to_have_count(0)
    expect(page.locator('.door-1 .door-t')).to_contain_text('Ekkert talið enn')
    expect(page.locator('.door').nth(1).locator('.door-h')).to_have_text('Engin vöntun skráð enn'); expect(page.locator('.door').nth(1).locator('.door-n')).to_have_count(0)
    expect(page.locator('.ntubes')).to_have_count(0)                               # ótalið er ekki núll: engar tómar súlur
    expect(page.locator('.door').nth(2).locator('.door-h')).to_have_text('Skráðu fjölda í hópnum.')
    expect(page.locator('.guide li')).to_have_count(6)
    expect(page.locator('.guide li[data-next="1"] h3')).to_contain_text('Hópurinn')
    expect(page.locator('.cidx-b')).to_have_count(15)
    expect(page.locator('.navl a')).to_have_count(6)                               # 0.15: Innkaup bættist við
    expect(page.locator('.navl a[href="#innkaup"]')).to_have_count(1)
    page.locator('.door-1').click()                                           # fyrstu dyrnar á tómu eintaki: talning, vatnið fyrst
    expect(page).to_have_url(re.compile('#listinn$'))
    expect(page.locator('#f-cat')).to_have_value('1')
    expect(page.locator('.crow').first).to_be_visible()
    page.locator('[data-act="lmode"][data-v="0"]').click()                    # aftur í merkingarham
    page.locator('.tabs-top a[data-view="til"]').click()                      # listinn sem byggist upp jafnóðum og merkt er við
    expect(page).to_have_url(re.compile('#til$'))
    expect(page.locator('#h-til')).to_have_text('Það sem er til og í vinnslu')
    expect(page.locator('main')).to_contain_text('Ekkert er merkt enn.')
    expect(page.locator('.tabs-top .tabn')).to_have_text('')
    page.goto(URL + '#yfirlit')
    expect(page.locator('.lead h1')).to_have_text('Skráðu fjölda í hópnum.')
    expect(page.locator('.need-p')).to_have_count(0)
    expect(page.locator('.gauges .gauge')).to_have_count(15)
    expect(page.locator('.chain .gauge')).to_have_count(7)
    expect(page.locator('#sync')).to_have_text('Vistað á þessu tæki')
    expect(page.locator('[data-act="hz"][data-v="1"]')).to_have_attribute('aria-pressed', 'true')   # sjálfgefið þrep er 72 klst., líka í öllu kerfinu
    expect(page.locator('.gauges .gauge .gn').first).to_have_text('0/5')
    page.locator('[data-act="hz"][data-v="3"]').click()
    expect(page.locator('.gauges .gauge .gn').first).to_have_text('0/40')
    page.locator('[data-act="hz"][data-v="4"]').click()
    expect(page.locator('.gauges .gauge .gn').first).to_have_text('0/50')
    ok('yfirlit: 15 mælar, þrep uppsöfnuð, sjálfgefið þrep 72 klst., ekkert talið tilbúið í byrjun')

    page.locator('.gauges .gauge').first.click()
    expect(page).to_have_url(re.compile('#listinn$'))
    expect(page.locator('#f-cat')).to_have_value('1')
    expect(page.locator('.item')).to_have_count(50)
    expect(page.locator('h3.sub')).to_have_count(7)
    page.locator('details.ref summary').click()
    expect(page.locator('.ref-t tbody tr')).to_have_count(10)
    expect(page.locator('.ref-t')).to_contain_text('Bullsjóða tært vatn í 1 mínútu')
    page.locator('#it-V01-1-01 [data-v="v"]').click()
    expect(page.locator('.tabs-top .tabn')).to_have_text('1')                 # talan á flipanum Til hækkar um leið
    expect(page.locator('#it-V01-1-01 .state')).to_contain_text('Tilbúið, staðfest')
    expect(page.locator('#it-V01-1-01 .g')).to_have_class(re.compile('s-ready'))
    page.locator('#it-V01-1-01 [data-act="toggle"]').click()
    expect(page.locator('#d-V01-1-01')).to_contain_text('3 L á mann á dag, talið í mest 14 daga')
    commit(page, '#qp-V01-1-01-A', '36')
    expect(page.locator('#qp-V01-1-01-A')).to_have_value('36')
    expect(page.locator('#it-V01-1-01 .qty')).to_have_text('Talið 36 L')
    expect(page.locator('#it-V01-1-01 .state')).to_contain_text('Tilbúið')
    page.locator('#it-V01-1-02 [data-v="m"]').click()
    expect(page.locator('#it-V01-1-02 .state')).to_have_text('Vantar')
    # magn skráð á óyfirfarið atriði án viðmiðs merkir það „til“; handmerking gengur fyrir þar til magnið breytist
    page.locator('#it-V01-2-02 [data-act="toggle"]').click()
    commit(page, '#qp-V01-2-02-A', '20'); commit(page, '#un-V01-2-02', 'L')
    expect(page.locator('#it-V01-2-02 .state')).to_have_text('Til, óprófað')
    page.locator('#it-V01-2-02 [data-v="m"]').click()
    expect(page.locator('#it-V01-2-02 .state')).to_have_text('Vantar')
    page.locator('#it-V01-2-02 [data-v="m"]').click()   # sama merking aftur hreinsar, og þá ræður magnið
    expect(page.locator('#it-V01-2-02 .state')).to_have_text('Til, óprófað')
    commit(page, '#qp-V01-2-02-A', '')
    expect(page.locator('#it-V01-2-02 .state')).to_have_text('Óyfirfarið')
    ok('listinn: merkingar, magn og staður')

    page.goto(URL + '#netid')
    commit(page, '#hh-ad', '2'); commit(page, '#hh-ch', '2')
    page.goto(URL + '#yfirlit')
    # hver dvalarstaður er metinn fyrir sig: vatnið er á A, svo á B vantar það frá fyrsta degi
    expect(page.locator('.lead h1')).to_have_text('Fyrst brestur: drykkjarvatn')
    expect(page.locator('.lead p').first).to_contain_text('Móttökustaður (B): vantar frá fyrsta degi. Ekkert nýtanlegt geymt vatn er á staðnum.')
    expect(page.locator('.need-p')).to_have_count(2)
    expect(page.locator('.need-p').first.locator('h3')).to_have_text('Heimili (A)')
    expect(page.locator('.need-p').first.locator('.need')).to_have_count(10)
    a_water = page.locator('.need-p').first.locator('.need').first
    expect(a_water).to_have_class(re.compile('n-short'))
    expect(a_water.locator('.need-n')).to_have_text('Drykkjarvatn')
    expect(a_water.locator('.need-d')).to_have_text('dagur 4')            # 36 L ÷ 12 L á dag = 3 dagar, þrýtur á fjórða degi
    expect(a_water.locator('.need-t')).to_contain_text('Geymt vatn dugar í 3 daga. Fyrsti dagur án drykkjarvatns er dagur 4. Dagana 4 til 365 (362 daga) þarf staðfesta vatnsleið. Engin vatnsleið er skráð á staðnum: ból, hreinsun og mæld afköst vantar.')   # breytt 0.13 (úttekt W4)
    expect(page.locator('.need-p').nth(1).locator('.need').first).to_have_class(re.compile('n-none'))
    expect(page.locator('.need-p').first.locator('.need.n-unknown')).to_have_count(9)
    expect(page.locator('.fact .big-i').first).to_have_text('3 daga')
    expect(page.locator('.fact').first).to_contain_text('4 × 15 L = 60 L á dag')
    expect(page.locator('.gauges .gauge .gn').first).to_have_text('0/50')   # 36 L af 168 L viðmiði fjögurra í tvær vikur
    page.locator('[data-act="hz"][data-v="1"]').click()
    expect(page.locator('.gauges .gauge .gn').first).to_have_text('1/5')    # á 72 klst. þrepinu er viðmiðið 36 L
    page.locator('[data-act="hz"][data-v="4"]').click()
    page.wait_for_timeout(300)
    page.reload()
    expect(page.locator('.lead h1')).to_have_text('Fyrst brestur: drykkjarvatn')
    expect(page.locator('.fact .big-i').first).to_have_text('3 daga')
    ok('yfirlit: hvað brestur fyrst á hverjum dvalarstað, vatnsdagar (36 L / 4 manns = 3 dagar), gögn lifa endurhleðslu')

    page.locator('.attn button').first.click()
    expect(page).to_have_url(re.compile('#listinn$'))
    expect(page.locator('#d-V01-1-02')).to_be_visible()
    ok('yfirlit → listinn: opnar atriðið sem þarf athygli')

    # vatnskeðjan: síun til en óprófuð, suða prófuð, og hlekkur opnar undirflokkinn
    page.locator('#it-X01-1-01 [data-v="h"]').click(); page.locator('#it-X01-1-02 [data-v="v"]').click()
    page.goto(URL + '#yfirlit')
    expect(page.locator('.fact').first).to_contain_text('1 af 5 aðferðum til að gera vatn drykkjarhæft er tilbúin: suða. Til en óprófað: síun.')
    page.locator('.chain .gauge[data-g="mael"]').click()
    expect(page).to_have_url(re.compile('#listinn$'))
    expect(page.locator('#g-1-mael')).to_be_in_viewport()
    expect(page.locator('#it-X01-2-06 .it-n')).to_contain_text('Prófstrimlar fyrir vatn')
    ok('vatn: keðjan frá bóli að glasi, aðferðir taldar, hlekkur opnar undirflokk')

    # eigið atriði
    page.locator('#a-n').fill('Vatnstankur 200 L í geymslu')
    page.locator('#a-c').select_option('1'); page.locator('#a-t').select_option('2'); page.locator('#a-k').select_option('Búnaður')
    page.locator('form[data-form="additem"] button[type=submit]').click()
    expect(page.locator('.item .own', has_text='Eigið atriði')).to_have_count(1)
    expect(page.locator('.item')).to_have_count(51)
    expect(page.locator('#g-1-eigin')).to_be_visible()
    ok('listinn: eigið atriði bætist við')

    # allt á atriðinu er breytanlegt: heiti, skýring, viðmið og þrep. Upprunalegi textinn geymist.
    page.locator('#it-X01-1-03 [data-act="edit"]').click()
    expect(page.locator('#en-X01-1-03')).to_be_focused()
    commit(page, '#en-X01-1-03', 'Micropur-töflur í bakpokanum')
    expect(page.locator('#it-X01-1-03 .it-n')).to_have_text('Micropur-töflur í bakpokanum')
    expect(page.locator('#it-X01-1-03 .edb')).to_have_text('Breytt')
    commit(page, '#em-X01-1-03', 'Tvær pakkningar, önnur í bílnum')
    expect(page.locator('#d-X01-1-03 .spec')).to_contain_text('Tvær pakkningar, önnur í bílnum')
    commit(page, '#eq-X01-1-03', '4'); page.locator('#ep-X01-1-03').select_option('h'); commit(page, '#eu-X01-1-03', 'pakkar')
    expect(page.locator('#it-X01-1-03 .qty')).to_have_text('Viðmið 4 pakkar')
    page.locator('#et-X01-1-03').select_option('2')
    expect(page.locator('#it-X01-1-03 .b-t')).to_have_text('2 vikur')
    page.wait_for_timeout(300); page.reload()
    page.locator('#f-cat').select_option('1')
    expect(page.locator('#it-X01-1-03 .it-n')).to_have_text('Micropur-töflur í bakpokanum')
    expect(page.locator('#it-X01-1-03 .qty')).to_have_text('Viðmið 4 pakkar')
    page.locator('#f-q').fill('micropur'); page.wait_for_timeout(350)
    expect(page.locator('.item')).to_have_count(1)
    page.locator('#f-q').fill(''); page.wait_for_timeout(350)
    page.locator('#it-X01-1-03 [data-act="edit"]').click()
    page.locator('#d-X01-1-03 [data-act="editreset"]').click()
    expect(page.locator('#it-X01-1-03 .it-n')).to_have_text('Sótthreinsitöflur ætlaðar drykkjarvatni')
    expect(page.locator('#it-X01-1-03 .edb')).to_have_text('')
    expect(page.locator('#it-X01-1-03 .qty')).to_have_text('')
    # eigið atriði fært í annan flokk og til baka: staðan fylgir því
    own = page.locator('.item', has_text='Vatnstankur 200 L í geymslu')
    oid = own.get_attribute('id').replace('it-', '')
    own.locator('[data-v="h"]').click()
    own.locator('[data-act="edit"]').click()
    page.locator(f'#ec-{oid}').select_option('3')
    expect(page.locator('#toast')).to_contain_text('Atriðið er fært í flokkinn Hiti og skjól.')
    page.locator('#f-cat').select_option('3')
    expect(page.locator(f'#it-{oid} .state')).to_have_text('Til, óprófað')
    page.locator(f'#it-{oid} [data-act="edit"]').click()
    page.locator(f'#ec-{oid}').select_option('1')
    page.locator('#f-cat').select_option('1')
    expect(page.locator(f'#it-{oid} .state')).to_have_text('Til, óprófað')
    page.locator(f'#it-{oid} [data-v="h"]').click()                          # sama merking aftur hreinsar
    expect(page.locator(f'#it-{oid} .state')).to_have_text('Óyfirfarið')
    ok('breytingar: heiti, skýring, viðmið, þrep og flokkur atriðis eru breytanleg og endurstillanleg')

    # fyrirsagnir flokka og undirflokka eru breytanlegar
    page.locator('.group-h [data-act="hedit"]').click()
    commit(page, '#he-n', 'Vatn og vatnsból')
    page.locator('.hedc [data-act="hedit"]').click()
    expect(page.locator('#c-1')).to_have_text('Vatn og vatnsból')
    expect(page.locator('#f-cat option[value="1"]')).to_have_text('Vatn og vatnsból')
    page.locator('#g-1-sia [data-act="hedit"]').click()
    commit(page, '#he-n', 'Síur og forhreinsun')
    page.locator('.hedc [data-act="hedit"]').click()
    expect(page.locator('#g-1-sia')).to_contain_text('Síur og forhreinsun')
    page.locator('#g-1-sia [data-act="hedit"]').click(); page.locator('[data-act="hreset"]').click()
    expect(page.locator('#g-1-sia')).to_contain_text('Forhreinsun og síun')
    page.locator('.group-h [data-act="hedit"]').click(); page.locator('[data-act="hreset"]').click()
    expect(page.locator('#c-1')).to_have_text('Vatn')
    ok('breytingar: fyrirsagnir flokka og undirflokka eru breytanlegar og endurstillanlegar')

    # leit
    page.locator('#f-cat').select_option('0')
    expect(page.locator('.cidx-b')).to_have_count(15)
    expect(page.locator('.item')).to_have_count(0)
    page.locator('#f-q').fill('rafstöð'); page.wait_for_timeout(350)
    assert page.locator('.item').count() >= 2
    expect(page.locator('#f-q')).to_be_focused()
    page.locator('#f-q').fill(''); page.wait_for_timeout(350)
    page.locator('#f-st').select_option('gap')
    expect(page.locator('.item')).to_have_count(2)   # brúsana vantar og vatnið er til að hluta
    expect(page.locator('#it-V01-1-01 .qty')).to_have_text('Talið 36 af 168 L, vantar 132 upp á viðmið')
    page.locator('#f-st').select_option('')
    ok('listinn: flokkayfirlit, leit og stöðusía')

    # nýju flokkarnir: veiðar og sjálfsvörn, með undirflokkum og lagayfirliti
    page.locator('.cidx-b', has_text='Veiðar og fiskveiðar').click()
    expect(page.locator('#f-cat')).to_have_value('14')
    expect(page.locator('.item')).to_have_count(68)
    expect(page.locator('h3.sub')).to_have_count(9)
    expect(page.locator('#it-X14-silunganet .it-n')).to_contain_text('Silunganet')
    expect(page.locator('#it-X14-haglabyssa .qty')).to_have_text('Viðmið 1 stk.')
    page.locator('details.ref summary').click()
    expect(page.locator('.ref-t tbody tr')).to_have_count(9)
    expect(page.locator('.ref-t')).to_contain_text('sjóstöng og handfæri án sjálfvirkni')
    expect(page.locator('.ref-t')).to_contain_text('hvorki selja né fénýta á annan hátt')
    expect(page.locator('.ref-t')).to_contain_text('sérstöku leyfi Fiskistofu til eigin nytja')
    page.locator('[data-act="jump"][data-t="g-14-verkun"]').click()
    expect(page.locator('#g-14-verkun')).to_be_in_viewport()
    page.locator('#f-cat').select_option('15')
    expect(page.locator('.item')).to_have_count(62)
    expect(page.locator('.ref-t')).to_contain_text('Neyðarvörn')
    expect(page.locator('.ref-t')).to_contain_text('piparúða')
    page.locator('#it-X15-neydarvorn [data-act="toggle"]').click()
    expect(page.locator('#d-X15-neydarvorn')).to_contain_text('Almenn hegningarlög')
    ok('veiðar og sjálfsvörn: tveir nýir flokkar með undirflokkum og lagayfirliti')

    # talning: það sem er til á hverjum stað á móti viðmiði
    page.locator('#f-cat').select_option('2')
    page.locator('[data-act="lmode"][data-v="1"]').click()
    expect(page.locator('#it-X02-velta')).to_have_count(0)       # áætlun er ekki talin
    expect(page.locator('#it-X02-hrisgrjon .qty')).to_have_text('Viðmið 125 kg')     # 100 g × 3,4 fullorðinsígildi × 365 dagar
    commit(page, '#c-X02-hrisgrjon', '46')
    expect(page.locator('#it-X02-hrisgrjon .qty')).to_have_text('Talið 46 af 125 kg, vantar 79 upp á viðmið')
    expect(page.locator('#it-X02-hrisgrjon .g')).to_have_class(re.compile('s-partial'))
    page.locator('#c-pl').select_option('B')
    expect(page.locator('#c-X02-hrisgrjon')).to_have_value('')
    commit(page, '#c-X02-hrisgrjon', '100')
    expect(page.locator('#it-X02-hrisgrjon .qty')).to_have_text('Talið 146 kg, viðmið 125')
    expect(page.locator('#it-X02-hrisgrjon .g')).to_have_class(re.compile('s-have'))
    commit(page, '#c-X02-steypujarn', '1')
    expect(page.locator('#it-X02-steypujarn .g')).to_have_class(re.compile('s-have'))
    commit(page, '#c-X02-baunir', '5')
    page.locator('[data-act="lmode"][data-v="0"]').click()
    expect(page.locator('#it-X02-hrisgrjon .state')).to_have_text('Til, óprófað')
    # það sem er enn óyfirfarið í undirflokknum merkt sem vantar í einu lagi, og afturkallað
    page.locator('[data-act="bulkm"][data-g="eld"]').click()
    expect(page.locator('#it-X02-kornmylla .state')).to_have_text('Vantar')
    expect(page.locator('#it-X02-steypujarn .state')).to_have_text('Til, óprófað')
    expect(page.locator('[data-act="bulkm"][data-g="eld"]')).to_have_count(0)
    page.locator('[data-act="bulkundo"]').click()
    expect(page.locator('#it-X02-kornmylla .state')).to_have_text('Óyfirfarið')
    page.locator('#it-X02-hrisgrjon [data-act="toggle"]').click()
    expect(page.locator('#qp-X02-hrisgrjon-A')).to_have_value('46')
    expect(page.locator('#qp-X02-hrisgrjon-B')).to_have_value('100')
    expect(page.locator('#tq-X02-hrisgrjon')).to_be_hidden()      # samanbrotið þar til beðið er um það
    open_extra(page, 'X02-hrisgrjon')
    commit(page, '#tq-X02-hrisgrjon', '200')                     # eigið viðmið
    expect(page.locator('#it-X02-hrisgrjon .qty')).to_have_text('Talið 146 af 200 kg, vantar 54 upp á viðmið')
    commit(page, '#tq-X02-hrisgrjon', '')
    expect(page.locator('#it-X02-hrisgrjon .state')).to_have_text('Til, óprófað')
    page.goto(URL + '#yfirlit')
    facts = page.locator('.fact', has_text='Birgðir á móti viðmiði')
    expect(facts).to_contain_text('2 ná viðmiðinu')
    expect(facts).to_contain_text('dugar hópnum í 75 daga')     # (146 × 3600 + 5 × 3400) kcal ÷ (3,4 × 2100)
    expect(facts).to_contain_text('eða 53 við erfiðisvinnu í kulda')
    b_food = page.locator('.need-p').nth(1).locator('.need', has_text='Matur')
    expect(b_food.locator('.need-d')).to_have_text('dagur 53')  # á B eru 100 kg af grjónum og 5 kg af baunum: 377.000 kcal ÷ 7.140
    expect(page.locator('.need-p').first.locator('.need', has_text='Matur').locator('.need-d')).to_have_text('dagur 24')
    page.goto(URL + '#meira')
    with page.expect_download() as d:
        page.locator('[data-act="shopcsv"]').click()
    shop = pathlib.Path(d.value.path()).read_text(encoding='utf-8-sig').strip().splitlines()
    assert shop[0].startswith('Flokkur;Undirflokkur;Atriði;Vantar;Eining'), shop[0]
    assert any('Þurrkaðar baunir' in ln and ';89;kg;5;94;' in ln for ln in shop), [ln for ln in shop if 'baunir' in ln]
    assert any('Neysluvatn í lokuðum ílátum;132;L;36;168' in ln for ln in shop)
    assert not any('hrísgrjón' in ln for ln in shop)
    with page.expect_download() as d:
        page.locator('[data-act="listcsv"]').click()
    full = pathlib.Path(d.value.path()).read_text(encoding='utf-8-sig').strip().splitlines()
    assert len(full) == 1 + 910 + 1, len(full)                   # haus, viðmiðunarlistinn og eigið atriði
    assert full[0].endswith(';Vantar;Staða;Auðkenni;Á leiðinni;Forgangur;Nýtanlegt'), full[0]      # nýr dálkur aftast, svo eldri dálkar halda sæti sínu
    assert any(ln.startswith('Matur og ræktun;Geymslumatur og grunnbirgðir;2 vikur;Birgðir;Hvít hrísgrjón;100 g á fullorðinn á dag;125;kg;146;46;;100;') for ln in full), [ln for ln in full if 'hrísgrjón' in ln]
    with page.expect_download() as d:
        page.locator('[data-act="invcsv"]').click()
    inv = pathlib.Path(d.value.path()).read_text(encoding='utf-8-sig').strip().splitlines()
    assert 3 <= len(inv) <= 12 and any('Hvít hrísgrjón' in ln for ln in inv), len(inv)
    ok('talning og samanburður: magn eftir stöðum, eigið viðmið, matardagar, innkaupalisti, heildarlisti og eignaskrá')

    # Til: allt sem er til eða aðgangur er að, síað eftir stað, stöðu, flokki og leit
    page.goto(URL + '#til')
    expect(page.locator('#h-til')).to_have_text('Það sem er til og í vinnslu')
    expect(page.locator('.trow')).to_have_count(6)
    expect(page.locator('#til-stats .stat-n')).to_have_text(['6', '1', '3', '2'])      # alls, tilbúið, til óprófað, í vinnslu eða að hluta
    expect(page.locator('.tabs-top .tabn')).to_have_text('6')
    expect(page.locator('#til-V01-1-02')).to_have_count(0)     # það sem vantar er ekki hér
    expect(page.locator('#til-X02-hrisgrjon .tw')).to_have_text('Heimili (A) 46 kg, Móttökustaður (B) 100 kg')
    expect(page.locator('#til-chips [data-v="B"] .cnt')).to_have_text('3')
    page.locator('#til-chips [data-v="B"]').click()
    expect(page.locator('.trow')).to_have_count(3)
    page.locator('#til-chips [data-v="-"]').click()
    expect(page.locator('.trow')).to_have_count(2)             # merkt til án magns og án staðar
    page.locator('#tp-X01-1-01').select_option('BILL')
    expect(page.locator('.trow')).to_have_count(1)
    page.locator('#tp-X01-1-02').select_option('LAN')          # ekki eigið, en aðgangur hjá öðrum
    expect(page.locator('#til-chips [data-v="LAN"] .cnt')).to_have_text('1')
    expect(page.locator('#til-chips [data-v="BILL"] .cnt')).to_have_text('1')
    page.locator('#til-chips [data-v="LAN"]').click()
    expect(page.locator('.trow')).to_have_count(1)
    expect(page.locator('#til-X01-1-02 .state')).to_contain_text('Tilbúið')
    page.locator('#til-chips [data-v=""]').click()
    page.locator('#til-stats [data-v="partial"]').click()
    expect(page.locator('.trow')).to_have_count(2)
    page.locator('#til-stats [data-v="partial"]').click()
    page.locator('#t-cat').select_option('2')
    expect(page.locator('.trow')).to_have_count(3)
    page.locator('#t-cat').select_option('0')
    page.locator('#t-q').fill('hrís'); page.wait_for_timeout(350)
    expect(page.locator('.trow')).to_have_count(1)
    expect(page.locator('#t-q')).to_be_focused()
    with page.expect_download() as d:
        page.locator('[data-act="tilcsv"]').click()
    til = pathlib.Path(d.value.path()).read_text(encoding='utf-8-sig').strip().splitlines()
    assert len(til) == 2 and 'Hvít hrísgrjón' in til[1], til
    page.locator('#t-q').fill(''); page.wait_for_timeout(350)
    expect(page.locator('.trow')).to_have_count(6)
    page.reload()
    expect(page.locator('#tp-X01-1-01')).to_have_value('BILL')
    # atriði opnast á sínum stað: fullt spjald með stöðu, magni og breytingum, og fellur aftur saman í eina línu
    page.locator('#til-X02-baunir .tn-b').click()
    expect(page).to_have_url(re.compile('#til$'))
    expect(page.locator('#d-X02-baunir')).to_be_visible()
    expect(page.locator('#it-X02-baunir .state')).to_have_text('Til að hluta')
    expect(page.locator('#qp-X02-baunir-B')).to_have_value('5')
    page.locator('#it-X02-steypujarn, #til-X02-steypujarn .tn-b').first.click()
    page.locator('#it-X02-steypujarn [data-v="p"]').click()                  # merkt í höndunum: í vinnslu
    expect(page.locator('#it-X02-steypujarn .state')).to_have_text('Í vinnslu')
    expect(page.locator('#til-stats .stat-n')).to_have_text(['6', '1', '2', '3'])
    page.locator('#it-X02-steypujarn [data-v="p"]').click()                  # sama merking aftur hreinsar, og þá ræður magnið
    expect(page.locator('#it-X02-steypujarn .state')).to_have_text('Til, óprófað')
    page.locator('#it-X02-baunir [data-act="toggle"]').click()
    expect(page.locator('#til-X02-baunir')).to_have_count(1)
    expect(page.locator('#it-X02-baunir')).to_have_count(0)
    page.locator('#it-X02-steypujarn [data-act="toggle"]').click()
    expect(page.locator('.trow')).to_have_count(6)
    ok('til: með tölum, síum eftir stað, stöðu, flokki og leit, og atriði opnast á sínum stað')

    # forsíðan: dyrnar þrjár sýna stöðuna, leiðin bendir á næsta skref og flokkarnir opna sinn lista
    page.goto(URL + '#heim')
    expect(page.locator('.lead p').first).to_contain_text('Alls 2 fullorðnir og 2 börn.')
    expect(page.locator('.door-1 .door-n')).to_have_text('6')
    expect(page.locator('.door-1 .door-t')).to_have_text('1 tilbúið, 3 til en óprófuð og 2 í vinnslu')
    expect(page.locator('.door').nth(1).locator('.door-n')).to_have_text('3')      # brúsana vantar, vatn og baunir til að hluta
    expect(page.locator('.door').nth(2).locator('.door-h')).to_have_text('Drykkjarvatn')
    expect(page.locator('.guide li').first).to_have_attribute('data-done', '1')
    expect(page.locator('.guide li[data-next="1"] h3')).to_contain_text('Staðirnir')
    expect(page.locator('.guide li').nth(2)).to_contain_text('Næsti flokkur: Vatn')
    expect(page.locator('.cidx-b').first.locator('.cidx-m')).to_have_text('2 til, 1 í vinnslu, 1 vantar, 47 óyfirfarin')
    page.locator('.door').nth(1).click()                                          # það sem þarf: allt sem vantar eða er í vinnslu, í einum lista
    expect(page).to_have_url(re.compile('#listinn$'))
    expect(page.locator('#f-st')).to_have_value('gap')
    expect(page.locator('.item')).to_have_count(3)
    page.locator('.crumb a').click()
    expect(page).to_have_url(re.compile('#heim$'))
    expect(page.locator('#h-leid')).to_have_text('Næsta skref: staðirnir')         # næsta skref stendur eitt og sér, hin fimm eru einum smelli neðar
    expect(page.locator('.guide li[data-next="1"] [data-act="goplaces"]')).to_be_hidden()
    page.locator('.next > .row [data-act="goplaces"]').click()
    expect(page).to_have_url(re.compile('#netid$'))
    expect(page.locator('#h-pl')).to_be_in_viewport()
    page.goto(URL + '#heim')
    page.locator('.cidx-b').first.click()                                         # flokkur opnar sinn lista, með undirflokkana sem leiðarvísi
    expect(page.locator('#f-cat')).to_have_value('1')
    expect(page.locator('.crumb strong')).to_have_text('Vatn')
    expect(page.locator('.subnav .gauge')).to_have_count(8)                       # sjö undirflokkar og eigin atriði
    page.locator('.subnav .gauge', has_text='Mælingar').click()
    expect(page.locator('#g-1-mael')).to_be_in_viewport()
    page.locator('.crumb [data-act="clearf"]').click()
    expect(page.locator('.cidx-b')).to_have_count(15)
    page.goto(URL + '#vetur')
    expect(page.locator('.tabs-top a[aria-current="page"]')).to_have_text('Meira')   # Vetur er undir Meira
    ok('forsíða: það sem er, það sem þarf og hvað brestur fyrst, næsta skref, og leið niður í flokk og undirflokk')

    # úr greiningunni beint í talningu á staðnum, og teppin talin á tveimur stöðum
    page.goto(URL + '#yfirlit')
    row = page.locator('.need-p').nth(1).locator('.need', has_text='Hlýr svefnbúnaður')
    was = row.locator('.need-t').inner_text()
    row.locator('.need-b').click()                                                # línan opnar atriðin sem ráða, á sama stað
    expect(page).to_have_url(re.compile('#yfirlit$'))
    expect(row.locator('.need-b')).to_have_attribute('aria-expanded', 'true')
    expect(row.locator('.np-h')).to_have_text(['Eitt á mann', 'Búnaður: einn á staðnum dugar'])
    expect(row.locator('.need-items .crow')).to_have_count(1)                     # svefnpokar hafa viðmið um magn og eru taldir beint á B
    expect(row.locator('.need-items .item')).to_have_count(1)
    expect(page.locator('#c-X03-svefnpoki')).to_have_attribute('data-p', 'B')
    commit(page, '#c-X03-svefnpoki', '4')
    expect(row).to_have_class(re.compile('n-ok'))                                 # línan fylgir talningunni án þess að spjaldið lokist
    expect(row.locator('.need-t')).to_have_text('4 á staðnum fyrir 4 í hópnum.')
    expect(row.locator('.need-b')).to_have_attribute('aria-expanded', 'true')
    commit(page, '#c-X03-svefnpoki', '')
    expect(row.locator('.need-t')).to_have_text(was)
    other = page.locator('.need-p').nth(1).locator('.need', has_text='Ljós')
    other.locator('.need-b').click()                                              # ein lína er opin í einu
    expect(row.locator('.need-b')).to_have_attribute('aria-expanded', 'false')
    expect(page.locator('.need-items:not([hidden])')).to_have_count(1)
    other.locator('.need-b').click()
    expect(page.locator('.need-items:not([hidden])')).to_have_count(0)
    row.locator('.need-b').click()
    row.locator('[data-act="needgo"]').click()                                    # og þaðan í talningu á öllum flokknum á staðnum
    expect(page).to_have_url(re.compile('#listinn$'))
    expect(page.locator('#f-cat')).to_have_value('3')
    expect(page.locator('#c-pl')).to_have_value('B')
    commit(page, '#c-X03-ullarteppi', '4')
    page.locator('#c-pl').select_option('A')
    commit(page, '#c-X03-ullarteppi', '8')
    expect(page.locator('#it-X03-ullarteppi .qty')).to_have_text('Talið 12 stk., viðmið 8')
    ok('nauðsyn → atriðin sem ráða → talning: spjaldið opnast á staðnum, línan fylgir talningu og flokkurinn opnast á réttum stað')

    # flutningur milli staða: 6 teppi send frá A, 5 koma heil á B og eitt skemmist
    page.locator('[data-act="lmode"][data-v="0"]').click()
    page.locator('#it-X03-ullarteppi [data-act="toggle"]').click()
    page.locator('#d-X03-ullarteppi .mvd summary').click()
    expect(page.locator('#mf-X03-ullarteppi')).to_have_value('A')
    expect(page.locator('#mt-X03-ullarteppi')).to_have_value('B')
    page.locator('#mq-X03-ullarteppi').fill('9')
    page.locator('[data-act="mvsend"][data-id="X03-ullarteppi"]').click()
    expect(page.locator('#toast')).to_contain_text('Svo mikið er ekki til á staðnum.')
    page.locator('#mq-X03-ullarteppi').fill('6')
    page.locator('[data-act="mvsend"][data-id="X03-ullarteppi"]').click()
    expect(page.locator('#it-X03-ullarteppi .qty')).to_have_text('Talið 6 af 8 stk., vantar 2 upp á viðmið, 6 á leiðinni')
    expect(page.locator('#qp-X03-ullarteppi-A')).to_have_value('2')
    expect(page.locator('#qp-X03-ullarteppi-B')).to_have_value('4')
    page.goto(URL + '#til')
    expect(page.locator('#h-mv')).to_have_text('Á leiðinni')
    expect(page.locator('.mrow')).to_have_count(1)
    expect(page.locator('.mrow')).to_contain_text('6 stk.: Ullarteppi og aukasængur')
    expect(page.locator('.mrow')).to_contain_text('Heimili (A) → Móttökustaður (B)')
    page.locator('.mrow input').fill('5')
    page.locator('[data-act="mvin"]').click()
    expect(page.locator('.mrow')).to_have_count(0)
    expect(page.locator('.mdone li')).to_contain_text('5 af 6 komu heil')
    expect(page.locator('.mdone li strong')).to_have_text('1 skemmt eða ókomið.')
    expect(page.locator('#til-X03-ullarteppi .tw')).to_have_text('Heimili (A) 2 stk., Móttökustaður (B) 9 stk.')
    expect(page.locator('#til-X03-ullarteppi .qty')).to_have_text('Talið 11 stk., viðmið 8')
    page.reload()
    expect(page.locator('.mrow')).to_have_count(0)                # móttakan er skráð einu sinni
    expect(page.locator('#til-X03-ullarteppi .tw')).to_have_text('Heimili (A) 2 stk., Móttökustaður (B) 9 stk.')
    ok('flutningur: sending dregur frá A, telst á leiðinni, móttaka bætir heilu við B og skemmt er skráð')

    # það sem er til en óstaðsett fær stað í einu lagi
    page.goto(URL + '#listinn'); page.locator('#f-cat').select_option('2')
    page.locator('#it-X02-eldavel [data-v="h"]').click()
    page.goto(URL + '#til')
    expect(page.locator('#til-all-row')).to_contain_text('1 atriði er óstaðsett')
    page.locator('#til-all').select_option('B')
    page.locator('[data-act="tilplace"]').click()
    expect(page.locator('#toast')).to_contain_text('1 atriði skráð á staðinn Móttökustaður (B).')
    expect(page.locator('#til-all-row')).to_have_count(0)
    expect(page.locator('#tp-X02-eldavel')).to_have_value('B')
    page.goto(URL + '#yfirlit')
    expect(page.locator('.need-p').nth(1).locator('.need', has_text='Eldun án rafmagns').locator('.need-t')).to_contain_text('Búnaður er á staðnum. Óvíst hve lengi dugar')
    ok('til: óstaðsett atriði fá stað í einu lagi og teljast þá í greiningunni')

    # forgangur og eigin vikunotkun á atriði
    page.goto(URL + '#listinn')
    page.locator('#f-cat').select_option('1')
    page.locator('#it-V01-1-02 [data-act="toggle"]').click()
    open_extra(page, 'V01-1-02')
    page.locator('#pr-V01-1-02').select_option('2')
    expect(page.locator('#it-V01-1-02 .prb')).to_have_text('Forgangur 2')
    page.locator('#f-pr').select_option('any')
    expect(page.locator('.item')).to_have_count(1)
    page.locator('#f-pr').select_option('')
    page.locator('#f-cat').select_option('2')
    page.locator('#it-X02-gas [data-act="toggle"]').click()
    expect(page.locator('#it-X02-gas .qty')).to_have_text('Viðmið 55 kg')               # 0,15 kg á dag í 365 daga
    open_extra(page, 'X02-gas')
    commit(page, '#wk-X02-gas', '2.1')                                                  # 0,3 kg á dag
    expect(page.locator('#it-X02-gas .qty')).to_have_text('Viðmið 110 kg')
    page.locator('#it-X02-gas [data-act="toggle"]').click(); page.locator('#it-X02-gas [data-act="toggle"]').click()
    expect(page.locator('#d-X02-gas')).to_contain_text('Úr vikunotkun ykkar, 2,1 kg á viku: 110 kg á þessu þrepi.')
    page.locator('#it-X02-hrisgrjon [data-act="toggle"]').click()
    expect(page.locator('#d-X02-hrisgrjon')).to_contain_text('Barn telst 0,7 af fullorðnum.')
    ok('forgangur og vikunotkun: merki, sía og viðmið reiknað úr eigin notkun')

    # persónulag úr CSV: forgangur, magn á sameinað atriði og eigið atriði. Sama skrá aftur breytir engu.
    layer = OUT / 'personulag.csv'
    layer.write_text('\ufeffid,a_ekki_vid,mitt_vidmid,forgangur,til_magn,stadur,athugasemd\r\n'
                     'V01-1-01,,,1,,,"Telja vatn, á báðum stöðum."\r\nX13-uthald,,,1,,,\r\nX02-dosaopnarar,,,,2,A,\r\n'
                     'EIGID,,,1,,,Vetrarpróf á A og B (flokkur 3)\r\nX99-ekkitil,,,2,,,\r\n', encoding='utf-8')
    page.goto(URL + '#meira')
    page.locator('#ly-in').set_input_files(str(layer))
    expect(page.locator('#ly-msg')).to_have_text('4 færslur uppfærðar, 1 eigið atriði búið til og 0 óbreyttar. Fannst ekki: X99-ekkitil.')
    page.locator('#ly-in').set_input_files(str(layer))
    expect(page.locator('#ly-msg')).to_have_text('0 færslur uppfærðar og 4 óbreyttar. Fannst ekki: X99-ekkitil.')
    page.goto(URL + '#yfirlit')
    expect(page.locator('.attn li').first).to_contain_text('Forgangur 1')
    expect(page.locator('.attn li', has_text='Vinnugeta hópsins')).to_contain_text('Óyfirfarið')
    expect(page.locator('.attn li', has_text='Vetrarpróf á A og B')).to_contain_text('Forgangur 1')
    page.goto(URL + '#listinn')
    page.locator('#f-cat').select_option('2')
    expect(page.locator('#it-V02-1-02 .qty')).to_have_text('Talið 2 stk., viðmið 2')      # magn á sameinuðu atriði fór á það sem tók við
    page.locator('#f-cat').select_option('1')
    expect(page.locator('#it-V01-1-01 .prb')).to_have_text('Forgangur 1')
    page.goto(URL + '#meira')
    n_all = int(re.search(r'(\d+) verk', page.locator('#tk-n').inner_text()).group(1))
    page.locator('#tk-pr').check()
    expect(page.locator('#tk-n')).to_contain_text('4 verk núna af %d.' % n_all)          # vatnið, brúsarnir, vinnugetan og vetrarprófið
    page.locator('#tk-pr').uncheck()
    ok('persónulag: forgangur, magn og eigið atriði lesin inn án þess að skrifa yfir, og verk aðeins fyrir það sem hefur forgang')

    # dvalarstaðir og matarþörf barna stillt undir Netið
    page.goto(URL + '#netid')
    page.locator('#pd-B').uncheck()
    commit(page, '#hh-cf', '0.5')
    page.goto(URL + '#yfirlit')
    expect(page.locator('.need-p')).to_have_count(1)
    expect(page.locator('.need-p .need', has_text='Matur').locator('.need-d')).to_have_text('dagur 27')   # 165.600 kcal ÷ (3 × 2.100)
    page.goto(URL + '#netid')
    page.locator('#pd-B').check()
    commit(page, '#hh-cf', '')
    page.goto(URL + '#yfirlit')
    expect(page.locator('.need-p')).to_have_count(2)
    ok('netið: dvalarstaðir ráða því hvar nauðsynjar eru metnar, og matarþörf barna er stillanleg')

    # samsetning hópsins: einingar leggjast saman, þeir sem þurfa aðstoð og laus pláss
    page.goto(URL + '#netid')
    expect(page.locator('#hh-sum')).to_have_text('Alls 2 fullorðnir og 2 börn.')
    page.locator('[data-act="guadd"]').click()                     # fyrsta einingin tekur við tölunum sem voru skráðar
    expect(page.locator('.gu')).to_have_count(1)
    g1 = page.locator('.gu').first.get_attribute('id').replace('gu-', '')
    expect(page.locator(f'#ga-{g1}')).to_have_value('2')
    commit(page, f'#gn-{g1}', 'Heimili 1')
    page.locator('[data-act="guadd"]').click()
    expect(page.locator('.gu')).to_have_count(2)
    g2 = page.locator('.gu').nth(1).get_attribute('id').replace('gu-', '')
    commit(page, f'#gn-{g2}', 'Heimili 2'); commit(page, f'#ga-{g2}', '3'); commit(page, f'#gs-{g2}', '3')
    expect(page.locator('#hh-sum')).to_have_text('Alls 5 fullorðnir og 2 börn í 2 einingum. 3 fullorðnir þurfa aðstoð. Þá bera 2 fullorðnir verkin og 5 þurfa umönnun.')
    commit(page, '#hh-rs', '3')
    expect(page.locator('#hh-sum')).to_contain_text('Laus pláss fyrir 3 fullorðna, ekki talin með í birgðum.')
    page.goto(URL + '#listinn'); page.locator('#f-cat').select_option('1')
    expect(page.locator('#it-V01-1-01 .qty')).to_have_text('Talið 36 af 294 L, vantar 258 upp á viðmið')     # 3 L × 7 manns × 14 dagar
    page.goto(URL + '#netid'); page.locator('#hh-ri').check()
    expect(page.locator('#hh-sum')).to_contain_text('talin með í birgðum.')
    page.goto(URL + '#listinn'); page.locator('#f-cat').select_option('1')
    expect(page.locator('#it-V01-1-01 .qty')).to_have_text('Talið 36 af 420 L, vantar 384 upp á viðmið')     # með þremur lausum plássum: 10 manns
    page.goto(URL + '#yfirlit')
    expect(page.locator('.fact', has_text='Mannafli')).to_contain_text('Alls 5 fullorðnir og 2 börn í 2 einingum.')
    page.goto(URL + '#rof')
    expect(page.locator('#h-w + p')).to_contain_text('Sama á við um þá sem þurfa aðstoð.')
    page.goto(URL + '#netid'); page.locator('#hh-ri').uncheck(); commit(page, '#hh-rs', '')
    page.locator('[data-act="gudel"]').first.click(); page.locator('[data-act="gudel"]').first.click()
    expect(page.locator('.gu')).to_have_count(0)
    expect(page.locator('#hh-ad')).to_have_value('2')
    expect(page.locator('#hh-sum')).to_have_text('Alls 2 fullorðnir og 2 börn.')
    ok('hópurinn: einingar leggjast saman, þeir sem þurfa aðstoð bera ekki verkin og laus pláss má telja með')

    # ---------- B. Rof ----------
    page.goto(URL + '#rof')
    expect(page.locator('.works li[data-ok="0"]')).to_have_count(4)
    page.locator('[data-act="mode"][data-v="2"]').click()
    expect(page.locator('.works li[data-ok="0"]')).to_have_count(0)
    page.locator('[data-act="mode"][data-v="1"]').click()
    page.locator('[data-act="evstart"][data-v="1"]').click()
    expect(page.locator('main h1').first).to_have_text('Æfing í gangi')
    expect(page.locator('#h-en')).to_have_text('Hvað dugar hér, og hve lengi?')
    expect(page.locator('#h-en + p, .need-p .need').first).to_be_visible()
    expect(page.locator('.need-p .need', has_text='Drykkjarvatn').locator('.need-d')).to_have_text('3 dagar eftir')
    page.locator('[data-act="step"]').first.click()
    expect(page.locator('[data-act="step"]').first).to_contain_text('Lokið kl.')
    page.locator('#sv-rafmagn').select_option('u')
    page.locator('#lg-a').fill('Rás 2 næst á FM í eldhúsinu'); page.locator('#lg-d').fill('Athuga aftur kl. 22')
    page.locator('form[data-form="log"] button[type=submit]').click()
    expect(page.locator('.log li')).to_have_count(1)
    page.reload()
    expect(page.locator('main h1').first).to_have_text('Æfing í gangi')
    expect(page.locator('#sv-rafmagn')).to_have_value('u')
    page.locator('[data-act="evendask"]').click(); page.locator('[data-act="evend"]').click()
    expect(page.locator('#h-h')).to_have_text('Fyrri atvik og æfingar')
    page.locator('[data-act="drill"]').first.click()
    page.locator('#dr-n').fill('Útvarpið fannst ekki í myrkri')
    page.locator('form[data-form="drill"] button[type=submit]').click()
    expect(page.locator('#sc-G1')).to_contain_text('Síðast æft')
    ok('rof: verk eftir fjölda fullorðinna, atvik með skrefum, innviðum og dagbók, æfingaskrá')

    # ---------- C. Netið ----------
    page.goto(URL + '#netid')
    page.locator('#p-n').fill('Heimili Lind'); page.locator('#p-ar').fill('Næsta gata')
    page.locator('input[name="role"][value="bg"]').check(); page.locator('input[name="role"][value="sp"]').check()
    page.locator('#p-ct').fill('Banka upp á'); page.locator('#p-mt').fill('Við leikvöllinn kl. 12')
    page.locator('input[name="ok"]').check()
    page.locator('form[data-form="person"] button[type=submit]').click()
    expect(page.locator('.card h3', has_text='Heimili Lind')).to_have_count(1)
    commit(page, '#pn-B', 'Varahúsið (B)')
    page.locator('[data-act="pladd"]').click()
    expect(page.locator('[data-chg="place"][data-f="n"]')).to_have_count(6)
    page.goto(URL + '#yfirlit')
    expect(page.locator('.fact', has_text='Mannafli')).to_contain_text('1 á skrá. Ómönnuð hlutverk: samhæfing og skilaboð')
    ok('netið: heimili með hlutverkum, staðir, hlutverk sem vantar')

    # ---------- D. Vetur ----------
    page.goto(URL + '#vetur')
    page.locator('[data-act="baladd"][data-n="Drykkjarvatn"]').click()
    bid = page.locator('section.card').first.get_attribute('id').replace('bal-', '')
    commit(page, f'#b-s0-{bid}', '500'); commit(page, f'#br-{bid}-0-o', '100'); commit(page, f'#br-{bid}-0-l', '5')
    expect(page.locator(f'#bc-{bid}-0')).to_have_text('395')
    page.locator('[data-act="balfill"]').click()
    expect(page.locator(f'#bc-{bid}-4')).to_have_text('-25')
    expect(page.locator(f'#bs-{bid}')).to_contain_text('Fyrsti skortur')
    expect(page.locator(f'#bs-{bid}')).to_contain_text('mánuður 5')
    commit(page, f'#b-bt-{bid}', 'Koma upp vatnsbóli með handdælu')
    ok('vetur: jöfnuður, lokaforði flyst áfram, fyrsti skortur finnst')

    # ---------- E. Afrit, neyðarútgáfa, prentblöð ----------
    page.goto(URL + '#meira')
    expect(page.locator('#h-vk + p, #h-vk')).not_to_have_count(0)
    with page.expect_download() as d:
        page.locator('[data-act="backup"]').click()
    plain = OUT / 'afrit.json'; d.value.save_as(plain)
    bundle = json.loads(plain.read_text(encoding='utf-8'))
    assert bundle['app'] == 'vidbunadarkerfid' and bundle['docs']['i01']['V01-1-01']['o'] == 'h' and bundle['docs']['i01']['V01-1-01']['q'] == 36
    page.locator('#bk-pw').fill('leyniorð 42')
    with page.expect_download() as d:
        page.locator('[data-act="backup"]').click()
    enc = OUT / 'afrit-dulkodad.json'; d.value.save_as(enc)
    enc_text = enc.read_text(encoding='utf-8')
    assert json.loads(enc_text)['enc'] == 'AES-GCM-256' and 'Heimili Lind' not in enc_text and 'V01-1-01' not in enc_text
    ok('afrit: skrá sótt, dulkóðað afrit inniheldur engin læsileg gögn')

    with page.expect_download() as d:
        page.locator('[data-act="offline"]').click()
    off = OUT / 'neydarutgafa.html'; d.value.save_as(off)
    with page.expect_download() as d:
        page.locator('[data-act="print"]').click()
    prn = OUT / 'prentblod.html'; d.value.save_as(prn)
    with page.expect_download() as d:
        page.locator('[data-act="tasksfile"]').click()
    tsk = json.loads(pathlib.Path(d.value.path()).read_text(encoding='utf-8'))
    titles = [t['title'] for t in tsk['tasks']]
    assert 'Útvega: Matvælahæfir brúsar sem fullorðinn ræður við' in titles and 'Koma upp vatnsbóli með handdælu' in titles
    assert len({t['id'] for t in tsk['tasks']}) == len(tsk['tasks'])
    ok('verkin: verkefnaskrá með föstum auðkennum')

    # eyða öllu, lesa svo afritið inn með endurheimt
    page.locator('[data-act="wipeask"]').click(); page.locator('[data-act="wipe"]').click()
    page.goto(URL + '#yfirlit')
    expect(page.locator('.lead h1')).to_have_text('Skráðu fjölda í hópnum.')
    page.goto(URL + '#meira')
    page.locator('#bk-in').set_input_files(str(plain))
    expect(page.locator('#toast')).to_contain_text('bætti engu við')
    page.locator('#bk-rs').check()
    page.locator('#bk-in').set_input_files(str(plain))
    expect(page.locator('#imp-preview')).to_contain_text('eyddar færslur endurheimtast')     # 0.13: forskoðun áður en nokkuð er lesið inn
    page.locator('[data-act="impok"]').click()
    expect(page.locator('#toast')).to_contain_text('Afrit lesið inn')
    page.goto(URL + '#yfirlit')
    expect(page.locator('.fact .big-i').first).to_have_text('3 daga')
    ok('eyðing og endurheimt: eytt gögn koma aðeins aftur ef beðið er um það')
    ctx.close()

    # nýtt tæki: tómt, les inn afrit (venjulegt og dulkóðað), tvílestur breytir engu
    ctx = full_context(viewport={'width': 1280, 'height': 900}, locale='is-IS')
    page = ctx.new_page(); watch(page, 'E2')
    page.goto(URL + '#meira')
    page.locator('#bk-in').set_input_files(str(enc))
    expect(page.locator('#bk-ip')).to_be_visible()
    page.locator('#bk-ip').fill('rangt'); page.locator('[data-act="decrypt"]').click()
    expect(page.locator('#toast')).to_contain_text('Rangt lykilorð')
    page.locator('#bk-ip').fill('leyniorð 42'); page.locator('[data-act="decrypt"]').click()
    expect(page.locator('[data-act="impok"]')).to_be_visible(timeout=15000); page.locator('[data-act="impok"]').click()
    expect(page.locator('#toast')).to_contain_text('Afrit lesið inn', timeout=15000)
    page.locator('#bk-in').set_input_files(str(plain))
    expect(page.locator('#toast')).to_contain_text('bætti engu við')
    page.locator('[data-act="hz"][data-v="3"]').click()                          # nýtt tæki byrjar á 72 klst.: þrír mánuðir valdir, eins og á fyrra tækinu
    page.goto(URL + '#listinn')
    page.locator('#f-cat').select_option('1')
    expect(page.locator('#it-V01-1-01 .state')).to_have_text('Til að hluta')
    expect(page.locator('#it-V01-1-01 .qty')).to_have_text('Talið 36 af 168 L, vantar 132 upp á viðmið')
    ok('annað tæki: dulkóðað afrit opnast með réttu lykilorði, sama skrá aftur breytir engu')
    ctx.close()

    # neyðarútgáfan: ný skrá á tómu tæki með gögnin innanborðs
    ctx = full_context(viewport={'width': 1280, 'height': 900}, locale='is-IS', offline=True)
    page = ctx.new_page(); watch(page, 'OFF')
    net = []
    page.on('request', lambda r: net.append(r.url) if not r.url.startswith(('file:', 'data:', 'blob:')) else None)
    page.goto(off.as_uri())
    expect(page.locator('.lead h1')).to_have_text('Það sem er og það sem þarf')
    expect(page.locator('.door').nth(2).locator('.door-h')).to_have_text('Drykkjarvatn')
    page.locator('.door-1').click()
    expect(page.locator('#h-til')).to_have_text('Það sem er til og í vinnslu')
    assert page.locator('.trow').count() >= 6
    page.goto(off.as_uri() + '#yfirlit')
    expect(page.locator('.lead h1')).to_have_text('Fyrst brestur: drykkjarvatn')
    expect(page.locator('.lead p').first).to_contain_text('Varahúsið (B): vantar frá fyrsta degi.')
    expect(page.locator('.fact .big-i').first).to_have_text('3 daga')
    page.goto(off.as_uri() + '#netid')
    expect(page.locator('.card h3', has_text='Heimili Lind')).to_have_count(1)
    page.goto(off.as_uri() + '#listinn')
    page.locator('#f-cat').select_option('2')
    page.locator('#it-V02-1-01 [data-v="h"]').click()
    page.wait_for_timeout(300); page.reload()
    page.locator('#f-cat').select_option('2')
    expect(page.locator('#it-V02-1-01 .state')).to_have_text('Til, óprófað')
    assert not net, 'neyðarútgáfan reyndi að sækja af netinu: %r' % net
    ok('neyðarútgáfa: opnast án nets með gögnunum, tekur við nýjum merkingum og sækir ekkert af netinu')
    page.goto(prn.as_uri())
    expect(page.locator('h1').first).to_have_text('Þegar rafmagn fer')
    body = page.locator('body').inner_text()
    assert 'Neysluvatn í lokuðum ílátum' in body and 'Veiðar og fiskveiðar' in body and 'Öryggi og sjálfsvörn' in body and 'Talið 146 kg, viðmið 125' in body and 'Heimili Lind' in body and 'Varahúsið (B)' in body and 'Dagbók atviks' in body
    assert 'Vatn: aðferðir og takmörk' in body and 'Klórdíoxíðtöflur' in body and 'Eimingartæki' in body
    assert 'Hvað brestur fyrst?' in body and 'Hlýr svefnbúnaður' in body and 'Geymt vatn dugar í 3 daga.' in body
    page.emulate_media(media='print')
    page.pdf(path=str(OUT / 'prentblod.pdf'), format='A4')
    ok('prentblöð: aðgerðablað, tengiliðir, dagbók og listinn með stöðu')
    ctx.close()

    # ---------- F. Samstilling við einkasvæði (hermt) ----------
    ctx = browser.new_context(viewport={'width': 1280, 'height': 900}, locale='is-IS')      # stillingin „allt kerfið“ kemur hér úr einkasvæðinu, eins og önnur gögn
    ctx.add_init_script(MOCK + r"""
      window.__db.docs['data/users/u_test/i01'] = { r: { 'V01-1-01': JSON.stringify({ o: 'h', p: 'v', pd: '2026-12-01', q: 10, un: 'L', pl: '', nt: '', rv: null, u: 5000 }) } };
      window.__db.docs['data/users/u_test/meta'] = { r: { prefs: JSON.stringify({ sm: 0, u: 1 }) } };
    """)
    page = ctx.new_page(); watch(page, 'F')
    page.goto(URL + '#yfirlit')
    expect(page.locator('#sync')).to_have_text('Vistað')
    expect(page.locator('.gauges .gauge .gn').first).to_have_text('1/5')                # 72 klst. þar til annað er valið
    ok('samstilling: gögn úr einkasvæðinu birtast á nýju tæki')
    page.goto(URL + '#listinn')
    page.locator('#f-cat').select_option('-1')
    page.locator('#it-V01-1-02 [data-v="m"]').click()
    page.locator('#it-V02-1-01 [data-v="h"]').click()
    page.wait_for_function("() => window.__db.writes.length >= 2")
    page.locator('#it-V02-1-02 [data-v="h"]').click()
    page.wait_for_function("() => window.__db.writes.length >= 3")
    writes = page.evaluate('window.__db.writes')
    assert ['update', 'i01', ['V01-1-02']] in writes, writes
    assert ['set', 'i02', 1] in writes, writes
    assert ['update', 'i02', ['V02-1-02']] in writes, writes
    expect(page.locator('#sync')).to_have_text('Vistað')
    stored = page.evaluate("JSON.parse(window.__db.docs['data/users/u_test/i01'].r['V01-1-02'])")
    assert stored['o'] == 'm'
    ok('samstilling: uppfærsla snertir aðeins breyttu færsluna, nýtt skjal er búið til einu sinni')
    # annað tæki breytir: nýrri færsla á að birtast, eldri ekki
    page.evaluate("""() => { var d = window.__db.docs['data/users/u_test/i01'].r;
      d['V01-1-02'] = JSON.stringify({ o: 'h', p: 'v', pd: '2026-12-03', q: null, un: '', pl: '', nt: '', rv: null, u: Date.now() + 60000 });
      d['V01-1-01'] = JSON.stringify({ o: 'm', p: 'n', pd: null, q: null, un: '', pl: '', nt: '', rv: null, u: 10 });
      window.__db.notify(); }""")
    expect(page.locator('#it-V01-1-02 .state')).to_contain_text('Tilbúið')
    expect(page.locator('#it-V01-1-01 .state')).to_contain_text('Tilbúið')
    ok('samstilling: nýrri færsla frá öðru tæki vinnur, eldri færsla yfirskrifar ekki')
    page.goto(URL + '#meira')
    expect(page.locator('main')).to_contain_text('einkasvæði þínu')
    page.locator('[data-act="backup"]').click()
    page.wait_for_function("() => window.__downloads.length >= 1")
    assert page.evaluate("window.__downloads[0].filename").endswith('.json')
    ok('niðurhal fer í gegnum leyfða leið þegar síðan keyrir hjá Claude')
    ctx.close()

    # tækið var ótengt með eigin breytingar: þær fara upp við fyrstu tengingu
    ctx = full_context(viewport={'width': 1280, 'height': 900}, locale='is-IS')
    page = ctx.new_page(); watch(page, 'F2')
    page.goto(URL + '#listinn')
    page.locator('#f-cat').select_option('3')
    page.locator('#it-V03-1-01 [data-v="v"]').click(); page.wait_for_timeout(300)
    ctx.add_init_script(MOCK)
    page.reload()
    page.wait_for_function("() => window.__db && window.__db.writes.some(w => w[0] === 'set' && w[1] === 'i03')")
    expect(page.locator('#sync')).to_have_text('Vistað')
    ok('samstilling: breytingar sem biðu í vafranum fara upp við tengingu')
    ctx.close()

    # ---------- Ú. Úttekt 6. desember: drykkjarvatn í gegnum viðmótið (W1, W2, W4, D1) ----------
    ctx = browser.new_context(viewport={'width': 1280, 'height': 900}, locale='is-IS')
    ctx.add_init_script("""if (!localStorage.getItem('vb.cache.v1')) localStorage.setItem('vb.cache.v1', JSON.stringify({ v: 1, docs: {
      meta: { prefs: { sm: 0, hz: 3, u: 1 }, hh: { ad: 2, ch: 2, u: 1 }, 'pl.B': { n: 'Sumarhús', nt: '', vd: null, dv: 1, u: 1 } },
      i01: { 'V01-1-01': { o: 'h', p: 'n', pd: null, q: 72, un: 'L', pl: '', nt: '', rv: null, qp: { A: 36, B: 36 }, bp: { B: 1 }, u: 2 },
             'V01-2-02': { o: 'h', p: 'n', pd: null, q: 36, un: 'L', pl: '', nt: '', rv: null, qp: { A: 36 }, u: 2 } } } }));""")
    page = ctx.new_page(); watch(page, 'UT')
    page.goto(URL + '#yfirlit')
    expect(page.locator('#water-days')).to_contain_text('Hver staður er metinn eins og allir dveldu þar')
    expect(page.locator('.fact ul.wd li')).to_have_count(1)                                   # aðeins A hefur nothæft drykkjarvatn
    expect(page.locator('.fact ul.wd li').first).to_have_text('Heimili (A): 36 L duga í 3 daga')
    expect(page.locator('.fact', has_text='Vatn: frá bóli að glasi')).to_contain_text('Ekki talið, merkt ónothæft: Sumarhús (B) 36 L.')
    expect(page.locator('.fact', has_text='Vatn: frá bóli að glasi')).to_contain_text('Ekki talið til drykkjar: 36 L til annarra nota')
    assert '72 L' not in page.locator('.fact', has_text='Vatn: frá bóli að glasi').inner_text()
    ok('0.13 (úttekt W1/W2): yfirlitið telur 36 L og 3 daga á A, ónothæfa vatnið á B og vatn til annarra nota eru nefnd en ekki talin')
    # Sama skilgreining í greiningunni á hverjum stað, á sömu síðu
    nb = page.locator('#need-B-vatn .need-t'); expect(nb).to_contain_text('Ekkert nýtanlegt geymt vatn er á staðnum.'); expect(nb).to_contain_text('Merkt ónothæft og ekki talið með')
    expect(page.locator('#need-A-vatn .need-t')).to_contain_text('Geymt vatn dugar í 3 daga.')
    ok('0.13 (úttekt W1): greiningin á A og B notar sömu skilgreiningu og yfirlitið')
    ctx.close()
    # 90 dagar: 168 L á A, ekkert innflæði. Dagur 15 og 76 dagar sagðir; markmiðið merkt 14 daga þaki á listanum
    ctx = browser.new_context(viewport={'width': 1280, 'height': 900}, locale='is-IS')
    ctx.add_init_script("""if (!localStorage.getItem('vb.cache.v1')) localStorage.setItem('vb.cache.v1', JSON.stringify({ v: 1, docs: {
      meta: { prefs: { sm: 0, u: 1, hz: 3, qz: 3 }, hh: { ad: 2, ch: 2, u: 1 } },
      i01: { 'V01-1-01': { o: 'h', p: 'n', pd: null, q: 168, un: 'L', pl: '', nt: '', rv: null, qp: { A: 168 }, u: 2 } } } }));""")
    page = ctx.new_page(); watch(page, 'UT90')
    page.goto(URL + '#yfirlit'); page.wait_for_timeout(200)
    expect(page.locator('#need-A-vatn .need-t')).to_contain_text('Fyrsti dagur án drykkjarvatns er dagur 15. Dagana 15 til 90 (76 daga) þarf staðfesta vatnsleið.')
    page.goto(URL + '#gat'); page.wait_for_timeout(200)
    expect(page.locator('#ql-V01-1-01 .ql-q')).to_contain_text('168 L')
    expect(page.locator('#ql-V01-1-01 .ql-cap')).to_have_text('Markmið fyrir 14 daga. Dagana 15 til 90 þarf staðfesta vatnsleið: ból, hreinsun og mæld afköst.')
    ok('0.13 (úttekt W4/D1): 90 daga áætlunin segir fyrsta skortdag, dagana sem eftir eru og hvers vegna markmiðið er 14 dagar')
    ctx.close()

    # ---------- Ú2. Tvær talningar á sama tíma (úttekt M1): samstilling, val og forskoðun afrits ----------
    ctx = browser.new_context(viewport={'width': 1280, 'height': 900}, locale='is-IS')
    ctx.add_init_script(MOCK + r"""
      window.__db.docs['data/users/u_test/i01'] = { r: { 'V01-1-01': JSON.stringify({ o: 'h', p: 'n', pd: null, q: 8, un: 'L', pl: '', nt: '', rv: null, qp: { A: 8 }, u: 100 }) } };
      window.__db.docs['data/users/u_test/meta'] = { r: { prefs: JSON.stringify({ sm: 0, u: 1 }), hh: JSON.stringify({ ad: 1, ch: 0, u: 1 }) } };
      if (!localStorage.getItem('vb.cache.v1')) localStorage.setItem('vb.cache.v1', JSON.stringify({ v: 1, docs: {
        i01: { 'V01-1-01': { o: 'h', p: 'n', pd: null, q: 3, un: 'L', pl: '', nt: '', rv: null, qp: { A: 3 }, u: 100 } } } }));
    """)
    page = ctx.new_page(); watch(page, 'M1')
    page.goto(URL + '#yfirlit')
    expect(page.locator('#cf-banner')).to_contain_text('Tvö tæki skráðu ólíkt á sama tíma: 1 færsla. Lægra magnið gildir þar til þú velur.')
    expect(page.locator('.fact ul.wd li').first).to_have_text('Heimili (A): 3 L duga í 1 dag')          # lægra magnið gildir á meðan
    page.wait_for_function("() => /\\\"tv\\\"/.test(window.__db.docs['data/users/u_test/i01'].r['V01-1-01'])")   # sameinaða færslan er send áfram
    remote = page.evaluate("JSON.parse(window.__db.docs['data/users/u_test/i01'].r['V01-1-01'])")
    assert [o['q'] for o in remote['tv']] == [3, 8] and remote['q'] == 3, remote
    page.goto(URL + '#meira')
    opts = page.locator('#cf-sec .cf ol > li')
    expect(opts).to_have_count(2)
    expect(opts.nth(0)).to_contain_text('Heimili (A) 3 L'); expect(opts.nth(1)).to_contain_text('Heimili (A) 8 L')
    opts.nth(1).locator('[data-act="cfpick"]').click()
    expect(page.locator('#cf-sec')).to_have_count(0)
    page.wait_for_function("() => { var r = JSON.parse(window.__db.docs['data/users/u_test/i01'].r['V01-1-01']); return r.q === 8 && !r.tv && r.u > 100; }")
    page.goto(URL + '#yfirlit'); expect(page.locator('#cf-banner')).to_have_count(0)
    expect(page.locator('.fact ul.wd li').first).to_have_text('Heimili (A): 8 L duga í 2 daga')
    ok('0.13 (úttekt M1): tvær talningar á sama tíma sjást sem ósamræmi, lægra magnið gildir, báðar fara í einkasvæðið og valið gildir á öllum tækjum')
    ctx.close()
    # Afrit með ósamræmi: forskoðun segir frá því áður en lesið er inn, og hætt við breytir engu
    tmp_cf = OUT / '13-afrit-annad-taeki.json'
    tmp_cf.write_text(json.dumps({'app': 'vidbunadarkerfid', 'schema': 1, 'at': '2026-12-06T10:00:00Z', 'docs': {
        'i01': {'V01-1-01': {'o': 'h', 'p': 'n', 'pd': None, 'q': 8, 'un': 'L', 'pl': '', 'nt': '', 'rv': None, 'qp': {'A': 8}, 'u': 100}}}}), encoding='utf-8')
    ctx = browser.new_context(viewport={'width': 1280, 'height': 900}, locale='is-IS')
    ctx.add_init_script("""if (!localStorage.getItem('vb.cache.v1')) localStorage.setItem('vb.cache.v1', JSON.stringify({ v: 1, docs: {
      meta: { prefs: { sm: 0, u: 1 } },
      i01: { 'V01-1-01': { o: 'h', p: 'n', pd: null, q: 3, un: 'L', pl: '', nt: '', rv: null, qp: { A: 3 }, u: 100 } } } }));""")
    page = ctx.new_page(); watch(page, 'M1b')
    page.goto(URL + '#meira')
    page.locator('#bk-in').set_input_files(str(tmp_cf))
    expect(page.locator('#imp-preview')).to_contain_text('1 færsla stangast á við það sem er á tækinu. Báðar útgáfur verða geymdar þar til þú velur.')
    page.locator('[data-act="impno"]').click(); expect(page.locator('#toast')).to_contain_text('Ekkert var lesið inn')
    assert 'tv' not in json.loads(page.evaluate("localStorage.getItem('vb.cache.v1')"))['docs']['i01']['V01-1-01']
    page.locator('#bk-in').set_input_files(str(tmp_cf)); page.locator('[data-act="impok"]').click()
    expect(page.locator('#toast')).to_contain_text('Ósamræmi bíður vals: 1.')
    expect(page.locator('#cf-sec .cf ol > li')).to_have_count(2)
    ok('0.13 (úttekt M1): forskoðun afrits segir frá ósamræmi, „Hætta við“ breytir engu og innlestur geymir báðar útgáfur')
    ctx.close()

    # eldri gögn með auðkenni sem hefur verið sameinað: færslan flyst á atriðið sem tók við
    ctx = browser.new_context(viewport={'width': 1280, 'height': 900}, locale='is-IS')
    ctx.add_init_script("""if (!localStorage.getItem('vb.cache.v1')) localStorage.setItem('vb.cache.v1', JSON.stringify({ v: 1, docs: {
      meta: { prefs: { sm: 0, u: 1 } },
      i07: { 'X07-varautvarp': { o: 'h', p: 'v', pd: '2026-12-01', q: 1, un: 'stk.', pl: '', nt: 'í forstofuskáp', rv: null, qp: { A: 1 }, u: 7 } },
      i15: { 'X15-utgangsslokkvitaeki': { o: 'm', p: 'n', pd: null, q: null, un: '', pl: '', nt: '', rv: null, u: 7 } } } }));""")
    page = ctx.new_page(); watch(page, 'MIG')
    page.goto(URL + '#listinn')
    page.locator('#f-cat').select_option('7')
    expect(page.locator('#it-X07-varautvarp')).to_have_count(0)
    expect(page.locator('#it-V07-1-01 .qty')).to_have_text('Talið 1 af 2 stk., vantar 1 upp á viðmið')
    page.locator('#it-V07-1-01 [data-act="toggle"]').click()
    expect(page.locator('#nt-V07-1-01')).to_have_value('í forstofuskáp')
    page.locator('#f-cat').select_option('11')
    expect(page.locator('#it-X11-slokkvitaeki .state')).to_have_text('Vantar')
    stored = page.evaluate("JSON.parse(localStorage.getItem('vb.cache.v1')).docs")
    assert stored['i07']['X07-varautvarp'].get('x') == 1 and stored['i15']['X15-utgangsslokkvitaeki'].get('x') == 1 and stored['i11']['X11-slokkvitaeki']['o'] == 'm', stored
    ok('sameinuð atriði: eldri færslur flytjast á atriðið sem tók við þegar kerfið er opnað')
    ctx.close()

    # ---------- G. Skrár birtar á vef (index.html + sérskrár) ----------
    srv = subprocess.Popen([sys.executable, '-m', 'http.server', '8765', '--bind', '127.0.0.1', '--directory', str(ROOT / 'dist/site')], stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL)
    try:
        time.sleep(0.8)
        ctx = full_context(base='http://127.0.0.1:8765/index.html', viewport={'width': 1280, 'height': 900}, locale='is-IS', accept_downloads=True)
        reqs = []
        page = ctx.new_page()
        page.on('request', lambda r: reqs.append(r.url))
        page.on('pageerror', lambda e: errors.append(('G', 'pageerror', str(e))))
        page.goto('http://127.0.0.1:8765/index.html#yfirlit')
        expect(page.locator('.gauges .gauge')).to_have_count(15)
        page.goto('http://127.0.0.1:8765/index.html#heim')
        expect(page.locator('.cidx-b .vb-p')).to_have_count(15)
        page.wait_for_timeout(400)
        outside = [u for u in reqs if not u.startswith(('http://127.0.0.1:8765/', 'data:', 'blob:'))]
        assert not outside, 'síðan kallar út fyrir sig: %r' % outside[:3]               # letur, tákn og myndir fylgja kerfinu
        assert any(u.endswith('/visuals.js') for u in reqs)
        assert page.evaluate("document.fonts.ready.then(() => document.fonts.check('16px \"Atkinson Hyperlegible Next\"'))")
        page.goto('http://127.0.0.1:8765/index.html#meira')
        with page.expect_download() as d:
            page.locator('[data-act="offline"]').click()
        built = pathlib.Path(d.value.path()).read_text(encoding='utf-8')
        assert 'id="vb-snapshot"' in built and 'id="src-app"' in built and 'window.VB_SEED' in built and '<link' not in built
        assert 'id="src-visuals"' in built and 'window.VBVisual' in built and '@font-face' in built
        emergency = OUT / 'neydarutgafa-prof.html'; emergency.write_text(built, encoding='utf-8')
        off = ctx.new_page(); watch(off, 'G-neyd'); oreq = []
        off.on('request', lambda r: oreq.append(r.url))
        off.goto(emergency.as_uri() + '#heim')
        expect(off.locator('.tabs-top a .vb-i').first).to_be_visible()
        expect(off.locator('.cidx-b .vb-p')).to_have_count(15)
        assert off.evaluate("getComputedStyle(document.querySelector('.cidx-b .vb-p')).backgroundImage").startswith('url("data:image/webp')
        assert [u for u in oreq if not u.startswith(('file:', 'data:', 'blob:'))] == []
        with off.expect_download() as d:                                                # bókin úr neyðarútgáfunni, án nets
            off.goto(emergency.as_uri() + '#bok'); off.locator('[data-act="book"][data-v=""]').click()
        ebook = pathlib.Path(d.value.path()).read_text(encoding='utf-8')
        assert ebook.count('<section class="pg') == 16 and '@font-face' in ebook and '.vb-p-water{' in ebook
        assert [u for u in oreq if not u.startswith(('file:', 'data:', 'blob:'))] == []
        off.close()
        ok('birt síða: sérskrár hlaðast án kalla út á netið, og neyðarútgáfan ber tákn, myndir og letur með sér')
        reqs.clear()                                                                    # 0.10: bókin úr birtu skránum ber letur og myndir með sér
        page.goto('http://127.0.0.1:8765/index.html#bok')
        with page.expect_download() as d: page.locator('[data-act="book"][data-v=""]').click()
        hosted = pathlib.Path(d.value.path()).read_text(encoding='utf-8')
        assert hosted.count('<section class="pg') == 16 and '@font-face' in hosted and '.vb-p-water{' in hosted and 'id="vb-obj-list-checks"' in hosted
        assert [u for u in reqs if not u.startswith(('http://127.0.0.1:8765/', 'data:', 'blob:'))] == []
        ok('0.10: bókin úr birtu skránum og úr neyðarútgáfunni ber letur, tákn og myndir með sér')
        ctx.close()
    finally:
        srv.terminate()

    # ---------- I. Útgáfa 0.7: nauðsynjasúlur, leit, atriðaspjald, leyfi og kerfið án sjónlags ----------
    ctx = full_context(viewport={'width': 1280, 'height': 900}, locale='is-IS')
    page = ctx.new_page(); watch(page, 'I')
    TS7 = int(time.time() * 1000) - 60000
    q7 = lambda qp, un: {'o': 'n', 'p': 'n', 'pd': None, 'q': sum(qp.values()), 'qp': qp, 'un': un, 'pl': '', 'nt': '', 'rv': None, 'u': TS7, 'ov': 0}
    b7 = OUT / 'synidaemi-07.json'
    b7.write_text(json.dumps({'app': 'vidbunadarkerfid', 'schema': 1, 'at': '2026-12-04T18:00:00.000Z', 'docs': {
        'meta': {'hh': {'ad': 2, 'ch': 2, 'u': TS7}, 'prefs': {'hz': 3, 'sm': 0, 'u': TS7}},
        'i01': {'V01-1-01': q7({'A': 36}, 'L')}, 'i02': {'X02-hrisgrjon': q7({'A': 46}, 'kg')}}}), encoding='utf-8')
    page.goto(URL + '#meira'); import_backup(page, b7); page.wait_for_timeout(300)
    page.goto(URL + '#heim')
    page.locator('[data-act="hz"][data-v="3"]').click()                          # þrír mánuðir valdir: stillingin á tækinu er nýrri en sú í afritinu
    assert page.evaluate("document.querySelectorAll('.vb-defs symbol').length") == 329      # 508 heiti, hvert form geymt einu sinni
    expect(page.locator('.ntube')).to_have_count(10)
    expect(page.locator('.ntube .ntube-n')).to_have_text(['Vatn', 'Matur', 'Eldun', 'Hiti', 'Svefn', 'Ljós', 'Hreinlæti', 'Salerni', 'Bleyjur', 'Útvarp'])
    water = page.locator('.ntube').first
    expect(water).to_have_class(re.compile('n-none'))                             # á B er ekkert vatn talið: sá staður ræður súlunni
    expect(water.locator('.ntube-d')).to_have_text('vantar')
    expect(water.locator('.ntube-w')).to_have_text('Móttökustaður (B)')
    expect(page.locator('.ntube .vb-p')).to_have_count(10)                        # frá 0.9 hefur salernið líka mynd
    expect(page.locator('.ntube .ntube-i')).to_have_count(0)
    assert 'vb-p-toilet' in page.locator('.ntube', has_text='Salerni').locator('.vb-p').get_attribute('class')
    assert 'vb-p-stove' in page.locator('.ntube', has_text='Hiti').locator('.vb-p').get_attribute('class')
    assert 'vb-p-camp-stove' in page.locator('.ntube', has_text='Eldun').locator('.vb-p').get_attribute('class')
    assert page.evaluate("getComputedStyle(document.querySelector('.ntube .vb-p')).backgroundImage").startswith('url("data:image/webp')
    food = page.locator('.ntube', has_text='Matur')
    expect(food.locator('.ntube-d')).to_have_text('vantar')
    food.click()                                                                  # súlan opnar Stöðuna með atriðunum sem ráða
    expect(page).to_have_url(re.compile('#yfirlit$'))
    frow = page.locator('#need-B-matur')
    expect(frow.locator('.need-b')).to_have_attribute('aria-expanded', 'true')
    expect(frow.locator('.need-items .crow')).to_have_count(18)
    commit(page, '#c-X02-hrisgrjon', '23')                                        # 23 kg á B: 82.800 kcal ÷ 7.140 = 11,6 dagar
    expect(frow.locator('.need-d')).to_have_text('dagur 12')
    expect(page.locator('#need-lead h1')).to_have_text('Fyrst brestur: drykkjarvatn')
    page.goto(URL + '#heim')
    expect(page.locator('.ntube', has_text='Matur').locator('.ntube-d')).to_have_text('dagur 12')
    ok('forsíða 0.7: ein súla á nauðsyn þar sem hún stendur verst, og súlan opnar atriðin sem ráða')

    page.locator('#find-q').fill('osmósa'); page.locator('.find button').click()
    expect(page).to_have_url(re.compile('#listinn$'))
    expect(page.locator('#f-q')).to_have_value('osmósa'); expect(page.locator('#f-cat')).to_have_value('-1')
    expect(page.locator('#it-X01-4-05')).to_have_count(0)                         # atriðið er á ársþrepi, valið þrep er þrír mánuðir
    expect(page.locator('main .note')).to_contain_text('til viðbótar')
    page.locator('main .note [data-act="hz"]').click()
    expect(page.locator('#it-X01-4-05')).to_be_visible()
    page.locator('.hz [data-act="hz"][data-v="3"]').click()
    page.goto(URL + '#heim'); page.locator('.find button').click()                # tóm leit fer hvergi
    expect(page).to_have_url(re.compile('#heim$'))
    ok('leit af forsíðu: allir flokkar í einum lista, og það sem passar á lengri þrepum er nefnt')

    page.goto(URL + '#listinn'); page.locator('#f-q').fill(''); page.locator('#f-cat').select_option('1')
    it = page.locator('#it-V01-1-01')
    expect(it.locator('.meta .item-acts [data-act="toggle"]')).to_be_visible()    # tenglarnir eru í sömu línu og staðan
    expect(it.locator('.item-head > .tile .vb-p')).to_be_visible()                 # myndreitur með mynd, og stöðumerkið á horninu
    expect(it.locator('.item-head > .tile .g')).to_have_class(re.compile('s-partial'))
    it.locator('[data-act="toggle"]').click()
    expect(page.locator('#d-V01-1-01 .spec')).to_contain_text('Viðmið um magn')   # lýsing og viðmið sjást strax
    expect(page.locator('#d-V01-1-01 .spec-m')).to_be_hidden()
    expect(page.locator('#d-V01-1-01 .vb-detail-art')).to_have_count(1)
    page.locator('#d-V01-1-01 .spec-d summary').click()
    expect(page.locator('#d-V01-1-01 .spec-m')).to_contain_text('Sönnun sem þarf')
    page.locator('#f-cat').select_option('3')
    wood = page.locator('#it-X03-eldividur')
    wood.locator('.marks [data-v="m"]').click()
    expect(wood.locator('.state')).to_have_text('Vantar')
    wood.locator('[data-act="toggle"]').click()
    expect(page.locator('#d-X03-eldividur details.vb-extra')).to_have_attribute('open', '')   # birgðir án viðmiðs: vikunotkunin blasir við
    commit(page, '#qp-X03-eldividur-B', '3')
    expect(wood.locator('.state')).to_have_text('Til, óprófað')                   # talið eftir merkingu: talningin ræður
    expect(wood.locator('.marks [data-v="h"]')).to_have_attribute('aria-pressed', 'true')
    wood.locator('.marks [data-v="m"]').click()                                   # merkt aftur eftir talningu: merkingin gildir og magnið stendur
    expect(wood.locator('.state')).to_have_text('Vantar')
    expect(page.locator('#qp-X03-eldividur-B')).to_have_value('3')
    ok('atriðaspjald 0.7: þéttari röð, lýsing strax og sannprófun einum smelli neðar, og merking eftir talningu gildir')

    # sjónlag 0.8: merki, myndreitir, myndir á stöðum og nauðsynjum, hópurinn sem myndtákn, og hvert tákn á sér form
    page.goto(URL + '#heim')
    expect(page.locator('.brand .brand-m path')).to_have_count(3)
    expect(page.locator('.hz .seg-c button .vb-i')).to_have_count(4)
    expect(page.locator('.lead .iso .iso-p')).to_have_count(4); expect(page.locator('.lead .iso .iso-ch')).to_have_count(2)
    assert page.evaluate("document.querySelector('#vb-obj-credit-card line').getAttribute('x2')") == '22'      # strikin skiluðu sér við innlestur
    resolves = "[...document.querySelectorAll('main use, header use, nav use')].filter(u => !document.querySelector(u.getAttribute('href'))).map(u => u.getAttribute('href'))"
    for view in ['heim', 'gat', 'bok', 'til', 'yfirlit', 'rof', 'netid', 'vetur', 'meira']:
        page.goto(URL + '#' + view)
        assert page.evaluate(resolves) == [], view
    page.goto(URL + '#listinn'); page.locator('#f-q').fill(''); page.locator('#f-cat').select_option('-1')
    assert page.evaluate(resolves) == []                                          # öll atriðin 806 á þrepinu í einum lista
    assert page.evaluate("document.querySelectorAll('.item .tile').length") == page.evaluate("document.querySelectorAll('.item').length")
    page.goto(URL + '#til')
    expect(page.locator('#til-V01-1-01 .tile .vb-p')).to_be_visible()
    expect(page.locator('#til-V01-1-01 .tile .g')).to_have_class(re.compile('s-partial'))
    expect(page.locator('#tc-1 .vb-p')).to_be_visible()
    page.goto(URL + '#yfirlit')
    expect(page.locator('.need-p h3 .vb-p')).to_have_count(2)                     # A og B eiga sína mynd
    expect(page.locator('.need-p').first.locator('.need-n .need-art')).to_have_count(10)
    expect(page.locator('.gauges .gl .vb-p')).to_have_count(15)
    page.goto(URL + '#rof')
    expect(page.locator('#sc-S03 > .scen-art')).to_be_visible()
    page.goto(URL + '#netid')
    expect(page.locator('#hh-iso .iso-p')).to_have_count(4)
    commit(page, '#hh-ad', '3')
    expect(page.locator('#hh-iso .iso-p')).to_have_count(5)                       # myndtáknin fylgja skráningunni
    commit(page, '#hh-ad', '2')
    ok('sjónlag 0.8: merki, myndreitir, myndir á stöðum og nauðsynjum, hópurinn sem myndtákn, og hvert tákn á sér form')

    page.goto(URL + '#yfirlit')                                                   # hvað ef hópurinn skiptist milli A og B
    page.locator('#ab-lab summary').click()
    for k, v in (('guests', '2'), ('ad', '5'), ('ch', '1'), ('ga', '1')): page.locator('#ab-' + k).fill(v)
    page.locator('[data-act="splitcalc"]').click()
    expect(page.locator('#ab-msg')).to_have_text('Fjöldi á A getur ekki farið yfir heildarfjölda í viðkomandi hópi.')
    page.locator('#ab-ad').fill('1'); page.locator('[data-act="splitcalc"]').click()
    expect(page.locator('.vb-ab-result h3')).to_have_text(['Heimili (A): 2 fullorðnir og 1 barn', 'Móttökustaður (B): 2 fullorðnir og 1 barn'])
    expect(page.locator('.vb-ab-result > div').first.locator('li', has_text='Drykkjarvatn').locator('strong')).to_have_text('dagur 5')   # 36 L ÷ (3 × 3 L)
    expect(page.locator('#need-A-vatn .need-d')).to_have_text('dagur 4')          # skráði hópurinn er óbreyttur: 36 L ÷ 12 L
    ok('æfing með hóp á A og B: skiptur hópur er reiknaður án þess að skráningin breytist')

    page.goto(URL + '#meira')
    expect(page.locator('.lic')).to_be_hidden()
    page.locator('summary', has_text='Leyfistextar fyrir tákn og letur').click()
    expect(page.locator('.lic')).to_contain_text('ISC License'); expect(page.locator('.lic')).to_contain_text('SIL OPEN FONT LICENSE')
    expect(page.locator('main')).to_contain_text('Lucide')
    expect(page.locator('main')).to_contain_text('Útgáfa ' + APPV)
    expect(page.locator('.colophon .brand-m')).to_be_visible()
    ok('meira: uppruni og leyfi tákna, mynda og leturs fylgja kerfinu')
    ctx.close()

    whole = (ROOT / 'dist/standalone.html').read_text(encoding='utf-8')
    a7, z7 = whole.index('<script id="src-visuals">'), whole.index('<script id="src-app">')
    bare = OUT / 'an-sjonlags.html'; bare.write_text(whole[:a7] + whole[z7:], encoding='utf-8')
    ctx = full_context(viewport={'width': 1280, 'height': 900}, locale='is-IS')
    page = ctx.new_page(); watch(page, 'I-bare')
    page.goto(bare.as_uri() + '#heim')
    expect(page.locator('.tabs-top a')).to_have_text(['Forsíða', 'Til', 'Listinn', 'Staðan', 'Rof', 'Hópur', 'Meira'])
    expect(page.locator('.door')).to_have_count(3); expect(page.locator('.vb-i')).to_have_count(0)
    page.goto(bare.as_uri() + '#listinn'); page.locator('[data-act="cat"]').first.click()
    page.locator('#it-V01-1-01 .marks [data-v="h"]').click()
    expect(page.locator('#it-V01-1-01 .state')).to_have_text('Til, óprófað')
    ctx.close()
    ok('án sjónlags: kerfið virkar áfram þótt tákn og myndir hlaðist ekki')

    # ---------- J. Útgáfa 0.9: samþykkispróf úr rýni ChatGPT á 0.8, í viðmótinu ----------
    # G01 og V-05: tækið hafnar breytingu. Villan sést, afritið inniheldur síðustu færslu og hana má endurheimta á öðru tæki.
    ctx = full_context(viewport={'width': 1280, 'height': 900}, locale='is-IS', accept_downloads=True)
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
    ctx = full_context(viewport={'width': 1280, 'height': 900}, locale='is-IS')
    page = ctx.new_page(); watch(page, 'J-G01-nytt')
    page.goto(URL + '#meira'); import_backup(page, g01); page.wait_for_timeout(300)
    page.goto(URL + '#listinn'); page.locator('#f-cat').select_option('1')
    expect(page.locator('#it-V01-2-03 .state')).to_contain_text('Tilbúið')         # nýtt tæki: síðasta færslan skilaði sér
    ctx.close()
    ok('0.9 G01: vistunarvilla er sýnileg í haus og á öllum síðum, afrit úr minni inniheldur síðustu færslu og endurheimtist á nýju tæki')

    # V01, V02, E01, E02 og M03: tilbúið dæmi lesið inn sem afrit. Tveir fullorðnir, þrepið þrír mánuðir.
    ctx = full_context(viewport={'width': 1280, 'height': 900}, locale='is-IS', accept_downloads=True)
    page = ctx.new_page(); watch(page, 'J')
    TS9 = int(time.time() * 1000) - 60000
    r9 = lambda **kw: dict({'o': 'n', 'p': 'n', 'pd': None, 'q': None, 'un': '', 'pl': '', 'nt': '', 'rv': None, 'u': TS9, 'ov': 0}, **kw)
    n9 = lambda qp, un, **kw: r9(q=sum(qp.values()), qp=qp, un=un, **kw)
    done = dict(o='h', p='v', pd='2026-12-04', ov=1)
    b9 = OUT / 'synidaemi-09.json'
    b9.write_text(json.dumps({'app': 'vidbunadarkerfid', 'schema': 1, 'at': '2026-12-04T20:00:00.000Z', 'docs': {
        'meta': {'hh': {'ad': 2, 'ch': 0, 'u': TS9}, 'prefs': {'hz': 3, 'sm': 0, 'u': TS9}},
        'i01': {'V01-1-01': n9({'B': 12}, 'L'), 'X01-2-01': n9({'A': 1}, 'ból', vp={'A': '2026-12-04'}), 'X01-1-01': r9(pl='B', **done), 'X01-3-14': r9(pl='B', **done)},
        'i02': {'X02-eldavel': r9(pl='B', **done)},
        'i03': {'X03-kamina': r9(pl='B', **done), 'X03-eldividur': n9({'B': 3}, 'm³', wk=0.7)}}}), encoding='utf-8')
    page.goto(URL + '#meira'); import_backup(page, b9); page.wait_for_timeout(300)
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
    ctx = full_context(viewport={'width': 1280, 'height': 900}, locale='is-IS', accept_downloads=True)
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
    expect(page.locator('[data-act="hz"][data-v="1"]')).to_have_attribute('aria-pressed', 'true')    # allt kerfið á sitt þrep: 72 klst. þar til annað er valið, óháð gátlistunum
    expect(page.locator('.lead-find a[href="#netid"]')).to_have_text('Breyta hópi')             # skráður hópur breytist frá forsíðunni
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
    expect(page.locator('[data-act="book"]')).to_have_count(15)                   # 0.13: 11 og fjögur opin blöð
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

    # ---------- Ó. Útgáfa 0.13: opin blöð. Gátlistarnir fjórir úr raunverulegri prentbirtingu appsins, bornir saman við listauppskriftina ----------
    import samstaeda_bok
    page.goto(URL + '#listinn'); page.locator('#f-cat').select_option('1')
    page.locator('#it-X01-1-03 [data-act="edit"]').click(); commit(page, '#en-X01-1-03', 'Micropur-töflur í bakpokanum')   # breyting notandans á ekki að fara á opið blað
    expect(page.locator('#d-X01-1-03 .spec .lr')).to_contain_text('Leiðrétt 6. desember 2026.')                             # leiðréttingin sést á atriðinu sjálfu
    page.goto(URL + '#bok')
    expect(page.locator('#bk-open [data-act="book"]')).to_have_count(4)
    expect(page.locator('#bk-open .hint')).to_contain_text('efnisútgáfa ' + page.evaluate('VB_SEED.efni.v'))
    BOK = OUT / 'appbok'; BOK.mkdir(exist_ok=True)
    for slug in ['3-dagar', 'taskan', 'billinn', 'yfirferd']:
        with page.expect_download() as d: page.locator(f'#bk-open [data-act="book"][data-v="{slug}"]').click()
        assert re.match(r'^opid-blad-' + slug + r'-\d{4}-\d{2}-\d{2}\.html$', d.value.suggested_filename), d.value.suggested_filename
        d.value.save_as(BOK / (slug + '.html'))
    expect(page.locator('#toast')).to_have_text('Listinn er sóttur. Opnaðu skrána og prentaðu.')
    rep = samstaeda_bok.run(ROOT.parent / 'gogn' / 'listauppskrift', BOK)
    (OUT / 'samstaeda-appbok.json').write_text(json.dumps(rep, ensure_ascii=False, indent=2) + '\n', encoding='utf-8')
    assert rep['pass'], json.dumps(rep, ensure_ascii=False)[:2000]
    assert [rep['listar'][x]['a_bladi'] for x in ['3-dagar', 'taskan', 'billinn', 'yfirferd']] == [27, 12, 11, 10]
    s3 = (BOK / '3-dagar.html').read_text(encoding='utf-8')
    assert 'Micropur' not in s3 and 'class="box on"' not in s3 and 'class="box part"' not in s3 and 'manns' not in s3    # engin breyting notandans, engin hök og enginn fjöldi
    assert s3.count('Aðeins ef börn eru í hópnum.') == 3 and 'Leiðrétt 6. desember 2026.' in s3                    # þrjár barnalínur standa með skilyrði sínu, leiðréttingin fylgir
    assert '<title>Fyrstu þrír dagarnir, opið blað, ' in s3 and 'Efnisútgáfa ' + page.evaluate('VB_SEED.efni.v') in s3
    bp = ctx.new_page(); watch(bp, 'Ó-opid'); bp.goto((BOK / '3-dagar.html').as_uri())
    assert bp.evaluate("document.querySelectorAll('.pg').length") == 1 and bp.evaluate("document.querySelectorAll('[data-id]').length") == 27
    assert bp.evaluate("[...document.querySelectorAll('.vb-p')].filter(e => getComputedStyle(e).backgroundImage === 'none').length") == 0
    assert bp.evaluate("[...document.querySelectorAll('use')].filter(u => !document.querySelector(u.getAttribute('href'))).length") == 0
    bp.close()
    ok('0.13: opin blöð úr prentbirtingu appsins standast samanburð við listauppskriftina (röð, efnisútgáfa, texti, fyrirvarar, skilyrði), án haka, fjölda og breytinga notandans')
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
    expect(page.locator('[data-act="book"]')).to_have_count(15); expect(page.locator('[data-act="bookview"]')).to_have_count(1)   # 0.13: fjögur opin blöð bættust við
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
    assert html.count('<section class="pg') == 16 and 'onclick="window.print()"' in html and '@font-face' in html and 'úr Viðbúnaðarkerfinu ' + APPV + ', efnisútgáfa ' + EV + '.' in html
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
    page.goto(URL + '#meira'); page.locator('[data-act="wipeask"]').click()                                   # gestur: eyðing nær aðeins til tækisins
    expect(page.locator('[data-act="wipe"]').locator('xpath=..')).to_contain_text('Eyða öllum færslum á þessu tæki, í þessum vafra?')
    page.locator('[data-act="wipeno"]').click(); page.goto(URL + '#gat')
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
    expect(page.locator('[data-act="book"]')).to_have_count(0); expect(page.locator('[data-act="bookview"]')).to_have_count(15)   # 0.13: og opnu blöðin á skjánum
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
    page.locator('[data-act="suset"][data-f="b"][data-v=""]').click()                                       # svarinu breytt á meðan tækið tekur ekki við
    expect(page.locator('#savefail')).to_be_visible(); expect(page.locator('#sync')).to_have_text('Breyting óvistuð')
    with page.expect_download() as dl: page.locator('#savefail [data-act="backupnow"]').click()
    saved = json.loads(pathlib.Path(dl.value.path()).read_text(encoding='utf-8'))['docs']['meta']
    assert saved['setup']['b'] == '' and saved['setup']['ag']['e'] == 1 and saved['pl.B']['n'] == 'Sumarbústaður', saved['setup']   # síðasta svarið er í afritinu
    assert json.loads(page.evaluate("localStorage.getItem('vb.cache.v1')"))['docs']['meta']['setup']['b'] == 'y', 'tækið geymdi það ekki'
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
    efni_at = '"efni": {"v":"' + EV + '"'                                                                       # 0.13: aðeins efnisútgáfan sjálf, ekki merking leiðréttingar á atriði
    assert src.count('Höfuðljós eða vasaljós og réttar rafhlöður') == 2 and src.count(efni_at) == 1           # 0.14: einu sinni í grunninum og einu sinni sem lykill enska textans
    (OUT / 'efnisbreyting.html').write_text(src.replace('Höfuðljós eða vasaljós og réttar rafhlöður', 'Höfuðljós eða vasaljós, og rafhlöður sem passa')
                                            .replace(efni_at, '"efni": {"v":"' + EV + '-prof"'), encoding='utf-8')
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
    page.goto(URL2 + '#meira'); expect(page.locator('#ver')).to_contain_text('Efnisútgáfa ' + EV + '-prof.')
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
    assert 'data-efni="' + EV + '"' in h and h.count('data-fv=') == 15 and '<h2>Fyrirvarar</h2>' in h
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
    def more_b():
        d = page.locator('#su-pl-B details.su-more')
        if d.evaluate('e => !e.open'): d.locator('summary').click()
    more_b(); commit(page, '#su-sl-B', '6')
    more_b(); page.locator('#su-ac-B').select_option('y')
    more_b(); page.locator('#su-ty-B').select_option('sum')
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
    # 0.13 (drög): sama loforð af tveimur tækjum án nets, síðan afturkallað. Sömu 10 af 40 teknar frá einu sinni.
    page.locator('.tab', has_text='Afturköllun').click(); page.locator('#next').click()
    assert vals('Heimili A') == {'Eigið': '40 stk.', 'Laust til eigin nota': '40 stk.'}, vals('Heimili A')
    expect(page.locator('[aria-label="Það sem Heimili A sér"] .msg')).to_have_count(2)
    page.locator('#next').click()                                                                            # síminn tengist
    assert vals('Heimili A') == {'Eigið': '40 stk.', 'Þar af í boði, bíður svars': '10 stk.', 'Laust til eigin nota': '30 stk.'}, vals('Heimili A')
    page.locator('#next').click()                                                                            # B samþykkir
    assert vals('Heimili A')['Þar af frátekið fyrir aðra'] == '10 stk.' and vals('Heimili B')['Skilyrt aðgengi frá hópi'] == '10 stk.'
    expect(page.locator('[aria-label="Það sem Heimili B sér"]')).to_contain_text('Þekja miðað við 18 stk.: 6 teljast, 12 vantar. Teljast ekki: skilyrt 10.')
    page.locator('#next').click()                                                                            # spjaldtölvan tengist
    assert vals('Heimili A')['Laust til eigin nota'] == '30 stk.' and vals('Heimili A')['Þar af frátekið fyrir aðra'] == '10 stk.'
    expect(page.locator('[aria-label="Það sem Heimili A sér"]')).to_contain_text('Spjaldtölvan: árekstur, sams konar tilboð er þegar opið (o-A1)')
    expect(page.locator('.audit')).to_contain_text('Tilboð A í bókhaldinu: 1.')
    page.locator('#next').click()                                                                            # leiðin lokast og A afturkallar
    assert vals('Heimili A') == {'Eigið': '40 stk.', 'Laust til eigin nota': '40 stk.'}, vals('Heimili A')
    expect(page.locator('[aria-label="Það sem Heimili B sér"]')).to_contain_text('Frá Heimili A: 10 stk., afturkallað, leiðin lokuð.')
    expect(page.locator('[aria-label="Það sem Heimili B sér"]')).to_contain_text('Þekja miðað við 18 stk.: 6 teljast, 12 vantar.')
    expect(page.locator('.audit b')).to_have_text('46 stk.')                                                 # 40 hjá A og 6 hjá B, óbreytt allan tímann
    assert net == [], net
    ok('0.12: samvinnufrumgerðin sýnir A, B og þann sem er utan hóps hvert sitt, heildin helst 40 og ekkert er sent')
    ok('0.13 (drög): tvítekið loforð af tveimur tækjum tekur aðeins 10 af 40 frá, afturköllun sést hjá B og þekja telur aðeins eigið og laust')
    ctx.close()


    # ---------- H. Skjámyndir ----------
    def seed(page):
        page.goto(URL + '#meira'); page.locator('#bk-rs').check(); import_backup(page, plain); page.wait_for_timeout(300)
        page.goto(URL + '#listinn'); page.locator('#f-cat').select_option('-1')
        for iid, v in [('V02-1-01', 'v'), ('V02-1-02', 'v'), ('V02-1-03', 'h'), ('V03-1-01', 'v'), ('V03-1-02', 'p'), ('V04-1-01', 'v'), ('V04-1-02', 'h'), ('V04-1-03', 'm'),
                       ('V05-1-01', 'v'), ('V05-1-02', 'h'), ('V06-1-01', 'v'), ('V07-1-01', 'm'), ('V07-1-02', 'p'), ('V08-1-01', 'h'), ('V08-1-03', 'v'), ('V09-1-01', 'v'),
                       ('V09-1-02', 'v'), ('V10-1-01', 'v'), ('V11-1-01', 'h'), ('V12-1-01', 'v'), ('V12-1-02', 'p'), ('V01-2-03', 'v'), ('V02-2-01', 'p'), ('V04-2-01', 'v'), ('V04-2-02', 'h')]:
            page.locator(f'#it-{iid} [data-v="{v}"]').click()
        page.wait_for_timeout(250)
    for name, vp, scheme in [('tolva-ljost', {'width': 1280, 'height': 900}, 'light'), ('simi-ljost', {'width': 390, 'height': 844}, 'light'), ('tolva-dokkt', {'width': 1280, 'height': 900}, 'dark')]:
        ctx = full_context(viewport=vp, locale='is-IS', color_scheme=scheme, device_scale_factor=2 if vp['width'] < 500 else 1)
        page = ctx.new_page(); watch(page, 'H-' + name)
        seed(page)
        for view in ['heim', 'gat', 'bok', 'yfirlit', 'listinn', 'til', 'rof', 'netid', 'vetur', 'meira']:
            page.goto(URL + '#' + view); page.wait_for_timeout(150)
            if view == 'listinn':
                page.locator('#f-cat').select_option('4'); page.locator('#it-V04-1-02 [data-act="toggle"]').click(); page.wait_for_timeout(100)
            page.screenshot(path=str(OUT / f'{name}-{view}.png'), full_page=(view in ('yfirlit', 'heim')))
            sw = page.evaluate('document.documentElement.scrollWidth'); cw = page.evaluate('document.documentElement.clientWidth')
            assert sw <= cw + 1, f'{name} {view}: síðan flæðir til hliðar ({sw} > {cw})'
        ctx.close()
    ok('útlit: engin hliðarskrun á síma eða tölvu, ljóst og dökkt þema')
    browser.close()

print()
if errors:
    print('VILLUR Í VAFRA:')
    for e in errors: print('  ', e)
    sys.exit(1)
print(len(passed), 'vafrapróf stóðust, engar villur í console')
