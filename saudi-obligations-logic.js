/* HSEye Saudi obligations register per site — owner approved 2026-12-20.
   Original plain-language summaries + official source domain; no copied
   regulation text, no legal-advice claim. Each obligation: applicability,
   owner, status, evidence, corrective action, monthly review.
   Demo stamped, 10 own assessments; paid clean/unlimited. */
(function(root,factory){const api=factory();if(typeof module!=='undefined'&&module.exports)module.exports=api;else root.HSEyeSaudiObligations=api;})(typeof self!=='undefined'?self:this,function(){
const DEMO_LIMIT=10,DEMO_STAMP='نسخة تجريبية — HSEye Demo';
const OBLIGATIONS=[
 {id:'SA-01',ar:'توثيق اللياقة المهنية للعمال',en:'Worker fitness documentation',needAr:'حالة موثقة وسارية لكل عامل، خاصة المهن عالية المخاطر، قبل الإدراج في تصريح',needEn:'Current documented status per worker, especially high-risk roles, before permit inclusion',source:'الجهات الرسمية السعودية المختصة',sourceEn:'Competent Saudi official authorities',url:'https://www.hrsd.gov.sa/'},
 {id:'SA-02',ar:'المهن عالية الخطورة',en:'High-risk occupations',needAr:'حصر المهن عالية الخطورة بالموقع وربط كل عامل بمتطلبات مهنته وتدريبه',needEn:'List high-risk roles on site and link each worker to role and training requirements',source:'وزارة الموارد البشرية والتنمية الاجتماعية',sourceEn:'Ministry of Human Resources and Social Development',url:'https://www.hrsd.gov.sa/'},
 {id:'SA-03',ar:'ترخيص مزاولي السلامة والصحة المهنية',en:'Licensed OSH practitioners',needAr:'ممارسون مرخصون بأعداد تناسب حجم المنشأة والموقع، وتراخيص سارية موثقة',needEn:'Licensed practitioners matching facility/site size, with current documented licences',source:'المجلس الوطني للسلامة والصحة المهنية',sourceEn:'National Council for Occupational Safety and Health',url:'https://ncosh.gov.sa/'},
 {id:'SA-04',ar:'لائحة إدارة السلامة والصحة المهنية',en:'OSH management regulation',needAr:'سياسة ومسؤوليات وتقييم مخاطر وتدريب وتفتيش موثق على مستوى الموقع',needEn:'Policy, responsibilities, risk assessment, training and documented site inspection',source:'وزارة الموارد البشرية والتنمية الاجتماعية',sourceEn:'Ministry of Human Resources and Social Development',url:'https://www.hrsd.gov.sa/'},
 {id:'SA-05',ar:'الإبلاغ عن الحوادث والإصابات',en:'Incident and injury reporting',needAr:'مسار إبلاغ داخلي وخارجي معروف، وتحقيق وتوثيق ودروس مستفادة',needEn:'Known internal/external reporting route, investigation, records and lessons learned',source:'المؤسسة العامة للتأمينات الاجتماعية',sourceEn:'General Organization for Social Insurance',url:'https://www.gosi.gov.sa/'},
 {id:'SA-06',ar:'العمل تحت أشعة الشمس والحرارة',en:'Heat and sun work',needAr:'تنظيم ساعات العمل والراحة والماء والظل ومراقبة الإجهاد الحراري صيفًا',needEn:'Work/rest, water, shade and heat-stress monitoring in summer',source:'وزارة الموارد البشرية والتنمية الاجتماعية',sourceEn:'Ministry of Human Resources and Social Development',url:'https://www.hrsd.gov.sa/'},
 {id:'SA-07',ar:'تصاريح العمل للأعمال الخطرة',en:'Permits for hazardous work',needAr:'تصريح سارٍ وموقّع قبل العمل الساخن والمحصور والمرتفع والكهربائي والحفر والرفع',needEn:'Valid signed permit before hot, confined, height, electrical, excavation and lifting work',source:'المجلس الوطني للسلامة والصحة المهنية',sourceEn:'National Council for Occupational Safety and Health',url:'https://ncosh.gov.sa/'},
 {id:'SA-08',ar:'التدريب والتوعية',en:'Training and awareness',needAr:'تدريب تأهيلي وتخصصي موثق بالحضور والمحتوى وتواريخ الانتهاء',needEn:'Induction and task training documented with attendance, content and expiry',source:'المجلس الوطني للسلامة والصحة المهنية',sourceEn:'National Council for Occupational Safety and Health',url:'https://ncosh.gov.sa/'},
 {id:'SA-09',ar:'معدات الوقاية الشخصية',en:'Personal protective equipment',needAr:'معدات مناسبة للمخاطر، مسلّمة وموثقة، وسليمة وقيد الاستخدام فعليًا',needEn:'Risk-appropriate PPE issued, documented, sound and actually used',source:'وزارة الموارد البشرية والتنمية الاجتماعية',sourceEn:'Ministry of Human Resources and Social Development',url:'https://www.hrsd.gov.sa/'},
 {id:'SA-10',ar:'خطط الطوارئ والإخلاء',en:'Emergency and evacuation plans',needAr:'خطة مكتوبة ومخارج سالكة ونقطة تجمع وتدريب إخلاء موثق بالموقع',needEn:'Written plan, clear exits, assembly point and documented site drill',source:'المديرية العامة للدفاع المدني',sourceEn:'General Directorate of Civil Defense',url:'https://www.998.gov.sa/'},
 {id:'SA-11',ar:'المواد الكيميائية وصحائف السلامة',en:'Chemicals and safety data sheets',needAr:'سجل مواد وملصقات عربية وصحيفة مورد لكل مادة قبل الاستخدام',needEn:'Chemical register, labels in the required language and supplier sheet per substance before use',source:'المجلس الوطني للسلامة والصحة المهنية',sourceEn:'National Council for Occupational Safety and Health',url:'https://ncosh.gov.sa/'},
 {id:'SA-12',ar:'فحص المعدات والسقالات والرفع',en:'Equipment, scaffold and lifting inspection',needAr:'فحص دوري موثق وبطاقات حالة وخطط رفع قبل التشغيل',needEn:'Documented periodic inspection, status tags and lift plans before operation',source:'المجلس الوطني للسلامة والصحة المهنية',sourceEn:'National Council for Occupational Safety and Health',url:'https://ncosh.gov.sa/'}];
const STATUSES=['compliant','partial','noncompliant','na','unassessed'];
function validate(a){const e=[];if(!a||!a.obligationId)e.push('الالتزام إلزامي');
 if(!a||!String(a.site||'').trim())e.push('الموقع إلزامي');
 if(!a||STATUSES.indexOf(a.status)<0)e.push('الحالة غير صحيحة');
 if(a&&a.status==='na'&&!String(a.naReason||'').trim())e.push('سبب عدم الانطباق إلزامي');
 if(a&&(a.status==='compliant'||a.status==='partial')&&!String(a.evidence||'').trim())e.push('الدليل إلزامي عند الامتثال أو الامتثال الجزئي');
 if(a&&a.status==='noncompliant'&&!String(a.owner||'').trim())e.push('مسؤول الإجراء التصحيحي إلزامي عند عدم الامتثال');
 return{ok:!e.length,errors:e};}
function correctiveAction(a){if(!a||a.status!=='noncompliant')return null;
 return{description:'إجراء تصحيحي لالتزام '+a.obligationId+' في موقع '+a.site,owner:a.owner||'',due:a.due||null,status:'مفتوح'};}
function nextReview(last){if(!last)return null;const d=new Date(last+'T00:00:00');d.setMonth(d.getMonth()+1);
 return d.toISOString().slice(0,10);}
function dashboard(list,today){const d={total:list.length,compliant:0,partial:0,noncompliant:0,na:0,unassessed:0,overdueReviews:0,withoutEvidence:[]};
 for(const a of list){if(d[a.status]!=null)d[a.status]++;
  if(a.status!=='na'&&!String(a.evidence||'').trim())d.withoutEvidence.push(a.obligationId+'@'+a.site);
  const nr=nextReview(a.assessedDate);if(nr&&today&&nr<today)d.overdueReviews++;}
 const applicable=d.total-d.na;
 d.compliancePercent=applicable?Math.round(100*d.compliant/applicable):0;
 d.alert=d.noncompliant?'red':(d.partial||d.unassessed||d.overdueReviews?'amber':'green');return d;}
function canSave(own,paid){return !!paid||own<DEMO_LIMIT;}
function tableText(list,lang){const en=lang==='en';
 const head=en?['Obligation','Site','Status','Owner','Evidence','Assessed','Next review','Source']
  :['الالتزام','الموقع','الحالة','المسؤول','الدليل','تاريخ التقييم','المراجعة القادمة','المصدر'];
 const q=v=>'"'+String(v==null?'':v).replace(/"/g,'""').replace(/^([=+\-@])/,"'$1")+'"';
 const rows=list.map(a=>{const o=OBLIGATIONS.find(x=>x.id===a.obligationId)||{};
  return[a.obligationId+' '+(en?o.en:o.ar),a.site,a.status,a.owner||'',a.evidence||'',a.assessedDate||'',nextReview(a.assessedDate)||'',o.url||''].map(q).join(',');});
 return'\ufeff'+[head.map(q).join(',')].concat(rows).join('\r\n');}
function reportText(list,today,opts){opts=opts||{};const d=dashboard(list,today);if(opts.lang==='en'){const SEN={'موقع افتراضي أ':'Sample site A','موقع افتراضي ب':'Sample site B','مسؤول افتراضي':'Sample owner','حالة توثيق لياقة داخل عين السلامة':'Fitness-documentation status inside HSEye','تدريب إخلاء موثق':'Documented evacuation drill'};const sv2=v=>SEN[v]||v;const L=['Saudi obligations register per site — HSEye — '+today,'Total '+d.total+' | Compliant '+d.compliant+' | Partial '+d.partial+' | Noncompliant '+d.noncompliant+' | Not applicable '+d.na+' | Unassessed '+d.unassessed+' | Compliance '+d.compliancePercent+'% | Overdue reviews '+d.overdueReviews];if(d.withoutEvidence.length)L.push('Obligations without evidence: '+d.withoutEvidence.map(x=>x.replace('موقع افتراضي أ','Sample site A').replace('موقع افتراضي ب','Sample site B')).join(', '));list.forEach(a=>{const o=OBLIGATIONS.find(x=>x.id===a.obligationId)||{};L.push(a.obligationId+' '+(o.en||'')+' — '+sv2(a.site)+' — '+a.status+' — Owner: '+sv2(a.owner||'—')+' — Evidence: '+(a.evidence?sv2(a.evidence):'none')+' — Official source: '+(o.url||'')+(a.sample?' (sample)':''));});L.push('Note: original plain summaries for organisation and follow-up, not regulation text or legal advice; check the official source before any compliance decision.');if(opts.demo)L.push('Demo version — HSEye Demo');return L.join('\n');}
 const lines=['سجل الالتزامات السعودي لكل موقع — HSEye — '+today,
  'إجمالي '+d.total+' | ممتثل '+d.compliant+' | جزئي '+d.partial+' | غير ممتثل '+d.noncompliant+
  ' | لا ينطبق '+d.na+' | غير مقيّم '+d.unassessed+' | امتثال '+d.compliancePercent+'% | مراجعات متأخرة '+d.overdueReviews];
 if(d.withoutEvidence.length)lines.push('⛔ التزامات بلا دليل: '+d.withoutEvidence.join('، '));
 list.forEach(a=>{const o=OBLIGATIONS.find(x=>x.id===a.obligationId)||{};
  lines.push(a.obligationId+' '+o.ar+' — '+a.site+' — '+a.status+' — مسؤول: '+(a.owner||'—')+
   ' — دليل: '+(a.evidence||'لا دليل')+' — مصدر رسمي: '+o.url+(a.sample?' (عينة افتراضية)':''));});
 lines.push('تنبيه: ملخصات أصلية مبسطة للتنظيم والمتابعة، ليست نص اللوائح ولا استشارة قانونية؛ راجع المصدر الرسمي قبل أي قرار امتثال.');
 if(opts.demo)lines.push(DEMO_STAMP);return lines.join('\n');}
const SAMPLE=[
 {obligationId:'SA-01',site:'موقع افتراضي أ',status:'partial',owner:'مسؤول افتراضي',evidence:'حالة توثيق لياقة داخل عين السلامة',assessedDate:'2026-12-20',sample:true},
 {obligationId:'SA-03',site:'موقع افتراضي أ',status:'noncompliant',owner:'مسؤول افتراضي',evidence:'',assessedDate:'2026-12-20',due:'2027-01-03',sample:true},
 {obligationId:'SA-10',site:'موقع افتراضي ب',status:'compliant',owner:'مسؤول افتراضي',evidence:'تدريب إخلاء موثق',assessedDate:'2026-12-20',sample:true}];
return{DEMO_LIMIT,DEMO_STAMP,OBLIGATIONS,STATUSES,validate,correctiveAction,nextReview,dashboard,canSave,tableText,reportText,SAMPLE};});
