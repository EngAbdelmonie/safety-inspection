import assert from 'node:assert';
import {createRequire} from 'node:module';
const require=createRequire(import.meta.url);
const H=require('./hazard-reference-logic.js');
const E=require('./egypt-obligations-logic.js');
let n=0;const ok=(c,m)=>{assert.ok(c,m);n++;};
// map integrity
ok(H.MAP.length===30,'30 rows');
ok(H.MAP.filter(r=>r.country==='SA').length===15,'15 SA');
ok(H.MAP.filter(r=>r.country==='EG').length===15,'15 EG');
ok(new Set(H.MAP.map(r=>r.id)).size===30,'unique ids');
for(const r of H.MAP){
  for(const k of ['type','ar','en','authorityAr','authorityEn','docAr','docEn','clause','url','sumAr','sumEn','appAr','appEn'])
    ok(String(r[k]||'').trim().length>0,r.id+' '+k);
  ok(r.checked==='2026-12-25',r.id+' checked date');
  ok(r.status==='verified',r.id+' verified');
  ok(/^https:\/\/(laws\.boe\.gov\.sa|media\.mof\.gov\.eg)\//.test(r.url),r.id+' official url');
  ok(!/[؀-ۿ]/.test(r.en+r.sumEn+r.appEn+r.docEn+r.authorityEn),r.id+' english purity');
}
// suggest / no-match honesty
ok(H.suggest('blocked-fire-exit','SA').row.clause==='125','SA fire exit art 125');
ok(H.suggest('chemical-unlabeled','EG').row.clause==='249','EG chemical label art 249');
ok(H.suggest('confined-space','EG').row.clause==='252','EG confined art 252');
ok(H.suggest('blocked-fire-exit','EG').status==='none','no invented EG fire-exit row');
ok(H.suggest('unknown-type','SA').status==='none','unknown type none');
ok(H.suggest('unknown-type','SA').messageAr.includes('لا مرجع موثق بعد'),'plain no-reference AR');
ok(H.suggest('unknown-type','SA').messageEn.includes('No verified reference yet'),'plain no-reference EN');
// engineer decision gate
let f={title:'x',hazardType:'missing-ppe',country:'SA'};
ok(H.chipText(f,'ar').includes('بانتظار اعتماد المهندس'),'pending not cited as approved');
let a=H.decide(f,'approve');ok(a.ok&&a.finding.citation.status==='approved','approve');
ok(H.chipText(a.finding,'ar').includes('المادة 123'),'approved chip clause');
ok(H.chipText(a.finding,'en').includes('Article 123'),'approved chip EN');
ok(!/[؀-ۿ]/.test(H.chipText(a.finding,'en')),'EN chip zero Arabic');
let e=H.decide(f,'edit','');ok(!e.ok,'edit needs note');
e=H.decide(f,'edit','المعدة موجودة بالمخزن ولم تسلم');ok(e.ok&&e.finding.citation.row.clause==='123','edit keeps map clause');
ok(H.chipText(e.finding,'ar').includes('ملاحظة معدلة'),'edited chip labelled');
let r=H.decide(f,'reject');ok(r.ok&&H.chipText(r.finding,'ar').includes('رفضه المهندس'),'reject not cited');
ok(!H.decide({hazardType:'unknown',country:'EG'},'approve').ok,'cannot approve invented reference');
ok(H.decide({hazardType:'unknown',country:'EG'},'reject').ok,'reject unmapped allowed');
// report + demo
const rep=H.reportText([a.finding,r.finding],'ar',{demo:true});
ok(rep.includes('المادة 123')&&rep.includes(H.DEMO_STAMP),'report citation+stamp');
ok(rep.includes('ليست نص اللوائح ولا استشارة قانونية'),'report disclaimer');
ok(!/[؀-ۿ]/.test(H.reportText([a.finding],'en',{demo:false}).replace(H.DEMO_STAMP,'')),'EN report purity');
ok(H.canSave(9,false)&&!H.canSave(10,false)&&H.canSave(99,true),'demo limit 10');
// Egypt obligations parallel register
ok(E.OBLIGATIONS.length===13,'13 Egypt obligations');
ok(new Set(E.OBLIGATIONS.map(o=>o.id)).size===13,'unique EG ids');
for(const ob of E.OBLIGATIONS){
  ok(ob.clause&&ob.ar&&ob.en&&ob.needAr&&ob.needEn,ob.id+' fields');
  ok(ob.checked==='2026-12-25'&&ob.url.startsWith('https://media.mof.gov.eg/'),ob.id+' source');
  ok(!/[؀-ۿ]/.test(ob.en+ob.needEn+ob.sourceEn),ob.id+' english purity');
}
ok(!E.validate({obligationId:'EG-04',site:'s',status:'compliant',evidence:''}).ok,'evidence required');
ok(!E.validate({obligationId:'EG-04',site:'s',status:'noncompliant',owner:''}).ok,'owner required');
ok(E.validate({obligationId:'EG-04',site:'s',status:'partial',evidence:'سجل'}).ok,'valid assessment');
ok(E.nextReview('2026-12-20')==='2027-01-20','monthly review');
const d=E.dashboard(E.SAMPLE,'2026-12-25');
ok(d.total===3&&d.noncompliant===1&&d.alert==='red','dashboard');
ok(E.correctiveAction(E.SAMPLE[1]).owner.length>0,'corrective action');
ok(E.tableText(E.SAMPLE,'en').includes('Article')&&E.tableText(E.SAMPLE,'ar').includes('المادة'),'table bilingual');
const erep=E.reportText(E.SAMPLE,'2026-12-25',{demo:true,lang:'en'});
ok(erep.includes('Egypt obligations')&&erep.includes('not regulation text'),'EG report EN');
ok(!/[؀-ۿ]/.test(erep.replace(H.DEMO_STAMP,'').replace(/موقع افتراضي [أب]/g,'').replace(/مسؤول افتراضي/g,'').replace(/سجل مواد موجود وبطاقات ناقصة لعبوتين/g,'').replace(/سجل تفتيش يومي موثق/g,'')),'EG EN report purity outside sample data');
ok(E.canSave(9,false)&&!E.canSave(10,false),'EG demo limit');
console.log('test-hazard-reference: '+n+'/'+n+' PASS');
