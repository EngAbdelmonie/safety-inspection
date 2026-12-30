/* HSEye Risk Assessment — local prototype 2026-12-28, unpublished.
   Original form informed by ISO 45001:2018 clauses 6.1.2/8.1.2 concepts,
   UK HSE five-step guidance and ILO five-step workplace guidance.
   ISO does not prescribe this form or a 5x5 matrix; no ISO/body approval claimed. */
(function(root,factory){const api=factory();if(typeof module!=='undefined'&&module.exports)module.exports=api;else root.HSEyeRiskAssessment=api;})(typeof self!=='undefined'?self:this,function(){
'use strict';
const DEMO_LIMIT=10,DEMO_STAMP='نسخة تجريبية — HSEye Demo';
const HIERARCHY=[
 {id:'elimination',ar:'إزالة الخطر',en:'Elimination'},
 {id:'substitution',ar:'استبدال بأقل خطورة',en:'Substitution'},
 {id:'engineering',ar:'ضوابط هندسية / إعادة تنظيم العمل',en:'Engineering controls / reorganise work'},
 {id:'administrative',ar:'ضوابط إدارية وتدريب',en:'Administrative controls and training'},
 {id:'ppe',ar:'مهمات وقاية شخصية PPE',en:'Personal protective equipment (PPE)'}];
const LIKELIHOOD=[{v:1,ar:'نادر',en:'Rare'},{v:2,ar:'غير محتمل',en:'Unlikely'},{v:3,ar:'ممكن',en:'Possible'},{v:4,ar:'محتمل',en:'Likely'},{v:5,ar:'شبه مؤكد',en:'Almost certain'}];
const SEVERITY=[{v:1,ar:'طفيفة',en:'Negligible'},{v:2,ar:'بسيطة',en:'Minor'},{v:3,ar:'متوسطة',en:'Moderate'},{v:4,ar:'جسيمة',en:'Major'},{v:5,ar:'كارثية',en:'Catastrophic'}];
const clean=s=>String(s==null?'':s).trim();
const score=(l,s)=>{l=parseInt(l,10);s=parseInt(s,10);return(l>=1&&l<=5&&s>=1&&s<=5)?l*s:null;};
function band(n,lang){const en=lang==='en';if(n==null)return{label:en?'Not scored':'غير مقيّم',color:'#e8eef2',key:'none'};
 if(n<=4)return{label:en?'Low':'منخفض',color:'#dff5e6',key:'low'};
 if(n<=9)return{label:en?'Medium':'متوسط',color:'#fef3c7',key:'medium'};
 if(n<=16)return{label:en?'High':'عالٍ',color:'#fed7aa',key:'high'};
 return{label:en?'Extreme':'قصوى',color:'#fecaca',key:'extreme'};}
function hierarchyLabel(id,lang){const h=HIERARCHY.find(x=>x.id===id);return h?h[lang==='en'?'en':'ar']:'';}
function blankHazard(){return{hazard:'',causes:'',who:'',existing:'',likelihood:3,severity:3,additional:'',hierarchy:'engineering',owner:'',due:'',resLikelihood:2,resSeverity:3};}
function validate(a){
 const errors=[];a=a||{};
 ['project','activity','location','team','date','preparer','reviewDate'].forEach(k=>{if(!clean(a[k]))errors.push(k);});
 if(clean(a.date)&&clean(a.reviewDate)&&a.reviewDate<a.date)errors.push('reviewDateBeforeDate');
 const rows=(a.hazards||[]).filter(h=>Object.values(h||{}).some(v=>clean(v)!==''));
 if(!rows.length)errors.push('hazards');
 rows.forEach((h,i)=>{['hazard','causes','who','existing','additional','hierarchy','owner','due'].forEach(k=>{if(!clean(h[k]))errors.push('hazard'+(i+1)+'.'+k);});
  if(score(h.likelihood,h.severity)==null)errors.push('hazard'+(i+1)+'.initialScore');
  if(score(h.resLikelihood,h.resSeverity)==null)errors.push('hazard'+(i+1)+'.residualScore');
  if(!HIERARCHY.some(x=>x.id===h.hierarchy))errors.push('hazard'+(i+1)+'.hierarchyValue');
  if(clean(a.date)&&clean(h.due)&&h.due<a.date)errors.push('hazard'+(i+1)+'.dueBeforeDate');});
 return{ok:!errors.length,errors};}
function approve(a,reviewer,signature,date){
 const v=validate(a),errors=v.errors.slice();
 if(!clean(reviewer))errors.push('reviewer');
 if(clean(reviewer)&&clean(a.preparer)&&clean(reviewer).toLowerCase()===clean(a.preparer).toLowerCase())errors.push('reviewerSameAsPreparer');
 if(!clean(signature))errors.push('signature');
 if(!clean(date))errors.push('approvalDate');
 if(errors.length)return{ok:false,errors,assessment:a};
 return{ok:true,errors:[],assessment:Object.assign({},a,{reviewer:clean(reviewer),signature:clean(signature),approvalDate:date,status:'approved'})};}
function canSave(ownCount,paid){return !!paid||ownCount<DEMO_LIMIT;}
function reviewState(a,today){if(!a||!a.reviewDate)return'unknown';if(a.reviewDate<today)return'overdue';const d=(new Date(a.reviewDate)-new Date(today))/86400000;return d<=30?'dueSoon':'current';}
function headers(lang){return lang==='en'?
 ['No.','Hazard','Causes / how harm may occur','Who may be harmed','Existing controls','L','S','Initial risk','Additional controls','Hierarchy of controls','Owner','Due date','Residual L','Residual S','Residual risk']:
 ['م','الخطر','الأسباب / كيف يحدث الضرر','من قد يتضرر','الضوابط الحالية','الاحتمالية','الشدة','الخطر الأولي','ضوابط إضافية','تسلسل الضوابط','المسؤول','المهلة','احتمالية متبقية','شدة متبقية','الخطر المتبقي'];}
function rows(a,lang){return(a.hazards||[]).map((h,i)=>{const ini=score(h.likelihood,h.severity),res=score(h.resLikelihood,h.resSeverity);
 return[i+1,h.hazard,h.causes,h.who,h.existing,h.likelihood,h.severity,ini+'/25 = '+Math.round(ini/25*100)+'% ('+band(ini,lang).label+')',h.additional,hierarchyLabel(h.hierarchy,lang),h.owner,h.due,h.resLikelihood,h.resSeverity,res+'/25 = '+Math.round(res/25*100)+'% ('+band(res,lang).label+')'];});}
function reportText(a,opts){opts=opts||{};const lang=opts.lang==='en'?'en':'ar',en=lang==='en',L=[];
 if(opts.demo)L.push(en?'HSEye Demo':DEMO_STAMP);
 L.push(en?'HSEye — Risk Assessment':'عين السلامة HSEye — نموذج تقييم المخاطر');
 L.push((en?'Project: ':'المشروع: ')+(a.project||''));
 L.push((en?'Activity / task: ':'النشاط / المهمة: ')+(a.activity||''));
 L.push((en?'Location: ':'الموقع: ')+(a.location||''));
 L.push((en?'Team / participants: ':'الفريق / المشاركون: ')+(a.team||''));
 L.push((en?'Assessment date: ':'تاريخ التقييم: ')+(a.date||''));
 L.push((en?'Prepared by: ':'إعداد: ')+(a.preparer||''));
 L.push((en?'Review date: ':'تاريخ المراجعة: ')+(a.reviewDate||''));
 L.push((en?'Review trigger: periodic review and whenever work, equipment, materials, people or route change — link the change to the Change Gate before implementation.':'سبب المراجعة: مراجعة دورية وعند أي تغيير في العمل أو المعدة أو المادة أو الأشخاص أو المسار — اربط التغيير ببوابة التغيير قبل التنفيذ.'));
 L.push('');
 const hs=headers(lang);rows(a,lang).forEach(r=>{L.push(r.map((v,i)=>hs[i]+': '+v).join(' | '));});
 L.push('');
 L.push((en?'Independent reviewer / approver: ':'المراجع المستقل / المعتمد: ')+(a.reviewer||(en?'Pending':'بانتظار الاعتماد')));
 if(a.signature)L.push((en?'Signature: ':'التوقيع: ')+a.signature+' · '+(a.approvalDate||''));
 L.push(en?'Method note: 5x5 likelihood x severity. Bands 1-4 low, 5-9 medium, 10-16 high, 17-25 extreme. Controls follow elimination, substitution, engineering/reorganisation, administrative/training, then PPE.':'ملحوظة المنهج: احتمالية × شدة بمصفوفة 5×5. النطاقات 1-4 منخفض، 5-9 متوسط، 10-16 عالٍ، 17-25 قصوى. الضوابط بتسلسل الإزالة ثم الاستبدال ثم الهندسية/إعادة التنظيم ثم الإدارية/التدريب ثم مهمات الوقاية.');
 L.push(en?'This original HSEye form supports documentation by a competent person. It is not ISO certification and is not approved by ISO or any authority.':'هذا نموذج أصلي من عين السلامة لدعم توثيق شخص مختص. ليس شهادة ISO ولا معتمدًا من ISO أو أي جهة.');
 return L.join('\n');}
const tableCell=v=>'"'+String(v==null?'':v).replace(/"/g,'""').replace(/^([=+\-@])/,'\'$1')+'"';
function tableText(a,opts){opts=opts||{};const lang=opts.lang==='en'?'en':'ar',en=lang==='en',lines=[];
 if(opts.demo)lines.push(tableCell(en?'HSEye Demo':DEMO_STAMP));
 lines.push([en?'Project':'المشروع',a.project,en?'Activity':'النشاط',a.activity,en?'Location':'الموقع',a.location,en?'Date':'التاريخ',a.date,en?'Prepared by':'إعداد',a.preparer,en?'Reviewer':'المراجع',a.reviewer||'',en?'Review date':'تاريخ المراجعة',a.reviewDate].map(tableCell).join(','));
 lines.push(headers(lang).map(tableCell).join(','));
 rows(a,lang).forEach(r=>lines.push(r.map(tableCell).join(',')));
 return lines.join('\r\n');}
function sample(lang,today){const en=lang==='en';const d=new Date(today||Date.now());const iso=x=>x.toISOString().slice(0,10);
 const review=new Date(d);review.setMonth(review.getMonth()+6);const due=new Date(d);due.setDate(due.getDate()+7);
 return{sample:true,project:en?'Sample tower project':'مشروع برج افتراضي',activity:en?'Scaffold erection at facade':'تركيب سقالة على الواجهة',
 location:en?'Tower A, east facade':'برج أ، الواجهة الشرقية',team:en?'Scaffold crew, supervisor and safety engineer':'فريق السقالة والمشرف ومهندس السلامة',
 date:iso(d),preparer:en?'Sample safety engineer':'مهندس سلامة افتراضي',reviewDate:iso(review),status:'draft',reviewer:'',signature:'',approvalDate:'',
 hazards:[{hazard:en?'Fall from height':'سقوط من ارتفاع',causes:en?'Incomplete guardrail and unsecured access ladder':'حاجز حماية غير مكتمل وسلم وصول غير مثبت',
 who:en?'Scaffold erectors and people below':'مركبو السقالة ومن أسفلها',existing:en?'Harness, inspected scaffold tags and exclusion zone':'حزام أمان وبطاقات فحص سقالة ومنطقة استبعاد',
 likelihood:4,severity:5,additional:en?'Complete guardrails and toe boards, secure ladder, verify anchorage before access':'استكمال حواجز الحماية وألواح القدم وتثبيت السلم والتحقق من نقاط الربط قبل الصعود',
 hierarchy:'engineering',owner:en?'Scaffold supervisor':'مشرف السقالة',due:iso(due),resLikelihood:2,resSeverity:5},
 {hazard:en?'Falling tools or components':'سقوط أدوات أو مكونات',causes:en?'Loose fittings near the edge':'وصلات سائبة قرب الحافة',
 who:en?'Workers and passers-by below':'العمال والمارة أسفل العمل',existing:en?'Barriers and warning signs':'حواجز ولافتات تحذير',
 likelihood:3,severity:4,additional:en?'Tool lanyards, closed containers and a supervised exclusion zone':'أربطة أدوات وحاويات مغلقة ومنطقة استبعاد تحت إشراف',
 hierarchy:'engineering',owner:en?'Site supervisor':'مشرف الموقع',due:iso(due),resLikelihood:2,resSeverity:4}]};}
return{DEMO_LIMIT,DEMO_STAMP,HIERARCHY,LIKELIHOOD,SEVERITY,score,band,hierarchyLabel,blankHazard,validate,approve,canSave,reviewState,headers,rows,reportText,tableText,sample};
});
