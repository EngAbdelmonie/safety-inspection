
/* HSEye modules v7 — pure logic: risk, JSA, PTW, incident, emergency, evacuation, safety plan */
(function(root,factory){const api=factory();if(typeof module!=='undefined'&&module.exports)module.exports=api;else root.HSEyeModules=api;})(typeof self!=='undefined'?self:this,function(){
'use strict';
const F=(id,ar,en,type,opts)=>({id,label:{ar,en},type:type||'text',options:opts||null});
const OPT=(pairs)=>pairs.map(p=>({v:p[0],label:{ar:p[1],en:p[2]}}));
const JURISDICTIONS=OPT([['all','السعودية + مصر + عالمي (الأشد)','Saudi + Egypt + Global (strictest)'],['saudi','السعودية','Saudi Arabia'],['egypt','مصر','Egypt'],['global','عالمي','Global'],['saudi_global','السعودية + عالمي','Saudi Arabia + Global'],['egypt_global','مصر + عالمي','Egypt + Global']]);
function jurisdictionField(){return F('jurisdiction','نمط الدولة / المرجع الحاكم','Country pattern / governing reference','select',JURISDICTIONS);}
function authorityField(){return F('authorityRef','مرجع الجهة المختصة وإصداره (يؤكده المهندس من المصدر الرسمي الحالي)','Competent-authority reference and edition (engineer confirms from current official source)','textarea');}
function patternOf(project,inputs){const v=(inputs&&inputs.jurisdiction)||(project&&project.country)||'all';
 return JURISDICTIONS.some(o=>o.v===v)?v:'all';}
function authorityDefault(pattern,lang){const en=lang==='en';
 const sa=en?'Saudi Labour Law, Chapter Eight (arts.121-126, injuries 132-136) + OSH Management Regulation where applicable + SBC 801 for fire/egress where applicable.':'نظام العمل السعودي، الباب الثامن (مواد 121-126، وإصابات العمل 132-136) + لائحة إدارة السلامة والصحة المهنية عند انطباقها + الكود السعودي SBC 801 للحريق والمخارج عند انطباقه.';
 const eg=en?'Egypt Labour Law 14/2025, OSH book (arts.246-253 hazards/emergency, 256-258 inspection) + competent-authority decisions applicable to the activity.':'قانون العمل المصري 14/2025، كتاب السلامة والصحة المهنية (مواد 246-253 مخاطر وطوارئ، و256-258 تفتيش) + قرارات الجهة المختصة المنطبقة على النشاط.';
 const gl=en?'ISO 45001:2018 concepts + OSHA 29 CFR 1926/1910 topic standard cited in this document. ISO does not prescribe this form and no authority approval is claimed.':'مفاهيم ISO 45001:2018 + معيار OSHA 29 CFR 1926/1910 الخاص بموضوع هذا المستند. ISO لا تفرض هذا النموذج ولا ندعي اعتماد أي جهة.';
 const tail=en?' Confirm the current official text and any client/authority form before use; where requirements differ, apply the strictest.':' تأكد من النص الرسمي الحالي وأي نموذج ملزم من العميل/الجهة قبل الاستخدام؛ وعند الاختلاف طبّق الأشد.';
 const body=pattern==='saudi'?sa:pattern==='egypt'?eg:pattern==='global'?gl:
  pattern==='saudi_global'?sa+' '+gl:pattern==='egypt_global'?eg+' '+gl:sa+' '+eg+' '+gl;
 return body+tail;}
const MODULES=[
{id:'risk',refs:{ar:'مراجع: ISO 45001 بند 6.1.2 تحديد المخاطر وتقييمها و8.1.2 هرم الضوابط؛ نظام العمل السعودي مواد 121-123؛ قانون العمل المصري 14/2025 مواد 246-249 و253 تقييم مخاطر.',en:'Refs: ISO 45001 6.1.2 hazard identification/risk assessment and 8.1.2 hierarchy of controls; Saudi Labour Law arts.121-123; Egypt Law 14/2025 arts.246-249, 253.'},icon:'⚠',title:{ar:'تقييم المخاطر',en:'Risk Assessment'},desc:{ar:'نشاط وخطر ومصفوفة 5×5 وخطورة متبقية ومسؤول وموعد.',en:'Activity, hazard, 5x5 matrix, residual risk, owner and due date.'},
 fields:[F('activity','النشاط / المهمة','Activity / task'),F('location','الموقع','Location'),F('assessor','المقيّم','Assessor'),F('date','التاريخ','Date','date'),F('reviewDate','تاريخ المراجعة','Review date','date')],
 groups:[{id:'hazards',label:{ar:'المخاطر',en:'Hazards'},fields:[F('hazard','الخطر','Hazard'),F('who','من قد يتضرر','Who may be harmed'),F('likelihood','الاحتمال 1-5','Likelihood 1-5','score'),F('severity','الشدة 1-5','Severity 1-5','score'),F('controls','الضوابط الحالية','Current controls','textarea'),F('resLikelihood','الاحتمال بعد الضوابط 1-5','Residual likelihood 1-5','score'),F('resSeverity','الشدة بعد الضوابط 1-5','Residual severity 1-5','score'),F('action','إجراء إضافي','Further action'),F('owner','المسؤول','Owner'),F('due','الموعد','Due date','date')]}]},
{id:'jsa',refs:{ar:'مراجع: ISO 45001 بنود 6.1.2 و8.1؛ OSHA 1926 للمهام الإنشائية حسب النشاط؛ السعودي 122-123؛ المصري 247 مخاطر هندسية.',en:'Refs: ISO 45001 6.1.2 and 8.1; OSHA 1926 by activity; Saudi arts.122-123; Egypt art.247.'},icon:'🧩',title:{ar:'تحليل سلامة العمل JSA',en:'Job Safety Analysis (JSA)'},desc:{ar:'خطوات العمل ومخاطر كل خطوة وضوابطها ومهمات الوقاية.',en:'Job steps, hazards per step, controls and PPE.'},
 fields:[F('job','العمل / المهمة','Job / task'),F('location','الموقع','Location'),F('team','فريق العمل','Work team'),F('date','التاريخ','Date','date'),F('ppe','مهمات الوقاية PPE','PPE','textarea'),F('emergency','إجراء الطوارئ','Emergency procedure','textarea')],
 groups:[{id:'steps',label:{ar:'خطوات العمل',en:'Job steps'},fields:[F('step','الخطوة','Step'),F('hazard','المخاطر','Hazards','textarea'),F('likelihood','الاحتمال 1-5','Likelihood 1-5','score'),F('severity','الشدة 1-5','Severity 1-5','score'),F('controls','الضوابط','Controls','textarea'),F('resLikelihood','الاحتمال بعد الضوابط 1-5','Residual likelihood 1-5','score'),F('resSeverity','الشدة بعد الضوابط 1-5','Residual severity 1-5','score'),F('owner','المسؤول','Owner')]}]},
{id:'ptw',refs:{ar:'مراجع: ISO 45001 بند 8.1 ضبط التشغيل والمقاولين 8.1.4؛ OSHA 1926 (أماكن مغلقة 1926.1204، عزل 1926.417)؛ السعودي 122؛ المصري 247. حدود الغاز من إجراء الموقع — حقل للمهندس.',en:'Refs: ISO 45001 8.1 and 8.1.4 contractors; OSHA 1926 (confined spaces 1204, electrical 417); Saudi art.122; Egypt art.247. Gas limits from site procedure — engineer field.'},icon:'📋',title:{ar:'تصريح العمل PTW',en:'Permit to Work (PTW)'},desc:{ar:'نوع التصريح والعزل وقياسات الغاز والتوقيعات والإغلاق.',en:'Permit type, isolation, gas tests, signatures and closure.'},
 fields:[F('type','نوع التصريح','Permit type','select',OPT([['general','عام','General'],['hot','أعمال ساخنة','Hot work'],['confined','أماكن مغلقة','Confined space'],['height','عمل على ارتفاعات','Work at height'],['electrical','كهرباء / عزل','Electrical / isolation'],['excavation','حفر','Excavation'],['lifting','رفع','Lifting']])),
 F('work','وصف العمل','Work description','textarea'),F('location','الموقع','Location'),F('validFrom','صالح من','Valid from','datetime-local'),F('validTo','صالح حتى','Valid until','datetime-local'),
 F('hazards','المخاطر','Hazards','textarea'),F('controls','الضوابط','Controls','textarea'),F('isolation','العزل LOTO (نقاط وأقفال)','Isolation / LOTO (points and locks)','textarea'),
 F('gas','قياسات الغاز (O2 / LEL / H2S / CO)','Gas tests (O2 / LEL / H2S / CO)','textarea'),F('ppe','مهمات الوقاية PPE','PPE','textarea'),
 F('issuer','مُصدر التصريح (الاسم والتوقيع)','Permit issuer (name and signature)'),F('receiver','مستلم التصريح (الاسم والتوقيع)','Permit receiver (name and signature)'),F('areaOwner','مسؤول المنطقة (الاسم والتوقيع)','Area owner (name and signature)'),
 F('status','الحالة','Status','select',OPT([['open','مفتوح','Open'],['suspended','موقوف مؤقتًا','Suspended'],['closed','مغلق','Closed']])),
 F('closure','إغلاق التصريح (إعادة الموقع آمنًا)','Permit closure (site left safe)','textarea')],
 groups:[]},
{id:'incident',refs:{ar:'مراجع: ISO 45001 بند 10.2 الحوادث وعدم المطابقة؛ السعودي مواد 132-136 إصابات العمل؛ المصري 14/2025 أحكام إصابة العمل والتفتيش 256-258.',en:'Refs: ISO 45001 10.2 incidents/nonconformity; Saudi arts.132-136 work injuries; Egypt Law 14/2025 injury and inspection arts.256-258.'},icon:'🚨',title:{ar:'تقرير حادث / وشيك',en:'Incident / Near-Miss Report'},desc:{ar:'وصف وإصابات وأسباب وإجراءات تصحيحية.',en:'Description, injuries, causes and corrective actions.'},
 fields:[F('kind','النوع','Type','select',OPT([['incident','حادث','Incident'],['near','حادث وشيك','Near miss'],['damage','تلف ممتلكات','Property damage'],['environment','بيئي','Environmental']])),
 F('when','وقت الحادث','Date and time','datetime-local'),F('location','الموقع','Location'),F('description','ماذا حدث','What happened','textarea'),F('injuries','الإصابات / الضرر','Injuries / damage','textarea'),
 F('immediate','الإجراء الفوري','Immediate action','textarea'),F('causes','الأسباب (لماذا؟ خمس مرات)','Causes (5 Whys)','textarea'),F('rootCause','السبب الجذري','Root cause','textarea')],
 groups:[{id:'actions',label:{ar:'الإجراءات التصحيحية',en:'Corrective actions'},fields:[F('action','الإجراء','Action'),F('owner','المسؤول','Owner'),F('due','الموعد','Due date','date'),F('status','الحالة','Status','select',OPT([['open','مفتوح','Open'],['done','منجز','Done']]))]}]},
{id:'emergency',refs:{ar:'مراجع: ISO 45001 بند 8.2 الاستعداد للطوارئ؛ السعودي مادة 125 حريق ومخارج نجاة؛ الكود السعودي SBC 801 للحماية من الحريق؛ المصري مادة 253 خطط طوارئ.',en:'Refs: ISO 45001 8.2 emergency preparedness; Saudi art.125 fire/escape; SBC 801 fire protection; Egypt art.253 emergency plans.'},icon:'🧯',title:{ar:'خطة الطوارئ',en:'Emergency Plan'},desc:{ar:'سيناريوهات حريق وتسرب وإصابة وأدوار واتصالات وموارد.',en:'Fire, spill and injury scenarios, roles, contacts and resources.'},
 fields:[F('site','الموقع','Site'),F('coordinator','منسق الطوارئ','Emergency coordinator'),F('contacts','أرقام الطوارئ والاتصالات','Emergency contacts','textarea'),F('resources','الموارد (طفايات، إسعافات، معدات)','Resources (extinguishers, first aid, equipment)','textarea'),F('reviewDate','تاريخ المراجعة','Review date','date')],
 groups:[{id:'scenarios',label:{ar:'السيناريوهات',en:'Scenarios'},fields:[F('scenario','السيناريو (حريق/تسرب/إصابة…)','Scenario (fire/spill/injury…)'),F('response','خطوات الاستجابة','Response steps','textarea'),F('roles','الأدوار والمسؤولون','Roles and owners','textarea')]}]},
{id:'evacuation',refs:{ar:'مراجع: SBC 801 مخارج ووسائل هروب؛ السعودي مادة 125؛ ISO 45001 بند 8.2 واختبار الترتيبات؛ المصري مادة 253.',en:'Refs: SBC 801 egress; Saudi art.125; ISO 45001 8.2 testing arrangements; Egypt art.253.'},icon:'🚪',title:{ar:'خطة الإخلاء',en:'Evacuation Plan'},desc:{ar:'مخارج ونقاط تجمع وعدّ أفراد وذوو احتياجات وتدريب إخلاء.',en:'Exits, assembly points, headcount, special needs and drills.'},
 fields:[F('site','الموقع / المبنى','Site / building'),F('alarm','إشارة الإنذار','Alarm signal'),F('wardens','مسؤولو الإخلاء','Evacuation wardens','textarea'),F('specialNeeds','ذوو الاحتياجات ومساعدتهم','People needing assistance','textarea'),F('headcount','طريقة عدّ الأفراد','Headcount method','textarea')],
 groups:[{id:'routes',label:{ar:'المخارج ونقاط التجمع',en:'Exits and assembly points'},fields:[F('exit','المخرج / المسار','Exit / route'),F('assembly','نقطة التجمع','Assembly point'),F('warden','المسؤول','Warden')]},
 {id:'drills',label:{ar:'سجل تدريبات الإخلاء',en:'Evacuation drill log'},fields:[F('date','تاريخ التدريب','Drill date','date'),F('duration','زمن الإخلاء (دقيقة)','Evacuation time (minutes)','number'),F('people','عدد الأفراد','People count','number'),F('notes','ملاحظات ودروس','Notes and lessons','textarea')]}]},
{id:'safetyplan',refs:{ar:'مراجع: ISO 45001 بنود 5.2 سياسة و6.2 أهداف و8.1 تشغيل و9 تقييم أداء؛ لائحة إدارة السلامة السعودية للمنشآت 50 عاملًا فأكثر في أنشطة محددة (قرار 2020)؛ المصري 246-254.',en:'Refs: ISO 45001 5.2 policy, 6.2 objectives, 8.1 operation, 9 performance; Saudi OSH management regulation for 50+ worker establishments in listed activities (2020 decision); Egypt arts.246-254.'},icon:'🛡',title:{ar:'خطة سلامة الموقع',en:'Site Safety Plan'},desc:{ar:'سياسة ومسؤوليات وتدريب وفحص ومؤشرات أداء.',en:'Policy, responsibilities, training, inspection and KPIs.'},
 fields:[F('site','الموقع / المشروع','Site / project'),F('policy','سياسة السلامة','Safety policy','textarea'),F('responsibilities','المسؤوليات','Responsibilities','textarea'),F('training','التدريب والتوعية','Training and awareness','textarea'),F('inspection','الفحص والتدقيق','Inspection and audit','textarea'),F('rules','قواعد الموقع الذهبية','Golden site rules','textarea')],
 groups:[{id:'kpis',label:{ar:'مؤشرات الأداء',en:'KPIs'},fields:[F('kpi','المؤشر','KPI'),F('target','المستهدف','Target'),F('actual','الفعلي','Actual'),F('owner','المسؤول','Owner')]}]},
{id:'lifting',icon:'🏗',title:{ar:'خطة الرفع',en:'Lifting Plan'},desc:{ar:'حمل ورافعة ونصف قطر وجدول أحمال وملحقات وأرضية ورياح ومنطقة استبعاد وأدوار.',en:'Load, crane, radius, load chart, rigging, ground, wind, exclusion zone and roles.'},
 refs:{ar:'مراجع: OSHA 1926 Subpart CC (1926.1402 أرضية، 1926.1408 خطوط كهرباء، 1926.1417 تشغيل وجدول أحمال، 1926.1427 مشغّل، 1926.1428 موجّه إشارة، 1926.1432 رفع متعدد)؛ BS 7121 لعمليات الرفع الآمنة؛ نظام العمل السعودي مواد 121-126؛ قانون العمل المصري 14/2025 مواد 246-253. حدود الرياح والسعة من جدول مصنّع الرافعة — حقل للمهندس، لا رقم مخترع.',
       en:'Refs: OSHA 1926 Subpart CC (1402 ground, 1408 power lines, 1417 operation/load chart, 1427 operator, 1428 signal person, 1432 multi-crane); BS 7121 safe lifting; Saudi Labour Law arts.121-126; Egypt Labour Law 14/2025 arts.246-253. Wind/capacity limits come from the crane manufacturer chart — engineer field, no invented numbers.'},
 fields:[F('load','الحمل ووصفه','Load description'),F('loadWeight','وزن الحمل ومصدره (طن)','Load weight and source (t)','number'),
 F('riggingWeight','وزن ملحقات الرفع (طن)','Rigging weight (t)','number'),F('crane','الرافعة (نوع/موديل/رقم)','Crane (type/model/serial)'),
 F('config','تجهيز الرافعة (ذراع/ثقل موازنة/ركائز)','Crane configuration (boom/counterweight/outriggers)','textarea'),
 F('radiusPick','نصف قطر الالتقاط (م) — من مركز دوران الرافعة إلى مركز الحمل','Pick radius (m) — centre of rotation to load centre','number'),F('radiusSet','نصف قطر الوضع (م) — من مركز الدوران إلى مركز الحمل','Set radius (m) — centre of rotation to load centre','number'),
 F('chartCapacity','سعة جدول الأحمال عند أكبر نصف قطر وطول البوم الفعليين (طن)','Load-chart capacity at actual max radius and boom length (t)','number'),
 F('boomLength','طول البوم الفعلي (م)','Actual boom length (m)','number'),
 F('nominalCapacity','السعة الاسمية المعلنة عند أقصر بوم وأقصر نصف قطر (طن) — لا تُستخدم للحكم','Nominal rated capacity at shortest boom/radius (t) — never used for the decision','number'),
 F('calibrationIssuer','شهادة المعايرة/الفحص: الجهة المستقلة المعتمدة ورقمها','Calibration/inspection certificate: independent accredited body and number'),
 F('calibrationExpiry','تاريخ انتهاء شهادة المعايرة','Calibration certificate expiry','date'),
 F('operatorLicenceSameType','رخصة المشغّل على نفس نوع الرافعة؟','Operator licence for this crane type?','select',OPT([['yes','نعم — على نفس النوع','Yes — same type'],['no','لا','No']])),
 F('chartReadBy','جدول الأحمال قُرئ عند طول البوم ونصف القطر الفعليين بواسطة (الاسم)','Load chart read at actual boom length/radius by (name)'),
 F('walkOutrigger','لفة الفحص: دعامات على أرضية صلبة مصمتة وفرش سليم','Walkaround: outriggers on firm solid ground with sound mats','select',OPT([['pass','سليم','Pass'],['fail','ساقط — الونش يقف','Fail — crane stops']])),
 F('walkBoomWeld','لفة الفحص: لحام البوم بلا شرخ','Walkaround: boom welds free of cracks','select',OPT([['pass','سليم','Pass'],['fail','ساقط — الونش يقف','Fail — crane stops']])),
 F('walkWireRope','لفة الفحص: الواير بلا شعرات مقطوعة/تلف','Walkaround: wire rope free of broken strands/damage','select',OPT([['pass','سليم','Pass'],['fail','ساقط — الونش يقف','Fail — crane stops']])),
 F('walkHookLatch','لفة الفحص: خطاف بمزلاج يقفل لوحده','Walkaround: hook safety latch closes by itself','select',OPT([['pass','سليم','Pass'],['fail','ساقط — الونش يقف','Fail — crane stops']])),
 F('walkBrake','لفة الفحص: الفرامل تمسك في الرفع التجريبي','Walkaround: brake holds in trial lift','select',OPT([['pass','سليم','Pass'],['fail','ساقط — الونش يقف','Fail — crane stops']])),
 F('ground','الأرضية والدعامات (حالة وفرش)','Ground and mats/cribbing','textarea'),
 F('windLimit','حد الرياح من جدول المصنّع','Manufacturer wind limit'),F('windActual','سرعة الرياح الفعلية','Actual wind speed'),
 F('powerLines','خطوط كهرباء قريبة ومسافتها','Nearby power lines and distance','textarea'),
 F('exclusion','منطقة الاستبعاد والحواجز','Exclusion zone and barriers','textarea'),
 F('liftDirector','مدير الرفع','Lift director'),F('operator','المشغّل وشهادته','Operator and certification'),
 F('rigger','الرافع Rigger','Rigger'),F('signal','موجّه الإشارة','Signal person'),
 F('communication','وسيلة الاتصال والإشارات','Communication and signals'),
 F('critical','رفع حرج؟ ولماذا','Critical lift? Why','textarea'),
 F('approval','اعتماد مهندس مؤهل (الاسم والتوقيع)','Qualified engineer approval (name and signature)')],
 groups:[{id:'rigging',label:{ar:'ملحقات الرفع',en:'Lifting accessories'},fields:[F('item','الملحق (حزام/سلسلة/قيد)','Accessory (sling/chain/shackle)'),F('swl','الحمولة الآمنة SWL','Safe working load'),F('cert','شهادة الفحص وتاريخها','Inspection certificate and date')]}]},

];
const MODULE_EXTRA_FIELDS={
 risk:[F('participants','المشاركون من عمال المهمة وممثلوهم (أسماء)','Task workers and representatives participating (names)','textarea'),F('reviewTrigger','محفز المراجعة (تغيير/حادث/موعد)','Review trigger (change/incident/date)')],
 jsa:[F('supervisor','المشرف المعتمد (الاسم والتوقيع)','Approving supervisor (name and signature)'),F('briefedWorkers','العمال الموعّون بالمهمة (أسماء/توقيعات)','Workers briefed on the task (names/signatures)','textarea')],
 ptw:[F('contractor','المقاول / الشركة المنفذة','Contractor / executing company'),F('simultaneousOps','أعمال متزامنة متعارضة وكيف عولجت','Conflicting simultaneous operations and resolution','textarea'),F('gasTester','فاحص الغاز وجهاز القياس ومعايرته','Gas tester, instrument and calibration'),F('shiftHandover','تسليم الوردية (لمن ومتى)','Shift handover (to whom and when)')],
 incident:[F('classification','تصنيف الحادث (إصابة/وشيك/تلف/بيئي)','Incident classification'),F('authorityNotification','إبلاغ الجهة المختصة/العميل (لمن ومتى ورقم البلاغ)','Authority/client notification (who, when, reference)','textarea'),F('witnesses','الشهود (أسماء ووسيلة تواصل)','Witnesses (names and contact)','textarea')],
 emergency:[F('assemblyPoint','نقطة التجمع الرئيسية والبديلة','Main and alternate assembly points'),F('drillDate','آخر تدريب طوارئ وتاريخ التدريب القادم','Last emergency drill and next drill date'),F('authorityNotification','جهات الإبلاغ الخارجية وترتيبها','External notification bodies and order','textarea')],
 evacuation:[F('occupancy','عدد شاغلي المبنى/المنطقة','Building/area occupancy'),F('fireSystem','أنظمة الإنذار والإطفاء وحالة فحصها','Fire alarm/suppression systems and inspection status','textarea')],
 safetyplan:[F('legalRegister','سجل المتطلبات القانونية المنطبقة ومسؤول تحديثه','Applicable legal-requirements register and update owner','textarea'),F('safetyCommittee','لجنة السلامة وممثلو العمال وموعد الاجتماع','Safety committee, worker representatives and meeting schedule','textarea'),F('contractorControl','ضبط المقاولين قبل وأثناء العمل','Contractor control before and during work','textarea')],
 lifting:[F('permitNo','رقم تصريح الرفع المرتبط','Linked lifting permit No.'),F('trialLift','رفع تجريبي ونتيجته','Trial lift and result','textarea'),F('weatherCheck','فحص الطقس ومصدره ووقته','Weather check, source and time')]};
MODULES.forEach(m=>{m.fields.push(...(MODULE_EXTRA_FIELDS[m.id]||[]),
 F('contractorName','المقاول / الجهة المنفذة إن وجدت','Contractor / executing party if any'),
 jurisdictionField(),authorityField());});
function clampScore(n){n=parseInt(n,10);if(isNaN(n))return null;return Math.max(1,Math.min(5,n));}
function riskScore(l,s){l=clampScore(l);s=clampScore(s);if(l==null||s==null)return null;return l*s;}
function riskBand(score,lang){if(score==null)return lang==='en'?'Not scored':'غير مقيّمة';
 if(score<=4)return lang==='en'?'Low':'منخفضة'; if(score<=9)return lang==='en'?'Medium':'متوسطة';
 if(score<=16)return lang==='en'?'High':'عالية'; return lang==='en'?'Extreme':'قصوى';}
function moduleById(id){return MODULES.find(m=>m.id===id)||null;}
function validateEntry(modId,data){const m=moduleById(modId);if(!m)return{ok:false,errors:['unknown module']};
 const errors=[];const first=m.fields[0];
 if(first&&!String((data||{})[first.id]||'').trim())errors.push(first.id);
 return{ok:errors.length===0,errors};}
function fieldLabel(f,lang){return f.label[lang==='en'?'en':'ar'];}
function optLabel(f,v,lang){const o=(f.options||[]).find(x=>x.v===v);return o?o.label[lang==='en'?'en':'ar']:(v||'—');}
function buildModuleReport(modId,data,lang,meta){
 const m=moduleById(modId);if(!m)return '';const en=lang==='en';data=data||{};meta=meta||{};
 const L=[];L.push((en?'HSEye — ':'عين السلامة HSEye — ')+m.title[en?'en':'ar']);
 if(meta.site)L.push((en?'Site: ':'الموقع: ')+meta.site);
 if(meta.savedAt)L.push((en?'Saved: ':'حُفظ: ')+meta.savedAt);
 L.push('');
 for(const f of m.fields){let v=data[f.id];if(v==null||String(v).trim()==='')continue;
   if(f.type==='select')v=optLabel(f,v,lang);
   L.push(fieldLabel(f,lang)+': '+v);}
 for(const g of (m.groups||[])){const rows=(data[g.id]||[]).filter(r=>Object.values(r).some(v=>String(v||'').trim()!==''));
   if(!rows.length)continue;L.push('');L.push('— '+g.label[en?'en':'ar']+' —');
   rows.forEach((r,i)=>{L.push((i+1)+'.');
     for(const f of g.fields){let v=r[f.id];if(v==null||String(v).trim()==='')continue;
       if(f.type==='select')v=optLabel(f,v,lang);
       L.push('   '+fieldLabel(f,lang)+': '+v);}
     if(modId==='risk'||modId==='jsa'){const a=riskScore(r.likelihood,r.severity),b=riskScore(r.resLikelihood,r.resSeverity);
       if(a!=null)L.push('   '+(en?'Initial risk: ':'الخطورة قبل الضوابط: ')+a+'/25 = '+Math.round(a/25*100)+'% ('+riskBand(a,lang)+')');
       if(b!=null)L.push('   '+(en?'Residual risk: ':'الخطورة المتبقية: ')+b+'/25 = '+Math.round(b/25*100)+'% ('+riskBand(b,lang)+')');}
   });}
 if(modId==='lifting'){const c=liftingCalc(data);
   if(c.total&&c.capacity)L.push((en?'Total load / chart capacity at actual boom/radius: ':'الحمل الكلي / سعة الجدول عند البوم ونصف القطر الفعليين: ')+c.total+' / '+c.capacity+' = '+c.utilization+'%');
   if(c.deratingPct!=null)L.push(en?'Nominal '+c.nominalCapacity+' t is only at shortest boom/radius; at this configuration capacity is '+c.deratingPct+'% of nominal ('+c.capacityLostPct+'% lost while the crane stands still).':'السعة الاسمية '+c.nominalCapacity+' طن عند أقصر بوم ونصف قطر فقط؛ عند هذا التجهيز السعة '+c.deratingPct+'٪ من الاسمية (راح '+c.capacityLostPct+'٪ والونش واقف مكانه).');
   const g=craneGate(data);
   L.push(g.ok?(en?'Crane gate: three papers + walkaround complete.':'بوابة الونش: ثلاث ورقات ولفة الفحص مكتملة.'):(en?'⛔ DO NOT LIFT — crane gate incomplete: ':'⛔ لا ترفع — بوابة الونش ناقصة: ')+g.blockers.join(', '));}
 if(m.refs)L.push('',m.refs[en?'en':'ar']);
 L.push('');L.push(en?'Assistive tool for documentation — it does not replace a competent safety engineer or the requirements of the competent authorities.':'أداة مساعدة للتوثيق — لا تحل محل مهندس سلامة مختص ولا اشتراطات الجهات المختصة.');
 return L.join('\n');}
function actionsFromEntry(modId,data){
 const out=[];data=data||{};
 const push=(desc,owner,due)=>{if(String(desc||'').trim())out.push({description:String(desc).trim(),owner:owner||'',due:due||''});};
 if(modId==='risk')(data.hazards||[]).forEach(h=>push(h.action||h.hazard,h.owner,h.due));
 if(modId==='incident')(data.actions||[]).forEach(a=>{if(a.status!=='done')push(a.action,a.owner,a.due);});
 if(modId==='jsa')(data.steps||[]).forEach(s=>push(s.controls,s.owner,''));
 return out;}
function drillStats(drills){const rows=(drills||[]).filter(d=>d&&d.date);
 const times=rows.map(d=>parseFloat(d.duration)).filter(n=>!isNaN(n));
 return{count:rows.length,lastDate:rows.length?rows.map(d=>d.date).sort().slice(-1)[0]:null,
  avgMinutes:times.length?Math.round(times.reduce((a,b)=>a+b,0)/times.length*10)/10:null};}

const DOC_GROUPS=[
 {id:'A',label:{ar:'المخاطر والتحليل',en:'Risk and analysis'}},
 {id:'B',label:{ar:'تصاريح العمل',en:'Permits to work'}},
 {id:'C',label:{ar:'قوائم الفحص',en:'Checklists'}},
 {id:'D',label:{ar:'الحوادث',en:'Incidents'}},
 {id:'E',label:{ar:'إدارة قسم السلامة',en:'Safety department management'}}];
/* Country-pattern documents: every library document has its own fields,
   checklist/register columns and Saudi + Egypt + global references.
   No invented limits: gas/wind/capacity/exposure values are engineer fields
   taken from the site procedure, manufacturer chart or competent authority. */
const STATUS_OPTS=OPT([['ok','ينطبق','Applies / compliant'],['no','لا ينطبق','Does not apply / non-compliant'],['na','غير منطبق على هذا العمل','Not applicable to this work']]);
const OPEN_OPTS=OPT([['open','مفتوح','Open'],['closed','مغلق','Closed'],['suspended','موقوف مؤقتًا','Suspended']]);
function refs3(sa,eg,gl){const latin=(String(gl).match(/[A-Za-z][A-Za-z0-9 .:\/-]*/g)||[]).join(' ').replace(/\s+/g,' ').trim();
 return{
 ar:'السعودية: '+sa+' | مصر: '+eg+' | عالمي: '+gl+' — تأكد من النص الرسمي الحالي ونموذج الجهة/العميل الملزم قبل الاستخدام، وعند الاختلاف طبّق الأشد.',
 en:'Saudi: Labour Law, Chapter Eight (arts.121-126; work injuries 132-136 where cited) and the OSH Management Regulation/SBC 801 where applicable | Egypt: Labour Law 14/2025 (arts.246-253; inspection 256-258 where cited) | Global: '+(latin||'ISO 45001:2018')+' — confirm the current official text and any binding authority/client form before use; where requirements differ, apply the strictest.'};}
const SA='نظام العمل، الباب الثامن، مواد 121-126';
const EG='قانون العمل 14/2025، مواد 246-253';
function doc(id,group,ar,en,spec){
 spec=spec||{};
 return{id,group,title:{ar,en},refs:spec.refs||refs3(SA,EG,'ISO 45001:2018'),
  fields:[F('title','العنوان / الموضوع','Title / subject'),F('site','الموقع','Site'),
   F('date','التاريخ','Date','date'),F('responsible','المسؤول','Responsible'),
   jurisdictionField(),authorityField()].concat(spec.fields||[]),
  groups:[{id:'rows',label:spec.groupLabel||{ar:'البنود / السجلات',en:'Items / records'},
   fields:spec.groupFields||[F('item','البند','Item'),F('detail','التفاصيل / النتيجة','Details / result','textarea'),
    F('status','الحالة','Status','select',STATUS_OPTS),F('owner','المسؤول','Owner'),F('due','الموعد','Due date','date')]}],
  seed:spec.seed||null,blankRows:spec.blankRows||0};}
const checkFields=(itemAr,itemEn)=>[F('item',itemAr,itemEn),F('criterion','معيار القبول / ما يُتحقق منه ميدانيًا','Acceptance criterion / field verification','textarea'),
 F('status','ينطبق؟','Applies?','select',STATUS_OPTS),F('evidence','الدليل (صورة/رقم/قياس)','Evidence (photo/reference/reading)'),
 F('action','الإجراء عند عدم الانطباق','Action if it does not apply','textarea'),F('owner','المسؤول','Owner'),F('due','الموعد','Due date','date')];
const permitFields=(extra)=>[F('work','وصف العمل بالتفصيل','Detailed work description','textarea'),
 F('area','المنطقة / المعدة بالضبط','Exact area / equipment'),F('contractor','المقاول / فريق التنفيذ','Contractor / work team'),
 F('validFrom','صالح من','Valid from','datetime-local'),F('validTo','صالح حتى (لا يتجاوز الوردية إلا بإجراء الموقع)','Valid until (shift limit per site procedure)','datetime-local'),
 F('hazards','المخاطر الخاصة بهذا العمل','Job-specific hazards','textarea'),F('controls','الضوابط قبل وأثناء العمل','Controls before and during work','textarea'),
 F('ppe','مهمات الوقاية المطلوبة','Required PPE','textarea')].concat(extra||[]).concat([
 F('issuer','مُصدر التصريح (الاسم والتوقيع)','Permit issuer (name and signature)'),
 F('receiver','مستلم التصريح (الاسم والتوقيع)','Permit receiver (name and signature)'),
 F('areaOwner','مسؤول المنطقة (الاسم والتوقيع)','Area owner (name and signature)'),
 F('status','حالة التصريح','Permit status','select',OPEN_OPTS),
 F('closure','الإغلاق: إعادة الموقع آمنًا ورفع العزل بالإجراء','Closure: area left safe, isolations removed by procedure','textarea')]);
const DOCUMENTS=[
 doc('A1','A','نموذج تقييم المخاطر','Risk assessment form',{refs:refs3('مواد 121-123 إحاطة بالمخاطر ووقاية وتدريب','مادة 253 تقييم مخاطر و246-249 أنواعها','ISO 45001 بندا 6.1.2 و8.1.2 هرم الضوابط'),
  fields:[F('activity','النشاط / المهمة','Activity / task'),F('team','فريق العمل والمشاركون من العمال','Work team and participating workers','textarea'),
   F('assessor','المقيّم وكفاءته','Assessor and competence'),F('reviewer','مراجع مستقل عن المقيّم','Reviewer independent of assessor'),
   F('reviewDate','تاريخ المراجعة أو محفزها','Review date or trigger')],
  groupLabel:{ar:'المخاطر وضوابطها',en:'Hazards and controls'},
  groupFields:[F('hazard','الخطر','Hazard'),F('who','من قد يتضرر وكيف','Who may be harmed and how'),F('likelihood','الاحتمال 1-5','Likelihood 1-5','score'),
   F('severity','الشدة 1-5','Severity 1-5','score'),F('controls','الضوابط الحالية بهرم الضوابط','Current controls by hierarchy','textarea'),
   F('resLikelihood','الاحتمال بعد الضوابط 1-5','Residual likelihood 1-5','score'),F('resSeverity','الشدة بعد الضوابط 1-5','Residual severity 1-5','score'),
   F('action','إجراء إضافي','Further action','textarea'),F('owner','المسؤول','Owner'),F('due','الموعد','Due date','date')],
  seed:{ar:[['سقوط من ارتفاع','درابزين/منصات وحزام بنقاط تثبيت معتمدة واستبعاد أسفل العمل'],['صعق كهربائي','عزل وقفل واختبار صفر طاقة وكابلات وأدوات مفحوصة'],['سقوط حمل أثناء الرفع','خطة رفع ومنطقة استبعاد وملحقات مفحوصة وموجه مؤهل'],['انهيار حفر','كشف مرافق وتدعيم أو ميل بقرار مهندس وفحص يومي وسلالم خروج']],
        en:[['Fall from height','Guardrails/platforms, harness with approved anchors, exclusion below'],['Electric shock','LOTO, zero-energy test, inspected cables and tools'],['Dropped load during lifting','Lift plan, exclusion zone, inspected accessories, qualified signal person'],['Excavation collapse','Utility detection, engineer-decided shoring/sloping, daily inspection, egress ladders']]}}),
 doc('A2','A','تحليل سلامة العمل JSA','Job safety analysis',{refs:refs3('مواد 122-123 احتياطات وإحاطة قبل العمل','مادة 247 مخاطر هندسية و253 تقييم مخاطر','ISO 45001 بندا 6.1.2 و8.1؛ OSHA 1926 حسب النشاط'),
  fields:[F('job','العمل / المهمة','Job / task'),F('supervisor','المشرف المعتمد (الاسم والتوقيع)','Approving supervisor (name and signature)'),
   F('team','فريق العمل الموعّى (أسماء)','Briefed work team (names)','textarea'),F('ppe','مهمات الوقاية PPE','PPE','textarea'),
   F('emergency','إجراء الطوارئ لهذه المهمة','Emergency procedure for this task','textarea')],
  groupLabel:{ar:'خطوات العمل',en:'Job steps'},
  groupFields:[F('step','الخطوة بالترتيب','Step in sequence'),F('hazard','مخاطر هذه الخطوة','Hazards of this step','textarea'),
   F('likelihood','الاحتمال 1-5','Likelihood 1-5','score'),F('severity','الشدة 1-5','Severity 1-5','score'),
   F('controls','الضوابط ومن ينفذها','Controls and who applies them','textarea'),
   F('resLikelihood','الاحتمال بعد الضوابط 1-5','Residual likelihood 1-5','score'),F('resSeverity','الشدة بعد الضوابط 1-5','Residual severity 1-5','score'),
   F('owner','المسؤول','Owner')],
  seed:{ar:[['تجهيز وتوعية الفريق','نطاق غير واضح أو عامل غير مدرب — اجتماع سلامة وفحص تصاريح وأدوات'],['تجهيز منطقة العمل','تعثر وسقوط أجسام ودخول غير مصرح — حواجز ونظافة واستبعاد'],['تنفيذ المهمة','مخاطر المهمة الرئيسية — اتباع الإجراء وإشراف وإيقاف عند تغير الظروف'],['إنهاء وتسليم','مخاطر متبقية وطاقة موصلة — تنظيف ورفع عزل بالإجراء وإبلاغ بالإنهاء']],
        en:[['Prepare and brief team','Unclear scope or untrained worker — toolbox talk, check permits and tools'],['Set up work area','Trips, falling objects, unauthorised entry — barriers, housekeeping, exclusion'],['Execute task','Main task hazards — follow procedure, supervision, stop if conditions change'],['Finish and hand over','Left-over hazards and energised equipment — clean, remove isolations by procedure, report completion']]}}),
 doc('A3','A','سجل المخاطر الرئيسي','Master risk register',{refs:refs3('مواد 121-123 ومسؤولية صاحب العمل عن الاحتياطات','مواد 246 فيزيائية و247 هندسية و248 بيولوجية و249 كيميائية و253 تقييم','ISO 45001 بندا 6.1.2 و6.1.3 متطلبات قانونية'),
  fields:[F('department','القسم / النطاق','Department / scope'),F('reviewCycle','دورة المراجعة','Review cycle'),F('registerOwner','مالك السجل','Register owner')],
  groupLabel:{ar:'المخاطر المسجلة',en:'Registered risks'},
  groupFields:[F('hazard','الخطر ومصدره','Hazard and source'),F('category','التصنيف (فيزيائي/هندسي/بيولوجي/كيميائي/تنظيمي)','Category (physical/engineering/biological/chemical/organisational)'),
   F('initial','الخطورة قبل الضوابط','Initial risk'),F('controls','الضوابط القائمة','Existing controls','textarea'),
   F('residual','الخطورة المتبقية','Residual risk'),F('owner','المسؤول','Owner'),F('reviewDate','تاريخ المراجعة','Review date','date'),
   F('status','الحالة','Status','select',OPEN_OPTS)],
  seed:{ar:[['مخاطر فيزيائية: حرارة وضوضاء وإضاءة وإشعاع','قياس تعرض وحدود عتبية من الجهة المختصة وضوابط هندسية قبل مهمات الوقاية'],['مخاطر هندسية: ميكانيكية وكهربائية وتشييد ورفع','حواجز وعزل وتصاريح وفحص معدات وملحقات'],['مخاطر بيولوجية','نظافة وتطعيم/فحص حسب النشاط وإجراءات عدوى ومهمات وقاية'],['مخاطر كيميائية','بطاقات سلامة وتخزين متوافق وتهوية واحتواء تسرب']],
        en:[['Physical hazards: heat, noise, lighting, radiation','Exposure measurement, authority threshold limits, engineering controls before PPE'],['Engineering hazards: mechanical, electrical, construction, lifting','Guards, isolation, permits, equipment and accessory inspection'],['Biological hazards','Hygiene, activity-based vaccination/screening, infection procedures, PPE'],['Chemical hazards','Safety data sheets, compatible storage, ventilation, spill containment']]}}),
 doc('B1','B','تصريح العمل العام','General work permit',{refs:refs3(SA,'مواد 247 و253','ISO 45001 بندا 8.1 ضبط التشغيل و8.1.4 المقاولون'),
  fields:permitFields([F('isolation','العزل المطلوب ونقاطه','Required isolation and points','textarea'),F('simultaneousOps','أعمال متزامنة متعارضة','Conflicting simultaneous operations','textarea')]),
  groupLabel:{ar:'فحوصات قبل بدء العمل',en:'Pre-start checks'},groupFields:checkFields('الفحص','Check'),
  seed:{ar:[['توعية الفريق بمخاطر العمل وضوابطه','أسماء الموعّين وتوقيعاتهم'],['عزل مصادر الطاقة والتحقق منه','نقاط عزل وأقفال واختبار صفر طاقة عند الحاجة'],['منطقة عمل محددة بحواجز ولوحات','لا دخول لغير المصرح لهم'],['مهمات وقاية مناسبة وسليمة','فحص قبل الاستخدام'],['طريق هروب ووسيلة اتصال طوارئ','خالية ومعروفة للفريق']],
        en:[['Team briefed on job hazards and controls','Briefed names and signatures'],['Energy isolation verified','Isolation points, locks and zero-energy test where needed'],['Work area barricaded and signed','No unauthorised entry'],['Suitable sound PPE','Pre-use inspection'],['Escape route and emergency communication','Clear and known to the team']]}}),
 doc('B1R','B','سجل تصاريح العمل','Permit register',{refs:refs3(SA,EG,'ISO 45001 بند 8.1؛ حفظ التصاريح الملغاة للمراجعة كممارسة عالمية'),
  fields:[F('period','الفترة','Period'),F('custodian','حافظ السجل','Register custodian')],
  groupLabel:{ar:'التصاريح الصادرة',en:'Issued permits'},
  groupFields:[F('permitNo','رقم التصريح','Permit No.'),F('type','النوع','Type'),F('work','العمل','Work'),F('location','الموقع','Location'),
   F('issuer','المُصدر','Issuer'),F('receiver','المستلم','Receiver'),F('validTo','انتهاء الصلاحية','Expiry','datetime-local'),
   F('status','الحالة','Status','select',OPEN_OPTS),F('closureDate','تاريخ الإغلاق','Closure date','date')],blankRows:5}),
 doc('B2','B','تصريح العمل الساخن','Hot work permit',{refs:refs3('مادة 125 وقاية من الحريق ومخارج نجاة + SBC 801 عند انطباقه','مادة 251 اشتراطات وقاية من الحريق و247','OSHA 1926.352 لحام وقطع؛ NFPA 51B كممارسة عالمية'),
  fields:permitFields([F('fireWatch','مراقب الحريق (الاسم)','Fire watch (name)'),
   F('postWatch','مراقبة بعد انتهاء العمل (المدة من إجراء الموقع/الجهة)','Post-work fire watch (duration from site/authority procedure)'),
   F('extinguishers','طفايات ووسائل إطفاء جاهزة ومفحوصة','Extinguishers and fire equipment ready and inspected','textarea'),
   F('gasTest','قياس غاز عند الحاجة: قراءات وحدود من إجراء الموقع وفاحص وجهاز معاير','Gas test where needed: readings and limits from site procedure, tester and calibrated instrument','textarea')]),
  groupLabel:{ar:'فحوصات منع الحريق',en:'Fire-prevention checks'},groupFields:checkFields('الفحص','Check'),
  seed:{ar:[['إبعاد أو تغطية المواد القابلة للاشتعال','ضمن نطاق إجراء الموقع المعتمد'],['إغلاق الفتحات والمصارف التي قد تنقل الشرر','فحص أسفل وخلف منطقة العمل'],['مراقب حريق حاضر ومدرب','يعرف الإنذار والإطفاء والإخلاء'],['طفايات مناسبة وجاهزة','نوع وصلاحية ووصول خالٍ'],['فحص المنطقة بعد الانتهاء','طوال مدة المراقبة المقررة بإجراء الموقع']],
        en:[['Combustibles removed or covered','Within the approved site-procedure radius'],['Openings and drains that could carry sparks sealed','Check below and behind the work area'],['Trained fire watch present','Knows alarm, extinguishing and evacuation'],['Suitable extinguishers ready','Type, validity and clear access'],['Area checked after completion','For the site-procedure watch duration']]}}),
 doc('B3','B','تصريح دخول الأماكن المحصورة','Confined-space entry permit',{refs:refs3(SA,'مواد 247 و252 أماكن مغلقة و253 طوارئ','OSHA 1926.1204 برنامج و1926.1205 تصريح دخول و1926.1211 إنقاذ؛ ISO 45001 بند 8.2'),
  fields:permitFields([F('space','المكان المحصور وسبب تصنيفه','Confined space and why it is classified so','textarea'),
   F('entrants','الداخلون المصرح لهم (أسماء)','Authorised entrants (names)','textarea'),F('attendant','المراقب خارج المكان (الاسم)','Attendant outside the space (name)'),
   F('entrySupervisor','مشرف الدخول (الاسم والتوقيع)','Entry supervisor (name and signature)'),
   F('isolation','عزل خطوط وطاقة وأجزاء متحركة','Isolation of lines, energy and moving parts','textarea'),
   F('ventilation','التهوية وطريقتها','Ventilation method','textarea'),
   F('gasReadings','قراءات الغاز قبل وأثناء الدخول: أكسجين ثم قابل للاشتعال ثم سام، والحدود من إجراء الموقع','Gas readings before/during entry: oxygen, then flammable, then toxic; limits from site procedure','textarea'),
   F('gasTester','فاحص الغاز والجهاز ومعايرته','Gas tester, instrument and calibration'),
   F('rescue','خطة الإنقاذ والفريق والمعدات (إنقاذ دون دخول أولًا)','Rescue plan, team and equipment (non-entry rescue first)','textarea'),
   F('communication','وسيلة اتصال داخل/خارج','Inside/outside communication')]),
  groupLabel:{ar:'فحوصات الدخول',en:'Entry checks'},groupFields:checkFields('الفحص','Check'),
  seed:{ar:[['منع الدخول غير المصرح','لوحات وحواجز ومراقب حاضر طوال الدخول'],['عزل وتفريغ وتنظيف المكان','خطوط وطاقة وأجزاء متحركة مؤمنة'],['قياس هواء قبل الدخول وباستمرار','بالترتيب: أكسجين، قابل للاشتعال، سام — بجهاز معاير'],['تهوية فعالة','هواء نقي دون إدخال ملوثات'],['إنقاذ مجرب وجاهز','معدات وفريق واتصال مختبر قبل الدخول']],
        en:[['Unauthorised entry prevented','Signs, barriers and attendant present throughout'],['Space isolated, drained and cleaned','Lines, energy and moving parts secured'],['Air tested before and during entry','In order: oxygen, flammable, toxic — calibrated instrument'],['Effective ventilation','Clean air without introducing contaminants'],['Rescue practised and ready','Equipment, team and communication tested before entry']]}}),
 doc('B4','B','تصريح العمل على ارتفاعات','Work-at-height permit',{refs:refs3(SA,'مادة 247 سقوط وتشييد','OSHA 1926.501 حماية سقوط و1926.502 أنظمة و1926.503 تدريب؛ ISO 45001 بند 8.1'),
  fields:permitFields([F('height','ارتفاع العمل ووسيلة الوصول','Work height and access method'),
   F('anchor','نقاط التثبيت المعتمدة ومن اعتمدها','Approved anchor points and approver','textarea'),
   F('weather','فحص الطقس والرياح ومصدره وحد الإيقاف من إجراء الموقع','Weather/wind check, source and stop limit from site procedure','textarea'),
   F('rescue','خطة إنقاذ من الارتفاع','Rescue-from-height plan','textarea')]),
  groupLabel:{ar:'فحوصات الارتفاع',en:'Height checks'},groupFields:checkFields('الفحص','Check'),
  seed:{ar:[['حماية جماعية أولًا: درابزين أو منصة','قبل الاعتماد على الحزام وحده'],['حزام وملحقات مفحوصة','قبل الاستخدام وشهادات سارية'],['نقطة تثبيت معتمدة','فوق العامل قدر الإمكان وباعتماد مختص'],['استبعاد أسفل العمل','لا أحد تحت منطقة السقوط المحتمل'],['أدوات مربوطة ومواد مؤمنة','منع سقوط أجسام'],['إنقاذ جاهز ومجرب','لا تعليق طويل بلا خطة']],
        en:[['Collective protection first: guardrails or platform','Before relying on harness alone'],['Harness and accessories inspected','Pre-use check and valid certification'],['Approved anchor point','Above worker where possible, approved by competent person'],['Exclusion below work','Nobody under potential fall zone'],['Tools tethered and materials secured','Prevent falling objects'],['Rescue ready and practised','No prolonged suspension without a plan']]}}),
 doc('B5','B','تصريح أعمال الحفريات','Excavation permit',{refs:refs3(SA,'مادة 247 حفر وانهيار وسقوط','OSHA 1926.651 متطلبات عامة و1926.652 حماية من الانهيار وفحص شخص مختص'),
  fields:permitFields([F('depth','عمق الحفر وأبعاده','Excavation depth and dimensions'),F('soil','نوع التربة ومن صنفها','Soil type and classifier'),
   F('utilities','مرافق مدفونة وكيف كُشفت وعُلمت','Buried utilities, detection and marking','textarea'),
   F('protection','نظام الحماية: تدعيم/ميل/درع وقرار المهندس','Protective system: shoring/sloping/shield and engineer decision','textarea'),
   F('competentPerson','الشخص المختص بالفحص اليومي','Competent person for daily inspection'),
   F('water','مياه جوفية/أمطار وكيف تعالج','Groundwater/rain and control','textarea')]),
  groupLabel:{ar:'فحوصات الحفر',en:'Excavation checks'},groupFields:checkFields('الفحص','Check'),
  seed:{ar:[['كشف المرافق قبل الحفر','مخططات وكشف ميداني وتعليم واتصال بالجهات عند الحاجة'],['حماية من الانهيار مناسبة للعمق والتربة','بقرار شخص مختص/مهندس'],['فحص يومي وبعد مطر أو اهتزاز','من الشخص المختص قبل دخول العمال'],['سلالم/منحدرات خروج آمنة','داخل مسافة إجراء الموقع المعتمد'],['ناتج حفر ومواد بعيدًا عن الحافة','ومعدات لا تحمل جوانب الحفر'],['حواجز وإضاءة ولوحات','منع سقوط أشخاص ومركبات']],
        en:[['Utilities detected before digging','Drawings, field detection, marking and authority contact where needed'],['Cave-in protection suited to depth and soil','By competent person/engineer decision'],['Daily inspection and after rain/vibration','By competent person before workers enter'],['Safe ladders/ramps for egress','Within approved site-procedure travel distance'],['Spoil and materials away from edge','Plant does not surcharge excavation sides'],['Barriers, lighting and signs','Prevent people and vehicles falling in']]}}),
 doc('B6','B','تصريح العزل والقفل LOTO','LOTO isolation permit',{refs:refs3('مواد 122-123 احتياطات وإحاطة','مادة 247 مخاطر ميكانيكية وكهربائية','OSHA 1910.147 عزل الطاقة و1926.417 كهرباء؛ ISO 45001 بند 8.1'),
  fields:permitFields([F('equipment','المعدة / النظام المعزول','Isolated equipment / system'),
   F('energySources','مصادر الطاقة: كهرباء وضغط وهيدروليك وجاذبية وحرارة ومخزنة','Energy sources: electrical, pressure, hydraulic, gravity, thermal, stored','textarea'),
   F('zeroTest','اختبار صفر طاقة: الطريقة والنتيجة ومن اختبر','Zero-energy test: method, result and tester','textarea'),
   F('affectedNotified','المتأثرون المُبلَّغون قبل العزل وقبل إعادة التشغيل','Affected people notified before isolation and before restart','textarea'),
   F('restoration','إعادة التشغيل: فحص المنطقة والأشخاص والأدوات ومن يرفع كل قفل','Restoration: area/people/tools check and who removes each lock','textarea')]),
  groupLabel:{ar:'نقاط العزل والأقفال',en:'Isolation points and locks'},
  groupFields:[F('energy','مصدر الطاقة','Energy source'),F('point','نقطة العزل بالضبط','Exact isolation point'),F('lockNo','رقم القفل','Lock No.'),
   F('tag','بطاقة التحذير واسم صاحب القفل','Warning tag and lock owner'),F('verified','كيف تُحقق من العزل','How isolation was verified'),F('status','الحالة','Status','select',OPEN_OPTS)],
  seed:{ar:[['طاقة كهربائية','قاطع رئيسي مقفل وموسوم واختبار غياب جهد'],['طاقة مخزنة/ضغط','تفريغ وتنفيس وقياس صفر'],['أجزاء متحركة/جاذبية','تثبيت ميكانيكي ومنع حركة']],
        en:[['Electrical energy','Main breaker locked/tagged and absence of voltage tested'],['Stored energy/pressure','Released, bled and zero verified'],['Moving parts/gravity','Mechanically blocked against movement']]}}),
 doc('B7','B','تصريح أعمال الرفع وخطة الرفع','Lifting permit and lift plan',{refs:refs3(SA,'مادة 247 معدات رفع وجر','OSHA 1926 Subpart CC رافعات وBS 7121 ممارسة رفع آمنة'),
  fields:permitFields([F('load','الحمل ووزنه ومصدر الوزن','Load, weight and weight source'),F('crane','الرافعة ونوعها ورقمها وتجهيزها','Crane type, serial and configuration','textarea'),
   F('radiusCapacity','نصفا قطر الالتقاط والوضع (مركز الدوران إلى مركز الحمل) وطول البوم وسعة الجدول عندهما والسعة الاسمية للمقارنة فقط','Pick/set radii (rotation centre to load centre), boom length, chart capacity there, nominal capacity for comparison only','textarea'),
   F('threePapers','ثلاث ورقات قبل الرفعة: معايرة سارية من جهة مستقلة معتمدة ورقمها وانتهاؤها + رخصة مشغّل على نفس النوع + اسم من قرأ جدول الأحمال عند التجهيز الفعلي','Three papers before the lift: valid independent accredited calibration (number/expiry) + operator licence for this type + who read the chart at actual configuration','textarea'),
   F('walkaround','لفة فحص قبل الرفعة: دعامات على أرضية مصمتة / لحام بوم بلا شرخ / واير بلا شعرات مقطوعة / خطاف يقفل لوحده / فرامل تمسك — أي ساقطة توقف الونش','Pre-lift walkaround: outriggers on solid ground / boom welds uncracked / rope no broken strands / self-closing hook latch / brake holds — any fail stops the crane','textarea'),
   F('ground','الأرضية والدعامات والمرافق المدفونة تحتها','Ground, mats and buried services below','textarea'),
   F('wind','حد الرياح من جدول المصنع والسرعة الفعلية ومصدرها','Manufacturer wind limit, actual speed and source'),
   F('powerLines','خطوط كهرباء قريبة ومسافة الأمان بإجراء الموقع','Nearby power lines and site-procedure clearance','textarea'),
   F('liftDirector','مدير الرفع','Lift director'),F('operator','المشغل وشهادته','Operator and certification'),
   F('rigger','الرافع','Rigger'),F('signal','موجه الإشارة','Signal person'),
   F('exclusion','منطقة الاستبعاد ومسار الحمل','Exclusion zone and load path','textarea'),
   F('critical','رفع حرج؟ ولماذا واعتماد المهندس','Critical lift? Why, and engineer approval','textarea')]),
  groupLabel:{ar:'ملحقات الرفع',en:'Lifting accessories'},
  groupFields:[F('item','الملحق','Accessory'),F('swl','الحمولة الآمنة SWL من الشهادة','SWL from certificate'),F('cert','شهادة الفحص وتاريخها','Inspection certificate and date'),
   F('angle','زاوية الرفع وتأثيرها','Sling angle and effect'),F('status','الحالة','Status','select',STATUS_OPTS)],
  seed:{ar:[['أحزمة/سلاسل بمقاس الحمل وزاوية الرفع','حمولة آمنة من شهادة الملحق لا تقدير'],['قيود وخطافات ومزلاج أمان','فحص بصري قبل الرفع'],['رفع تجريبي قصير والثبات','توازن حمل وفرامل قبل المسار الكامل']],
        en:[['Slings/chains sized for load and angle','SWL from accessory certificate, not estimated'],['Shackles, hooks and safety latches','Visual check before lift'],['Short trial lift and hold','Load balance and brakes before full travel']]}}),
 doc('C1','C','قائمة فحص تفتيش سلامة الموقع','Site safety inspection checklist',{refs:refs3('مواد 121-126 بيئة واحتياطات وحريق ومسؤولية تجاه الداخلين',EG,'ISO 45001 بندا 8.1 و9.1 مراقبة وقياس'),
  fields:[F('area','المنطقة المفحوصة','Inspected area'),F('inspector','المفتش','Inspector'),F('shift','الوردية','Shift')],
  groupLabel:{ar:'بنود التفتيش',en:'Inspection items'},groupFields:checkFields('البند','Item'),
  seed:{ar:[['نظافة وترتيب ومسارات خالية','لا تعثر ولا مواد سائبة'],['مخارج نجاة وطرق هروب خالية ومعلمة','تفتح وتستخدم في أي وقت'],['طفايات وإنذار حريق مفحوصة ووصول خالٍ','صلاحية ظاهرة'],['كهرباء: كابلات ولوحات وأغطية سليمة','لا توصيلات مكشوفة'],['ارتفاعات وسقالات وحواف محمية','درابزين وبطاقات حالة'],['مهمات وقاية مستخدمة فعلًا','مناسبة للمهمة لا شكلية'],['مياه شرب واغتسال وإنارة ومرافق صحية','حسب اشتراط الجهة المختصة'],['لوحات وتعليمات سلامة بالعربية ولغة يفهمها العمال','في مكان ظاهر']],
        en:[['Housekeeping and clear walkways','No trips or loose materials'],['Escape routes clear and marked','Usable at any time'],['Extinguishers and fire alarm inspected, access clear','Validity visible'],['Electrical: sound cables, panels and covers','No exposed connections'],['Height, scaffolds and edges protected','Guardrails and status tags'],['PPE actually worn','Suited to task, not token'],['Drinking/washing water, lighting and welfare','Per competent-authority requirements'],['Safety signs/instructions in Arabic and worker language','Displayed prominently']]}}),
 doc('C2','C','قائمة فحص السقالات','Scaffold checklist',{refs:refs3(SA,'مادة 247 تشييد وسقوط','OSHA 1926.451 سقالات و1926.454 تدريب'),
  fields:[F('scaffoldId','رقم/معرف السقالة ومكانها','Scaffold ID and location'),F('scaffoldType','النوع والارتفاع والحمولة المسموحة من المصنع/المهندس','Type, height and allowable load from manufacturer/engineer'),
   F('erector','المركب وكفاءته','Erector and competence'),F('competentPerson','الشخص المختص بالفحص','Competent inspector'),
   F('tagStatus','بطاقة الحالة: صالحة/موقوفة وتاريخها','Status tag: fit/stopped and date')],
  groupLabel:{ar:'بنود فحص السقالة',en:'Scaffold checks'},groupFields:checkFields('البند','Item'),
  seed:{ar:[['قواعد وأرضية ودعامات','مستوية وصلبة ولا هبوط'],['ربط وتثبيت بالمبنى/الهيكل','حسب تصميم/تعليمات المصنع'],['منصة كاملة بلا فراغات خطرة','ألواح سليمة ومثبتة'],['درابزين كامل ولوح قدم','على كل جهة مفتوحة'],['وسيلة وصول آمنة','سلم داخلي/خارجي لا تسلق هيكل'],['حمولة ومواد ضمن المسموح','لا تخزين زائد على المنصة'],['فحص قبل الوردية وبعد طقس/تعديل','من شخص مختص وبطاقة محدثة']],
        en:[['Base, ground and sole boards','Level, firm, no settlement'],['Ties to building/structure','Per design/manufacturer instructions'],['Complete platform without dangerous gaps','Sound secured boards'],['Full guardrails and toe boards','Every open side'],['Safe access','Internal/external ladder, no climbing frame'],['Load and materials within allowance','No excess storage on platform'],['Inspection before shift and after weather/change','By competent person, tag updated']]}}),
 doc('C3','C','قائمة فحص المعدات الثقيلة والمركبات','Heavy equipment and vehicle checklist',{refs:refs3(SA,'مادة 247 معدات ونقل حركة','OSHA 1926.600 معدات و1926.602 مناولة مواد؛ ISO 45001 بند 8.1'),
  fields:[F('equipmentId','المعدة ورقمها ونوعها','Equipment, ID and type'),F('operator','المشغل وتصريحه/رخصته','Operator and authorisation/licence'),
   F('hourMeter','قراءة العداد','Meter reading'),F('inspectionType','فحص قبل التشغيل/دوري','Pre-start/periodic inspection')],
  groupLabel:{ar:'بنود فحص المعدة',en:'Equipment checks'},groupFields:checkFields('البند','Item'),
  seed:{ar:[['فرامل وتوجيه','استجابة طبيعية بلا انحراف'],['إطارات/جنازير وعجلات','ضغط وحالة وربط'],['أضواء وإنذار رجوع وبوق ومرايا/كاميرا','تعمل كلها'],['تسرب زيت/وقود/هيدروليك','لا تسرب مؤثر'],['حزام أمان وكابينة وحماية انقلاب عند الحاجة','سليمة ومستخدمة'],['طفاية حريق وعدة طوارئ','صالحة وفي مكانها'],['ملحقات وخطافات وأسلاك رفع','فحص وشهادات عند الانطباق']],
        en:[['Brakes and steering','Normal response, no pull'],['Tyres/tracks and wheels','Pressure, condition and fixing'],['Lights, reversing alarm, horn, mirrors/camera','All working'],['Oil/fuel/hydraulic leaks','No significant leak'],['Seat belt, cab and rollover protection where fitted','Sound and used'],['Fire extinguisher and emergency kit','Valid and in place'],['Attachments, hooks and lifting ropes','Inspected/certified where applicable']]}}),
 doc('C4','C','قائمة فحص مهمات الوقاية الشخصية','PPE checklist',{refs:refs3('مواد 122-124 توفير وتدريب بلا تحميل العامل واستعمال العامل','مواد 246-249 وقاية حسب نوع الخطر','OSHA 1910.132 عام و1926.95 إنشاءات؛ ISO 45001 بند 8.1.2'),
  fields:[F('area','المنطقة / المهمة','Area / task'),F('hazardBasis','الخطر الذي اختيرت المهمات له','Hazard the PPE was selected for','textarea')],
  groupLabel:{ar:'المهمات المطلوبة',en:'Required PPE'},
  groupFields:[F('item','المهمة','PPE item'),F('hazard','الخطر المقابل','Hazard addressed'),F('spec','المواصفة/العلامة من المصنع أو الجهة','Specification/marking from manufacturer or authority'),
   F('fit','المقاس والملاءمة والتدريب','Size, fit and training'),F('condition','الحالة','Condition'),F('status','الحالة','Status','select',STATUS_OPTS),
   F('action','إجراء الاستبدال/الإصلاح','Replacement/repair action'),F('owner','المسؤول','Owner'),F('due','الموعد','Due date','date')],
  seed:{ar:[['خوذة بحزام ذقن عند الحاجة','سقوط أجسام/اصطدام'],['حماية عين ووجه','شرر وغبار ورذاذ'],['حماية سمع','ضوضاء فوق حد الجهة المختصة'],['حماية تنفس مناسبة للملوث','غبار/أبخرة — ملاءمة وجه مختبرة'],['قفازات مناسبة للمهمة','قطع وكيماويات وحرارة'],['حذاء سلامة','سقوط وثقب وانزلاق'],['حزام أمان وملحقاته','سقوط من ارتفاع — فحص قبل الاستخدام']],
        en:[['Helmet with chin strap where needed','Falling objects/impact'],['Eye and face protection','Sparks, dust, splash'],['Hearing protection','Noise above authority limit'],['Respiratory protection suited to contaminant','Dust/fumes — fit tested'],['Task-suitable gloves','Cut, chemicals, heat'],['Safety footwear','Falling, puncture, slip'],['Harness and accessories','Fall from height — pre-use inspection']]}}),
 doc('D1','D','بلاغ حادث وشيك','Near-miss report',{refs:refs3('مواد 122-123 احتياطات وإحاطة بالمخاطر','مادة 253 خطر وشيك وتقييم مخاطر','ISO 45001 بند 10.2 حوادث وعدم مطابقة'),
  fields:[F('when','وقت الواقعة','Date and time','datetime-local'),F('location','المكان بالضبط','Exact location'),
   F('reporter','المبلغ (اختياري دون لوم)','Reporter (optional, no blame)'),F('description','ماذا حدث بالحقائق','What happened — facts','textarea'),
   F('potential','أسوأ نتيجة كانت ممكنة','Worst credible outcome','textarea'),F('immediate','الإجراء الفوري','Immediate action','textarea')],
  groupLabel:{ar:'إجراءات منع التكرار',en:'Preventive actions'},
  groupFields:[F('action','الإجراء','Action','textarea'),F('owner','المسؤول','Owner'),F('due','الموعد','Due date','date'),F('status','الحالة','Status','select',OPEN_OPTS),F('effectiveness','التحقق من الفعالية','Effectiveness check')],blankRows:3}),
 doc('D2','D','تقرير حادث وإصابة','Incident and injury report',{refs:refs3('مواد 132-136 إصابات العمل والعلاج والتعويض','أحكام إصابة العمل ومواد 256-258 تفتيش','ISO 45001 بند 10.2؛ OSHA 1904 تسجيل وإبلاغ كممارسة عالمية'),
  fields:[F('when','وقت الحادث','Date and time','datetime-local'),F('location','المكان بالضبط','Exact location'),
   F('injured','المصابون ومهنهم (بيانات لازمة فقط)','Injured people and jobs (necessary data only)','textarea'),
   F('description','تسلسل ما حدث بالحقائق','Sequence of events — facts','textarea'),F('injuries','الإصابات/التلفيات','Injuries/damage','textarea'),
   F('treatment','الإسعاف والنقل والمستشفى','First aid, transfer and hospital','textarea'),F('witnesses','الشهود','Witnesses','textarea'),
   F('notification','إبلاغ الشركة/العميل/الجهة المختصة: لمن ومتى ورقم البلاغ','Company/client/authority notification: who, when, reference','textarea'),
   F('lostDays','أيام عمل مفقودة حتى تاريخه','Lost workdays to date','number'),F('scenePreserved','حفظ مكان الحادث للتحقيق','Scene preserved for investigation')],
  groupLabel:{ar:'إجراءات فورية وتصحيحية',en:'Immediate and corrective actions'},
  groupFields:[F('action','الإجراء','Action','textarea'),F('owner','المسؤول','Owner'),F('due','الموعد','Due date','date'),F('status','الحالة','Status','select',OPEN_OPTS)],blankRows:3}),
 doc('D3','D','تحقيق الحوادث وتحليل الأسباب','Incident investigation and cause analysis',{refs:refs3('مواد 132-136 إصابات و122 احتياطات','مواد 253 و256-258 تفتيش وتحقيق','ISO 45001 بند 10.2 و7.4 اتصال ومشاركة'),
  fields:[F('incidentRef','مرجع الحادث وتاريخه','Incident reference and date'),F('team','فريق التحقيق وممثلو العمال','Investigation team and worker representatives','textarea'),
   F('method','طريقة التحليل (لماذا×5/شجرة أسباب/غيرها)','Analysis method (5 Whys/causal tree/other)'),
   F('timeline','التسلسل الزمني بالأدلة','Evidence-based timeline','textarea'),F('evidence','الأدلة: صور وقياسات ووثائق ومقابلات','Evidence: photos, readings, documents, interviews','textarea'),
   F('rootCause','السبب الجذري','Root cause','textarea'),F('lessons','الدروس ونشرها على من','Lessons and who they were shared with','textarea')],
  groupLabel:{ar:'الأسباب والإجراءات',en:'Causes and actions'},
  groupFields:[F('cause','السبب (مباشر/مساهم/جذري)','Cause (direct/contributory/root)','textarea'),F('category','التصنيف (إنسان/معدة/إجراء/بيئة/إدارة)','Category (people/equipment/procedure/environment/management)'),
   F('action','الإجراء التصحيحي/الوقائي','Corrective/preventive action','textarea'),F('owner','المسؤول','Owner'),F('due','الموعد','Due date','date'),
   F('status','الحالة','Status','select',OPEN_OPTS),F('effectiveness','التحقق من الفعالية ومن تحقق','Effectiveness check and verifier')],blankRows:4}),
 doc('D4','D','سجل الحوادث والإحصاءات','Incident register and statistics',{refs:refs3('مواد 132-136 إصابات العمل',EG+' و256-258','ISO 45001 بند 9.1 قياس أداء؛ OSHA 1904 سجلات كممارسة'),
  fields:[F('period','الفترة','Period'),F('manHours','ساعات العمل في الفترة (من سجلات الشركة)','Man-hours in period (company records)','number'),
   F('summary','ملخص: إصابات ووشيك وأيام مفقودة ومعدلات تحسبها الشركة بمنهجها المعلن','Summary: injuries, near misses, lost days and rates by the company stated method','textarea')],
  groupLabel:{ar:'سجل الحوادث',en:'Incident register'},
  groupFields:[F('date','التاريخ','Date','date'),F('type','النوع','Type'),F('location','الموقع','Location'),F('injury','الإصابة/الضرر','Injury/damage'),
   F('lostDays','أيام مفقودة','Lost days','number'),F('rootCause','السبب الجذري باختصار','Root cause summary'),F('status','الحالة','Status','select',OPEN_OPTS)],blankRows:5}),
 doc('E1','E','سياسة السلامة والصحة المهنية','Occupational safety and health policy',{refs:refs3('مواد 121-124 ولائحة إدارة السلامة عند انطباقها',EG,'ISO 45001 بند 5.2 سياسة و5.4 مشاركة عمال'),
  fields:[F('body','نص السياسة','Policy text','textarea'),F('approval','اعتماد الإدارة العليا (الاسم والتوقيع والتاريخ)','Top-management approval (name, signature, date)'),
   F('communication','كيف أُعلنت للعمال والمقاولين وبلغاتهم','How communicated to workers/contractors in their languages','textarea'),
   F('reviewDate','تاريخ المراجعة','Review date','date')],
  groupLabel:{ar:'التزامات السياسة ومسؤولياتها',en:'Policy commitments and owners'},
  groupFields:[F('commitment','الالتزام','Commitment','textarea'),F('owner','المسؤول','Owner'),F('review','كيف يراجع','How reviewed'),F('status','الحالة','Status','select',STATUS_OPTS)],
  seed:{ar:[['حماية كل عامل ومقاول وزائر وتوفير أنظمة عمل آمنة','موارد وإشراف مؤهل وتدريب ومهمات وقاية'],['حق إيقاف العمل الخطر والإبلاغ دون لوم','يعرفه كل عامل'],['امتثال قانوني ومشاركة عمال','سجل متطلبات ولجنة/ممثلون'],['تحسين مستمر ومراجعة عند التغيير','مؤشرات ومراجعة إدارة']],
        en:[['Protect every worker, contractor and visitor; safe systems of work','Resources, competent supervision, training and PPE'],['Right to stop unsafe work and report without blame','Known to every worker'],['Legal compliance and worker participation','Requirements register and committee/representatives'],['Continual improvement and review on change','Indicators and management review']]}}),
 doc('E2','E','إجراء عمل آمن','Safe work procedure',{refs:refs3('مادة 122 تعليمات ظاهرة بالعربية ولغة العمال و123 إحاطة','مواد 247 و253','ISO 45001 بند 8.1 ضبط تشغيل و7.5 معلومات موثقة'),
  fields:[F('scope','النطاق ومن ينطبق عليه','Scope and who it applies to','textarea'),F('references','مراجع الإجراء وإصداراتها','Procedure references and editions','textarea'),
   F('ppe','مهمات الوقاية','PPE','textarea'),F('emergency','إجراء الطوارئ والإيقاف','Emergency and stop-work procedure','textarea'),
   F('body','نص الإجراء الكامل','Full procedure text','textarea')],
  groupLabel:{ar:'خطوات الإجراء',en:'Procedure steps'},
  groupFields:[F('step','الخطوة','Step'),F('hazard','الخطر','Hazard'),F('control','الضابط','Control','textarea'),F('owner','المنفذ/المسؤول','Performer/owner'),F('status','الحالة','Status','select',STATUS_OPTS)],
  seed:{ar:[['تحديد العمل الخطر الذي يحتاج تصريحًا','عمل بلا تصريح','قائمة أعمال مصرحة ومعلنة'],['طلب التصريح مع تقييم مخاطر/تحليل عمل','ضوابط ناقصة','مرفقات إلزامية قبل التوقيع'],['تحقق المصدر ميدانيًا من الضوابط والعزل والغاز','توقيع مكتبي','فحص في الموقع قبل البدء'],['عمل داخل الصلاحية وإيقاف عند تغير الظروف','تجاوز تصريح','إيقاف وإعادة إصدار'],['إغلاق بعد ترك المنطقة آمنة وحفظ ومراجعة','مخاطر متبقية','توقيعات إغلاق وسجل تصاريح']],
        en:[['Identify high-risk work needing a permit','Unpermitted work','Published permitted-work list'],['Request permit with risk assessment/JSA','Missing controls','Mandatory attachments before signing'],['Issuer verifies controls, isolation and gas on site','Desk signing','Field check before start'],['Work within validity; stop on condition change','Permit overrun','Stop and reissue'],['Close after area left safe; file and review','Left-over hazards','Closure signatures and permit register']]}}),
 doc('E3','E','تعليمات سلامة','Safety instruction',{refs:refs3('مادة 122 إعلان التعليمات بالعربية ولغة يفهمها العمال','مواد 246-253','ISO 45001 بندا 7.3 وعي و7.4 اتصال'),
  fields:[F('audience','المخاطبون','Audience'),F('language','لغة التعليمات ولغات العمال','Instruction language and worker languages'),
   F('postedAt','مكان الإعلان/النشر','Where posted/published'),F('body','نص التعليمات','Instruction text','textarea')],
  groupLabel:{ar:'التعليمات وأسبابها',en:'Instructions and reasons'},
  groupFields:[F('instruction','التعليمة','Instruction','textarea'),F('reason','لماذا','Why'),F('owner','المسؤول عن التطبيق','Application owner'),F('status','الحالة','Status','select',STATUS_OPTS)],
  seed:{ar:[['خوذة وحذاء سلامة دائمًا في الموقع','سقوط أجسام واصطدام وثقب'],['لا عمل على ارتفاع بلا حماية سقوط','سقوط قاتل'],['لا دخول أماكن مغلقة بلا تصريح وقياس غاز','اختناق وغازات'],['لا وقوف تحت حمل مرفوع أبدًا','سقوط حمل'],['عزل وقفل قبل الصيانة','طاقة مخزنة'],['إبلاغ عن إصابة ووشيك في نفس الوردية','منع تكرار'],['مخارج ومعدات حريق خالية دائمًا','هروب وإطفاء']],
        en:[['Helmet and safety shoes always on site','Falling objects, impact, puncture'],['No height work without fall protection','Fatal falls'],['No confined-space entry without permit and gas test','Asphyxiation and gases'],['Never stand under a suspended load','Dropped load'],['Isolate and lock before maintenance','Stored energy'],['Report injury and near miss same shift','Prevent recurrence'],['Exits and fire equipment always clear','Escape and firefighting']]}}),
 doc('E4','E','سجل تدريب سلامة','Safety training record',{refs:refs3('مادة 123 إحاطة وتدريب على الوقاية',EG,'ISO 45001 بند 7.2 كفاءة و7.3 وعي'),
  fields:[F('trainer','المدرب وكفاءته','Trainer and competence'),F('topic','موضوع التدريب وأهدافه','Training topic and objectives','textarea'),
   F('duration','المدة','Duration'),F('assessment','طريقة التقييم ونتيجته العامة','Assessment method and overall result','textarea'),
   F('language','لغة التدريب','Training language')],
  groupLabel:{ar:'المتدربون',en:'Trainees'},
  groupFields:[F('trainee','اسم المتدرب','Trainee name'),F('job','المهنة/الشركة','Job/company'),F('attendance','الحضور','Attendance'),
   F('result','نتيجة التقييم','Assessment result'),F('signature','التوقيع','Signature')],blankRows:5}),
 doc('E5','E','كشف حضور اجتماع / توعية','Attendance sheet',{refs:refs3('مادة 123 إحاطة قبل العمل',EG,'ISO 45001 بندا 7.3 و7.4'),
  fields:[F('topic','الموضوع','Topic'),F('presenter','المقدم','Presenter'),F('language','اللغة','Language')],
  groupLabel:{ar:'الحضور',en:'Attendees'},
  groupFields:[F('name','الاسم','Name'),F('company','الشركة','Company'),F('job','المهنة','Job'),F('signature','التوقيع','Signature')],blankRows:6}),
 doc('E6','E','محضر اجتماع سلامة','Safety meeting minutes',{refs:refs3('لائحة إدارة السلامة عند انطباقها ومواد 121-124',EG,'ISO 45001 بندا 5.4 مشاركة و9.3 مراجعة إدارة'),
  fields:[F('chair','رئيس الاجتماع','Meeting chair'),F('attendees','الحضور وممثلو العمال','Attendees and worker representatives','textarea'),
   F('decisions','القرارات','Decisions','textarea'),F('nextMeeting','الاجتماع القادم','Next meeting','date')],
  groupLabel:{ar:'بنود وإجراءات الاجتماع',en:'Meeting items and actions'},
  groupFields:[F('item','البند/القرار','Item/decision','textarea'),F('action','الإجراء','Action','textarea'),F('owner','المسؤول','Owner'),
   F('due','الموعد','Due date','date'),F('status','الحالة','Status','select',OPEN_OPTS)],blankRows:4}),
 doc('E7','E','اجتماع سلامة قصير قبل الوردية','Toolbox talk — pre-shift safety meeting',{refs:refs3('مادة 123 إحاطة بمخاطر المهنة قبل العمل',EG,'ISO 45001 بندا 7.3 و8.1؛ OSHA حسب موضوع الحديث'),
  fields:[F('topicId','معرف الموضوع','Topic ID','hidden'),
   F('topic','موضوع اليوم ومخاطر مهمة الوردية','Today topic and shift-task hazards','textarea'),
   F('briefPoints','نقاط الحديث خمس دقائق والمرجع','Five-minute talk points and reference','textarea'),
   F('teamQuestion','سؤال للفريق','Question for the team','textarea'),
   F('presenter','المقدم','Presenter'),F('presenterSign','توقيع المقدم','Presenter signature'),
   F('language','لغة الاجتماع','Talk language'),
   F('observation','ملاحظة أو خطر مرتبط من الموقع (رقم أو وصف)','Linked site observation or hazard (number or description)','textarea'),
   F('followAction','إجراء متابعة الملاحظة','Observation follow-up action','textarea'),
   F('followOwner','مسؤول إجراء المتابعة','Follow-up owner'),F('followDue','موعد إجراء المتابعة','Follow-up due date','date'),
   F('questions','أسئلة العمال وردودها','Worker questions and answers','textarea'),
   F('completionStatus','حالة الحديث','Talk status','select',OPT([['draft','مسودة — لم يكتمل بعد','Draft — not completed yet'],['completed','مكتمل — مقدم وموقع وحاضر موقّع مقر بالفهم','Completed — presenter, site and signed attendee confirmed']]))],
  groupLabel:{ar:'حضور الاجتماع القصير وتوقيعاتهم',en:'Toolbox attendees and signatures'},
  groupFields:[F('name','الاسم','Name'),F('company','الشركة','Company'),F('job','المهنة','Job'),
   F('signature','التوقيع (كتابة الاسم إقرارًا بالحضور)','Signature (typed name confirms attendance)'),
   F('understood','فهمت مخاطر مهمة اليوم وحقي في إيقاف العمل غير الآمن','I understood today task hazards and my right to stop unsafe work','select',OPT([['','لم يؤكد بعد','Not confirmed yet'],['yes','نعم — فهمت','Yes — understood'],['no','لا — يحتاج إعادة شرح','No — needs re-briefing']]))],blankRows:6}),
 doc('E8','E','سجل صرف مهمات وقاية PPE','PPE issue register',{refs:refs3('مواد 122-124 توفير وتدريب بلا مقابل واستعمال وحفظ','مواد 246-249','OSHA 1910.132 و1926.95؛ ISO 45001 بند 8.1.2'),
  fields:[F('storekeeper','أمين المخزن/الصارف','Storekeeper/issuer'),F('freeIssue','إقرار: الصرف بلا تحميل العامل أي مبلغ','Declaration: issued at no cost to the worker')],
  groupLabel:{ar:'حركات الصرف والاستبدال',en:'Issue and replacement movements'},
  groupFields:[F('employee','العامل','Worker'),F('item','المهمة ومواصفتها','PPE item and specification'),F('size','المقاس','Size'),
   F('date','تاريخ الصرف','Issue date','date'),F('training','دُرب على الاستعمال؟','Trained in use?'),
   F('returned','المستبدل/المرتجع وحالته','Replaced/returned item and condition'),F('signature','توقيع الاستلام','Receipt signature')],blankRows:5}),
 doc('E9','E','سجل فحص معدات وأدوات','Equipment and tool inspection register',{refs:refs3(SA,'مادة 247 معدات وآلات','ISO 45001 بند 8.1؛ OSHA حسب نوع المعدة'),
  fields:[F('custodian','حافظ السجل','Register custodian'),F('area','المنطقة','Area')],
  groupLabel:{ar:'المعدات وفحوصاتها',en:'Equipment and inspections'},
  groupFields:[F('equipment','المعدة/الأداة ورقمها','Equipment/tool and ID'),F('inspectionType','نوع الفحص ومرجعه','Inspection type and reference'),
   F('date','تاريخ الفحص','Inspection date','date'),F('next','الفحص القادم','Next inspection','date'),
   F('result','النتيجة','Result','select',STATUS_OPTS),F('inspector','الفاحص وكفاءته','Inspector and competence'),
   F('defectAction','عيب وإجراء إيقاف/إصلاح','Defect and stop/repair action','textarea'),F('status','الحالة','Status','select',OPEN_OPTS)],blankRows:5}),
 doc('E10','E','خطة تدريب سنوية','Annual training plan',{refs:refs3('مادة 123 تدريب وقاية ولائحة إدارة السلامة عند انطباقها',EG,'ISO 45001 بند 7.2 كفاءة'),
  fields:[F('year','السنة','Year'),F('planOwner','مالك الخطة','Plan owner'),F('needsBasis','أساس الاحتياجات: مخاطر وحوادث وتغييرات','Needs basis: hazards, incidents, changes','textarea')],
  groupLabel:{ar:'برامج التدريب',en:'Training programmes'},
  groupFields:[F('topic','الموضوع','Topic'),F('audience','الفئة المستهدفة','Target audience'),F('trainer','المدرب','Trainer'),
   F('month','الشهر المخطط','Planned month'),F('status','الحالة','Status','select',OPEN_OPTS),F('evaluation','تقييم الفعالية','Effectiveness evaluation')],
  seed:{ar:[['توعية بداية قبل بدء العمل','كل عامل جديد'],['عمل على ارتفاعات وسقالات','فرق الارتفاعات والمركبين'],['رفع وتجهيز أحمال وإشارات','رافعون وموجهون ومشغلون'],['أماكن مغلقة وإنقاذ','فرق الدخول والمراقبون'],['عزل وقفل LOTO','صيانة وكهربائيون'],['حريق وإخلاء وإسعافات أولية','كل العمال ومسعفون معينون'],['تحقيق حوادث وبلاغ وشيك','مشرفون ومديرو سلامة']],
        en:[['Induction before starting work','Every new worker'],['Work at height and scaffolds','Height teams and erectors'],['Lifting, rigging and signalling','Riggers, signal persons, operators'],['Confined spaces and rescue','Entry teams and attendants'],['LOTO isolation','Maintenance and electricians'],['Fire, evacuation and first aid','All workers and appointed first aiders'],['Incident investigation and near-miss reporting','Supervisors and safety managers']]}}),
 doc('E11','E','سجل ملاحظات ومخالفات السلامة','Safety observations and violations register',{refs:refs3('مواد 122-124 احتياطات وواجب العامل',EG+' و256-258 تفتيش','ISO 45001 بندا 9.1 و10.2'),
  fields:[F('period','الفترة','Period'),F('area','المنطقة','Area')],
  groupLabel:{ar:'الملاحظات والمخالفات',en:'Observations and violations'},
  groupFields:[F('date','التاريخ','Date','date'),F('location','المكان','Location'),F('observation','الملاحظة/المخالفة بالحقائق والصورة','Observation/violation — facts and photo','textarea'),
   F('risk','الخطورة','Risk'),F('action','الإجراء التصحيحي','Corrective action','textarea'),F('owner','المسؤول','Owner'),
   F('due','الموعد','Due date','date'),F('status','الحالة','Status','select',OPEN_OPTS),F('closureEvidence','دليل الإغلاق (صورة بعد)','Closure evidence (after photo)')],blankRows:5}),
 doc('E12','E','تقرير سلامة شهري','Monthly safety report',{refs:refs3('لائحة إدارة السلامة عند انطباقها ومواد 121-126',EG,'ISO 45001 بندا 9.1 قياس و9.3 مراجعة إدارة'),
  fields:[F('month','الشهر','Month'),F('manHours','ساعات العمل (من سجلات الشركة)','Man-hours (company records)','number'),
   F('summary','الملخص: حوادث ووشيك وفحوصات وتدريب وإجراءات ومخاطر مفتوحة وتركيز الشهر القادم — أرقام من سجلات الموقع لا يخترعها البرنامج','Summary: incidents, near misses, inspections, training, actions, open risks and next-month focus — figures from site records, never invented','textarea'),
   F('authorityReport','تقارير أُرسلت للعميل/الجهة ومراجعها','Reports sent to client/authority and references','textarea')],
  groupLabel:{ar:'مؤشرات الأداء',en:'Performance indicators'},
  groupFields:[F('kpi','المؤشر','KPI'),F('target','المستهدف','Target'),F('actual','الفعلي من السجلات','Actual from records'),
   F('owner','المسؤول','Owner'),F('comment','تعليق وإجراء','Comment and action','textarea')],
  seed:{ar:[['حوادث مضيعة للوقت','صفر'],['بلاغات وشيك','اتجاه متزايد وثقافة إبلاغ'],['فحوصات أسبوعية منجزة','100%'],['إجراءات مغلقة في الموعد','95%'],['تدريب مخطط منجز','100%'],['تصاريح مغلقة في صلاحيتها','100%']],
        en:[['Lost-time incidents','Zero'],['Near-miss reports','Increasing trend, reporting culture'],['Weekly inspections completed','100%'],['Actions closed on time','95%'],['Planned training completed','100%'],['Permits closed within validity','100%']]}})
];
function normalizeDocData(def,data){
 data=Object.assign({},data||{});
 if(!def||!def.groups)return data;
 def.groups.forEach(g=>{
  const rows=Array.isArray(data[g.id])?data[g.id]:[];
  data[g.id]=rows.map(r=>{
   r=Object.assign({},r||{});
   const ids=g.fields.map(f=>f.id);
   /* legacy generic rows item/detail/owner/due stay visible, never dropped */
   if(r.item&&ids[0]&&!r[ids[0]])r[ids[0]]=r.item;
   if(r.detail&&ids[1]&&!r[ids[1]])r[ids[1]]=r.detail;
   return r;});});
 return data;}

function docById(id){return DOCUMENTS.find(d=>d.id===id)||null;}
function buildDocReport(id,data,lang,meta){const d=docById(id);if(!d)return '';
 const en=lang==='en';data=normalizeDocData(d,data||{});meta=meta||{};const L=[];
 L.push((en?'HSEye — ':'عين السلامة HSEye — ')+d.id+' '+d.title[en?'en':'ar']);
 if(meta.savedAt)L.push((en?'Saved: ':'حُفظ: ')+meta.savedAt);L.push('');
 for(const f of d.fields){let v=data[f.id];if(v==null||String(v).trim()==='')continue;
  if(f.type==='select')v=optLabel(f,v,lang);
  L.push(fieldLabel(f,lang)+': '+v);}
 for(const g of d.groups){const rows=(data[g.id]||[]).filter(r=>Object.values(r).some(v=>String(v||'').trim()!==''));
  if(!rows.length)continue;L.push('');L.push('— '+g.label[en?'en':'ar']+' —');
  rows.forEach((r,i)=>{L.push((i+1)+'.');
   for(const f of g.fields){let v=r[f.id];if(v==null||String(v).trim()==='')continue;
    if(f.type==='select')v=optLabel(f,v,lang);
    L.push('   '+fieldLabel(f,lang)+': '+v);}});}
 if(d.refs)L.push('',d.refs[en?'en':'ar']);
 L.push('');L.push(en?'Assistive tool for documentation — it does not replace a competent safety engineer or the requirements of the competent authorities.':'أداة مساعدة للتوثيق — لا تحل محل مهندس سلامة مختص ولا اشتراطات الجهات المختصة.');
 return L.join('\n');}
function inspectionScore(answers){let ok=0,no=0,na=0;Object.values(answers||{}).forEach(v=>{if(v==='ok')ok++;else if(v==='no')no++;else if(v==='na')na++;});
 const applicable=ok+no;return{ok,no,na,applicable,percent:applicable?Math.round(ok/applicable*100):null};}

const PROJECT_TYPES=[
 {id:'construction',label:{ar:'إنشاءات / مبانٍ',en:'Construction / buildings'},
  categories:['scaffolding','height','lifting','excavation','electrical','hotwork','housekeeping','fire','ppe'],
  modules:['risk','jsa','ptw','lifting','incident','emergency','evacuation','safetyplan'],
  docs:['A1','A2','B1','B2','B4','B5','B7','C1','C2','D1','D2','E4','E6','E7']},
 {id:'roads',label:{ar:'طرق وبنية تحتية',en:'Roads and infrastructure'},
  categories:['excavation','machinery','lifting','electrical','confined','housekeeping','fire','ppe'],
  modules:['risk','jsa','ptw','lifting','incident','emergency','evacuation','safetyplan'],
  docs:['A1','A2','B1','B3','B5','B7','C1','C3','D1','D2','E7','E9']},
 {id:'industrial',label:{ar:'صناعي ومصانع',en:'Industrial and factories'},
  categories:['machinery','electrical','chemicals','confined','hotwork','fire','housekeeping','ppe'],
  modules:['risk','jsa','ptw','incident','emergency','evacuation','safetyplan'],
  docs:['A1','A3','B1','B3','B6','C1','C3','C4','D1','D3','D4','E2','E9','E12']},
 {id:'oilgas',label:{ar:'نفط وغاز',en:'Oil and gas'},
  categories:['confined','hotwork','chemicals','electrical','lifting','height','fire','ppe'],
  modules:['risk','jsa','ptw','lifting','incident','emergency','evacuation','safetyplan'],
  docs:['A1','A2','A3','B1','B2','B3','B6','B7','C4','D1','D3','E2','E3']},
 {id:'om',label:{ar:'تشغيل وصيانة',en:'Operations and maintenance'},
  categories:['electrical','machinery','height','confined','chemicals','fire','housekeeping','ppe'],
  modules:['risk','jsa','ptw','incident','emergency','evacuation','safetyplan'],
  docs:['A1','B1','B3','B4','B6','C1','C3','C4','D1','E2','E9','E11']},
 {id:'warehouse',label:{ar:'مستودعات ولوجستيات',en:'Warehouses and logistics'},
  categories:['machinery','housekeeping','fire','electrical','height','ppe','chemicals'],
  modules:['risk','jsa','incident','emergency','evacuation','safetyplan'],
  docs:['A1','C1','C3','C4','D1','D2','E5','E7','E8','E11']}
];
function projectTypeById(id){return PROJECT_TYPES.find(x=>x.id===id)||null;}
function sortRelevant(items,typeId,keyFn){const pt=projectTypeById(typeId);if(!pt)return items.slice();
 const rel=keyFn==='cat'?pt.categories:keyFn==='mod'?pt.modules:pt.docs;
 return items.slice().sort((a,b)=>{const ia=rel.indexOf(a.id),ib=rel.indexOf(b.id);
  return (ia<0?99:ia)-(ib<0?99:ib);});}

/* ===== Smart generator: few master inputs -> complete editable documents =====
   Engineer enters project master data (+ a few numbers for lifting); the app
   drafts the whole document by project type. Generated defaults are marked
   and must be confirmed on site. No invented regulatory/manufacturer numbers. */
const GEN_MARK={ar:'⚠ افتراضي — يحتاج تأكيد ميداني: ',en:'[Default — confirm on site] '};
const HAZARD_BANK={
 construction:[
  ['السقوط من ارتفاع (سقالات وحواف)','Fall from height (scaffolds and edges)','العمال على السقالات والأسطح','Workers on scaffolds and roofs',4,5,'درابزين كامل، أحزمة أمان بنقاط تثبيت معتمدة، فحص سقالة وبطاقة حالة، منع العمل عند رياح شديدة بقرار المهندس','Full guardrails, harnesses with approved anchor points, scaffold inspection and status tag, stop work in high wind by engineer decision'],
  ['سقوط أجسام من أعلى','Falling objects','العمال والمارة أسفل منطقة العمل','Workers and passers-by below',3,5,'منطقة استبعاد أسفل العمل، شبك حماية، خوذة إلزامية، ربط الأدوات','Exclusion zone below work, debris netting, mandatory helmets, tool tethering'],
  ['انهيار حفر وخنادق','Excavation collapse','عمال الحفر والمرافق القريبة','Excavation workers and nearby utilities',3,5,'تدعيم أو ميل جوانب حسب التربة والعمق بقرار مهندس، فحص يومي، سلالم خروج','Shoring or sloping per soil and depth by engineer decision, daily inspection, egress ladders'],
  ['صعق كهربائي وأدوات يدوية','Electric shock and hand tools','الكهربائيون ومستخدمو الأدوات','Electricians and tool users',3,5,'عزل وقفل LOTO، كابلات سليمة، قاطع تسرب أرضي، فحص أدوات','LOTO isolation, sound cables, earth-leakage protection, tool inspection'],
  ['رفع أحمال برافعة','Crane lifting','فريق الرفع ومن حوله','Lifting team and nearby workers',3,5,'خطة رفع معتمدة، منطقة استبعاد، موجه إشارة مؤهل، فحص ملحقات','Approved lifting plan, exclusion zone, qualified signal person, accessory inspection'],
  ['تعثر وانزلاق وفوضى موقع','Trips, slips and poor housekeeping','كل العمال','All workers',4,3,'تنظيف مستمر، مسارات محددة، تخزين منظم، إضاءة كافية','Continuous housekeeping, marked walkways, organised storage, adequate lighting']],
 roads:[
  ['دهس من مركبات ومعدات','Struck by vehicles and plant','عمال الطريق والمشاة','Road workers and pedestrians',3,5,'فصل حركة بوسائل تحكم مرورية معتمدة من الجهة، ملابس عاكسة، مراقب حركة','Traffic control approved by authority, hi-vis clothing, banksman'],
  ['انهيار حفر ومرافق مدفونة','Excavation collapse and buried utilities','عمال الحفر','Excavation workers',3,5,'كشف مرافق قبل الحفر، تدعيم، فحص يومي','Utility detection before digging, shoring, daily inspection'],
  ['معدات ثقيلة ونقاط عمياء','Heavy plant blind spots','العمال حول المعدات','Workers around plant',3,5,'مناطق استبعاد، كاميرات/إنذار رجوع، توجيه بمراقب','Exclusion zones, reversing alarms/cameras, banksman guidance'],
  ['حرارة وإجهاد حراري','Heat stress','كل العمال','All workers',4,3,'ماء وظل وراحات مجدولة ومراقبة علامات الإجهاد','Water, shade, scheduled rest and heat-illness monitoring']],
 industrial:[
  ['أجزاء متحركة وماكينات','Moving machinery parts','المشغلون وفنيو الصيانة','Operators and maintenance staff',3,5,'حواجز حماية، عزل وقفل LOTO قبل الصيانة، تصريح عمل','Machine guards, LOTO before maintenance, permit to work'],
  ['مواد كيميائية وتسرب','Chemicals and spills','عمال الإنتاج والمخازن','Production and store workers',3,4,'بطاقات سلامة المواد، تخزين متوافق، احتواء تسرب، مهمات وقاية مناسبة','Safety data sheets, compatible storage, spill containment, suitable PPE'],
  ['أماكن مغلقة ونقص أكسجين','Confined spaces and oxygen deficiency','فرق الدخول والإنقاذ','Entry and rescue teams',2,5,'تصريح دخول، قياس غاز مستمر، تهوية، خطة إنقاذ مجربة','Entry permit, continuous gas testing, ventilation, practised rescue plan'],
  ['ضوضاء واهتزاز','Noise and vibration','عمال خطوط الإنتاج','Production line workers',4,3,'قياس تعرض، صيانة، حماية سمع، تدوير مهام','Exposure measurement, maintenance, hearing protection, job rotation']],
 oilgas:[
  ['غازات قابلة للاشتعال وسامة','Flammable and toxic gases','كل العمال في المنطقة','All workers in area',2,5,'كشف غاز ثابت ومحمول، تصاريح عمل ساخن، عزل مصادر اشتعال','Fixed and portable gas detection, hot-work permits, ignition control'],
  ['أعمال ساخنة وشرر','Hot work and sparks','فرق اللحام والمناطق المجاورة','Welding teams and adjacent areas',3,5,'تصريح ساخن، مراقب حريق، إخلاء مواد قابلة للاشتعال، طفايات جاهزة','Hot-work permit, fire watch, removal of combustibles, extinguishers ready'],
  ['أماكن مغلقة','Confined spaces','فرق الدخول والإنقاذ','Entry and rescue teams',2,5,'تصريح، قياس غاز، تهوية، إنقاذ بدون دخول أولًا','Permit, gas testing, ventilation, non-entry rescue first'],
  ['رفع أحمال ثقيلة','Heavy lifting','فريق الرفع','Lifting team',3,5,'خطة رفع حرج عند اللزوم، منطقة استبعاد، فحص ملحقات','Critical lift plan where needed, exclusion zone, accessory inspection']],
 om:[
  ['طاقة مخزنة وعزل ناقص','Stored energy and incomplete isolation','فنيو الصيانة','Maintenance technicians',3,5,'عزل وقفل وتفريغ طاقة واختبار صفر طاقة قبل البدء','Isolate, lock, release stored energy and test zero energy before starting'],
  ['عمل على ارتفاعات للصيانة','Maintenance work at height','الفنيون','Technicians',3,5,'منصات معتمدة، أحزمة، فحص قبل الاستخدام','Approved platforms, harnesses, pre-use inspection'],
  ['مواد كيميائية تنظيف وتشحيم','Cleaning and lubrication chemicals','الفنيون','Technicians',3,3,'بطاقات سلامة، قفازات ونظارات، تهوية','Safety data sheets, gloves and goggles, ventilation']],
 warehouse:[
  ['رافعات شوكية ومشاة','Forklifts and pedestrians','عمال المخزن والسائقون','Warehouse workers and drivers',3,5,'مسارات مشاة منفصلة، حدود سرعة داخلية بقرار الإدارة، سائقون مرخصون','Segregated pedestrian routes, internal speed limits by management decision, licensed drivers'],
  ['سقوط بضائع من أرفف','Falling goods from racking','عمال التخزين','Storage workers',3,4,'فحص أرفف دوري، حدود تحميل معلنة من المصنع، تثبيت أحمال','Periodic racking inspection, manufacturer load limits displayed, load securing'],
  ['حريق مواد مخزنة','Stored-goods fire','كل العمال','All workers',2,5,'مخارج خالية، طفايات مفحوصة، فصل مواد قابلة للاشتعال','Clear exits, inspected extinguishers, segregation of combustibles'],
  ['مناولة يدوية وإصابات ظهر','Manual handling and back injury','عمال التحميل','Loading workers',4,3,'وسائل مناولة ميكانيكية، تدريب رفع آمن، تقسيم أحمال','Mechanical handling aids, safe-lifting training, split loads']]};
const SCENARIO_BANK={
 ar:[['حريق','إنذار فوري، إخلاء من أقرب مخرج آمن، إطفاء فقط إن كان صغيرًا وطريق الخروج خلفك، عدّ أفراد عند نقطة التجمع، إبلاغ الدفاع المدني/الطوارئ.'],
     ['إصابة عامل','تأمين المكان، إسعاف أولي، اتصال طوارئ، نقل للمستشفى، حفظ مكان الحادث كما هو للتحقيق، إبلاغ مدير المشروع والسلامة.'],
     ['تسرب مادة خطرة','عزل المنطقة ومنع الاقتراب، إيقاف المصدر إن كان آمنًا، احتواء بالرمل/حواجز، تنظيف بمهمات وقاية، التخلص كنفاية خطرة حسب الإجراء.'],
     ['انهيار أو سقوط من ارتفاع','منع الاقتراب، إنقاذ بفرق مدربة فقط، إسعاف ونقل، إيقاف العمل المشابه فورًا حتى التحقيق.'],
     ['عاصفة/رياح شديدة أو سيول','إيقاف أعمال الرفع والارتفاعات بقرار المهندس، تثبيت المواد السائبة، إخلاء المناطق المنخفضة عند خطر سيول.']],
 en:[['Fire','Raise alarm, evacuate by nearest safe exit, fight fire only if small with exit behind you, headcount at assembly point, call civil defence/emergency.'],
     ['Worker injury','Make area safe, first aid, emergency call, hospital transfer, preserve scene for investigation, notify project and safety managers.'],
     ['Hazardous spill','Isolate area, stop source if safe, contain with sand/booms, clean with PPE, dispose as hazardous waste per procedure.'],
     ['Collapse or fall from height','Keep people away, rescue by trained teams only, first aid and transfer, stop similar work until investigation.'],
     ['Storm/high wind or flooding','Stop lifting and height work by engineer decision, secure loose materials, evacuate low areas if flood risk.']]};
function genHazards(type,lang,owner){const en=lang==='en';const bank=HAZARD_BANK[type]||HAZARD_BANK.construction;
 return bank.map(h=>({hazard:h[en?1:0],who:h[en?3:2],likelihood:h[4],severity:h[5],
  controls:GEN_MARK[en?'en':'ar']+h[en?7:6],resLikelihood:Math.max(1,h[4]-2),resSeverity:h[5],
  action:en?'Confirm controls on site and adjust scores':'تأكيد الضوابط ميدانيًا وتعديل الدرجات',owner:owner||'',due:''}));}
function liftingCalc(inp){inp=inp||{};const load=parseFloat(inp.loadWeight)||0,rig=parseFloat(inp.riggingWeight)||0,
 cap=parseFloat(inp.chartCapacity)||0,nominal=parseFloat(inp.nominalCapacity)||0,total=Math.round((load+rig)*100)/100;
 const util=cap?Math.round(total/cap*1000)/10:null;
 const margin=cap?Math.round((cap-total)*100)/100:null;
 const deratingPct=(nominal&&cap)?Math.round(cap/nominal*1000)/10:null;
 const capacityLostPct=deratingPct==null?null:Math.round((100-deratingPct)*10)/10;
 let verdict='unknown';if(util!=null)verdict=util>100?'over':util>=90?'high':util>=75?'elevated':'normal';
 return{load,rigging:rig,total,capacity:cap,nominalCapacity:nominal,deratingPct,capacityLostPct,utilization:util,margin,verdict};}
function craneGate(inp,today){inp=inp||{};const t=today||new Date().toISOString().slice(0,10);const blockers=[];
 if(!String(inp.calibrationIssuer||'').trim())blockers.push('calibration-issuer');
 if(!inp.calibrationExpiry)blockers.push('calibration-expiry-missing');
 else if(String(inp.calibrationExpiry)<t)blockers.push('calibration-expired');
 if(inp.operatorLicenceSameType!=='yes')blockers.push('operator-licence-same-type');
 if(!String(inp.chartReadBy||'').trim())blockers.push('chart-not-read');
 if(!(parseFloat(inp.boomLength)>0))blockers.push('boom-length');
 for(const k of['walkOutrigger','walkBoomWeld','walkWireRope','walkHookLatch','walkBrake'])if(inp[k]!=='pass')blockers.push(k);
 return{ok:blockers.length===0,blockers};}
function generateModuleDataInner(modId,project,inputs,lang){
 const en=lang==='en',p=project||{},inp=Object.assign({},inputs||{}),mark=GEN_MARK[en?'en':'ar'];
 const type=p.type||'construction',name=p.name||mark+(en?'Project name':'اسم المشروع'),
  loc=p.location||name,sm=p.safetyManager||'',pm=p.pm||'',workers=parseInt(p.workers,10)||0;
 const today=new Date().toISOString().slice(0,10);
 const keep=(k,v)=>inp[k]&&String(inp[k]).trim()?inp[k]:v;
 if(modId==='safetyplan')return{site:name,
  policy:keep('policy',(en?
   '1) Purpose: protect every worker, contractor and visitor on '+name+' and deliver the work without harm.\n2) Commitment: management provides safe systems of work, competent supervision, training and PPE; no schedule or cost target overrides safety.\n3) Every worker has the right and duty to stop unsafe work and report hazards without blame.\n4) Legal compliance with applicable Saudi/Egyptian labour and safety requirements and ISO 45001 principles; where requirements differ, the stricter applies.\n5) This plan is reviewed when scope, team or risks change, and at least monthly.':
   '١) الغرض: حماية كل عامل ومقاول وزائر في '+name+' وتنفيذ العمل دون أذى.\n٢) الالتزام: الإدارة توفر أنظمة عمل آمنة وإشرافًا مؤهلًا وتدريبًا ومهمات وقاية؛ لا جدول ولا تكلفة تتقدم على السلامة.\n٣) لكل عامل الحق والواجب في إيقاف العمل الخطر والإبلاغ عن المخاطر دون لوم.\n٤) الامتثال لاشتراطات السلامة السعودية/المصرية المطبقة ومبادئ ISO 45001؛ وعند الاختلاف يطبق الأشد.\n٥) تراجع هذه الخطة عند تغير النطاق أو الفريق أو المخاطر، وشهريًا على الأقل.')),
  responsibilities:keep('responsibilities',(en?
   'Project manager ('+(pm||mark+'name')+'): overall accountability, resources, stop-work decisions.\nSafety manager ('+(sm||mark+'name')+'): plan ownership, inspections, training, incident investigation, reporting.\nSupervisors: daily briefings, permit compliance, housekeeping in their areas.\nWorkers: follow procedures, use PPE, report hazards and near misses.\nContractors ('+(p.contractor||mark+'name')+'): same standards, own risk assessments and permits before starting.'+(workers>=50?'\nWorkforce '+workers+': form a safety committee with worker representation and monthly meetings.':''):
   'مدير المشروع ('+(pm||mark+'الاسم')+'): المسؤولية العامة والموارد وقرارات إيقاف العمل.\nمدير السلامة ('+(sm||mark+'الاسم')+'): مالك الخطة والفحص والتدريب وتحقيق الحوادث والتقارير.\nالمشرفون: توعية يومية والالتزام بالتصاريح ونظافة مناطقهم.\nالعمال: اتباع الإجراءات واستخدام مهمات الوقاية والإبلاغ عن المخاطر والوشيك.\nالمقاولون ('+(p.contractor||mark+'الاسم')+'): نفس المعايير وتقييمات مخاطر وتصاريح قبل البدء.'+(workers>=50?'\nعدد العمال '+workers+': تشكيل لجنة سلامة بتمثيل عمال واجتماع شهري.':''))),
  training:keep('training',(en?
   'Induction before starting (site rules, emergencies, reporting). Toolbox talk weekly and before high-risk tasks. Task training: work at height, lifting, confined spaces, LOTO, chemicals — only trained and authorised workers. Records kept with attendance and trainer name. Refresher when procedures change or after incidents.':
   'توعية بداية قبل العمل (قواعد الموقع والطوارئ والإبلاغ). اجتماع سلامة قصير أسبوعيًا وقبل الأعمال الخطرة. تدريب مهام: ارتفاعات ورفع وأماكن مغلقة وعزل وكيماويات — للمدربين والمصرح لهم فقط. سجلات حضور واسم مدرب محفوظة. إعادة تدريب عند تغيير الإجراءات أو بعد الحوادث.')),
  inspection:keep('inspection',(en?
   'Daily supervisor walk; weekly documented inspection by safety manager covering the fields relevant to this project type; monthly management review of open actions and KPIs. Every finding gets owner, due date and closure photo. Overdue high-risk actions escalate to project manager same day.':
   'جولة مشرف يومية؛ فحص أسبوعي موثق من مدير السلامة يغطي مجالات نوع هذا المشروع؛ مراجعة إدارة شهرية للإجراءات المفتوحة والمؤشرات. كل ملاحظة لها مسؤول وموعد وصورة إغلاق. الإجراءات عالية الخطورة المتأخرة تصعد لمدير المشروع في نفس اليوم.')),
  rules:keep('rules',(en?
   'Helmet and safety shoes always. No work at height without fall protection. No confined-space entry without permit and gas test. No lifting over people. Isolate and lock before maintenance. Report every injury and near miss the same shift. Keep exits and fire equipment clear.':
   'خوذة وحذاء سلامة دائمًا. لا عمل على ارتفاع بلا حماية سقوط. لا دخول أماكن مغلقة بلا تصريح وقياس غاز. لا رفع فوق الأشخاص. عزل وقفل قبل الصيانة. الإبلاغ عن كل إصابة ووشيك في نفس الوردية. مخارج ومعدات حريق خالية دائمًا.')),
  kpis:[{kpi:en?'Lost-time incidents':'حوادث مضيعة للوقت',target:'0',actual:'',owner:sm},
        {kpi:en?'Near-miss reports per month':'بلاغات وشيك شهريًا',target:en?'Increasing trend':'اتجاه متزايد',actual:'',owner:sm},
        {kpi:en?'Actions closed on time':'إغلاق الإجراءات في الموعد',target:'95%',actual:'',owner:sm},
        {kpi:en?'Weekly inspections completed':'فحوصات أسبوعية منجزة',target:'100%',actual:'',owner:sm},
        {kpi:en?'Training records complete':'اكتمال سجلات التدريب',target:'100%',actual:'',owner:sm}]};
 if(modId==='emergency')return{site:loc,coordinator:keep('coordinator',sm||mark+(en?'Emergency coordinator name':'اسم منسق الطوارئ')),
  contacts:keep('contacts',p.emergency||mark+(en?'Emergency numbers: civil defence, ambulance, hospital, project manager, safety manager':'أرقام الطوارئ: دفاع مدني، إسعاف، مستشفى، مدير المشروع، مدير السلامة')),
  resources:keep('resources',mark+(en?'Fire extinguishers (inspected), first-aid boxes, stretchers, assembly point signs, emergency lighting, spill kit, casualty transport vehicle. Confirm quantities and locations on site.':'طفايات حريق مفحوصة، صناديق إسعافات، نقالات، لوحات نقاط تجمع، إضاءة طوارئ، عدة تسرب، وسيلة نقل مصابين. تأكيد الكميات والأماكن ميدانيًا.')),
  reviewDate:today,scenarios:SCENARIO_BANK[en?'en':'ar'].map(s=>({scenario:s[0],response:s[1],roles:sm||mark+(en?'Assign roles by name':'توزيع الأدوار بالأسماء')}))};
 if(modId==='evacuation')return{site:loc,
  alarm:keep('alarm',mark+(en?'Continuous alarm siren + voice announcement; test weekly':'صفارة إنذار متصلة + نداء صوتي؛ اختبار أسبوعي')),
  wardens:keep('wardens',sm||mark+(en?'Evacuation wardens per area by name':'مسؤولو إخلاء لكل منطقة بالأسماء')),
  specialNeeds:keep('specialNeeds',mark+(en?'List people needing assistance and their named helpers; keep list updated':'قائمة من يحتاج مساعدة ومساعدوه بالأسماء؛ تحديث مستمر')),
  headcount:keep('headcount',en?'Name-by-name headcount at assembly point against attendance/gate log; wardens report missing names to coordinator immediately; nobody re-enters until all-clear.':'عدّ بالاسم عند نقطة التجمع مقابل الحضور/سجل البوابة؛ المسؤولون يبلغون المنسق بالأسماء الناقصة فورًا؛ لا عودة قبل إعلان الأمان.'),
  routes:[{exit:mark+(en?'Main exit — confirm route':'المخرج الرئيسي — تأكيد المسار'),assembly:mark+(en?'Main assembly point — confirm location':'نقطة التجمع الرئيسية — تأكيد المكان'),warden:sm},
          {exit:mark+(en?'Secondary exit — confirm route':'المخرج الثاني — تأكيد المسار'),assembly:mark+(en?'Secondary assembly point':'نقطة التجمع الثانية'),warden:''}],
  drills:[]};
 if(modId==='risk')return{activity:keep('activity',mark+(en?'Main project activities':'أنشطة المشروع الرئيسية')),location:loc,
  assessor:sm,date:today,reviewDate:'',hazards:genHazards(type,lang,sm)};
 if(modId==='jsa'){const job=keep('job',mark+(en?'Task name':'اسم المهمة'));
  return{job,location:loc,team:keep('team',p.workType||''),date:today,
   ppe:keep('ppe',mark+(en?'Helmet, safety shoes, gloves, eye protection + task-specific PPE confirmed by engineer':'خوذة وحذاء سلامة وقفازات وحماية عين + مهمات خاصة بالمهمة يؤكدها المهندس')),
   emergency:keep('emergency',en?'Stop work, make safe, first aid, call emergency numbers, notify supervisor and safety manager.':'إيقاف العمل وتأمين المكان وإسعاف أولي واتصال طوارئ وإبلاغ المشرف ومدير السلامة.'),
   steps:(en?[['Prepare and brief team','Unclear scope, untrained workers','Toolbox talk, check permits and tools',sm],
              ['Set up work area','Trips, falling objects, unauthorised entry','Barriers, housekeeping, exclusion zone',sm],
              ['Execute task','Main task hazards per risk assessment','Follow procedure, supervision, stop if conditions change',sm],
              ['Finish and hand over','Left-over hazards, waste, energised equipment','Clean area, remove isolations by procedure, report completion',sm]]:
             [['تجهيز وتوعية الفريق','نطاق غير واضح أو عمال غير مدربين','اجتماع سلامة قصير وفحص تصاريح وأدوات',sm],
              ['تجهيز منطقة العمل','تعثر وسقوط أجسام ودخول غير مصرح','حواجز ونظافة ومنطقة استبعاد',sm],
              ['تنفيذ المهمة','مخاطر المهمة الرئيسية حسب تقييم المخاطر','اتباع الإجراء والإشراف والإيقاف عند تغير الظروف',sm],
              ['إنهاء وتسليم','مخاطر متبقية ونفايات ومعدات موصلة','تنظيف المنطقة ورفع العزل بالإجراء والإبلاغ بالإنهاء',sm]])
    .map(s=>({step:s[0],hazard:mark+s[1],controls:s[2],owner:s[3]}))};}
 if(modId==='ptw'){const kind=inp.type||'general';
  const bank={hot:en?['Fire, burns, fumes','Fire watch, remove combustibles, extinguishers, gas test where required','Helmet, gloves, eye/face protection, fire-resistant clothing']:['حريق وحروق وأبخرة','مراقب حريق وإبعاد قابل للاشتعال وطفايات وقياس غاز عند اللزوم','خوذة وقفازات وحماية عين ووجه وملابس مقاومة حريق'],
   confined:en?['Oxygen deficiency, toxic/flammable gas, engulfment','Gas testing before and during entry, ventilation, attendant, rescue plan','Gas detector, harness, breathing apparatus where assessed']:['نقص أكسجين وغازات سامة/قابلة للاشتعال وغمر','قياس غاز قبل وأثناء الدخول وتهوية ومراقب وخطة إنقاذ','كاشف غاز وحزام وجهاز تنفس حسب التقييم'],
   height:en?['Fall from height, falling objects','Guardrails/platforms, harness with approved anchors, exclusion below','Helmet with chin strap, harness, safety shoes']:['سقوط من ارتفاع وسقوط أجسام','درابزين/منصات وحزام بنقاط معتمدة واستبعاد أسفل العمل','خوذة بحزام ذقن وحزام أمان وحذاء سلامة'],
   electrical:en?['Electric shock, arc flash, stored energy','LOTO isolation, test zero energy, insulated tools','Insulated gloves, eye protection, arc-rated clothing where assessed']:['صعق وقوس كهربائي وطاقة مخزنة','عزل وقفل واختبار صفر طاقة وأدوات معزولة','قفازات عازلة وحماية عين وملابس قوس حسب التقييم'],
   excavation:en?['Collapse, buried utilities, falls into trench','Utility detection, shoring/sloping by engineer, barriers, egress ladders','Helmet, hi-vis, safety shoes']:['انهيار ومرافق مدفونة وسقوط في الحفر','كشف مرافق وتدعيم/ميل بقرار مهندس وحواجز وسلالم خروج','خوذة وملابس عاكسة وحذاء سلامة'],
   lifting:en?['Dropped load, crane overturn, power lines','Approved lifting plan, exclusion zone, qualified rigger/signal person','Helmet, hi-vis, gloves, safety shoes']:['سقوط حمل وانقلاب رافعة وخطوط كهرباء','خطة رفع معتمدة ومنطقة استبعاد ورافع/موجه مؤهل','خوذة وملابس عاكسة وقفازات وحذاء سلامة'],
   general:en?['Task hazards per risk assessment','Briefing, supervision, housekeeping, stop-work authority','Helmet, safety shoes, task PPE']:['مخاطر المهمة حسب تقييم المخاطر','توعية وإشراف ونظافة وحق إيقاف العمل','خوذة وحذاء سلامة ومهمات المهمة']};
  const b=bank[kind]||bank.general;
  return{type:kind,work:keep('work',mark+(en?'Work description':'وصف العمل')),location:loc,
   validFrom:inp.validFrom||'',validTo:inp.validTo||'',hazards:keep('hazards',mark+b[0]),controls:keep('controls',b[1]),
   isolation:keep('isolation',mark+(en?'Isolation points and lock numbers — confirm on site':'نقاط العزل وأرقام الأقفال — تأكيد ميداني')),
   gas:keep('gas',kind==='confined'||kind==='hot'?mark+(en?'Record O2/LEL/H2S/CO readings and limits from site procedure':'تسجيل قراءات الأكسجين والغازات وحدودها من إجراء الموقع'):''),
   ppe:keep('ppe',b[2]),issuer:inp.issuer||sm,receiver:inp.receiver||'',areaOwner:inp.areaOwner||pm,status:inp.status||'open',
   closure:keep('closure',en?'Work complete, tools removed, area clean and safe, isolations removed by procedure, signatures below.':'اكتمل العمل وأزيلت الأدوات والمنطقة نظيفة وآمنة ورفع العزل بالإجراء والتوقيعات أدناه.')};}
 if(modId==='incident')return{kind:inp.kind||'near',when:inp.when||'',location:loc,
  description:keep('description',mark+(en?'Facts only: what happened, sequence, who was involved — engineer writes facts, app does not invent them':'حقائق فقط: ماذا حدث والتسلسل ومن شارك — المهندس يكتب الحقائق والبرنامج لا يخترعها')),
  injuries:keep('injuries',mark+(en?'Injuries/damage confirmed by engineer':'الإصابات/الضرر يؤكدها المهندس')),
  immediate:keep('immediate',en?'Make safe, first aid, stop similar work, preserve scene, notify safety and project managers.':'تأمين المكان وإسعاف أولي وإيقاف العمل المشابه وحفظ مكان الحادث وإبلاغ مديري السلامة والمشروع.'),
  causes:keep('causes',mark+(en?'Why? x5 — complete during investigation':'لماذا؟ خمس مرات — تستكمل أثناء التحقيق')),
  rootCause:keep('rootCause',mark+(en?'Root cause after investigation':'السبب الجذري بعد التحقيق')),
  actions:[{action:en?'Complete investigation and share lessons learned':'استكمال التحقيق ونشر الدروس المستفادة',owner:sm,due:'',status:'open'}]};
 if(modId==='lifting'){const c=liftingCalc(inp);
  const gate=craneGate(inp);
  const gateText=gate.ok?(en?'Crane gate complete: valid independent calibration, operator licensed for this type, chart read at actual boom/radius, walkaround passed.':'بوابة الونش مكتملة: معايرة مستقلة سارية، رخصة مشغّل على نفس النوع، جدول مقروء عند البوم ونصف القطر الفعليين، ولفة الفحص سليمة.'):(en?'⛔ DO NOT LIFT until the crane gate is complete (three papers + walkaround): ':'⛔ لا ترفع قبل اكتمال بوابة الونش (ثلاث ورقات ولفة فحص): ')+gate.blockers.join(', ');
  const derateText=c.deratingPct==null?'':(en?' Nominal capacity drops to '+c.deratingPct+'% at this boom/radius ('+c.capacityLostPct+'% lost).':' السعة الاسمية تنزل إلى '+c.deratingPct+'٪ عند هذا البوم ونصف القطر (راح '+c.capacityLostPct+'٪).');
  const verdictText=gateText+derateText+' '+(c.utilization==null?mark+(en?'Enter load, rigging and chart capacity to calculate utilization':'أدخل الحمل والملحقات وسعة الجدول لحساب نسبة الاستغلال'):
   c.verdict==='over'?(en?'⛔ Total load EXCEEDS chart capacity ('+c.utilization+'%). DO NOT LIFT — larger crane or smaller radius required.':'⛔ الحمل الكلي يتجاوز سعة الجدول ('+c.utilization+'٪). لا ترفع — يلزم رافعة أكبر أو نصف قطر أصغر.'):
   c.verdict==='high'?(en?'⚠ Utilization '+c.utilization+'% — very high margin risk; treat as critical lift, engineer approval mandatory.':'⚠ نسبة الاستغلال '+c.utilization+'٪ — هامش ضيق جدًا؛ يعامل كرفع حرج واعتماد المهندس إلزامي.'):
   c.verdict==='elevated'?(en?'Utilization '+c.utilization+'% — elevated; extra supervision and trial lift recommended.':'نسبة الاستغلال '+c.utilization+'٪ — مرتفعة؛ ينصح بإشراف إضافي ورفع تجريبي.'):
   (en?'Utilization '+c.utilization+'% of chart capacity; margin '+c.margin+' t.':'نسبة الاستغلال '+c.utilization+'٪ من سعة الجدول؛ الهامش '+c.margin+' طن.'));
  return{load:keep('load',mark+(en?'Load description':'وصف الحمل')),loadWeight:inp.loadWeight||'',riggingWeight:inp.riggingWeight||'',
   crane:keep('crane',mark+(en?'Crane type/model/serial':'نوع الرافعة وموديلها ورقمها')),
   config:keep('config',mark+(en?'Boom length, counterweight, outriggers fully extended and pinned — confirm against chart configuration':'طول الذراع والثقل الموازن والركائز ممتدة ومثبتة كاملة — تأكيد مقابل تجهيز الجدول')),
   radiusPick:inp.radiusPick||'',radiusSet:inp.radiusSet||'',chartCapacity:inp.chartCapacity||'',boomLength:inp.boomLength||'',nominalCapacity:inp.nominalCapacity||'',calibrationIssuer:inp.calibrationIssuer||'',calibrationExpiry:inp.calibrationExpiry||'',operatorLicenceSameType:inp.operatorLicenceSameType||'',chartReadBy:inp.chartReadBy||'',walkOutrigger:inp.walkOutrigger||'',walkBoomWeld:inp.walkBoomWeld||'',walkWireRope:inp.walkWireRope||'',walkHookLatch:inp.walkHookLatch||'',walkBrake:inp.walkBrake||'',
   ground:keep('ground',mark+(en?'Firm level ground, mats/cribbing under outriggers, no voids or buried services below — confirm on site':'أرضية صلبة مستوية وفرش تحت الركائز ولا فراغات أو مرافق مدفونة أسفلها — تأكيد ميداني')),
   windLimit:keep('windLimit',mark+(en?'From crane manufacturer chart for this configuration':'من جدول مصنع الرافعة لهذا التجهيز')),
   windActual:inp.windActual||'',
   powerLines:keep('powerLines',mark+(en?'Survey overhead lines; keep clearance per site procedure and stop if unsure':'مسح خطوط الكهرباء العلوية؛ الحفاظ على مسافة الأمان حسب إجراء الموقع والإيقاف عند الشك')),
   exclusion:keep('exclusion',en?'Barricaded exclusion zone covering load path and fall radius; nobody under load; tag lines used.':'منطقة استبعاد محاطة بحواجز تغطي مسار الحمل ونصف قطر السقوط؛ لا أحد تحت الحمل؛ استخدام حبال توجيه.'),
   liftDirector:inp.liftDirector||sm,operator:keep('operator',mark+(en?'Operator name and certificate':'اسم المشغل وشهادته')),
   rigger:keep('rigger',mark+(en?'Rigger name':'اسم الرافع')),signal:keep('signal',mark+(en?'Signal person name':'اسم موجه الإشارة')),
   communication:keep('communication',en?'Standard hand signals + radio channel agreed before lift; one signal person only.':'إشارات يد قياسية + قناة لاسلكي متفق عليها قبل الرفع؛ موجه إشارة واحد فقط.'),
   critical:keep('critical',verdictText+'\n'+(en?'Pre-lift checks: rigging inspection, load weight source verified, trial lift a few cm and hold, path clear, weather checked.':'فحوصات قبل الرفع: فحص ملحقات، التحقق من مصدر وزن الحمل، رفع تجريبي سنتيمترات والثبات، مسار خالٍ، فحص طقس.')),
   approval:inp.approval||'',
   rigging:[{item:mark+(en?'Slings/chains sized for load and angle — engineer confirms SWL':'أحزمة/سلاسل بمقاس الحمل وزاوية الرفع — المهندس يؤكد الحمولة الآمنة'),swl:mark+(en?'From accessory certificate':'من شهادة الملحق'),cert:mark+(en?'Inspection certificate number/date':'رقم شهادة الفحص وتاريخها')}]};}
 return Object.assign({},inp);}
function generateModuleData(modId,project,inputs,lang){
 const out=generateModuleDataInner(modId,project,inputs,lang)||{};
 const pattern=patternOf(project,inputs);
 if(!out.jurisdiction)out.jurisdiction=pattern;
 if(!out.authorityRef)out.authorityRef=authorityDefault(pattern,lang);
 if(!out.contractorName&&project&&project.contractor)out.contractorName=project.contractor;
 return out;}
function generateDocData(docId,project,inputs,lang){
 const en=lang==='en',p=project||{},inp=Object.assign({},inputs||{}),mark=GEN_MARK[en?'en':'ar'];
 const def=docById(docId);if(!def)return Object.assign({},inp);
 const name=p.name||mark+(en?'Project name':'اسم المشروع'),sm=p.safetyManager||'',
  today=new Date().toISOString().slice(0,10),pattern=patternOf(p,inp);
 const out=Object.assign({},inp);
 out.title=inp.title||name;out.site=inp.site||p.location||name;
 out.date=inp.date||today;out.responsible=inp.responsible||sm;
 out.jurisdiction=pattern;
 if(!out.authorityRef)out.authorityRef=authorityDefault(pattern,lang);
 const g=def.groups[0],f0=g.fields[0].id,f1=g.fields[1]?g.fields[1].id:null;
 const seedRows=def.seed?(def.seed[en?'en':'ar']||[]):null;
 if(seedRows&&seedRows.length){
  out.rows=seedRows.map(r=>{const row={};row[f0]=r[0];if(f1)row[f1]=mark+r[1];
   g.fields.forEach(f=>{if(f.id==='owner'&&sm)row.owner=sm;});return row;});
 }else if(def.blankRows){
  out.rows=Array.from({length:def.blankRows},()=>({}));
 }
 if(docId==='E1'){const sp=generateModuleData('safetyplan',p,{},lang);
  if(!out.body)out.body=sp.policy+'\n\n'+(en?'Signed: Top management / Safety manager — Date: ':'توقيع: الإدارة العليا / مدير السلامة — التاريخ: ')+today;
  if(!out.communication)out.communication=mark+(en?'Posted and briefed in Arabic and each worker language; confirm locations.':'معلنة وموعّاة بالعربية ولغة كل عامل؛ تأكيد الأماكن.');}
 if(docId==='E2'&&!out.body)out.body=en?
  'Purpose, scope, responsibilities, step-by-step method, hazards and controls, PPE, emergency/stop-work, records and review on change. The steps table below is the controlled method; confirm it against the site risk assessment before approval.':
  'الغرض والنطاق والمسؤوليات والطريقة خطوة بخطوة والمخاطر والضوابط ومهمات الوقاية والطوارئ وإيقاف العمل والسجلات والمراجعة عند التغيير. جدول الخطوات أدناه هو الطريقة المعتمدة؛ أكده مقابل تقييم مخاطر الموقع قبل الاعتماد.';
 if(docId==='E3'&&!out.body)out.body=en?
  'Golden rules below apply to everyone on site. Supervisors brief them in Arabic and each worker language and record attendance.':
  'القواعد الذهبية أدناه تنطبق على كل من في الموقع. المشرفون يوعّون بها بالعربية ولغة كل عامل ويسجلون الحضور.';
 if(docId==='E12'&&!out.summary)out.summary=en?
  'Month summary for '+name+': man-hours, incidents, near misses, inspections, actions closed on time, training, permits, top open risks and next-month focus. Figures come from site records — the app does not invent statistics.':
  'ملخص شهر '+name+': ساعات عمل وحوادث ووشيك وفحوصات وإجراءات مغلقة في الموعد وتدريب وتصاريح وأهم مخاطر مفتوحة وتركيز الشهر القادم. الأرقام من سجلات الموقع — البرنامج لا يخترع إحصاءات.';
 if(docId==='A3'&&p.type){/* keep category seeds; project hazards stay in risk module */}
 return normalizeDocData(def,out);}
function generateAll(project,lang){
 const out=[];const p=project||{};
 ['safetyplan','emergency','evacuation','risk'].forEach(id=>out.push({kind:'module',id,data:generateModuleData(id,p,{},lang)}));
 ['E1','E2','E3','E10','E12','A3'].forEach(id=>out.push({kind:'doc',id,data:generateDocData(id,p,{},lang)}));
 return out;}

return{MODULES,PROJECT_TYPES,projectTypeById,sortRelevant,moduleById,riskScore,riskBand,validateEntry,buildModuleReport,actionsFromEntry,drillStats,DOC_GROUPS,DOCUMENTS,docById,buildDocReport,inspectionScore,generateModuleData,generateDocData,generateAll,liftingCalc,craneGate,GEN_MARK,JURISDICTIONS,patternOf,authorityDefault,normalizeDocData};
});
/* documents library appended marker */
