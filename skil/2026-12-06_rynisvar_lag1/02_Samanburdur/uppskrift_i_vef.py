"""Sameiginlegur efnisútflutningur, tillaga: listauppskrift appsins + ritstjórn vefsins -> site/lists.json.

Keyrt: python3 -I uppskrift_i_vef.py <uppskriftamappa> <ritstjorn.json> <lists.json-úttak> [--grunnur lists.json]

Appið á auðkenni, heiti, röð, kafla, fyrirvara og efnisútgáfu (listauppskriftin).
Vefurinn á lýsingar, kaflaheiti og orðalag athugasemda (ritstjórnarskrá á sniði efni.json).
Heiti koma alltaf úr uppskriftinni. Athugasemd og heimild koma úr ritstjórninni eftir auðkenni.
Skráin fellur ef auðkenni er í öðru en ekki hinu, nema það sé skráð í úttakinu sem frávik.
"""
import json, sys
from pathlib import Path

args = [a for a in sys.argv[1:] if not a.startswith('--')]
UPP, RIT, OUT = Path(args[0]), Path(args[1]), Path(args[2])
base = None
if '--grunnur' in sys.argv:
    base = json.loads(Path(sys.argv[sys.argv.index('--grunnur') + 1]).read_text(encoding='utf-8'))
    args = args[:3]

rit = json.loads(RIT.read_text(encoding='utf-8'))
fravik, heiti_breytt = [], []
lists = []
efni = birting = dags = None
for wl in rit['lists']:
    rec = json.loads((UPP / f"uppskrift_{wl['slug']}.json").read_text(encoding='utf-8'))
    efni, birting, dags = rec['efnisutgafa'], rec['app']['birting'], rec['efnisutgafa_dags']
    notes = {it['id']: it for g in wl['groups'] for it in g['items']}
    groups = []
    for i, k in enumerate(rec['kaflar']):
        title = wl['groups'][i]['title'] if i < len(wl['groups']) else k['heiti']
        items = []
        for a in k['atridi']:
            w = notes.pop(a['id'], None)
            row = {'id': a['id'], 'label': a['texti']}
            if w is None:
                fravik.append({'audkenni': a['id'], 'listi': wl['slug'], 'hvad': 'nytt i appinu, vantar ritstjorn vefsins'})
            else:
                if w['label'] != a['texti']:
                    heiti_breytt.append({'audkenni': a['id'], 'listi': wl['slug'], 'vefur_adur': w['label'], 'app_nu': a['texti']})
                if w.get('note'):
                    row['note'] = w['note']
                if w.get('source'):
                    row['source'] = w['source']
            items.append(row)
        groups.append({'title': title, 'items': items})
    for left in notes:
        fravik.append({'audkenni': left, 'listi': wl['slug'], 'hvad': 'ekki lengur i appinu, hak a vefnum missir linu'})
    entry = {'slug': wl['slug'], 'title': wl['title'], 'description': wl['description'], 'groups': groups}
    if wl.get('note'):
        entry['note'] = wl['note']
    lists.append(entry)

out = dict(base) if base else {}
out.update({'build': birting, 'efnisutgafa': efni, 'extractedAt': dags, 'appBuild': birting, 'lists': lists})
OUT.write_text(json.dumps(out, ensure_ascii=False, indent=2) + '\n', encoding='utf-8')
print(json.dumps({'efnisutgafa': efni, 'birting': birting, 'heiti_breytt': heiti_breytt, 'fravik': fravik}, ensure_ascii=False, indent=2))
