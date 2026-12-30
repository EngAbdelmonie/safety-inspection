/* HSEye unified CAPA register + TRIR board — local prototype 2026-12-26.
   Original: one register for corrective/preventive actions from every source
   (inspection, incident, obligation, audit, other) with root cause, owner,
   due date, closure evidence and a separate effectiveness check after
   closure; a not-effective check reopens the action. TRIR/LTIFR/severity
   computed only from engineer-entered hours and cases. Device-local, no
   server, no enterprise promise. Demo stamped, 10 own actions. */
(function(root,factory){const api=factory();if(typeof module!=='undefined'&&module.exports)module.exports=api;else root.HSEyeCapaBoard=api;})(typeof self!=='undefined'?self:this,function(){
const DEMO_LIMIT=10,DEMO_STAMP='نسخة تجريبية — HSEye Demo';
const SOURCES=[{id:'inspection',ar:'تفتيش',en:'Inspection'},{id:'incident',ar:'حادث / وشيك',en:'Incident / near-miss'},
 {id:'obligation',ar:'التزام قانوني',en:'Legal obligation'},{id:'audit',ar:'تدقيق',en:'Audit'},{id:'other',ar:'أخرى',en:'Other'}];
const TYPES=[{id:'corrective',ar:'تصحيحي',en:'Corrective'},{id:'preventive',ar:'وقائي',en:'Preventive'}];
const PRIORITIES=[{id:'high',ar:'عالية',en:'High'},{id:'medium',ar:'متوسطة',en:'Medium'},{id:'low',ar:'منخفضة',en:'Low'}];
const SAMPLE=[
 {uid:'CAPA-S1',sample:true,source:'inspection',type:'corrective',title:'حواجز حافة غير مكتملة',titleEn:'Incomplete edge guardrails',
  rootCause:'فحص قبل الوردية غير موثق',rootCauseEn:'Pre-shift check not documented',action:'استكمال الحواجز وتصوير الإغلاق',actionEn:'Complete the guardrails and photograph the closure',owner:'مشرف الموقع',ownerEn:'Site Supervisor',due:'2026-12-20',priority:'high',
  status:'closed',closedAt:'2026-12-19',evidence:'صورة بعد الإغلاق',evidenceEn:'After-closure photo',effectiveness:'effective',effChecker:'مهندس السلامة',effCheckerEn:'Safety Engineer',effDate:'2026-12-24'},
 {uid:'CAPA-S2',sample:true,source:'incident',type:'preventive',title:'انزلاق وشيك عند التحميل',titleEn:'Near-miss slip at loading',
  rootCause:'إضاءة ضعيفة ومسار غير محدد',rootCauseEn:'Weak lighting and no marked walkway',action:'تحديد مسار مشاة وإضاءة إضافية',actionEn:'Mark a pedestrian walkway and add lighting',owner:'مسؤول المستودع',ownerEn:'Warehouse Supervisor',due:'2026-12-28',priority:'medium',
  status:'open',closedAt:'',evidence:'',effectiveness:'pending',effChecker:'',effDate:''},
 {uid:'CAPA-S3',sample:true,source:'obligation',type:'corrective',title:'سجل تدريب ناقص التوقيعات',titleEn:'Training register missing signatures',
  rootCause:'لا مراجعة شهرية',rootCauseEn:'No monthly review',action:'استكمال التوقيعات ومراجعة شهرية',actionEn:'Complete the signatures and review monthly',owner:'منسق التدريب',ownerEn:'Training Coordinator',due:'2026-12-15',priority:'low',
  status:'open',closedAt:'',evidence:'',effectiveness:'pending',effChecker:'',effDate:''}];
const blank=()=>({uid:'',source:'inspection',type:'corrective',title:'',rootCause:'',action:'',owner:'',due:'',
 priority:'medium',status:'open',closedAt:'',evidence:'',effectiveness:'pending',effChecker:'',effDate:''});
function validate(a){const e=[];if(!a)return['بيانات ناقصة'];
 if(!SOURCES.some(s=>s.id===a.source))e.push('مصدر غير صحيح');
 if(!TYPES.some(s=>s.id===a.type))e.push('نوع غير صحيح');
 if(!String(a.title||'').trim())e.push('العنوان إلزامي');
 if(!String(a.rootCause||'').trim())e.push('السبب الجذري إلزامي');
 if(!String(a.action||'').trim())e.push('الإجراء إلزامي');
 if(!String(a.owner||'').trim())e.push('المسؤول إلزامي');
 if(!a.due)e.push('الموعد إلزامي');
 if(a.status==='closed'){if(!a.closedAt)e.push('تاريخ الإغلاق إلزامي');
  if(!String(a.evidence||'').trim())e.push('دليل الإغلاق إلزامي');}
 return{ok:!e.length,errors:e};}
function close(a,closedAt,evidence){const b=Object.assign({},a,{status:'closed',closedAt,evidence});
 const v=validate(b);return v.ok?{ok:true,item:b}:{ok:false,errors:v.errors};}
function effectiveness(a,result,checker,date){if(a.status!=='closed')return{ok:false,errors:['التحقق من الفعالية بعد الإغلاق فقط']};
 if(['effective','not-effective'].indexOf(result)<0)return{ok:false,errors:['نتيجة غير صحيحة']};
 if(!String(checker||'').trim()||!date)return{ok:false,errors:['اسم المتحقق وتاريخه إلزاميان']};
 if(String(checker).trim()===String(a.owner).trim())return{ok:false,errors:['المتحقق لا يكون مسؤول التنفيذ نفسه']};
 const b=Object.assign({},a,{effectiveness:result,effChecker:checker,effDate:date});
 if(result==='not-effective'){b.status='open';b.closedAt='';b.evidence='';}
 return{ok:true,item:b};}
const dayMs=86400000;
function board(list,today){const t=today||new Date().toISOString().slice(0,10);
 const open=list.filter(a=>a.status!=='closed'),closed=list.filter(a=>a.status==='closed');
 const overdue=open.filter(a=>a.due&&a.due<t);
 const due7=open.filter(a=>a.due>=t&&(Date.parse(a.due)-Date.parse(t))<=7*dayMs);
 const onTime=closed.filter(a=>a.closedAt&&a.closedAt<=a.due);
 const effChecked=closed.filter(a=>a.effectiveness==='effective');
 const pct=(n,d)=>d?Math.round(1000*n/d)/10:null;
 const aging={'0-7':0,'8-30':0,'31+':0};
 open.forEach(a=>{const age=Math.max(0,Math.round((Date.parse(t)-Date.parse(a.due))/dayMs));
  if(a.due>=t||age<=7)aging['0-7']++;else if(age<=30)aging['8-30']++;else aging['31+']++;});
 const bySource={};SOURCES.forEach(s=>bySource[s.id]=list.filter(a=>a.source===s.id).length);
 return{total:list.length,open:open.length,closed:closed.length,overdue:overdue.length,due7:due7.length,
  closurePct:pct(closed.length,list.length),onTimePct:pct(onTime.length,closed.length),
  effectivenessPct:pct(effChecked.length,closed.length),aging,bySource,
  alert:overdue.length?'red':due7.length?'amber':'green'};}
const num=v=>{const n=Number(v);return isFinite(n)&&n>=0?n:null;};
const r2=v=>Math.round(v*100)/100;
function rates(p){const e=[];['manHours','recordable','lti','restricted','lostDays'].forEach(k=>{
  if(!p||num(p[k])==null)e.push('رقم غير صحيح: '+k);});
 if(p&&num(p.manHours)===0)e.push('ساعات العمل لازم تكون أكبر من صفر');
 if(p&&num(p.lti)!=null&&num(p.recordable)!=null&&num(p.lti)>num(p.recordable))e.push('حوادث الوقت الضائع لا تتجاوز المسجلة');
 if(e.length)return{ok:false,errors:e};
 const h=+p.manHours;
 return{ok:true,trir:r2(+p.recordable*200000/h),dart:r2((+p.lti+ +p.restricted)*200000/h),
  ltifr:r2(+p.lti*1000000/h),severity:r2(+p.lostDays*1000000/h),
  smallHoursWarning:h<200000,zeroRecordable:+p.recordable===0};}
function canSave(own,paid){return !!paid||own<DEMO_LIMIT;}
function tableText(list,lang){const q=v=>'"'+String(v==null?'':v).replace(/"/g,'""').replace(/^([=+\-@])/,"'$1")+'"';
 const head=lang==='en'?['Code','Source','Type','Title','Root cause','Action','Owner','Due','Priority','Status','Closed','Evidence','Effectiveness','Checked by','Check date']
  :['الكود','المصدر','النوع','العنوان','السبب الجذري','الإجراء','المسؤول','الموعد','الأولوية','الحالة','أُغلق','الدليل','الفعالية','المتحقق','تاريخ التحقق'];
 const clean=v=>lang==='en'?String(v==null?'':v).replace(/[\u0600-\u06FF]/g,'').trim():v;
 const rows=list.map(a=>[a.uid,a.source,a.type,clean(lang==='en'?(a.titleEn||a.title):a.title),clean(a.rootCause),clean(a.action),clean(a.owner),a.due,a.priority,a.status,a.closedAt,clean(a.evidence),a.effectiveness,clean(a.effChecker),a.effDate]);
 return [head].concat(rows).map(r=>r.map(q).join(',')).join('\n');}
function reportText(list,opts){opts=opts||{};const en=opts.lang==='en',b=board(list,opts.today);
 const L=[];if(opts.demo)L.push(DEMO_STAMP);
 L.push(en?'HSEye — Unified CAPA register':'عين السلامة — سجل CAPA الموحد');
 L.push((en?'Total ':'الإجمالي ')+b.total+' · '+(en?'Open ':'مفتوح ')+b.open+' · '+(en?'Overdue ':'متأخر ')+b.overdue+
  ' · '+(en?'Closure ':'إغلاق ')+(b.closurePct==null?'—':b.closurePct+'%')+
  ' · '+(en?'Effectiveness verified ':'فعالية متحقق منها ')+(b.effectivenessPct==null?'—':b.effectivenessPct+'%'));
 list.forEach(a=>L.push('- '+(en?(a.titleEn||a.title):a.title)+' | '+a.owner+' | '+a.due+' | '+a.status+' | '+a.effectiveness));
 return L.join('\n');}
return{DEMO_LIMIT,DEMO_STAMP,SOURCES,TYPES,PRIORITIES,SAMPLE,blank,validate,close,effectiveness,board,rates,canSave,tableText,reportText};
});
