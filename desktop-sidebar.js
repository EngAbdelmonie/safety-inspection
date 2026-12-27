/* HSEye desktop sidebar — owner order 2026-12-27.
   Desktop >=1024px: always-visible side menu with every section and
   service/tool/document tile harvested live from the modules home.
   Below 1024px nothing changes: the sidebar is display:none and the
   existing phone/tablet layout is untouched. Zero deletion. */
(function () {
  'use strict';
  var L = {
    ar: { brand: 'عين السلامة', menu: 'القائمة', back: 'رجوع', fwd: 'تقدم', home: 'الرئيسية',
      main: 'الأقسام الرئيسية', services: 'الخدمات والأدوات', fields: 'فحص لكل مجال', docs: 'مكتبة المستندات', settings: 'الإعدادات',
      overview: 'الرئيسية', inspect: 'الفحص', camera: 'الكاميرا', actions: 'الإجراءات', modules: 'الأدوات والوحدات', report: 'التقرير',
      aisettings: 'إعدادات الذكاء الاصطناعي', licence: 'الترخيص والتفعيل', pinsettings: 'قفل PIN', search: 'ابحث في القائمة' },
    en: { brand: 'HSEye', menu: 'Menu', back: 'Back', fwd: 'Forward', home: 'Home',
      main: 'Main sections', services: 'Services and tools', fields: 'Inspection per field', docs: 'Documents library', settings: 'Settings',
      overview: 'Home', inspect: 'Inspection', camera: 'Camera', actions: 'Actions', modules: 'Tools and modules', report: 'Report',
      aisettings: 'AI settings', licence: 'Licence and activation', pinsettings: 'PIN lock', search: 'Search the menu' }
  };
  function lang() { return (document.documentElement.lang || 'ar').indexOf('en') === 0 ? 'en' : 'ar'; }
  function t(k) { return L[lang()][k] || k; }

  var style = document.createElement('style');
  style.textContent =
    '#deskSidebar{display:none}' +
    '@media(min-width:1024px){' +
    'body{padding-inline-start:284px}' +
    'nav.tabs{display:none!important}' +
    'main{padding-bottom:36px}' +
    '#deskSidebar{display:flex;flex-direction:column;position:fixed;top:0;bottom:0;inset-inline-start:0;width:284px;z-index:26;' +
    'background:linear-gradient(180deg,#071630,#0a1e42 55%,#0e6b52);color:#fff;box-shadow:0 0 24px rgba(7,22,48,.35)}' +
    '#deskSidebar .ds-brand{display:flex;align-items:center;gap:10px;padding:14px 16px 10px;border-bottom:1px solid rgba(255,255,255,.16)}' +
    '#deskSidebar .ds-brand img{height:40px;width:auto;background:#fff;border-radius:9px;padding:3px 7px}' +
    '#deskSidebar .ds-brand strong{font-size:18px;line-height:1.3}' +
    '#deskSidebar .ds-brand small{display:block;font-size:12.5px;color:#cdebe3;font-weight:700}' +
    '#deskSidebar .ds-navbtns{display:flex;gap:6px;padding:10px 12px 4px}' +
    '#deskSidebar .ds-navbtns button{flex:1;min-height:44px;border:1px solid rgba(255,255,255,.35);background:rgba(255,255,255,.10);color:#fff;' +
    'border-radius:9px;font:inherit;font-size:13.5px;font-weight:800;cursor:pointer}' +
    '#deskSidebar .ds-navbtns button:hover{background:rgba(255,255,255,.22)}' +
    '#deskSidebar .ds-search{margin:8px 12px 4px;width:calc(100% - 24px);min-height:44px;border-radius:9px;border:1px solid rgba(255,255,255,.35);' +
    'background:rgba(255,255,255,.12);color:#fff;padding:8px 12px;font:inherit;font-size:14.5px}' +
    '#deskSidebar .ds-search::placeholder{color:#cdebe3}' +
    '#deskSidebar .ds-scroll{overflow-y:auto;flex:1;padding:6px 10px 18px;scrollbar-width:thin}' +
    '#deskSidebar h3{margin:16px 6px 6px;font-size:13px;letter-spacing:.02em;color:#f6c453;text-transform:none}' +
    '#deskSidebar .ds-item{display:block;width:100%;text-align:start;background:transparent;border:0;border-inline-start:4px solid transparent;' +
    'color:#eef6f2;font:inherit;font-size:14.5px;font-weight:700;line-height:1.45;padding:9px 10px;min-height:44px;border-radius:8px;cursor:pointer}' +
    '#deskSidebar .ds-item:hover{background:rgba(255,255,255,.13)}' +
    '#deskSidebar .ds-item.on{background:#f69d12;color:#231600;border-inline-start-color:#fff}' +
    '#deskSidebar .ds-empty{color:#cdebe3;font-size:13.5px;padding:8px 10px}' +
    'body.pin-locked #deskSidebar{visibility:hidden}' +
    '}' +
    '@media print{#deskSidebar{display:none!important}body{padding-inline-start:0!important}}';
  document.head.appendChild(style);

  var aside = document.createElement('aside');
  aside.id = 'deskSidebar'; aside.className = 'no-print';
  document.body.insertBefore(aside, document.body.firstChild);

  var activeKey = '';
  var tileCache = { sig: '', items: [] };

  function tileKey(el) {
    if (el.dataset.mod) return 'mod:' + el.dataset.mod;
    if (el.dataset.doc) return 'doc:' + el.dataset.doc;
    if (el.dataset.insp) return 'insp:' + el.dataset.insp;
    if (el.dataset.x) return 'x:' + el.dataset.x;
    if (el.id) return 'id:' + el.id;
    return '';
  }
  function harvest() {
    var tiles = Array.prototype.slice.call(document.querySelectorAll('#modulesRoot .mod-tile'));
    var items = [];
    tiles.forEach(function (el) {
      var key = tileKey(el); if (!key) return;
      var strong = el.querySelector('strong');
      var label = (strong ? strong.textContent : el.textContent).trim().replace(/\s+/g, ' ').replace(/\s*★\s*$/, '');
      if (label) items.push({ key: key, label: label });
    });
    var sig = lang() + '|' + items.map(function (i) { return i.key + '=' + i.label; }).join('|');
    if (items.length > 10 && sig !== tileCache.sig) { tileCache = { sig: sig, items: items }; return true; }
    return false;
  }
  function findTile(key) {
    var kind = key.split(':')[0], val = key.slice(kind.length + 1);
    var sel = kind === 'id' ? '#' + val : '.mod-tile[data-' + kind + '="' + val + '"]';
    return document.querySelector('#modulesRoot ' + sel);
  }
  function go(section, page) {
    if (window.HSEyeShortPages) window.HSEyeShortPages.go(section, page || 0);
    else location.hash = '#/' + section + '/' + (page || 0);
  }
  function openSection(section) { activeKey = 'sec:' + section; go(section, 0); mark(); }
  function openTile(item) {
    activeKey = item.key; mark();
    if (item.key === 'insp:all') { go('inspect', 0); return; }
    go('modules', 0);
    setTimeout(function () {
      var tile = findTile(item.key);
      if (!tile && window.HSEyeModulesUI) { window.HSEyeModulesUI.renderHome(); tile = findTile(item.key); }
      if (tile) tile.click();
      mark();
    }, 90);
  }
  function mark() {
    var m = /^#\/([a-z]+)/.exec(location.hash || '');
    var section = m ? m[1] : 'overview';
    aside.querySelectorAll('.ds-item').forEach(function (b) {
      var k = b.getAttribute('data-key');
      var on = k === activeKey || (!activeKey && k === 'sec:' + section) ||
        (activeKey.indexOf('sec:') === 0 && k === 'sec:' + section);
      b.classList.toggle('on', !!on);
      if (on) b.setAttribute('aria-current', 'page'); else b.removeAttribute('aria-current');
    });
  }
  function group(title, items, onClick) {
    if (!items.length) return null;
    var wrap = document.createElement('div'); wrap.className = 'ds-group';
    var h = document.createElement('h3'); h.textContent = title; wrap.appendChild(h);
    items.forEach(function (it) {
      var b = document.createElement('button');
      b.type = 'button'; b.className = 'ds-item'; b.textContent = it.label;
      b.setAttribute('data-key', it.key);
      b.addEventListener('click', function () { onClick(it); });
      wrap.appendChild(b);
    });
    return wrap;
  }
  function build() {
    aside.setAttribute('aria-label', t('menu'));
    aside.innerHTML = '';
    var brand = document.createElement('div'); brand.className = 'ds-brand';
    var img = document.createElement('img'); img.src = 'logo-mark-source.png'; img.alt = '';
    var bt = document.createElement('div');
    var strong = document.createElement('strong'); strong.textContent = t('brand');
    var small = document.createElement('small'); small.textContent = lang() === 'ar' ? 'HSEye' : 'Safety inspection';
    bt.appendChild(strong); bt.appendChild(small);
    brand.appendChild(img); brand.appendChild(bt); aside.appendChild(brand);

    var navBtns = document.createElement('div'); navBtns.className = 'ds-navbtns';
    [['‹ ' + t('back'), function () { history.back(); }],
     [t('home'), function () { openSection('overview'); }],
     [t('fwd') + ' ›', function () { history.forward(); }]].forEach(function (x) {
      var b = document.createElement('button'); b.type = 'button'; b.textContent = x[0];
      b.addEventListener('click', x[1]); navBtns.appendChild(b);
    });
    aside.appendChild(navBtns);

    var search = document.createElement('input');
    search.className = 'ds-search'; search.type = 'search'; search.placeholder = t('search');
    search.setAttribute('aria-label', t('search'));
    aside.appendChild(search);

    var scroll = document.createElement('div'); scroll.className = 'ds-scroll'; aside.appendChild(scroll);
    var main = ['overview', 'inspect', 'camera', 'actions', 'modules', 'report'].map(function (s) {
      return { key: 'sec:' + s, label: t(s), section: s };
    });
    var g1 = group(t('main'), main, function (it) { openSection(it.section); });
    if (g1) scroll.appendChild(g1);

    var services = tileCache.items.filter(function (i) { return i.key.indexOf('doc:') !== 0 && i.key.indexOf('insp:') !== 0; });
    var fields = tileCache.items.filter(function (i) { return i.key.indexOf('insp:') === 0; });
    var docs = tileCache.items.filter(function (i) { return i.key.indexOf('doc:') === 0; });
    [group(t('services'), services, openTile),
     group(t('fields'), fields, openTile),
     group(t('docs'), docs, openTile)].forEach(function (g) { if (g) scroll.appendChild(g); });

    var settings = ['aisettings', 'licence', 'pinsettings'].map(function (s) {
      return { key: 'sec:' + s, label: t(s), section: s };
    });
    var g5 = group(t('settings'), settings, function (it) { openSection(it.section); });
    if (g5) scroll.appendChild(g5);

    search.addEventListener('input', function () {
      var q = search.value.trim().toLowerCase();
      scroll.querySelectorAll('.ds-group').forEach(function (g) {
        var any = false;
        g.querySelectorAll('.ds-item').forEach(function (b) {
          var show = !q || b.textContent.toLowerCase().indexOf(q) >= 0;
          b.style.display = show ? '' : 'none'; if (show) any = true;
        });
        g.style.display = any ? '' : 'none';
      });
    });
    mark();
  }
  function refresh() { if (harvest()) build(); else mark(); }

  build();
  [150, 700, 1600].forEach(function (ms) { setTimeout(refresh, ms); });
  window.addEventListener('hashchange', function () {
    var m = /^#\/([a-z]+)/.exec(location.hash || '');
    if (m && m[1] !== 'modules') activeKey = 'sec:' + m[1];
    mark();
  });
  new MutationObserver(function (muts) {
    for (var i = 0; i < muts.length; i++) {
      if (muts[i].attributeName === 'lang') {
        tileCache = { sig: '', items: tileCache.items };
        setTimeout(function () { harvest(); build(); }, 450);
        return;
      }
    }
  }).observe(document.documentElement, { attributes: true });
  var mr = document.getElementById('modulesRoot');
  if (mr) new MutationObserver(function () { setTimeout(refresh, 120); }).observe(mr, { childList: true, subtree: false });
  window.HSEyeDesktopSidebar = { build: build, refresh: refresh, items: function () { return tileCache.items.slice(); } };
})();
