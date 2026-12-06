"""Efnisútgáfa 2026-12-06.1: vatnssetningarnar tvær leiðréttar við uppruna.

Opni vefurinn hafði tvær setningar 0.12 sem tímabundnar undantekningar í samanburði, því þær sögðu meira
en heimildin. Hér eru þær leiðréttar í grunnlistanum sjálfum svo sami samanburður standist orðrétt:

  X01-1-01  „Slíkar síur taka ekki veirur.“ stóð ein og vísaði í ekkert. Sumar síur taka veirur (öfug osmósa),
            og flestar ferðasíur taka heldur ekki allar bakteríur.
  X01-1-03  „Klórdíoxíðtöflur drepa Cryptosporidium ef rétt er notað“ var oftúlkun: töflurnar vinna aðeins að hluta
            á því sníkjudýri. Sama atriði vantaði ofnæmi fyrir joði og ráðið um að sía fyrst.

Heimild: CDC, Water Treatment Options When Hiking, Camping or Traveling (kóði HFERD). Eintak síðunnar frá
5. desember 2026 lesið 6. desember 2026. Sama heimild og 0.12 vísaði í; töflu kerfisins um vatn (ref 1) var
þegar rétt og er óbreytt.

Ekkert nýtt atriði og ekkert auðkenni breytist: hlutur og merking haldast, svo eldri hök og athugasemdir fylgja.

Keyrt beint:  python3 -I scripts/edits_v13.py   (lagar src/seed.js á staðnum og prófar að ekkert annað breytist)
Í smíð grunnlistans: build_seed.py kallar á apply() á eftir edits_v12.
"""
import json, sys, os

EFNI = {"v": "2026-12-06.1", "d": "2026-12-06", "grunnur": "v4+775", "fyrri": "2026-12-05.1"}

# (auðkenni, reitur, eldri texti, nýr texti). Eldri textinn verður að standa orðrétt, annars stöðvast keyrslan.
FV_OLD = {
    "X01-1-01": ["Slíkar síur taka ekki veirur.", "Blaut sía sem frýs getur skemmst án þess að það sjáist.", "Prófa heima og sótthreinsa vatnið eftir síun."],
    "X01-1-03": ["Fylgja merkingu um skammt og biðtíma.", "Klórdíoxíðtöflur drepa Cryptosporidium ef rétt er notað, klór- og joðtöflur ekki.",
                 "Joð hentar hvorki þunguðum konum né fólki með skjaldkirtilssjúkdóma og ekki lengur en nokkrar vikur."],
}
FV_NEW = {
    "X01-1-01": ["Flestar ferðasíur taka hvorki veirur né allar bakteríur.", "Blaut sía sem frýs getur skemmst án þess að það sjáist.",
                 "Prófa heima og sótthreinsa vatnið eftir síun."],
    "X01-1-03": ["Fylgja merkingu um skammt og biðtíma.",
                 "Klórdíoxíðtöflur vinna aðeins að hluta á Cryptosporidium og klór- og joðtöflur vinna illa á sníkjudýrum.",
                 "Sía vatnið fyrst ef hægt er.",
                 "Joð hentar hvorki þunguðum konum, fólki með skjaldkirtilssjúkdóma né fólki með ofnæmi fyrir joði, og enginn ætti að nota það lengur en nokkrar vikur í senn."],
}
V_OLD = {
    "X01-1-01": "Sía með algilda holustærð 1 míkron eða fínni tekur Giardia og Cryptosporidium, og 0,3 míkron eða fínni tekur líka bakteríur. " + " ".join(FV_OLD["X01-1-01"]),
    "X01-1-03": " ".join(FV_OLD["X01-1-03"]),
}
V_NEW = {
    "X01-1-01": "Sía með algilda holustærð 1 míkron eða fínni tekur Giardia og Cryptosporidium, og 0,3 míkron eða fínni tekur líka bakteríur. " + " ".join(FV_NEW["X01-1-01"]),
    "X01-1-03": " ".join(FV_NEW["X01-1-03"]),
}
# Leiðrétting á öryggistexta fær sýnilega tilkynningu á atriðinu: í appinu, á opnu blöðunum, í bókinni og í uppskriftinni.
LR = {
    "X01-1-03": {"v": EFNI["v"], "d": EFNI["d"],
                 "t": "Leiðrétt 6. desember 2026. Eldri texti sagði að klórdíoxíðtöflur dræpu Cryptosporidium ef rétt væri notað. "
                      "Þær vinna aðeins að hluta á því sníkjudýri, svo sía þarf vatnið fyrst ef hægt er."},
}
# Breytingaskrá útgáfunnar. ast merkir að breytingin varðar öryggi.
BREYTT = [
    {"id": "X01-1-01", "reitir": ["fv", "v"], "ast": 0,
     "skyring": "Fyrirvarinn „Slíkar síur taka ekki veirur.“ vísaði í ekkert þegar hann stóð einn. Nú: flestar ferðasíur taka hvorki veirur né allar bakteríur."},
    {"id": "X01-1-03", "reitir": ["fv", "v", "lr"], "ast": 1,
     "skyring": "Klórdíoxíð vinnur aðeins að hluta á Cryptosporidium, ekki að fullu. Bætt við: sía fyrst, og ofnæmi fyrir joði."},
]
SRC_OLD = ("Bandaríska sóttvarnastofnunin CDC um vatnshreinsun á ferðalögum: algild holustærð síu ræður því hvað hún tekur, síur taka ekki veirur, "
           "fyrst er síað og svo sótthreinsað, og klórdíoxíð virkar aðeins að hluta á Cryptosporidium. Lesið 4. desember 2026.")
SRC_NEW = ("Bandaríska sóttvarnastofnunin CDC um vatnshreinsun á ferðalögum: algild holustærð síu ræður því hvað hún tekur, flestar ferðasíur taka hvorki "
           "veirur né allar bakteríur en öfug osmósa tekur veirur, fyrst er síað og svo sótthreinsað, klórdíoxíð virkar aðeins að hluta á Cryptosporidium "
           "og klór og joð illa á sníkjudýrum. Lesið 6. desember 2026.")


def apply(items, ref, sources, extra):
    by = {it["id"]: it for it in items}
    for iid in FV_NEW:
        it = by[iid]
        assert it.get("fv") == FV_OLD[iid], (iid, it.get("fv"))
        assert it.get("v") == V_OLD[iid], (iid, it.get("v"))
        it["fv"] = list(FV_NEW[iid])
        it["v"] = V_NEW[iid]
        for s in it["fv"]:
            assert s in it["v"], (iid, s)          # fyrirvari stendur orðrétt í texta atriðisins
    for iid, lr in LR.items():
        assert "lr" not in by[iid]
        by[iid]["lr"] = dict(lr)
    hits = [s for s in sources if s.get("codes") == ["HFERD"]]
    assert len(hits) == 1 and hits[0]["t"] == SRC_OLD, "heimildartexti HFERD hefur breyst"
    hits[0]["t"] = SRC_NEW
    old = extra.get("efni") or {}
    assert old.get("v") == EFNI["fyrri"], old
    extra["efni"] = dict(EFNI, breytt=[dict(b) for b in BREYTT])
    return 0


# ---------- Bein keyrsla: lagar src/seed.js á sama formi og build_seed.py skrifar ----------
KEYS_RECORDS = ("cats", "items", "scen", "sources")
KEYS_TAIL = (("groups", 0), ("ref", 0), ("alias", 0), ("needs", 1), ("quick", 0), ("efni", 0))
HEAD = "/* Viðbúnaðarkerfið – viðmiðunargögn. Viðmiðunarlisti v2 frá ChatGPT (135 atriði, V-auðkenni) og viðbætur með X-auðkenni. Engin persónugögn. */"


def dump(seed):
    def records(arr):
        return "[\n" + ",\n".join(json.dumps(x, ensure_ascii=False, separators=(",", ":")) for x in arr) + "\n]"
    out = [HEAD, "window.VB_SEED = {", '"version": %s,' % json.dumps(seed["version"]), '"date": %s,' % json.dumps(seed["date"])]
    for k in KEYS_RECORDS:
        out.append('"%s": ' % k + records(seed[k]) + ",")
    for i, (k, rec) in enumerate(KEYS_TAIL):
        val = records(seed[k]) if rec else json.dumps(seed[k], ensure_ascii=False, separators=(",", ":"))
        out.append('"%s": ' % k + val + ("," if i < len(KEYS_TAIL) - 1 else ""))
    out.append("};")
    return "\n".join(out) + "\n"


def load(text):
    return json.JSONDecoder().raw_decode(text[text.index("{", text.index("window.VB_SEED")):])[0]


if __name__ == "__main__":
    path = os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", "src", "seed.js")
    text = open(path, encoding="utf-8").read()
    seed = load(text)
    assert dump(seed) == text, "src/seed.js er ekki á sama formi og build_seed.py skrifar: hætt án breytinga"
    if (seed.get("efni") or {}).get("v") == EFNI["v"]:
        print("efnisútgáfa %s er þegar komin: engu breytt" % EFNI["v"]); sys.exit(0)
    before = json.loads(json.dumps(seed))
    extra = {k: seed[k] for k in ("alias", "needs", "quick", "efni")}
    apply(seed["items"], seed["ref"], seed["sources"], extra)
    seed["efni"] = extra["efni"]
    new = dump(seed)
    # Ekkert annað en það sem er talið upp hér að ofan má breytast
    after = load(new)
    changed_items = [a["id"] for a, b in zip(after["items"], before["items"]) if a != b]
    assert changed_items == ["X01-1-01", "X01-1-03"], changed_items
    for k in ("version", "date", "cats", "scen", "groups", "ref", "alias", "needs", "quick"):
        assert after[k] == before[k], k
    src_diff = [a for a, b in zip(after["sources"], before["sources"]) if a != b]
    assert len(after["sources"]) == len(before["sources"]) and [s["codes"] for s in src_diff] == [["HFERD"]], src_diff
    open(path, "w", encoding="utf-8").write(new)
    print("src/seed.js: efnisútgáfa %s, breytt atriði %s, heimild HFERD uppfærð" % (EFNI["v"], ", ".join(changed_items)))
