/* HSEye universal service bar (owner 2026-12-30): EVERY menu item, list,
   report, service, section, unit and document is open for engineer entry
   and editing. Engineer writes the main data in a few words, presses
   auto-complete, the app drafts the rest into the SAME editable fields
   (never overwriting what he typed, never auto-ticking safety
   confirmations), then downloads Word (.docx) / Excel (.xlsx) /
   PDF (print/save) built from the actual entered data. */
(function () {
  'use strict';
  function lang() { return localStorage.getItem('safety-inspection-lang') === 'en' ? 'en' : 'ar'; }
  function t(ar, en) { return lang() === 'en' ? en : ar; }
  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
  function clean(s) { return String(s == null ? '' : s).trim(); }
  function today() { return new Date().toISOString().slice(0, 10); }
  function plusDays(n) { var d = new Date(); d.setDate(d.getDate() + n); return d.toISOString().slice(0, 10); }

  var CSS = '.hseye-universal{display:block!important;border:2px solid #22c55e;border-radius:14px;padding:10px;margin:10px 0;background:#f0fdf4}' +
    '.hseye-universal h3{margin:0 0 6px;font-size:16px}' +
    '.hseye-universal label{display:block;font-weight:700;margin:6px 0 4px}' +
    '.hseye-universal textarea{width:100%;box-sizing:border-box;padding:10px;border:1px solid #cbd5e1;border-radius:10px;font:inherit}' +
    '.hseye-universal .row{display:flex;flex-wrap:wrap;gap:8px;margin-top:8px}';
  var st = document.createElement('style'); st.textContent = CSS; document.head.appendChild(st);

  function activePanel() { return document.querySelector('.panel.active'); }
  function panelTitle(panel) {
    var hs = panel.querySelectorAll('h1,h2');
    for (var i = 0; i < hs.length; i++) {
      if (hs[i].closest('.hseye-universal')) continue;
      var r = hs[i].getBoundingClientRect();
      if (r.width > 0 && clean(hs[i].textContent)) return clean(hs[i].textContent).replace(/\s+/g, ' ');
    }
    var item = document.querySelector('.ds-item.active,.ds-item[aria-current="true"]');
    return item ? clean(item.textContent).replace(/\s+/g, ' ') : t('عين السلامة', 'HSEye');
  }
  function storeKey(panel) { return 'hseye-universal-main:' + panel.dataset.panel + ':' + panelTitle(panel); }

  function fieldLabel(panel, el) {
    var lab = '';
    if (el.id) { var ls = panel.querySelectorAll('label[for]'); for (var i = 0; i < ls.length; i++) if (ls[i].htmlFor === el.id) { lab = clean(ls[i].textContent); break; } }
    if (!lab) { var c = el.closest('label'); if (c) lab = clean(c.textContent); }
    if (!lab) lab = clean(el.getAttribute('aria-label') || el.placeholder || el.name || el.id || '');
    return (lab + ' ' + (el.id || '') + ' ' + (el.name || '') + ' ' + (el.placeholder || '')).replace(/\s+/g, ' ').slice(0, 140);
  }
  function fields(panel) {
    return Array.prototype.slice.call(panel.querySelectorAll('input,textarea,select')).filter(function (el) {
      if (el.closest('.hseye-universal')) return false;
      var type = (el.type || '').toLowerCase();
      if (['file', 'password', 'hidden', 'button', 'submit', 'reset', 'image'].indexOf(type) >= 0) return false;
      var id = (el.id || '') + ' ' + (el.name || '');
      if (/pin|password|apikey|api-key|api_key|token|licence|license|activation/i.test(id)) return false;
      return true;
    });
  }
  function fieldValue(el) {
    var type = (el.type || '').toLowerCase();
    if (type === 'checkbox' || type === 'radio') return el.checked ? t('مختار', 'Selected') : '';
    if (el.tagName === 'SELECT') { var o = el.options[el.selectedIndex]; return o ? clean(o.textContent) : ''; }
    return clean(el.value);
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
    if (has('موقع', 'مكان', 'location', 'place', 'site', 'منطقة', 'area', 'تخزين', 'storage', 'cloc')) return main;
    if (has('عمل', 'مهمة', 'نشاط', 'work', 'task', 'activity', 'job', 'وصف', 'description', 'ملاحظة', 'note', 'عنوان', 'title', 'اسم', 'name', 'مادة', 'chemical', 'cname', 'مفتش', 'inspector', 'site')) return main;
    if (has('طوارئ', 'emergency')) return t('إيقاف وتأمين وإسعاف واتصال طوارئ وإبلاغ المشرف ومدير السلامة.', 'Stop, make safe, first aid, emergency call, notify supervisor and safety manager.');
    if (has('مراجع', 'reference', 'معيار', 'standard')) return t('أكّد النص الرسمي الحالي ونموذج الجهة/العميل الملزم قبل الاعتماد.', 'Confirm the current official text and binding authority/client form before approval.');
    return '';
  }

  function autoComplete(panel, bar) {
    var main = clean(bar.querySelector('[data-hu-main]').value);
    var status = bar.querySelector('[data-hu-status]');
    if (!main) { status.textContent = t('اكتب البيانات الرئيسية أولًا بكلمات قليلة: نوع العمل أو الخطر أو المكان.', 'Write the main data first in a few words: work type, hazard or place.'); return; }
    /* Native module/document auto-complete first (risk/JSA/PTW/docs). */
    var native = Array.prototype.slice.call(panel.querySelectorAll('button')).filter(function (b) {
      return !b.closest('.hseye-universal') && /أكمل تلقائي|Auto-complete/.test(b.textContent);
    })[0];
    if (native) native.click();
    setTimeout(function () {
      var sug = window.HSEyeAutoComplete ? window.HSEyeAutoComplete.suggest(main, lang()) : null;
      var filled = 0;
      if (sug) fields(panel).forEach(function (el) {
        var type = (el.type || '').toLowerCase();
        if (type === 'checkbox' || type === 'radio') return; /* never auto-tick confirmations */
        if (clean(el.value)) return; /* never overwrite the engineer */
        var v = suggestionFor(fieldLabel(panel, el), main, sug);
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
      var liveBar = panel.querySelector('.hseye-universal');
      if (liveBar) liveBar.querySelector('[data-hu-status]').textContent =
        t('اكتمل تلقائيًا: ', 'Auto-completed: ') + filled + t(' خانة مقترحة قابلة للتعديل — راجعها وأكّدها ميدانيًا قبل الحفظ أو التنزيل. كلامك المكتوب لم يتغير.',
          ' editable suggested fields — review and confirm on site before saving or downloading. Your typed words were not changed.');
    }, native ? 350 : 0);
  }

  function buildSpec(panel, bar) {
    var main = clean(bar.querySelector('[data-hu-main]').value);
    var pairs = [];
    if (main) pairs.push({ label: t('البيانات الرئيسية', 'Main data'), value: main, wide: true });
    var seen = {};
    fields(panel).forEach(function (el) {
      var v = fieldValue(el); if (!v) return;
      var lab = fieldLabel(panel, el) || t('بيان', 'Field');
      var key = lab + '=' + v; if (seen[key]) return; seen[key] = 1;
      pairs.push({ label: lab, value: v, wide: v.length > 60 });
    });
    var notes = [];
    panel.querySelectorAll('pre').forEach(function (pre) {
      if (pre.closest('.hseye-universal')) return;
      var tx = clean(pre.textContent); if (tx.length > 40) notes.push(tx.slice(0, 4000));
    });
    var sections = [{ type: 'fields', title: t('بيانات المهندس المدخلة والمعدلة', 'Engineer entered / edited data'), pairs: pairs.length ? pairs : [{ label: t('الحالة', 'Status'), value: t('لا بيانات مدخلة بعد — اكتب البيانات الرئيسية واضغط الإكمال التلقائي.', 'No data entered yet — write the main data and press auto-complete.') }] }];
    if (notes.length) sections.push({ type: 'fields', title: t('تقرير الخدمة', 'Service report'), pairs: notes.slice(0, 3).map(function (n, i) { return { label: t('نص', 'Text') + ' ' + (i + 1), value: n, wide: true }; }) });
    return { lang: lang(), kind: 'report', id: panel.dataset.panel || 'service', title: panelTitle(panel), sections: sections,
      meta: { dateISO: today(), demo: false } };
  }
  function download(name, bytes, type) {
    var a = document.createElement('a');
    a.href = URL.createObjectURL(new Blob([bytes], { type: type })); a.download = name;
    document.body.appendChild(a); a.click();
    setTimeout(function () { URL.revokeObjectURL(a.href); a.remove(); }, 600);
  }
  function exportAs(panel, bar, kind) {
    var F = window.HSEyeIntlForms, status = bar.querySelector('[data-hu-status]');
    if (!F) { status.textContent = t('محرك المستندات غير جاهز — حدّث الصفحة.', 'Document engine not ready — refresh.'); return; }
    var spec = buildSpec(panel, bar);
    if (kind === 'word') { var w = F.wordBytes(spec); download(w.filename, w.bytes, 'application/vnd.openxmlformats-officedocument.wordprocessingml.document'); }
    else if (kind === 'excel') {
      if (!window.HSEyeExcel) { status.textContent = t('محرك Excel غير جاهز — حدّث الصفحة.', 'Excel engine not ready — refresh.'); return; }
      var x = F.excelBytes(spec, window.HSEyeExcel); if (x) download(x.filename, x.bytes, 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet');
    } else F.printDesigned(spec); /* PDF via system print/save */
    status.textContent = t('تم تجهيز الملف من بياناتك الحالية القابلة للتعديل.', 'File prepared from your current editable data.');
  }

  function wire() {
    var panel = activePanel(); if (!panel) return;
    var existing = panel.querySelector(':scope > .hseye-universal');
    if (existing) { existing.classList.remove('sp-hide');
      if (existing.dataset.huTitle !== panelTitle(panel)) {
        existing.dataset.huTitle = panelTitle(panel);
        existing.querySelector('[data-hu-main]').value = localStorage.getItem(storeKey(panel)) || '';
      }
      return;
    }
    var bar = document.createElement('div');
    bar.className = 'hseye-universal no-print';
    bar.dataset.huTitle = panelTitle(panel);
    bar.innerHTML = '<h3>' + t('إدخال وتعديل وإكمال وتنزيل — كل خدمة مفتوحة', 'Enter, edit, auto-complete, download — every service open') + '</h3>' +
      '<label>' + t('البيانات الرئيسية بكلمات قليلة: نوع العمل / الخطر / المكان', 'Main data in a few words: work type / hazard / place') + '</label>' +
      '<textarea rows="2" data-hu-main placeholder="' + esc(t('مثال: تركيب سقالة في الطابق الثالث', 'Example: scaffold erection on third floor')) + '">' +
      esc(localStorage.getItem(storeKey(panel)) || '') + '</textarea>' +
      '<div class="row">' +
      '<button type="button" class="small" data-hu-auto>✨ ' + t('أكمل تلقائيًا الباقي', 'Auto-complete the rest') + '</button>' +
      '<button type="button" class="small alt" data-hu-word>' + t('تنزيل Word', 'Download Word') + '</button>' +
      '<button type="button" class="small alt" data-hu-excel>' + t('تنزيل Excel', 'Download Excel') + '</button>' +
      '<button type="button" class="small alt" data-hu-pdf>' + t('تنزيل PDF', 'Download PDF') + '</button></div>' +
      '<p class="note" data-hu-status>' + t('كل الخانات تحت مفتوحة للإدخال والتعديل، والمقترحات التلقائية قابلة للتعديل ولا تغيّر كلامك. التنزيل Word وExcel وPDF بس.',
        'Every field below is open for entry and editing; auto-suggestions are editable and never change your words. Downloads are Word, Excel and PDF only.') + '</p>';
    panel.insertBefore(bar, panel.firstChild);
    bar.querySelector('[data-hu-main]').addEventListener('input', function (e) { localStorage.setItem(storeKey(panel), e.target.value); });
    bar.querySelector('[data-hu-auto]').onclick = function () { autoComplete(panel, bar); };
    bar.querySelector('[data-hu-word]').onclick = function () { exportAs(panel, bar, 'word'); };
    bar.querySelector('[data-hu-excel]').onclick = function () { exportAs(panel, bar, 'excel'); };
    bar.querySelector('[data-hu-pdf]').onclick = function () { exportAs(panel, bar, 'pdf'); };
  }

  var timer = null;
  var mo = new MutationObserver(function () { clearTimeout(timer); timer = setTimeout(wire, 60); });
  document.addEventListener('DOMContentLoaded', function () {
    wire(); mo.observe(document.body, { childList: true, subtree: true, attributes: true, attributeFilter: ['class'] });
  });
  window.HSEyeUniversal = { wire: wire, buildSpec: buildSpec };
})();
