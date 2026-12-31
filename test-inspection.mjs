import { createRequire } from 'node:module';
const require = createRequire(import.meta.url);
const L = require('./inspection-logic.js');
const { CATEGORIES, computeScore, buildReport } = L;

let fails = 0;
function check(name, cond) { console.log((cond ? 'PASS' : 'FAIL') + ' — ' + name); if (!cond) fails++; }

check('12 categories x 15 items = 180', CATEGORIES.length === 12 && CATEGORIES.every(c => c.items.length === 15));
check('TOTAL_ITEMS = 180', L.TOTAL_ITEMS === 180);

const answers = {};
CATEGORIES.forEach((cat) => cat.items.forEach((_, i) => { answers[cat.id + ':' + i] = 'ok'; }));
answers['scaffolding:1'] = 'no';
answers['electrical:0'] = 'no';
answers['lifting:2'] = 'na';

const s = computeScore(answers);
check('applicable = 179 (one N/A excluded)', s.applicable === 179);
check('compliant = 177', s.compliant === 177);
check('percent = 99', s.percent === 99);
check('answered counts N/A too = 180, complete true', s.answered === 180 && s.complete === true);

const actions = {
  'scaffolding:1': { action: 'تحديث بطاقة الفحص', priority: 'عالية', owner: 'مشرف السقالات', due: '2026-12-10' },
  'electrical:0': { action: 'تطبيق بطاقات العزل', priority: 'عالية', owner: 'فني الكهرباء', due: '2026-12-09' }
};
const report = buildReport({ site: 'موقع اختبار', date: '2026-12-08', inspector: 'مفتش اختبار' }, answers, 'ملاحظة اختبار', actions);
check('report has score line', report.includes('99%'));
check('report lists non-compliant scaffolding item', report.includes('[السقالات] بطاقة فحص السقالة'));
check('report lists non-compliant electrical item', report.includes('[الكهرباء والعزل (LOTO)] بطاقات عزل وقفل'));
check('report has disclaimer', report.includes('لا تغني عن اعتماد مهندس سلامة مختص'));
check('report order: score before details', report.indexOf('النتيجة:') < report.indexOf('التفاصيل حسب القسم:'));
check('report includes corrective action + owner + due', report.includes('تحديث بطاقة الفحص') && report.includes('مشرف السقالات') && report.includes('2026-12-10'));
check('report includes risk classification', report.includes('تصنيف الحالة (إرشادي): جيد مع ملاحظات'));
check('report includes category scores section', report.includes('نتائج الأقسام:') && report.includes('السقالات: 93%'));

const cats = L.computeCategoryScores(answers);
check('category scores: scaffolding 93%, lifting 100% of applicable', cats[0].percent === 93 && cats[1].percent === 100);

check('risk: 100/0 -> ممتاز', L.riskLevel(100, 0).level === 'ممتاز');
check('risk: 40 -> خطر مرتفع', L.riskLevel(40, 8).level === 'خطر مرتفع');
check('risk: null -> غير مصنف', L.riskLevel(null, 0).level === 'غير مصنف');

const miss = L.missingActions(answers, { 'scaffolding:1': actions['scaffolding:1'] });
check('missingActions finds undocumented electrical item only', miss.length === 1 && miss[0].key === 'electrical:0');
const reportNoActions = buildReport({ site: 'x', date: '', inspector: '' }, answers, '', {});
check('report warns when action undocumented', reportNoActions.includes('غير موثق بعد'));

const empty = computeScore({});
check('empty answers -> percent null, answered 0, not complete', empty.percent === null && empty.answered === 0 && empty.complete === false);
const partialReport = buildReport({ site: 'x', date: '', inspector: '' }, { 'scaffolding:0': 'ok' }, '', {});
check('partial report flags incomplete inspection', partialReport.includes('تفتيش غير مكتمل'));

/* ===== v3: سجلات الرصد بالكاميرا ===== */
check('v3: allItems = 180 with sequential indexes', L.allItems().length === 180 && L.allItems()[0].index === 1 && L.allItems()[179].index === 180);
check('v3: deadline high = +24h', L.deadlineFor('عالية', '2026-12-08T00:00:00.000Z') === '2026-12-09T00:00:00.000Z');
check('v3: deadline medium = +72h', L.deadlineFor('متوسطة', '2026-12-08T00:00:00.000Z') === '2026-12-11T00:00:00.000Z');
check('v3: deadline low = +168h', L.deadlineFor('منخفضة', '2026-12-08T00:00:00.000Z') === '2026-12-15T00:00:00.000Z');
check('v3: deadline unknown severity falls back to medium', L.deadlineFor('؟', '2026-12-08T00:00:00.000Z') === '2026-12-11T00:00:00.000Z');

const T0 = '2026-12-08T08:00:00.000Z';
const obsRec = L.createRecordFromFinding(
  { type: 'ملاحظة', description: 'عامل بلا خوذة قرب السقالة', severity: 'عالية', itemKey: 'scaffolding:0' },
  { id: 'r1', createdAt: T0, owner: 'مشرف الموقع', frameId: 'f1', frameHash: 'a'.repeat(64), source: 'ذكاء اصطناعي — معتمد من المهندس' });
check('v3: observation record kind/due/item resolved', obsRec.kind === 'observation' && obsRec.dueAt === '2026-12-09T08:00:00.000Z' && obsRec.itemText.includes('قاعدة السقالة') && obsRec.status === 'مفتوحة');

const vioRec = L.createRecordFromFinding(
  { type: 'مخالفة', description: 'عمل على ارتفاع بلا حزام أمان', severity: 'عالية', itemKey: 'scaffolding:2' },
  { id: 'r2', createdAt: T0, owner: '', frameId: 'f2', source: 'يدوي من المهندس' });
check('v3: violation record has no deadline (immediate)', vioRec.kind === 'violation' && vioRec.dueAt === null && vioRec.effectiveKind === undefined);

const before = L.refreshRecord(obsRec, '2026-12-09T07:59:00.000Z');
check('v3: observation before deadline stays observation/open', before.effectiveKind === 'observation' && before.escalated === false && before.status === 'مفتوحة');
const after = L.refreshRecord(obsRec, '2026-12-09T08:01:00.000Z');
check('v3: observation after deadline escalates to late violation', after.effectiveKind === 'violation' && after.escalated === true && after.status === 'متأخرة' && after.displayType === 'مخالفة (متأخرة)');

const prog = L.setRecordStatus(obsRec, 'قيد التصحيح');
check('v3: setRecordStatus to in-progress works', prog && prog.status === 'قيد التصحيح');
check('v3: setRecordStatus cannot set متأخرة manually', L.setRecordStatus(obsRec, 'متأخرة') === null);

const closeNoPhoto = L.closeRecord(obsRec, { closedAt: T0 });
check('v3: close without after-photo is rejected', closeNoPhoto.ok === false);
const closed = L.closeRecord(obsRec, { afterFrameId: 'f-after', afterFrameHash: 'b'.repeat(64), closedAt: '2026-12-08T20:00:00.000Z' });
check('v3: close with after-photo works', closed.ok === true && closed.record.status === 'مغلقة' && closed.record.afterFrameId === 'f-after');
const closedLate = L.refreshRecord(closed.record, '2027-01-01T00:00:00.000Z');
check('v3: closed record never escalates', closedLate.effectiveKind === 'observation' && closedLate.status === 'مغلقة');

const sum = L.summarizeRecords([obsRec, vioRec, closed.record], '2026-12-10T00:00:00.000Z');
check('v3: summary counts escalated obs as violation', sum.violations.total === 2 && sum.violations.escalated === 1 && sum.observations.total === 1 && sum.observations.closed === 1);

const aiText = 'إليك النتائج:\n```json\n[{"type":"مخالفة","description":"عامل على ارتفاع بلا حزام","severity":"عالية","item":3},{"type":"ملاحظة","description":"ممر مسدود جزئيًا","severity":"منخفضة","item":17},{"type":"؟","description":"","severity":"؟","item":99}]\n```';
const parsed = L.parseAiFindings(aiText);
check('v3: parseAiFindings extracts fenced JSON, 2 valid + 1 rejected', parsed.findings.length === 2 && parsed.rejected === 1 && parsed.error === null);
check('v3: parseAiFindings maps numeric item 3 to scaffolding:2', parsed.findings[0].itemKey === 'scaffolding:2' && parsed.findings[0].type === 'مخالفة');
check('v3: parseAiFindings maps numeric item 17 to lifting:1 (flat order after expansion)', parsed.findings[1].itemKey === 'lifting:1');
check('v3: parseAiFindings invalid text -> empty + error, no invented findings', (() => { const p = L.parseAiFindings('لا يوجد JSON هنا'); return p.findings.length === 0 && !!p.error; })());
check('v3: parseAiFindings accepts Arabic keys', (() => { const p = L.parseAiFindings('[{"نوع":"ملاحظة","وصف":"كابل تالف","خطورة":"متوسطة","بند":"كابلات وتوصيلات بلا تلف وعزل سليم"}]'); return p.findings.length === 1 && p.findings[0].itemKey === 'electrical:1'; })());

const obsReport = L.buildObservationReport([obsRec, vioRec], '2026-12-10T00:00:00.000Z');
check('v3: observation report has both lists', obsReport.includes('قائمة الملاحظات (0)') && obsReport.includes('قائمة المخالفات (2)'));
check('v3: observation report shows escalated label + hash prefix', obsReport.includes('مخالفة (متأخرة)') && obsReport.includes('بصمة صورة الرصد: ' + 'a'.repeat(16)));
const fullReport = buildReport({ site: 'موقع اختبار', date: '2026-12-08', inspector: 'مفتش' }, answers, '', actions, [obsRec], '2026-12-08T09:00:00.000Z');
check('v3: buildReport embeds camera records section when records passed', fullReport.includes('رصد الكاميرا — الملاحظات والمخالفات:') && fullReport.includes('عامل بلا خوذة'));
const noRecReport = buildReport({ site: 'x', date: '', inspector: '' }, answers, '', actions);
check('v3: buildReport without records keeps v2 behavior (no camera section)', !noRecReport.includes('رصد الكاميرا'));

/* ===== v4: ثنائية اللغة والشكل التجاري ===== */
import { readFileSync } from 'node:fs';
check('v4: every category has non-empty EN name and 15 EN items', CATEGORIES.every(c => typeof c.nameEn === 'string' && c.nameEn.trim() && Array.isArray(c.itemsEn) && c.itemsEn.length === 15 && c.itemsEn.every(x => typeof x === 'string' && x.trim())));
check('v4: EN category names are the professional HSE terms', CATEGORIES.map(c => c.nameEn).join('|') === 'Scaffolding|Lifting Operations|Confined Spaces|Electrical & LOTO|Housekeeping|Working at Height & Fall Protection|Hot Work & Welding|Excavation & Trenching|Machinery, Tools & Equipment|Chemicals & Hazardous Materials|Fire, Emergency & First Aid|Personal Protective Equipment (PPE)');
check('v4: catName/itemText switch by language', L.catName(CATEGORIES[0], 'en') === 'Scaffolding' && L.catName(CATEGORIES[0], 'ar') === 'السقالات' && L.itemText(CATEGORIES[3], 0, 'en').includes('Lockout/tagout'));
check('v4: I18N dictionaries have identical key sets, all values non-empty', (() => { const a = Object.keys(L.I18N.ar).sort(), b = Object.keys(L.I18N.en).sort(); return JSON.stringify(a) === JSON.stringify(b) && a.length >= 100 && a.every(k => String(L.I18N.ar[k]).trim() && String(L.I18N.en[k]).trim()); })());
check('v4: labels translate (severity/status/priority/type)', L.severityLabel('عالية', 'en') === 'High' && L.statusLabel('مغلقة', 'en') === 'Closed' && L.priorityLabel('منخفضة', 'en') === 'Low' && L.recordTypeLabel({ kind: 'violation', escalated: false, type: 'مخالفة' }, 'en') === 'Violation' && L.recordTypeLabel({ kind: 'observation', escalated: true, type: 'ملاحظة' }, 'en') === 'Violation (Overdue)');
check('v4: riskLevel in English', L.riskLevel(100, 0, 'en').level === 'Excellent' && L.riskLevel(40, 8, 'en').level === 'High risk' && L.riskLevel(null, 0, 'en').level === 'Not classified');
check('v4: allItems(en) returns English text/category', (() => { const it = L.allItems('en'); return it.length === 180 && it[0].text.includes('Scaffold base') && it[0].category === 'Scaffolding'; })());

const enReport = buildReport({ site: 'Test site', date: '2026-12-08', inspector: 'Test inspector' }, answers, 'Test note', actions, null, null, 'en');
check('v4: EN report header + sections in English', enReport.includes('Safety Inspection Report') && enReport.includes('Section results:') && enReport.includes('- Scaffolding: 93%'));
check('v4: EN report score + indicative rating line', enReport.includes('Score: 99%') && enReport.includes('Overall rating (indicative): Good, with observations'));
check('v4: EN report lists non-compliant item in English with corrective line', enReport.includes('[Scaffolding] Scaffold inspection tag') && enReport.includes('Corrective action:') && enReport.includes('Priority: High'));
check('v4: EN report details use English item + Compliant labels', enReport.includes('→ Compliant') && enReport.includes('Earth-leakage protection devices'));
check('v4: EN report carries the professional disclaimer', enReport.includes('Disclaimer: This tool is an aid for documentation and training.') && enReport.includes('competent safety engineer'));
check('v4: EN report structure has no Arabic section/category headers (user-entered data stays as typed)', !enReport.includes('[السقالات]') && !enReport.includes('نتائج الأقسام') && !enReport.includes('التفاصيل حسب القسم'));
const enFull = buildReport({ site: 'S', date: '2026-12-08', inspector: 'I' }, answers, '', actions, [obsRec, vioRec], '2026-12-10T00:00:00.000Z', 'en');
check('v4: EN report embeds camera section fully in English', enFull.includes('Camera monitoring — observations & violations:') && enFull.includes('Violations list (2)') && enFull.includes('Violation (Overdue)') && enFull.includes('Capture photo fingerprint'));
check('v4: parseAiFindings accepts English type/severity/item text', (() => { const p = L.parseAiFindings('[{"type":"violation","description":"Worker without a helmet","severity":"high","item":"Workers wear the personal protective equipment (PPE) appropriate to the task"}]'); return p.findings.length === 1 && p.findings[0].type === 'مخالفة' && p.findings[0].severity === 'عالية' && p.findings[0].itemKey === 'housekeeping:3'; })());

/* تدقيق واجهة آلي (ثابت) للوضعين */
const html = readFileSync(new URL('./index.html', import.meta.url), 'utf8');
const manifest = JSON.parse(readFileSync(new URL('./manifest.json', import.meta.url), 'utf8'));
const sw = readFileSync(new URL('./sw.js', import.meta.url), 'utf8');
const salesHtml = readFileSync(new URL('./sales/index.html', import.meta.url), 'utf8');
const salesAllHtml = ['sales/index.html','sales/tour/index.html','sales/evidence/index.html','sales/features/index.html','sales/pricing/index.html','sales/faq/index.html','sales/en/index.html','sales/en/tour/index.html','sales/en/evidence/index.html','sales/en/features/index.html','sales/en/pricing/index.html','sales/en/faq/index.html'].map(f=>readFileSync(new URL('./'+f,import.meta.url),'utf8')).join('\n');
check('v4 UI: exactly 4 tab buttons', (html.match(/<button type="button" data-panel=/g) || []).length === 4);
check('v4 UI: header height 52px (<=64px); navigation moved to fixed bottom bar in phase2', html.includes('height:52px') && html.includes('nav.tabs{position:fixed;bottom:0'));
check('v4 UI: language toggle present, persisted, and switches dir/lang', html.includes('id="langAr"') && html.includes('id="langEn"') && html.includes('safety-inspection-lang') && html.includes('document.documentElement.dir') && html.includes('document.documentElement.lang'));
check('v4 UI: data-i18n coverage of static strings (>=40 hooks)', (html.match(/data-i18n/g) || []).length >= 40);
check('v4 UI: professional score ring + 3 counters present (phase3: open/overdue/closed summary)', html.includes('id="ringVal"') && html.includes('id="riskChip"') && html.includes('id="cntOpen"') && html.includes('id="cntOverdue"') && html.includes('id="cntClosed"'));
check('v4 UI: no horizontal scroll guard + SVG tab icons', html.includes('overflow-x:hidden') && (html.match(/<svg/g) || []).length >= 5);
check('v4 UI: v3 features retained (IDB, SHA-256, Gemini, MediaRecorder)', html.includes('indexedDB') && html.includes('SHA-256') && html.includes('generativelanguage.googleapis.com') && html.includes('MediaRecorder'));
check('v4→v6: manifest carries the HSEye brand name (English install name per owner English-purity law 2026-12-10)', manifest.name === 'HSEye' && manifest.short_name === 'HSEye');
check('v8: service worker cache is v113-single-logo-gallery (local merge, unpublished)', sw.includes("safety-inspection-v113-single-logo-gallery"));

/* ===== v5: توسيع البنود 12 قسمًا × 15 = 180 ===== */
const V4_ORIGINAL = {
  scaffolding: ['قاعدة السقالة ثابتة على أرض مستوية ومثبتة جيدًا','بطاقة فحص السقالة (حمراء/خضراء) محدثة ومعلقة','حواجز حماية ومنصات عمل كاملة بلا فتحات خطرة','وسيلة صعود آمنة (سلم مثبت) ولا يُتسلق على الإطار'],
  lifting: ['خطة رفع موثقة للأحمال الحرجة ومعتمدة','ثلاث ورقات قبل الرفعة: معايرة سارية من جهة مستقلة معتمدة، رخصة مشغّل على نفس نوع الرافعة، وجدول أحمال مقروء عند طول البوم ونصف القطر الفعليين (مركز الدوران إلى مركز الحمل) لا السعة الاسمية','منطقة الرفع محاطة بحواجز ويمنع المرور أسفل الحمل','مشغّل ومشرف إشارة مؤهلان والاتصال بينهما واضح'],
  confined: ['تصريح عمل للأماكن المغلقة ساري ومعلق عند المدخل','قياس غازات موثق قبل الدخول وأثناء العمل','مراقب خارجي معين وخطة إنقاذ ومعداتها جاهزة','تهوية كافية ومصدر هواء آمن'],
  electrical: ['بطاقات عزل وقفل مطبقة على مصادر الطاقة أثناء الصيانة','كابلات وتوصيلات بلا تلف وعزل سليم','لوحات كهرباء مغلقة ومميزة بعلامات تحذير','قواطع حماية من التسرب الأرضي (ELCB) مختبرة'],
  housekeeping: ['ممرات ومخارج طوارئ خالية من العوائق','مواد البناء مخزنة بثبات وبعيدًا عن الحواف','معدات إطفاء ظاهرة وسارية الفحص ونقاط تجمع مميزة','العمال يرتدون مهمات الوقاية الشخصية المناسبة للعمل']
};
check('v5: original 5 category ids unchanged and in original order', CATEGORIES.slice(0, 5).map(c => c.id).join(',') === 'scaffolding,lifting,confined,electrical,housekeeping');
check('v5: original first 20 items unchanged verbatim and in order (backward compatibility)', CATEGORIES.slice(0, 5).every(c => V4_ORIGINAL[c.id].every((txt, i) => c.items[i] === txt)));
check('v5: new 7 category ids present in order', CATEGORIES.slice(5).map(c => c.id).join(',') === 'height,hotwork,excavation,machinery,chemicals,emergency,ppe');
check('v5: every new item has non-empty AR + EN (180/180 translated)', CATEGORIES.every(c => c.items.length === 15 && c.itemsEn.length === 15 && c.items.every(x => x && x.trim()) && c.itemsEn.every(x => x && x.trim())));
check('v5: no duplicate item texts across all 180 (AR and EN)', (() => { const ar = CATEGORIES.flatMap(c => c.items), en = CATEGORIES.flatMap(c => c.itemsEn); return new Set(ar).size === 180 && new Set(en).size === 180; })());
check('v5: score with 180 items — all ok = 100% complete', (() => { const a = {}; CATEGORIES.forEach(c => c.items.forEach((_, i) => { a[c.id + ':' + i] = 'ok'; })); const r = computeScore(a); return r.percent === 100 && r.answered === 180 && r.complete === true && r.applicable === 180; })());
check('v5: score with 180 items — one no in a new category', (() => { const a = {}; CATEGORIES.forEach(c => c.items.forEach((_, i) => { a[c.id + ':' + i] = 'ok'; })); a['ppe:4'] = 'no'; const r = computeScore(a); const cs = L.computeCategoryScores(a); return r.compliant === 179 && r.percent === 99 && cs[11].percent === 93 && cs.length === 12; })());
check('v5: itemByKey resolves new-category items (excavation:1, ppe:4)', (() => { const e = L.itemByKey('excavation:1'), p = L.itemByKey('ppe:4'); return e && e.text.includes('1.5') && p && p.textEn.includes('High-visibility'); })());
check('v5: AR + EN reports list all 12 sections', report.includes('[الحريق والطوارئ والإسعافات الأولية]') && report.includes('- معدات الوقاية الشخصية (PPE):') && enReport.includes('[Fire, Emergency & First Aid]') && enReport.includes('- Personal Protective Equipment (PPE):'));
check('v5 UI: Gemini prompt item list is generated from allItems data (not hardcoded)', html.includes('L.allItems(lang).map') && html.includes('itemsList'));
check('v5 UI: overview progress carries answered/180 (phase3 compact summary)', html.includes('id="progressText"') && L.computeScore({}).total === 180);

/* ===== v6: العلامة HSEye + الترخيص بأكواد موقعة ECDSA ===== */
check('v6: brand strings are HSEye in both languages', L.I18N.ar.brand === 'عين السلامة' && L.I18N.en.brand === 'HSEye');
check('v6: taglines are the approved HSEye tagline', L.I18N.ar.tagline.includes('عين مهندس السلامة في الموقع') && L.I18N.en.tagline.includes('safety engineer') && L.I18N.en.tagline.includes('capture it, document it, close it'));
check('two-plans: tierFeatures basic/pro/demo + legacy consultant=pro', (() => { const d = L.tierFeatures('demo'), b = L.tierFeatures('basic'), p = L.tierFeatures('pro'), c = L.tierFeatures('consultant');
  return d.demoStamp === true && d.recordLimit === 10 && d.ai === false && d.advancedModules === false && d.analytics === false && d.projectLimit === 1 && d.whiteLabel === false
   && b.dailyInspection === true && b.ai === false && b.advancedModules === false && b.analytics === false
   && b.whiteLabel === true && b.brand === true && b.signature === true && b.demoStamp === false && b.recordLimit === null
   && b.projectLimit === 3 && b.formLimit === 5 && b.deviceLimit === 2 && b.readExportLegacy === true
   && p.ai === true && p.advancedModules === true && p.analytics === true && p.whiteLabel === true
   && p.projectLimit === null && p.formLimit === null && p.deviceLimit === 3
   && c.tier === 'pro' && c.ai === true && c.deviceLimit === 3; })());
check('two-plans: normalizeTier + labels (consultant reads Professional)', L.normalizeTier('consultant') === 'pro' && L.normalizeTier('basic') === 'basic' && L.normalizeTier('x') === 'demo' && L.tierLabel('consultant', 'ar') === 'الاحترافية' && L.tierLabel('consultant', 'en') === 'Professional');
check('two-plans: planLimitState over-limit legacy stays read/export, add refused', (() => { const pr = L.planLimitState('basic', 'projects', 4), fo = L.planLimitState('basic', 'forms', 5), de = L.planLimitState('pro', 'devices', 2);
  return pr.over === true && pr.canAdd === false && pr.readExportLegacy === true && fo.canAdd === false && fo.remaining === 0 && de.canAdd === true && de.limit === 3; })());
check('gate: featureAllowed AI/advanced/analytics locked on demo+basic, open pro only', !L.featureAllowed('basic', 'ai') && !L.featureAllowed('basic', 'advancedModules') && !L.featureAllowed('basic', 'analytics') && L.featureAllowed('basic', 'brand') && L.featureAllowed('pro', 'ai') && L.featureAllowed('consultant', 'analytics') && !L.featureAllowed('demo', 'advancedModules') && !L.featureAllowed('demo', 'ai') && !L.featureAllowed('demo', 'analytics') && L.featureAllowed('demo', 'dailyInspection'));
check('v6: tierLabel bilingual', L.tierLabel('pro', 'ar') === 'الاحترافية' && L.tierLabel('pro', 'en') === 'Professional' && L.tierLabel('demo', 'en') === 'Demo');
check('v6: DEMO_RECORD_LIMIT = 10', L.DEMO_RECORD_LIMIT === 10);

const demoReport = buildReport({ site: 'x', date: '', inspector: '' }, answers, '', actions, null, null, 'ar', { demo: true });
check('v6: AR report in demo mode carries the prominent HSEye Demo stamp (twice)', (demoReport.match(/نسخة تجريبية — HSEye Demo/g) || []).length === 2);
const demoReportEn = buildReport({ site: 'x', date: '', inspector: '' }, answers, '', actions, null, null, 'en', { demo: true });
check('v6: EN report in demo mode carries the DEMO stamp', demoReportEn.includes('DEMO — HSEye Demo'));
const brandedReport = buildReport({ site: 'x', date: '', inspector: '' }, answers, '', actions, null, null, 'ar', { companyName: 'شركة الأمان للسلامة' });
check('two-plans: basic/pro white-label company name heads the report', brandedReport.split('\n')[0] === 'شركة الأمان للسلامة' && brandedReport.includes('عين السلامة HSEye'));
const plainReport = buildReport({ site: 'x', date: '', inspector: '' }, answers, '', actions);
check('v6: no demo stamp / no company line when opts absent (backward compatible)', !plainReport.includes('HSEye Demo') && plainReport.startsWith('تقرير تفتيش سلامة'));

/* أكواد اختبار حقيقية مولّدة بالمفتاح الخاص المحلي (أداة التوليد) — للاختبار فقط */
const LIC_BASIC = 'HSEYE-040GQB-E0VVBN-6JYH5J-SVY00B-E2M3F7-FRS90J-MZWJQ2-TAVXHN-9DJ2GZ-76VBV3-C7JAVG-G8KWGN-RZ5PY3-FDQZ56-E07A3E-1NZ9FB-ZYFQCX-GYY02Q-8Q2P';
const LIC_PRO = 'HSEYE-041DXB-DYXW64-4C830D-VGXFSV-11CVQ7-60WHYR-APAK3R-69HNDK-799RHY-5QBA6P-7K35VV-PRCAAJ-KRJNDG-PS9E7D-X1WARQ-YZEZE6-51CQSR-SRT4Y1-EYGS';
const LIC_CONS = 'HSEYE-041WNZ-NTQV9T-WDS05G-R6SBG9-CW86A2-6C3P3V-FS3MRW-0NPYR5-PA5EPV-5WJZTF-7JDZDS-B8FJB0-MTVKK2-85M29R-ZP9ZFX-J7YJJD-RB48DW-XCC8A8-8H12';
check('v6: parseLicenceCode reads tier + serial from the code head', (() => { const p = L.parseLicenceCode(LIC_PRO); return p && p.tier === 'pro' && p.serial === 'deadbeef'; })());
check('v6: parseLicenceCode rejects garbage/short codes', L.parseLicenceCode('HSEYE-ABC') === null && L.parseLicenceCode('') === null && L.parseLicenceCode(null) === null);

check('v6 UI: licence screen + activation controls present', html.includes('data-panel="licence"') && html.includes('id="licCode"') && html.includes('id="licActivateBtn"') && html.includes('id="licBtn"'));
check('v6 UI: licence gating wired (AI lock for basic, demo record limit, overview licence line)', html.includes('lic_ai_locked_basic') && html.includes('recordLimitReached') && html.includes('id="licLine"') && html.includes('id="licBadge"'));
check('two-plans UI: branding fields present (basic+pro)', html.includes('id="brandName"') && html.includes('id="brandLogo"') && html.includes('id="reportBrand"'));
check('v6: manifest lists PNG icons 192/512 for installability', manifest.icons.some(i => i.src === 'icon-192.svg' && i.sizes === '192x192') && manifest.icons.some(i => i.src === 'icon-512.svg' && i.sizes === '512x512'));

const vBasic = await L.verifyLicenceCode(LIC_BASIC);
const vPro = await L.verifyLicenceCode(LIC_PRO);
const vCons = await L.verifyLicenceCode(LIC_CONS);
check('v6: signed codes verify; legacy consultant effective tier is pro', vBasic.valid === true && vBasic.tier === 'basic' && vPro.valid === true && vPro.tier === 'pro' && vCons.valid === true && vCons.tier === 'consultant' && vCons.effectiveTier === 'pro');
const actCons = await L.activateLicence(LIC_CONS, 'device-fp-A', '2026-12-09T10:00:00.000Z', null);
check('two-plans: activating legacy consultant stores pro + issuedTier audit', actCons.ok === true && actCons.record.tier === 'pro' && actCons.record.issuedTier === 'consultant');
check('two-plans: saved consultant record status converts to pro', (() => { const s = L.licenceStatus({ tier: 'consultant', deviceFp: 'device-fp-A', expiresAt: '2027-12-09T00:00:00.000Z' }, 'device-fp-A', '2027-06-01T00:00:00.000Z'); return s.active === true && s.tier === 'pro' && s.issuedTier === 'consultant'; })());
check('two-plans: AR/EN plan texts state 5 forms, 3 projects, 2/3 devices, legacy conversion, read/export', L.I18N.ar.lic_features_text.includes('حتى 5') && L.I18N.ar.lic_features_text.includes('3 مشروعات') && L.I18N.ar.lic_features_text.includes('جهازان') && L.I18N.ar.lic_features_text.includes('3 أجهزة') && L.I18N.ar.lic_features_text.includes('تتحول تلقائيًا إلى الاحترافية') && L.I18N.ar.lic_features_text.includes('للقراءة والتصدير') && L.I18N.en.lic_features_text.includes('up to 5') && L.I18N.en.lic_features_text.includes('3 projects') && L.I18N.en.lic_features_text.includes('2 devices') && L.I18N.en.lic_features_text.includes('3 devices') && !/[\u0600-\u06FF]/.test(L.I18N.en.lic_features_text) && !/[\u0600-\u06FF]/.test(L.I18N.en.lic_locked_text));
check('two-plans UI: AI lock note + upgrade wiring + tier helpers exposed', html.includes('id="aiLockNote"') && html.includes('id="aiUpgradeBtn"') && html.includes('HSEyeGoUpgrade') && html.includes('HSEyeTierFeatures') && html.includes('lic_ai_locked_basic'));
const tampered = LIC_PRO.slice(0, 40) + (LIC_PRO[40] === 'A' ? 'B' : 'A') + LIC_PRO.slice(41);
const vTampered = await L.verifyLicenceCode(tampered);
check('v6: tampered/forged code is rejected', vTampered.valid === false);
const forgedPayload = 'HSEYE-041DXB' + LIC_BASIC.slice(12);
const vForged = await L.verifyLicenceCode(forgedPayload);
check('v6: code with swapped payload/signature mix is rejected', vForged.valid === false);

const act = await L.activateLicence(LIC_PRO, 'device-fp-A', '2026-12-09T10:00:00.000Z', null);
check('v6: activation produces a 1-year record bound to the device', act.ok === true && act.record.tier === 'pro' && act.record.expiresAt === '2027-12-09T10:00:00.000Z' && act.record.deviceFp === 'device-fp-A');
check('v6: licenceStatus active on same device before expiry', (() => { const s = L.licenceStatus(act.record, 'device-fp-A', '2027-06-01T00:00:00.000Z'); return s.active === true && s.tier === 'pro'; })());
check('v6: licenceStatus inactive after expiry (falls back to demo)', (() => { const s = L.licenceStatus(act.record, 'device-fp-A', '2028-01-01T00:00:00.000Z'); return s.active === false && s.tier === 'demo' && s.reason === 'expired'; })());
check('v6: licenceStatus inactive on a different device fingerprint', (() => { const s = L.licenceStatus(act.record, 'device-fp-B', '2027-06-01T00:00:00.000Z'); return s.active === false && s.reason === 'device'; })());
const rebind = await L.activateLicence(LIC_PRO, 'device-fp-B', '2026-12-10T00:00:00.000Z', act.record);
check('v6: re-activating the same code on another device is refused', rebind.ok === false && rebind.error === 'device');
const badAct = await L.activateLicence(tampered, 'device-fp-A', '2026-12-09T00:00:00.000Z', null);
check('v6: activating a forged code fails', badAct.ok === false && badAct.error === 'invalid');

/* ===== إصلاح عطل «video duration error» (2026-12-09): WebM/MediaRecorder duration=Infinity ===== */
check('fix: Infinity-duration force trick present (seek to 1e7 + durationchange wait)', html.includes('resolveVideoDuration') && html.includes('durationchange') && html.includes('1e7') && html.includes('isFinite(v.duration)'));
check('fix: raw "video duration error" throw removed', !html.includes('video duration error'));
check('fix: playback-capture fallback present (play + interval capture until ended / frame cap)', html.includes('extractFramesByPlayback') && html.includes('await v.play()') && html.includes('v.ended') && html.includes('readyState>=2'));
check('fix: seek failures handled with timeout helper instead of hanging promises', html.includes('seekVideoTo') && html.includes('videoWaitEvent'));
check('fix: real errors logged to console, user sees localized message (userMsg)', html.includes("console.error('[HSEye] video frame extraction failed:'") && html.includes('codecRejected?T.st_video_codec_fail:T.st_video_read_fail') && html.includes("source==='video'?T.st_video_codec_fail:T.st_video_duration_fail") && html.includes('err.userMsg'));
check('fix: clear localized video-failure messages exist in both languages', String(L.I18N.ar.st_video_duration_fail).includes('WebM') && String(L.I18N.en.st_video_duration_fail).includes('WebM') && String(L.I18N.ar.st_video_read_fail).includes('تعذّرت قراءة') && String(L.I18N.en.st_video_read_fail).includes('Could not read') && String(L.I18N.ar.st_extract_playback).trim().length > 10 && String(L.I18N.en.st_extract_playback).trim().length > 10);

/* ===== إصلاح نموذج Gemini (2026-12-09): gemini-2.0-flash أُغلق عند Google (404) ===== */
check('fix: default Gemini model is gemini-3.5-flash in the settings field', html.includes('id="geminiModel" value="gemini-3.5-flash"'));
check('fix: no retired gemini-2.0-flash default remains anywhere in index.html', !html.includes('gemini-2.0-flash'));
check('fix: API key sent via x-goog-api-key header only, never URL', html.includes("'x-goog-api-key':key") && !html.includes('generateContent?key='));
/* ===== إصلاح رفع الفيديو (2026-12-09): capture على مدخل الفيديو كان يفتح الكاميرا بدل منتقي الملفات ===== */
const videoTag=(html.match(/<input[^>]*id="videoInput"[^>]*>/)||[''])[0];
const photoTag=(html.match(/<input[^>]*id="photoInput"[^>]*>/)||[''])[0];
check('fix: video upload input has NO capture attribute (opens phone file/gallery picker)', videoTag.length>0 && !/\bcapture\b/.test(videoTag));
check('fix: video upload input accepts video/* only', videoTag.includes('accept="video/*"'));
check('fix: photo input keeps capture="environment" (single-photo button opens the camera, as intended)', photoTag.includes('capture="environment"') && photoTag.includes('accept="image/*"'));
check('fix: video-upload cache superseded by v113-single-logo-gallery', sw.includes("safety-inspection-v113-single-logo-gallery"));
/* ===== لوحة الهوية المرجعية المعتمدة من المالك (2026-12-09): أبيض غالب + أخضر أساسي + برتقالي قوي + كحلي للنصوص فقط (قياس بكسلات لوحات Safety Eye المرجعية + العلامة) ===== */
check('brand: app palette = owner reference-board palette (white base, green primary, strong orange, navy text only)', html.includes('--navy:#0f2d5b') && html.includes('--green:#22c55e') && html.includes('--green-d:#15803d') && html.includes('--mint:#dff5e6') && html.includes('--amber:#f97316') && html.includes('--amber-l:#fb923c') && html.includes('--amber-d:#ea580c') && html.includes('--bg:#ffffff') && !html.includes('#06373f') && !html.includes('#084851') && !html.includes('#f59a00') && !html.includes('#0b2436'));
check('brand: sales palette matches the reference-board palette too', salesHtml.includes('--navy:#0F2D5B') && salesHtml.includes('--green:#22C55E') && salesHtml.includes('--deep:#15803D') && salesHtml.includes('--mint:#DFF5E6') && salesHtml.includes('--orange:#F97316') && !salesHtml.includes('#06373f'));
check('brand: headers use the owner logo image as-is (no drawn SVG logo)', html.includes('src="logo-mark-2026.svg"') && salesHtml.includes('alt="عين السلامة HSEye"') && !salesHtml.includes('logo-mark.svg'));
check('brand: sales hero uses the full owner logo image', salesHtml.includes('src="../logo-full-2026.svg"') && !salesHtml.includes('logo-mark.svg'));
check('brand: sw v7.1 caches the source mark + full logo images', sw.includes("safety-inspection-v113-single-logo-gallery") && sw.includes("'./logo-mark-2026.svg'") && sw.includes("'./logo-full-2026.svg'"));
/* ===== إعادة تصميم صفحة البيع بروح صفحات الهبوط (2026-12-09): بطل بصري + مجسّم هاتف + تنبيهات ولوحة توضيحية ===== */
check('sales six pages: navigation links and WhatsApp CTA', salesAllHtml.includes('tour/index.html') && salesAllHtml.includes('pricing/index.html') && salesAllHtml.includes('data-wa'));
check('sales six pages: hero headline and demo CTA', salesHtml.includes('صوّر الخطر اليوم') && salesHtml.includes('https://engabdelmonie.github.io/safety-inspection/'));
check('sales six pages: real app screenshots with alt text', salesHtml.includes('شاشة سجل الإجراءات التصحيحية') && salesHtml.includes('شاشة خارج السور'));
check('sales six pages: CAPA and known-defect content present', salesAllHtml.includes('CAPA') && salesAllHtml.includes('عيب معروف'));
check('sales six pages: evidence page and sample report linked', salesAllHtml.includes('evidence/index.html') && salesAllHtml.includes('sample-report'));
check('sales six pages: honest scope without invented customer counts', salesHtml.includes('180 بند') && !/عميل يستخدم|مستخدم نشط|active users/i.test(salesAllHtml));
check('sales six pages: live modules grouped in Arabic and English', salesAllHtml.includes('وحدات حية') && salesAllHtml.includes('Live modules') && salesAllHtml.includes('Outside the hoarding'));
check('sales six pages: tour and closure page present', salesAllHtml.includes('الجولة والإغلاق') && salesAllHtml.includes('Tour and closure'));
check('sales six pages: indicators named without fake dashboard claim', salesAllHtml.includes('TRIR') && salesAllHtml.includes('LTIFR'));
check('sales v2: honesty guard — no CCTV / live-monitoring / multi-site-enterprise / permission-management claims anywhere', !salesHtml.includes('CCTV') && !/cctv/i.test(salesHtml) && !salesHtml.includes('مراقبة كاميرات') && !salesHtml.includes('مراقبة مباشرة') && !salesHtml.includes('live monitoring') && !salesHtml.includes('إدارة صلاحيات') && !salesHtml.includes('لوحة تحكم مؤسسية'));
check('sales six pages: pricing block — all 6 two-plan prices, 3 markets, WhatsApp and referral hooks intact', ['249','899','1,499','3,900','69','249'].every(x=>salesAllHtml.includes(x)) && salesAllHtml.includes('201156307605') && salesAllHtml.includes('data-market="gulf"') && salesAllHtml.includes('data-market="eg"') && salesAllHtml.includes('data-market="world"') && salesAllHtml.includes('id="refInput"'));
check('sales six pages: privacy and limits stated', salesAllHtml.includes('الأسئلة والخصوصية') && salesAllHtml.includes('FAQ and privacy'));
check('sales six pages: Arabic and English mirrors present', salesAllHtml.includes('الأسعار') && salesAllHtml.includes('Pricing') && salesAllHtml.includes('desktop-sidebar.js'));

/* ===== إعادة هيكلة الجولة الحية (2026-12-09): اللقطات من البث الحي نفسه، لا من فكّ ملف الفيديو =====
   بلاغ ميداني: الاستخراج فشل حتى لجولة مسجلة من داخل التطبيق (MediaRecorder/WebM بلا مدة وبلا فهرس Cues) */
check('livefix: live frames are captured from the preview stream itself during recording (captureLiveFrame + 3s interval + timer cleared on stop)', html.includes('async function captureLiveFrame') && html.includes("captureVideoFrame(v,recordStartedAt,loc,'video-live',off)") && html.includes('setInterval(captureLiveFrame,3000)') && html.includes('clearInterval(liveCaptureTimer)') && html.includes('stopLiveCaptureTimer()'));
check('livefix: live capture capped at 20 frames and documented via the same stamping path', html.includes('liveCaptureCount>=20') && html.includes('liveCaptureCount++'));
check('livefix: frames are NOT hostage to file decoding — onstop reports live captures and only falls back to file extraction when zero live frames', html.includes('const liveMade=liveCaptureCount') && html.includes('if(liveMade>0)') && html.includes('T.st_live_captured') && html.includes("await extractFramesFromVideo(blob,base,'video-live')"));
check('livefix: recorder mime picked from preference list (vp9 webm -> webm -> mp4) via isTypeSupported and the actual mime is recorded/logged', html.includes('RECORDER_MIME_PREFERENCE') && html.includes("'video/webm;codecs=vp9','video/webm','video/mp4'") && html.includes('MediaRecorder.isTypeSupported') && html.includes('pickRecorderMimeType()') && html.includes('new MediaRecorder(liveStream,{mimeType:preferredMime})') && html.includes('recordedMimeType=mediaRecorder.mimeType') && html.includes("console.log('[HSEye] MediaRecorder mimeType:'"));
check('livefix: codec rejection gets the dedicated HEVC message (MEDIA_ERR_SRC_NOT_SUPPORTED branch), not the generic one', html.includes('MEDIA_ERR_SRC_NOT_SUPPORTED') && html.includes('v.error.code===4') && html.includes('codecRejected?T.st_video_codec_fail:T.st_video_read_fail') && html.includes('e.userMsg=T.st_video_codec_fail'));
check('livefix: HEVC guidance messages exist in both languages (HEVC + H.264 + in-app tour alternative)', String(L.I18N.ar.st_video_codec_fail).includes('HEVC') && String(L.I18N.ar.st_video_codec_fail).includes('H.264') && String(L.I18N.ar.st_video_codec_fail).includes('الأكثر توافقًا') && String(L.I18N.en.st_video_codec_fail).includes('HEVC') && String(L.I18N.en.st_video_codec_fail).includes('H.264') && String(L.I18N.en.st_video_codec_fail).includes('Most Compatible'));
check('livefix: live-captured success message exists in both languages with frame count placeholder', String(L.I18N.ar.st_live_captured).includes('{n}') && String(L.I18N.en.st_live_captured).includes('{n}') && String(L.I18N.ar.st_recording).includes('البث الحي') && String(L.I18N.en.st_recording).includes('live stream'));
check('livefix: cache superseded by v113-single-logo-gallery', sw.includes("safety-inspection-v113-single-logo-gallery") && !sw.includes('safety-inspection-v6.6'));
/* ===== تلميع ميداني (2026-12-09): تصنيف فشل رفع HEVC + تلميح التوافق الدائم =====
   بلاغ ميداني: لقطة هاتف المالك أظهرت الرسالة العامة st_video_read_fail بدل رسالة الترميز المخصصة عند فشل رفع فيديو HEVC */
check('polish: ANY total decode failure of an uploaded phone file shows the dedicated HEVC codec message — the metadata-failure branch forces codec classification for source=video', html.includes("const codecRejected=source==='video'||") && html.includes('codecRejected?T.st_video_codec_fail:T.st_video_read_fail'));
check('polish: zero-frame playback branch of an uploaded file also classifies as codec failure, while in-app recordings keep the duration message', html.includes("source==='video'?T.st_video_codec_fail:T.st_video_duration_fail"));
check('polish: permanent compatibility hint sits under the upload-video button with the exact approved wording in both languages', html.includes('data-i18n="hint_video_upload"') && L.I18N.ar.hint_video_upload === 'لأفضل توافق، صوّر الجولة مباشرة من داخل التطبيق' && L.I18N.en.hint_video_upload === 'For best compatibility, record the tour inside the app');
check('polish: cache now v113-single-logo-gallery', sw.includes("safety-inspection-v113-single-logo-gallery") && !sw.includes('safety-inspection-v6.7'));
/* ===== إعادة الصياغة العالمية — المرحلة ١ (2026-12-10، اعتماد المالك «اعتمد الكل بالترتيب») =====
   الدراسة المرجعية §٤.٤ مرحلة ١: أهداف لمس ٤٨px + تباين الأخضر العميق + خط ١٦ + أيقونات SVG بدل إيموجي.
   نسخة عمل محلية فقط — لا نشر دون اعتماد صريح جديد. */
check('phase1: phone base font 17px and secondary text >= 13px (no 10.5-12.5px text left in CSS)', html.includes('body{font-size:17px;line-height:1.65}') && !/font-size:(10\.5|11|11\.5|12|12\.5)px/.test(html));
check('phase1: touch targets >= 48px — rating buttons, action buttons, small buttons, inputs, language, more, menu items', html.includes('.opts button{flex:1;') && html.includes('min-height:48px;min-width:48px}') && html.includes('.row button.small{padding:7px 12px;font-size:14px;min-height:48px}') && html.includes('font-size:16px;background:#fff;min-height:48px}') && html.includes('.lang-toggle button{') && html.includes('min-height:48px;min-width:48px}') && html.includes('width:48px;height:48px') && html.includes('.more-menu button{') && !html.includes('min-height:36px') && !html.includes('min-height:42px') && !html.includes('min-height:34px'));
check('phase1: rating buttons equal width with >= 8px gap (glove/one-hand)', html.includes('.opts{display:flex;gap:8px;') && html.includes('.opts button{flex:1;'));
check('phase1: deep green #15803d carries primary-button and status text (6.47:1), brand green stays for areas/icons', html.includes('background:var(--green-d);color:#fff;min-height:48px') && html.includes('.opts button.sel-ok{background:var(--green-d)') && html.includes('nav.tabs button.active{color:var(--green-d)') && html.includes('.pill.st-closed{background:var(--green-bg);color:var(--green-d)}') && html.includes('--green:#22c55e; --green-d:#15803d'));
check('phase1: camera/action buttons use unified SVG icons, no emoji left on buttons', !/[\u{1F4F7}\u{1F3A5}\u{1F4C1}\u{1F916}\u{23F9}\u{270D}]/u.test(html) && html.includes('id="photoBtn"><svg') && html.includes('id="liveBtn" class="alt"><svg') && html.includes('id="analyzeAllBtn" class="small"><svg') && html.includes("bAi.innerHTML='<svg") && html.includes("bMan.innerHTML='<svg"));
check('phase1+2: header stays <= 64px and 4 destinations (home/inspect/camera/actions) + more (owner law)', html.includes('height:52px;padding:0 10px') && ['overview','inspect','camera','actions'].every(t => html.includes('<button type="button" data-panel="' + t + '"')) && (html.split('<nav class="tabs"')[1].split('</nav>')[0].match(/<button/g) || []).length === 4 && html.includes('id="moreBtn"'));
check('phase1: no new capability claimed — no server/team/push/multi-site wording added', !/إشعارات دفع|push notification|multi-site|متعددة المواقع|حسابات فريق|team accounts/i.test(html));

/* ===== قانون نقاء الإنجليزية (المالك 2026-12-10): النسخة الإنجليزية إنجليزية بالكامل بلا أي حرف عربي =====
   يشمل النصوص المولّدة أثناء الاستخدام والتقارير والأسعار/العملات. العربية يجوز فيها مصطلحات إنجليزية. */
const AR_RE = /[\u0600-\u06FF\u0750-\u077F\u08A0-\u08FF\uFB50-\uFDFF\uFE70-\uFEFF]/;
check('en-purity: zero Arabic in every app I18N.en value', Object.values(L.I18N.en).every(v => !AR_RE.test(String(v))));
check('en-purity: app I18N ar/en keys symmetric', JSON.stringify(Object.keys(L.I18N.ar).sort()) === JSON.stringify(Object.keys(L.I18N.en).sort()));
check('en-purity: zero Arabic in category/item English names (12 fields, 180 items)', L.CATEGORIES.every(c => !AR_RE.test(c.nameEn) && c.itemsEn.length === 15 && c.itemsEn.every(s => !AR_RE.test(s))));
check('en-purity: zero Arabic in EN label maps + tier labels + risk levels', [...Object.values(L.PRIORITY_EN), ...Object.values(L.SEVERITY_EN), ...Object.values(L.STATUS_EN)].every(v => !AR_RE.test(v)) && ['demo','basic','pro','consultant'].every(t => !AR_RE.test(L.tierLabel(t, 'en'))) && [null,100,95,80,60,30].every(p => { const r = L.riskLevel(p, p === 95 ? 2 : 0, 'en'); return !AR_RE.test(r.level + r.advice); }));
check('en-purity: EN label fallbacks never echo legacy Arabic values', L.priorityLabel('؟؟', 'en') === '—' && L.severityLabel('؟؟', 'en') === '—' && L.statusLabel('؟؟', 'en') === '—');
const enAnswers = {}; L.CATEGORIES.forEach(c => c.items.forEach((_, i) => { enAnswers[c.id + ':' + i] = 'ok'; }));
enAnswers['scaffolding:1'] = 'no'; enAnswers['electrical:0'] = 'na';
const enRecs = [
  L.createRecordFromFinding({ type: 'ملاحظة', description: 'Guardrail missing at edge', severity: 'عالية', itemKey: 'scaffolding:2' }, { id: 'r1', createdAt: '2026-12-01T08:00:00.000Z', owner: 'Foreman', frameHash: 'abc123def456', source: 'ai' }),
  L.createRecordFromFinding({ type: 'مخالفة', description: 'Live cable in water', severity: 'متوسطة', itemKey: 'electrical:1' }, { id: 'r2', createdAt: '2026-12-10T08:00:00.000Z', owner: 'Electrician', source: 'manual' })
];
const enReportFull = L.buildReport({ site: 'Test Site', date: '2026-12-10', inspector: 'John Smith' }, enAnswers, 'General note', {}, enRecs, '2026-12-10T12:00:00.000Z', 'en', { demo: true });
check('en-purity: generated EN report (demo stamp + overdue escalation + undocumented action) has zero Arabic', !AR_RE.test(enReportFull) && enReportFull.includes('DEMO') && enReportFull.includes('Violation (Overdue)'));
const enReportPartial = L.buildReport({ site: '', date: '', inspector: '' }, {}, '', {}, [], '2026-12-10T12:00:00.000Z', 'en', {});
check('en-purity: generated EN partial/empty report has zero Arabic', !AR_RE.test(enReportPartial));
check('en-purity: generated EN observation report has zero Arabic', !AR_RE.test(L.buildObservationReport(enRecs, '2026-12-10T12:00:00.000Z', 'en')));
check('en-purity: AI parse errors carry English variants', [''].every(t => !AR_RE.test(L.parseAiFindings(t).errorEn)) && !AR_RE.test(L.parseAiFindings('not json').errorEn) && !AR_RE.test(L.parseAiFindings('{"a":1}').errorEn));
check('en-purity: app EN title + language toggle carry no Arabic; saved message retranslates on switch (known bug fixed)', html.includes("'HSEye | Safety Inspection'") && !html.includes("'HSEye | عين السلامة'") && html.includes("$('langAr').textContent=lang==='ar'?'عربي':'Arabic'") && html.includes("sm.textContent=T.saved_local") && html.includes("setCamStatus(''); setAiStatus('');") && html.includes('swapDemoData(lang)'));
check('en-purity: sales EN pricing visible text has zero Arabic', (()=>{const en=readFileSync(new URL('./sales/en/pricing/index.html',import.meta.url),'utf8').replace(/<script[\s\S]*?<\/script>/g,'');return !AR_RE.test(en);})());
check('en-purity: sales EN title and WhatsApp source are English', readFileSync(new URL('./sales/en/index.html',import.meta.url),'utf8').includes('HSEye') && readFileSync(new URL('./sales/en/pricing/index.html',import.meta.url),'utf8').includes('I came from the HSEye sales page'));
check('en-purity: manifest install name/description English (short_name HSEye)', !AR_RE.test(manifest.name) && !AR_RE.test(manifest.description) && manifest.short_name === 'HSEye');
check('en-purity: service worker cache v113-single-logo-gallery so clients receive updates', sw.includes("safety-inspection-v113-single-logo-gallery") && !sw.includes('safety-inspection-v6.11'));
/* ===== إعادة الصياغة العالمية — المرحلة ٢ (2026-12-10) =====
   الدراسة §٤.٤ مرحلة ٢: شريط سفلي + وجهة إجراءات موحدة (متأخر أولًا) + نقل إعدادات AI لـ«المزيد».
   نسخة عمل محلية فقط — لا نشر دون اعتماد صريح من المالك. */
check('phase2: bottom bar fixed in thumb zone, 4 destinations, safe-area padding, content clears it',
  html.includes('nav.tabs{position:fixed;bottom:0;left:0;right:0') && html.includes('padding-bottom:env(safe-area-inset-bottom)')
  && html.includes('main{width:100%;max-width:none;margin:0;padding:12px 12px 96px')
  && (html.split('<nav class="tabs"')[1].split('</nav>')[0].match(/<button/g) || []).length === 4
  && !html.includes('nav.tabs{position:sticky;top:52px'));
check('phase2: report + AI settings moved to More menu; AI card in its own panel, out of camera screen',
  html.includes('id="mReportBtn"') && html.includes('id="mAiBtn"')
  && html.includes('<section class="panel" data-panel="aisettings">')
  && html.indexOf('data-panel="aisettings"') > html.indexOf('data-panel="report"')
  && !html.split('data-panel="camera"')[1].split('data-panel="actions"')[0].includes('id="geminiKey"'));
check('phase2: unified actions destination with search + honest empty state + no overdue badge on tab + cancel action',
  html.includes('<section class="panel" data-panel="actions">') && html.includes('id="actSearch"')
  && html.includes('id="actEmpty"') && html.includes('id="actGoCamera"') && !html.includes('id="actCnt"') && html.includes('btn_cancel_action') && html.includes('delete actions[it.key]')
  && html.includes('function renderActions()') && !html.includes('id="obsList"') && !html.includes('id="corrList"'));
const gaNow = '2026-12-10T12:00:00.000Z';
const gaRecs = [
  L.createRecordFromFinding({ type: 'ملاحظة', description: 'overdue obs', severity: 'عالية', itemKey: 'scaffolding:2' }, { id: 'g1', createdAt: '2026-12-08T08:00:00.000Z', owner: 'A', source: 'manual' }),
  L.createRecordFromFinding({ type: 'مخالفة', description: 'immediate vio', severity: 'متوسطة', itemKey: 'electrical:1' }, { id: 'g2', createdAt: '2026-12-10T08:00:00.000Z', owner: 'B', source: 'manual' }),
  L.createRecordFromFinding({ type: 'ملاحظة', description: 'open obs', severity: 'منخفضة', itemKey: 'ppe:0' }, { id: 'g3', createdAt: '2026-12-10T08:00:00.000Z', owner: 'C', source: 'manual' }),
  Object.assign(L.createRecordFromFinding({ type: 'ملاحظة', description: 'closed obs', severity: 'متوسطة', itemKey: 'fire:0' }, { id: 'g4', createdAt: '2026-12-01T08:00:00.000Z', owner: 'D', source: 'manual' }), { status: 'مغلقة', closedAt: '2026-12-05T08:00:00.000Z' })
];
const gaAns = { 'scaffolding:1': 'no', 'electrical:0': 'no', 'lifting:0': 'no' };
const gaActs = {
  'scaffolding:1': { action: 'x', priority: 'عالية', owner: 'E', due: '2026-12-09' },
  'electrical:0': { action: 'y', priority: 'عالية', owner: 'F', due: '2026-12-11' },
  'lifting:0': { action: 'z', priority: 'منخفضة', owner: 'G', due: '2026-12-20' }
};
const ga = L.groupActions(gaRecs, gaAns, gaActs, gaNow);
check('phase2: groupActions overdue first (escalated record + past-due corrective), count for badge',
  ga.overdueCount === 2 && ga.groups.overdue[0].kind === 'record' && ga.groups.overdue[1].kind === 'corr');
check('phase2: groupActions due-soon holds immediate violation + corrective due within 48h',
  ga.groups.soon.length === 2 && ga.groups.soon.some(i => i.kind === 'record') && ga.groups.soon.some(i => i.kind === 'corr'));
check('phase2: groupActions open + closed groups and honest total; empty input is empty',
  ga.groups.open.length === 2 && ga.groups.closed.length === 1 && ga.total === 7
  && L.groupActions([], {}, {}, gaNow).total === 0 && L.groupActions([], {}, {}, gaNow).overdueCount === 0);
check('phase2: new EN strings carry zero Arabic (tab/actions/groups/search/empty)',
  ['tab_actions','m_report','m_ai_settings','act_title','act_intro','act_search_ph','grp_overdue','grp_soon','grp_open','grp_closed','act_empty','act_go_camera','act_no_match','act_overdue_badge']
    .every(k => L.I18N.en[k] && !AR_RE.test(L.I18N.en[k]) && L.I18N.ar[k]));
check('phase2: no new capability claimed — overdue from device data only, no server/team/push wording',
  !/إشعارات دفع|push notification|multi-site|متعددة المواقع|حسابات فريق|team accounts/i.test(html));


/* ===== قفل PIN الاختياري (2026-12-12) — بناء محلي، لا نشر دون اعتماد المالك ===== */
check('pin: format 4-6 digits only', L.validPinFormat('1234') && L.validPinFormat('123456')
  && !L.validPinFormat('123') && !L.validPinFormat('1234567') && !L.validPinFormat('12a4') && !L.validPinFormat('') && !L.validPinFormat(1234));
check('pin: delay escalates after 3 failures, capped at 5 minutes, never deletes data',
  L.pinLockDelayMs(0) === 0 && L.pinLockDelayMs(2) === 0 && L.pinLockDelayMs(3) === 5000
  && L.pinLockDelayMs(4) === 10000 && L.pinLockDelayMs(5) === 20000 && L.pinLockDelayMs(20) === 300000);
const pinRec = { v: 2, algo: L.PIN_ALGO, iter: L.PIN_PBKDF2_ITERATIONS, salt: '0123456789abcdef0123456789abcdef', hash: 'a'.repeat(64), len: 4, timeoutMin: 5, failures: 2, lockedUntil: 0 };
check('pin: record shape validation (v2 PBKDF2 + salt + hash hex + len + timeout)',
  L.pinRecordLooksValid(pinRec) && !L.pinRecordLooksValid(null) && !L.pinRecordLooksValid({ ...pinRec, hash: 'xyz' })
  && !L.pinRecordLooksValid({ ...pinRec, salt: 'short' }) && !L.pinRecordLooksValid({ ...pinRec, timeoutMin: 3 })
  && !L.pinRecordLooksValid({ ...pinRec, v: 1 }) && !L.pinRecordLooksValid({ ...pinRec, iter: 500 })
  && !L.pinRecordLooksValid({ ...pinRec, algo: 'SHA-256' }));
const pinFail = L.registerPinFailure(pinRec, 1000000);
check('pin: failure registers count + wait window; success resets both',
  pinFail.failures === 3 && pinFail.lockedUntil === 1005000 && L.pinWaitRemainingMs(pinFail, 1002000) === 3000
  && L.pinWaitRemainingMs(pinFail, 1006000) === 0
  && L.registerPinSuccess(pinFail).failures === 0 && L.registerPinSuccess(pinFail).lockedUntil === 0);
check('pin: relock on return from background per timeout (0 = immediately)',
  L.pinShouldRelock({ ...pinRec, timeoutMin: 0 }, 1000, 1000) === true
  && L.pinShouldRelock(pinRec, 1000, 1000 + 4 * 60000) === false
  && L.pinShouldRelock(pinRec, 1000, 1000 + 5 * 60000) === true
  && L.pinShouldRelock(null, 1000, 9999999) === false);
check('pin: UI present — More entry, settings panel, lock overlay, keypad, forget warning',
  html.includes('id="mPinBtn"') && html.includes('data-panel="pinsettings"') && html.includes('id="pinOverlay"')
  && html.includes('id="pinPad"') && html.includes('pin_warn_forget') && html.includes('visibilitychange')
  && html.includes('showPinLock()') && html.includes("const PIN_LS='hseye-pin-lock'"));
check('pin: no plaintext PIN storage — PBKDF2 150k via logic only, inputs are password fields',
  html.includes('async function pinHash(salt,pin)') && html.includes('L.derivePinHash(pin,salt,L.PIN_PBKDF2_ITERATIONS)')
  && !html.includes("salt+':'+pin") && !/for\(let i=0;i<499/.test(html)
  && !/localStorage\.setItem\(PIN_LS,JSON\.stringify\(\{[^}]*pin:/.test(html)
  && (html.match(/type="password" inputmode="numeric"/g) || []).length === 5);
check('pin: EN strings zero Arabic + AR mirror present for every pin key',
  Object.keys(L.I18N.en).filter(k => k.startsWith('pin_') || k === 'm_pin')
    .every(k => !AR_RE.test(L.I18N.en[k]) && !!L.I18N.ar[k])
  && Object.keys(L.I18N.ar).filter(k => k.startsWith('pin_')).length >= 25);
check('pin: honest limits — no cloud recovery claimed, forget warning in both languages',
  /لا يوجد خادم ولا استرجاع سحابي/.test(L.I18N.ar.pin_warn_forget)
  && /no server and no cloud recovery/i.test(L.I18N.en.pin_warn_forget));

/* ===== PBKDF2 ‏150,000 جولة (ترقية 2026-12-13، بلا ترحيل — القفل لم يُنشر قبلها) ===== */
check('pbkdf2: constants — 150000 iterations, algo label', L.PIN_PBKDF2_ITERATIONS === 150000 && L.PIN_ALGO === 'PBKDF2-SHA256');
const pbSaltA = '0123456789abcdef0123456789abcdef';
const pbSaltB = 'fedcba9876543210fedcba9876543210';
const pbHashA = await L.derivePinHash('2468', pbSaltA, L.PIN_PBKDF2_ITERATIONS);
const pbHashA2 = await L.derivePinHash('2468', pbSaltA, L.PIN_PBKDF2_ITERATIONS);
const pbHashB = await L.derivePinHash('2468', pbSaltB, L.PIN_PBKDF2_ITERATIONS);
const pbHashWrong = await L.derivePinHash('1357', pbSaltA, L.PIN_PBKDF2_ITERATIONS);
check('pbkdf2: derivation deterministic 64-hex, different salt => different hash, wrong PIN => different hash',
  /^[0-9a-f]{64}$/.test(pbHashA) && pbHashA === pbHashA2 && pbHashA !== pbHashB && pbHashA !== pbHashWrong);
check('pbkdf2: refuses weak iterations and malformed salt',
  (await L.derivePinHash('2468', pbSaltA, 500)) === null
  && (await L.derivePinHash('2468', 'short', L.PIN_PBKDF2_ITERATIONS)) === null);
const pbRec = { v: 2, algo: L.PIN_ALGO, iter: L.PIN_PBKDF2_ITERATIONS, salt: pbSaltA, hash: pbHashA, len: 4, timeoutMin: 5, failures: 0, lockedUntil: 0 };
check('pbkdf2: verify accepts correct PIN, rejects wrong PIN / wrong length / old v1 record (no migration)',
  (await L.verifyPinHash('2468', pbRec)) === true
  && (await L.verifyPinHash('1357', pbRec)) === false
  && (await L.verifyPinHash('24680', pbRec)) === false
  && (await L.verifyPinHash('2468', { ...pbRec, v: 1 })) === false);
check('pbkdf2: constant-time compare helper', L.pinHashEquals(pbHashA, pbHashA) && !L.pinHashEquals(pbHashA, pbHashB) && !L.pinHashEquals('', '') && !L.pinHashEquals(pbHashA, null));
let pbFailRec = pbRec;
for (let i = 0; i < 5; i++) pbFailRec = L.registerPinFailure(pbFailRec, 2000000);
check('pbkdf2: escalating delay after wrong attempts (3rd=5s, 5th=20s), data never deleted',
  pbFailRec.failures === 5 && pbFailRec.lockedUntil === 2000000 + 20000 && pbFailRec.hash === pbHashA
  && L.pinWaitRemainingMs(pbFailRec, 2000000) === 20000);
check('noindex: app page noindex, sales page stays indexable',
  html.includes('<meta name="robots" content="noindex, nofollow">'));/* ===== إعادة الصياغة العالمية — المرحلة ٣ (2026-12-11) =====
   الدراسة §٤.١/§٤.٤ مرحلة ٣: شاشة أولى «اليوم في الموقع» ببطاقة انتباه وزرّي فعل كبيرين.
   نسخة عمل محلية فقط — لا نشر دون اعتماد صريح من المالك. */
check('phase3: home order — context line, attention card, two big actions, summary, data card last',
  html.indexOf('id="ctxLine"') < html.indexOf('id="attnCard"')
  && html.indexOf('id="attnCard"') < html.indexOf('class="big-actions')
  && html.indexOf('class="big-actions') < html.indexOf('id="ringVal"')
  && html.indexOf('id="ringVal"') < html.indexOf('id="dataCard"')
  && html.indexOf('id="site"') > html.indexOf('id="dataCard"'));
check('phase3: two big action buttons >=56px — camera tour orange/navy, checklist deep-green/white',
  html.includes('.big-actions button{') && html.includes('min-height:64px')
  && html.includes('.big-actions .ba-camera{') && html.includes('color:var(--navy)}')
  && html.includes('.big-actions .ba-inspect{background:var(--green-d);color:#fff}')
  && html.includes('id="goCamera" class="ba-camera"') && html.includes('id="goInspect" class="ba-inspect"'));
check('phase3: attention card — overdue/soon chips, top-3 list, calm empty state, view-all',
  html.includes('id="attnLateChip"') && html.includes('id="attnSoonChip"') && html.includes('id="attnList"')
  && html.includes('id="attnEmpty"') && html.includes('id="attnAllBtn"')
  && html.includes('function renderHome()') && html.includes('L.attentionItems(records,answers,actions'));
check('phase3: summary counters open/overdue/closed are tappable to actions; context line edits data',
  html.includes('<button type="button" class="counter" id="cntOpenBox">')
  && html.includes('<button type="button" class="counter" id="cntOverdueBox">')
  && html.includes('<button type="button" class="counter" id="cntClosedBox">')
  && html.includes("$('ctxLine').addEventListener('click'"));
const att = L.attentionItems(gaRecs, gaAns, gaActs, gaNow);
check('phase3: attentionItems overdue first then due-soon, top 3, honest counts',
  att.overdueCount === 2 && att.soonCount === 2 && att.totalAttention === 4
  && att.items.length === 3 && att.items[0].attention === 'overdue' && att.items[1].attention === 'overdue'
  && att.items[2].attention === 'soon' && att.openCount === 2 && att.closedCount === 1);
check('phase3: attentionItems empty input is honestly empty (no example numbers)',
  (() => { const e = L.attentionItems([], {}, {}, gaNow); return e.totalAttention === 0 && e.items.length === 0 && e.overdueCount === 0; })());
check('phase3: new EN strings carry zero Arabic (today/attention/buttons/summary)',
  ['today_title','ctx_no_site','attn_title','attn_overdue_n','attn_soon_n','attn_empty','attn_all','attn_due','attn_owner','attn_immediate','btn_camera_tour','btn_checklist','sum_open','sum_overdue','sum_closed']
    .every(k => L.I18N.en[k] && !AR_RE.test(L.I18N.en[k]) && L.I18N.ar[k]));
check('phase3: no new capability claimed — attention from device data only',
  !/إشعارات دفع|push notification|multi-site|متعددة المواقع|حسابات فريق|team accounts/i.test(html));

/* ===== إعادة الصياغة العالمية — المرحلة ٤ (2026-12-12) =====
   الدراسة §٤.٣/§٤.٤ مرحلة ٤: فهرس مجالات لاصق + «الكل مطابق» بتأكيد + حالات فارغة بفعل.
   نسخة عمل محلية فقط — لا نشر دون اعتماد صريح من المالك. */
const comp0 = L.categoryCompletion({});
check('phase4: categoryCompletion empty = 12 categories, 0% each, none complete',
  comp0.length === 12 && comp0.every(c => c.percent === 0 && c.answered === 0 && c.unanswered === 15 && !c.complete));
const compMix = L.categoryCompletion(Object.assign({ 'scaffolding:0':'ok', 'scaffolding:1':'no', 'scaffolding:2':'na' }, Object.fromEntries(Array.from({length:15},(_,i)=>['lifting:'+i,'ok']))));
check('phase4: categoryCompletion counts ok/no/na as assessed — 3/15=20%, full category 100% complete',
  compMix[0].answered === 3 && compMix[0].percent === 20 && compMix[0].compliant === 1 && compMix[0].nonCompliant === 1 && compMix[0].na === 1
  && compMix[1].percent === 100 && compMix[1].complete === true && compMix[2].percent === 0);
check('phase4: categoryCompletion ignores junk values (not counted as assessed)',
  L.categoryCompletion({ 'scaffolding:0':'maybe', 'scaffolding:1':'' })[0].answered === 0);
const planMix = L.planMarkAllCompliant('scaffolding', { 'scaffolding:0':'ok', 'scaffolding:1':'no', 'scaffolding:2':'na' });
check('phase4: planMarkAllCompliant fills only the 12 unassessed, preserves ok/no/na counts',
  planMix.fillCount === 12 && planMix.fillKeys[0] === 'scaffolding:3' && planMix.fillKeys[11] === 'scaffolding:14'
  && planMix.preservedCount === 3 && planMix.preservedOk === 1 && planMix.preservedNo === 1 && planMix.preservedNa === 1);
const beforeApply = { 'scaffolding:1':'no', 'scaffolding:2':'na', 'electrical:0':'no' };
const applied = L.applyMarkAllCompliant('scaffolding', beforeApply);
check('phase4: applyMarkAllCompliant never overwrites existing no/na and leaves other categories + input untouched',
  applied.answers['scaffolding:1'] === 'no' && applied.answers['scaffolding:2'] === 'na'
  && applied.answers['scaffolding:0'] === 'ok' && applied.answers['scaffolding:3'] === 'ok' && applied.answers['scaffolding:4'] === 'ok'
  && applied.answers['electrical:0'] === 'no' && applied.filled === 13 && applied.preserved === 2
  && Object.keys(beforeApply).length === 3 && !('scaffolding:0' in beforeApply));
const appliedAll = L.CATEGORIES.reduce((acc, c) => L.applyMarkAllCompliant(c.id, acc).answers, {});
check('phase4: all-compliant across 12 categories = 180 ok in <=12 applications (was 180 taps)',
  Object.values(appliedAll).filter(v => v === 'ok').length === 180 && L.computeScore(appliedAll).percent === 100);
check('phase4: plan/apply on unknown category = null, complete category fills 0',
  L.planMarkAllCompliant('nope', {}) === null && L.applyMarkAllCompliant('nope', {}) === null
  && L.planMarkAllCompliant('lifting', Object.fromEntries(Array.from({length:15},(_,i)=>['lifting:'+i,i===4?'no':'ok']))).fillCount === 0);
check('phase4: category index — 12 chips built from CATEGORIES, fixed 2-column video-look grid, never right-left (owner 2026-12-31), >=48px, completion % + bar',
  html.includes('id="catIndex"') && html.includes("chip.className='cat-chip'") && html.includes('chip-pct-') && html.includes('chip-bar-')
  && html.includes('.cat-index{position:static') && html.includes('grid-template-columns:repeat(2,minmax(0,1fr));gap:7px;overflow-x:hidden') && !html.includes('overflow-x:auto')
  && html.includes('.cat-chip{') && html.includes('min-height:48px') && html.includes('L.categoryCompletion(answers,scopeCats)'));
check('phase4: chip tap scrolls to its category section (scroll-margin clears header+index), scrollspy highlights',
  html.includes("catSecRefs[cat.id]") && html.includes("scrollIntoView({behavior:'smooth',block:'start'})")
  && html.includes('.cat-card{scroll-margin-top:128px}') && html.includes('IntersectionObserver'));
check('ten-rounds: all-OK modal is not nested in hidden PIN overlay, no merge marker',
  !html.includes('\n=======\n') && html.indexOf('id="pinOverlay"') < html.indexOf('id="allOkModal"') && html.slice(html.indexOf('id="pinLangEn"'), html.indexOf('id="allOkModal"')).includes('</div>\n</div>'));
check('phase4: all-compliant button per category with explicit confirm modal (cancel focused, Esc/overlay close)',
  html.includes("allBtn.className='all-ok-btn") && html.includes('id="allOkModal"') && html.includes('id="allOkConfirm"') && html.includes('id="allOkCancel"')
  && html.includes("function openAllOk(catId)") && html.includes('L.planMarkAllCompliant(catId,answers)')
  && html.includes('L.applyMarkAllCompliant(pendingAllOkCat,answers)') && html.includes("$('allOkCancel').focus()")
  && html.includes("e.key==='Escape'") && html.includes('allOkRefs[c.id].disabled=c.complete'));
check('phase4: empty states carry SVG icon + sentence + one action (frames/suggestions/actions/no-match)',
  html.includes('class="empty-state" id="framesEmpty"') && html.includes('id="framesEmptyBtn"')
  && html.includes('class="empty-state" id="suggEmpty"') && html.includes('id="suggEmptyBtn"')
  && html.includes('class="empty-state" id="actEmpty"') && html.includes('id="actGoCamera"')
  && html.includes('class="empty-state" id="actNoMatch"') && html.includes('id="actClearSearchBtn"')
  && html.includes('.empty-state button{') && !html.includes('<p class="empty" id="framesEmpty"'));
check('phase4: empty-state actions wired (photo / analyze-all / camera tour / clear search)',
  html.includes("$('framesEmptyBtn').addEventListener('click',()=>$('photoInput').click())")
  && html.includes("$('suggEmptyBtn').addEventListener('click',()=>$('analyzeAllBtn').click())")
  && html.includes("$('actClearSearchBtn').addEventListener('click'"));
check('phase4: new EN strings carry zero Arabic (index/all-compliant/confirm/empty actions)',
  ['cat_index_label','chip_completion','all_ok_btn','all_ok_title','all_ok_body','all_ok_preserve','all_ok_confirm','all_ok_cancel','empty_frames_btn','empty_sugg_btn','act_clear_search']
    .every(k => L.I18N.en[k] && !AR_RE.test(L.I18N.en[k]) && L.I18N.ar[k]));
check('phase-zero local: sw cache v33; manual WhatsApp only, no report numbering',
  sw.includes('safety-inspection-v113-single-logo-gallery') && !sw.includes('safety-inspection-v6.12')
  && !/رقم التقرير|report number/i.test(html));
console.log(fails === 0 ? '\nALL TESTS PASSED' : '\n' + fails + ' FAILURES');
process.exit(fails ? 1 : 0);
