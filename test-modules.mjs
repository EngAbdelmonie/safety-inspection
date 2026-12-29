import { createRequire } from 'node:module';
import { readFileSync } from 'node:fs';
const require = createRequire(import.meta.url);
const M = require('./modules-logic.js');
let fails = 0;
const check = (n, c) => { console.log((c ? 'PASS' : 'FAIL') + ' — ' + n); if (!c) fails++; };

check('8 modules', M.MODULES.length === 8);
check('module ids', M.MODULES.map(m => m.id).join(',') === 'risk,jsa,ptw,incident,emergency,evacuation,safetyplan,lifting');
check('risk 4x5=20 extreme', M.riskScore(4,5) === 20 && M.riskBand(20,'en') === 'Extreme' && M.riskBand(20,'ar') === 'قصوى');
check('risk bands', M.riskBand(4,'en')==='Low' && M.riskBand(9,'en')==='Medium' && M.riskBand(16,'en')==='High');
check('risk clamp', M.riskScore(9,0) === 5 && M.riskScore('x',3) === null);
const risk = {activity:'Scaffold erection',location:'Tower A',hazards:[{hazard:'Fall',who:'Erectors',likelihood:4,severity:5,controls:'Harness',resLikelihood:2,resSeverity:5,action:'Guardrails',owner:'Ali',due:'2026-12-20'}]};
const rr = M.buildModuleReport('risk', risk, 'en', {});
check('risk report EN no Arabic', !/[\u0600-\u06FF]/.test(rr) && rr.includes('Residual risk: 10'));
const rrAr = M.buildModuleReport('risk', {activity:'تركيب سقالة',hazards:risk.hazards}, 'ar', {});
check('risk report AR', rrAr.includes('تقييم المخاطر') && rrAr.includes('الخطورة المتبقية: 10'));
check('risk actions to follow-up', M.actionsFromEntry('risk', risk).length === 1);
check('validate empty risk fails', !M.validateEntry('risk', {}).ok && M.validateEntry('risk', risk).ok);
const ptw = M.buildModuleReport('ptw', {type:'confined',work:'Tank entry',gas:'O2 20.9',status:'closed'}, 'en', {});
check('ptw report type+gas+closure status', ptw.includes('Confined space') && ptw.includes('O2 20.9') && ptw.includes('Closed'));
check('incident actions open only', M.actionsFromEntry('incident',{actions:[{action:'a',status:'open'},{action:'b',status:'done'}]}).length===1);
check('drill stats', (()=>{const s=M.drillStats([{date:'2026-12-01',duration:'6'},{date:'2026-12-10',duration:'4'}]);return s.count===2&&s.avgMinutes===5&&s.lastDate==='2026-12-10';})());
check('documents >=30 incl pack 18', M.DOCUMENTS.length >= 30 && ['A1','A3','B1','B7','C4','D4','E1','E6'].every(id=>M.docById(id)));
const docEn = M.buildDocReport('E6', {title:'Weekly',decisions:'Close exits'}, 'en', {});
check('doc report EN no Arabic', !/[\u0600-\u06FF]/.test(docEn) && docEn.includes('Safety meeting minutes'));
check('inspection score separate', (()=>{const s=M.inspectionScore({0:'ok',1:'ok',2:'no',3:'na'});return s.percent===67&&s.applicable===3;})());
const html = readFileSync(new URL('./index.html', import.meta.url), 'utf8');
const js = readFileSync(new URL('./modules.js', import.meta.url), 'utf8');
check('index wires modules panel+menu+scripts', html.includes('data-panel="modules"') && html.includes('mModulesBtn') && html.includes('modules-logic.js') && html.includes('modules.js'));
check('project profile + instant generate + autofill', js.includes('data-proj') && js.includes('instantGenerate') && js.includes('autofill') && js.includes('projGenerate'));
check('separate inspections from categories', js.includes('IL.CATEGORIES') && js.includes('renderInspection'));
check('bottom nav still 4 destinations', (html.match(/<nav class="tabs"[\s\S]*?<\/nav>/)||[''])[0].split('data-panel=').length - 1 === 4);
check('lifting report utilization+refs EN no Arabic',(()=>{const r=M.buildModuleReport('lifting',{load:'Beam',loadWeight:8,riggingWeight:1,chartCapacity:12},'en',{});return r.includes('= 75%')&&r.includes('BS 7121')&&!/[؀-ۿ]/.test(r);})());
check('every module has refs', M.MODULES.every(m=>m.refs&&m.refs.ar&&m.refs.en));
check('6 project types with matrix', M.PROJECT_TYPES.length===6 && M.PROJECT_TYPES.every(p=>p.categories.length&&p.modules.length&&p.docs.length));
check('relevant sorting puts scaffold first for construction', M.sortRelevant([{id:'chemicals'},{id:'scaffolding'}],'construction','cat')[0].id==='scaffolding');
check('two-plans gate: basic locked advanced with explanation+upgrade+legacy read/export', js.includes('lockedHTML') && js.includes('planUpgradeBtn') && js.includes('legacyExportAll') && js.includes('data-legacy-read') && js.includes('data-legacy-word') && js.includes('data-legacy-excel') && !js.includes('data-legacy-export') && js.includes('بياناتك القديمة محفوظة') && js.includes('Older data — read and export'));
check('gate: demo project limit 1/basic 3 + generate/renderForm guards, separate inspection stays', js.includes('projLimit=isDemo()?1:(isBasic()?3:null)') && js.includes('if(!advancedAllowed())return 0') && js.includes('if(!advancedAllowed()){const root') && js.includes('renderInspection') && js.includes("advancedAllowed(){return tier()==='pro';}"));
check('gate: advanced UIs mounted pro-code only (demo+basic locked), phase-zero continuity stays', js.includes('if(advancedAllowed()){') && js.includes('HSEyePhaseZeroUI') && js.includes('HSEyeOwnFormUI') && js.includes('الرابط وحده لا يفتح النسخة الكاملة'));
check('two-plans gate: no module deleted (8 modules + docs library intact)', M.MODULES.length===8 && M.DOCUMENTS.length>=30 && js.includes('HSEyeRiskAssessmentUI') && js.includes('HSEyeConsultantUI'));

const IL = require('./inspection-logic.js');
check('inspection counts actual: 12 fields x 15 = 180', IL.CATEGORIES.length===12 &&
 IL.CATEGORIES.every(c=>c.items.length===15&&c.itemsEn.length===15) && IL.TOTAL_ITEMS===180);
check('tiles use dynamic counts, no stale 5/60', js.includes('totalItems') &&
 js.includes('c.items.length') && !js.includes("<span>60 ") && !js.includes("<span>5 "));
console.log(fails ? ('FAILURES: ' + fails) : 'ALL MODULE TESTS PASSED');
process.exit(fails ? 1 : 0);
