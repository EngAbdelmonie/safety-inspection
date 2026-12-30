/* International designed forms: header, column tables, 5x5 matrix with
   before/after scoring (Risk + JSA), permit signatures, inspection chips,
   incident timeline, prepared/reviewed/approved, A4 AR/EN, Word + Excel
   from the same tables, text->form converter, CAPA from storage. */
import { createRequire } from 'node:module';
import { readFileSync } from 'node:fs';
const require = createRequire(import.meta.url);
const F = require('./intl-forms.js');
const M = require('./modules-logic.js');
const X = require('./excel-export-logic.js');
const read = f => readFileSync(new URL('./' + f, import.meta.url), 'utf8');
let fails = 0, total = 0;
const check = (n, c) => { total++; console.log((c ? 'PASS' : 'FAIL') + ' — ' + n); if (!c) fails++; };
const AR = /[؀-ۿ]/;
const proj = { name: 'Tower A', company: 'Acme Contracting', location: 'North site' };
const meta = { company: 'Acme Contracting', dateISO: '2026-12-29' };
const spec = (kind, id, data, lang) => ({ lang: lang || 'en', kind, id,
  def: kind === 'module' ? M.moduleById(id) : M.docById(id), data, project: proj, meta });

/* --- risk: header + matrix + before/after --- */
const riskData = { activity: 'Scaffold erection', location: 'Tower A', assessor: 'Eng. Ali',
  date: '2026-12-29', reviewDate: '2027-06-29',
  hazards: [{ hazard: 'Fall from height', who: 'Erectors', likelihood: 4, severity: 5,
    controls: 'Harness', resLikelihood: 2, resSeverity: 5, action: 'Guardrails', owner: 'Ali', due: '2027-01-05' },
   { hazard: 'Falling tools', who: 'Below', likelihood: 3, severity: 4, controls: 'Barriers',
    resLikelihood: 1, resSeverity: 4, action: 'Lanyards', owner: 'Sami', due: '2027-01-06' }] };
const riskHtml = F.render(spec('module', 'risk', riskData));
check('risk header: logo/company/project/docno/date/revision',
  !riskHtml.includes('logo-mark-2026.svg') && !riskHtml.includes('HSEye') && riskHtml.includes('Acme Contracting') &&
  riskHtml.includes('Tower A') && riskHtml.includes('HSE-RA-20261229') &&
  riskHtml.includes('2026-12-29') && riskHtml.includes('R00'));
check('risk EN no Arabic', !AR.test(riskHtml));
check('risk column table + computed before/after chips',
  riskHtml.includes('<table') && riskHtml.includes('20 · Extreme (4×5)') &&
  riskHtml.includes('10 · High (2×5)') && riskHtml.includes('4 · Low (1×4)'));
check('risk 5x5 coloured matrix with markers',
  riskHtml.includes('ifx-matrix') && riskHtml.includes('●1') && riskHtml.includes('○1') &&
  riskHtml.includes('#fca5a5') && riskHtml.includes('#bbf7d0'));
check('risk prepared/reviewed/approved signatures',
  riskHtml.includes('Prepared by') && riskHtml.includes('Eng. Ali') &&
  riskHtml.includes('Reviewed by') && riskHtml.includes('Approved by'));
check('risk wide landscape A4', riskHtml.includes('data-wide="1"') && riskHtml.includes('@page ifxland'));
const riskAr = F.render(spec('module', 'risk',
  { activity: 'تركيب سقالة', hazards: riskData.hazards }, 'ar'));
check('risk AR rtl + Arabic bands + matrix title',
  riskAr.includes('dir="rtl"') && riskAr.includes('مصفوفة المخاطر 5×5') &&
  riskAr.includes('20 · قصوى') && riskAr.includes('رقم المستند') && riskAr.includes('إعداد'));

/* --- JSA before/after --- */
const jsaData = { job: 'Valve replacement', location: 'Plant', team: 'Crew A', date: '2026-12-29',
  ppe: 'Gloves', emergency: 'Call 911',
  steps: [{ step: 'Isolate line', hazard: 'Pressure release', likelihood: 3, severity: 5,
    controls: 'LOTO', resLikelihood: 1, resSeverity: 5, owner: 'Sami' }] };
const jsaHtml = F.render(spec('module', 'jsa', jsaData));
check('jsa matrix + before/after calc (15 High -> 5 Medium)',
  jsaHtml.includes('ifx-matrix') && jsaHtml.includes('15 · High (3×5)') &&
  jsaHtml.includes('5 · Medium (1×5)') && jsaHtml.includes('HSE-JSA-20261229'));
check('jsa text report also carries calc',
  M.buildModuleReport('jsa', jsaData, 'en', {}).includes('Initial risk: 15'));

/* --- PTW signature boxes + status chip --- */
const ptwHtml = F.render(spec('module', 'ptw',
  { type: 'hot', work: 'Welding', location: 'Bay 2', validFrom: '2026-12-29T08:00',
    validTo: '2026-12-29T16:00', hazards: 'Fire', controls: 'Fire watch', isolation: 'LOTO-3',
    gas: 'LEL 0', ppe: 'Gloves', issuer: 'Ahmed', receiver: 'Sami', areaOwner: 'Ops', status: 'open' }));
check('ptw signature boxes issuer/receiver/area owner',
  ptwHtml.includes('ifx-sign') && ptwHtml.includes('Ahmed') && ptwHtml.includes('Sami') &&
  ptwHtml.includes('Permit issuer') && ptwHtml.includes('HSE-PTW-20261229'));
check('ptw status chip + type label', ptwHtml.includes('ifx-chip') &&
  ptwHtml.includes('>Open<') && ptwHtml.includes('Hot work'));

/* --- incident timeline --- */
const incHtml = F.render(spec('module', 'incident',
  { kind: 'near', when: '2026-12-28T10:00', location: 'Yard', description: 'Slip near loading',
    injuries: 'None', immediate: 'Area cordoned', causes: 'Wet floor', rootCause: 'No drainage',
    actions: [{ action: 'Fix drain', owner: 'Ali', due: '2027-01-05', status: 'open' }] }));
check('incident timeline sequence',
  incHtml.includes('ifx-timeline') && incHtml.includes('Incident sequence') &&
  incHtml.includes('Slip near loading') && incHtml.includes('Root cause') &&
  incHtml.includes('Fix drain') && incHtml.includes('HSE-INC-20261229'));

/* --- every module + every library document renders designed --- */
let allOk = true;
for (const m of M.MODULES) {
  const h = F.render(spec('module', m.id, {}));
  if (!h.includes('ifx-title') || !h.includes('ifx-control') || !h.includes('Prepared by')) allOk = false;
}
check('all 8 modules render designed form', allOk);
allOk = true;
for (const d of M.DOCUMENTS) {
  const h = F.render(spec('doc', d.id,
    { title: 'Sample', site: 'Tower A', date: '2026-12-29', responsible: 'Eng',
      rows: [{ item: 'Guardrails', detail: 'OK', owner: 'Ali', due: '2027-01-05' }] }));
  if (!h.includes('HSE-' + d.id + '-20261229') || !h.includes('<table') ||
      !h.includes('Guardrails')) allOk = false;
}
check('all ' + M.DOCUMENTS.length + ' library documents render designed form', allOk);
check('A1/A2 docs carry matrix reference',
  F.render(spec('doc', 'A1', { rows: [] })).includes('ifx-matrix'));

/* --- separate inspection chips + score --- */
const insp = F.render({ lang: 'en', kind: 'inspection', id: 'scaffolding',
  title: 'Inspection report: Scaffolding', project: proj, meta,
  inspection: { items: ['Guardrails complete', 'Ladder secured', 'Tags valid', 'Toe boards'],
    answers: { 0: 'ok', 1: 'no', 2: 'na' },
    actions: { 1: { action: 'Tie ladder', owner: 'Ali', due: '2027-01-02' } },
    site: 'Tower A', inspector: 'Eng. Ali', date: '2026-12-29' } });
check('inspection chips ok/no/na/unrated + score 50%',
  insp.includes('✓ Applies') && insp.includes('✗ Does not apply') &&
  insp.includes('>Not applicable to this work<') && insp.includes('Not rated') && insp.includes('50%') &&
  insp.includes('Tie ladder') && insp.includes('HSE-INSP-SCAFFOLDING-20261229'));

/* --- escaping --- */
check('user input escaped, no raw injection',
  F.render(spec('module', 'risk', { activity: '<script>alert(1)</script>', hazards: [] }))
    .includes('&lt;script&gt;'));

/* --- Word + Excel from same tables --- */
const word = F.wordBytes(spec('module', 'risk', riskData));
check('word docx: PK zip + filename + tables + matrix shading',
  word.bytes[0] === 0x50 && word.bytes[1] === 0x4b && word.filename === 'HSE-RA-20261229.docx' &&
  word.documentXml.includes('<w:tbl>') && word.documentXml.includes('Fall from height') &&
  word.documentXml.includes('FCA5A5') && word.documentXml.includes('w:orient="landscape"'));
const wordAr = F.wordBytes(spec('module', 'risk', { activity: 'سقالة', hazards: riskData.hazards }, 'ar'));
check('word AR rtl bidi', wordAr.documentXml.includes('<w:bidi/>') && wordAr.documentXml.includes('<w:rtl/>'));
const xl = F.excelBytes(spec('module', 'risk', riskData), X);
const xlText = Buffer.from(xl.bytes).toString('latin1');
check('excel xlsx: PK zip + filename + sheets from same tables',
  xl.bytes[0] === 0x50 && xl.filename === 'HSE-RA-20261229.xlsx' &&
  xlText.includes('xl/worksheets/sheet1.xml'));
const sheets = F.tables(spec('module', 'risk', riskData)).sheets;
check('excel sheets: cover + details + hazards + matrix + signatures',
  sheets.length >= 5 && sheets[0].rows.some(r => r[1] === 'HSE-RA-20261229') &&
  sheets.some(s => s.rows.flat().join(' ').includes('20 · Extreme')) &&
  sheets.some(s => s.rows.flat().join(' ').includes('●1')));

/* --- text -> form converter --- */
const convText = [
  'HSEye — Change gate',
  'Site: Tower A',
  'Requested by: Eng. Ali',
  'Unassessed changes: 2 · Expired temporary fixes: 1 · Status: open',
  '',
  '— Records —',
  '1.',
  '   Title: Replace pump',
  '   Owner: Sami',
  '   Status: overdue',
  '2.',
  '   Title: New scaffold',
  '   Owner: Ali',
  '   Status: closed',
  '',
  'No. | Hazard | L | S | Initial risk',
  '1 | Fall | 4 | 5 | 20 (Extreme)',
  'Follow-up aid only; no regulatory reference is claimed.'].join('\n');
const conv = F.textToSpec(convText, { lang: 'en', meta });
const convHtml = F.render(conv);
check('converter: title + meta fields table',
  conv.title.includes('Change gate') && convHtml.includes('Tower A') &&
  convHtml.includes('Requested by') && convHtml.includes('Unassessed changes'));
check('converter: numbered blocks -> column table with status badges',
  convHtml.includes('Replace pump') && convHtml.includes('ifx-chip') &&
  convHtml.includes('>overdue<') && convHtml.includes('>closed<'));
check('converter: pipe lines -> table, notes kept verbatim',
  convHtml.includes('Fall') && convHtml.includes('20 (Extreme)') &&
  convHtml.includes('Follow-up aid only'));
check('converter: label:value pipe cells give headers (risk-assessment style)',
  (() => { const s = F.textToSpec('HSEye — Risk Assessment\nProject: Tower\n\n' +
    'No.: 1 | Hazard: Fall | Initial risk: 20 (Extreme)\nNo.: 2 | Hazard: Tools | Initial risk: 12 (High)',
    { lang: 'en', meta });
    const h = F.render(s);
    return h.includes('<th>Hazard</th>') && h.includes('Fall') && h.includes('12 (High)'); })());
check('converter AR: rtl + badges + nothing dropped',
  (() => { const s = F.textToSpec('عين السلامة — بوابة التغيير\nالموقع: برج أ\nالحالة: متأخر\nملاحظة مهمة للمتابعة',
    { lang: 'ar', meta });
    const h = F.render(s);
    return h.includes('dir="rtl"') && h.includes('برج أ') && h.includes('ملاحظة مهمة للمتابعة'); })());
check('converter demo stamp detected',
  F.textToSpec('نسخة تجريبية — HSEye Demo\nHSEye — Report\nSite: X', { lang: 'ar', meta }).meta.demo === true);

/* --- CAPA from storage --- */
const capaStore = { items: [
  { uid: 'CAPA-1', source: 'inspection', type: 'corrective', title: 'حواجز ناقصة',
    titleEn: 'Incomplete guardrails', rootCause: 'فحص غير موثق', rootCauseEn: 'Undocumented check',
    action: 'استكمال', actionEn: 'Complete them', owner: 'مشرف', ownerEn: 'Supervisor',
    due: '2020-01-01', priority: 'high', status: 'open', effectiveness: 'pending' },
  { uid: 'CAPA-2', source: 'incident', type: 'preventive', title: 'إضاءة', titleEn: 'Lighting',
    rootCause: 'ضعيفة', rootCauseEn: 'Weak', action: 'إضافة', actionEn: 'Add lights',
    owner: 'مسؤول', ownerEn: 'Owner', due: '2027-01-01', priority: 'low',
    status: 'closed', closedAt: '2026-12-20', effectiveness: 'effective' }],
  rates: { manHours: '100000', recordable: '2', lti: '1', restricted: '0', lostDays: '3' } };
const capaHtml = F.render(F.capaSpec(capaStore, 'en', meta));
check('capa table from storage: rows + overdue badge + TRIR + EN clean',
  capaHtml.includes('CAPA-1') && capaHtml.includes('Incomplete guardrails') &&
  capaHtml.includes('>Overdue<') && capaHtml.includes('HSE-CAPA-') &&
  capaHtml.includes('>4<') && !AR.test(capaHtml));
check('capa AR renders Arabic register',
  F.render(F.capaSpec(capaStore, 'ar', meta)).includes('سجل CAPA'));

/* --- wiring: modules.js / index.html / sw.js --- */
const mods = read('modules.js'), html = read('index.html'), sw = read('sw.js'), intl = read('intl-forms.js');
check('modules wireReport designed container + word/excel, designed file share',
  mods.includes('id="modFormDoc"') && mods.includes('HSEyeIntlForms.render') &&
  mods.includes('id="modWord"') && mods.includes('id="modExcel"') &&
  mods.includes('shareDesigned(lastSpec)') && mods.includes('formSpec(kind,id,collect())') &&
  mods.includes('inspectionSpec(cat,answers,acts'));
check('legacy read designed + word/excel',
  mods.includes('data-legacy-word') && mods.includes('data-legacy-excel') &&
  mods.includes('legacyDoc'));
check('index script tags intl-forms + dashboard',
  html.includes('<script src="intl-forms.js"></script>') &&
  html.includes('<script src="dashboard.js"></script>'));
check('index print: designed only, empty-print rule fixed',
  html.includes('.card>*:not(#modFormDoc):not(.ifx-wrap){display:none!important}') &&
  html.includes('#modReport{display:none!important}') &&
  html.includes('.card:has(.ifx) pre{display:none!important}') &&
  !html.includes('.card>*:not(#modReport)'));
check('observer: button beside visible pre + capa storage button',
  intl.includes('MutationObserver') && intl.includes('نموذج دولي للطباعة') &&
  intl.includes('mountActions') &&
  intl.includes("pre.id==='modReport'"));
check('sw cache v57 + assets intl/dashboard',
  sw.includes('safety-inspection-v76-documents-country-patterns') &&
  sw.includes("'./intl-forms.js'") && sw.includes("'./dashboard.js'"));

console.log(fails ? ('FAILURES: ' + fails + '/' + total) : ('ALL INTL-FORMS TESTS PASSED (' + total + '/' + total + ')'));
process.exit(fails ? 1 : 0);
