"""Smíðar src/i18n_en.js: enska birtingu appsins (en-GB, Ísland) úr þýðingaminni og yfirferð.

Inntak (allt í app/i18n/en):
  pakki/translation-memory.json   þýðingaminni ChatGPT 6. des. 2026: íslenska → enska, staða og notkunarstaðir
  pakki/navigation-and-states.en.json   samhengisbundin heiti: síður, stöður, tegundir, þrep, einingar, heilar setningar
  pakki/editorial-records.json    sérfræðiatriði í haldi og öryggisútdrættir
  pakki/review-queue.json         strengir sem sérfræðingur á að lesa (öryggissvið)
  claude/*.json                   yfirferð Claude og nýir strengir eftir pakkann (sjá LESTU.md þar)

Úttak: src/i18n_en.js með window.VB_EN = { meta, d, k, held }.
  d: íslenskur texti (bil jöfnuð) → [enska, staða]
     0 = yfirfarið eða óbreytt heiti (birt)
     1 = vélþýðing utan öryggissviða (birt)
     2 = vélþýðing á öryggisleiðbeiningum sem bíður yfirferðar (EKKI birt: íslenskan sést með merki)
  k: samhengislykill (data-i18n) → enska
  held: auðkenni atriða sem sýna aðeins hlutlaust heiti á ensku

Engin vefþjónusta. Þýðing er birting eingöngu: útreikningar, auðkenni og gögn heimila eru óháð tungumáli.
"""
import json, hashlib, re, sys
from pathlib import Path

A = Path(__file__).resolve().parent.parent
E = A / 'i18n' / 'en'
P = E / 'pakki'


def norm(s):
    return re.sub(r'\s+', ' ', str(s)).strip()


def load(p):
    return json.loads(Path(p).read_text(encoding='utf-8'))


tm = load(P / 'translation-memory.json')['records']
nav = load(P / 'navigation-and-states.en.json')
held_rec = load(P / 'editorial-records.json')
queue = load(P / 'review-queue.json')
specialist = {q['key'] for q in queue if 'specialist-read' in q['reasons']}

APP_REFS = ('catalog/', 'ui/app/', 'ui/core/', 'ui/visuals/', 'group/', 'category/', 'scenario/', 'need/', 'quick/', 'review/',
            'reference/', 'sources/', 'setup/', 'shell/')


def safety(r):
    """Vélþýðing sem telst öryggisleiðbeining: lestur sérfræðings, töflur og leiðbeiningar um rof."""
    if r['key'] in specialist:
        return True
    return any(x.startswith('reference/') for x in r['refs'])


d, src = {}, {}
for r in tm:
    if not any(x.startswith(APP_REFS) for x in r['refs']):
        continue
    st = r['review']
    code = 0 if st in ('edited', 'verbatim') else (2 if safety(r) else 1)
    d[norm(r['is'])] = [r['en'], code]
    src[norm(r['is'])] = r['key']

# Yfirferð Claude og nýir strengir: hver skrá er {íslenska: enska} eða {lykill þýðingaminnis: {"en": ...}}
by_key = {r['key']: norm(r['is']) for r in tm}
reviewed = 0
tpl = {}
for f in sorted((E / 'claude').glob('snidmat*.json')):
    for k, v in load(f).items():
        if not k.startswith('_'):
            tpl[k] = v
# Yfirferð Claude á vélþýðingum: {"samthykkt": [lyklar þýðingaminnis], "leidrett": {lykill eða íslenska: enska}}
key_en = {r['key']: r['en'] for r in tm}
# Samþykki fyrst, síðan leiðréttingar, svo leiðrétting gangi alltaf fyrir samþykki sama strengs í annarri skrá.
yfir = [(f, load(f)) for f in sorted((E / 'claude').glob('yfirferd_*.json'))]
for f, y in yfir:
    for key in y.get('samthykkt', []):
        if key not in by_key:
            raise SystemExit('óþekktur lykill í %s: %s' % (f.name, key))
        d[by_key[key]] = [key_en[key], 0]; reviewed += 1
leidr = {}
for f, y in yfir:
    for k, en in y.get('leidrett', {}).items():
        is_ = by_key.get(k, norm(k))
        if is_ in leidr and leidr[is_][1] != en:
            raise SystemExit('ósamræmi í leiðréttingu: %s (%s og %s)' % (is_[:60], leidr[is_][0], f.name))
        leidr[is_] = (f.name, en)
        d[is_] = [en, 0]; reviewed += 1
for f in sorted(x for x in (E / 'claude').glob('*.json') if not x.name.startswith(('snidmat', 'yfirferd_', 'samhengi'))):
    for k, v in load(f).items():
        if k.startswith('_'):
            continue
        en = v['en'] if isinstance(v, dict) else v
        is_ = by_key.get(k, norm(k))
        if not en or not isinstance(en, str):
            raise SystemExit('tóm enska í %s: %s' % (f.name, k))
        d[is_] = [en, 0]
        reviewed += 1

# Samhengislyklar (data-i18n) ganga fyrir almennu þýðingunni
k = {}
for v, en in nav['views'].items():
    k['view.' + v] = en
for s, en in nav['status'].items():
    k['status.' + s] = en
for typ, x in nav['evidenceByType'].items():
    k['type.' + typ] = x['name']; k['done.' + typ] = x['done']; k['proof.' + typ] = x['proof']
for t, en in nav['tierLabels'].items():
    k['tier.' + t] = en
# Samhengi sem Claude stillti: styttri heiti þar sem plássið er lítið (t.d. þrepastikan í haus)
if (E / 'claude' / 'samhengi.json').exists():
    for key, en in load(E / 'claude' / 'samhengi.json').items():
        if not key.startswith('_'):
            k[key] = en
units = {u: v for u, v in nav['displayUnits'].items()}

held = sorted(i for i, x in held_rec.items() if x.get('review') == 'editorial-hold')
held_names = {i: held_rec[i]['name'] for i in held}

# Sérfræðiatriði í haldi: íslenska heitið birtist sem hlutlaust enskt heiti; nánari texti bíður yfirferðar
seed_t = (A / 'src' / 'seed.js').read_text(encoding='utf-8')
seed = json.JSONDecoder().raw_decode(seed_t[seed_t.index('{', seed_t.index('window.VB_SEED')):])[0]
cat_en = load(P / 'catalog.en.json')
for it in seed['items']:
    if it['id'] in held_names:
        d[norm(it['n'])] = [held_names[it['id']], 0]
        for f in ('m', 'v'):                                   # nánari texti bíður: íslenskan stendur með merki
            if it.get(f) and norm(it[f]) not in d:
                d[norm(it[f])] = [it[f], 2]
    elif it['id'] in held_rec:                                 # öryggisútdrættir og ritstýrð atriði ChatGPT
        e = cat_en.get(it['id'], {})
        for f in ('n', 'm', 'v'):
            if it.get(f) and e.get(f) and norm(it[f]) not in d:
                d[norm(it[f])] = [e[f], 0]
        for i, x in enumerate(it.get('fv') or []):
            if i < len(e.get('fv') or []) and norm(x) not in d:
                d[norm(x)] = [e['fv'][i], 0]
counts = {'birt_yfirfarid': sum(1 for x in d.values() if x[1] == 0), 'birt_vel': sum(1 for x in d.values() if x[1] == 1),
          'bidur_yfirferdar': sum(1 for x in d.values() if x[1] == 2), 'yfirfarid_af_claude': reviewed, 'hald': len(held)}
meta = {'locale': 'en-GB', 'region': 'IS', 'grunnur': 'Pakki ChatGPT 6. desember 2026 (þýðingaminni %s)' % hashlib.sha256(
        (P / 'translation-memory.json').read_bytes()).hexdigest()[:16], 'fjoldi': counts}
counts['snidmat'] = len(tpl)
out = {'meta': meta, 'd': d, 'k': k, 'units': units, 'held': held_names, 'tpl': tpl}
js = ('/* Viðbúnaðarkerfið – ensk birting (en-GB). Smíðað af scripts/build_i18n.py úr app/i18n/en. Ekki breyta hér. */\n'
      'window.VB_EN = ' + json.dumps(out, ensure_ascii=False, separators=(',', ':')) + ';\n')
(A / 'src' / 'i18n_en.js').write_text(js, encoding='utf-8')
print('src/i18n_en.js: %d strengir, %d samhengislyklar, %d í haldi, %s' % (len(d), len(k), len(held), json.dumps(counts, ensure_ascii=False)))
