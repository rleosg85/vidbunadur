  function buildBook(only) {
    return bookParts(only).then(function (b) {
      return '<!DOCTYPE html>\n<html lang="is">\n<head>\n<meta charset="utf-8">\n<meta name="viewport" content="width=device-width, initial-scale=1">\n<title>' + esc(b.title) + ', ' + stamp() + '</title>\n<style>' + b.font + b.css +
        '</style>\n</head>\n<body>\n' + visual.sprite + '\n<div class="bar"><button type="button" onclick="window.print()">Prenta</button><span>' + esc(b.title) + '. Prentað úr Viðbúnaðarkerfinu ' + esc(fmtDate(b.date)) + '. Veldu A4 í prentglugganum.</span></div>\n' + b.body + '\n</body>\n</html>\n';
    });
  }

  /* ---------- Bókin á skjánum: sömu blöð og í skránni, sýnd í skuggatré svo stílar bókarinnar og kerfisins rekist ekki á.
     Fyrir þá sem geta ekki sótt skrár, til dæmis gesti á deilitengli, og til að skoða áður en prentað er. ---------- */
  var NO_DL = 'Niðurhal er ekki í boði í þessari heimsókn, svo þetta er sýnt hér á skjánum.';
  var BOOK_PAGE_PX = 794;                                   /* A4 á breidd, 210 mm á 96 dílum á tommu */
  var BOOK_SCREEN_CSS = ':host{display:block}.bkroot{width:210mm;margin:0;color:#111;text-align:left;font:11pt/1.4 "Atkinson Hyperlegible Next",Arial,Helvetica,sans-serif;font-variant-numeric:tabular-nums}' +
    '.bkroot .pg{width:210mm;max-width:none;min-height:297mm;margin:0 0 6mm;padding:14mm;background:#fff;box-shadow:0 1px 6px rgba(0,0,0,.25)}.bkroot .pg:last-of-type{margin-bottom:0}.bkroot .cover{min-height:297mm}';
  function noDownload(code) { return code === 'unavailable' || code === 'not_granted' || code === 'capability_disabled' || code === 'capability_removed' || code === 'host_unavailable'; }
  function showBook(only, note) {
    var from = document.activeElement;
    return bookParts(only).then(function (b) {
      closeBook();
      var ov = document.createElement('div');
      ov.id = 'bookview'; ov.setAttribute('role', 'dialog'); ov.setAttribute('aria-modal', 'true'); ov.setAttribute('aria-label', b.title + ', á skjánum');
      ov.innerHTML = '<div class="bv-bar"><strong class="bv-t"></strong><span class="bv-n"></span><button type="button" class="btn s" data-act="bookzoom" aria-pressed="false" hidden>Stærra</button>' +
        '<button type="button" class="btn p" data-act="bookclose">Loka</button></div><div class="bv-scroll" tabindex="0" aria-label="Blöð bókarinnar"><div class="bv-host"></div></div>';
      ov.querySelector('.bv-t').textContent = b.title;
      ov.querySelector('.bv-n').textContent = note || (S.dl === false ? 'Svona prentast þetta á A4. Niðurhal er ekki í boði í þessari heimsókn.' : 'Svona prentast þetta á A4. Til að prenta er skráin sótt.');
      document.body.appendChild(ov);
      var host = ov.querySelector('.bv-host'), root = host.attachShadow ? host.attachShadow({ mode: 'open' }) : host;
      root.innerHTML = '<style>' + b.css + BOOK_SCREEN_CSS + '</style><div class="bkroot">' + visual.sprite + b.body + '</div>';
      S.ui.bvFocus = from; S.ui.bvZoom = false;
      document.documentElement.classList.add('bv-open');
      fitBook();
      ov.querySelector('[data-act="bookclose"]').focus();
    });
  }
  /* Blaðið er fellt að breidd skjásins. Á mjóum skjá má stækka í fulla stærð og skruna til hliðar. */
  function fitBook() {
    var ov = byId('bookview'); if (!ov) return;
    var host = ov.querySelector('.bv-host'), sc = ov.querySelector('.bv-scroll'), el = (host.shadowRoot || host).querySelector('.bkroot'), zb = ov.querySelector('[data-act="bookzoom"]');
    var fit = Math.min(1, (sc.clientWidth - 16) / BOOK_PAGE_PX), z = S.ui.bvZoom ? 1 : fit;
    zb.hidden = fit > 0.92;
    if (zb.hidden) z = fit;
    el.style.zoom = z;
    host.style.width = Math.ceil(BOOK_PAGE_PX * z) + 'px';
  }
  function closeBook() {
    var ov = byId('bookview'); if (!ov) return;
    ov.remove(); document.documentElement.classList.remove('bv-open');
    var f = S.ui.bvFocus; S.ui.bvFocus = null;
    if (f && f.focus && document.contains(f)) f.focus();
  }
  /* Lyklaborð í bókinni: Esc lokar, og Tab fer ekki út fyrir hana á meðan hún er opin. */
  function bookKeys(e) {
    var ov = byId('bookview'); if (!ov) return;
    if (e.key === 'Escape') { e.preventDefault(); closeBook(); return; }
    if (e.key !== 'Tab') return;
    var f = [].filter.call(ov.querySelectorAll('button, [tabindex="0"]'), function (x) { return !x.hidden; }), i = f.indexOf(document.activeElement);
    if (e.shiftKey && i <= 0) { e.preventDefault(); f[f.length - 1].focus(); }
    else if (!e.shiftKey && (i < 0 || i === f.length - 1)) { e.preventDefault(); f[0].focus(); }
  }
