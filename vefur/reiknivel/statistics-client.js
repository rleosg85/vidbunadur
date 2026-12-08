(() => {
  'use strict';
  document.currentScript?.remove();
  if (location.protocol !== 'https:' || location.hostname !== 'xn--vibnaur-xzad1h.is') return;
  const path = location.pathname.replace(/\/$/, '') || '/';
  const preference = 'vid-statistics-disabled';
  function disabled() {
    if (navigator.doNotTrack === '1' || navigator.globalPrivacyControl === true) return true;
    try { return localStorage.getItem(preference) === '1'; } catch { return true; }
  }
  if (path === '/maelingar') {
    const button = document.getElementById('vid-pref');
    const status = document.getElementById('vid-pref-status');
    const update = () => {
      const off = disabled();
      status.textContent = off ? 'Slökkt er á mælingum í þessum vafra.' : 'Mælingar eru virkar í þessum vafra.';
      button.textContent = off ? 'Kveikja á mælingum' : 'Slökkva á mælingum';
      button.disabled = navigator.doNotTrack === '1' || navigator.globalPrivacyControl === true;
    };
    button.hidden = false;
    button.onclick = () => {
      try { if (disabled()) localStorage.removeItem(preference); else localStorage.setItem(preference, '1'); }
      catch { status.textContent = 'Vafrinn leyfir ekki að vista valið. Mælingar eru óvirkar.'; return; }
      update();
    };
    update();
    return;
  }
  const pages = {
    '/':'w_home', '/forsida':'w_home', '/vidbunadaraaetlun':'w_home', '/reiknivel':'w_calc',
    '/almannavarnir':'w_official', '/gatlistar':'w_lists', '/gatlistar/3-dagar':'w_3days',
    '/gatlistar/taskan':'w_bag', '/gatlistar/billinn':'w_car', '/gatlistar/yfirferd':'w_review',
    '/kerfi/aaetlanir':'s_guide', '/kerfi/heimili':'s_home'
  };
  const page = pages[path];
  if (!page || disabled()) return;
  const sent = new Set();
  function count(key) {
    if (!key || sent.has(key) || document.visibilityState !== 'visible' || !navigator.onLine || disabled()) return;
    sent.add(key);
    fetch('/maelingar/telja', {method:'POST', credentials:'omit', referrerPolicy:'no-referrer',
      cache:'no-store', keepalive:true, headers:{'Content-Type':'application/json'},
      body:JSON.stringify({event:key})}).catch(() => {});
  }
  const view = () => count(page);
  view();
  document.addEventListener('visibilitychange', view);
  const calc = {choosePack:'w_pack', csv:'w_export', packCsv:'w_export', foodCSV:'w_export',
    print:'w_print', foodPrint:'w_print', offline:'w_offline', goFood:'w_food'};
  const app = {sustart:'s_setup_start', sudone:'s_setup_finish', golist:'s_list', offline:'s_offline',
    print:'s_print', bookview:'s_book', book:'s_book', shopcsv:'s_export', listcsv:'s_export', invcsv:'s_export'};
  document.addEventListener('click', e => {
    if (!e.isTrusted) return;
    const el = e.target.closest?.('button,a');
    if (!el || el.disabled) return;
    const own = (obj, key) => Object.hasOwn(obj, key) ? obj[key] : undefined;
    if (page === 's_home') { count(own(app, el.getAttribute('data-act'))); return; }
    if (page === 'w_calc') { count(own(calc, el.id)); return; }
    const prefix = page === 's_guide' ? 's_' : 'w_';
    if (['print','print2'].includes(el.id)) count(prefix + 'print');
    if (el.id === 'download') count(prefix + 'offline');
    if (el.tagName !== 'A') return;
    const link = new URL(el.href, location.origin);
    if (link.origin === location.origin && ['w_home','s_guide'].includes(page)) {
      const topics = {'#hitaaaetlun':'heat','#vatnsgaedi':'water','#loftgaedi':'air','#ahaettur':'hazards','#vetrarrof':'winter','#orka':'energy'};
      const section = own(topics, link.hash);
      if (section && ['/', '/forsida', '/vidbunadaraaetlun', '/kerfi/aaetlanir'].includes(link.pathname)) count(prefix + section);
      if (page === 'w_home' && ['/kerfi','/kerfi/heimili','/kerfi/aaetlanir'].includes(link.pathname)) count('w_open_system');
    }
    if (link.hostname === 'verumvidbuin.is') {
      count(prefix + (/\.pdf$/i.test(link.pathname) ? 'pdf' : 'source'));
    } else if (link.hostname === 'player.vimeo.com' && el.closest('#almannavarnir, .vv')) {
      count(prefix + 'video');
    }
  }, true);
})();
