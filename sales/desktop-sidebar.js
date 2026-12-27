/* HSEye sales desktop sidebar buttons — back / home / forward.
   Desktop sidebar and always-visible phone/tablet section strip via desktop-sidebar.css. */
(function () {
  'use strict';
  var en = (document.documentElement.lang || 'ar').indexOf('en') === 0;
  var nav = document.querySelector('header nav');
  if (!nav || nav.querySelector('.ds-navbtns')) return;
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
  nav.insertBefore(wrap, nav.firstChild);
})();
