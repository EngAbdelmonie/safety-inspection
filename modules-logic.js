
/* HSEye modules v7 — pure logic: risk, JSA, PTW, incident, emergency, evacuation, safety plan */
(function(root,factory){const api=factory();if(typeof module!=='undefined'&&module.exports)module.exports=api;else root.HSEyeModules=api;})(typeof self!=='undefined'?self:this,function(){
'use strict';
const F=(id,ar,en,type,opts)=>({id,label:{ar,en},type:type||'text',options:opts||null});
const OPT=(pairs)=>pairs.map(p=>({v:p[0],label:{ar:p[1],en:p[2]}}));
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
 F('radiusPick','نصف قطر الالتقاط (م)','Pick radius (m)','number'),F('radiusSet','نصف قطر الوضع (م)','Set radius (m)','number'),
 F('chartCapacity','سعة جدول الأحمال عند أكبر نصف قطر (طن)','Load-chart capacity at max radius (t)','number'),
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
       if(a!=null)L.push('   '+(en?'Initial risk: ':'الخطورة قبل الضوابط: ')+a+' ('+riskBand(a,lang)+')');
       if(b!=null)L.push('   '+(en?'Residual risk: ':'الخطورة المتبقية: ')+b+' ('+riskBand(b,lang)+')');}
   });}
 if(modId==='lifting'){const total=(parseFloat(data.loadWeight)||0)+(parseFloat(data.riggingWeight)||0);
   const cap=parseFloat(data.chartCapacity);
   if(total&&cap)L.push((en?'Total load / chart capacity: ':'الحمل الكلي / سعة الجدول: ')+total+' / '+cap+' = '+Math.round(total/cap*100)+'%');}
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
function doc(id,group,ar,en,extra){return{id,group,title:{ar,en},
 fields:[F('title','العنوان / الموضوع','Title / subject'),F('site','الموقع','Site'),F('date','التاريخ','Date','date'),F('responsible','المسؤول','Responsible')].concat(extra||[]),
 groups:[{id:'rows',label:{ar:'البنود / السجلات',en:'Items / records'},fields:[F('item','البند','Item'),F('detail','التفاصيل / النتيجة','Details / result','textarea'),F('owner','المسؤول','Owner'),F('due','الموعد','Due date','date')]}]};}
const DOCUMENTS=[
 doc('A1','A','نموذج تقييم المخاطر','Risk assessment form'),doc('A2','A','تحليل سلامة العمل JSA','Job safety analysis'),
 doc('A3','A','سجل المخاطر الرئيسي','Master risk register'),
 doc('B1','B','تصريح العمل العام','General work permit'),doc('B1R','B','سجل تصاريح العمل','Permit register'),
 doc('B2','B','تصريح العمل الساخن','Hot work permit'),doc('B3','B','تصريح دخول الأماكن المحصورة','Confined-space entry permit'),
 doc('B4','B','تصريح العمل على ارتفاعات','Work-at-height permit'),doc('B5','B','تصريح أعمال الحفريات','Excavation permit'),
 doc('B6','B','تصريح العزل والقفل LOTO','LOTO isolation permit'),doc('B7','B','تصريح أعمال الرفع وخطة الرفع','Lifting permit and lift plan'),
 doc('C1','C','قائمة فحص تفتيش سلامة الموقع','Site safety inspection checklist'),doc('C2','C','قائمة فحص السقالات','Scaffold checklist'),
 doc('C3','C','قائمة فحص المعدات الثقيلة والمركبات','Heavy equipment and vehicle checklist'),doc('C4','C','قائمة فحص معدات الوقاية الشخصية','PPE checklist'),
 doc('D1','D','بلاغ حادث وشيك','Near-miss report'),doc('D2','D','تقرير حادث وإصابة','Incident and injury report'),
 doc('D3','D','تحقيق الحوادث وتحليل الأسباب','Incident investigation and cause analysis'),doc('D4','D','سجل الحوادث والإحصاءات','Incident register and statistics'),
 doc('E1','E','سياسة السلامة والصحة المهنية','Occupational safety and health policy',[F('body','نص السياسة','Policy text','textarea')]),
 doc('E2','E','إجراء عمل آمن','Safe work procedure',[F('body','خطوات الإجراء','Procedure steps','textarea')]),
 doc('E3','E','تعليمات سلامة','Safety instruction',[F('body','التعليمات','Instructions','textarea')]),
 doc('E4','E','سجل تدريب سلامة','Safety training record',[F('trainer','المدرب','Trainer'),F('topic','موضوع التدريب','Training topic')]),
 doc('E5','E','كشف حضور اجتماع / توعية','Attendance sheet',[F('topic','الموضوع','Topic')]),
 doc('E6','E','محضر اجتماع سلامة','Safety meeting minutes',[F('attendees','الحضور','Attendees','textarea'),F('decisions','القرارات','Decisions','textarea')]),
 doc('E7','E','اجتماع سلامة قصير Toolbox Talk','Toolbox talk',[F('topic','الموضوع','Topic'),F('attendees','الحضور','Attendees','textarea')]),
 doc('E8','E','سجل صرف مهمات وقاية PPE','PPE issue register'),
 doc('E9','E','سجل فحص معدات وأدوات','Equipment and tool inspection register'),
 doc('E10','E','خطة تدريب سنوية','Annual training plan'),
 doc('E11','E','سجل ملاحظات ومخالفات السلامة','Safety observations and violations register'),
 doc('E12','E','تقرير سلامة شهري','Monthly safety report',[F('summary','الملخص والمؤشرات','Summary and indicators','textarea')])
];
function docById(id){return DOCUMENTS.find(d=>d.id===id)||null;}
function buildDocReport(id,data,lang,meta){const d=docById(id);if(!d)return '';
 const fake={title:d.title,fields:d.fields,groups:d.groups};
 const en=lang==='en';data=data||{};meta=meta||{};const L=[];
 L.push((en?'HSEye — ':'عين السلامة HSEye — ')+d.id+' '+d.title[en?'en':'ar']);
 if(meta.savedAt)L.push((en?'Saved: ':'حُفظ: ')+meta.savedAt);L.push('');
 for(const f of d.fields){const v=data[f.id];if(v==null||String(v).trim()==='')continue;L.push(fieldLabel(f,lang)+': '+v);}
 for(const g of d.groups){const rows=(data[g.id]||[]).filter(r=>Object.values(r).some(v=>String(v||'').trim()!==''));
  if(!rows.length)continue;L.push('');L.push('— '+g.label[en?'en':'ar']+' —');
  rows.forEach((r,i)=>{L.push((i+1)+'.');for(const f of g.fields){const v=r[f.id];if(v==null||String(v).trim()==='')continue;L.push('   '+fieldLabel(f,lang)+': '+v);}});}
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
 cap=parseFloat(inp.chartCapacity)||0,total=Math.round((load+rig)*100)/100;
 const util=cap?Math.round(total/cap*1000)/10:null;
 const margin=cap?Math.round((cap-total)*100)/100:null;
 let verdict='unknown';if(util!=null)verdict=util>100?'over':util>=90?'high':util>=75?'elevated':'normal';
 return{load,rigging:rig,total,capacity:cap,utilization:util,margin,verdict};}
function generateModuleData(modId,project,inputs,lang){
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
  const verdictText=c.utilization==null?mark+(en?'Enter load, rigging and chart capacity to calculate utilization':'أدخل الحمل والملحقات وسعة الجدول لحساب نسبة الاستغلال'):
   c.verdict==='over'?(en?'⛔ Total load EXCEEDS chart capacity ('+c.utilization+'%). DO NOT LIFT — larger crane or smaller radius required.':'⛔ الحمل الكلي يتجاوز سعة الجدول ('+c.utilization+'٪). لا ترفع — يلزم رافعة أكبر أو نصف قطر أصغر.'):
   c.verdict==='high'?(en?'⚠ Utilization '+c.utilization+'% — very high margin risk; treat as critical lift, engineer approval mandatory.':'⚠ نسبة الاستغلال '+c.utilization+'٪ — هامش ضيق جدًا؛ يعامل كرفع حرج واعتماد المهندس إلزامي.'):
   c.verdict==='elevated'?(en?'Utilization '+c.utilization+'% — elevated; extra supervision and trial lift recommended.':'نسبة الاستغلال '+c.utilization+'٪ — مرتفعة؛ ينصح بإشراف إضافي ورفع تجريبي.'):
   (en?'Utilization '+c.utilization+'% of chart capacity; margin '+c.margin+' t.':'نسبة الاستغلال '+c.utilization+'٪ من سعة الجدول؛ الهامش '+c.margin+' طن.');
  return{load:keep('load',mark+(en?'Load description':'وصف الحمل')),loadWeight:inp.loadWeight||'',riggingWeight:inp.riggingWeight||'',
   crane:keep('crane',mark+(en?'Crane type/model/serial':'نوع الرافعة وموديلها ورقمها')),
   config:keep('config',mark+(en?'Boom length, counterweight, outriggers fully extended and pinned — confirm against chart configuration':'طول الذراع والثقل الموازن والركائز ممتدة ومثبتة كاملة — تأكيد مقابل تجهيز الجدول')),
   radiusPick:inp.radiusPick||'',radiusSet:inp.radiusSet||'',chartCapacity:inp.chartCapacity||'',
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
function generateDocData(docId,project,inputs,lang){
 const en=lang==='en',p=project||{},inp=Object.assign({},inputs||{}),mark=GEN_MARK[en?'en':'ar'];
 const name=p.name||mark+(en?'Project name':'اسم المشروع'),sm=p.safetyManager||'',today=new Date().toISOString().slice(0,10);
 const base={title:inp.title||name,site:p.location||name,date:inp.date||today,responsible:sm,rows:[]};
 if(docId==='E1'){const sp=generateModuleData('safetyplan',p,{},lang);return Object.assign(base,{body:sp.policy+'\n\n'+(en?'Signed: Project manager / Safety manager — Date: ':'توقيع: مدير المشروع / مدير السلامة — التاريخ: ')+today});}
 if(docId==='E2')return Object.assign(base,{title:inp.title||(en?'Safe work procedure — permit to work':'إجراء عمل آمن — تصريح العمل'),
  body:inp.body||(en?'1) Identify high-risk work requiring permit (hot, confined, height, electrical, excavation, lifting).\n2) Receiver requests permit with risk assessment/JSA attached.\n3) Issuer verifies controls, isolations and gas tests on site before signing.\n4) Work only within permit validity; suspend on alarm or condition change.\n5) Close permit after area left safe; file and review weekly.':
   '١) تحديد الأعمال الخطرة التي تحتاج تصريحًا (ساخن، مغلقة، ارتفاعات، كهرباء، حفر، رفع).\n٢) المستلم يطلب التصريح مرفقًا تقييم المخاطر/تحليل العمل.\n٣) المصدر يتحقق ميدانيًا من الضوابط والعزل وقياسات الغاز قبل التوقيع.\n٤) العمل داخل صلاحية التصريح فقط؛ إيقاف عند إنذار أو تغير ظروف.\n٥) إغلاق التصريح بعد ترك المنطقة آمنة؛ حفظ ومراجعة أسبوعية.')});
 if(docId==='E3')return Object.assign(base,{body:inp.body||(en?'Golden rules: helmet and safety shoes always; no height work without fall protection; no confined-space entry without permit and gas test; never stand under a load; isolate before maintenance; report injuries and near misses same shift; keep exits clear.':
   'القواعد الذهبية: خوذة وحذاء سلامة دائمًا؛ لا ارتفاعات بلا حماية سقوط؛ لا أماكن مغلقة بلا تصريح وقياس غاز؛ لا وقوف تحت حمل أبدًا؛ عزل قبل الصيانة؛ إبلاغ عن الإصابات والوشيك في نفس الوردية؛ مخارج خالية دائمًا.')});
 if(docId==='E10')return Object.assign(base,{rows:(en?
   [['Induction','All new workers before starting',sm,''],['Work at height','Scaffold/platform teams',sm,''],['Lifting and rigging','Riggers, signal persons, operators',sm,''],['Confined space + rescue','Entry teams',sm,''],['LOTO','Maintenance and electricians',sm,''],['Fire and evacuation drill','All workers',sm,''],['First aid','Appointed first aiders',sm,'']]:
   [['توعية بداية','كل عامل جديد قبل البدء',sm,''],['عمل على ارتفاعات','فرق السقالات والمنصات',sm,''],['رفع وتجهيز أحمال','رافعون وموجهون ومشغلون',sm,''],['أماكن مغلقة وإنقاذ','فرق الدخول',sm,''],['عزل وقفل','صيانة وكهربائيون',sm,''],['حريق وتدريب إخلاء','كل العمال',sm,''],['إسعافات أولية','مسعفون معينون',sm,'']])
   .map(r=>({item:r[0],detail:mark+r[1],owner:r[2],due:r[3]}))});
 if(docId==='E12')return Object.assign(base,{summary:inp.summary||(en?
   'Month summary for '+name+': man-hours, incidents, near misses, inspections done, actions closed on time, training completed, top open risks and next-month focus. Figures entered by safety manager from site records — app does not invent statistics.':
   'ملخص شهر '+name+': ساعات عمل وحوادث ووشيك وفحوصات منجزة وإجراءات مغلقة في الموعد وتدريب مكتمل وأهم المخاطر المفتوحة وتركيز الشهر القادم. الأرقام يدخلها مدير السلامة من سجلات الموقع — البرنامج لا يخترع إحصاءات.'),
  rows:generateModuleData('safetyplan',p,{},lang).kpis.map(k=>({item:k.kpi,detail:(en?'Target: ':'المستهدف: ')+k.target,owner:k.owner,due:''}))});
 if(docId==='A3')return Object.assign(base,{rows:genHazards(p.type||'construction',lang,sm).map(h=>({item:h.hazard,detail:h.controls,owner:h.owner,due:''}))});
 /* generic library docs: ready rows from project-type hazards */
 return Object.assign(base,{rows:genHazards(p.type||'construction',lang,sm).slice(0,4).map(h=>({item:h.hazard,detail:h.controls,owner:h.owner,due:''}))});}
function generateAll(project,lang){
 const out=[];const p=project||{};
 ['safetyplan','emergency','evacuation','risk'].forEach(id=>out.push({kind:'module',id,data:generateModuleData(id,p,{},lang)}));
 ['E1','E2','E3','E10','E12','A3'].forEach(id=>out.push({kind:'doc',id,data:generateDocData(id,p,{},lang)}));
 return out;}

return{MODULES,PROJECT_TYPES,projectTypeById,sortRelevant,moduleById,riskScore,riskBand,validateEntry,buildModuleReport,actionsFromEntry,drillStats,DOC_GROUPS,DOCUMENTS,docById,buildDocReport,inspectionScore,generateModuleData,generateDocData,generateAll,liftingCalc,GEN_MARK};
});
/* documents library appended marker */
