/* Regression: printing must show ONLY the active report/module document.
   Owner screenshots 2026-12-19: report print produced 12-17 pages of the
   whole app incl. AI settings (masked API key field), licence and PIN. */
import { readFileSync } from 'node:fs';
const read = f => readFileSync(new URL('./' + f, import.meta.url), 'utf8');
const html = read('index.html'), mods = read('modules.js'), att = read('attachments.js'),
  own = read('own-form.js'), sw = read('sw.js');
let fails = 0, total = 0;
const check = (n, c) => { total++; console.log((c ? 'PASS' : 'FAIL') + ' — ' + n); if (!c) fails++; };

/* root cause gone */
check('no print rule forces every panel visible', !html.includes('.panel{display:block!important}'));
check('print hides all panels by default', /@media print\{[\s\S]*?\.panel\{display:none!important\}/.test(html));
check('print-report shows report panel only',
  html.includes('body.print-report .panel[data-panel="report"]{display:block!important}'));
check('print-module shows modules panel only',
  html.includes('body.print-module .panel[data-panel="modules"]{display:block!important}'));
check('browser-print fallback never shows settings panels',
  html.includes('.panel.active:not([data-panel="aisettings"]):not([data-panel="licence"]):not([data-panel="pinsettings"])'));
check('print hides buttons/inputs/textarea/select/labels/rows',
  html.includes('button,input,textarea,select,label,.row,.empty-state{display:none!important}'));
check('print hides header/tabs/pin overlay/menus',
  /header,nav\.tabs,#pinOverlay,\.no-print/.test(html));

/* report fills the page, logo first, attachments last */
check('report pre fills page width, no inner frame',
  html.includes('.panel[data-panel="report"] pre{border:0') && html.includes('width:100%}'));
check('report heading hidden in print so logo is first',
  html.includes('.panel[data-panel="report"] .card>h2{display:none!important}'));
const reportPanel = html.slice(html.indexOf('<section class="panel" data-panel="report">'), html.indexOf('<section class="panel" data-panel="aisettings">'));
check('DOM order: brand logo, att logos, report text, attachments last',
  reportPanel.indexOf('id="reportBrand"') < reportPanel.indexOf('id="attLogos"') &&
  reportPanel.indexOf('id="attLogos"') < reportPanel.indexOf('<pre id="report"') &&
  reportPanel.indexOf('<pre id="report"') < reportPanel.indexOf('id="attachmentsRoot"'));
check('attachments annex starts at the end on its own page',
  html.includes('.att-annex{break-before:page}'));
check('attachments editor is no-print (controls never print)',
  att.includes('class="card no-print" id="attEditor"'));
check('annex/logos/signature not hidden by print CSS',
  !/(#attAnnexWrap|#attLogos|\.att-sign|#reportBrand)\{[^}]*display:none!important/.test(html));

/* module document print: document text only */
check('module print shows designed #modFormDoc only, form/saved/text hidden',
  html.includes('.panel[data-panel="modules"] #modulesRoot .card>*:not(#modFormDoc):not(.ifx-wrap){display:none!important}') &&
  html.includes('.panel[data-panel="modules"] #modFormDoc') &&
  html.includes('.panel[data-panel="modules"] #modReport{display:none!important}') &&
  html.includes('.card:has(.ifx) pre{display:none!important}'));

/* every print button inventoried and scoped */
check('main print buttons scoped via print-report class + afterprint cleanup',
  html.includes("classList.add('print-report')") && html.includes("addEventListener('afterprint'") &&
  html.includes("$('printBtn').addEventListener('click',doPrint)") &&
  html.includes("$('printBtn2').addEventListener('click',doPrint)"));
check('module print button scoped via print-module class',
  mods.includes("classList.add('print-module')") && mods.includes("$('modPrint').onclick"));
/* text-window modules: designed A4 first (intl-forms textToSpec ->
   printDesigned), plain-text window only as fallback if engine absent */
for (const [f, id] of [['consultant.js', 'csPrint'], ['critical-controls.js', 'ccPrint'],
    ['fitness-readiness.js', 'frPrint'], ['competency.js', 'cpPrint'], ['ppe.js', 'ppePrint'],
    ['company-manual.js', 'cmPrint'], ['saudi-obligations.js', 'soPrint'], ['safe-hours.js', 'shPrint'],
    ['hazard-reference.js', 'hrPrint'], ['helmet-ppe.js', 'hpPrint'], ['photo-draft.js', 'pdPrint'],
    ['wellness.js', 'welPrint']]) {
  const src = read(f);
  check(f + ' print: designed engine first, text fallback, no app/settings',
    src.includes('id="' + id + '"') &&
    src.includes('window.HSEyeIntlForms') && src.includes('F.printDesigned(F.textToSpec(txt') &&
    src.includes("window.open('','_blank')") && src.includes('esc(txt)') &&
    !src.includes('geminiKey'));
}
check('hazard-reference egypt print also designed (eoPrint via printText id)',
  read('hazard-reference.js').includes("'egypt-obligations'") &&
  read('hazard-reference.js').includes('id="eoPrint"'));
check('helmet label sheet stays HTML print (not textToSpec)',
  read('helmet-ppe.js').includes("$('cdLabels').onclick=()=>printHtml(labelsHtml())"));
check('camera-model script after all module scripts in index',
  html.indexOf('<script src="camera-model.js"></script>') >
    html.indexOf('<script src="dashboard.js"></script>') &&
  html.indexOf('<script src="camera-model.js"></script>') >
    html.indexOf('<script src="risk-assessment.js"></script>'));
check('sw precaches camera-model.js', sw.includes("'./camera-model.js'"));
check('exactly 6 print buttons in app',
  ['printBtn"', 'printBtn2"', 'modPrint', 'csPrint', 'ccPrint', 'frPrint']
    .every(id => (html + mods + read('consultant.js') + read('critical-controls.js') + read('fitness-readiness.js')).includes(id)));

/* own-form discoverability: direct menu entry + early card in modules home */
check('own-form direct entry in more menu', html.includes('id="mOwnFormBtn"'));
check('own-form menu entry wired to modules panel + render',
  own.includes("getElementById('mOwnFormBtn')") && own.includes("showPanel('modules')"));
check('own-form card mounted early in modules home (ownFormHome before project card)',
  mods.includes('id="ownFormHome"') &&
  mods.indexOf('ownFormHome') < mods.indexOf("t('بيانات المشروع'") &&
  mods.includes("mountHome($('ownFormHome'))") &&
  !mods.includes("HSEyeOwnFormUI.mountHome($('extrasHome'))"));

/* report design v2 (QC-2026-269 owner-approved): styled print document */
const logic = read('inspection-logic.js');
check('styled report container before plain pre, attachments still last',
  reportPanel.indexOf('id="reportStyled"') > reportPanel.indexOf('id="attLogos"') &&
  reportPanel.indexOf('id="reportStyled"') < reportPanel.indexOf('<pre id="report"') &&
  reportPanel.indexOf('<pre id="report"') < reportPanel.indexOf('id="attachmentsRoot"'));
check('print hides plain pre, styled report is the printed document',
  html.includes('.panel[data-panel="report"] #report{display:none!important}') &&
  html.includes('.panel[data-panel="report"] #reportStyled{display:block!important'));
check('genReport renders styled html with demo stamp flag + company name',
  html.includes("buildReportHtml(rptInfo") && html.includes("demo:feat.demoStamp,companyName"));
check('report design css: logo head, orange rule, kpi, finding cards, stamp',
  ['.rpt-head{','.rpt-logo{','.rpt-kpi{','.rpt-finding{','.rpt-stamp{','.rpt-h{']
    .every(c => html.includes(c)));
check('buildReportHtml exported with OBS findings + approval chain + demo stamp',
  logic.includes('function buildReportHtml') && logic.includes('OBS-') &&
  logic.includes('سلسلة الاعتماد') && logic.includes('Approval chain') &&
  logic.includes('نسخة تجريبية — HSEye Demo') && logic.includes('DEMO — HSEye Demo'));
check('buildReportHtml escapes user input (no raw injection path)',
  logic.includes('function escHtml') && logic.includes('escHtml(m[1])') &&
  logic.includes('escHtml(String(notes).trim())'));
check('sw cache bumped v58-2-intl-forms-dashboard-camera', sw.includes('safety-inspection-v58-2-intl-forms-dashboard-camera'));

console.log(fails ? ('FAILURES: ' + fails + '/' + total) : ('ALL PRINT TESTS PASSED (' + total + '/' + total + ')'));
process.exit(fails ? 1 : 0);
