/* HSEye — نموذج الكاميرا المرجعي (Camera reference model) — 2026-12-29, unpublished.
   يُركَّب أعلى panel[data-panel="camera"] عند إضافة <script src="camera-model.js"> مركزيًا.
   هاتف: عمود واحد، صفر لفّ أفقي، زر حفظ برتقالي كبير لاصق فوق الشريط السفلي.
   كمبيوتر (>=900px): عمودان — الصورة المختومة | الملاحظة والمصفوفة والمسؤول والمهلة.

   التوافق مع التطبيق الحالي (مفحوص من index.html + inspection-logic.js):
   - السجل يُبنى بـ InspectionLogic.createRecordFromFinding إن وُجد (نفس schema تمامًا:
     id/kind/type/description/severity/itemKey/itemText/itemTextEn/category/categoryEn/
     owner/frameId/frameHash/source/createdAt/dueAt/status/escalated/closedAt/
     afterFrameId/afterFrameHash) ثم تُضاف حقول زائدة فقط: risk{likelihood,severity,score,band}
     و gps{lat,lng,accuracy,status,context} و photoStorage و capturedAtISO.
     الحقول الزائدة تبقى كما هي عند حفظ التطبيق الرئيسي (records تُحفظ حرفيًا).
   - الصورة في IndexedDB بنفس أسلوب frames: قاعدة 'safety-inspection-v3'، مخزن 'frames'،
     قيمة {id,blob}، وميتا في localStorage 'safety-inspection-frames' بنفس شكل عناصر frames
     {id,capturedAtISO,source:'photo',videoOffsetSec:0,lat,lng,accuracy,hash}، فتظهر في
     شبكة اللقطات وصورة السجل المصغّرة بعد إعادة التحميل.
   - إن فشل IndexedDB: dataURL مضغوطة داخل السجل (photoDataUrl) مع إعلان صريح في الواجهة
     والسجل photoStorage:'dataurl-fallback' — الصورة عندئذ لا تظهر في شبكة اللقطات الحالية.
   - السجل يُكتب بقراءة-تعديل-كتابة على localStorage 'safety-inspection-v2' مع الحفاظ على
     كل مفاتيحه الأخرى، ثم تحقق بإعادة القراءة. تنبيه صادق: التطبيق الرئيسي يحتفظ بـrecords
     في الذاكرة، وأي حفظ لاحق منه قبل إعادة التحميل قد يدهس هذا السجل؛ لذلك زر النجاح
     الأساسي يعيد التحميل ويفتح «الإجراءات» على السجل نفسه.
   - حد النسخة التجريبية يُحترم عبر window.HSEyeTierFeatures().recordLimit إن وُجد.

   صدق الختم: وقت الالتقاط المباشر = الآن؛ الصورة المختارة من الجهاز يُختم بتاريخ ملفها
   (lastModified) ويُوسم «صورة مختارة»، والموقع عندها «موقع التوثيق» الحالي لا موقع الصورة.
   GPS مرفوض/منتهي/غير مدعوم = «غير متاح» على الختم والسجل، بلا أي إحداثيات مخترعة. */
(function (root, factory) {
  'use strict';
  var api = factory();
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  if (root) root.HSEyeCameraModel = api;
  if (typeof document !== 'undefined' && document.querySelector) api.mount();
})(typeof self !== 'undefined' ? self : (typeof window !== 'undefined' ? window : null), function () {
  'use strict';

  /* ================= منطق نقي قابل للاختبار ================= */
  var LS_KEY = 'safety-inspection-v2';
  var FRAMES_LS = 'safety-inspection-frames';
  var IDB_NAME = 'safety-inspection-v3';
  var IDB_STORE = 'frames';

  var LIKELIHOOD = [
    { v: 1, ar: 'نادر', en: 'Rare' }, { v: 2, ar: 'غير محتمل', en: 'Unlikely' },
    { v: 3, ar: 'ممكن', en: 'Possible' }, { v: 4, ar: 'محتمل', en: 'Likely' },
    { v: 5, ar: 'شبه مؤكد', en: 'Almost certain' }];
  var SEVERITY_AXIS = [
    { v: 1, ar: 'طفيفة', en: 'Negligible' }, { v: 2, ar: 'بسيطة', en: 'Minor' },
    { v: 3, ar: 'متوسطة', en: 'Moderate' }, { v: 4, ar: 'جسيمة', en: 'Major' },
    { v: 5, ar: 'كارثية', en: 'Catastrophic' }];

  function clamp15(n) { n = parseInt(n, 10); return (n >= 1 && n <= 5) ? n : null; }
  function score(l, s) { l = clamp15(l); s = clamp15(s); return (l && s) ? l * s : null; }
  /* نفس نطاقات risk-assessment-logic: 1-4 منخفض، 5-9 متوسط، 10-16 عالٍ، 17-25 قصوى */
  function band(n, lang) {
    var en = lang === 'en';
    if (n == null || !(n >= 1 && n <= 25)) return { key: 'none', label: en ? 'Not scored' : 'غير مقيّمة', color: '#e8eef2', ink: '#33475b' };
    if (n <= 4) return { key: 'low', label: en ? 'Low' : 'منخفض', color: '#bbf7d0', ink: '#14532d' };
    if (n <= 9) return { key: 'medium', label: en ? 'Medium' : 'متوسط', color: '#fde68a', ink: '#713f12' };
    if (n <= 16) return { key: 'high', label: en ? 'High' : 'عالٍ', color: '#fdba74', ink: '#7c2d12' };
    return { key: 'extreme', label: en ? 'Extreme' : 'قصوى', color: '#fca5a5', ink: '#7f1d1d' };
  }
  /* severity في schema السجل ثلاثية فقط (عالية/متوسطة/منخفضة) — تُشتق من درجة المصفوفة */
  function severityForScore(n) { return n == null ? 'متوسطة' : (n >= 10 ? 'عالية' : (n >= 5 ? 'متوسطة' : 'منخفضة')); }
  /* الدرجة القصوى 17-25 = مخالفة فورية، غيرها ملاحظة بمهلة — نفس معنى النوعين في التطبيق */
  function typeForScore(n) { return (n != null && n >= 17) ? 'مخالفة' : 'ملاحظة'; }
  function suggestedDueDays(n) { return n == null ? 3 : (n >= 17 ? 0 : (n >= 10 ? 1 : (n >= 5 ? 3 : 7))); }
  function dueISOFromDateInput(dateStr) {
    if (!/^\d{4}-\d{2}-\d{2}$/.test(String(dateStr || ''))) return null;
    var d = new Date(dateStr + 'T23:59:59'); /* نهاية اليوم المحلي */
    return isNaN(d) ? null : d.toISOString();
  }
  function dateInputPlusDays(days, base) {
    var d = base ? new Date(base) : new Date();
    d.setDate(d.getDate() + (parseInt(days, 10) || 0));
    var p = function (x) { return String(x).padStart(2, '0'); };
    return d.getFullYear() + '-' + p(d.getMonth() + 1) + '-' + p(d.getDate());
  }
  function fmtDT(iso) {
    if (!iso) return '—';
    var d = new Date(iso); if (isNaN(d)) return String(iso);
    var p = function (x) { return String(x).padStart(2, '0'); };
    return d.getFullYear() + '-' + p(d.getMonth() + 1) + '-' + p(d.getDate()) + ' ' +
      p(d.getHours()) + ':' + p(d.getMinutes()) + ':' + p(d.getSeconds());
  }
  /* سطور الختم المرسوم على الصورة — صادقة في الوقت والموقع ومصدر الصورة */
  function stampLines(opts, lang) {
    opts = opts || {}; var en = lang === 'en';
    var lines = [];
    lines.push((en ? 'HSEye — documented capture' : 'توثيق عين السلامة HSEye') + ' — ' + fmtDT(opts.capturedAtISO));
    var loc = opts.loc;
    var locLabel = opts.source === 'gallery'
      ? (en ? 'Documentation location' : 'موقع التوثيق')
      : (en ? 'Location' : 'الموقع');
    lines.push(loc && loc.lat != null
      ? locLabel + ': ' + Number(loc.lat).toFixed(6) + ', ' + Number(loc.lng).toFixed(6) +
        (loc.accuracy != null ? ' (±' + Math.round(loc.accuracy) + 'm)' : '')
      : locLabel + ': ' + (en ? 'Unavailable' : 'غير متاح'));
    var tail = [];
    if (opts.source === 'gallery') tail.push(en ? 'Chosen photo (file date)' : 'صورة مختارة (تاريخ الملف)');
    else if (opts.source === 'capture') tail.push(en ? 'Live capture' : 'التقاط مباشر');
    var sc = score(opts.likelihood, opts.severity);
    if (sc != null) tail.push((en ? 'Risk ' : 'المخاطر ') + sc + ' — ' + band(sc, lang).label +
      ' (' + opts.likelihood + '×' + opts.severity + ')');
    if (tail.length) lines.push(tail.join(' · '));
    return lines;
  }
  function validate(state) {
    state = state || {}; var errors = [];
    if (!state.hasPhoto) errors.push('photo');
    if (!String(state.note || '').trim()) errors.push('note');
    if (score(state.likelihood, state.severity) == null) errors.push('risk');
    if (!String(state.owner || '').trim()) errors.push('owner');
    if (!dueISOFromDateInput(state.due)) errors.push('due');
    return { ok: !errors.length, errors: errors };
  }
  /* بناء السجل: createRecordFromFinding إن توفرت، وإلا بناء مطابق للـschema حرفيًا */
  function buildRecord(input, logic) {
    input = input || {};
    var sc = score(input.likelihood, input.severity);
    var createdAt = input.createdAt || new Date().toISOString();
    var finding = { type: typeForScore(sc), description: String(input.note || '').trim(), severity: severityForScore(sc), itemKey: null };
    var ctx = { id: input.id, createdAt: createdAt, owner: String(input.owner || '').trim(),
      frameId: input.frameId || null, frameHash: input.frameHash || null, source: 'manual' };
    var rec;
    if (logic && typeof logic.createRecordFromFinding === 'function') {
      rec = logic.createRecordFromFinding(finding, ctx);
    } else {
      rec = { id: ctx.id || ('rec-' + createdAt + '-' + Math.floor(Math.random() * 1e6)),
        kind: finding.type === 'مخالفة' ? 'violation' : 'observation', type: finding.type,
        description: finding.description, severity: finding.severity,
        itemKey: null, itemText: null, itemTextEn: null, category: null, categoryEn: null,
        owner: ctx.owner, frameId: ctx.frameId, frameHash: ctx.frameHash, source: 'manual',
        createdAt: createdAt, dueAt: null, status: 'مفتوحة', escalated: false,
        closedAt: null, afterFrameId: null, afterFrameHash: null };
    }
    /* مهلة المستخدم الصريحة تسود دائمًا (حتى للمخالفة التي dueAt لها null افتراضيًا) */
    var due = dueISOFromDateInput(input.due);
    if (due) rec.dueAt = due;
    rec.place = String(input.place || '').trim();
    rec.hazardType = String(input.hazardType || '').trim();
    rec.hazardTypeEn = String(input.hazardTypeEn || '').trim();
    rec.risk = { likelihood: clamp15(input.likelihood), severity: clamp15(input.severity),
      score: sc, band: band(sc, 'ar').key };
    rec.gps = input.loc && input.loc.lat != null
      ? { lat: input.loc.lat, lng: input.loc.lng, accuracy: input.loc.accuracy != null ? input.loc.accuracy : null,
          status: 'available', context: input.source === 'gallery' ? 'documentation' : 'capture' }
      : { lat: null, lng: null, accuracy: null, status: input.gpsStatus || 'unavailable',
          context: input.source === 'gallery' ? 'documentation' : 'capture' };
    rec.capturedAtISO = input.capturedAtISO || createdAt;
    rec.photoSource = input.source || 'capture';
    rec.photoStorage = input.photoStorage || 'indexeddb';
    if (input.photoDataUrl) rec.photoDataUrl = input.photoDataUrl;
    return rec;
  }
  function frameMeta(input) {
    return { id: input.frameId, capturedAtISO: input.capturedAtISO, source: 'photo', videoOffsetSec: 0,
      lat: input.loc && input.loc.lat != null ? input.loc.lat : null,
      lng: input.loc && input.loc.lat != null ? input.loc.lng : null,
      accuracy: input.loc && input.loc.accuracy != null ? input.loc.accuracy : null,
      hash: input.frameHash || null };
  }
  /* دمج نقي في كائن LS_KEY: يحافظ على كل المفاتيح، يرفض تكرار id، لا يعدّل الأصل */
  function mergeRecordIntoStore(store, rec) {
    var out = {};
    if (store && typeof store === 'object') Object.keys(store).forEach(function (k) { out[k] = store[k]; });
    var records = Array.isArray(out.records) ? out.records.slice() : [];
    if (records.some(function (r) { return r && r.id === rec.id; })) return { ok: false, error: 'duplicate', store: out };
    records.push(rec); out.records = records;
    return { ok: true, store: out, count: records.length };
  }
  function mergeFrameMeta(list, meta) {
    var out = Array.isArray(list) ? list.slice() : [];
    if (!out.some(function (f) { return f && f.id === meta.id; })) out.push(meta);
    return out;
  }

  var pure = { LS_KEY: LS_KEY, FRAMES_LS: FRAMES_LS, IDB_NAME: IDB_NAME, IDB_STORE: IDB_STORE,
    LIKELIHOOD: LIKELIHOOD, SEVERITY_AXIS: SEVERITY_AXIS, score: score, band: band,
    severityForScore: severityForScore, typeForScore: typeForScore,
    suggestedDueDays: suggestedDueDays, dueISOFromDateInput: dueISOFromDateInput,
    dateInputPlusDays: dateInputPlusDays, fmtDT: fmtDT, stampLines: stampLines,
    validate: validate, buildRecord: buildRecord, frameMeta: frameMeta,
    mergeRecordIntoStore: mergeRecordIntoStore, mergeFrameMeta: mergeFrameMeta };

  /* ================= الواجهة (متصفح فقط) ================= */
  var mounted = false;
  function mount() {
    if (mounted || typeof document === 'undefined') return;
    var panel = document.querySelector('.panel[data-panel="camera"]');
    if (!panel) return;
    mounted = true;

    function detectLang() {
      if (document.documentElement.lang === 'en' || document.documentElement.lang === 'ar')
        return document.documentElement.lang;
      try {
        var saved = localStorage.getItem('safety-inspection-lang');
        if (saved === 'en' || saved === 'ar') return saved;
        var q = new URLSearchParams(location.search).get('lang');
        if (q === 'en' || q === 'ar') return q;
      } catch (e) {}
      return 'ar';
    }
    var lang = detectLang();
    function t(ar, en) { return lang === 'en' ? en : ar; }
    function esc(s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
    function uid(p) { return p + '-' + Date.now().toString(36) + '-' +
      Math.floor(Math.random() * 1e6).toString(36); }

    var state = { hasPhoto: false, source: null, capturedAtISO: null, loc: null,
      gpsStatus: 'pending', note: '', likelihood: null, severity: null,
      owner: '', place: '', hazardType: '', due: dateInputPlusDays(3), dueDirty: false, saving: false, savedId: null };
    var originalCanvas = null;   /* الصورة قبل الختم لإعادة الختم عند تغير GPS/المخاطر */
    var previewUrl = null;

    var style = document.createElement('style');
    style.textContent =
      '.cm-card{max-width:100%;overflow:hidden}' +
      '.cm-card *{box-sizing:border-box;max-width:100%}' +
      '.cm-grid{display:grid;grid-template-columns:minmax(0,1fr);gap:14px}' +
      '@media(min-width:900px){.cm-grid{grid-template-columns:minmax(0,1fr) minmax(0,1fr);align-items:start}}' +
      '.cm-preview{border:2px dashed #b7cdc4;border-radius:12px;min-height:190px;display:flex;align-items:center;justify-content:center;text-align:center;padding:14px;background:#fbfdfc;color:#5a6b7f;overflow:hidden}' +
      '.cm-preview img{width:100%;height:auto;display:block;border-radius:8px}' +
      '.cm-preview.cm-drop{border-color:#f97316;background:#fff7ed}' +
      '.cm-btns{display:flex;gap:8px;flex-wrap:wrap;margin-top:10px}' +
      '.cm-btns button{flex:1 1 140px;border:0;border-radius:10px;padding:12px;font:inherit;font-size:15px;font-weight:800;cursor:pointer;min-height:52px;background:#0f2d5b;color:#fff}' +
      '.cm-btns button.cm-alt{background:#e4f4ed;color:#0B2144}' +
      '.cm-gps{font-size:13.5px;line-height:1.7;margin:8px 0 0;color:#33475b;overflow-wrap:anywhere}' +
      '.cm-matrix{direction:ltr;display:grid;grid-template-columns:30px repeat(5,minmax(0,1fr));gap:4px;margin-top:6px}' +
      '.cm-matrix .cm-axis{display:flex;align-items:center;justify-content:center;font-size:12px;font-weight:800;color:#5a6b7f}' +
      '.cm-cell{border:2px solid transparent;border-radius:8px;min-height:46px;font:inherit;font-size:15px;font-weight:800;cursor:pointer;padding:2px;min-width:0}' +
      '.cm-cell.cm-rowcol{border-color:rgba(15,45,91,.45)}' +
      '.cm-cell.cm-sel{border-color:#0f2d5b;box-shadow:0 0 0 2px #fff inset,0 0 0 4px #0f2d5b}' +
      '.cm-readout{margin-top:10px;border-radius:10px;padding:10px 12px;font-weight:800;font-size:15px;line-height:1.7;background:#e8eef2;color:#33475b;overflow-wrap:anywhere}' +
      '.cm-legend{display:flex;gap:6px;flex-wrap:wrap;margin-top:8px;font-size:12.5px;font-weight:700}' +
      '.cm-legend span{border-radius:99px;padding:2px 10px}' +
      '.cm-chips{display:flex;gap:6px;flex-wrap:wrap;margin-top:6px}' +
      '.cm-chips button{border:1px solid #b7cdc4;background:#fff;border-radius:99px;padding:8px 14px;font:inherit;font-size:13.5px;font-weight:700;cursor:pointer;min-height:44px}' +
      '.cm-save{position:sticky;bottom:calc(72px + env(safe-area-inset-bottom));z-index:5;width:100%;border:0;border-radius:14px;padding:16px;font:inherit;font-size:18px;font-weight:900;cursor:pointer;min-height:62px;color:#fff;background:linear-gradient(135deg,#fb923c,#f97316 55%,#ea580c);box-shadow:0 8px 20px rgba(234,88,12,.35);margin-top:14px}' +
      '.cm-save:disabled{opacity:.55;cursor:wait}' +
      '@media(min-width:900px){.cm-save{position:static}}' +
      '.cm-status{display:none;border-radius:10px;padding:11px 12px;margin-top:12px;font-size:14.5px;line-height:1.8;overflow-wrap:anywhere}' +
      '.cm-status.show{display:block}.cm-status.err{background:#fdeceb;border:1px solid #f0b8b2}' +
      '.cm-status.ok{background:#eafaf0;border:1px solid #bfe3cd}' +
      '.cm-status .cm-btns button{flex:1 1 160px}' +
      '.cm-axis-title{font-size:13px;font-weight:800;color:#5a6b7f;margin-top:10px}' +
      '@media print{.cm-card{display:none}}';
    document.head.appendChild(style);

    var card = document.createElement('div');
    card.className = 'card cm-card no-print';
    card.id = 'cameraModelCard';
    panel.insertBefore(card, panel.firstChild);

    function ownerSuggestions() {
      try {
        var d = JSON.parse(localStorage.getItem(LS_KEY) || '{}');
        var seen = {}, out = [];
        (Array.isArray(d.records) ? d.records : []).forEach(function (r) {
          var o = r && String(r.owner || '').trim();
          if (o && !seen[o]) { seen[o] = 1; out.push(o); }
        });
        return out.slice(-12);
      } catch (e) { return []; }
    }

    function render() {
      var sc = score(state.likelihood, state.severity);
      var b = band(sc, lang);
      var lik = state.likelihood ? LIKELIHOOD[state.likelihood - 1][lang] : '';
      var sev = state.severity ? SEVERITY_AXIS[state.severity - 1][lang] : '';
      var matrix = '<div class="cm-matrix" role="group" aria-label="' +
        esc(t('مصفوفة المخاطر: احتمال في شدة', 'Risk matrix: likelihood by severity')) + '">';
      matrix += '<span class="cm-axis" aria-hidden="true">L\\S</span>';
      for (var s = 1; s <= 5; s++) matrix += '<span class="cm-axis" aria-hidden="true">' + s + '</span>';
      for (var l = 5; l >= 1; l--) {
        matrix += '<span class="cm-axis" aria-hidden="true">' + l + '</span>';
        for (var s2 = 1; s2 <= 5; s2++) {
          var n = l * s2, bb = band(n, lang);
          var cls = 'cm-cell' + (state.likelihood === l && state.severity === s2 ? ' cm-sel'
            : (state.likelihood === l || state.severity === s2) ? ' cm-rowcol' : '');
          matrix += '<button type="button" class="' + cls + '" data-cm-l="' + l + '" data-cm-s="' + s2 +
            '" style="background:' + bb.color + ';color:' + bb.ink + '" aria-pressed="' +
            (state.likelihood === l && state.severity === s2) + '" aria-label="' +
            esc(t('احتمال ', 'Likelihood ') + l + ' ' + LIKELIHOOD[l - 1][lang] +
              t('، شدة ', ', severity ') + s2 + ' ' + SEVERITY_AXIS[s2 - 1][lang] +
              t('، الدرجة ', ', score ') + n + ' ' + bb.label) + '">' + n + '</button>';
        }
      }
      matrix += '</div>';

      card.innerHTML =
        '<h2>' + esc(t('صوّر الخطر واحفظه بسجل كامل', 'Capture the hazard and save a full record')) + '</h2>' +
        '<p class="note">' + esc(t(
          'صورة مختومة بالوقت والموقع، ملاحظة، درجة مخاطر من المصفوفة، مسؤول ومهلة — ثم حفظ واحد برتقالي. يعمل على الهاتف والكمبيوتر، وكل شيء يبقى على جهازك.',
          'A time- and location-stamped photo, a note, a matrix risk score, an owner and a deadline — then one orange save. Works on phone and computer, everything stays on your device.')) + '</p>' +
        '<div class="cm-grid"><div>' +
          '<div class="cm-preview" id="cmPreview">' +
            (previewUrl ? '<img alt="' + esc(t('الصورة المختومة', 'Stamped photo')) + '" src="' + previewUrl + '">'
              : '<div>' + esc(t('لا صورة بعد — التقط أو اختر صورة، أو اسحبها هنا على الكمبيوتر.',
                  'No photo yet — capture or choose one, or drop it here on a computer.')) + '</div>') +
          '</div>' +
          '<div class="cm-btns">' +
            '<button type="button" id="cmCapture">' + esc(t('التقاط صورة', 'Capture photo')) + '</button>' +
            '<button type="button" id="cmGallery" class="cm-alt">' + esc(t('اختيار من الجهاز', 'Choose from device')) + '</button>' +
          '</div>' +
          '<input type="file" id="cmCaptureInput" accept="image/*" capture="environment" style="display:none">' +
          '<input type="file" id="cmGalleryInput" accept="image/*" style="display:none">' +
          '<p class="cm-gps" id="cmGps" aria-live="polite">' + esc(gpsText()) + '</p>' +
          '<div class="cm-btns"><button type="button" id="cmGpsBtn" class="cm-alt">' +
            esc(t('تحديث الموقع', 'Refresh location')) + '</button></div>' +
        '</div><div>' +
          '<label for="cmNote">' + esc(t('الملاحظة — ما الخطر وأين', 'Note — what is the hazard and where')) + '</label>' +
          '<textarea id="cmNote" rows="3" placeholder="' + esc(t(
            'مثال: حاجز حماية ناقص على حافة الطابق الثالث قرب السلم',
            'Example: Missing guardrail at the third-floor edge near the stairs')) + '">' + esc(state.note) + '</textarea>' +
          '<div class="cm-axis-title">' + esc(t(
            'مصفوفة المخاطر ٥×٥ — المس خلية: الصفوف احتمال (٥ أعلى) والأعمدة شدة',
            '5×5 risk matrix — tap a cell: rows are likelihood (5 at top), columns severity')) + '</div>' +
          matrix +
          '<div class="cm-readout" id="cmReadout" style="background:' + b.color + ';color:' + b.ink + '">' +
            (sc == null
              ? esc(t('لم تُختر درجة بعد — المس خلية في المصفوفة.', 'No score chosen yet — tap a matrix cell.'))
              : esc(t('الدرجة ', 'Score ') + sc + ' — ' + b.label + ' · ' +
                  t('احتمال ', 'Likelihood ') + state.likelihood + ' (' + lik + ') × ' +
                  t('شدة ', 'Severity ') + state.severity + ' (' + sev + ') · ' +
                  (typeForScore(sc) === 'مخالفة'
                    ? t('تُحفظ مخالفة فورية', 'Saved as an immediate violation')
                    : t('تُحفظ ملاحظة بمهلة', 'Saved as an observation with a deadline')))) +
          '</div>' +
          '<div class="cm-legend">' +
            [1, 5, 10, 17].map(function (n) { var bb = band(n, lang);
              return '<span style="background:' + bb.color + ';color:' + bb.ink + '">' +
                bb.label + ' ' + (n === 1 ? '1–4' : n === 5 ? '5–9' : n === 10 ? '10–16' : '17–25') + '</span>';
            }).join('') +
          '</div>' +
          '<label for="cmHazardType">' + esc(t('نوع الخطر', 'Hazard type')) + '</label>' +
          '<select id="cmHazardType">' + [['','اختر نوع الخطر','Choose hazard type'],['كهرباء','كهرباء','Electrical'],['سقوط من ارتفاع','سقوط من ارتفاع','Fall from height'],['حريق','حريق','Fire'],['معدات','معدات','Equipment'],['سلوك غير آمن','سلوك غير آمن','Unsafe act'],['أخرى','أخرى','Other']].map(function(o){return '<option value="'+esc(o[0])+'" data-en="'+esc(o[2])+'"'+(state.hazardType===o[0]?' selected':'')+'>'+esc(t(o[1],o[2]))+'</option>'}).join('') + '</select>' +
          '<label for="cmPlace">' + esc(t('مكان الخطر — المنطقة أو المعدة أو المبنى', 'Hazard place — area, equipment or building')) + '</label>' +
          '<input id="cmPlace" value="' + esc(state.place) + '" placeholder="' + esc(t('مثال: الطابق الثالث قرب السلم', 'Example: Third floor near stairs')) + '">' +
          '<label for="cmOwner">' + esc(t('المسؤول عن التصحيح', 'Owner responsible for correction')) + '</label>' +
          '<input id="cmOwner" list="cmOwners" value="' + esc(state.owner) + '" placeholder="' +
            esc(t('مثال: مشرف السقالة', 'Example: Scaffold supervisor')) + '">' +
          '<datalist id="cmOwners">' + ownerSuggestions().map(function (o) {
            return '<option value="' + esc(o) + '">'; }).join('') + '</datalist>' +
          '<label for="cmDue">' + esc(t('المهلة — تاريخ الاستحقاق', 'Deadline — due date')) + '</label>' +
          '<input id="cmDue" type="date" value="' + esc(state.due) + '">' +
          '<div class="cm-chips">' +
            [[0, 'اليوم', 'Today'], [1, 'غدًا', 'Tomorrow'], [3, 'بعد ٣ أيام', 'In 3 days'], [7, 'بعد أسبوع', 'In a week']]
              .map(function (c) { return '<button type="button" data-cm-days="' + c[0] + '">' +
                esc(t(c[1], c[2])) + '</button>'; }).join('') +
          '</div>' +
        '</div></div>' +
        '<button type="button" class="cm-save" id="cmSave"' + (state.saving ? ' disabled' : '') + '>' +
          esc(state.saving ? t('جارٍ الحفظ…', 'Saving…') : t('حفظ السجل', 'Save record')) + '</button>' +
        '<div class="cm-status" id="cmStatus" aria-live="polite"></div>';
      bind();
    }

    function gpsText() {
      if (state.gpsStatus === 'pending')
        return t('الموقع: سيُطلب عند التقاط الصورة أو اختيارها.',
                 'Location: requested when you capture or choose a photo.');
      if (state.gpsStatus === 'requesting')
        return t('الموقع: جارٍ التحديد…', 'Location: locating…');
      if (state.loc && state.loc.lat != null)
        return (state.source === 'gallery'
            ? t('موقع التوثيق الحالي: ', 'Current documentation location: ')
            : t('الموقع: ', 'Location: ')) +
          state.loc.lat.toFixed(6) + ', ' + state.loc.lng.toFixed(6) +
          (state.loc.accuracy != null ? ' (±' + Math.round(state.loc.accuracy) + 'm)' : '');
      return t('الموقع: غير متاح (رُفض الإذن أو انتهت المهلة أو غير مدعوم) — سيُختم «غير متاح» بصدق، بلا إحداثيات مخترعة.',
               'Location: unavailable (denied, timed out, or unsupported) — stamped honestly as unavailable, with no invented coordinates.');
    }
    function setStatus(msg, kind, actionsHtml) {
      var el = document.getElementById('cmStatus'); if (!el) return;
      el.className = 'cm-status' + (msg ? ' show' : '') + (kind ? ' ' + kind : '');
      el.innerHTML = esc(msg || '') + (actionsHtml || '');
      var go = document.getElementById('cmGoActions');
      if (go) go.addEventListener('click', function () {
        if (typeof window.HSEyeReloadStore === 'function' &&
            typeof window.showPanel === 'function') {
          window.HSEyeReloadStore();
          window.showPanel('actions');
          var target = state.savedId && document.getElementById('rec-' + state.savedId);
          if (target) {
            target.scrollIntoView({ behavior: 'smooth', block: 'center' });
            target.style.outline = '3px solid #f97316';
            setTimeout(function () { target.style.outline = ''; }, 2600);
          }
          return;
        }
        try { sessionStorage.setItem('hseye-camera-model-open', state.savedId || ''); } catch (e) {}
        location.reload();
      });
      var again = document.getElementById('cmAgain');
      if (again) again.addEventListener('click', function () {
        state.hasPhoto = false; state.source = null; state.capturedAtISO = null;
        state.note = ''; state.place=''; state.hazardType=''; state.likelihood = null; state.severity = null;
        state.dueDirty = false; state.due = dateInputPlusDays(3); state.savedId = null;
        originalCanvas = null;
        if (previewUrl) { URL.revokeObjectURL(previewUrl); previewUrl = null; }
        render();
        card.scrollIntoView({ behavior: 'smooth', block: 'start' });
      });
      var up = document.getElementById('cmUpgrade');
      if (up) up.addEventListener('click', function () {
        if (typeof window.HSEyeGoUpgrade === 'function') window.HSEyeGoUpgrade();
      });
    }

    /* ---------- GPS صادق ---------- */
    function requestLocation() {
      state.gpsStatus = 'requesting';
      var g = document.getElementById('cmGps'); if (g) g.textContent = gpsText();
      return new Promise(function (res) {
        if (!navigator.geolocation) { state.loc = null; state.gpsStatus = 'unsupported'; return res(null); }
        var done = false;
        var to = setTimeout(function () {
          if (!done) { done = true; state.loc = null; state.gpsStatus = 'timeout'; res(null); }
        }, 9000);
        navigator.geolocation.getCurrentPosition(function (p) {
          if (done) return; done = true; clearTimeout(to);
          state.loc = { lat: p.coords.latitude, lng: p.coords.longitude, accuracy: p.coords.accuracy };
          state.gpsStatus = 'available'; res(state.loc);
        }, function (err) {
          if (done) return; done = true; clearTimeout(to);
          state.loc = null;
          state.gpsStatus = err && err.code === 1 ? 'denied' : 'unavailable';
          res(null);
        }, { enableHighAccuracy: true, timeout: 8000, maximumAge: 30000 });
      }).then(function (loc) {
        var g2 = document.getElementById('cmGps'); if (g2) g2.textContent = gpsText();
        if (originalCanvas) refreshPreview();
        return loc;
      });
    }

    /* ---------- ختم canvas ---------- */
    function stampedCanvas(maxW) {
      var src = originalCanvas; if (!src) return null;
      var scale = Math.min(1, (maxW || 1600) / src.width);
      var w = Math.max(2, Math.round(src.width * scale)), h = Math.max(2, Math.round(src.height * scale));
      var out = document.createElement('canvas'); out.width = w; out.height = h;
      var ctx = out.getContext('2d'); ctx.drawImage(src, 0, 0, w, h);
      var lines = stampLines({ capturedAtISO: state.capturedAtISO, loc: state.loc,
        source: state.source, likelihood: state.likelihood, severity: state.severity }, lang);
      var fs = Math.max(13, Math.round(w / 42));
      var lineH = Math.round(fs * 1.45);
      var barH = lineH * lines.length + Math.round(fs * 0.9);
      if (barH > h * 0.45) { barH = Math.round(h * 0.45); fs = Math.max(10, Math.floor(barH / (lines.length * 1.45))); lineH = Math.round(fs * 1.45); }
      ctx.fillStyle = 'rgba(6,55,63,0.93)'; ctx.fillRect(0, h - barH, w, barH);
      ctx.fillStyle = '#f97316'; ctx.fillRect(0, h - barH, w, Math.max(3, Math.round(fs / 5)));
      ctx.fillStyle = '#fff';
      if (lang === 'ar') { ctx.textAlign = 'right'; ctx.direction = 'rtl'; }
      else { ctx.textAlign = 'left'; ctx.direction = 'ltr'; }
      var x = lang === 'ar' ? w - 12 : 12, maxTextW = w - 24;
      lines.forEach(function (line, i) {
        var size = fs;
        ctx.font = (i === 0 ? 'bold ' : '') + size + 'px Tahoma, Arial, sans-serif';
        while (size > 9 && ctx.measureText(line).width > maxTextW) {
          size -= 1; ctx.font = (i === 0 ? 'bold ' : '') + size + 'px Tahoma, Arial, sans-serif';
        }
        ctx.fillText(line, x, h - barH + Math.round(fs * 0.75) + lineH * (i + 1) - Math.round(fs * 0.35), maxTextW);
      });
      return out;
    }
    function refreshPreview() {
      var c = stampedCanvas(1000); if (!c) return;
      c.toBlob(function (blob) {
        if (!blob) return;
        if (previewUrl) URL.revokeObjectURL(previewUrl);
        previewUrl = URL.createObjectURL(blob);
        var prev = document.getElementById('cmPreview');
        if (prev) prev.innerHTML = '<img alt="' + esc(t('الصورة المختومة', 'Stamped photo')) + '" src="' + previewUrl + '">';
      }, 'image/jpeg', 0.85);
    }

    function loadImageFile(file, source) {
      if (!file) return;
      if (!/^image\//.test(file.type || '')) {
        setStatus(t('الملف المختار ليس صورة.', 'The chosen file is not an image.'), 'err'); return;
      }
      state.source = source;
      state.capturedAtISO = source === 'gallery' && file.lastModified &&
          file.lastModified > 946684800000 && file.lastModified <= Date.now() + 86400000
        ? new Date(file.lastModified).toISOString() : new Date().toISOString();
      setStatus(t('جارٍ تجهيز الصورة والختم…', 'Preparing the photo and stamp…'), '');
      requestLocation();
      var draw = function (bmp, bw, bh) {
        var scale = Math.min(1, 1600 / Math.max(bw, bh));
        originalCanvas = document.createElement('canvas');
        originalCanvas.width = Math.max(2, Math.round(bw * scale));
        originalCanvas.height = Math.max(2, Math.round(bh * scale));
        originalCanvas.getContext('2d').drawImage(bmp, 0, 0, originalCanvas.width, originalCanvas.height);
        state.hasPhoto = true;
        render(); refreshPreview();
        setStatus('', '');
      };
      var fail = function () {
        setStatus(t('تعذّرت قراءة هذه الصورة على هذا الجهاز — جرّب صورة أخرى.',
                    'This photo could not be read on this device — try another photo.'), 'err');
      };
      if (typeof createImageBitmap === 'function') {
        var p;
        try { p = createImageBitmap(file, { imageOrientation: 'from-image' }); }
        catch (e) { p = createImageBitmap(file); }
        p.then(function (bmp) { draw(bmp, bmp.width, bmp.height); if (bmp.close) bmp.close(); })
         .catch(function () {
           createImageBitmap(file).then(function (bmp) {
             draw(bmp, bmp.width, bmp.height); if (bmp.close) bmp.close();
           }).catch(fail);
         });
      } else {
        var url = URL.createObjectURL(file), img = new Image();
        img.onload = function () { draw(img, img.naturalWidth, img.naturalHeight); URL.revokeObjectURL(url); };
        img.onerror = function () { URL.revokeObjectURL(url); fail(); };
        img.src = url;
      }
    }

    /* ---------- IndexedDB بنفس أسلوب frames ---------- */
    function idbPut(id, blob) {
      return new Promise(function (res, rej) {
        if (typeof indexedDB === 'undefined') return rej(new Error('IndexedDB unavailable'));
        var rq = indexedDB.open(IDB_NAME, 1);
        rq.onupgradeneeded = function () {
          if (!rq.result.objectStoreNames.contains(IDB_STORE))
            rq.result.createObjectStore(IDB_STORE, { keyPath: 'id' });
        };
        rq.onerror = function () { rej(rq.error || new Error('IndexedDB open failed')); };
        rq.onsuccess = function () {
          var db = rq.result;
          try {
            var tx = db.transaction(IDB_STORE, 'readwrite');
            tx.objectStore(IDB_STORE).put({ id: id, blob: blob });
            tx.oncomplete = function () { db.close(); res(true); };
            tx.onerror = function () { db.close(); rej(tx.error || new Error('IndexedDB write failed')); };
          } catch (e) { db.close(); rej(e); }
        };
      });
    }
    function idbDel(id) {
      return new Promise(function (res) {
        try {
          var rq = indexedDB.open(IDB_NAME, 1);
          rq.onerror = function () { res(false); };
          rq.onsuccess = function () {
            var db = rq.result;
            try {
              var tx = db.transaction(IDB_STORE, 'readwrite');
              tx.objectStore(IDB_STORE).delete(id);
              tx.oncomplete = function () { db.close(); res(true); };
              tx.onerror = function () { db.close(); res(false); };
            } catch (e) { db.close(); res(false); }
          };
        } catch (e) { res(false); }
      });
    }
    function sha256Hex(blob) {
      if (!(window.crypto && crypto.subtle) || !blob.arrayBuffer) return Promise.resolve(null);
      return blob.arrayBuffer().then(function (buf) {
        return crypto.subtle.digest('SHA-256', buf);
      }).then(function (h) {
        return Array.from(new Uint8Array(h)).map(function (b) {
          return b.toString(16).padStart(2, '0'); }).join('');
      }).catch(function () { return null; });
    }
    function canvasBlob(c, q) {
      return new Promise(function (res) { c.toBlob(res, 'image/jpeg', q || 0.85); });
    }

    /* ---------- الحفظ الحقيقي ---------- */
    function save() {
      if (state.saving) return;
      state.note = (document.getElementById('cmNote') || {}).value || '';
      state.owner = (document.getElementById('cmOwner') || {}).value || ''; state.place = (document.getElementById('cmPlace') || {}).value || ''; var ht=document.getElementById('cmHazardType'); state.hazardType = ht ? ht.value : ''; state.hazardTypeEn = ht && ht.selectedOptions[0] ? (ht.selectedOptions[0].getAttribute('data-en')||'') : '';
      state.due = (document.getElementById('cmDue') || {}).value || '';
      var v = validate(state);
      if (!v.ok) {
        var msgs = {
          photo: t('التقط أو اختر صورة أولًا.', 'Capture or choose a photo first.'),
          note: t('اكتب الملاحظة: ما الخطر وأين.', 'Write the note: what the hazard is and where.'),
          risk: t('المس خلية في مصفوفة المخاطر لتحديد الدرجة.', 'Tap a risk-matrix cell to set the score.'),
          owner: t('اكتب اسم المسؤول عن التصحيح.', 'Enter who owns the correction.'),
          due: t('اختر تاريخ مهلة صحيحًا.', 'Choose a valid deadline date.')
        };
        setStatus(msgs[v.errors[0]], 'err');
        var focusId = { photo: 'cmCapture', note: 'cmNote', risk: null, owner: 'cmOwner', due: 'cmDue' }[v.errors[0]];
        var el = focusId && document.getElementById(focusId);
        if (el) el.focus();
        else card.scrollIntoView({ behavior: 'smooth', block: 'center' });
        return;
      }
      /* حد النسخة التجريبية كما في النموذج اليدوي الحالي */
      var store = {};
      try { store = JSON.parse(localStorage.getItem(LS_KEY) || '{}') || {}; } catch (e) { store = {}; }
      var existing = Array.isArray(store.records) ? store.records.length : 0;
      try {
        var feat = typeof window.HSEyeTierFeatures === 'function' ? window.HSEyeTierFeatures() : null;
        if (feat && feat.recordLimit != null && existing >= feat.recordLimit) {
          setStatus(t('وصلت حد النسخة التجريبية للسجلات — رقِّ باقتك لحفظ سجلات أكثر.',
                      'Demo record limit reached — upgrade your package to save more records.'),
            'err', '<div class="cm-btns"><button type="button" id="cmUpgrade">' +
              esc(t('الترقية', 'Upgrade')) + '</button></div>');
          return;
        }
      } catch (e) {}

      state.saving = true; render();
      var frameId = uid('frame'), recId = uid('rec'), recordWritten = false;
      var finalCanvas = stampedCanvas(1600);
      canvasBlob(finalCanvas, 0.85).then(function (blob) {
        if (!blob) throw new Error('image creation failed');
        return sha256Hex(blob).then(function (hash) {
          return idbPut(frameId, blob).then(function () {
            return { hash: hash, photoStorage: 'indexeddb', photoDataUrl: null };
          }).catch(function () {
            /* ملاذ أخير معلن: dataURL مضغوطة أصغر داخل السجل نفسه */
            var small = stampedCanvas(1024);
            return { hash: hash, photoStorage: 'dataurl-fallback',
              photoDataUrl: small.toDataURL('image/jpeg', 0.7) };
          });
        });
      }).then(function (img) {
        var rec = buildRecord({ id: recId, note: state.note, likelihood: state.likelihood,
          severity: state.severity, owner: state.owner, place: state.place, hazardType: state.hazardType, hazardTypeEn: state.hazardTypeEn, due: state.due,
          frameId: img.photoStorage === 'indexeddb' ? frameId : null,
          frameHash: img.hash, capturedAtISO: state.capturedAtISO, source: state.source,
          loc: state.loc, gpsStatus: state.gpsStatus,
          photoStorage: img.photoStorage, photoDataUrl: img.photoDataUrl },
          typeof InspectionLogic !== 'undefined' ? InspectionLogic : null);
        /* إعادة قراءة لحظية قبل الكتابة حتى لا ندهس ما حفظه التطبيق أثناء تجهيز الصورة.
           JSON تالف = إيقاف صريح، لا دهس لبيانات قد تكون قابلة للاسترجاع. */
        var rawStore = localStorage.getItem(LS_KEY);
        var fresh = rawStore ? JSON.parse(rawStore) : {};
        var framesMeta = null;
        if (img.photoStorage === 'indexeddb') {
          var rawFrames = localStorage.getItem(FRAMES_LS);
          framesMeta = rawFrames ? JSON.parse(rawFrames) : [];
          if (!Array.isArray(framesMeta)) throw new Error('frames metadata is not a list');
        }
        var merged = mergeRecordIntoStore(fresh, rec);
        if (!merged.ok) throw new Error('duplicate record id');
        localStorage.setItem(LS_KEY, JSON.stringify(merged.store));
        recordWritten = true;
        if (framesMeta) {
          localStorage.setItem(FRAMES_LS, JSON.stringify(mergeFrameMeta(framesMeta,
            frameMeta({ frameId: frameId, capturedAtISO: state.capturedAtISO,
              loc: state.loc, frameHash: img.hash }))));
        }
        /* تحقق بإعادة القراءة — لا نجاح بلا دليل */
        var check = JSON.parse(localStorage.getItem(LS_KEY) || '{}');
        var found = (Array.isArray(check.records) ? check.records : [])
          .some(function (r) { return r && r.id === recId; });
        if (!found) throw new Error('saved record not found on re-read');
        state.saving = false; state.savedId = recId; render();
        /* Sync the main app's in-memory store now: the observation appears
           in Actions immediately and no later save can overwrite it. */
        if (typeof window.HSEyeReloadStore === 'function') {
          try { window.HSEyeReloadStore(); } catch (e) {}
        }
        var sc = score(state.likelihood, state.severity);
        setStatus(
          t('حُفظ السجل بنجاح: درجة المخاطر ', 'Record saved: risk score ') + sc +
          ' (' + band(sc, lang).label + ')' +
          (img.photoStorage === 'indexeddb'
            ? t('، والصورة المختومة محفوظة في قاعدة صور الجهاز (IndexedDB) وتظهر في اللقطات الموثقة.',
                ', and the stamped photo is stored in the device photo database (IndexedDB) and appears in documented frames.')
            : t('، لكن قاعدة صور الجهاز (IndexedDB) لم تقبل الحفظ، فحُفظت الصورة مضغوطة داخل السجل نفسه (dataURL) ولن تظهر في شبكة اللقطات الحالية.',
                ', but the device photo database (IndexedDB) refused the save, so the photo was stored compressed inside the record itself (dataURL) and will not appear in the current frames grid.')) +
          t(' وهو ظاهر الآن في «الإجراءات» بمسؤوله ومهلته.',
            ' It is now visible in Actions with its owner and deadline.'),
          'ok',
          '<div class="cm-btns"><button type="button" id="cmGoActions">' +
            esc(t('عرض في الإجراءات', 'Show in Actions')) + '</button>' +
            '<button type="button" id="cmAgain" class="cm-alt">' +
            esc(t('تسجيل ملاحظة أخرى', 'Record another observation')) + '</button></div>');
      }).catch(function (err) {
        state.saving = false; render();
        if (!recordWritten) idbDel(frameId); /* لا حذف لصورة سجل كُتب فعلًا */
        setStatus(t('لم يُحفظ السجل: ', 'The record was not saved: ') +
          (lang === 'en' ? String((err && err.message) || err)
            : 'قد تكون مساحة تخزين الجهاز ممتلئة. حرّر مساحة ثم أعد المحاولة، ولم يُفقد ما كتبته.'),
          'err');
      });
    }

    function bind() {
      var cap = document.getElementById('cmCapture'), gal = document.getElementById('cmGallery');
      var capIn = document.getElementById('cmCaptureInput'), galIn = document.getElementById('cmGalleryInput');
      if (cap && capIn) cap.addEventListener('click', function () { capIn.click(); });
      if (gal && galIn) gal.addEventListener('click', function () { galIn.click(); });
      if (capIn) capIn.addEventListener('change', function (e) {
        loadImageFile(e.target.files[0], 'capture'); e.target.value = ''; });
      if (galIn) galIn.addEventListener('change', function (e) {
        loadImageFile(e.target.files[0], 'gallery'); e.target.value = ''; });
      var gpsBtn = document.getElementById('cmGpsBtn');
      if (gpsBtn) gpsBtn.addEventListener('click', requestLocation);
      var prev = document.getElementById('cmPreview');
      if (prev) {
        prev.addEventListener('dragover', function (e) { e.preventDefault(); prev.classList.add('cm-drop'); });
        prev.addEventListener('dragleave', function () { prev.classList.remove('cm-drop'); });
        prev.addEventListener('drop', function (e) {
          e.preventDefault(); prev.classList.remove('cm-drop');
          var f = e.dataTransfer && e.dataTransfer.files && e.dataTransfer.files[0];
          if (f) loadImageFile(f, 'gallery');
        });
      }
      ['cmNote', 'cmOwner', 'cmDue', 'cmPlace', 'cmHazardType'].forEach(function (id) {
        var el = document.getElementById(id); if (!el) return;
        var sync = function () {
          if (id === 'cmNote') state.note = el.value;
          if (id === 'cmOwner') state.owner = el.value;
          if (id === 'cmPlace') state.place = el.value;
          if (id === 'cmHazardType') { state.hazardType = el.value;
            state.hazardTypeEn = el.value && el.selectedOptions[0]
              ? (el.selectedOptions[0].getAttribute('data-en') || '') : ''; }
          if (id === 'cmDue') { state.due = el.value; state.dueDirty = true; }
        };
        el.addEventListener('input', sync);
        el.addEventListener('change', sync);
      });
      card.querySelectorAll('[data-cm-days]').forEach(function (btn) {
        btn.addEventListener('click', function () {
          state.due = dateInputPlusDays(parseInt(btn.getAttribute('data-cm-days'), 10));
          state.dueDirty = true;
          var d = document.getElementById('cmDue'); if (d) d.value = state.due;
        });
      });
      card.querySelectorAll('.cm-cell').forEach(function (btn) {
        btn.addEventListener('click', function () {
          state.likelihood = parseInt(btn.getAttribute('data-cm-l'), 10);
          state.severity = parseInt(btn.getAttribute('data-cm-s'), 10);
          if (!state.dueDirty)
            state.due = dateInputPlusDays(suggestedDueDays(score(state.likelihood, state.severity)));
          var noteEl = document.getElementById('cmNote'); if (noteEl) state.note = noteEl.value;
          var ownerEl = document.getElementById('cmOwner'); if (ownerEl) state.owner = ownerEl.value;
          var placeEl = document.getElementById('cmPlace'); if (placeEl) state.place = placeEl.value;
          var htEl = document.getElementById('cmHazardType');
          if (htEl) { state.hazardType = htEl.value;
            state.hazardTypeEn = htEl.value && htEl.selectedOptions[0]
              ? (htEl.selectedOptions[0].getAttribute('data-en') || '') : ''; }
          var dueEl = document.getElementById('cmDue'); if (dueEl && dueEl.value) state.due = dueEl.value;
          render();
          if (originalCanvas) refreshPreview();
          var sel = card.querySelector('[data-cm-l="' + state.likelihood + '"][data-cm-s="' + state.severity + '"]');
          if (sel) sel.focus({ preventScroll: true });
        });
      });
      var saveBtn = document.getElementById('cmSave');
      if (saveBtn) saveBtn.addEventListener('click', save);
    }

    render();

    /* بعد إعادة التحميل من زر النجاح: افتح الإجراءات على السجل نفسه */
    try {
      var openId = sessionStorage.getItem('hseye-camera-model-open');
      if (openId !== null) {
        sessionStorage.removeItem('hseye-camera-model-open');
        setTimeout(function () {
          if (typeof window.showPanel === 'function') window.showPanel('actions');
          var target = openId && document.getElementById('rec-' + openId);
          if (target) {
            target.scrollIntoView({ behavior: 'smooth', block: 'center' });
            target.style.outline = '3px solid #f97316';
            setTimeout(function () { target.style.outline = ''; }, 2600);
          }
        }, 350);
      }
    } catch (e) {}

    /* تبديل اللغة من التطبيق الرئيسي يعيد رسم النموذج مع الحفاظ على الحالة */
    if (typeof MutationObserver !== 'undefined') {
      new MutationObserver(function () {
        var nl = detectLang();
        if (nl !== lang) { lang = nl; render(); if (originalCanvas) refreshPreview(); }
      }).observe(document.documentElement, { attributes: true, attributeFilter: ['lang'] });
    }
  }

  pure.mount = mount;
  return pure;
});
