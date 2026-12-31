/* HSEye short-pages layer — owner order 2026-12-26.
   Splits long landing-like screens into small independent pages with
   direct hash links, back/forward, and a page index. Zero deletion:
   every existing node stays in the DOM; only visibility changes.
   Works for the app (panels) and the sales page (sections). */
(function (root) {
  'use strict';
  var L = {
    ar: { back: 'رجوع', fwd: 'تقدم', prev: 'السابق', next: 'التالي', home: 'الرئيسية', page: 'صفحة', of: 'من', pages: 'صفحات هذا القسم',
      today: 'اليوم', score: 'النتيجة', data: 'بيانات المشروع', offline: 'دون اتصال', tools: 'الأدوات', ownform: 'نموذجك',
      inspect: 'الفحص', camera: 'الكاميرا', actions: 'الإجراءات', modules: 'الأدوات والوحدات', report: 'التقرير',
      features: 'المميزات', how: 'كيف يعمل', dash: 'لوحة المتابعة', pricing: 'الأسعار', faq: 'أسئلة وأقسام', overview: 'الرئيسية',
      aisettings: 'إعدادات الذكاء', licence: 'الترخيص', pinsettings: 'قفل PIN', dataPage: 'البيانات', saved: 'المحفوظ', stats: 'أرقام سريعة', attachments: 'المرفقات', items: 'البنود', repEntry: 'إدخال بيانات التقرير', scope: 'بنود التفتيش', quick: 'الإجراءات السريعة', accountAlerts: 'التنبيهات والحساب', lessons: 'دروس تفاعلية', gallery: 'معرض الصور' },
    en: { back: 'Back', fwd: 'Forward', prev: 'Previous', next: 'Next', home: 'Home', page: 'Page', of: 'of', pages: 'Pages in this section',
      today: 'Today', score: 'Score', data: 'Project data', offline: 'Offline', tools: 'Tools', ownform: 'Your form',
      inspect: 'Inspection', camera: 'Camera', actions: 'Actions', modules: 'Tools and modules', report: 'Report',
      features: 'Features', how: 'How it works', dash: 'Dashboard', pricing: 'Pricing', faq: 'Questions and sections', overview: 'Home',
      aisettings: 'AI settings', licence: 'Licence', pinsettings: 'PIN lock', dataPage: 'Data', saved: 'Saved', stats: 'Quick numbers', attachments: 'Attachments', items: 'Items', repEntry: 'Enter report data', scope: 'Inspection sections', quick: 'Quick actions', accountAlerts: 'Alerts and account', lessons: 'Interactive lessons', gallery: 'Image gallery' }
  };
  function lang() { return (document.documentElement.lang || 'ar').indexOf('en') === 0 ? 'en' : 'ar'; }
  function t(k) { return L[lang()][k] || k; }
  function parseRoute(hash) {
    var m = /^#\/([a-z]+)(?:\/(\d+))?/.exec(hash || '');
    return m ? { section: m[1], page: parseInt(m[2] || '0', 10) } : null;
  }
  function chunk(n, size) { var out = []; for (var i = 0; i < n; i += size) out.push([i, Math.min(n, i + size)]); return out; }
  if (typeof module !== 'undefined' && module.exports) { module.exports = { parseRoute: parseRoute, chunk: chunk, L: L }; return; }

  var style = document.createElement('style');
  style.textContent =
    '.sp-hide{display:none!important}' +
    '.sp-bar{position:static;background:#fff;border-bottom:1px solid #d9e7e1;padding:6px 8px;display:flex;flex-direction:row;flex-wrap:wrap;align-items:center;gap:6px;overflow-x:hidden}' +
    '.sp-bar button{min-height:40px;min-width:40px;width:auto;border:1px solid #b7cdc4;background:#f0f7f3;color:#0B2144;border-radius:9px;font:inherit;font-size:13.5px;font-weight:800;cursor:pointer;padding:5px 12px}' +
    '.sp-bar button:disabled{opacity:.4;cursor:default}' +
    '.sp-title{font-weight:900;color:#0B2144;font-size:14px;flex:1 1 120px;min-width:0;overflow-wrap:anywhere;line-height:1.35;text-align:center}' +
    '.sp-index{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:6px;overflow-x:hidden;overflow-y:auto;padding:6px;background:#f7fbf9;border-bottom:1px solid #d9e7e1;max-height:150px;touch-action:pan-y;scrollbar-width:thin;-webkit-overflow-scrolling:touch;scroll-behavior:auto;overscroll-behavior:contain}' +
    
    '.sp-index button{white-space:normal;width:auto;min-width:0;min-height:46px;display:flex;align-items:center;justify-content:center;text-align:center;border:1px solid #b7cdc4;background:#fff;color:#0B2144;border-radius:10px;font:inherit;font-size:12.5px;font-weight:800;cursor:pointer;padding:4px 3px;line-height:1.3;overflow-wrap:anywhere}' +
    '.sp-index button.on{background:#15803d;color:#fff;border-color:#15803d}' +
    '.sp-hub{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:7px;overflow-x:hidden;margin:0 0 12px}' +
    '.sp-hub a{display:flex;align-items:center;justify-content:center;gap:5px;background:#fff;border:1px solid #d9e7e1;border-radius:12px;padding:8px 5px;font-weight:900;font-size:13.5px;text-align:center;color:#0B2144;text-decoration:none;min-height:50px;box-shadow:0 1px 2px rgba(10,30,66,.05)}' +
    '@media(min-width:641px){.sp-bar,.sp-index{padding-inline:clamp(18px,2.5vw,40px)}.sp-index{grid-template-columns:repeat(8,minmax(0,1fr))}.sp-hub{grid-template-columns:repeat(6,minmax(0,1fr));gap:10px;width:100%}.sp-hub a{min-height:56px}}' +
    '@media(min-width:1200px){.sp-bar,.sp-index{padding-inline:clamp(40px,3vw,72px)}.sp-hub{grid-template-columns:repeat(6,minmax(0,1fr))}}' +
    '@media(max-width:640px){.sp-bar{top:52px;flex-wrap:wrap;padding:5px 7px}.sp-bar button{min-width:40px;min-height:40px;padding:5px 11px;font-size:13.5px}.sp-title{order:0;flex:1 1 110px;min-width:0;font-size:14px;line-height:1.35}.sp-index{padding:5px 6px;grid-template-columns:repeat(4,minmax(0,1fr));max-height:150px}.sp-index button{width:auto;padding:4px 3px;font-size:12.5px;min-height:46px}.hero{padding-top:12px}.full-logo{max-height:128px;width:auto}.hero h1{font-size:26px;line-height:1.35}}' +
    '@media print{.sp-bar,.sp-index,.sp-hub{display:none!important}}';
  document.head.appendChild(style);

  var isSales = !!document.getElementById('features');
  var bar = document.createElement('div'); bar.className = 'sp-bar no-print'; bar.id = 'spBar';
  var index = document.createElement('nav'); index.className = 'sp-index no-print'; index.id = 'spIndex';
  var header = document.querySelector('header');
  if (header && header.parentNode) { header.parentNode.insertBefore(index, header.nextSibling); header.parentNode.insertBefore(bar, header.nextSibling); }
  var state = { section: isSales ? 'home' : 'overview', page: 0, pages: [] };

  function titleOf(el, fallback) {
    if (!el) return fallback;
    var h = el.querySelector('h2,h3'); var txt = h ? h.textContent.trim().replace(/\s+/g, ' ') : '';
    return txt && !(lang()==='en' && /[\u0600-\u06FF]/.test(txt)) ? txt.slice(0, 60) : fallback;
  }
  /* ---------- page maps ---------- */

  /* ---- internal splitting: modules home/tool/report (QC-2026-1838) ---- */
  function kids(el) { return el ? Array.prototype.slice.call(el.children) : []; }
  function modulePages() {
    var root = document.getElementById('modulesRoot');
    if (!root || !root.children.length) return [{ title: t('modules'), els: [] }];
    var pages = [];
    var form = root.querySelector('#modForm');
    var card = form ? form.closest('.card') : root.querySelector(':scope > .card:not(.form-options-card)');
    var optCard = root.querySelector('.form-options-card');
    /* Form screens are never split (owner phone E8, 2026-12-29: options
       card shown, fields hidden on another short page). Any screen with
       the form-options card, #modForm, or the own-form upload is ONE
       page containing every node, so no field can be hidden. */
    if (form || optCard || root.querySelector('#ofFile')) {
      var all = kids(root).concat(Array.prototype.slice.call(root.querySelectorAll('*')));
      return [{ title: root.querySelector('#ofFile') ? t('ownform') : titleOf(card || root, t('dataPage')), els: all }];
    }
    if (!form && card && root.children.length === 1 && card.querySelector('.item')) {
      /* separate-inspection view: header + 2 items per page + score/actions */
      var head = [], items = [], tail = [];
      kids(card).forEach(function (c) {
        if (c.classList.contains('item')) items.push(c);
        else if (!items.length) head.push(c); else tail.push(c);
      });
      chunk(items.length, 2).forEach(function (r, i) {
        pages.push({ title: t('items') + ' ' + (i + 1), els: head.concat(items.slice(r[0], r[1])) });
      });
      if (tail.length) pages.push({ title: t('report'), els: head.concat(tail) });
      return pages.length ? pages : [{ title: t('modules'), els: [] }];
    }
    /* modules home: every card / mounted tool is its own page */
    kids(root).forEach(function (c) {
      if (c.id === 'extrasHome' || c.id === 'ownFormHome') {
        kids(c).forEach(function (k) { if (k.children.length || k.textContent.trim()) pages.push({ title: titleOf(k, t('tools')), els: [k] }); });
      } else if (c.querySelectorAll(':scope > h3').length > 1) {
        /* documents library: one page per group (h3 + its grid), header always */
        var head2 = [], grp = null;
        kids(c).forEach(function (k) {
          if (k.tagName === 'H3') { grp = { title: k.textContent.trim().slice(0, 40), els: [c].concat(head2, [k]) }; pages.push(grp); }
          else if (grp) grp.els.push(k); else head2.push(k);
        });
        pages.forEach(function (p) { if (p.els.indexOf(c) < 0 && head2.length && p.els[0] !== head2[0]) p.els = head2.concat(p.els); });
      } else if (c.children.length || c.textContent.trim()) {
        pages.push({ title: titleOf(c, t('modules')), els: [c] });
      }
    });
    return pages.length ? pages : [{ title: t('modules'), els: [] }];
  }
  function reportPages(panel) {
    var card = panel.querySelector(':scope > .card');
    if (!card) return [{ title: t('report'), els: [] }];
    var styled = document.getElementById('reportStyled');
    var att = document.getElementById('attachmentsRoot');
    var head = kids(card).filter(function (c) { return c !== styled && c !== att && c.id !== 'report'; });
    var entry = document.getElementById('repEntry');
    var headNoEntry = head.filter(function (c) { return c !== entry; });
    var pages = [{ title: t('repEntry'), els: head }];
    var secs = kids(styled);
    if (secs.length === 1 && secs[0].children.length > 3) secs = kids(secs[0]);
    if (secs.length) {
      var lastHead = '';
      chunk(secs.length, 3).forEach(function (r, i) {
        var slice = secs.slice(r[0], r[1]);
        var headTxt = '';
        for (var j = 0; j < slice.length && !headTxt; j++) {
          var h = slice[j].querySelector ? slice[j].querySelector('h2,h3,h4') : null;
          if (h) headTxt = h.textContent.trim().replace(/\s+/g, ' ');
          else if (/^H[234]$/.test(slice[j].tagName || '')) headTxt = slice[j].textContent.trim().replace(/\s+/g, ' ');
        }
        if (lang() === 'en' && /[\u0600-\u06FF]/.test(headTxt)) headTxt = '';
        var cont = false;
        if (headTxt) lastHead = headTxt;
        else if (lastHead) { headTxt = lastHead; cont = true; }
        pages.push({ title: headTxt ? t('report') + ': ' + headTxt.slice(0, 40) + (cont ? (lang() === 'en' ? ' (continued)' : ' (تكملة)') : '')
          : t('report') + ': ' + (lang() === 'en' ? 'Closing and approval' : 'الإغلاق والاعتماد'),
          els: headNoEntry.concat(slice) });
      });
    }
    if (att && att.children.length) {
      kids(att).forEach(function (part) {
        var ph = part.querySelector ? part.querySelector('h2,h3') : null;
        var pTitle = ph ? ph.textContent.trim().replace(/\s+/g, ' ').slice(0, 44) : '';
        if (lang() === 'en' && /[\u0600-\u06FF]/.test(pTitle)) pTitle = '';
        var base = pTitle ? t('attachments') + ': ' + pTitle
          : t('attachments') + ': ' + (lang() === 'en' ? 'Photo and signature annex' : 'ملحق الصور والتوقيع');
        if (part.children.length > 4) chunk(part.children.length, 4).forEach(function (r, i) {
          var sub = kids(part).slice(r[0], r[1]);
          var subHead = '';
          for (var j = 0; j < sub.length && !subHead; j++) {
            if (/^H[234]$/.test(sub[j].tagName || '')) subHead = sub[j].textContent.trim().replace(/\s+/g, ' ');
            else { var hh = sub[j].querySelector ? sub[j].querySelector('h3,h4') : null; if (hh) subHead = hh.textContent.trim().replace(/\s+/g, ' '); }
          }
          if (lang() === 'en' && /[\u0600-\u06FF]/.test(subHead)) subHead = '';
          pages.push({ title: (subHead ? t('attachments') + ': ' + subHead.slice(0, 40) : base) + ' (' + (r[0] + 1) + '-' + r[1] + ')',
            els: headNoEntry.concat([att, part], sub) });
        });
        else pages.push({ title: base, els: headNoEntry.concat([att, part]) });
      });
    }
    return pages;
  }
  function appPages(panelName) {
    var panel = document.querySelector('.panel[data-panel="' + panelName + '"]');
    if (!panel) return [];
    if (panelName === 'modules') return modulePages();
    if (panelName === 'gallery') { var gp=[]; panel.querySelectorAll('#galleryRoot > .card').forEach(function(c){gp.push({title:titleOf(c,t('gallery')),els:[c]});}); return gp.length?gp:[{title:t('gallery'),els:[]}]; }
    if (panelName === 'report') return reportPages(panel);
    var pages = [];
    if (panelName === 'overview') {
      /* Owner 2026-12-30: quick actions first, dashboard stays on the
         main home page; alerts + account/password are very last. */
      var today = ['galleryHeroHome', 'ownerIssuerHome', 'preCameraHome', 'dashboardHome', 'hseyeDashboard', 'ctxLine', 'journeyCard', 'attnCard'].map(function (id) { return document.getElementById(id); }).filter(Boolean);
      pages.push({ title: t('quick'), els: today });
      panel.querySelectorAll(':scope > .card').forEach(function (c) {
        if (today.indexOf(c) >= 0) return;
        pages.push({ title: c.id === 'dataCard' ? t('data') : c.id === 'offlineCard' ? t('offline') : titleOf(c, t('score')), els: [c] });
      });
      ['extrasHome', 'ownFormHome'].forEach(function (id) {
        var el = panel.querySelector('#' + id); if (el && el.children.length) pages.push({ title: id === 'extrasHome' ? t('tools') : t('ownform'), els: [el] });
      });
      var accountHome = document.getElementById('accountHome');
      if (accountHome) pages.push({ title: t('accountAlerts'), els: [accountHome] });
      return pages;
    }
    if (panelName === 'inspect') {
      /* نطاق التفتيش أول صفحة، وبعدها المجالات المختارة فقط (مالك 2026-12-30) */
      var scopeCard = panel.querySelector('.scope-card');
      if (scopeCard) pages.push({ title: t('scope'), els: [scopeCard] });
      var cats = panel.querySelectorAll('#cats > .cat-card');
      cats.forEach(function (c) {
        if (c.style.display === 'none') return; /* خارج النطاق المختار */
        pages.push({ title: titleOf(c, t('inspect')), els: [c], catId: (c.id || '').replace('cat-', '') });
      });
      return pages.length ? pages : [{ title: t('inspect'), els: [] }];
    }
    if (panelName === 'actions') {
      var recs = panel.querySelectorAll('#actList > .rec-card');
      if (recs.length > 5) {
        chunk(recs.length, 5).forEach(function (r, i) {
          pages.push({ title: t('actions') + ' ' + (i + 1), els: Array.prototype.slice.call(recs, r[0], r[1]), listOnly: true });
        });
        return pages;
      }
      return [{ title: t('actions'), els: [] }];
    }
    panel.querySelectorAll(':scope > .card').forEach(function (c) { pages.push({ title: titleOf(c, t(panelName)), els: [c] }); });
    return pages.length ? pages : [{ title: t(panelName), els: [] }];
  }
  function salesPages() {
    var main = document.getElementById('main'); var pages = [];
    var hero = main.querySelector('.hero'), stats = main.querySelector('.stats'), hub = document.getElementById('spHub');
    var heroTxt = hero ? hero.querySelector('.hero-txt') : null;
    var heroVis = hero ? hero.querySelector('.hero-vis') : null;
    if (heroTxt && heroVis) {
      pages.push({ section: 'home', title: t('home'), els: [hero, heroTxt, hub].filter(Boolean) });
      pages.push({ section: 'home', title: t('stats'), els: [hero, heroVis, stats].filter(Boolean) });
    } else {
      pages.push({ section: 'home', title: t('home'), els: [hero].filter(Boolean) });
      pages.push({ section: 'home', title: t('stats'), els: [hub, stats].filter(Boolean) });
    }
    var feats = document.querySelectorAll('#features .feat');
    chunk(feats.length, 4).forEach(function (r, i) {
      pages.push({ section: 'features', title: t('features') + ' ' + (i + 1), els: Array.prototype.slice.call(feats, r[0], r[1]), featOnly: true });
    });
    ['how', 'dash'].forEach(function (id) {
      var s = document.getElementById(id); if (s) pages.push({ section: id, title: t(id), els: [s] });
    });
    var pricing = document.getElementById('pricing');
    if (pricing) {
      var pk = kids(pricing);
      var plans = pricing.querySelector('.plans');
      if (plans && plans.children.length) {
        var before = pk.slice(0, pk.indexOf(plans)), after = pk.slice(pk.indexOf(plans) + 1);
        kids(plans).forEach(function (plan, i) {
          pages.push({ section: 'pricing', title: t('pricing') + ' ' + (i + 1),
            els: [pricing, plans].concat(before, [plan], i === plans.children.length - 1 ? after : []) });
        });
      } else if (pk.length > 2) chunk(pk.length, 2).forEach(function (r, i) {
        pages.push({ section: 'pricing', title: t('pricing') + ' ' + (i + 1), els: [pricing].concat(pk.slice(r[0], r[1])) });
      });
      else pages.push({ section: 'pricing', title: t('pricing'), els: [pricing] });
    }
    var rest = Array.prototype.filter.call(main.querySelectorAll(':scope > section'), function (s) { return !s.id; });
    rest.forEach(function (s, i) { pages.push({ section: 'faq', title: titleOf(s, t('faq')) , els: [s] }); });
    return pages;
  }
  var blocksCache = { key: '', els: [] };
  var domVer = 0;
  function blocksKey() {
    var mr = document.getElementById('modulesRoot'), rs = document.getElementById('reportStyled'), al = document.getElementById('actList');
    return [lang(), domVer, mr ? mr.childElementCount + (mr.firstElementChild ? mr.firstElementChild.className : '') +
      (mr.querySelector('#modForm') ? '|form' : '') + (mr.querySelector('.form-options-card') ? '|opt' : '') +
      (mr.querySelector('#ofFile') ? '|own' : '') : '',
      rs ? rs.childElementCount + (rs.firstElementChild ? rs.firstElementChild.childElementCount : 0) : '',
      al ? al.childElementCount : '',
      ['ownerIssuerHome', 'preCameraHome', 'dashboardHome', 'hseyeDashboard', 'accountHome'].map(function (id) { return document.getElementById(id) ? '1' : '0'; }).join(''),
      (document.querySelector('.scope-summary') || {}).textContent || ''].join('|');
  }
  function allBlocks() {
    var key = blocksKey();
    if (key === blocksCache.key) return blocksCache.els;
    var els = [];
    if (isSales) {
      salesPages().forEach(function (p) { p.els.forEach(function (e) { if (els.indexOf(e) < 0) els.push(e); }); });
      ['features'].forEach(function (id) { var s = document.getElementById(id); if (s) els.push(s); });
    } else {
      document.querySelectorAll('.panel').forEach(function (panel) {
        appPages(panel.getAttribute('data-panel')).forEach(function (p) { p.els.forEach(function (e) { if (els.indexOf(e) < 0) els.push(e); }); });
      });
    }
    blocksCache = { key: key, els: els };
    return els;
  }
  /* ---------- hub tiles (main features on first screen) ---------- */
  function buildHub() {
    var old = document.getElementById('spHub');
    if (old && old.getAttribute('data-lang') === lang()) return;
    if (old) old.remove();
    var hub = document.createElement('div'); hub.className = 'sp-hub no-print'; hub.id = 'spHub'; hub.setAttribute('data-lang', lang());
    var items = isSales
      ? [['features', t('features')], ['how', t('how')], ['dash', t('dash')], ['pricing', t('pricing')], ['faq', t('faq')], ['home', t('home')]]
      : [['inspect', t('inspect')], ['camera', t('camera')], ['actions', t('actions')], ['modules', t('modules')], ['report', t('report')], ['overview', t('overview')]];
    items.forEach(function (it) {
      var a = document.createElement('a'); a.href = '#/' + it[0] + '/0'; a.textContent = it[1];
      var arrow = document.createElement('span'); arrow.textContent = document.documentElement.dir === 'rtl' ? '‹' : '›'; a.appendChild(arrow);
      hub.appendChild(a);
    });
    if (isSales) { var stats = document.querySelector('#main .stats'); if (stats) stats.parentNode.insertBefore(hub, stats.nextSibling); }
    else { return; }
  }
  /* ---------- render ---------- */
  function currentPages() {
    if (!isSales) return appPages(state.section);
    var all = salesPages();
    if (state.section === 'home') return all.filter(function (p) { return p.section === 'home'; });
    return all.filter(function (p) { return p.section === state.section; });
  }
  function render(push) {
    buildHub();
    var pages = currentPages();
    if (!pages.length) pages = [{ title: t(state.section), els: [] }];
    state.page = Math.max(0, Math.min(state.page, pages.length - 1));
    state.pages = pages;
    var active = pages[state.page];
    /* hide every managed block, then show the active page (zero deletion) */
    allBlocks().forEach(function (e) { e.classList.add('sp-hide'); });
    if (isSales) {
      var featSec = document.getElementById('features');
      if (featSec) featSec.classList.toggle('sp-hide', state.section !== 'features');
      document.querySelectorAll('#main > section').forEach(function (s) {
        if (s.id && s.id !== 'features') s.classList.toggle('sp-hide', !(active.els.indexOf(s) >= 0));
        if (!s.id) s.classList.toggle('sp-hide', !(active.els.indexOf(s) >= 0));
      });
    }
    active.els.forEach(function (e) { e.classList.remove('sp-hide'); });
    if (!isSales) {
      var mr = document.getElementById('modulesRoot');
      if (mr && (mr.querySelector('#modForm') || mr.querySelector('.form-options-card') || mr.querySelector('#ofFile'))) {
        mr.classList.remove('sp-hide');
        mr.querySelectorAll('.sp-hide').forEach(function (e) { e.classList.remove('sp-hide'); });
      }
    }
    if (!isSales && state.section === 'actions' && active.listOnly) {
      var card = document.querySelector('.panel[data-panel="actions"] > .card');
      if (card) card.classList.remove('sp-hide');
    }
    /* bar */
    bar.innerHTML = '';
    function btn(label, fn, dis) { var b = document.createElement('button'); b.type = 'button'; b.textContent = label; b.disabled = !!dis; b.addEventListener('click', fn); bar.appendChild(b); return b; }
    btn('‹', function () { history.back(); }).setAttribute('aria-label', t('back'));
    btn('›', function () { history.forward(); }).setAttribute('aria-label', t('fwd'));
    var title = document.createElement('span'); title.className = 'sp-title';
    title.textContent = active.title + ' (' + (state.page + 1) + '/' + pages.length + ')';
    bar.appendChild(title);
    btn(t('prev'), function () { go(state.section, state.page - 1); }, state.page <= 0);
    btn(t('next'), function () { go(state.section, state.page + 1); }, state.page >= pages.length - 1);
    btn(t('home'), function () { go(isSales ? 'home' : 'overview', 0); });
    /* index chips — owner 2026-12-30: the top menu kept jumping right
       and left. Cause: every re-render rebuilt the chips and forced
       scrollLeft from offsetLeft, which is wrong in RTL (scrollLeft is
       negative there), so the row flipped between ends. Fix: rebuild
       only when the chip set/active page actually changes, preserve
       the scroll position across rebuilds, and nudge the active chip
       into view only when it is actually clipped (rect math works the
       same in RTL and LTR). */
    index.setAttribute('aria-label', t('pages'));
    var sig = state.section + '|' + state.page + '|' + pages.map(function (p) { return p.title; }).join('~');
    if (sig !== index._sig) {
      var keepScroll = index.scrollTop;
      var sameSet = index._set === state.section + '|' + pages.map(function (p) { return p.title; }).join('~');
      index._sig = sig;
      index._set = state.section + '|' + pages.map(function (p) { return p.title; }).join('~');
      index.innerHTML = '';
      pages.forEach(function (p, i) {
        var b = document.createElement('button'); b.type = 'button'; b.textContent = p.title;
        if (i === state.page) b.className = 'on';
        b.addEventListener('click', function () { go(state.section, i); });
        index.appendChild(b);
      });
      index.style.display = pages.length > 1 ? '' : 'none';
      if (sameSet) index.scrollTop = keepScroll;
      var onChip = index.querySelector('button.on');
      if (onChip && pages.length > 1) {
        index.scrollLeft = 0;
        var ir = index.getBoundingClientRect(), cr = onChip.getBoundingClientRect();
        if (cr.top < ir.top + 4) index.scrollTop -= (ir.top + 4 - cr.top);
        else if (cr.bottom > ir.bottom - 4) index.scrollTop += (cr.bottom - (ir.bottom - 4));
      }
    } else {
      index.style.display = pages.length > 1 ? '' : 'none';
    }
    bar.style.display = (!isSales && state.section === 'overview') ? 'none' : '';
    if (push) {
      var h = '#/' + state.section + '/' + state.page;
      if (location.hash !== h) history.pushState(null, '', h);
    }
    window.scrollTo({ top: 0 });
  }
  var suppressTab = false;
  function showAppPanel(name) {
    var cur = document.querySelector('.panel[data-panel="' + name + '"]');
    if (cur && cur.classList.contains('active')) return; /* already there: no re-render */
    suppressTab = true; setTimeout(function () { suppressTab = false; }, 80);
    var tab = document.querySelector('#tabs button[data-panel="' + name + '"]');
    if (tab) { tab.click(); return; }
    var more = { report: 'mReportBtn', aisettings: 'mAiBtn', modules: 'mModulesBtn', licence: 'licBtn', pinsettings: 'mPinBtn' }[name]; /* lessons: direct panel toggle below, its more-button re-enters go() */
    var b = more && document.getElementById(more);
    if (b) { b.click(); return; }
    document.querySelectorAll('.panel').forEach(function (p) { p.classList.toggle('active', p.getAttribute('data-panel') === name); });
  }
  var suppressSync = false;
  function go(section, page) {
    state.section = section; state.page = page || 0;
    if (!isSales) { suppressSync = true; showAppPanel(section); suppressSync = false; }
    render(true);
  }
  /* showPanel() in the app (more-menu, tabs, upgrade, demo, print) must
     move the short-pages state too, or the target panel renders blank
     under the previous section's page map. */
  function sync(section) {
    if (isSales || suppressSync || !section) return;
    var r = parseRoute(location.hash);
    var preserve = r && r.section === section && state.section === section;
    state.section = section;
    if (!preserve) state.page = 0;
    render(!preserve);
  }
  function fromHash() {
    var r = parseRoute(location.hash);
    if (r) { state.section = r.section; state.page = r.page; if (!isSales) { suppressSync = true; showAppPanel(r.section); suppressSync = false; } }
    render(false);
  }
  window.addEventListener('hashchange', fromHash);
  window.addEventListener('popstate', fromHash);
  if (!isSales) {
    document.querySelectorAll('#tabs button[data-panel]').forEach(function (b) {
      b.addEventListener('click', function () { if (suppressTab) return; state.section = b.getAttribute('data-panel'); state.page = 0; setTimeout(function () { render(true); }, 30); });
    });
    /* category chips jump to that category page */
    document.addEventListener('click', function (e) {
      var chip = e.target.closest && e.target.closest('.cat-chip');
      if (chip && state.section === 'inspect') {
        var pages = appPages('inspect');
        var i = pages.findIndex(function (p) { return p.catId === chip.dataset.cat; });
        if (i >= 0) { e.preventDefault(); go('inspect', i); }
      }
      var ctx = e.target.closest && e.target.closest('#ctxLine');
      if (ctx) { setTimeout(function () { var pages = appPages('overview'); var data = document.getElementById('dataCard'); var i = pages.findIndex(function (p) { return data && p.els.indexOf(data) >= 0; }); go('overview', i >= 0 ? i : 0); var s = document.getElementById('site'); if (s) s.focus(); }, 60); }
    }, true);
  } else {
    document.querySelectorAll('header nav a[href^="#"]').forEach(function (a) {
      a.addEventListener('click', function (e) {
        var id = a.getAttribute('href').slice(1);
        if (['features', 'how', 'dash', 'pricing'].indexOf(id) >= 0) { e.preventDefault(); go(id, 0); }
      });
    });
  }
  /* language switch re-renders labels; dynamic lists re-page */
  new MutationObserver(function (muts) {
    for (var i = 0; i < muts.length; i++) if (muts[i].attributeName === 'lang') { render(false); return; }
  }).observe(document.documentElement, { attributes: true });
  var repageTimer = null;
  var lastModuleKind = '';
  function repage() {
    domVer++;
    var mr = document.getElementById('modulesRoot');
    var kind = mr ? (mr.querySelector('#modForm') ? 'form' : mr.querySelector('.item') ? 'insp' : 'home') : '';
    if (kind && lastModuleKind && kind !== lastModuleKind && state.section === 'modules') { state.page = 0; try { history.replaceState(null, '', '#/modules/0'); } catch (e) {} }
    if (kind) lastModuleKind = kind;
    clearTimeout(repageTimer); repageTimer = setTimeout(function () { render(false); }, 250);
  }
  new MutationObserver(repage).observe(document.body, { childList: true, subtree: false });
  ['modulesRoot', 'reportStyled', 'attachmentsRoot', 'actList'].forEach(function (id) {
    var el = document.getElementById(id);
    if (el) new MutationObserver(repage).observe(el, { childList: true, subtree: false });
  });
  buildHub();
  fromHash();
  /* app init may re-show overview after direct hash load; re-apply route once */
  setTimeout(function(){ if(!isSales){ showAppPanel(state.section); render(false); } },600);
  root.HSEyeShortPages = { go: go, render: render, sync: sync, state: state };
})(typeof window !== 'undefined' ? window : this);
