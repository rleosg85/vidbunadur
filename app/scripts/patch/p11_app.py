#!/usr/bin/env python3
"""Útgáfa 0.11: kerfið gert klárt til deilingar. Gestir sem fá aðeins að skoða skrifa ekki í einkasvæði: þá er ekkert reynt og
gögnin eru á tækinu. Bókin fæst á skjánum, líka þar sem niðurhal er ekki í boði. Fyrsta heimsókn fær eina setningu um hvað þetta er.
Keyrt á frumskrá 0.10 (src/app.js). Hvert par verður að finnast nákvæmlega einu sinni, annars er ekkert skrifað."""
import io, pathlib, sys
ROOT = pathlib.Path(__file__).resolve().parents[2]
p = ROOT / 'src/app.js'
s = io.open(p, encoding='utf-8').read()
book = io.open(ROOT / 'scripts/patch/p11_book.js', encoding='utf-8').read()

# 1. Bókin: smíðin skilar hlutunum, og skráin og skjámyndin eru settar saman úr þeim.
a = s.index("  function buildBook(only) {")
assert s.count("  function buildBook(only) {") == 1
b = s.index("      return '<!DOCTYPE html>", a)
c = s.index("\n    });\n  }\n", b) + len("\n    });\n  }\n")
tail = s[b:c]
assert "picCss(Object.keys(used))" in tail and tail.count("\n") == 4, tail[:200]
s = s[:a] + "  function bookParts(only) {" + s[a + len("  function buildBook(only) {"):b] + \
    "      return { title: title, font: font, css: css + picCss(Object.keys(used)), body: body, date: td };\n    });\n  }\n" + book + s[c:]

PAIRS = [
 # 2. Tenging: sá sem má ekki skrifa er gestur, og þá er ekkert reynt
 ["  function connect() {\n    if (!inClaude) { setSync('local'); return; }",
  "  /* Má þessi heimsókn skrifa? true, false, eða null þegar ekkert er sagt um það. Svarið hafnar aldrei. */\n"
  "  function canWrite(user) {\n"
  "    if (!user || typeof user.can !== 'function') return Promise.resolve(null);\n"
  "    return Promise.resolve().then(function () { return user.can('data.write'); }).then(function (v) { return v === true || v === false ? v : null; }, function () { return null; });\n"
  "  }\n"
  "  /* Gestur: engin skrif í einkasvæði í þessari heimsókn. Það sem er skráð er vistað á tækinu og engin villa er sýnd. */\n"
  "  function asGuest() {\n"
  "    S.guest = true; R.col = null; R.pending = {};\n"
  "    setSync('local');\n"
  "    if (S.view === 'meira') softRender();\n"
  "  }\n"
  "  function connect() {\n    if (!inClaude) { setSync('local'); return; }"],
 ["      return user.id().then(function (id) {\n        if (!id) { setSync('local'); return; }\n        R.col = db.collection('data/users/' + id);",
  "      /* Sá sem fær aðeins að skoða (Viewer eða Commenter) má ekki skrifa í einkasvæðið, ekki heldur í sitt eigið.\n"
  "         null merkir að ekkert sé sagt um það: þá ræður fyrsta skrifið (sjá flush). */\n"
  "      return canWrite(user).then(function (ok) { R.may = ok; if (ok === false) { asGuest(); return null; } return user.id(); }).then(function (id) {\n"
  "        if (S.guest) return;\n"
  "        if (!id) { setSync('local'); return; }\n        R.col = db.collection('data/users/' + id);"],
 ["      if (code === 'invalid_argument' && R.exists[id]) { R.exists[id] = false; flush(id, attempt); return; }",
  "      if (code === 'invalid_argument' && R.exists[id]) { R.exists[id] = false; flush(id, attempt); return; }\n"
  "      /* Skrifi í eigið svæði er hafnað og ekkert segir að þessi heimsókn megi skrifa: gestur. Hætt er að reyna. */\n"
  "      if (code === 'invalid_argument' && R.may !== true) { asGuest(); return; }"],
 # 3. Meira: hvar gögnin eru, í orðum sem eiga við gesti
 ["      ? (inClaude ? 'Einkasvæðið svaraði ekki í þessari heimsókn. Gögnin eru vistuð á þessu tæki og fara ekki á önnur tæki fyrr en það næst.' : 'Gögnin eru aðeins vistuð á þessu tæki, í þessum vafra. Sæktu afrit reglulega.')",
  "      ? (inClaude ? (S.guest ? 'Þú skoðar kerfið sem gestur og hefur ekki einkasvæði við þessa síðu. Það sem þú skráir er vistað á þessu tæki, í þessum vafra. Aðrir sem opna síðuna sjá það ekki.'\n"
  "          : 'Þessi heimsókn hefur ekki einkasvæði. Það á við um þá sem opna síðuna af deilitengli, og getur líka gerst ef svæðið svarar ekki. Það sem þú skráir er vistað á þessu tæki, í þessum vafra. Aðrir sem opna síðuna sjá það ekki.')\n"
  "        : 'Gögnin eru aðeins vistuð á þessu tæki, í þessum vafra. Sæktu afrit reglulega.')"],
 # 4. Ræsing: hvort niðurhal er í boði, og lyklaborð og stærð bókarinnar á skjánum
 ["    route();\n    connect();\n\n  }\n  boot();",
  "    route();\n    connect();\n"
  "    /* Getur þessi heimsókn sótt skrár? Gestir á deilitengli geta það ekki alltaf, og þá er bókin sýnd á skjánum. */\n"
  "    if (inClaude) Promise.resolve().then(function () { return window.claude.use('downloads'); }).then(function (dl) { S.dl = !!dl; }, function () { S.dl = false; })\n"
  "      .then(function () { if (S.dl === false && (S.view === 'bok' || S.view === 'gat')) softRender(); });\n"
  "    document.addEventListener('keydown', bookKeys);\n"
  "    window.addEventListener('resize', fitBook);\n"
  "  }\n  boot();"],
 # 5. Aðgerðir: sækja bókina, eða sýna hana á skjánum þar sem niðurhal er ekki í boði
 ["      buildBook(only).then(function (html) { return saveFile(name, html); })\n"
  "        .then(function (ok) { toast(ok ? (only ? 'Listinn er sóttur. Opnaðu skrána og prentaðu.' : 'Bókin er sótt. Opnaðu skrána og prentaðu.') : 'Niðurhal er ekki í boði hér.'); })\n"
  "        .catch(saveFailed);\n    },",
  "      function onScreen() { S.dl = false; showBook(only, NO_DL).catch(function () { toast('Bókin opnaðist ekki. Reyndu aftur.'); }); if (S.view === 'bok' || S.view === 'gat') softRender(); }\n"
  "      if (S.dl === false) { onScreen(); return; }\n"
  "      buildBook(only).then(function (html) { return saveFile(name, html); })\n"
  "        .then(function (ok) { if (ok) toast(only ? 'Listinn er sóttur. Opnaðu skrána og prentaðu.' : 'Bókin er sótt. Opnaðu skrána og prentaðu.'); else onScreen(); })\n"
  "        .catch(function (e) { if (noDownload(e && e.code)) onScreen(); else saveFailed(e); });\n    },\n"
  "    bookview: function (el) { showBook(el.dataset.v || '').catch(function () { toast('Bókin opnaðist ekki. Reyndu aftur.'); }); },\n"
  "    bookclose: function () { closeBook(); },\n"
  "    bookzoom: function (el) { S.ui.bvZoom = !S.ui.bvZoom; el.setAttribute('aria-pressed', String(S.ui.bvZoom)); el.textContent = S.ui.bvZoom ? 'Fella að skjá' : 'Stærra'; fitBook(); },"],
 # 6. Bókin: skoða á skjánum við hliðina á niðurhali, eða í stað þess
 ["    var o = bookOpt(), us = groupUnits(), hh = household(), h = '';\n"
  "    h += '<section class=\"lead\"><h1>Bókin</h1><p>Gátlistarnir og það helsta sem þarf að kunna, til prentunar á A4. Bókin er sótt sem ein skrá: opnaðu hana og prentaðu, eða vistaðu hana sem PDF úr prentglugganum.</p></section>';",
  "    var o = bookOpt(), us = groupUnits(), hh = household(), h = '', dl = S.dl !== false;\n"
  "    h += '<section class=\"lead\"><h1>Bókin</h1><p>Gátlistarnir og það helsta sem þarf að kunna, sett upp til prentunar á A4.' +\n"
  "      (dl ? ' Bókin er sótt sem ein skrá: opnaðu hana og prentaðu, eða vistaðu hana sem PDF úr prentglugganum.' : '') + '</p></section>';"],
 ["    h += '<section class=\"stack\" aria-labelledby=\"h-bs\"><div class=\"sec-h\" style=\"margin:0\"><h2 id=\"h-bs\">Sækja</h2></div>' +\n"
  "      '<div class=\"row\"><button type=\"button\" class=\"btn p\" data-act=\"book\" data-v=\"\">' + icon('obj-book-open') + 'Sækja bókina alla</button></div>' +",
  "    h += '<section class=\"stack\" aria-labelledby=\"h-bs\"><div class=\"sec-h\" style=\"margin:0\"><h2 id=\"h-bs\">' + (dl ? 'Sækja eða skoða' : 'Skoða') + '</h2></div>' +\n"
  "      '<div class=\"row\">' + (dl ? '<button type=\"button\" class=\"btn p\" data-act=\"book\" data-v=\"\">' + icon('obj-book-open') + 'Sækja bókina alla</button><button type=\"button\" class=\"btn\" data-act=\"bookview\" data-v=\"\">Skoða á skjánum</button>'\n"
  "        : '<button type=\"button\" class=\"btn p\" data-act=\"bookview\" data-v=\"\">' + icon('obj-book-open') + 'Skoða bókina á skjánum</button>') + '</div>' +\n"
  "      (dl ? '' : '<p class=\"note\" id=\"bk-nodl\">Niðurhal er ekki í boði í þessari heimsókn, til dæmis hjá gestum sem opna síðuna af deilitengli. Bókin opnast því á skjánum. Sá sem á síðuna getur sótt hana sem skrá og prentað.</p>') +"],
 ["BOOK_PARTS.map(function (x) { return '<button type=\"button\" class=\"btn s\" data-act=\"book\" data-v=\"' + x[0] + '\">' + esc(x[1]) + '</button>'; }).join('') + '</div></section>';",
  "BOOK_PARTS.map(function (x) { return '<button type=\"button\" class=\"btn s\" data-act=\"' + (dl ? 'book' : 'bookview') + '\" data-v=\"' + x[0] + '\">' + esc(x[1]) + '</button>'; }).join('') + '</div></section>';"],
 # 7. Gátlistar: ein setning um hvað þetta er í fyrstu heimsókn, og listinn á skjánum þar sem niðurhal er ekki í boði
 ["    h += '<section class=\"lead q-lead\"><h1>Stutta leiðin</h1><p>Hakaðu við það sem er komið. Ekkert að telja og ekkert að skrifa.' +",
  "    h += '<section class=\"lead q-lead\"><h1>Stutta leiðin</h1><p>' + (p ? '' : 'Gátlistar heimilisins fyrir rof á rafmagni, vatni og aðföngum, frá þremur dögum til heils árs. ') + 'Hakaðu við það sem er komið. Ekkert að telja og ekkert að skrifa.' +"],
 ["<strong>Hve mörg eruð þið?</strong> Magnið á listunum reiknast af því.</p>", "<strong>Hve mörg eruð þið?</strong> Magnið á listunum reiknast af því. Það sem þú skráir er vistað hjá þér, og aðrir sem opna síðuna sjá það ekki.</p>"],
 ["<button type=\"button\" class=\"btn p\" data-act=\"book\" data-v=\"' + (kind === 'threp' ? 't' + hz : kind) + '\">' + icon('action-print') + 'Sækja þennan lista til prentunar</button>'",
  "<button type=\"button\" class=\"btn p\" data-act=\"' + (S.dl === false ? 'bookview' : 'book') + '\" data-v=\"' + (kind === 'threp' ? 't' + hz : kind) + '\">' + icon('action-print') + (S.dl === false ? 'Skoða þennan lista á skjánum' : 'Sækja þennan lista til prentunar') + '</button>'"],
]
for old, new in PAIRS:
    n = s.count(old)
    if n != 1:
        sys.exit('p11_app: par fannst %d sinnum: %s' % (n, old[:110].replace('\n', ' ')))
    s = s.replace(old, new)
io.open(p, 'w', encoding='utf-8').write(s)
print('p11_app: %d pör, app.js %d bæti' % (len(PAIRS) + 1, len(s.encode('utf-8'))))
