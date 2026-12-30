/* HSEye integrated service actions (owner 2026-12-30, v88):
   NO standalone card and NO separate main-data box anywhere.
   The engineer types in the service's OWN fields (work / hazard /
   place / description...), and the auto-complete + Word/Excel/PDF
   buttons live INSIDE that same service card / report entry, reading
   the main data from those very fields and drafting the rest into
   the same editable fields. Never overwrites engineer words, never
   auto-ticks safety confirmations, sensitive fields excluded. */
(function () {
  'use strict';
  function lang() { return localStorage.getItem('safety-inspection-lang') === 'en' ? 'en' : 'ar'; }
  function t(ar, en) { return lang() === 'en' ? en : ar; }
  function clean(s) { return String(s == null ? '' : s).trim(); }
  function today() { return new Date().toISOString().slice(0, 10); }
  function plusDays(n) { var d = new Date(); d.setDate(d.getDate() + n); return d.toISOString().slice(0, 10); }

  var CSS = '.hseye-integrated{display:flex;flex-wrap:wrap;gap:8px;align-items:center;margin:10px 0}' +
    '.hseye-integrated .hi-status{flex:1 1 100%;margin:0;font-size:13.5px;color:#475569;line-height:1.7}';
  var st = document.createElement('style'); st.textContent = CSS; document.head.appendChild(st);

  function activePanel() { return document.querySelector('.panel.active'); }
  function headingOf(el) {
    var hs = el.querySelectorAll('h1,h2,h3');
    for (var i = 0; i < hs.length; i++) if (clean(hs[i].textContent)) return clean(hs[i].textContent).replace(/\s+/g, ' ');
    return '';
  }
  function fieldLabel(scope, el) {
    var lab = '';
    if (el.id) { var ls = scope.querySelectorAll('label[for]'); for (var i = 0; i < ls.length; i++) if (ls[i].htmlFor === el.id) { lab = clean(ls[i].textContent); break; } }
    if (!lab) { var c = el.closest('label'); if (c) lab = clean(c.textContent); }
    if (!lab) {
      var prev = el.previousElementSibling;
      if (prev && prev.tagName === 'LABEL') lab = clean(prev.textContent);
    }
    if (!lab) lab = clean(el.getAttribute('aria-label') || el.placeholder || el.name || el.id || '');
    return (lab + ' ' + (el.id || '') + ' ' + (el.name || '') + ' ' + (el.placeholder || '')).replace(/\s+/g, ' ').slice(0, 140);
  }
  function fields(scope) {
    if (!scope) return [];
    return Array.prototype.slice.call(scope.querySelectorAll('input,textarea,select')).filter(function (el) {
      if (el.closest('.hseye-integrated')) return false;
      var type = (el.type || '').toLowerCase();
      if (['file', 'password', 'hidden', 'button', 'submit', 'reset', 'image'].indexOf(type) >= 0) return false;
      var id = (el.id || '') + ' ' + (el.name || '');
      if (/pin|password|apikey|api-key|api_key|token|licence|license|activation|search/i.test(id)) return false;
      return true;
    });
  }
  function fieldValue(el) {
    var type = (el.type || '').toLowerCase();
    if (type === 'checkbox' || type === 'radio') return el.checked ? t('مختار', 'Selected') : '';
    if (el.tagName === 'SELECT') { if (!clean(el.value)) return ''; var o = el.options[el.selectedIndex]; return o ? clean(o.textContent) : ''; }
    return clean(el.value);
  }
  /* Main data comes from the service's own fields — no separate box. */
  function isVisible(el) { return !!(el.getClientRects && el.getClientRects().length) && getComputedStyle(el).visibility !== 'hidden'; }
  function deriveMain(scope) {
    var scored = [];
    fields(scope).forEach(function (el, i) {
      if (!isVisible(el) || el.tagName === 'SELECT') return;
      var type = (el.type || '').toLowerCase();
      if (type === 'checkbox' || type === 'radio' || type === 'date' || type === 'number') return;
      var v = fieldValue(el); if (!v || v.length < 3) return;
      var L = fieldLabel(scope, el).toLowerCase(), score = 0;
      if (/عمل|مهمة|نشاط|work|task|activity|job/.test(L)) score += 50;
      if (/خطر|hazard|risk/.test(L)) score += 45;
      if (/وصف|description|ملاحظة|note|عنوان|title/.test(L)) score += 35;
      if (/مادة|chemical|اسم|name/.test(L)) score += 25;
      if (/موقع|مكان|location|place|site|منطقة|area/.test(L)) score += 20;
      if (/مفتش|inspector|مشرف|supervisor|مسؤول|owner|شركة|company|مشروع|project/.test(L)) score -= 30;
      if (el.tagName === 'TEXTAREA') score += 10;
      scored.push({ v: v, score: score, i: i });
    });
    scored.sort(function (a, b) { return b.score - a.score || a.i - b.i; });
    var picked = [];
    scored.forEach(function (s) {
      if (picked.length >= 2 || s.score <= 0) return;
      if (picked.indexOf(s.v) < 0) picked.push(s.v);
    });
    if (!picked.length && scored.length) picked.push(scored[0].v);
    return picked.join(' — ');
  }
  function firstEntryField(scope) {
    var fs = fields(scope).filter(function (el) {
      var type = (el.type || '').toLowerCase();
      return type !== 'checkbox' && type !== 'radio' && type !== 'date' && !el.disabled && !el.readOnly;
    });
    fs.sort(function (a, b) {
      var sa = /عمل|مهمة|نشاط|خطر|وصف|work|task|activity|hazard|description/i.test(fieldLabel(scope, a)) ? 0 : 1;
      var sb = /عمل|مهمة|نشاط|خطر|وصف|work|task|activity|hazard|description/i.test(fieldLabel(scope, b)) ? 0 : 1;
      return sa - sb;
    });
    return fs[0] || null;
  }

  function suggestionFor(label, main, sug) {
    var L = label.toLowerCase();
    var has = function () { for (var i = 0; i < arguments.length; i++) if (L.indexOf(arguments[i]) >= 0) return true; return false; };
    if (has('احتمال', 'likelihood')) return String(sug.likelihood);
    if (has('شدة', 'severity')) return String(sug.severity);
    if (has('متبق', 'residual')) return String(sug.resLikelihood);
    if (has('موعد', 'استحقاق', 'due', 'deadline')) return plusDays(sug.dueDays || 3);
    if (has('تاريخ', 'date')) return today();
    if (has('مسؤول', 'owner', 'responsible', 'مشرف', 'supervisor')) return sug.owner;
    if (has('مهمات', 'وقاية', 'ppe')) return sug.ppe;
    if (has('ضوابط', 'control', 'إجراء', 'action', 'تصحيح')) return sug.additional;
    if (has('سبب', 'cause')) return sug.causes;
    if (has('يتضرر', 'معرض', 'who', 'exposed', 'فريق', 'team', 'عمال')) return sug.who;
    if (has('خطر', 'hazard', 'risk')) return sug.hazard;
    if (has('موقع', 'مكان', 'location', 'place', 'site', 'منطقة', 'area', 'تخزين', 'storage', 'cloc')) return /موقع|مكان|طابق|منطقة|site|place|floor|area/i.test(main) ? main : '';
    if (has('ملاحظة', 'note')) return sug.hazard + ' ' + sug.additional;
    if (has('عمل', 'مهمة', 'نشاط', 'work', 'task', 'activity', 'job', 'وصف', 'description', 'عنوان', 'title', 'اسم', 'name', 'مادة', 'chemical', 'cname')) return main;
    if (has('طوارئ', 'emergency')) return t('إيقاف وتأمين وإسعاف واتصال طوارئ وإبلاغ المشرف ومدير السلامة.', 'Stop, make safe, first aid, emergency call, notify supervisor and safety manager.');
    if (has('مراجع', 'reference', 'معيار', 'standard')) return t('أكّد النص الرسمي الحالي ونموذج الجهة/العميل الملزم قبل الاعتماد.', 'Confirm the current official text and binding authority/client form before approval.');
    return '';
  }

  /* Data scope: the whole service (modules root / panel), while the
     buttons sit inside its entry card. */
  function dataScope(panel, container) {
    if (panel.dataset.panel === 'modules') return document.getElementById('modulesRoot') || container;
    if (panel.dataset.panel === 'inspect') return container;
    return panel;
  }
  function setStatus(row, msg) {
    var s = row && row.querySelector('[data-hi-status]');
    if (s) s.textContent = msg;
  }
  function autoComplete(panel, container, row) {
    var scope = dataScope(panel, container);
    var main = deriveMain(scope);
    if (!main && panel.dataset.panel === 'inspect') {
      var site = document.getElementById('site');
      main = site && clean(site.value) ? clean(headingOf(container) + ' ' + site.value) : '';
    }
    if (!main && panel.dataset.panel === 'actions') {
      var rec = panel.querySelector('#actList .rec-card');
      if (rec) main = clean(rec.textContent).replace(/\s+/g, ' ').slice(0, 160);
    }
    if (!main && panel.dataset.panel === 'camera') {
      var sugg = document.getElementById('suggList');
      if (sugg && clean(sugg.textContent)) main = clean(sugg.textContent).replace(/\s+/g, ' ').slice(0, 160);
    }
    if (!main) {
      setStatus(row, t('اكتب الأول في خانات الخدمة نفسها: نوع العمل أو الخطر أو المكان، وبعدين اضغط الإكمال التلقائي هنا.',
        'First type in the service fields themselves: work type, hazard or place, then press auto-complete here.'));
      var f = firstEntryField(scope); if (f) f.focus();
      return;
    }
    var native = Array.prototype.slice.call(scope.querySelectorAll('button')).filter(function (b) {
      return !b.closest('.hseye-integrated') && /أكمل تلقائي|Auto-complete/.test(b.textContent);
    })[0];
    if (native) native.click();
    setTimeout(function () {
      var scope2 = dataScope(panel, container);
      if (!scope2 || !scope2.isConnected) scope2 = panel;
      var sug = window.HSEyeAutoComplete ? window.HSEyeAutoComplete.suggest(main, lang()) : null;
      var filled = 0;
      if (sug) fields(scope2).forEach(function (el) {
        if (!isVisible(el)) return;
        var type = (el.type || '').toLowerCase();
        if (type === 'checkbox' || type === 'radio') return; /* never auto-tick confirmations */
        if (clean(el.value)) return; /* never overwrite the engineer */
        var v = suggestionFor(fieldLabel(scope2, el), main, sug);
        if (!v) return;
        if (el.tagName === 'SELECT') {
          var opt = Array.prototype.slice.call(el.options).filter(function (o) { return clean(o.value) && clean(o.textContent) === v; })[0] ||
            Array.prototype.slice.call(el.options).filter(function (o) { return clean(o.value); })[0];
          if (!opt) return; el.value = opt.value;
        } else el.value = v;
        el.dispatchEvent(new Event('input', { bubbles: true }));
        el.dispatchEvent(new Event('change', { bubbles: true }));
        filled++;
      });
      var liveRow = scope2.querySelector('.hseye-integrated') || row;
      setStatus(liveRow, t('اكتمل تلقائيًا من بياناتك داخل الخدمة: ', 'Auto-completed from your data inside the service: ') + filled +
        t(' خانة مقترحة قابلة للتعديل — راجعها وأكّدها ميدانيًا قبل الحفظ أو التنزيل. كلامك المكتوب لم يتغير.',
          ' editable suggested fields — review and confirm on site before saving or downloading. Your typed words were not changed.'));
    }, native ? 350 : 0);
  }

  function buildSpec(panel, container) {
    var scope = dataScope(panel, container);
    var pairs = [], seen = {};
    fields(scope).forEach(function (el) {
      var v = fieldValue(el); if (!v) return;
      var lab = fieldLabel(scope, el) || t('بيان', 'Field');
      var key = lab + '=' + v; if (seen[key]) return; seen[key] = 1;
      pairs.push({ label: lab, value: v, wide: v.length > 60 });
    });
    var notes = [];
    scope.querySelectorAll('pre,.rec-card,.item').forEach(function (n) {
      if (n.closest('.hseye-integrated')) return;
      var tx = clean(n.textContent).replace(/\s+/g, ' ');
      if (tx.length > 40 && notes.indexOf(tx) < 0) notes.push(tx.slice(0, 4000));
    });
    var sections = [{ type: 'fields', title: t('بيانات المهندس المدخلة والمعدلة داخل الخدمة', 'Engineer data entered / edited inside the service'),
      pairs: pairs.length ? pairs : [{ label: t('الحالة', 'Status'), value: t('لا بيانات مدخلة بعد — اكتب في خانات الخدمة واضغط الإكمال التلقائي.', 'No data entered yet — type in the service fields and press auto-complete.') }] }];
    if (notes.length) sections.push({ type: 'fields', title: t('تقرير الخدمة', 'Service report'),
      pairs: notes.slice(0, 5).map(function (n, i) { return { label: t('نص', 'Text') + ' ' + (i + 1), value: n, wide: true }; }) });
    return { lang: lang(), kind: 'report', id: panel.dataset.panel || 'service',
      title: headingOf(container) || headingOf(panel) || t('عين السلامة', 'HSEye'),
      sections: sections, meta: { dateISO: today(), demo: !(window.HSEyeCurrentTier && ['basic','pro','consultant'].indexOf(window.HSEyeCurrentTier()) >= 0) } };
  }
  function download(name, bytes, type) {
    var a = document.createElement('a');
    a.href = URL.createObjectURL(new Blob([bytes], { type: type })); a.download = name;
    document.body.appendChild(a); a.click();
    setTimeout(function () { URL.revokeObjectURL(a.href); a.remove(); }, 600);
  }
  function exportAs(panel, container, row, kind) {
    var F = window.HSEyeIntlForms;
    if (!F) { setStatus(row, t('محرك المستندات غير جاهز — حدّث الصفحة.', 'Document engine not ready — refresh.')); return; }
    var spec = buildSpec(panel, container);
    if (kind === 'word') { var w = F.wordBytes(spec); download(w.filename, w.bytes, 'application/vnd.openxmlformats-officedocument.wordprocessingml.document'); }
    else if (kind === 'excel') {
      if (!window.HSEyeExcel) { setStatus(row, t('محرك Excel غير جاهز — حدّث الصفحة.', 'Excel engine not ready — refresh.')); return; }
      var x = F.excelBytes(spec, window.HSEyeExcel); if (x) download(x.filename, x.bytes, 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet');
    } else F.printDesigned(spec); /* PDF via system print/save */
    setStatus(row, t('تم تجهيز الملف من بياناتك الحالية داخل الخدمة.', 'File prepared from your current data inside the service.'));
  }

  function makeRow(panel, container, opts) {
    opts = opts || {};
    var row = document.createElement('div');
    row.className = 'hseye-integrated no-print row'; row.dataset.hiLang = lang();
    var html = '';
    if (!opts.noAuto) html += '<button type="button" class="small" data-hi-auto>✨ ' + t('أكمل تلقائيًا الباقي', 'Auto-complete the rest') + '</button>';
    if (!opts.noWord) html += '<button type="button" class="small alt" data-hi-word>' + t('تنزيل Word', 'Download Word') + '</button>';
    if (!opts.noExcel) html += '<button type="button" class="small alt" data-hi-excel>' + t('تنزيل Excel', 'Download Excel') + '</button>';
    if (!opts.noPdf) html += '<button type="button" class="small alt" data-hi-pdf>' + t('تنزيل PDF', 'Download PDF') + '</button>';
    html += '<p class="hi-status" data-hi-status>' +
      t('اكتب في خانات الخدمة نفسها (نوع العمل / الخطر / المكان) واضغط الإكمال التلقائي، والبرنامج يكمل باقي خاناتها. كلها قابلة للتعديل، والتنزيل Word وExcel وPDF بس.',
        'Type in the service fields themselves (work type / hazard / place) and press auto-complete; the app drafts the rest of its fields. All editable; downloads are Word, Excel and PDF only.') + '</p>';
    row.innerHTML = html;
    var auto = row.querySelector('[data-hi-auto]'); if (auto) auto.onclick = function () { autoComplete(panel, container, row); };
    var wb = row.querySelector('[data-hi-word]'); if (wb) wb.onclick = function () { exportAs(panel, container, row, 'word'); };
    var xb = row.querySelector('[data-hi-excel]'); if (xb) xb.onclick = function () { exportAs(panel, container, row, 'excel'); };
    var pb = row.querySelector('[data-hi-pdf]'); if (pb) pb.onclick = function () { exportAs(panel, container, row, 'pdf'); };
    return row;
  }
  /* Insert inside the service card, right after its heading (and after
     a native auto-complete row when the service already has one). */
  function insertRow(container, row) {
    var nativeRow = null;
    Array.prototype.slice.call(container.querySelectorAll('button')).forEach(function (b) {
      if (!nativeRow && /أكمل تلقائي|Auto-complete/.test(b.textContent)) nativeRow = b.closest('.row') || b;
    });
    if (nativeRow && nativeRow.parentNode) { nativeRow.parentNode.insertBefore(row, nativeRow.nextSibling); return; }
    var h = container.querySelector('h1,h2,h3');
    if (h && h.parentNode) { h.parentNode.insertBefore(row, h.nextSibling); return; }
    container.insertBefore(row, container.firstChild);
  }

  function containersFor(panel) {
    var name = panel.dataset.panel;
    if (name === 'overview' || name === 'aisettings' || name === 'licence' || name === 'pinsettings') return [];
    if (name === 'report') {
      var entry = document.getElementById('repEntry');
      /* Word + PDF already sit in the report's own action row; add the
         integrated auto-complete + Excel inside the entry itself. */
      return entry ? [{ el: entry, opts: {}, append: true }] : [];
    }
    if (name === 'inspect') {
      return Array.prototype.slice.call(panel.querySelectorAll('#cats > .cat-card')).map(function (c) {
        return { el: c, opts: {}, append: true };
      });
    }
    if (name === 'modules') {
      var root = document.getElementById('modulesRoot');
      if (!root) return [];
      var cards = Array.prototype.slice.call(root.querySelectorAll(':scope > .card')).filter(function (c) {
        if (c.classList.contains('form-options-card')) return false;
        if (c.querySelector('#extrasHome,#ownFormHome')) return false;
        return fields(c).length > 0;
      });
      /* One integrated row in the service's entry card; it reads and
         completes the whole service. Menu/home cards get nothing. */
      if (!cards.length) return [];
      var hasNative = Array.prototype.slice.call(root.querySelectorAll('button')).some(function (b) {
        return /أكمل تلقائي|Auto-complete/.test(b.textContent);
      });
      return [{ el: cards[0], opts: { noAuto: hasNative } }];
    }
    if (name === 'camera') {
      var notes = document.getElementById('notes');
      var card = notes ? notes.closest('.card') : null;
      return card ? [{ el: card, opts: {}, append: true }] : [];
    }
    if (name === 'actions') {
      var acard = panel.querySelector(':scope > .card');
      return acard ? [{ el: acard, opts: {}, append: true }] : [];
    }
    return Array.prototype.slice.call(panel.querySelectorAll(':scope > .card')).filter(function (c) {
      return fields(c).length > 0;
    }).map(function (c) { return { el: c, opts: {} }; });
  }

  function wire() {
    /* Remove the old standalone v87 card wherever it still sits. */
    document.querySelectorAll('.hseye-universal').forEach(function (n) { n.remove(); });
    var panel = activePanel(); if (!panel) return;
    panel.querySelectorAll('.hseye-integrated').forEach(function (n) { if (n.dataset.hiLang !== lang()) n.remove(); });
    containersFor(panel).forEach(function (c) {
      if (c.el.querySelector(':scope > .hseye-integrated') || c.el.querySelector('.hseye-integrated')) return;
      var row = makeRow(panel, c.el, c.opts);
      if (c.append) c.el.appendChild(row); else insertRow(c.el, row);
    });
  }

  var timer = null;
  var mo = new MutationObserver(function () { clearTimeout(timer); timer = setTimeout(wire, 60); });
  document.addEventListener('DOMContentLoaded', function () {
    wire(); mo.observe(document.body, { childList: true, subtree: true, attributes: true, attributeFilter: ['class'] });
  });
  window.HSEyeUniversal = { wire: wire, buildSpec: buildSpec, deriveMain: deriveMain };
})();
