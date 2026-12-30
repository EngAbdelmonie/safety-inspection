/* HSEye services menu — owner orders 2026-12-27 and 2026-12-28.
   Desktop >=1024px: fixed vertical side menu. Phone/tablet <1024px:
   one clear sticky Services button opens a full vertical dropdown with
   search and every section below each other; no horizontal scrolling.
   Zero deletion. */
(function () {
  'use strict';
  var L = {
    ar: { brand: 'عين السلامة', menu: 'القائمة', back: 'رجوع', fwd: 'تقدم', home: 'الرئيسية',
      main: 'الأقسام الرئيسية', services: 'الخدمات والأدوات', fields: 'فحص لكل مجال', docs: 'مكتبة المستندات', settings: 'الإعدادات',
      overview: 'الرئيسية', inspect: 'الفحص', camera: 'الكاميرا', actions: 'الإجراءات', modules: 'الأدوات والوحدات', lessons: 'دروس تفاعلية', report: 'التقرير',
      aisettings: 'إعدادات الذكاء الاصطناعي', licence: 'الترخيص والتفعيل', pinsettings: 'قفل PIN', search: 'ابحث في القائمة', all: 'الخدمات والأقسام', sales: 'اشتري — الأسعار', offers: 'صفحة البيع والعروض', wa: 'واتساب للشراء والمتابعة', hide: 'طي', show: 'إظهار' },
    en: { brand: 'HSEye', menu: 'Menu', back: 'Back', fwd: 'Forward', home: 'Home',
      main: 'Main sections', services: 'Services and tools', fields: 'Inspection per field', docs: 'Documents library', settings: 'Settings',
      overview: 'Home', inspect: 'Inspection', camera: 'Camera', actions: 'Actions', modules: 'Tools and modules', lessons: 'Interactive lessons', report: 'Report',
      aisettings: 'AI settings', licence: 'Licence and activation', pinsettings: 'PIN lock', search: 'Search the menu', all: 'Services and sections', sales: 'Buy — Pricing', offers: 'Sales page and offers', wa: 'WhatsApp to buy or follow up', hide: 'Collapse', show: 'Show' }
  };
  function lang() { return (document.documentElement.lang || 'ar').indexOf('en') === 0 ? 'en' : 'ar'; }
  function t(k) { return L[lang()][k] || k; }

  var style = document.createElement('style');
  style.textContent =
    '#deskSidebar{display:flex;flex-direction:column;position:relative;z-index:19;width:100%;' +
    'background:#fff;color:#0f2d5b;border-bottom:1px solid #dbe7df;box-shadow:none}' +
    '#deskSidebar .ds-brand,#deskSidebar .ds-navbtns{display:none}' +
    '#deskSidebar .ds-head{display:block;padding:6px 10px;background:#fff}' +
    '#deskSidebar .ds-head strong{display:none}' +
    '#deskSidebar .ds-toggle{order:-1;grid-column:1/-1;width:100%;min-height:44px;border:1.5px solid #15803d;background:#e8f7ee;color:#0f2d5b;border-radius:12px;' +
    'font:inherit;font-size:16px;font-weight:900;padding:8px 12px;cursor:pointer;text-align:center;box-shadow:none}' +
    '#deskSidebar .ds-actions{display:grid;gap:7px;margin:0 0 10px}' +
    '#deskSidebar .ds-offers,#deskSidebar .ds-wa,#deskSidebar .ds-sales{min-width:0;min-height:48px;display:flex;align-items:center;justify-content:center;text-align:center;' +
    'text-decoration:none;font-size:15px;font-weight:900;line-height:1.3;border-radius:10px;padding:7px 5px;white-space:normal;overflow-wrap:anywhere}' +
    '#deskSidebar .ds-offers,#deskSidebar .ds-wa{background:rgba(255,255,255,.14);color:#fff;border:1px solid rgba(255,255,255,.4)}' +
    '#deskSidebar .ds-sales{background:#fff;color:#15803d;border:1px solid #fff}' +
    '#deskSidebar:not(.collapsed){background:#0f2d5b;color:#fff}'+
    '#deskSidebar .ds-search{margin:0 10px 8px;width:calc(100% - 20px);min-height:48px;border-radius:10px;border:1px solid rgba(255,255,255,.35);' +
    'background:rgba(255,255,255,.13);color:#fff;padding:9px 12px;font:inherit;font-size:16px}' +
    '#deskSidebar .ds-search::placeholder{color:#dff5e6}' +
    '#deskSidebar .ds-scroll{display:block;overflow-x:hidden;overflow-y:auto;max-height:min(62dvh,560px);padding:2px 10px 16px;scrollbar-width:thin;-webkit-overflow-scrolling:touch}' +
    '#deskSidebar .ds-group{display:block;margin:0 0 8px}' +
    '#deskSidebar h3{display:block;margin:14px 4px 7px;font-size:14px;color:#fdba74;white-space:normal}' +
    '#deskSidebar .ds-item{display:block;width:100%;max-width:none;text-align:start;background:rgba(255,255,255,.10);border:1px solid rgba(255,255,255,.20);' +
    'color:#fff;font:inherit;font-size:16px;font-weight:800;line-height:1.4;padding:11px 13px;min-height:48px;margin:0 0 6px;border-radius:10px;cursor:pointer;white-space:normal;overflow:visible;text-overflow:clip;overflow-wrap:anywhere}' +
    '#deskSidebar .ds-item.on{background:#f97316;color:#231600;border-color:#fff}' +
    '#deskSidebar.collapsed .ds-search,#deskSidebar.collapsed .ds-scroll,#deskSidebar.collapsed .ds-navbtns{display:none!important}' +
    'body.pin-locked #deskSidebar{visibility:hidden}' +
    '@media(min-width:1024px){' +
    'body{padding-right:284px;padding-left:0}' +
    'nav.tabs{display:none!important}' +
    'main{padding-bottom:36px}' +
    '#deskSidebar{display:flex;flex-direction:column;position:fixed;top:0;bottom:0;right:0;left:auto;width:284px;z-index:26;direction:rtl;' +
    'background:linear-gradient(180deg,#0B2144,#0f2d5b);color:#fff;box-shadow:0 0 24px rgba(7,22,48,.35)}' +
    '#deskSidebar .ds-brand{display:flex;align-items:center;gap:10px;padding:14px 16px 10px;border-bottom:1px solid rgba(255,255,255,.16)}' +
    '#deskSidebar .ds-brand img{height:40px;width:auto;background:#fff;border-radius:9px;padding:3px 7px}' +
    '#deskSidebar .ds-brand strong{font-size:18px;line-height:1.3}' +
    '#deskSidebar .ds-brand small{display:block;font-size:12.5px;color:#dff5e6;font-weight:700}' +
    '#deskSidebar .ds-navbtns{display:flex;flex-direction:row;gap:6px;padding:10px 12px 4px}' +
    '#deskSidebar .ds-navbtns button{flex:1;min-height:44px;border:1px solid rgba(255,255,255,.35);background:rgba(255,255,255,.10);color:#fff;' +
    'border-radius:9px;font:inherit;font-size:13.5px;font-weight:800;cursor:pointer}' +
    '#deskSidebar .ds-navbtns button:hover{background:rgba(255,255,255,.22)}' +
    '#deskSidebar .ds-search{margin:8px 12px 4px;width:calc(100% - 24px);min-height:44px;border-radius:9px;border:1px solid rgba(255,255,255,.35);' +
    'background:rgba(255,255,255,.12);color:#fff;padding:8px 12px;font:inherit;font-size:14.5px}' +
    '#deskSidebar .ds-search::placeholder{color:#dff5e6}' +
    '#deskSidebar .ds-scroll{overflow-y:auto;flex:1;padding:6px 10px 18px;scrollbar-width:thin}' +
    '#deskSidebar h3{margin:16px 6px 6px;font-size:13px;letter-spacing:.02em;color:#fdba74;text-transform:none}' +
    '#deskSidebar .ds-item{display:block;width:100%;text-align:start;background:transparent;border:0;border-right:4px solid transparent;' +
    'color:#eef6f2;font:inherit;font-size:14.5px;font-weight:700;line-height:1.45;padding:9px 10px;min-height:44px;border-radius:8px;cursor:pointer}' +
    '#deskSidebar .ds-item:hover{background:rgba(255,255,255,.13)}' +
    '#deskSidebar .ds-item.on{background:#f97316;color:#231600;border-right-color:#fff}' +
    '#deskSidebar .ds-empty{color:#dff5e6;font-size:13.5px;padding:8px 10px}' +
    '#deskSidebar .ds-head{display:none}' +
    '#deskSidebar .ds-actions{display:flex;flex-direction:column;gap:7px;margin:0 0 10px}' +
    '#deskSidebar .ds-head strong,#deskSidebar .ds-toggle{display:none}' +
    '#deskSidebar .ds-sales,#deskSidebar .ds-offers,#deskSidebar .ds-wa{display:flex;justify-content:center;margin:0 0 7px;width:100%;min-height:44px;border-radius:9px;font-size:14px}' +
    '#deskSidebar .ds-scroll{display:block;overflow-x:hidden;overflow-y:auto}' +
    '#deskSidebar .ds-group{display:block}' +
    '#deskSidebar h3{margin:16px 6px 6px;white-space:normal}' +
    '#deskSidebar .ds-item{width:100%;max-width:none;text-align:start;background:transparent;border:0;border-right:4px solid transparent;white-space:normal;overflow:visible;text-overflow:clip}' +
    '#deskSidebar.collapsed .ds-search,#deskSidebar.collapsed .ds-scroll{display:block!important}'+
    '#deskSidebar.collapsed .ds-navbtns{display:flex!important}' +
    'body.pin-locked #deskSidebar{visibility:hidden}' +
    '}' +
    '@media print{#deskSidebar{display:none!important}body{padding-right:0!important;padding-left:0!important}}';
  document.head.appendChild(style);

  var aside = document.createElement('aside');
  aside.id = 'deskSidebar'; aside.className = 'no-print collapsed';
  var appHeader = document.querySelector('header');
  if (appHeader && appHeader.parentNode) appHeader.parentNode.insertBefore(aside, appHeader.nextSibling);
  else document.body.insertBefore(aside, document.body.firstChild);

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
  /* Owner order 2026-12-30: choosing anything (blue menu, white more-menu,
     bottom tabs) opens its screen in front at once — the blue menu never
     stays expanded over/under it on phone/tablet. Desktop keeps the fixed
     right sidebar beside the content. */
  function closeMenu() {
    if (window.innerWidth >= 1024) return;
    aside.classList.add('collapsed');
    var tg = aside.querySelector('.ds-toggle');
    if (tg) { tg.textContent = '☰ ' + t('all') + ' ▾'; tg.setAttribute('aria-expanded', 'false'); }
  }
  function revealTarget() {
    if (window.innerWidth >= 1024) return;
    setTimeout(function () {
      var panel = document.querySelector('.panel.active');
      if (!panel) return;
      var y = panel.getBoundingClientRect().top + window.pageYOffset - 112;
      window.scrollTo({ top: Math.max(0, y) });
    }, 60);
  }
  function openSection(section) { closeMenu(); activeKey = 'sec:' + section; go(section, 0); mark(); revealTarget(); }
  function openTile(item) {
    closeMenu();
    activeKey = item.key; mark();
    if (item.key === 'insp:all') { go('inspect', 0); revealTarget(); return; }
    go('modules', 0);
    setTimeout(function () {
      var tile = findTile(item.key);
      if (!tile && window.HSEyeModulesUI) { window.HSEyeModulesUI.renderHome(); tile = findTile(item.key); }
      if (tile) tile.click();
      mark(); closeMenu(); revealTarget();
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
      b.addEventListener('click', function () {
        closeMenu();
        onClick(it);
        closeMenu(); revealTarget();
      });
      wrap.appendChild(b);
    });
    return wrap;
  }
  function build() {
    aside.setAttribute('aria-label', t('menu'));
    aside.innerHTML = '';
    var brand = document.createElement('div'); brand.className = 'ds-brand';
    var img = document.createElement('img'); img.src = 'logo-mark-2026.svg'; img.alt = '';
    var bt = document.createElement('div');
    var strong = document.createElement('strong'); strong.textContent = t('brand');
    var small = document.createElement('small'); small.textContent = lang() === 'ar' ? 'HSEye' : 'Safety inspection';
    bt.appendChild(strong); bt.appendChild(small);
    brand.appendChild(img); brand.appendChild(bt); aside.appendChild(brand);
    var head = document.createElement('div'); head.className = 'ds-head';
    var headTitle = document.createElement('strong'); headTitle.textContent = t('all'); head.appendChild(headTitle);
    var sales = document.createElement('a'); sales.className = 'ds-sales';
    sales.href = lang() === 'en' ? 'sales/en/pricing/' : 'sales/pricing/'; sales.textContent = t('sales');
    
    var offers = document.createElement('a'); offers.className = 'ds-offers';
    offers.href = lang() === 'en' ? 'sales/en/' : 'sales/'; offers.textContent = t('offers');
    var wa = document.createElement('a'); wa.className = 'ds-wa';
    wa.href = 'https://wa.me/201156307605?text=' + encodeURIComponent(lang() === 'en' ? 'I came from the HSEye tool — I want to buy or follow up' : 'أنا جاي من أداة عين السلامة — عايز أشتري أو أتابع');
    wa.textContent = t('wa');
    var toggle = document.createElement('button'); toggle.type = 'button'; toggle.className = 'ds-toggle';
    toggle.textContent = '☰ ' + t('all') + (aside.classList.contains('collapsed') ? ' ▾' : ' ▴');
    toggle.setAttribute('aria-expanded', aside.classList.contains('collapsed') ? 'false' : 'true'); toggle.setAttribute('aria-controls', 'deskSidebarMenu');
    toggle.addEventListener('click', function () {
      if (aside.classList.contains('collapsed') && harvest()) { build(); aside.classList.remove('collapsed'); var nt=aside.querySelector('.ds-toggle'); if(nt){nt.textContent='☰ '+t('all')+' ▴';nt.setAttribute('aria-expanded','true');} return; }
      var collapsed = aside.classList.toggle('collapsed');
      toggle.textContent = '☰ ' + t('all') + (collapsed ? ' ▾' : ' ▴');
      toggle.setAttribute('aria-expanded', collapsed ? 'false' : 'true');
    });
    head.appendChild(toggle); aside.appendChild(head);
    aside.addEventListener('keydown', function (e) {
      if (e.key === 'Escape' && window.innerWidth < 1024 && !aside.classList.contains('collapsed')) {
        aside.classList.add('collapsed');
        toggle.textContent = '☰ ' + t('all') + ' ▾';
        toggle.setAttribute('aria-expanded', 'false');
        toggle.focus();
      }
    });

    var navBtns = document.createElement('div'); navBtns.className = 'ds-navbtns';
    [['‹ ' + t('back'), function () { history.back(); }],
     [t('home'), function () { openSection('overview'); }],
     [t('fwd') + ' ›', function () { history.forward(); }]].forEach(function (x) {
      var b = document.createElement('button'); b.type = 'button'; b.textContent = x[0];
      b.addEventListener('click', x[1]); navBtns.appendChild(b);
    });
    aside.appendChild(navBtns);

    var search = document.createElement('input');
    search.className = 'ds-search'; search.id = 'deskSidebarSearch'; search.type = 'search'; search.placeholder = t('search');
    search.setAttribute('aria-label', t('search'));
    aside.appendChild(search);

    var scroll = document.createElement('div'); scroll.className = 'ds-scroll'; scroll.id = 'deskSidebarMenu'; aside.appendChild(scroll);
    var actions = document.createElement('div'); actions.className = 'ds-actions';
    actions.appendChild(sales); actions.appendChild(offers); actions.appendChild(wa);
    scroll.appendChild(actions);
    var main = ['overview', 'inspect', 'camera', 'actions', 'modules', 'lessons', 'report'].map(function (s) {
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
      var empty = scroll.querySelector('.ds-empty');
      var anyVisible = Array.prototype.slice.call(scroll.querySelectorAll('.ds-item')).some(function (b) { return b.style.display !== 'none'; });
      if (q && !anyVisible) {
        if (!empty) { empty = document.createElement('div'); empty.className = 'ds-empty'; scroll.appendChild(empty); }
        empty.textContent = lang() === 'en' ? 'No menu item matches your search.' : 'لا يوجد عنصر في القائمة يطابق بحثك.';
        empty.style.display = '';
      } else if (empty) empty.style.display = 'none';
    });
    mark();
  }
  function refresh() { if (harvest()) build(); else mark(); }

  /* Any other navigation choice (white more-menu e.g. AI settings, bottom
     tabs, sales/WhatsApp links inside the blue menu) also closes the blue
     menu and brings the chosen screen in front immediately. */
  document.addEventListener('click', function (e) {
    if (window.innerWidth >= 1024 || aside.classList.contains('collapsed')) return;
    var el = e.target && e.target.closest ? e.target.closest('#moreMenu button, nav.tabs button, #deskSidebar .ds-sales, #deskSidebar .ds-offers, #deskSidebar .ds-wa') : null;
    if (!el) return;
    closeMenu();
    if (!el.closest('#deskSidebar')) revealTarget();
  }, true);

  build();
  [150,700,1600,3000,5000,8000].forEach(function (ms) { setTimeout(refresh, ms); });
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
  if (mr) new MutationObserver(function () { setTimeout(refresh, 120); }).observe(mr, { childList: true, subtree: true });
  window.HSEyeDesktopSidebar = { build: build, refresh: refresh, close: closeMenu, items: function () { return tileCache.items.slice(); } };
})();
