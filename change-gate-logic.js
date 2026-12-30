/* HSEye change-gate logic — local prototype 2026-12-28, unpublished.
   «بوابة التغيير»: any change to a procedure, equipment, material,
   route or temporary fix opens a small risk assessment BEFORE it is
   implemented, not after. Original application of the lesson in the
   UK HSE case announced 2026-12-08 (Tata Steel UK fined after a
   relief-valve change entered the emergency procedure around 2008
   with no management-of-change risk assessment, so the procedure
   itself discharged toxic gas where people worked).
   Five questions, named approver + signature, temporary fixes expire
   and escalate, emergency-procedure changes need a documented
   simulation answering where the hazard goes and who stands there.
   Follow-up aid only; no regulatory reference is claimed.
   On-device only; no external service; no face recognition. */
(function(root,factory){const api=factory();if(typeof module!=='undefined'&&module.exports)module.exports=api;else root.HSEyeChangeGate=api;})(typeof self!=='undefined'?self:this,function(){
'use strict';
const DEMO_LIMIT=10,DEMO_STAMP_AR='نسخة تجريبية — HSEye Demo',DEMO_STAMP_EN='HSEye Demo';
const TYPES=[
 {id:'procedure',ar:'إجراء',en:'Procedure'},
 {id:'equipment',ar:'معدة',en:'Equipment'},
 {id:'material',ar:'مادة',en:'Material'},
 {id:'route',ar:'مسار أو حركة',en:'Route or movement'},
 {id:'temporary',ar:'حل مؤقت',en:'Temporary fix'}];
const STATUSES=[
 {id:'unassessed',ar:'بلا تقييم',en:'Unassessed'},
 {id:'assessed',ar:'مقيّم — بانتظار الاعتماد',en:'Assessed — awaiting approval'},
 {id:'approved',ar:'معتمد للتنفيذ',en:'Approved to implement'},
 {id:'completed',ar:'منفذ ومتحقق',en:'Implemented and verified'},
 {id:'rejected',ar:'مرفوض',en:'Rejected'}];
const typeOf=id=>TYPES.find(x=>x.id===id)||null;
const statusOf=id=>STATUSES.find(x=>x.id===id)||STATUSES[0];
const DAY=86400000;
const s=v=>String(v==null?'':v).trim();
const dayMs=d=>{const t=Date.parse(s(d).slice(0,10)+'T00:00:00Z');return isNaN(t)?null:t;};
function isTemporary(c){return c.type==='temporary'||!!c.isTemporary;}
function isEmergency(c){return !!c.isEmergency;}
/* A change can be registered the moment it is noticed, before any
   assessment — that is the point: unassessed changes become visible
   instead of silent. Only title, site and type are required. */
function createChange(input,now){
 const c={title:s(input.title),site:s(input.site),type:s(input.type),
  isTemporary:!!input.isTemporary,isEmergency:!!input.isEmergency,
  requestedBy:s(input.requestedBy),
  createdAt:s(now).slice(0,10)||new Date().toISOString().slice(0,10),
  status:'unassessed',sample:!!input.sample};
 const missing=[];
 if(!c.title)missing.push('title');
 if(!c.site)missing.push('site');
 if(!typeOf(c.type))missing.push('type');
 if(missing.length)return{ok:false,missing};
 return{ok:true,change:c};
}
/* The five questions. All five must be answered; a temporary fix
   must carry an expiry date, and the alternative control must name
   who verifies it with a photo reference. */
function assessmentMissing(c){
 const m=[];
 if(!s(c.whatChanged))m.push('whatChanged');
 if(!s(c.whoAffected))m.push('whoAffected');
 if(!s(c.impactZone))m.push('impactZone');
 if(!s(c.worstCase))m.push('worstCase');
 if(!s(c.alternativeControl))m.push('alternativeControl');
 if(!s(c.controlVerifier))m.push('controlVerifier');
 if(!s(c.controlPhotoRef))m.push('controlPhotoRef');
 if(isTemporary(c)&&dayMs(c.temporaryExpiry)==null)m.push('temporaryExpiry');
 return m;
}
function assessChange(c,input){
 const next=Object.assign({},c,{
  whatChanged:s(input.whatChanged),whoAffected:s(input.whoAffected),
  impactZone:s(input.impactZone),worstCase:s(input.worstCase),
  alternativeControl:s(input.alternativeControl),
  controlVerifier:s(input.controlVerifier),
  controlPhotoRef:s(input.controlPhotoRef),
  temporaryExpiry:s(input.temporaryExpiry).slice(0,10),
  isTemporary:c.isTemporary||!!input.isTemporary});
 const missing=assessmentMissing(next);
 if(missing.length)return{ok:false,missing,change:next};
 next.status='assessed';
 return{ok:true,change:next};
}
function simulationMissing(c){
 if(!isEmergency(c))return[];
 const m=[];
 if(!s(c.simulationRef))m.push('simulationRef');
 if(dayMs(c.simulationDate)==null)m.push('simulationDate');
 if(!s(c.hazardGoesWhere))m.push('hazardGoesWhere');
 if(!s(c.whoStandsThere))m.push('whoStandsThere');
 return m;
}
/* No approval without a complete assessment, a named approver and
   their signature; an emergency-procedure change also needs the
   documented simulation first. The approver cannot be the person
   who requested the change. */
function approveChange(c,input,now){
 const next=Object.assign({},c,{
  simulationRef:s(input.simulationRef)||c.simulationRef||'',
  simulationDate:s(input.simulationDate).slice(0,10)||c.simulationDate||'',
  hazardGoesWhere:s(input.hazardGoesWhere)||c.hazardGoesWhere||'',
  whoStandsThere:s(input.whoStandsThere)||c.whoStandsThere||''});
 const missing=assessmentMissing(next).concat(simulationMissing(next));
 const approver=s(input.approverName),signature=s(input.approverSignature);
 if(!approver)missing.push('approverName');
 if(!signature)missing.push('approverSignature');
 if(approver&&c.requestedBy&&approver.toLowerCase()===s(c.requestedBy).toLowerCase())
  missing.push('approverIsRequester');
 if(missing.length)return{ok:false,missing,change:next};
 next.approverName=approver;next.approverSignature=signature;
 next.approvedAt=s(now).slice(0,10)||new Date().toISOString().slice(0,10);
 next.status='approved';
 return{ok:true,change:next};
}
function rejectChange(c,input,now){
 const reason=s(input.reason),by=s(input.approverName);
 const missing=[];
 if(!reason)missing.push('reason');
 if(!by)missing.push('approverName');
 if(missing.length)return{ok:false,missing};
 return{ok:true,change:Object.assign({},c,{status:'rejected',
  rejectReason:reason,approverName:by,
  approvedAt:s(now).slice(0,10)||new Date().toISOString().slice(0,10)})};
}
function expiredTemporary(c,now){
 if(!isTemporary(c)||c.status==='completed'||c.status==='rejected')return false;
 const exp=dayMs(c.temporaryExpiry),n=dayMs(now);
 return exp!=null&&n!=null&&n>exp;
}
function expiryOverdueDays(c,now){
 if(!expiredTemporary(c,now))return 0;
 return Math.round((dayMs(now)-dayMs(c.temporaryExpiry))/DAY);
}
/* Escalation level for an expired temporary fix: the approver first,
   then site management after 3 days, then project management after 7. */
function escalation(c,now){
 const od=expiryOverdueDays(c,now);
 if(!od)return null;
 if(od>7)return'pm';
 if(od>3)return'site';
 return'approver';
}
const LEVELS=[
 {id:'approver',ar:'المسؤول المعتمد',en:'Approving manager'},
 {id:'site',ar:'إدارة الموقع',en:'Site management'},
 {id:'pm',ar:'مدير المشروع',en:'Project manager'}];
const levelOf=id=>LEVELS.find(x=>x.id===id)||LEVELS[0];
function completeChange(c,input,now){
 const missing=[];
 if(c.status!=='approved')missing.push('notApproved');
 if(!s(input.implementationPhotoRef))missing.push('implementationPhotoRef');
 if(!s(input.verifierName))missing.push('verifierName');
 if(missing.length)return{ok:false,missing};
 return{ok:true,change:Object.assign({},c,{status:'completed',
  implementationPhotoRef:s(input.implementationPhotoRef),
  verifierName:s(input.verifierName),
  completedAt:s(now).slice(0,10)||new Date().toISOString().slice(0,10)})};
}
function dashboard(changes,now){
 const open=changes.filter(c=>c.status!=='completed'&&c.status!=='rejected');
 return{
  total:changes.length,
  unassessed:changes.filter(c=>c.status==='unassessed').length,
  assessed:changes.filter(c=>c.status==='assessed').length,
  approved:changes.filter(c=>c.status==='approved').length,
  completed:changes.filter(c=>c.status==='completed').length,
  rejected:changes.filter(c=>c.status==='rejected').length,
  expiredTemporary:changes.filter(c=>expiredTemporary(c,now)).length,
  emergencyNoSimulation:open.filter(c=>isEmergency(c)&&simulationMissing(c).length).length,
  open:open.length};
}
function canSave(ownCount,paid){return paid||ownCount<DEMO_LIMIT;}
function tableCell(v){const x=String(v==null?'':v);return /[",\n]/.test(x)?'"'+x.replace(/"/g,'""')+'"':x;}
function tableText(changes,opts){
 opts=opts||{};const en=opts.lang==='en';
 const head=en?['Change','Site','Type','Status','What changed','Who is affected','Impact zone','Worst case','Alternative control','Control verifier','Temporary expiry','Approver','Emergency procedure','Simulation','Hazard goes where','Who stands there','Created','Approved','Completed']
  :['التغيير','الموقع','النوع','الحالة','ما الذي تغير','من يتأثر','منطقة الأثر','أسوأ سيناريو','الضابط البديل','متحقق الضابط','انتهاء المؤقت','المسؤول المعتمد','إجراء طوارئ','المحاكاة','أين يذهب الخطر','من يقف هناك','سجل','اعتمد','اكتمل'];
 const rows=[head.join(',')];
 if(opts.demo)rows.push(tableCell(en?DEMO_STAMP_EN:DEMO_STAMP_AR));
 changes.forEach(c=>{const ty=typeOf(c.type),st=statusOf(c.status);
  rows.push([c.title,c.site,ty?(en?ty.en:ty.ar):c.type,en?st.en:st.ar,
   c.whatChanged||'',c.whoAffected||'',c.impactZone||'',c.worstCase||'',
   c.alternativeControl||'',c.controlVerifier||'',c.temporaryExpiry||'',
   c.approverName||'',isEmergency(c)?(en?'Yes':'نعم'):(en?'No':'لا'),
   c.simulationRef||'',c.hazardGoesWhere||'',c.whoStandsThere||'',
   c.createdAt||'',c.approvedAt||'',c.completedAt||''].map(tableCell).join(','));});
 return rows.join('\n');
}
function shareText(changes,opts){
 opts=opts||{};const en=opts.lang==='en',now=opts.now||new Date().toISOString();
 const b=dashboard(changes,now);
 const lines=[en?'HSEye — Change gate':'عين السلامة — بوابة التغيير'];
 if(opts.demo)lines.push(en?DEMO_STAMP_EN:DEMO_STAMP_AR);
 lines.push(en?('Unassessed changes: '+b.unassessed+' (target zero) · Expired temporary fixes: '+b.expiredTemporary+' · Emergency changes without simulation: '+b.emergencyNoSimulation+' (target zero)')
  :('تغييرات بلا تقييم: '+b.unassessed+' (الهدف صفر) · حلول مؤقتة منتهية: '+b.expiredTemporary+' · تعديلات طوارئ بلا محاكاة: '+b.emergencyNoSimulation+' (الهدف صفر)'));
 changes.filter(c=>c.status==='unassessed'||expiredTemporary(c,now)||
  (isEmergency(c)&&simulationMissing(c).length&&c.status!=='completed'&&c.status!=='rejected'))
  .slice(0,10).forEach(c=>{const st=statusOf(c.status);
   lines.push('• '+c.title+' — '+c.site+' — '+(en?st.en:st.ar)+
    (expiredTemporary(c,now)?(en?' · temporary expired '+expiryOverdueDays(c,now)+' days ago':' · مؤقت منتهي من '+expiryOverdueDays(c,now)+' يوم'):''));});
 lines.push(en?'Follow-up aid only; no regulatory reference is claimed.'
  :'أداة متابعة فقط، ولا تدعي مرجعًا تنظيميًا.');
 return lines.join('\n');
}
function shift(now,days){const t=dayMs(now);const d=new Date((t==null?Date.now():t)+days*DAY);
 return d.toISOString().slice(0,10);}
function sample(now,lang){
 const en=lang==='en';
 const base=(o)=>Object.assign({sample:true,requestedBy:en?'Shift engineer':'مهندس الوردية'},o);
 return[
  base({uid:'CG-S1',title:en?'Temporary bypass hose on the wash-water line':'خرطوم تجاوز مؤقت على خط مياه الغسيل',
   site:en?'Utilities area':'منطقة المرافق',type:'temporary',isTemporary:true,isEmergency:false,
   createdAt:shift(now,-20),status:'approved',
   whatChanged:en?'A flexible hose bypasses the leaking rigid section until the spool arrives.':'خرطوم مرن يتجاوز الجزء الصلب المتسرب لحد وصول القطعة البديلة.',
   whoAffected:en?'Utilities operators and the cleaning crew.':'مشغلو المرافق وطاقم النظافة.',
   impactZone:en?'The walkway beside the pump skid.':'الممر بجوار قاعدة المضخة.',
   worstCase:en?'Hose bursts under pressure and floods the walkway.':'انفجار الخرطوم تحت الضغط وإغراق الممر.',
   alternativeControl:en?'Pressure-rated hose, whip checks, barrier and daily visual check.':'خرطوم مصنف للضغط ومثبتات أمان وحاجز وفحص بصري يومي.',
   controlVerifier:en?'Utilities supervisor':'مشرف المرافق',controlPhotoRef:'IMG-bypass-01',
   temporaryExpiry:shift(now,-4),approverName:en?'Utilities manager':'مدير المرافق',
   approverSignature:en?'Signed — utilities manager':'توقيع — مدير المرافق',approvedAt:shift(now,-20)}),
  base({uid:'CG-S2',title:en?'New solvent substituted in the paint store':'مذيب جديد استبدل في مخزن الدهانات',
   site:en?'Paint store':'مخزن الدهانات',type:'material',isTemporary:false,isEmergency:false,
   createdAt:shift(now,-2),status:'unassessed'}),
  base({uid:'CG-S3',title:en?'Emergency venting step rewritten in the shutdown procedure':'خطوة تنفيس الطوارئ أعيدت كتابتها في إجراء الإيقاف',
   site:en?'Process unit':'وحدة العمليات',type:'procedure',isTemporary:false,isEmergency:true,
   createdAt:shift(now,-1),status:'assessed',
   whatChanged:en?'The vent now opens to the low-level drain instead of the flare header.':'التنفيس صار يفتح على المصرف الأرضي بدل خط الشعلة.',
   whoAffected:en?'Everyone on the unit during shutdown.':'كل من في الوحدة وقت الإيقاف.',
   impactZone:en?'Around the low-level drain and the adjacent walkway.':'حول المصرف الأرضي والممر المجاور.',
   worstCase:en?'Toxic gas released at ground level where people stand.':'غاز سام يخرج على مستوى الأرض حيث يقف الناس.',
   alternativeControl:en?'Keep flare route until the simulation proves the drain route safe.':'إبقاء مسار الشعلة لحد ما تثبت المحاكاة أمان مسار المصرف.',
   controlVerifier:en?'Process engineer':'مهندس العمليات',controlPhotoRef:'IMG-vent-01'})];
}
return{DEMO_LIMIT,DEMO_STAMP_AR,DEMO_STAMP_EN,TYPES,STATUSES,LEVELS,
 typeOf,statusOf,levelOf,isTemporary,isEmergency,createChange,
 assessmentMissing,assessChange,simulationMissing,approveChange,
 rejectChange,expiredTemporary,expiryOverdueDays,escalation,
 completeChange,dashboard,canSave,tableText,shareText,sample};
});
