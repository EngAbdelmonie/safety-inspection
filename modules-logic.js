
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
 groups:[{id:'steps',label:{ar:'خطوات العمل',en:'Job steps'},fields:[F('step','الخطوة','Step'),F('hazard','المخاطر','Hazards','textarea'),F('controls','الضوابط','Controls','textarea'),F('owner','المسؤول','Owner')]}]},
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
     if(modId==='risk'){const a=riskScore(r.likelihood,r.severity),b=riskScore(r.resLikelihood,r.resSeverity);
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

return{MODULES,PROJECT_TYPES,projectTypeById,sortRelevant,moduleById,riskScore,riskBand,validateEntry,buildModuleReport,actionsFromEntry,drillStats,DOC_GROUPS,DOCUMENTS,docById,buildDocReport,inspectionScore};
});
/* documents library appended marker */
