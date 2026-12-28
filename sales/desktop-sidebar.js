/* HSEye sales menu — owner orders 2026-12-27 and 2026-12-28.
   Desktop: fixed vertical sidebar. Phone/tablet: one clear sticky
   Services button opens a full vertical dropdown with search; trial and
   WhatsApp stay visible. No horizontal scrolling. */
(function () {
  'use strict';
  var en = (document.documentElement.lang || 'ar').indexOf('en') === 0;
  var header = document.querySelector('header');
  var nav = document.querySelector('header nav');
  if (!header || !nav || nav.querySelector('.ds-navbtns')) return;
  nav.id = 'salesMenu';

  var bar = document.createElement('div');
  bar.className = 'ds-mobilebar';
  var toggle = document.createElement('button');
  toggle.type = 'button';
  toggle.className = 'ds-menu-toggle';
  toggle.setAttribute('aria-expanded', 'false');
  toggle.setAttribute('aria-controls', 'salesMenu');
  function setToggle(open) {
    toggle.textContent = '☰ ' + (en ? 'Services and sections' : 'الخدمات والأقسام') + (open ? ' ▴' : ' ▾');
    toggle.setAttribute('aria-expanded', open ? 'true' : 'false');
  }
  setToggle(false);
  toggle.addEventListener('click', function () {
    var open = header.classList.toggle('menu-open');
    setToggle(open);
    if (open) {
      var search = nav.querySelector('.ds-menu-search');
      if (search && window.innerWidth >= 641) search.focus();
    }
  });
  bar.appendChild(toggle);

  header.insertBefore(bar, nav);

  var search = document.createElement('input');
  search.type = 'search';
  search.className = 'ds-menu-search';
  search.placeholder = en ? 'Search the menu' : 'ابحث في القائمة';
  search.setAttribute('aria-label', search.placeholder);
  nav.insertBefore(search, nav.firstChild);
  search.addEventListener('input', function () {
    var q = search.value.trim().toLowerCase();
    nav.querySelectorAll('a').forEach(function (a) {
      if (!q || a.textContent.toLowerCase().indexOf(q) >= 0) a.style.removeProperty('display'); else a.style.setProperty('display', 'none', 'important');
    });
  });

  var wrap = document.createElement('div');
  wrap.className = 'ds-navbtns';
  var home = nav.querySelector('a.page');
  var items = [
    ['‹ ' + (en ? 'Back' : 'رجوع'), function () { history.back(); }],
    [en ? 'Home' : 'الرئيسية', function () { if (home) location.href = home.href; }],
    [(en ? 'Forward' : 'تقدم') + ' ›', function () { history.forward(); }]
  ];
  items.forEach(function (x) {
    var b = document.createElement('button');
    b.type = 'button'; b.textContent = x[0];
    b.addEventListener('click', x[1]);
    wrap.appendChild(b);
  });
  nav.insertBefore(wrap, search.nextSibling);

  header.addEventListener('keydown', function (e) {
    if (e.key === 'Escape' && header.classList.contains('menu-open')) {
      header.classList.remove('menu-open');
      setToggle(false);
      toggle.focus();
    }
  });
})();
