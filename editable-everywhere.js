/* HSEye — engineer can enter AND edit data everywhere (owner 2026-12-30).
   1) Actions records + correction items: تعديل button, inline form, save
      updates the SAME record in the store (no duplicate, photos/hashes kept).
   2) Designed document preview: text cells are tap-to-edit; print/PDF uses
      the edited preview (intl-forms checks data-hseye-edited). Word/Excel
      downloads are unprotected editable files built from the form fields. */
(function () {
  'use strict';
  var LS = 'safety-inspection-v2';
  function lang() { return localStorage.getItem('safety-inspection-lang') === 'en' ? 'en' : 'ar'; }
  function t(ar, en) { return lang() === 'en' ? en : ar; }
  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
  function store() { try { return JSON.parse(localStorage.getItem(LS) || '{}'); } catch (e) { return {}; } }
  function saveStore(d) { localStorage.setItem(LS, JSON.stringify(d)); if (window.HSEyeReloadStore) window.HSEyeReloadStore(); if (window.showPanel) window.showPanel('actions'); }

  var CSS = '.hseye-edit-box{border:2px dashed #f97316;border-radius:12px;padding:10px;margin-top:8px;background:#fff7ed}' +
    '.hseye-edit-box label{display:block;font-weight:700;margin:8px 0 4px}' +
    '.hseye-edit-box textarea,.hseye-edit-box input,.hseye-edit-box select{width:100%;box-sizing:border-box;padding:10px;border:1px solid #cbd5e1;border-radius:10px;font:inherit}' +
    '.ifx [contenteditable="true"]:focus{outline:2px dashed #f97316;outline-offset:2px;background:#fff7ed}' +
    '.hseye-edit-note{border:1px dashed #f97316;background:#fff7ed;border-radius:10px;padding:8px 10px;margin:8px 0;font-size:14px}';
  var st = document.createElement('style'); st.textContent = CSS; document.head.appendChild(st);

  /* ---------- 1) Actions: edit record / correction item ---------- */
  function field(label, inner) { return '<label>' + esc(label) + '</label>' + inner; }
  function openRecordEditor(card, rec) {
    if (card.querySelector('.hseye-edit-box')) { card.querySelector('.hseye-edit-box').remove(); return; }
    var due = rec.dueAt ? String(rec.dueAt).slice(0, 10) : '';
    var box = document.createElement('div'); box.className = 'hseye-edit-box no-print';
    box.innerHTML =
      field(t('وصف الملاحظة / الخطر', 'Observation / hazard description'), '<textarea rows="3" data-ee="description">' + esc(rec.description) + '</textarea>') +
      field(t('المسؤول', 'Responsible person'), '<input data-ee="owner" value="' + esc(rec.owner) + '">') +
      field(t('المكان', 'Place'), '<input data-ee="place" value="' + esc(rec.place) + '">') +
      field(t('نوع الخطر', 'Hazard type'), '<input data-ee="hazardType" value="' + esc(rec.hazardType) + '">') +
      field(t('الشدة', 'Severity'), '<select data-ee="severity">' + ['عالية', 'متوسطة', 'منخفضة'].map(function (s) {
        var en = { 'عالية': 'High', 'متوسطة': 'Medium', 'منخفضة': 'Low' }[s];
        return '<option value="' + s + '"' + (rec.severity === s ? ' selected' : '') + '>' + t(s, en) + '</option>';
      }).join('') + '</select>') +
      field(t('الموعد النهائي', 'Due date'), '<input type="date" data-ee="due" value="' + esc(due) + '">') +
      '<p class="note">' + t('التعديل يحفظ على نفس السجل بنفس رقمه وصوره — لا نسخة مكررة.', 'Edits save onto the same record, same number and photos — no duplicate.') + '</p>' +
      '<div class="row"><button type="button" class="small" data-ee-save>' + t('حفظ التعديل', 'Save edit') + '</button>' +
      '<button type="button" class="small alt" data-ee-cancel>' + t('إلغاء', 'Cancel') + '</button></div>';
    card.appendChild(box);
    box.querySelector('[data-ee-cancel]').onclick = function () { box.remove(); };
    box.querySelector('[data-ee-save]').onclick = function () {
      var get = function (n) { return box.querySelector('[data-ee="' + n + '"]').value.trim(); };
      if (!get('description')) { alert(t('اكتب وصف الملاحظة قبل الحفظ.', 'Write the description before saving.')); return; }
      var d = store(); var list = Array.isArray(d.records) ? d.records : [];
      var i = list.findIndex(function (x) { return x.id === rec.id; });
      if (i < 0) { alert(t('السجل غير موجود — حدّث الصفحة.', 'Record not found — refresh.')); return; }
      list[i].description = get('description'); list[i].owner = get('owner');
      list[i].place = get('place'); list[i].hazardType = get('hazardType');
      list[i].severity = get('severity');
      list[i].dueAt = get('due') ? new Date(get('due') + 'T23:59:59').toISOString() : null;
      list[i].editedAt = new Date().toISOString();
      if (list[i].status !== 'مغلقة') {
        var overdue = list[i].dueAt && new Date(list[i].dueAt) < new Date();
        if (overdue) list[i].status = 'متأخرة';
        else if (list[i].status === 'متأخرة') list[i].status = 'مفتوحة';
      }
      d.records = list; saveStore(d);
    };
    box.scrollIntoView({ behavior: 'smooth', block: 'center' });
  }
  function openCorrEditor(card, key, act) {
    if (card.querySelector('.hseye-edit-box')) { card.querySelector('.hseye-edit-box').remove(); return; }
    var box = document.createElement('div'); box.className = 'hseye-edit-box no-print';
    box.innerHTML =
      field(t('الإجراء التصحيحي', 'Corrective action'), '<textarea rows="3" data-ee="action">' + esc(act.action) + '</textarea>') +
      field(t('المسؤول', 'Responsible person'), '<input data-ee="owner" value="' + esc(act.owner) + '">') +
      field(t('الموعد النهائي', 'Due date'), '<input type="date" data-ee="due" value="' + esc(act.due) + '">') +
      '<div class="row"><button type="button" class="small" data-ee-save>' + t('حفظ التعديل', 'Save edit') + '</button>' +
      '<button type="button" class="small alt" data-ee-cancel>' + t('إلغاء', 'Cancel') + '</button></div>';
    card.appendChild(box);
    box.querySelector('[data-ee-cancel]').onclick = function () { box.remove(); };
    box.querySelector('[data-ee-save]').onclick = function () {
      var get = function (n) { return box.querySelector('[data-ee="' + n + '"]').value.trim(); };
      var d = store(); d.actions = d.actions || {};
      var cur = d.actions[key] || {};
      cur.action = get('action'); cur.owner = get('owner'); cur.due = get('due');
      cur.editedAt = new Date().toISOString();
      d.actions[key] = cur; saveStore(d);
    };
    box.scrollIntoView({ behavior: 'smooth', block: 'center' });
  }
  function wireActions() {
    var list = document.getElementById('actList'); if (!list) return;
    var d = store(); var records = Array.isArray(d.records) ? d.records : [];
    list.querySelectorAll('.rec-card').forEach(function (card) {
      if (card.querySelector('[data-ee-edit]')) return;
      var id = (card.id || '').replace(/^rec-/, '');
      var rec = records.find(function (x) { return x.id === id; });
      if (!rec) return;
      var row = card.querySelector('.row.no-print');
      if (!row) { row = document.createElement('div'); row.className = 'row no-print'; card.appendChild(row); }
      var b = document.createElement('button'); b.type = 'button'; b.className = 'small alt';
      b.setAttribute('data-ee-edit', '1'); b.textContent = '✎ ' + t('تعديل البيانات', 'Edit data');
      b.onclick = function () { openRecordEditor(card, rec); };
      row.insertBefore(b, row.firstChild);
    });
    /* correction items: match by order against documented actions in store */
    var acts = d.actions || {}; var keys = Object.keys(acts);
    list.querySelectorAll('.corr-item').forEach(function (card) {
      if (card.querySelector('[data-ee-edit]')) return;
      var txt = card.textContent;
      var key = keys.find(function (k) { var a = acts[k] || {}; return a.action && txt.indexOf(a.action) >= 0; });
      if (!key) return;
      var row = card.querySelector('.row.no-print'); if (!row) return;
      var b = document.createElement('button'); b.type = 'button'; b.className = 'small alt';
      b.setAttribute('data-ee-edit', '1'); b.textContent = '✎ ' + t('تعديل البيانات', 'Edit data');
      b.onclick = function () { openCorrEditor(card, key, acts[key]); };
      row.insertBefore(b, row.firstChild);
    });
  }

  /* ---------- 2) Designed preview: tap-to-edit text ---------- */
  function wirePreview() {
    document.querySelectorAll('#modFormDoc .ifx, #reportStyled .ifx, .ifx-wrap .ifx').forEach(function (doc) {
      if (doc.dataset.eeWired) return; doc.dataset.eeWired = '1';
      doc.querySelectorAll('td, th, p, h1, h2, h3, li, .ifx-title, .ifx-sub').forEach(function (el) {
        if (el.querySelector('img, table')) return;
        el.setAttribute('contenteditable', 'true');
        el.setAttribute('spellcheck', 'false');
        el.addEventListener('input', function () { doc.dataset.hseyeEdited = '1'; });
      });
      var note = document.createElement('p');
      note.className = 'hseye-edit-note no-print';
      note.textContent = t('المستند مش مقفول: اضغط أي نص جوّه وعدّله، والطباعة / PDF تطلع بتعديلك. وملف Word وExcel اللي ينزل تقدر تعدل عليه في برنامجه.',
        'Not locked: tap any text inside and edit it; Print / PDF uses your edit. Downloaded Word/Excel files are editable in their apps.');
      doc.parentNode.insertBefore(note, doc);
    });
  }

  function wire() { try { wireActions(); } catch (e) {} try { wirePreview(); } catch (e) {} }
  var timer = null;
  var mo = new MutationObserver(function () { clearTimeout(timer); timer = setTimeout(wire, 250); });
  document.addEventListener('DOMContentLoaded', function () {
    wire();
    mo.observe(document.body, { childList: true, subtree: true });
  });
  window.HSEyeEditable = { wire: wire };
})();
