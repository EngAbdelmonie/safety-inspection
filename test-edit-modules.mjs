/* Edit-in-place for modules/documents/inspections + edited-preview print.
   Owner order 2026-12-30: engineer enters AND edits data in every file. */
import { readFileSync } from 'node:fs';
import vm from 'node:vm';
let fails = 0;
const check = (n, c) => { console.log((c ? 'PASS' : 'FAIL') + ' — ' + n); if (!c) fails++; };
const read = f => readFileSync(new URL('./' + f, import.meta.url), 'utf8');

function loadModules(lang) {
  const store = { 'safety-inspection-lang': lang };
  const sb = { console, setTimeout, URLSearchParams, location: { search: '' },
    localStorage: { getItem: k => store[k] ?? null, setItem: (k, v) => { store[k] = v; } },
    document: { addEventListener() {}, getElementById: () => null, querySelectorAll: () => [] } };
  sb.window = sb; sb.self = sb; vm.createContext(sb);
  for (const f of ['modules-logic.js', 'inspection-logic.js', 'modules.js'])
    vm.runInContext(read(f), sb, { filename: f });
  return sb.HSEyeModulesUI._test;
}
const T = loadModules('ar');

/* --- document/module edit-in-place: count unchanged, value changed --- */
const docList = [
  { title: 'Newer', savedAt: 't2', data: { title: 'Newer', decisions: 'keep me' } },
  { title: 'Old title', savedAt: 't1', data: { title: 'Old title', decisions: 'before' } }];
const edited = { title: 'Edited title', savedAt: 't1', updatedAt: 't3',
  data: { title: 'Edited title', decisions: 'after' } };
const r1 = T.upsertSaved(docList, edited, 1);
check('doc edit: count unchanged, no duplicate', r1.list.length === 2 && r1.created === false && r1.index === 1);
check('doc edit: value changed in same slot, savedAt kept, updatedAt set',
  r1.list[1].data.decisions === 'after' && r1.list[1].savedAt === 't1' && r1.list[1].updatedAt === 't3');
check('doc edit: other entry untouched (zero deletion)', r1.list[0].data.decisions === 'keep me');
check('doc edit: original list not mutated', docList[1].data.decisions === 'before');
const r2 = T.upsertSaved(r1.list, { title: 'Brand new', savedAt: 't4', data: {} }, null);
check('new doc: added once at top', r2.created === true && r2.list.length === 3 && r2.list[0].title === 'Brand new');
const r3 = T.upsertSaved(r2.list, r2.list[0], 0); /* save again after first save */
check('re-save after first save: still no duplicate', r3.list.length === 3 && r3.created === false);
check('stale edit index: falls back to new entry, no crash/loss',
  T.upsertSaved(docList, edited, 99).list.length === 3);

/* --- saved list + save button labels AR/EN --- */
const listAr = T.savedListHTML('doc:E6', r1.list);
check('saved list AR: clear تعديل + حذف buttons', listAr.includes('تعديل') && listAr.includes('حذف') &&
  listAr.includes('data-open="1"') && listAr.includes('آخر تعديل'));
check('editing: save label حفظ التعديل + new-blank way out',
  T.reportActionsHTML(true).includes('حفظ التعديل') && T.reportActionsHTML(true).includes('جديد فارغ'));
check('not editing: plain حفظ, new-blank hidden',
  />حفظ</.test(T.reportActionsHTML(false)) && T.reportActionsHTML(false).includes('display:none'));
const EN = loadModules('en');
const listEn = EN.savedListHTML('doc:E6', r1.list);
check('saved list EN clean: Edit/Delete, no Arabic',
  listEn.includes('Edit') && listEn.includes('Delete') && !/[؀-ۿ]/.test(listEn.replace(/Edited title|Newer/g, '')));
check('EN editing labels clean', EN.reportActionsHTML(true).includes('Save changes') &&
  EN.reportActionsHTML(true).includes('New blank') && !/[؀-ۿ]/.test(EN.reportActionsHTML(true)));

/* --- inspection save/restore: site/inspector/date+answers+actions --- */
const inspData = T.inspectionData('Tower A', 'Eng. Ali', '2026-12-30',
  { 0: 'ok', 1: 'no', 2: 'na' },
  { 1: { action: 'Fix guardrail', owner: 'Samir', due: '2027-01-05' } }, 'REPORT');
const restored = T.restoreInspectionData({ title: 'x', data: inspData });
check('inspection restore: site/inspector/date back',
  restored.site === 'Tower A' && restored.inspector === 'Eng. Ali' && restored.date === '2026-12-30');
check('inspection restore: answers + action box back',
  restored.answers[1] === 'no' && restored.answers[2] === 'na' &&
  restored.actions[1].action === 'Fix guardrail' && restored.actions[1].owner === 'Samir' &&
  restored.actions[1].due === '2027-01-05');
const legacy = T.restoreInspectionData({ data: { answers: { 0: 'no' }, report: 'OLD' } });
check('legacy inspection (answers+report only) restores, nothing dropped',
  legacy.answers[0] === 'no' && legacy.report === 'OLD' && legacy.site === '' && legacy.date === '');
const inspList = [{ title: 'Scaffolding — Tower A', savedAt: 't1', data: inspData }];
const inspEdited = { title: 'Scaffolding — Tower B', savedAt: 't1', updatedAt: 't2',
  data: T.inspectionData('Tower B', 'Eng. Ali', '2026-12-30', { 0: 'ok', 1: 'ok' }, {}, 'R2') };
const ri = T.upsertSaved(inspList, inspEdited, 0);
check('inspection edit-in-place: count unchanged, site changed',
  ri.list.length === 1 && ri.list[0].data.site === 'Tower B' && ri.created === false);

/* --- wiring in modules.js source --- */
const js = read('modules.js');
check('form open-for-edit passes index; save upserts same entry',
  js.includes('renderForm(kind,id,entries(key)[i].data,i)') &&
  (js.match(/upsertSaved\(entries\(key\),entry,curEdit\)/g) || []).length === 2);
check('inspection: saved list with تعديل/حذف wired',
  js.includes('id="inspSaved"') && js.includes('#inspSaved [data-open]') && js.includes('#inspSaved [data-del]'));
check('inspection restore visual: selected buttons + action boxes + score',
  js.includes("answers[i]===o[0]?' class=\"sel-'+o[0]") &&
  js.includes("answers[i]==='no'?' show'") && js.includes('showScore();'));
check('inspection save stores site/inspector/date+answers+actions+report',
  js.includes("inspectionData($('inspSite').value,$('inspBy').value,$('inspDate').value,answers,collectRawActs()") &&
  js.includes('entry.data.report=report()') && !js.includes('data:{answers,report:report()}'));
check('new-blank wired for form and inspection',
  js.includes("newBtn.onclick=()=>renderForm(kind,id)") &&
  js.includes('inspNew.onclick=()=>renderInspection(catId)'));
check('no 50-cap deletion on form/inspection save paths',
  !/upsertSaved[\s\S]{0,200}slice\(0,50\)/.test(js));

/* --- edited designed preview is never wiped by show(); print root keeps it --- */
const showAt = js.indexOf('const show=');
const editedCheckAt = js.indexOf('.ifx[data-hseye-edited="1"]', showAt);
const rerenderAt = js.indexOf('doc.innerHTML=window.HSEyeIntlForms.render', showAt);
check('show(): edited-preview check runs before any re-render',
  editedCheckAt > showAt && rerenderAt > editedCheckAt &&
  js.slice(showAt, rerenderAt).includes('if(editedPreview)'));
let printRoot = null;
const sb2 = { console, setTimeout, requestAnimationFrame: f => f(),
  matchMedia: () => ({ matches: false }), addEventListener() {}, removeEventListener() {},
  print() {},
  document: { readyState: 'loading', addEventListener() {},
    getElementById: () => null,
    querySelector: sel => sel.includes('data-hseye-edited')
      ? { outerHTML: '<div class="ifx" data-hseye-edited="1" contenteditable="true">EDITED-BY-ENGINEER</div>' } : null,
    createElement: () => ({ id: '', innerHTML: '', remove() {} }),
    body: { appendChild(r) { printRoot = r; }, contains: () => false,
      classList: { add() {}, remove() {} } } } };
sb2.window = sb2; sb2.self = sb2; vm.createContext(sb2);
vm.runInContext(read('intl-forms.js'), sb2, { filename: 'intl-forms.js' });
check('printDesigned returns true', sb2.HSEyeIntlForms.printDesigned({ lang: 'ar' }) === true);
check('print root contains edited text, contenteditable stripped',
  !!printRoot && printRoot.innerHTML.includes('EDITED-BY-ENGINEER') &&
  !printRoot.innerHTML.includes('contenteditable'));

console.log(fails ? ('FAILURES: ' + fails) : 'ALL EDIT-MODULES TESTS PASSED');
process.exit(fails ? 1 : 0);
