/* HSEye Toolbox Talk — merged above E7 (owner approval 2026-12-31).
   Original general awareness summaries; engineer confirms current official
   text, site procedure and permit before operational reliance. */
(function(root,factory){const api=factory();if(typeof module!=='undefined'&&module.exports)module.exports=api;else root.HSEyeToolboxTalk=api;})(typeof self!=='undefined'?self:this,function(){
'use strict';
const T=(id,ar,en,hazardAr,hazardEn,controlsAr,controlsEn,ref)=>({id,title:{ar,en},hazard:{ar:hazardAr,en:hazardEn},controls:{ar:controlsAr,en:controlsEn},ref});
const TOPICS=[
T('office','سلامة المكتب والشاشات','Office and screen safety','جلوس خاطئ وإجهاد عين وتعثر كابلات','Poor posture, eye strain and trailing cables','ضبط ارتفاع الكرسي والشاشة، فواصل قصيرة، ترتيب الكابلات، ممرات خالية','Chair and screen height, short breaks, cable routing, clear walkways','OSHA computer workstations guidance'),
T('pneumatic','الأدوات الهوائية المضغوطة','Pneumatic tools','هواء مضغوط وخراطيم منفصلة وضوضاء','Compressed air, detached hoses and noise','فحص الخرطوم والوصلات، وصلات أمان ضد الارتداد، حماية عين وسمع، لا توجيه هواء للجسم أبدًا','Check hose and couplings, whip checks, eye and hearing protection, never point air at the body','OSHA 1910.242 / 1926.302'),
T('welding','اللحام والقطع','Welding and cutting','شرر وحريق ودخان وأشعة','Sparks, fire, fumes and radiation','تصريح أعمال ساخنة، مراقب حريق، تهوية، حاجز شرر، درجة عدسة صحيحة','Hot-work permit, fire watch, ventilation, welding screen, correct shade','OSHA 1910.252 / 1926.350'),
T('driving','القيادة الآمنة داخل وخارج الموقع','Safe driving on and off site','سرعة وتشتت وإرهاق','Speed, distraction and fatigue','حزام أمان، لا هاتف أثناء القيادة، خطة رحلة، فحص مركبة، راحة كافية','Seat belt, no phone while driving, journey plan, vehicle check, adequate rest','Site journey management; traffic rules'),
T('ppe','مهمات الوقاية الشخصية','Personal protective equipment','مهمة غير مناسبة أو تالفة','Wrong or damaged PPE','المهمة المناسبة للمهمة، فحص المقاس، تنظيف وحفظ، استبدال التالف','Right PPE for the task, fit check, clean and store, replace damaged items','OSHA 1910.132; Saudi Labour Law arts.122-124'),
T('permits','تصاريح العمل','Work permits','عمل بلا تصريح أو تصريح منتهٍ','Work without a permit or with an expired permit','تصريح ساري، نطاق واضح، عزل مكتمل، احترام الانتهاء، إغلاق صحيح','Valid permit, clear scope, isolations complete, respect expiry, proper close-out','ISO 45001 8.1; site permit procedure'),
T('height','العمل على ارتفاعات','Work at height','سقوط أشخاص وأدوات','Falling people and tools','درابزين أو حزام بنقطة تثبيت معتمدة، فحص قبل العمل، منطقة استبعاد أسفل العمل','Guardrails or harness with approved anchor, pre-use inspection, exclusion zone below','OSHA 1926.501'),
T('lifting','الرفع والتجهيز','Lifting and rigging','حمولة ساقطة وتجاوز قدرة','Dropped load and exceeding capacity','جدول أحمال عند نصف القطر وطول البوم الفعليين، ملحقات معتمدة، حبال توجيه، لا وقوف تحت الحمل','Load chart at actual radius and boom length, certified accessories, tag lines, never stand under a load','OSHA 1926.1400'),
T('confined','الأماكن المحصورة','Confined spaces','نقص أكسجين وغازات','Oxygen deficiency and gases','تصريح دخول، قياس غاز بشخص مؤهل، مراقب خارجي، خطة إنقاذ جاهزة','Entry permit, gas testing by a competent person, attendant outside, rescue plan ready','OSHA 1910.146'),
T('loto','العزل والقفل','Lockout and tagout','تشغيل مفاجئ وطاقة مخزنة','Unexpected start-up and stored energy','عزل، قفل وبطاقة، تفريغ طاقة مخزنة، تجربة تشغيل للتأكد من صفر طاقة','Isolate, lock and tag, release stored energy, try-start to prove zero energy','OSHA 1910.147'),
T('excavation','الحفريات','Excavations','انهيار جوانب ومرافق مدفونة','Side collapse and buried utilities','تدعيم أو ميل بقرار مهندس، سلم خروج، ردم بعيد عن الحافة، كشف مرافق قبل الحفر','Engineer-decided shoring or sloping, ladder access, spoil away from edge, utility scan before digging','OSHA 1926.651'),
T('electrical','السلامة الكهربائية','Electrical safety','صعق وقوس كهربائي','Electric shock and arc flash','شخص مؤهل فقط، أدوات معزولة، قاطع تسرب أرضي، لا كابلات تالفة','Competent person only, insulated tools, earth-leakage protection, no damaged cables','OSHA 1910.333'),
T('fire','الحريق والإخلاء','Fire and evacuation','دخان ومسارات مسدودة','Smoke and blocked escape routes','إنذار مبكر، طفاية مناسبة لنوع الحريق، نقطة تجمع معروفة، مخارج خالية دائمًا','Early alarm, extinguisher suited to fire type, known assembly point, exits always clear','OSHA 1910.157 / 1910.38'),
T('heat','الإجهاد الحراري','Heat stress','جفاف وضربة شمس','Dehydration and heat stroke','ماء وراحة وظل، مراقبة زميل، تدرج في التأقلم، إبلاغ فوري عن الأعراض','Water, rest and shade, buddy check, gradual acclimatisation, report symptoms at once','OSHA-NIOSH heat guidance'),
T('manual','المناولة اليدوية','Manual handling','إصابة ظهر وشد عضلي','Back injury and muscle strain','تقييم الحمل، رفع جماعي أو وسيلة ميكانيكية، ثني الركب، مسار خالٍ','Assess the load, team lift or mechanical aid, bend knees, clear route','ISO 11228 principles'),
T('chemicals','المواد الكيميائية وبطاقات السلامة','Chemicals and safety data sheets','تلامس واستنشاق وخلط خاطئ','Contact, inhalation and wrong mixing','قراءة بطاقة السلامة والملصق، تهوية، قفاز وحماية عين، فصل التخزين المتعارض','Read the safety data sheet and label, ventilation, gloves and eye protection, segregated storage','OSHA 1910.1200 HazCom'),
T('housekeeping','النظافة والترتيب','Housekeeping','تعثر وانزلاق وحريق','Trips, slips and fire','ممرات خالية، تخزين منظم، إزالة مخلفات، تنظيف الانسكاب فورًا','Clear walkways, organised storage, remove waste, clean spills at once','OSHA 1926.25'),
T('slips','الانزلاق والتعثر والسقوط','Slips, trips and falls','أسطح مبللة وعوائق','Wet surfaces and obstacles','إضاءة جيدة، حذاء مناسب، استخدام الدرابزين، إبلاغ عن العيوب','Good lighting, suitable footwear, use handrails, report defects','OSHA walking-working surfaces'),
T('handtools','الأدوات اليدوية والكهربائية','Hand and power tools','قطع وارتداد وغبار','Cuts, kickback and dust','فحص الحاجز، أداة مناسبة للعمل، فصل الكهرباء عند تغيير الشفرة','Inspect the guard, right tool for the job, disconnect to change a blade','OSHA 1910.242 / 1926.300'),
T('noise','الضوضاء والسمع','Noise and hearing','فقد سمع تدريجي','Gradual hearing loss','حماية سمع بمقاس صحيح، مسافة ووقت أقل، صيانة المعدات','Well-fitted hearing protection, less distance and time, maintain equipment','OSHA 1910.95'),
T('dust','الغبار والسيليكا','Dust and silica','مرض رئوي','Lung disease','طرق رطبة، تهوية، كمامة بفحص مقاس، لا كنس جاف','Wet methods, ventilation, fit-tested respirator, no dry sweeping','OSHA 1926.1153'),
T('emergency','الطوارئ والإسعافات الأولية','Emergency and first aid','تأخر استجابة','Delayed response','معرفة الإنذار والمسعف وجهاز الصدمات، إبلاغ فوري عن أي إصابة','Know the alarm, first aider and defibrillator, report every injury at once','ISO 45001 8.2'),
T('nearmiss','بلاغ الحوادث الوشيكة','Near-miss reporting','تكرار خطر بلا بلاغ','A hazard repeating without a report','إبلاغ بلا لوم، حق إيقاف العمل، مشاركة الدرس مع الفريق','Report without blame, stop-work authority, share the lesson with the team','ISO 45001 10.2'),
T('ergonomics','بيئة العمل والإجهاد العضلي','Ergonomics','وضعيات متكررة ومجهدة','Repetitive straining postures','ضبط محطة العمل، تدوير مهام، فواصل قصيرة، إبلاغ مبكر عن الألم','Adjust the workstation, rotate tasks, micro-breaks, report pain early','ISO 45001 8.1; ergonomics guidance')];
const byId=id=>TOPICS.find(t=>t.id===id)||null;
const clean=v=>String(v==null?'':v).trim();
function suggestTopic(recentIds,seed){
 const recent=(recentIds||[]).slice(-7);
 const pool=TOPICS.filter(t=>recent.indexOf(t.id)<0);
 const list=pool.length?pool:TOPICS;
 const n=Math.abs(parseInt(seed,10)||0);
 return list[n%list.length];
}
function brief(topic,lang){
 if(!topic)return '';
 const en=lang==='en',L=en?topic.hazard.en:topic.hazard.ar,C=en?topic.controls.en:topic.controls.ar;
 return (en?'Main hazard: ':'الخطر الأساسي: ')+L+'\n'+(en?'Five-minute talk points: ':'نقاط الحديث خمس دقائق: ')+C+'\n'+(en?'Reference: ':'المرجع: ')+topic.ref+(en?' — confirm the current official text.':' — تأكد من النص الرسمي الحالي.');
}
function applyTopic(data,id,lang){
 const topic=byId(id),d=Object.assign({},data||{});
 if(!topic)return d;
 const en=lang==='en';
 d.topicId=topic.id;
 d.topic=topic.title[en?'en':'ar']+' — '+topic.hazard[en?'en':'ar'];
 d.title=d.title&&clean(d.title)?d.title:topic.title[en?'en':'ar'];
 d.briefPoints=brief(topic,lang);
 d.teamQuestion=en?'What is the most dangerous step in today task, and what would stop us from working?':'ما أخطر خطوة في مهمة اليوم، وما الذي سيوقفنا عن العمل؟';
 return d;
}
/* Completion gate: presenter + site/task + topic + at least one attendee
   with name, signature and understood=yes. Draft saving stays allowed. */
function gate(data){
 const d=data||{},missing=[];
 if(!clean(d.presenter))missing.push('presenter');
 if(!clean(d.site))missing.push('site');
 if(!clean(d.topic)&&!clean(d.topicId))missing.push('topic');
 const rows=Array.isArray(d.rows)?d.rows:[];
 const signed=rows.some(r=>r&&clean(r.name)&&clean(r.signature)&&clean(r.understood)==='yes');
 if(!signed)missing.push('attendee');
 return{ok:missing.length===0,missing};
}
const MISSING={presenter:{ar:'المقدم',en:'presenter'},site:{ar:'الموقع / مهمة الوردية',en:'site / shift task'},topic:{ar:'الموضوع',en:'topic'},attendee:{ar:'حاضر واحد على الأقل بالاسم والتوقيع وإقرار الفهم',en:'at least one attendee with name, signature and understanding confirmed'}};
function missingText(missing,lang){return (missing||[]).map(k=>MISSING[k]?MISSING[k][lang==='en'?'en':'ar']:k).join(lang==='en'?', ':'، ');}
function followAction(data){
 const d=data||{};
 if(!clean(d.followAction)&&!clean(d.observation))return null;
 const desc=[clean(d.observation),clean(d.followAction)].filter(Boolean).join(' — ');
 return{description:desc,owner:clean(d.followOwner),due:clean(d.followDue)};
}
return{TOPICS,byId,suggestTopic,brief,applyTopic,gate,missingText,followAction};
});
