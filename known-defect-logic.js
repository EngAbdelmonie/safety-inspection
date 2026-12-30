/* HSEye known-defect logic — local prototype 2026-12-26, unpublished.
   «عيب معروف = عزل فوري وساعة عمر لا ترحم»: a known defect cannot be
   saved without temporary-isolation evidence (photo/reference), a repair
   owner and a repair date; its age clock escalates owner -> supervisor ->
   project manager by age and severity; closure needs after-repair
   evidence and a verifier who is not the repairer; a failed verification
   reopens it. Original application of the lesson in the UK HSE case
   announced 2026-12-23 (defect known 10 months, never isolated).
   On-device only; no external service; no face recognition. */
(function(root,factory){const api=factory();if(typeof module!=='undefined'&&module.exports)module.exports=api;else root.HSEyeKnownDefect=api;})(typeof self!=='undefined'?self:this,function(){
'use strict';
const DEMO_LIMIT=10,DEMO_STAMP_AR='نسخة تجريبية — HSEye Demo',DEMO_STAMP_EN='HSEye Demo';
const SEVERITIES=[
 {id:'high',ar:'عالية',en:'High',supervisorAfter:1,pmAfter:3},
 {id:'medium',ar:'متوسطة',en:'Medium',supervisorAfter:3,pmAfter:7},
 {id:'low',ar:'منخفضة',en:'Low',supervisorAfter:7,pmAfter:14}];
const ISOLATION=[
 {id:'barrier',ar:'حاجز مادي',en:'Physical barrier'},
 {id:'tape-sign',ar:'شريط تحذير ولافتة',en:'Warning tape and sign'},
 {id:'lock-tag',ar:'قفل وبطاقة عزل',en:'Lock and isolation tag'},
 {id:'closed-area',ar:'إغلاق المنطقة بالكامل',en:'Whole area closed'},
 {id:'other',ar:'عزل آخر موثق',en:'Other documented isolation'}];
const LEVELS=[
 {id:'owner',ar:'مالك الإصلاح',en:'Repair owner'},
 {id:'supervisor',ar:'المشرف',en:'Supervisor'},
 {id:'pm',ar:'مدير المشروع',en:'Project manager'}];
const severityOf=id=>SEVERITIES.find(x=>x.id===id)||null;
const isolationOf=id=>ISOLATION.find(x=>x.id===id)||null;
const levelOf=id=>LEVELS.find(x=>x.id===id)||LEVELS[0];
const DAY=86400000;
function dayMs(s){const t=Date.parse(String(s||'').slice(0,10)+'T00:00:00Z');return isNaN(t)?null:t;}
function ageDays(d,now){const a=dayMs(d.discoveredAt),b=dayMs(now||new Date().toISOString());
 if(a==null||b==null)return 0;return Math.max(0,Math.round((b-a)/DAY));}
function overdueDays(d,now){const a=dayMs(d.repairDate),b=dayMs(now||new Date().toISOString());
 if(a==null||b==null)return 0;return Math.max(0,Math.round((b-a)/DAY));}
/* escalation by age+severity, and overdue repair date bumps it further */
function escalation(d,now){if(d.status==='closed')return'closed';
 const sev=severityOf(d.severity)||SEVERITIES[1],age=ageDays(d,now),od=overdueDays(d,now);
 let lvl=0;
 if(age>sev.supervisorAfter)lvl=1;
 if(age>sev.pmAfter)lvl=2;
 if(od>0)lvl=Math.max(lvl,1);
 if(od>3)lvl=2;
 if((d.reopenCount||0)>0)lvl=Math.max(lvl,1);
 return LEVELS[lvl].id;}
function createDefect(o){o=o||{};
 const req=[['title','title-required'],['location','location-required'],
  ['isolationRef','isolation-evidence-required'],['owner','owner-required'],
  ['repairDate','repair-date-required'],['discoveredAt','discovered-date-required']];
 for(const[k,e]of req)if(!String(o[k]||'').trim())return{ok:false,error:e};
 if(!severityOf(o.severity))return{ok:false,error:'severity-required'};
 if(!isolationOf(o.isolationType))return{ok:false,error:'isolation-type-required'};
 if(dayMs(o.repairDate)<dayMs(o.discoveredAt))return{ok:false,error:'repair-before-discovery'};
 return{ok:true,defect:{uid:o.uid||'',title:String(o.title).trim(),
  location:String(o.location).trim(),severity:o.severity,
  isolationType:o.isolationType,isolationRef:String(o.isolationRef).trim(),
  owner:String(o.owner).trim(),supervisor:String(o.supervisor||'').trim(),
  repairDate:String(o.repairDate).slice(0,10),
  discoveredAt:String(o.discoveredAt).slice(0,10),
  status:'open',reopenCount:0,history:[{at:String(o.discoveredAt).slice(0,10),
   event:'opened-isolated'}],sample:!!o.sample}};}
/* closure: after-repair evidence + verifier != repairer; failed
   verification reopens instead of closing */
function closeDefect(d,o){o=o||{};const x=JSON.parse(JSON.stringify(d));
 if(x.status==='closed')return{ok:false,error:'already-closed'};
 if(!String(o.afterRef||'').trim())return{ok:false,error:'after-evidence-required'};
 if(!String(o.repairer||'').trim())return{ok:false,error:'repairer-required'};
 if(!String(o.verifier||'').trim())return{ok:false,error:'verifier-required'};
 if(String(o.verifier).trim().toLowerCase()===String(o.repairer).trim().toLowerCase())
  return{ok:false,error:'verifier-must-differ-from-repairer'};
 const at=String(o.at||new Date().toISOString()).slice(0,10);
 if(o.verification==='fail'){x.reopenCount=(x.reopenCount||0)+1;x.status='open';
  x.history.push({at,event:'verification-failed-reopened',verifier:String(o.verifier).trim(),
   note:String(o.note||'').trim()});
  return{ok:true,reopened:true,defect:x};}
 if(o.verification!=='pass')return{ok:false,error:'verification-required'};
 x.status='closed';x.closedAt=at;x.afterRef=String(o.afterRef).trim();
 x.repairer=String(o.repairer).trim();x.verifier=String(o.verifier).trim();
 x.history.push({at,event:'closed-verified',verifier:x.verifier});
 return{ok:true,reopened:false,defect:x};}
function dashboard(defects,now){const open=(defects||[]).filter(d=>d.status!=='closed');
 const unisolated=open.filter(d=>!String(d.isolationRef||'').trim()).length;
 const ages=open.map(d=>ageDays(d,now));
 const byLevel={owner:0,supervisor:0,pm:0};
 open.forEach(d=>{byLevel[escalation(d,now)]++;});
 const oldest5=open.slice().sort((a,b)=>ageDays(b,now)-ageDays(a,now)).slice(0,5)
  .map(d=>({uid:d.uid,title:d.title,location:d.location,severity:d.severity,
   age:ageDays(d,now),overdue:overdueDays(d,now),level:escalation(d,now),
   owner:d.owner,repairDate:d.repairDate,isolationRef:d.isolationRef,
   reopenCount:d.reopenCount||0}));
 return{open:open.length,closed:(defects||[]).length-open.length,unisolated,
  avgAge:ages.length?Math.round(ages.reduce((a,b)=>a+b,0)/ages.length*10)/10:0,
  oldestAge:ages.length?Math.max.apply(null,ages):0,byLevel,oldest5};}
function canSave(ownCount,paid){return !!paid||ownCount<DEMO_LIMIT;}
function sample(now,lang){const base=dayMs(now||new Date().toISOString());
 const iso=off=>new Date(base-off*DAY).toISOString().slice(0,10);
 const mk=o=>createDefect(Object.assign({sample:true},o)).defect;
 const en=lang==='en';
 return[mk({uid:'KD-S1',title:en?'Tank walkway metal grate — clips missing':'شبك معدني ممر خزان — مشابك مفقودة',
   location:en?'Treatment plant — elevated walkway':'محطة معالجة — ممر علوي',severity:'high',isolationType:'barrier',
   isolationRef:'sample-isolation-barrier.jpg',owner:en?'Mechanical maintenance team':'فريق الصيانة الميكانيكية',
   supervisor:en?'Shift supervisor':'مشرف الوردية',discoveredAt:iso(12),repairDate:iso(5)}),
  mk({uid:'KD-S2',title:en?'Scaffold guardrail missing mid-rail':'درابزين سقالة ناقص قضيب أوسط',
   location:en?'Building B — east facade':'مبنى ب — الواجهة الشرقية',severity:'medium',isolationType:'tape-sign',
   isolationRef:'sample-isolation-tape.jpg',owner:en?'Scaffold contractor':'مقاول السقالات',
   supervisor:en?'Site engineer':'مهندس الموقع',discoveredAt:iso(2),repairDate:iso(-2)})];}
function weeklyText(defects,opts){opts=opts||{};const en=opts.lang==='en';
 const now=opts.now||new Date().toISOString(),b=dashboard(defects,now),L=[];
 L.push(en?'HSEye — Known defects: isolate now, age clock escalates'
  :'عين السلامة — عيوب معروفة: عزل فوري وساعة عمر تصعّد');
 if(opts.demo)L.push(en?DEMO_STAMP_EN:DEMO_STAMP_AR);
 L.push((en?'Known defects without isolation: ':'عيوب معروفة بلا عزل: ')+b.unisolated+
  (en?' (target zero)':' (الهدف صفر)'));
 L.push((en?'Open: ':'مفتوحة: ')+b.open+' · '+(en?'Closed: ':'مغلقة: ')+b.closed+
  ' · '+(en?'Average age: ':'متوسط العمر: ')+b.avgAge+(en?' days':' يوم')+
  ' · '+(en?'Oldest: ':'الأقدم: ')+b.oldestAge+(en?' days':' يوم'));
 L.push((en?'Escalation now — owner: ':'التصعيد الآن — مالك الإصلاح: ')+b.byLevel.owner+
  ' · '+(en?'supervisor: ':'المشرف: ')+b.byLevel.supervisor+
  ' · '+(en?'project manager: ':'مدير المشروع: ')+b.byLevel.pm);
 L.push(en?'Oldest 5 known defects:':'أقدم 5 عيوب معروفة:');
 if(!b.oldest5.length)L.push(en?'None open.':'لا شيء مفتوح.');
 b.oldest5.forEach((d,i)=>{const sev=severityOf(d.severity),lvl=levelOf(d.level);
  L.push((i+1)+'. '+d.title+' — '+d.location+' — '+(en?sev.en:sev.ar)+
   ' — '+(en?'age ':'العمر ')+d.age+(en?'d':' يوم')+
   (d.overdue?' — '+(en?'overdue ':'متأخر ')+d.overdue+(en?'d':' يوم'):'')+
   ' — '+(en?'escalated to ':'مصعّد إلى ')+(en?lvl.en:lvl.ar)+
   ' — '+(en?'owner ':'المالك ')+d.owner+
   ' — '+(en?'repair by ':'الإصلاح بحلول ')+d.repairDate+
   (d.reopenCount?' — '+(en?'reopened ':'أعيد فتحه ')+d.reopenCount+'×':'')+
   ' — '+(en?'isolation evidence: ':'دليل العزل: ')+d.isolationRef);});
 L.push(en?'No defect is saved without isolation evidence; closure needs after-repair evidence and a verifier who is not the repairer.'
  :'لا عيب يُحفظ بلا دليل عزل، ولا إغلاق إلا بدليل بعد الإصلاح وفاحص غير المنفذ.');
 return L.join('\n');}
function tableText(defects,opts){opts=opts||{};const en=opts.lang==='en';
 const now=opts.now||new Date().toISOString();
 const head=en?['Title','Location','Severity','Discovered','Age days','Repair date','Overdue days','Escalated to','Owner','Isolation','Isolation evidence','Status','Reopens','Verifier']
  :['العيب','الموقع','الخطورة','اكتُشف','العمر بالأيام','تاريخ الإصلاح','التأخير بالأيام','مصعّد إلى','مالك الإصلاح','العزل','دليل العزل','الحالة','إعادات الفتح','الفاحص'];
 const q=v=>'"'+String(v==null?'':v).replace(/"/g,'""')+'"';
 const rows=[head.map(q).join(',')];
 if(opts.demo)rows.push(q(en?DEMO_STAMP_EN:DEMO_STAMP_AR));
 (defects||[]).forEach(d=>{const sev=severityOf(d.severity),iso=isolationOf(d.isolationType);
  const lvl=d.status==='closed'?(en?'Closed':'مغلق'):(en?levelOf(escalation(d,now)).en:levelOf(escalation(d,now)).ar);
  rows.push([d.title,d.location,en?sev.en:sev.ar,d.discoveredAt,ageDays(d,now),
   d.repairDate,overdueDays(d,now),lvl,d.owner,en?iso.en:iso.ar,d.isolationRef,
   d.status==='closed'?(en?'Closed':'مغلق'):(en?'Open':'مفتوح'),d.reopenCount||0,
   d.verifier||''].map(q).join(','));});
 return rows.join('\n');}
return{DEMO_LIMIT,SEVERITIES,ISOLATION,LEVELS,severityOf,isolationOf,levelOf,
 ageDays,overdueDays,escalation,createDefect,closeDefect,dashboard,canSave,
 sample,weeklyText,tableText};});
