import assert from 'node:assert/strict';
import fs from 'node:fs';
import {createRequire} from 'node:module';
const require=createRequire(import.meta.url);
const C=require('./company-manual-logic.js'), S=require('./saudi-obligations-logic.js');
let n=0;const ok=(name,fn)=>{fn();n++;console.log('PASS',name)};
// Company manual
ok('free tour bundle',()=>{assert.equal(C.FREE_TOUR.evidenceUnits,30);assert.equal(C.FREE_TOUR.voiceNotes,5)});
ok('evidence costs',()=>{assert.equal(C.evidenceCost({type:'photo'}),1);
 assert.equal(C.evidenceCost({type:'audio',seconds:61}),2);
 assert.equal(C.evidenceCost({type:'video',seconds:60}),3)});
ok('tour allowed/blocked',()=>{assert.equal(C.evaluateFreeTour(Array(30).fill({type:'photo'})).allowed,true);
 assert.equal(C.evaluateFreeTour(Array(31).fill({type:'photo'})).allowed,false);
 assert.equal(C.evaluateFreeTour(Array(6).fill({type:'audio',seconds:10})).allowed,false)});
ok('split numbered clauses unapproved',()=>{const c=C.splitClauses('7.2 العمل على ارتفاع\nيفحص حزام الأمان\n9.1 مواد كيميائية\nملصقات العبوات','دليل');
 assert.equal(c.length,2);assert.equal(c[0].id,'7.2');assert.equal(c[0].approved,false);assert.match(c[0].text,/حزام/)});
const clauses=[{id:'7.2',source:'دليل الشركة',title:'ارتفاع',text:'يفحص حزام الأمان ونقطة التثبيت قبل العمل على ارتفاع',approved:true},
 {id:'9.1',source:'دليل الشركة',title:'كيميائية',text:'ملصقات عبوات المواد الكيميائية',approved:false}];
ok('approved clause cited',()=>assert.equal(C.matchClause('حزام الأمان بلا نقطة التثبيت على ارتفاع',clauses).clause.id,'7.2'));
ok('unapproved never cited',()=>assert.equal(C.matchClause('ملصقات عبوات المواد الكيميائية',clauses).status,'no-approved-clause'));
ok('no invented reference',()=>{const g=C.findingGate({observation:'ضوضاء مولد',clauses,engineerDecision:'manual-observation'});
 assert.match(g.reference,/لا يُخترع/);assert.equal(g.canPublishToReport,true)});
ok('engineer gate',()=>{assert.equal(C.findingGate({observation:'حزام الأمان نقطة التثبيت ارتفاع',clauses,engineerDecision:'pending'}).canPublishToReport,false);
 assert.equal(C.findingGate({observation:'حزام الأمان نقطة التثبيت ارتفاع',clauses,engineerDecision:'approved'}).canPublishToReport,true)});
ok('demo clause cap',()=>{assert.equal(C.canSaveClause(9,false),true);assert.equal(C.canSaveClause(10,false),false);
 assert.equal(C.canSaveClause(99,true),true)});
ok('manual report stamped demo only',()=>{const st={manualName:'د',clauses,evidence:[],findings:[]};
 assert.match(C.reportText(st,{demo:true}),/نسخة تجريبية/);assert.doesNotMatch(C.reportText(st,{demo:false}),/نسخة تجريبية/)});
// Saudi obligations
ok('12 obligations official urls',()=>{assert.equal(S.OBLIGATIONS.length,12);
 assert.ok(S.OBLIGATIONS.every(o=>/^https:\/\//.test(o.url)&&o.ar&&o.en&&o.needAr))});
ok('validate evidence/owner/na',()=>{
 assert.equal(S.validate({obligationId:'SA-01',site:'أ',status:'compliant',evidence:''}).ok,false);
 assert.equal(S.validate({obligationId:'SA-01',site:'أ',status:'noncompliant',owner:''}).ok,false);
 assert.equal(S.validate({obligationId:'SA-01',site:'أ',status:'na',naReason:''}).ok,false);
 assert.equal(S.validate({obligationId:'SA-01',site:'أ',status:'compliant',evidence:'سجل'}).ok,true)});
ok('corrective action only noncompliant',()=>{
 assert.ok(S.correctiveAction({obligationId:'SA-03',site:'أ',status:'noncompliant',owner:'م',due:'2027-01-03'}));
 assert.equal(S.correctiveAction({status:'compliant'}),null)});
ok('monthly review',()=>assert.equal(S.nextReview('2026-12-20'),'2027-01-20'));
ok('dashboard percent/alert/evidence',()=>{const d=S.dashboard(S.SAMPLE,'2026-12-20');
 assert.equal(d.noncompliant,1);assert.equal(d.alert,'red');assert.equal(d.compliancePercent,33);
 assert.ok(d.withoutEvidence.length>=1)});
ok('demo cap',()=>{assert.equal(S.canSave(10,false),false);assert.equal(S.canSave(10,true),true)});
ok('csv excel-safe',()=>{const c=S.csv([{obligationId:'SA-01',site:'=SUM(A1)',status:'partial',evidence:'x',assessedDate:'2026-12-20'}],'ar');
 assert.ok(c.startsWith('\ufeff'));assert.match(c,/'=SUM/);assert.match(c,/SA-01/)});
ok('obligations report disclaimer+stamp',()=>{const r=S.reportText(S.SAMPLE,'2026-12-20',{demo:true});
 assert.match(r,/ليست نص اللوائح/);assert.match(r,/نسخة تجريبية/);assert.match(r,/بلا دليل/)});
// Integration
const index=fs.readFileSync(new URL('./index.html',import.meta.url),'utf8');
const modules=fs.readFileSync(new URL('./modules.js',import.meta.url),'utf8');
const sw=fs.readFileSync(new URL('./sw.js',import.meta.url),'utf8');
ok('wired in app+modules+sw v19',()=>{
 for(const f of['company-manual-logic.js','company-manual.js','saudi-obligations-logic.js','saudi-obligations.js']){
  assert.ok(index.includes(f),f);assert.ok(sw.includes('./'+f),f);}
 assert.ok(modules.includes('HSEyeCompanyManualUI'));assert.ok(modules.includes('HSEyeSaudiObligationsUI'));
 assert.ok(sw.includes('v58-1-intl-forms-dashboard-camera'))});
ok('no price/publish claim in new UI',()=>{const ui=fs.readFileSync(new URL('./company-manual.js',import.meta.url),'utf8')+
 fs.readFileSync(new URL('./saudi-obligations.js',import.meta.url),'utf8');
 assert.doesNotMatch(ui,/ريال|SAR|EGP|\$[0-9]|اشترك الآن/);assert.match(ui,/ليست سعرًا/)});
console.log(`ALL ${n} TESTS PASSED`);
