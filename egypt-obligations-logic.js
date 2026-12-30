/* HSEye Egypt obligations register per site — merged locally 2026-12-25, unpublished
   (QC-2026-1441), parallel to the Saudi register. Original plain summaries
   of Egypt Labour Law 14/2025 (Official Gazette 18 supp., 3 May 2025,
   official copy opened/checked 2026-12-25) + official source link.
   Not regulation text, not legal advice. Demo stamped, 10 own assessments. */
(function(root,factory){const api=factory();if(typeof module!=='undefined'&&module.exports)module.exports=api;else root.HSEyeEgyptObligations=api;})(typeof self!=='undefined'?self:this,function(){
const DEMO_LIMIT=10,DEMO_STAMP='نسخة تجريبية — HSEye Demo';
const URL='https://media.mof.gov.eg/mof-prd/qanwn_aleml_2025_14_f8e36d8b4f.pdf';
const SRC='قانون العمل 14/2025 — الجريدة الرسمية',SRCEN='Labour Law 14/2025 — Official Gazette';
function o(id,clause,ar,en,needAr,needEn){return{id,clause,ar,en,needAr,needEn,source:SRC,sourceEn:SRCEN,url:URL,checked:'2026-12-25'};}
const OBLIGATIONS=[
 o('EG-01','246','المخاطر الفيزيائية','Physical hazards','حرارة وبرودة وضوضاء واهتزاز واستضاءة وإشعاع وضغط وانفجار وفق معايير التعرض والحدود العتبية، بقياسات موثقة','Heat/cold, noise/vibration, lighting, radiation, pressure and explosion per exposure standards and threshold limits, with documented measurements'),
 o('EG-02','247','المخاطر الهندسية','Engineering hazards','ميكانيكية وكهربائية وتشييد وبناء ومواءمة: رفع وحفر وانهيار وسقوط وكهرباء وتناسب عامل ومعدة ومكان','Mechanical, electrical, construction and ergonomic hazards: lifting, excavation, collapse, falls, electricity and worker-equipment-workplace fit'),
 o('EG-03','248','المخاطر البيولوجية','Biological hazards','وقاية من بكتيريا وفيروسات وفطريات وطفيليات عند مخالطة مرضى أو حيوانات أو مخلفات طبية وتصريفات','Protection from bacteria, viruses, fungi and parasites in patient/animal contact, medical waste and effluents'),
 o('EG-04','249','المخاطر الكيميائية','Chemical hazards','حدود تركيز ومخزون، احتياطات تداول وتخزين وتخلص، سجلات مواد وملوثات ومخلفات، بطاقات تعريف، تدريب عمال','Concentration/stock limits, handling/storage/disposal precautions, chemical/pollutant/waste registers, labels, worker training'),
 o('EG-05','250','المخاطر غير المباشرة والنظافة والإسعاف','Indirect hazards, housekeeping and rescue','وسائل إنقاذ وإسعاف ونظافة وترتيب وتنظيم، وشهادات صحية لمتداولي الأطعمة والمشروبات','Rescue and first-aid means, cleanliness, order and organisation, health certificates for food/drink handlers'),
 o('EG-06','251','الوقاية من الحريق','Fire prevention','احتياطات واشتراطات حريق طبقا للجهة المختصة بوزارة الداخلية','Fire precautions and requirements per the competent Interior Ministry authority'),
 o('EG-07','252','الأماكن الضيقة والمغلقة','Confined and enclosed spaces','وسائل سلامة للوقاية من كل خطر عمل داخل الأماكن الضيقة والمغلقة','Safety means against every hazard of work in confined/enclosed spaces'),
 o('EG-08','253','تقييم المخاطر وخطط الطوارئ','Risk assessment and emergency plans','تقييم مخاطر وكوارث، خطط طوارئ مختبرة عمليا، تدريب عمال، إبلاغ الجهة الإدارية، حق مغادرة الخطر الوشيك','Risk/disaster assessment, practically tested emergency plans, worker training, authority notification, right to leave imminent danger'),
 o('EG-09','254','بيئة عمل آمنة غير عدائية','Safe non-hostile work environment','بيئة خالية من التحرش والتنمر والعنف ووسائل وقاية منها ومدونة سلوك وشكاوى','Environment free of harassment, bullying and violence, with prevention means, code of conduct and complaints route'),
 o('EG-10','259','أجهزة ولجان السلامة بالمنشأة','Establishment safety apparatus and committees','أجهزة وظيفية ولجان سلامة حسب قرارات الوزير، قرارات لجان ملزمة، تدريب أعضاء وإدارة وإنتاج','Functional safety apparatus and committees per ministerial decisions, binding committee decisions, training for members/management/production'),
 o('EG-11','260','إحصائيات وإخطار الحوادث الجسيمة','Statistics and serious-incident notification','إحصائية نصف سنوية لمنشأة 30 عاملا فأكثر، إخطار حادث جسيم أو مرض مهني خلال 24 ساعة، بيانات إلكترونية للوزارة','Half-yearly statistics for 30+ workers, serious-incident/occupational-disease notice within 24 hours, electronic data to the ministry'),
 o('EG-12','267','تدريب العامل ومعدات الوقاية','Worker training and PPE','تدريب على أداء المهنة، إحاطة بالمخاطر قبل العمل، أدوات وقاية مناسبة وتدريب عليها بلا نفقات على العامل','Job training, pre-work hazard briefing, suitable PPE and PPE training at no cost to the worker'),
 o('EG-13','269','التفتيش الدوري اليومي وسجله','Daily periodic inspection and its register','تفتيش يومي كل وردية خاصة الأماكن الخطرة لاكتشاف المخاطر والوقاية منها بسجل ورقي أو إلكتروني، وفحص طبي دوري','Daily inspection each shift, especially hazardous places, to find and prevent hazards with a paper/electronic register, plus periodic medical exams')];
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
 const head=en?['Obligation','Article','Site','Status','Owner','Evidence','Assessed','Next review','Source','Checked']
  :['الالتزام','المادة','الموقع','الحالة','المسؤول','الدليل','تاريخ التقييم','المراجعة القادمة','المصدر','تاريخ الفحص'];
 const q=v=>'"'+String(v==null?'':v).replace(/"/g,'""').replace(/^([=+\-@])/,"'$1")+'"';
 const rows=list.map(a=>{const ob=OBLIGATIONS.find(x=>x.id===a.obligationId)||{};
  return[a.obligationId+' '+(en?ob.en:ob.ar),ob.clause||'',a.site,a.status,a.owner||'',a.evidence||'',a.assessedDate||'',nextReview(a.assessedDate)||'',ob.url||'',ob.checked||''].map(q).join(',');});
 return'\ufeff'+[head.map(q).join(',')].concat(rows).join('\r\n');}
function reportText(list,today,opts){opts=opts||{};const en=opts.lang==='en';const d=dashboard(list,today);
 const lines=[en?('Egypt obligations register per site — HSEye — '+today):('سجل الالتزامات المصري لكل موقع — عين السلامة — '+today),
  en?('Total '+d.total+' | compliant '+d.compliant+' | partial '+d.partial+' | noncompliant '+d.noncompliant+' | n/a '+d.na+' | unassessed '+d.unassessed+' | compliance '+d.compliancePercent+'% | overdue reviews '+d.overdueReviews)
    :('إجمالي '+d.total+' | ممتثل '+d.compliant+' | جزئي '+d.partial+' | غير ممتثل '+d.noncompliant+' | لا ينطبق '+d.na+' | غير مقيّم '+d.unassessed+' | امتثال '+d.compliancePercent+'% | مراجعات متأخرة '+d.overdueReviews)];
 if(d.withoutEvidence.length)lines.push((en?'⛔ Obligations without evidence: ':'⛔ التزامات بلا دليل: ')+d.withoutEvidence.join(en?', ':'، '));
 list.forEach(a=>{const ob=OBLIGATIONS.find(x=>x.id===a.obligationId)||{};
  lines.push(a.obligationId+' '+(en?ob.en:ob.ar)+' — '+(en?'Article ':'المادة ')+(ob.clause||'')+' — '+a.site+' — '+a.status+
   (en?' — owner: ':' — مسؤول: ')+(a.owner||'—')+(en?' — evidence: ':' — دليل: ')+(a.evidence||(en?'none':'لا دليل'))+
   (en?' — official source: ':' — مصدر رسمي: ')+(ob.url||'')+(a.sample?(en?' (sample)':' (عينة افتراضية)'):''));});
 lines.push(en?'Plain original summaries for organisation and follow-up — not regulation text or legal advice; check the official source before any compliance decision.'
  :'ملخصات أصلية مبسطة للتنظيم والمتابعة، ليست نص اللوائح ولا استشارة قانونية؛ راجع المصدر الرسمي قبل أي قرار امتثال.');
 if(opts.demo)lines.push(DEMO_STAMP);return lines.join('\n');}
const SAMPLE=[
 {obligationId:'EG-04',site:'موقع افتراضي أ',status:'partial',owner:'مسؤول افتراضي',evidence:'سجل مواد موجود وبطاقات ناقصة لعبوتين',assessedDate:'2026-12-20',sample:true},
 {obligationId:'EG-08',site:'موقع افتراضي أ',status:'noncompliant',owner:'مسؤول افتراضي',evidence:'',assessedDate:'2026-12-20',due:'2027-01-03',sample:true},
 {obligationId:'EG-13',site:'موقع افتراضي ب',status:'compliant',owner:'مسؤول افتراضي',evidence:'سجل تفتيش يومي موثق',assessedDate:'2026-12-20',sample:true}];
return{DEMO_LIMIT,DEMO_STAMP,OBLIGATIONS,STATUSES,validate,correctiveAction,nextReview,dashboard,canSave,tableText,reportText,SAMPLE};});
