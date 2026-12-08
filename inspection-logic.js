/* منطق أداة تفتيش السلامة العربية — v3
   قوائم فحص، حساب نتيجة، تصنيف خطورة، إجراءات تصحيحية، توليد تقرير،
   + سجلات رصد بالكاميرا: دورة حياة ملاحظة/مخالفة، مهل حسب الخطورة،
   تصعيد تلقائي عند تجاوز المهلة، وتحليل نتائج ذكاء اصطناعي مقترحة.
   يعمل في المتصفح (window.InspectionLogic) وفي Node للاختبار. */
(function (root, factory) {
  const api = factory();
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  else root.InspectionLogic = api;
})(typeof self !== 'undefined' ? self : this, function () {
  'use strict';

  const CATEGORIES = [
    { id: 'scaffolding', name: 'السقالات', items: [
      'قاعدة السقالة ثابتة على أرض مستوية ومثبتة جيدًا',
      'بطاقة فحص السقالة (حمراء/خضراء) محدثة ومعلقة',
      'حواجز حماية ومنصات عمل كاملة بلا فتحات خطرة',
      'وسيلة صعود آمنة (سلم مثبت) ولا يُتسلق على الإطار'
    ]},
    { id: 'lifting', name: 'أعمال الرفع', items: [
      'خطة رفع موثقة للأحمال الحرجة ومعتمدة',
      'فحص ساري للرافعة وملحقات الرفع (سلاسل/أحزمة) بلا تلف ظاهر',
      'منطقة الرفع محاطة بحواجز ويمنع المرور أسفل الحمل',
      'مشغّل ومشرف إشارة مؤهلان والاتصال بينهما واضح'
    ]},
    { id: 'confined', name: 'الأماكن المغلقة', items: [
      'تصريح عمل للأماكن المغلقة ساري ومعلق عند المدخل',
      'قياس غازات موثق قبل الدخول وأثناء العمل',
      'مراقب خارجي معين وخطة إنقاذ ومعداتها جاهزة',
      'تهوية كافية ومصدر هواء آمن'
    ]},
    { id: 'electrical', name: 'الكهرباء والعزل (LOTO)', items: [
      'بطاقات عزل وقفل مطبقة على مصادر الطاقة أثناء الصيانة',
      'كابلات وتوصيلات بلا تلف وعزل سليم',
      'لوحات كهرباء مغلقة ومميزة بعلامات تحذير',
      'قواطع حماية من التسرب الأرضي (ELCB) مختبرة'
    ]},
    { id: 'housekeeping', name: 'النظام والترتيب العام', items: [
      'ممرات ومخارج طوارئ خالية من العوائق',
      'مواد البناء مخزنة بثبات وبعيدًا عن الحواف',
      'معدات إطفاء ظاهرة وسارية الفحص ونقاط تجمع مميزة',
      'العمال يرتدون مهمات الوقاية الشخصية المناسبة للعمل'
    ]}
  ];

  const TOTAL_ITEMS = CATEGORIES.reduce((n, c) => n + c.items.length, 0);
  const PRIORITIES = ['عالية', 'متوسطة', 'منخفضة'];

  function computeScore(answers) {
    let applicable = 0, compliant = 0, answered = 0;
    for (const cat of CATEGORIES) {
      for (let i = 0; i < cat.items.length; i++) {
        const v = answers[cat.id + ':' + i];
        if (v) answered++;
        if (v === 'ok') { applicable++; compliant++; }
        else if (v === 'no') { applicable++; }
      }
    }
    const percent = applicable === 0 ? null : Math.round((compliant / applicable) * 100);
    return { applicable, compliant, nonCompliant: applicable - compliant, percent, answered, total: TOTAL_ITEMS, complete: answered === TOTAL_ITEMS };
  }

  function computeCategoryScores(answers) {
    return CATEGORIES.map(cat => {
      let applicable = 0, compliant = 0, answered = 0;
      cat.items.forEach((_, i) => {
        const v = answers[cat.id + ':' + i];
        if (v) answered++;
        if (v === 'ok') { applicable++; compliant++; }
        else if (v === 'no') applicable++;
      });
      return { id: cat.id, name: cat.name, applicable, compliant, answered, total: cat.items.length,
        percent: applicable === 0 ? null : Math.round((compliant / applicable) * 100) };
    });
  }

  /* تصنيف إرشادي فقط — القرار النهائي لمهندس السلامة المختص في الموقع */
  function riskLevel(percent, nonCompliant) {
    if (percent === null) return { level: 'غير مصنف', advice: 'لم يتم تقييم أي بند بعد.' };
    if (percent >= 90 && nonCompliant === 0) return { level: 'ممتاز', advice: 'حافظ على نفس المستوى وأغلق أي ملاحظات بسيطة.' };
    if (percent >= 90) return { level: 'جيد مع ملاحظات', advice: 'عالج البنود غير المطابقة في مواعيدها المحددة.' };
    if (percent >= 75) return { level: 'مقبول — يحتاج تحسينًا', advice: 'خطة تصحيحية موثقة ومتابعة خلال أسبوع.' };
    if (percent >= 50) return { level: 'ضعيف — تحسين عاجل', advice: 'إجراءات تصحيحية فورية وإعادة تفتيش قبل استمرار الأعمال المتأثرة.' };
    return { level: 'خطر مرتفع', advice: 'يُنصح بإيقاف الأعمال المتأثرة فورًا حتى تصحيح المخالفات واعتماد مهندس سلامة مختص.' };
  }

  function missingActions(answers, actions) {
    const missing = [];
    for (const cat of CATEGORIES) cat.items.forEach((item, i) => {
      const k = cat.id + ':' + i;
      if (answers[k] === 'no' && !(actions && actions[k] && actions[k].action && actions[k].action.trim())) missing.push({ key: k, category: cat.name, item });
    });
    return missing;
  }

  function buildReport(info, answers, notes, actions, records, nowISO) {
    actions = actions || {};
    const s = computeScore(answers);
    const risk = riskLevel(s.percent, s.nonCompliant);
    const cats = computeCategoryScores(answers);
    const out = [];
    out.push('تقرير تفتيش سلامة — أداة مساعدة (لا يحل محل نظام صاحب العمل)');
    out.push('الموقع: ' + (info.site || '—'));
    out.push('التاريخ: ' + (info.date || '—'));
    out.push('المفتش: ' + (info.inspector || '—'));
    out.push('');
    out.push('النتيجة: ' + (s.percent === null ? 'لا بنود مقيمة بعد' : s.percent + '%') +
      ' — بنود مطابقة: ' + s.compliant + ' من ' + s.applicable + '، غير مطابقة: ' + s.nonCompliant +
      '، بنود مقيمة: ' + s.answered + ' من ' + s.total + (s.complete ? '' : ' (تفتيش غير مكتمل)'));
    out.push('تصنيف الحالة (إرشادي): ' + risk.level + ' — ' + risk.advice);
    out.push('');
    out.push('نتائج الأقسام:');
    for (const c of cats) out.push('- ' + c.name + ': ' + (c.percent === null ? '—' : c.percent + '%') + ' (' + c.compliant + '/' + c.applicable + ')');
    out.push('');
    out.push('البنود غير المطابقة وخطة التصحيح:');
    let any = false;
    for (const cat of CATEGORIES) {
      for (let i = 0; i < cat.items.length; i++) {
        const k = cat.id + ':' + i;
        if (answers[k] === 'no') {
          any = true;
          out.push('- [' + cat.name + '] ' + cat.items[i]);
          const a = actions[k];
          if (a && (a.action || a.priority || a.due || a.owner)) {
            out.push('    الإجراء التصحيحي: ' + (a.action || '—') + ' | الأولوية: ' + (a.priority || '—') + ' | المسؤول: ' + (a.owner || '—') + ' | الاستحقاق: ' + (a.due || '—'));
          } else {
            out.push('    الإجراء التصحيحي: غير موثق بعد — يجب توثيقه قبل إغلاق التقرير.');
          }
        }
      }
    }
    if (!any) out.push('- لا شيء');
    out.push('');
    out.push('التفاصيل حسب القسم:');
    for (const cat of CATEGORIES) {
      out.push('[' + cat.name + ']');
      for (let i = 0; i < cat.items.length; i++) {
        const v = answers[cat.id + ':' + i];
        const label = v === 'ok' ? 'مطابق' : v === 'no' ? 'غير مطابق' : v === 'na' ? 'لا ينطبق' : 'غير مقيم';
        out.push('  - ' + cat.items[i] + ' ← ' + label);
      }
    }
    if (notes && notes.trim()) { out.push(''); out.push('ملاحظات المفتش:'); out.push(notes.trim()); }
    if (records) { out.push(''); out.push(buildObservationReport(records, nowISO)); }
    out.push('');
    out.push('تنبيه: هذه الأداة مساعدة للتوثيق والتدريب، ولا تغني عن اعتماد مهندس سلامة مختص ولا عن أنظمة صاحب العمل واشتراطات الجهات المختصة.');
    return out.join('\n') + '\n';
  }

  /* ============ v3: سجلات الرصد بالكاميرا (ملاحظات ومخالفات) ============ */

  const SEVERITIES = ['عالية', 'متوسطة', 'منخفضة'];
  /* مهلة تصحيح الملاحظة حسب الخطورة (بالساعات): عالية 24 ساعة، متوسطة 3 أيام، منخفضة 7 أيام */
  const DEADLINE_HOURS = { 'عالية': 24, 'متوسطة': 72, 'منخفضة': 168 };
  const RECORD_STATUSES = ['مفتوحة', 'قيد التصحيح', 'مغلقة', 'متأخرة'];

  function allItems() {
    const out = [];
    CATEGORIES.forEach(cat => cat.items.forEach((text, i) => {
      out.push({ key: cat.id + ':' + i, category: cat.name, text, index: out.length + 1 });
    }));
    return out;
  }
  const ITEMS_FLAT = allItems();

  function itemByKey(key) { return ITEMS_FLAT.find(x => x.key === key) || null; }

  function deadlineFor(severity, createdAtISO) {
    const h = DEADLINE_HOURS[severity] != null ? DEADLINE_HOURS[severity] : DEADLINE_HOURS['متوسطة'];
    const t = new Date(createdAtISO).getTime();
    if (isNaN(t)) return null;
    return new Date(t + h * 3600 * 1000).toISOString();
  }

  /* finding: {type:'مخالفة'|'ملاحظة', description, severity, itemKey}
     ctx: {id, createdAt (ISO), owner, frameId, frameHash, source}
     مخالفة = خطر مباشر فوري (بلا مهلة). ملاحظة = مهلة حسب الخطورة. */
  function createRecordFromFinding(finding, ctx) {
    ctx = ctx || {};
    const type = finding.type === 'مخالفة' ? 'مخالفة' : 'ملاحظة';
    const severity = SEVERITIES.includes(finding.severity) ? finding.severity : 'متوسطة';
    const createdAt = ctx.createdAt || new Date().toISOString();
    const item = finding.itemKey ? itemByKey(finding.itemKey) : null;
    return {
      id: ctx.id || ('rec-' + createdAt + '-' + Math.floor(Math.random() * 1e6)),
      kind: type === 'مخالفة' ? 'violation' : 'observation',
      type,
      description: (finding.description || '').trim(),
      severity,
      itemKey: item ? item.key : (finding.itemKey || null),
      itemText: item ? item.text : (finding.itemText || null),
      category: item ? item.category : (finding.category || null),
      owner: ctx.owner || '',
      frameId: ctx.frameId || null,
      frameHash: ctx.frameHash || null,
      source: ctx.source || 'يدوي',
      createdAt,
      dueAt: type === 'ملاحظة' ? deadlineFor(severity, createdAt) : null,
      status: 'مفتوحة',
      escalated: false,
      closedAt: null,
      afterFrameId: null,
      afterFrameHash: null
    };
  }

  /* الحالة الفعلية لحظة "الآن": ملاحظة غير مغلقة تجاوزت مهلتها = متأخرة ومصعّدة لمخالفة */
  function refreshRecord(record, nowISO) {
    const r = Object.assign({}, record);
    const now = new Date(nowISO || new Date().toISOString()).getTime();
    if (r.status !== 'مغلقة' && r.kind === 'observation' && r.dueAt && !isNaN(now) && now > new Date(r.dueAt).getTime()) {
      r.escalated = true;
      r.status = 'متأخرة';
    }
    r.effectiveKind = (r.kind === 'violation' || r.escalated) ? 'violation' : 'observation';
    r.displayType = r.escalated ? 'مخالفة (متأخرة)' : r.type;
    return r;
  }
  function refreshRecords(records, nowISO) { return (records || []).map(r => refreshRecord(r, nowISO)); }

  function setRecordStatus(record, status) {
    if (!RECORD_STATUSES.includes(status) || status === 'متأخرة') return null; // «متأخرة» حالة محسوبة لا تُضبط يدويًا
    if (record.status === 'مغلقة') return null;
    return Object.assign({}, record, { status });
  }

  /* الإغلاق إلزامي بصورة «بعد» موثقة (frameId) */
  function closeRecord(record, ctx) {
    ctx = ctx || {};
    if (!ctx.afterFrameId) return { ok: false, error: 'الإغلاق يتطلب صورة «بعد» موثقة.' };
    if (record.status === 'مغلقة') return { ok: false, error: 'السجل مغلق بالفعل.' };
    return { ok: true, record: Object.assign({}, record, {
      status: 'مغلقة', closedAt: ctx.closedAt || new Date().toISOString(),
      afterFrameId: ctx.afterFrameId, afterFrameHash: ctx.afterFrameHash || null
    }) };
  }

  function summarizeRecords(records, nowISO) {
    const list = refreshRecords(records, nowISO);
    const obs = list.filter(r => r.effectiveKind === 'observation');
    const vio = list.filter(r => r.effectiveKind === 'violation');
    const count = (arr, st) => arr.filter(r => r.status === st).length;
    return {
      total: list.length,
      observations: { total: obs.length, open: count(obs, 'مفتوحة'), inProgress: count(obs, 'قيد التصحيح'), closed: count(obs, 'مغلقة') },
      violations: { total: vio.length, open: count(vio, 'مفتوحة') + count(vio, 'متأخرة'), inProgress: count(vio, 'قيد التصحيح'), closed: count(vio, 'مغلقة'), escalated: vio.filter(r => r.escalated).length }
    };
  }

  /* تحليل رد نموذج الرؤية: يستخرج JSON (حتى لو داخل ```json) ويتحقق من كل نتيجة.
     لا يخترع نتائج: الرد غير الصالح يعيد قائمة فارغة وعدد مرفوضات. */
  function normalizeFinding(raw) {
    if (!raw || typeof raw !== 'object') return null;
    const typeRaw = raw.type != null ? raw.type : raw['نوع'];
    const descRaw = raw.description != null ? raw.description : raw['وصف'];
    const sevRaw = raw.severity != null ? raw.severity : raw['خطورة'];
    const itemRaw = raw.item != null ? raw.item : (raw.itemKey != null ? raw.itemKey : raw['بند']);
    const description = typeof descRaw === 'string' ? descRaw.trim() : '';
    if (!description) return null;
    let item = null;
    if (typeof itemRaw === 'number' && itemRaw >= 1 && itemRaw <= ITEMS_FLAT.length) item = ITEMS_FLAT[itemRaw - 1];
    else if (typeof itemRaw === 'string') {
      item = ITEMS_FLAT.find(x => x.key === itemRaw) || ITEMS_FLAT.find(x => x.text === itemRaw.trim()) || null;
    }
    return {
      type: typeRaw === 'مخالفة' ? 'مخالفة' : 'ملاحظة',
      description,
      severity: SEVERITIES.includes(sevRaw) ? sevRaw : 'متوسطة',
      itemKey: item ? item.key : null,
      itemText: item ? item.text : null,
      category: item ? item.category : null
    };
  }

  function parseAiFindings(text) {
    if (!text || typeof text !== 'string') return { findings: [], rejected: 0, error: 'رد فارغ' };
    let jsonStr = text.trim();
    const fence = jsonStr.match(/```(?:json)?\s*([\s\S]*?)```/);
    if (fence) jsonStr = fence[1].trim();
    else {
      const s = jsonStr.indexOf('['), e = jsonStr.lastIndexOf(']');
      if (s >= 0 && e > s) jsonStr = jsonStr.slice(s, e + 1);
    }
    let parsed;
    try { parsed = JSON.parse(jsonStr); } catch (err) { return { findings: [], rejected: 0, error: 'تعذر تحليل JSON' }; }
    if (parsed && !Array.isArray(parsed) && Array.isArray(parsed.findings)) parsed = parsed.findings;
    if (!Array.isArray(parsed)) return { findings: [], rejected: 0, error: 'الرد ليس قائمة' };
    const findings = [];
    let rejected = 0;
    for (const raw of parsed) { const n = normalizeFinding(raw); if (n) findings.push(n); else rejected++; }
    return { findings, rejected, error: null };
  }

  function recordLine(r) {
    const parts = [];
    parts.push('- [' + r.displayType + ' — خطورة ' + r.severity + ' — الحالة: ' + r.status + '] ' + r.description);
    if (r.itemText) parts.push('    البند: [' + (r.category || '') + '] ' + r.itemText);
    parts.push('    رُصدت: ' + (r.createdAt || '—') + (r.dueAt ? ' | مهلة التصحيح حتى: ' + r.dueAt : ' | خطر مباشر فوري — بلا مهلة') + (r.owner ? ' | المسؤول: ' + r.owner : ''));
    if (r.frameHash) parts.push('    بصمة صورة الرصد: ' + String(r.frameHash).slice(0, 16) + '…');
    if (r.status === 'مغلقة') parts.push('    أُغلقت: ' + (r.closedAt || '—') + (r.afterFrameHash ? ' | بصمة صورة «بعد»: ' + String(r.afterFrameHash).slice(0, 16) + '…' : ''));
    return parts.join('\n');
  }

  function buildObservationReport(records, nowISO) {
    const list = refreshRecords(records, nowISO);
    const sum = summarizeRecords(records, nowISO);
    const obs = list.filter(r => r.effectiveKind === 'observation');
    const vio = list.filter(r => r.effectiveKind === 'violation');
    const out = [];
    out.push('رصد الكاميرا — الملاحظات والمخالفات:');
    out.push('إجمالي السجلات: ' + sum.total + ' — ملاحظات: ' + sum.observations.total + ' — مخالفات: ' + sum.violations.total + ' (منها مصعّدة من ملاحظات متأخرة: ' + sum.violations.escalated + ')');
    out.push('');
    out.push('قائمة الملاحظات (' + obs.length + '):');
    if (obs.length) obs.forEach(r => out.push(recordLine(r))); else out.push('- لا شيء');
    out.push('');
    out.push('قائمة المخالفات (' + vio.length + '):');
    if (vio.length) vio.forEach(r => out.push(recordLine(r))); else out.push('- لا شيء');
    return out.join('\n');
  }

  return { CATEGORIES, TOTAL_ITEMS, PRIORITIES, computeScore, computeCategoryScores, riskLevel, missingActions, buildReport,
    SEVERITIES, DEADLINE_HOURS, RECORD_STATUSES, allItems, itemByKey, deadlineFor, createRecordFromFinding,
    refreshRecord, refreshRecords, setRecordStatus, closeRecord, summarizeRecords, parseAiFindings, buildObservationReport };
});
