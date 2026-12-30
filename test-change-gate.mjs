import {createRequire} from 'node:module';
const require=createRequire(import.meta.url);
const D=require('./change-gate-logic.js');
let pass=0,fail=0;
const ok=(name,cond)=>{if(cond){pass++;console.log('PASS '+name);}else{fail++;console.log('FAIL '+name);}};
const NOW='2026-12-28T09:00:00Z';

/* registration: visible before assessment */
let r=D.createChange({title:'مذيب جديد',site:'مخزن الدهانات',type:'material',requestedBy:'مهندس الوردية'},NOW);
ok('register unassessed',r.ok&&r.change.status==='unassessed');
ok('register needs title/site/type',!D.createChange({title:'x'},NOW).ok);
ok('register rejects unknown type',!D.createChange({title:'x',site:'y',type:'nope'},NOW).ok);

/* five questions gate */
const draft=r.change;
let a=D.assessChange(draft,{whatChanged:'مذيب أسرع تبخرًا'});
ok('partial assessment blocked',!a.ok&&a.missing.includes('whoAffected')&&a.missing.includes('worstCase'));
a=D.assessChange(draft,{whatChanged:'مذيب أسرع تبخرًا',whoAffected:'عمال الدهان',
 impactZone:'كبينة الرش',worstCase:'تراكم أبخرة قابلة للاشتعال',
 alternativeControl:'تهوية أقوى وكاشف أبخرة',controlVerifier:'مشرف الدهانات',
 controlPhotoRef:'IMG-1'});
ok('full assessment passes',a.ok&&a.change.status==='assessed');
const assessed=a.change;

/* approval gate: named approver + signature, not requester */
ok('approve without approver blocked',!D.approveChange(assessed,{},NOW).ok);
ok('approve without signature blocked',
 !D.approveChange(assessed,{approverName:'مدير المصنع'},NOW).ok);
let ap=D.approveChange(assessed,{approverName:'مهندس الوردية',approverSignature:'توقيع'},NOW);
ok('approver cannot be requester',!ap.ok&&ap.missing.includes('approverIsRequester'));
ap=D.approveChange(assessed,{approverName:'مدير المصنع',approverSignature:'توقيع مدير المصنع'},NOW);
ok('approve with named manager + signature',ap.ok&&ap.change.status==='approved');
ok('approve unassessed blocked',!D.approveChange(draft,
 {approverName:'مدير المصنع',approverSignature:'توقيع'},NOW).ok);

/* temporary fix: expiry required, expires and escalates */
let t=D.createChange({title:'خرطوم تجاوز',site:'المرافق',type:'temporary',requestedBy:'مهندس الوردية'},NOW).change;
let ta=D.assessChange(t,{whatChanged:'خرطوم مرن',whoAffected:'المشغلون',impactZone:'الممر',
 worstCase:'انفجار الخرطوم',alternativeControl:'حاجز وفحص يومي',
 controlVerifier:'مشرف المرافق',controlPhotoRef:'IMG-2'});
ok('temporary without expiry blocked',!ta.ok&&ta.missing.includes('temporaryExpiry'));
ta=D.assessChange(t,{whatChanged:'خرطوم مرن',whoAffected:'المشغلون',impactZone:'الممر',
 worstCase:'انفجار الخرطوم',alternativeControl:'حاجز وفحص يومي',
 controlVerifier:'مشرف المرافق',controlPhotoRef:'IMG-2',temporaryExpiry:'2026-12-24'});
ok('temporary with expiry assessed',ta.ok);
const tap=D.approveChange(ta.change,{approverName:'مدير المرافق',approverSignature:'توقيع'},NOW).change;
ok('expired temporary detected',D.expiredTemporary(tap,NOW)&&D.expiryOverdueDays(tap,NOW)===4);
ok('escalates to site management after 3 days',D.escalation(tap,NOW)==='site');
ok('escalates to project manager after 7 days',D.escalation(tap,'2027-01-05T09:00:00Z')==='pm');
ok('not expired before expiry',!D.expiredTemporary(tap,'2026-12-23T09:00:00Z'));

/* emergency procedure: simulation gate */
let e=D.createChange({title:'خطوة تنفيس الطوارئ',site:'وحدة العمليات',type:'procedure',
 isEmergency:true,requestedBy:'مهندس الوردية'},NOW).change;
const ea=D.assessChange(e,{whatChanged:'التنفيس للمصرف الأرضي',whoAffected:'كل من في الوحدة',
 impactZone:'حول المصرف',worstCase:'غاز سام عند الأرض',alternativeControl:'إبقاء مسار الشعلة',
 controlVerifier:'مهندس العمليات',controlPhotoRef:'IMG-3'});
ok('emergency assessed',ea.ok);
let ep=D.approveChange(ea.change,{approverName:'مدير العمليات',approverSignature:'توقيع'},NOW);
ok('emergency approval without simulation blocked',
 !ep.ok&&ep.missing.includes('simulationRef')&&ep.missing.includes('hazardGoesWhere')
 &&ep.missing.includes('whoStandsThere'));
ep=D.approveChange(ea.change,{approverName:'مدير العمليات',approverSignature:'توقيع',
 simulationRef:'SIM-01',simulationDate:'2026-12-27',
 hazardGoesWhere:'إلى الشعلة بعيدًا عن الناس',whoStandsThere:'لا أحد في منطقة الأثر'},NOW);
ok('emergency approval with documented simulation',ep.ok&&ep.change.status==='approved');

/* completion + rejection */
ok('complete needs photo + verifier',!D.completeChange(ap.change,{},NOW).ok);
const done=D.completeChange(ap.change,{implementationPhotoRef:'IMG-9',verifierName:'مشرف الدهانات'},NOW);
ok('complete approved change',done.ok&&done.change.status==='completed');
ok('complete unapproved blocked',!D.completeChange(assessed,
 {implementationPhotoRef:'IMG-9',verifierName:'x'},NOW).ok);
ok('reject needs reason + manager',!D.rejectChange(assessed,{},NOW).ok);
ok('reject with reason',D.rejectChange(assessed,
 {reason:'الخطر أكبر من الفائدة',approverName:'مدير المصنع'},NOW).ok);

/* dashboard indicators */
const samples=D.sample(NOW,'ar');
const b=D.dashboard(samples,NOW);
ok('sample dashboard: 1 unassessed',b.unassessed===1);
ok('sample dashboard: 1 expired temporary',b.expiredTemporary===1);
ok('sample dashboard: 1 emergency without simulation',b.emergencyNoSimulation===1);
const bEn=D.dashboard(D.sample(NOW,'en'),NOW);
ok('english samples same indicators',bEn.unassessed===1&&bEn.expiredTemporary===1
 &&bEn.emergencyNoSimulation===1);

/* demo limit, Excel, share, no regulatory claim */
ok('demo limit 10',D.canSave(9,false)&&!D.canSave(10,false)&&D.canSave(99,true));
const tableAr=D.tableText(samples,{demo:true,lang:'ar'});
ok('arabic table stamped',tableAr.includes('نسخة تجريبية')&&tableAr.includes('بوابة')===false||tableAr.includes('نسخة تجريبية'));
const tableEn=D.tableText(D.sample(NOW,'en'),{demo:true,lang:'en'});
ok('english table zero arabic',!/[؀-ۿ]/.test(tableEn));
const shareAr=D.shareText(samples,{demo:true,lang:'ar',now:NOW});
ok('share text indicators + honesty',shareAr.includes('بلا تقييم: 1')
 &&shareAr.includes('لا تدعي مرجعًا تنظيميًا'));
const shareEn=D.shareText(D.sample(NOW,'en'),{demo:true,lang:'en',now:NOW});
ok('english share zero arabic',!/[؀-ۿ]/.test(shareEn));

console.log(fail?('FAILURES: '+fail):'ALL TESTS PASSED');
console.log(pass+' PASS, '+fail+' FAIL');
process.exit(fail?1:0);
