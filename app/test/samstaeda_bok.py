"""Ber opnu blöðin úr appinu saman við listauppskriftina (gogn/listauppskrift).

Blöðin eru HTML úr raunverulegri prentbirtingu appsins: browser_test.py sækir þau með hnöppunum undir
Bókin → Opin blöð og vistar sem <slóð>.html. Reglurnar eru þær sömu og vefaðilinn beitir á appbók:

  1. Fingrafar (sha256) og efnisútgáfa hverrar uppskriftar eru þau sömu og í skrar.json.
  2. Röð auðkenna (data-id) á blaðinu er nákvæmlega röð línanna í uppskriftinni.
  3. Efnisútgáfan stendur á blaðinu: í eigindinu data-efni eða sem „Efnisútgáfa X“ í texta.
  4. Heiti hverrar línu og allir fyrirvarar hennar standa orðrétt innan línunnar, eða í fyrirvara merktum
     henni (data-fv). Bil eru jöfnuð, ekkert annað.

Strangara en það, af því að blöðin eru opin: skilyrði línu (barnalínur) og leiðrétting á öryggistexta standa
líka í línunni, og blaðið sækir ekkert af neti og keyrir engin forrit.

Notkun:  python3 -I test/samstaeda_bok.py UPPSKRIFTAMAPPA BLAÐAMAPPA [ÚTTAK.json]
Aðeins staðalsafn Python. Les ekkert af neti. Stöðukóði 1 ef eitthvað stenst ekki.
"""
import hashlib, html.parser, json, re, sys
from pathlib import Path

SLUGS = ['3-dagar', 'taskan', 'billinn', 'yfirferd']
VOID = {'area', 'base', 'br', 'col', 'embed', 'hr', 'img', 'input', 'link', 'meta', 'param', 'source', 'track', 'wbr'}


def jafna(s):
    return ' '.join((s or '').split())


class Blad(html.parser.HTMLParser):
    """Safnar texta hverrar línu (data-id) og hvers fyrirvara (data-fv), og efnisútgáfum (data-efni)."""
    def __init__(self):
        super().__init__(convert_charrefs=True)
        self.opid, self.lina, self.fyrirv, self.rod, self.efni, self.allt = [], {}, {}, [], set(), []
        self.skript = 0

    def handle_starttag(self, tag, attrs):
        a = dict(attrs)
        if a.get('data-efni'):
            self.efni.add(a['data-efni'])
        if tag == 'script':
            self.skript += 1
        if tag in VOID:
            return
        mark = []
        if a.get('data-id'):
            self.rod.append(a['data-id']); mark.append(self.lina.setdefault(a['data-id'], []))
        if a.get('data-fv'):
            mark.append(self.fyrirv.setdefault(a['data-fv'], []))
        self.opid.append((tag, mark))

    def handle_startendtag(self, tag, attrs):
        self.handle_starttag(tag, attrs)
        if tag not in VOID:
            self.handle_endtag(tag)

    def handle_endtag(self, tag):
        for i in range(len(self.opid) - 1, -1, -1):
            if self.opid[i][0] == tag:
                del self.opid[i:]
                return

    def handle_data(self, data):
        self.allt.append(data)
        for _, mark in self.opid:
            for m in mark:
                m.append(data)


def lesa_blad(skra):
    b = Blad(); b.feed(Path(skra).read_text(encoding='utf-8-sig')); b.close()
    return b


def bera_saman(uppskrift_mappa, blad_mappa):
    U, B = Path(uppskrift_mappa), Path(blad_mappa)
    skrar = json.loads((U / 'skrar.json').read_text(encoding='utf-8'))
    ut = {'efnisutgafa': skrar.get('efnisutgafa'), 'listar': {}}
    for slug in SLUGS:
        f = U / ('uppskrift_%s.json' % slug)
        raw = f.read_bytes(); u = json.loads(raw)
        utg = u['efnisutgafa']; linur = [r for k in u['kaflar'] for r in k['atridi']]
        villur = []
        if hashlib.sha256(raw).hexdigest() != skrar['sha256'].get(f.name) or utg != skrar.get('efnisutgafa'):
            villur.append('fingrafar eða efnisútgáfa uppskriftar')
        bf = B / (slug + '.html')
        if not bf.exists():
            ut['listar'][slug] = {'linur': len(linur), 'villur': ['blað vantar: ' + bf.name]}
            continue
        b = lesa_blad(bf)
        if b.rod != [r['id'] for r in linur]:
            villur.append('röð auðkenna')
        if utg not in b.efni and ('Efnisútgáfa ' + utg) not in jafna(' '.join(b.allt)):
            villur.append('efnisútgáfa')
        if b.skript or re.search(r'(?:src|href)\s*=\s*["\']?https?:', bf.read_text(encoding='utf-8')):
            villur.append('sækir af neti eða keyrir forrit')
        for r in linur:
            texti = jafna(' '.join(b.lina.get(r['id'], []) + b.fyrirv.get(r['id'], [])))
            krafa = [r['texti']] + list(r.get('fyrirvarar') or [])
            if r.get('skilyrdi'):
                krafa.append(r['skilyrdi'])
            if r.get('leidretting'):
                krafa.append(r['leidretting']['texti'])
            for s in krafa:
                if jafna(s) not in texti:
                    villur.append(r['id'] + ' · ' + s)
        ut['listar'][slug] = {'linur': len(linur), 'a_bladi': len(b.rod), 'sha256_blads': hashlib.sha256(bf.read_bytes()).hexdigest(), 'villur': villur}
    ut['pass'] = all(not x['villur'] for x in ut['listar'].values())
    return ut


run = bera_saman

if __name__ == '__main__':
    if len(sys.argv) < 3:
        print(__doc__); sys.exit(2)
    nid = bera_saman(sys.argv[1], sys.argv[2])
    if len(sys.argv) > 3:
        Path(sys.argv[3]).write_text(json.dumps(nid, ensure_ascii=False, indent=2) + '\n', encoding='utf-8')
    print({s: (x['linur'], len(x['villur'])) for s, x in nid['listar'].items()}, 'samþykkt' if nid['pass'] else 'stenst ekki')
    sys.exit(0 if nid['pass'] else 1)
