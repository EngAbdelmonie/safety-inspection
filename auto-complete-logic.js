/* HSEye auto-complete: engineer types work/hazard in few words; app drafts
   causes, exposed people, controls, PPE, owner, due, likelihood, severity,
   score and risk %. Editable suggestions; no invented readings/limits/names. */
(function(root,factory){const api=factory();if(typeof module!=='undefined'&&module.exports)module.exports=api;else root.HSEyeAutoComplete=api;})(typeof self!=='undefined'?self:this,function(){
'use strict';
const clean=s=>String(s==null?'':s).trim();
const norm=s=>clean(s).toLowerCase().replace(/[إأآ]/g,'ا').replace(/ة/g,'ه').replace(/ى/g,'ي');
const MARK={ar:'⚠ مقترح تلقائيًا — أكّده ميدانيًا: ',en:'[Auto-suggested — confirm on site] '};
/* id,keys,hazard,causes,who,existing,additional,ppe,owner,L,S,resL,resS,hier,dueDays */
const F=[
['height','سقال ارتفاع سطح حافه درابزين سلم منصه scaffold height roof edge ladder platform','السقوط من ارتفاع','حاجز غير مكتمل أو نقطة ربط غير معتمدة أو سطح/سلم غير آمن أو رياح','العمال على الارتفاع ومن أسفلهم','فحص وسيلة الوصول وبطاقة حالة السقالة','استكمال الدرابزين وألواح القدم، نقاط ربط معتمدة، فحص قبل الصعود، إيقاف عند رياح غير آمنة بقرار المهندس','خوذة بحزام ذقن وحزام أمان كامل وحذاء سلامة','مشرف العمل على الارتفاع',4,5,2,5,'engineering',1],
['falling','سقوط اجسام ادوات مواد اعلى falling objects dropped tools overhead','سقوط أجسام أو أدوات من أعلى','أدوات/مواد سائبة قرب الحافة وغياب منطقة استبعاد','العمال والمارة أسفل العمل','حواجز ولافتات تحذير','منطقة استبعاد مراقبة، ربط الأدوات، حاويات مغلقة، شبك/ألواح حماية عند الحاجة','خوذة وحذاء سلامة وملابس عاكسة','مشرف المنطقة',3,5,1,5,'engineering',1],
['lifting','رفع رافعه ونش حمل حموله crane lifting load hoist rigging','سقوط الحمل أو انقلاب الرافعة','وزن/نصف قطر غير مؤكد أو ملحقات تالفة أو أرضية ضعيفة أو رياح أو مرور فوق أشخاص','فريق الرفع ومن حوله','فحص الرافعة والملحقات وشهاداتها','خطة رفع معتمدة، تأكيد الوزن من مصدره وسعة جدول المصنع عند طول البوم ونصف القطر الفعليين لا السعة الاسمية، ثلاث ورقات (معايرة مستقلة سارية ورخصة مشغّل على نفس النوع وجدول مقروء) ولفة فحص دعامات ولحام وواير وخطاف وفرامل، منطقة استبعاد، رافع وموجّه مؤهلان، رفع تجريبي','خوذة وملابس عاكسة وقفازات وحذاء سلامة','مدير الرفع',3,5,1,5,'engineering',1],
['excavation','حفر خندق تربه انهيار مرافق excavation trench soil collapse utilities','انهيار جوانب الحفر أو ضرب مرافق مدفونة','تربة غير مدعمة أو مياه أو أحمال قرب الحافة أو مرافق غير مكشوفة','عمال الحفر ومن قرب الحافة','تصريح حفر وكشف مرافق','تدعيم/ميل بقرار مهندس مختص، فحص يومي وبعد المطر، حواجز وسلالم خروج، إبعاد الأحمال عن الحافة','خوذة وملابس عاكسة وحذاء سلامة','مشرف الحفريات',3,5,1,5,'engineering',1],
['confined','اماكن محصوره مغلقه خزان دخول اكسجين confined space tank entry oxygen','نقص أكسجين أو غازات سامة/قابلة للاشتعال في مكان محصور','تهوية ضعيفة أو غازات متراكمة أو غمر أو طاقة غير معزولة','الداخلون والمراقب وفريق الإنقاذ','تصريح دخول وقياس غاز قبل الدخول','قياس مستمر بجهاز معاير وحدود إجراء الموقع، تهوية، مراقب خارجي، عزل LOTO، إنقاذ مجرب بدون دخول أولًا','كاشف غاز وحزام ووسيلة إنقاذ وجهاز تنفس حسب التقييم','مشرف الدخول',2,5,1,5,'engineering',1],
['hotwork','لحام قطع ساخن شرر نار hot work welding cutting spark','حريق أو حروق من العمل الساخن','شرر يصل لقابل للاشتعال أو غازات أو أسطوانات غير مؤمنة','فريق اللحام والمجاورون','تصريح عمل ساخن وطفايات قريبة','مراقب حريق، إبعاد/تغطية القابل للاشتعال، قياس غاز عند الحاجة، فحص بعد الانتهاء حسب الإجراء','خوذة وقناع لحام وقفازات وملابس مقاومة حريق','مشرف العمل الساخن',3,5,1,5,'engineering',1],
['electrical','كهرباء صعق كابل عزل قفل طاقه electrical shock cable loto arc','صعق أو قوس كهربائي أو طاقة مخزنة','عزل ناقص أو كابل تالف أو إعادة تشغيل أثناء الصيانة أو خطوط حية','الكهربائيون وفنيو الصيانة والقريبون','عزل وقفل LOTO','اختبار صفر طاقة، أقفال شخصية وبطاقات، أدوات معزولة، مسافات أمان حسب الإجراء، تصريح عمل','قفازات عازلة للجهد وحماية عين وملابس قوس حسب التقييم','مسؤول العزل الكهربائي',3,5,1,5,'engineering',1],
['machinery','ماكينه اله اجزاء متحركه دوران machinery machine rotating guard','تشابك أو قطع من أجزاء متحركة','حواجز منزوعة أو تشغيل أثناء التنظيف/الصيانة أو ملابس سائبة','المشغلون وفنيو الصيانة','حواجز حماية وإيقاف طوارئ','عزل وقفل وتفريغ طاقة قبل التدخل، إعادة الحواجز قبل التشغيل، مشغلون مدربون ومصرحون','حماية عين وقفازات مناسبة وحذاء سلامة','مشرف الصيانة',3,5,1,5,'engineering',1],
['chemical','كيميائي ماده تسرب ابخره حمض chemical spill vapour acid','تعرض كيميائي أو تسرب مادة خطرة','تخزين غير متوافق أو عبوة تالفة أو تهوية ضعيفة أو خلط مواد','عمال المناولة والتخزين والقريبون','بطاقة SDS وتسمية العبوات','تخزين متوافق واحتواء ثانوي، تهوية، عدة تسرب، تدريب SDS، فصل المؤكسدات عن القابل للاشتعال','قفازات ونظارات كيميائية وقناع حسب SDS','مسؤول المواد الكيميائية',3,4,1,4,'engineering',3],
['fire','حريق طفايه مخرج دخان fire extinguisher exit smoke','حريق وانتشار دخان وصعوبة إخلاء','قابل للاشتعال ومخارج مسدودة وطفايات/إنذار غير مفحوص','كل شاغلي الموقع','طفايات ومخارج معلنة','مخارج خالية دائمًا، فحص طفايات وإنذار، فصل القابل للاشتعال، تدريب إخلاء وعدّ أفراد','حسب خطة الطوارئ','منسق الطوارئ',2,5,1,5,'engineering',3],
['heat','حراره شمس اجهاد حراري heat stress sun dehydration','إجهاد حراري وجفاف','حرارة عالية وعمل بدني طويل وقلة ماء/ظل/راحة','العمال في الخارج','ماء شرب وظل','راحات وظل وماء بارد مجدولة، مراقبة علامات الإجهاد، تأقلم الجدد، تعديل/إيقاف بقرار المهندس عند الخطر','غطاء رأس وملابس خفيفة وواقي شمس','مشرف الموقع',4,3,2,3,'administrative',1],
['noise','ضوضاء صوت اهتزاز noise vibration hearing','فقدان سمع من الضوضاء أو أذى اهتزاز','معدات صاخبة وتعرض طويل دون قياس/حماية','المشغلون والقريبون','صيانة المعدات','قياس تعرض معاير، ضوابط هندسية/عزل مصدر، تدوير مهام، حماية سمع مناسبة','سدادات/سماعات حماية سمع','مهندس السلامة',4,3,2,3,'engineering',7],
['dust','غبار سيليكا خرسانه طحن dust silica concrete grinding','استنشاق غبار ضار ومنه السيليكا','قطع/طحن جاف وتهوية ضعيفة وكنس جاف','عمال القطع والقريبون','قناع غبار','قطع رطب أو شفط موضعي، عزل منطقة، تنظيف رطب/شفط، قناع مناسب واختبار ملاءمة','قناع تنفس للغبار وحماية عين','مشرف العمل',4,4,2,4,'engineering',3],
['vehicle','مركبه شاحنه شوكيه دهس حركه forklift vehicle truck traffic','دهس أو اصطدام بمركبة/معدة متحركة','نقاط عمياء ومسارات مشتركة وسرعة وغياب مراقب','المشاة والسائقون والعمال حول المعدات','ملابس عاكسة وحدود سرعة داخلية','فصل مسارات المشاة بحواجز، مراقب حركة، إنذار رجوع، سائقون مرخصون ومعدات مفحوصة','ملابس عاكسة وخوذة وحذاء سلامة','مشرف الحركة',3,5,1,5,'engineering',1],
['manual','مناوله يدويه ظهر احمال manual handling back','إصابة ظهر/عضلات من المناولة اليدوية','أحمال ثقيلة أو وضعية خاطئة أو تكرار ومسافة','عمال التحميل والمناولة','تدريب رفع آمن','مناولة ميكانيكية، تقسيم أحمال، تقريب التسليم، عمل جماعي للثقيل','قفازات وحذاء سلامة','مشرف المناولة',4,3,2,3,'engineering',7],
['slip','تعثر انزلاق ارضيه فوضى slip trip housekeeping floor','تعثر وانزلاق وسقوط على نفس المستوى','أرضية مبللة/غير مستوية وكابلات ومواد بالممرات وإضاءة ضعيفة','كل العمال والزوار','تنظيف دوري','نظافة مستمرة، مسارات خالية محددة، تغطية كابلات، إضاءة كافية، إصلاح أرضية','حذاء سلامة مانع انزلاق','مشرف المنطقة',4,3,2,3,'engineering',3],
['biological','بيولوجي عدوى صرف نفايات biological infection sewage','تعرض بيولوجي وعدوى','صرف/نفايات ملوثة وجروح مكشوفة ونظافة يدين ضعيفة','عمال الصرف والنظافة والصيانة','قفازات ونظافة يدين','عزل تلوث وتطهير وتغطية جروح وتطعيم/فحص بتقييم طبي مهني وتخلص آمن','قفازات وحماية عين وملابس واقية','مشرف الموقع',3,4,1,4,'engineering',7],
['pressure','ضغط اسطوانه مضغوط pressure cylinder compressed','تحرر طاقة ضغط أو سقوط أسطوانة','أسطوانة غير مثبتة أو صمام/خرطوم تالف','عمال المناولة والقريبون','تثبيت الأسطوانات عموديًا','سلاسل تثبيت وأغطية صمامات وفحص خراطيم وفصل غازات متعارضة وتخزين مظلل مهوى','قفازات وحماية عين وحذاء سلامة','مسؤول الأسطوانات',2,5,1,5,'engineering',3],
['demolition','هدم ازاله تفكيك demolition dismantling','انهيار غير متحكم فيه أثناء الهدم/التفكيك','تسلسل غير مدروس وعناصر مجهولة ومرافق حية','فريق الهدم والمجاورون والجمهور','خطة هدم وتصاريح','مسح إنشائي ومرافق، تسلسل مكتوب ونقاط توقيع، منطقة استبعاد، إيقاف عند تغير الحالة','خوذة وحماية عين وقناع غبار وحذاء سلامة','مهندس الهدم',3,5,1,5,'engineering',1],
['public','جمهور ماره سور خارجي public hoarding pedestrians','إصابة جمهور/مارة خارج حدود العمل','سور ناقص أو مواد/أحمال قرب الحد أو سقوط خارج الموقع','المارة والجيران ومستخدمو الطريق','سور ولافتات','سور متصل مفحوص، استبعاد خارجي بتصريح الجهة عند الحاجة، حماية سقوط أجسام، فحص يومي للحدود','ملابس عاكسة للمراقبين','مشرف الحدود الخارجية',2,5,1,5,'engineering',1]];
const EN={height:'Fall from height',falling:'Falling objects/tools',lifting:'Dropped load/crane overturn',excavation:'Excavation collapse/utility strike',confined:'Oxygen deficiency/toxic gas in confined space',hotwork:'Fire/burns from hot work',electrical:'Electric shock/arc/stored energy',machinery:'Entanglement/cutting by moving parts',chemical:'Chemical exposure/spill',fire:'Fire/smoke/difficult evacuation',heat:'Heat stress/dehydration',noise:'Hearing loss/vibration harm',dust:'Harmful dust incl. silica',vehicle:'Struck by vehicle/mobile plant',manual:'Back/muscle injury',slip:'Slips/trips/same-level falls',biological:'Biological exposure/infection',pressure:'Pressure release/cylinder fall',demolition:'Uncontrolled collapse',public:'Public injury outside boundary'};
function riskPercent(l,s){l=+l;s=+s;return(l>=1&&l<=5&&s>=1&&s<=5)?Math.round(l*s/25*100):null;}
function band(n,lang){if(n==null)return lang==='en'?'Not scored':'غير مقيّم';return n<=4?(lang==='en'?'Low':'منخفض'):n<=9?(lang==='en'?'Medium':'متوسط'):n<=16?(lang==='en'?'High':'عالٍ'):(lang==='en'?'Extreme':'قصوى');}
function matchFamilies(text){const n=norm(text);if(!n)return[];
 return F.map(f=>({f,hit:f[1].split(' ').filter(k=>k.length>2&&n.includes(norm(k))).length})).filter(x=>x.hit).sort((a,b)=>b.hit-a.hit).map(x=>x.f);}
function suggest(text,lang){const en=lang==='en',f=matchFamilies(text)[0];
 if(!f)return{family:'generic',hazard:clean(text)||(en?'Task hazard':'خطر المهمة'),
  causes:MARK[en?'en':'ar']+(en?'How could harm occur in this exact task/place?':'كيف يحدث الضرر في هذه المهمة والمكان بالضبط؟'),
  who:en?'Task workers and nearby people':'عمال المهمة والقريبون',existing:en?'Supervision/briefing/housekeeping — confirm actually in place':'إشراف وتوعية ونظافة — تأكيد الموجود فعليًا',
  additional:en?'Hierarchy of controls for this task, inspect before start, stop if conditions change':'هرم ضوابط لهذه المهمة وفحص قبل البدء وإيقاف عند تغير الظروف',
  ppe:en?'Helmet, safety shoes + task PPE':'خوذة وحذاء سلامة + مهمات المهمة',owner:en?'Task supervisor':'مشرف المهمة',
  likelihood:3,severity:3,resLikelihood:2,resSeverity:3,hierarchy:'engineering',dueDays:3};
 return{family:f[0],hazard:en?EN[f[0]]:f[2],
  causes:en?'How harm may occur in this task/place — confirm exact causes on site':f[3],
  who:en?'Task workers and nearby people (confirm names/groups)':f[4],
  existing:en?'Existing controls actually in place — confirm on site':f[5]+' — تأكيد الموجود فعليًا ميدانيًا',
  additional:en?'Hierarchy-of-controls measures for this hazard, inspected before start; stop if conditions change':f[6],
  ppe:en?'Helmet, safety shoes + task-specific PPE confirmed by engineer':f[7],
  owner:en?'Responsible supervisor (add name)':f[8],likelihood:f[9],severity:f[10],resLikelihood:f[11],resSeverity:f[12],hierarchy:f[13],dueDays:f[14]};}
const dueDate=(days,from)=>{const d=new Date(from||Date.now());d.setDate(d.getDate()+(days==null?3:days));return d.toISOString().slice(0,10);};
function hazardRow(text,lang,o){o=o||{};const s=suggest(text,lang);
 return{hazard:s.hazard,causes:s.causes,who:s.who,existing:s.existing,likelihood:s.likelihood,severity:s.severity,
 additional:s.additional,controls:s.existing+'؛ '+s.additional,action:s.additional,hierarchy:s.hierarchy,
 owner:o.owner||s.owner,due:dueDate(s.dueDays,o.from),resLikelihood:s.resLikelihood,resSeverity:s.resSeverity,ppe:s.ppe};}
function hazardsForWork(work,lang,o){o=o||{};const fams=matchFamilies(work),ids=new Set(fams.map(f=>f[0]));
 const rows=(fams.length?fams.slice(0,6):[null]).map(f=>hazardRow(f?f[2]+' '+f[1]:work,lang,o));
 if(ids.has('height')&&!ids.has('falling'))rows.push(hazardRow('سقوط أجسام من أعلى',lang,o));
 if(ids.has('hotwork')&&!ids.has('fire'))rows.push(hazardRow('حريق ومخارج',lang,o));
 if(ids.has('lifting')&&!ids.has('vehicle'))rows.push(hazardRow('مركبة دهس حركة',lang,o));
 if(!ids.has('heat')&&/خارج|سطح|طريق|موقع|outdoor|roof|road|site/i.test(clean(work)))rows.push(hazardRow('اجهاد حراري شمس',lang,o));
 return rows;}
const fill=(o,k,v)=>{if(o&&!clean(o[k])&&clean(v))o[k]=v;};
function completeAssessment(a,lang,o){o=o||{};a=Object.assign({},a||{});const en=lang==='en',today=o.today||new Date().toISOString().slice(0,10);
 fill(a,'date',today);if(!clean(a.reviewDate)){const d=new Date(today);d.setMonth(d.getMonth()+6);a.reviewDate=d.toISOString().slice(0,10);}
 fill(a,'team',en?'Task workers, supervisor, safety engineer — add names':'عمال المهمة والمشرف ومهندس السلامة — أضف الأسماء');
 let rows=(a.hazards||[]).filter(h=>h&&Object.values(h).some(v=>clean(v)));
 if(!rows.length&&clean(a.activity))rows=hazardsForWork(a.activity,lang,{from:today,owner:o.owner});
 a.hazards=rows.map(h=>{const s=suggest((h.hazard||'')+' '+(a.activity||''),lang),r=Object.assign({},h);
  fill(r,'hazard',s.hazard);fill(r,'causes',s.causes);fill(r,'who',s.who);fill(r,'existing',s.existing);
  if(!clean(r.likelihood))r.likelihood=s.likelihood;if(!clean(r.severity))r.severity=s.severity;
  fill(r,'additional',s.additional);fill(r,'hierarchy',s.hierarchy);fill(r,'owner',o.owner||s.owner);
  fill(r,'due',dueDate(s.dueDays,today));if(!clean(r.resLikelihood))r.resLikelihood=s.resLikelihood;
  if(!clean(r.resSeverity))r.resSeverity=s.resSeverity;return r;});return a;}
function jsaSteps(job,lang,o){o=o||{};const en=lang==='en',main=hazardsForWork(job,lang,o)[0]||hazardRow(job,lang,o);
 const steps=en?[['Prepare and brief team','Unclear scope/untrained worker/wrong permits','Toolbox talk; check competence, permits, tools, PPE'],
 ['Set up work area','Trips, falling objects, unauthorised entry','Barriers/exclusion, housekeeping, clear access/emergency route'],
 ['Execute: '+clean(job),main.hazard+' — '+main.causes,main.additional],
 ['Inspect during work','Conditions change/controls removed/weather','Supervisor checks; stop and re-brief if conditions change'],
 ['Finish, clean, hand over','Left-over hazards/waste/energised equipment','Clean, remove isolations by procedure, report completion/defects']]
 :[['تجهيز وتوعية الفريق','نطاق غير واضح/عامل غير مدرب/تصاريح خاطئة','اجتماع سلامة وفحص كفاءة وتصاريح وأدوات ومهمات وقاية'],
 ['تجهيز منطقة العمل','تعثر وسقوط أجسام ودخول غير مصرح','حواجز/استبعاد ونظافة ومسار وصول وطوارئ خالٍ'],
 ['تنفيذ: '+clean(job),main.hazard+' — '+main.causes,main.additional],
 ['فحص أثناء العمل','تغير ظروف/إزالة ضوابط/طقس','فحص المشرف والإيقاف وإعادة التوعية عند التغير'],
 ['إنهاء وتنظيف وتسليم','مخاطر متبقية/نفايات/معدات موصلة','تنظيف ورفع عزل بالإجراء والإبلاغ بالإنهاء والعيوب']];
 return steps.map((s,i)=>{const src=i===2?main:suggest(s[1],lang);
  return{step:s[0],hazard:s[1],likelihood:src.likelihood,severity:src.severity,controls:s[2],
  resLikelihood:src.resLikelihood,resSeverity:src.resSeverity,owner:o.owner||src.owner};});}
function completeModule(id,data,project,lang,o){o=o||{};const en=lang==='en',d=Object.assign({},data||{}),p=project||{},
 today=o.today||new Date().toISOString().slice(0,10),
 work=clean(d.activity||d.job||d.work||d.load||d.description||d.site||p.workType||p.name),
 hs=work?hazardsForWork(work,lang,{from:today,owner:p.safetyManager}):[];
 if(id==='risk'){fill(d,'activity',work);fill(d,'location',p.location);fill(d,'assessor',p.safetyManager);fill(d,'date',today);
  if(!clean(d.reviewDate)){const x=new Date(today);x.setMonth(x.getMonth()+6);d.reviewDate=x.toISOString().slice(0,10);}
  fill(d,'participants',en?'Task workers/representatives — add names':'عمال المهمة وممثلوهم — أضف الأسماء');
  fill(d,'reviewTrigger',en?'Periodic + any change in work/equipment/materials/people/route':'دورية + أي تغيير عمل/معدة/مادة/أشخاص/مسار');
  let rows=(d.hazards||[]).filter(r=>Object.values(r||{}).some(v=>clean(v)));if(!rows.length)rows=hs;
  d.hazards=rows.map(r=>{const s=suggest((r.hazard||'')+' '+work,lang),x=Object.assign({},r);
   fill(x,'hazard',s.hazard);fill(x,'who',s.who);if(!clean(x.likelihood))x.likelihood=s.likelihood;
   if(!clean(x.severity))x.severity=s.severity;fill(x,'controls',s.existing+'؛ '+s.additional);
   if(!clean(x.resLikelihood))x.resLikelihood=s.resLikelihood;if(!clean(x.resSeverity))x.resSeverity=s.resSeverity;
   fill(x,'action',s.additional);fill(x,'owner',p.safetyManager||s.owner);fill(x,'due',dueDate(s.dueDays,today));return x;});}
 else if(id==='jsa'){fill(d,'job',work);fill(d,'location',p.location);fill(d,'team',p.workType);fill(d,'date',today);
  fill(d,'ppe',[...new Set(hs.map(h=>h.ppe))].join('؛ '));
  fill(d,'emergency',en?'Stop, make safe, first aid, emergency call, notify supervisor/safety manager, preserve scene if serious.':'إيقاف وتأمين وإسعاف واتصال طوارئ وإبلاغ المشرف ومدير السلامة وحفظ المكان عند الجسامة.');
  fill(d,'supervisor',p.safetyManager);fill(d,'briefedWorkers',en?'Add names/signatures':'أضف الأسماء/التوقيعات');
  let rows=(d.steps||[]).filter(r=>Object.values(r||{}).some(v=>clean(v)));
  if(!rows.length)rows=jsaSteps(work,lang,{from:today,owner:p.safetyManager});
  d.steps=rows.map(r=>{const s=suggest((r.step||'')+' '+(r.hazard||'')+' '+work,lang),x=Object.assign({},r);
   fill(x,'hazard',s.hazard+' — '+s.causes);if(!clean(x.likelihood))x.likelihood=s.likelihood;
   if(!clean(x.severity))x.severity=s.severity;fill(x,'controls',s.additional);
   if(!clean(x.resLikelihood))x.resLikelihood=s.resLikelihood;if(!clean(x.resSeverity))x.resSeverity=s.resSeverity;
   fill(x,'owner',p.safetyManager||s.owner);return x;});}
 else if(id==='ptw'){fill(d,'work',work);fill(d,'location',p.location);
  fill(d,'hazards',hs.map(h=>h.hazard).join('؛ '));fill(d,'controls',hs.map(h=>h.additional).join('؛ '));
  fill(d,'ppe',[...new Set(hs.map(h=>h.ppe))].join('؛ '));
  fill(d,'isolation',en?'Isolation points, lock/tag numbers, zero-energy test — confirm on site':'نقاط العزل وأرقام الأقفال/البطاقات واختبار صفر الطاقة — تأكيد ميداني');
  if(d.type==='confined'||d.type==='hot')fill(d,'gas',en?'Record O2/LEL/H2S/CO, calibration, site-procedure limits — no invented reading':'تسجيل O2/LEL/H2S/CO والمعايرة وحدود إجراء الموقع — لا قراءة مخترعة');
  fill(d,'issuer',p.safetyManager);fill(d,'areaOwner',p.pm);fill(d,'status','open');
  fill(d,'closure',en?'Closure checklist to confirm and sign only after completion: work complete, tools removed, area safe, isolations removed by procedure, signatures done.':'قائمة إغلاق للتأكيد والتوقيع فقط بعد الانتهاء فعليًا: اكتمال العمل وإزالة الأدوات وسلامة المنطقة ورفع العزل بالإجراء واكتمال التوقيعات.');
  fill(d,'simultaneousOps',en?'Check adjacent/conflicting work before signing; stop on conflict.':'فحص المجاور/المتعارض قبل التوقيع والإيقاف عند التعارض.');
  fill(d,'shiftHandover',en?'Only to named signed briefed receiver.':'فقط لمستلم مسمى موقّع وموعّى.');}
 else if(id==='incident'){fill(d,'location',p.location);
  fill(d,'immediate',en?'Make safe, first aid, stop similar work, preserve scene, notify managers/authority per procedure.':'تأمين وإسعاف وإيقاف المشابه وحفظ المكان وإبلاغ المديرين/الجهة حسب الإجراء.');
  fill(d,'causes',en?'5 Whys during investigation from facts/witnesses — not invented.':'لماذا خمس مرات أثناء التحقيق من الحقائق/الشهود — لا تخترع.');
  if(!(d.actions||[]).length)d.actions=[{action:en?'Complete investigation, share lessons, verify controls before restart':'استكمال التحقيق ونشر الدروس والتحقق من الضوابط قبل إعادة العمل',owner:p.safetyManager||'',due:dueDate(3,today),status:'open'}];}
 else if(hs.length){fill(d,'hazards',hs.map(h=>h.hazard).join('؛ '));fill(d,'controls',hs.map(h=>h.additional).join('؛ '));
  fill(d,'ppe',[...new Set(hs.map(h=>h.ppe))].join('؛ '));}
 return d;}
function completeDoc(id,data,project,lang,o){o=o||{};const d=Object.assign({},data||{}),p=project||{},
 today=o.today||new Date().toISOString().slice(0,10),
 work=clean(d.activity||d.work||d.title||p.workType||p.name),
 hs=work?hazardsForWork(work,lang,{from:today,owner:p.safetyManager}):[];
 fill(d,'title',work||p.name);fill(d,'site',p.location||p.name);fill(d,'date',today);fill(d,'responsible',p.safetyManager);
 fill(d,'activity',work);fill(d,'work',work);fill(d,'area',p.location);
 fill(d,'hazards',hs.map(h=>h.hazard).join('؛ '));fill(d,'controls',hs.map(h=>h.additional).join('؛ '));
 fill(d,'ppe',[...new Set(hs.map(h=>h.ppe))].join('؛ '));
 fill(d,'team',lang==='en'?'Task workers/supervisor — add names':'عمال المهمة والمشرف — أضف الأسماء');
 fill(d,'assessor',p.safetyManager);fill(d,'issuer',p.safetyManager);fill(d,'areaOwner',p.pm);fill(d,'status','open');
 fill(d,'closure',lang==='en'?'Closure checklist to confirm and sign only after completion: area safe, tools removed, isolations by procedure, signatures done.':'قائمة إغلاق للتأكيد والتوقيع فقط بعد الانتهاء فعليًا: سلامة المنطقة وإزالة الأدوات والعزل بالإجراء واكتمال التوقيعات.');
 if(id==='E7'){const en=lang==='en';
  fill(d,'topic',work);fill(d,'presenter',p.safetyManager);
  fill(d,'language',en?'English':'العربية');
  fill(d,'briefPoints',hs.length?hs.map(h=>h.hazard+' — '+h.additional).join('\n')
   :(en?'Main hazard, controls, PPE and stop-work right for today task — confirm on site.':'الخطر الأساسي والضوابط ومهمات الوقاية وحق إيقاف العمل لمهمة اليوم — تأكيد ميداني.'));
  fill(d,'teamQuestion',en?'What is the most dangerous step in today task, and what would stop us from working?':'ما أخطر خطوة في مهمة اليوم، وما الذي سيوقفنا عن العمل؟');
  fill(d,'followOwner',p.safetyManager);fill(d,'completionStatus','draft');}
 let rows=(d.rows||[]).filter(r=>Object.values(r||{}).some(v=>clean(v)));
 if(!rows.length&&(id==='A1'||id==='A2'))rows=hs;
 d.rows=rows.map(r=>{const s=suggest([r.hazard,r.step,r.item,r.detail,work].filter(Boolean).join(' '),lang),x=Object.assign({},r);
  fill(x,'who',s.who);if(id==='A1'||id==='A2'||'likelihood'in x){if(!clean(x.likelihood))x.likelihood=s.likelihood;
   if(!clean(x.severity))x.severity=s.severity;if(!clean(x.resLikelihood))x.resLikelihood=s.resLikelihood;
   if(!clean(x.resSeverity))x.resSeverity=s.resSeverity;}
  fill(x,'controls',s.existing+'؛ '+s.additional);fill(x,'action',s.additional);
  fill(x,'criterion',lang==='en'?'Verify by inspection/photo/reading before start':'التحقق بالفحص/الصورة/القياس قبل البدء');
  fill(x,'owner',p.safetyManager||s.owner);fill(x,'due',dueDate(s.dueDays,today));return x;});
 return d;}
return{MARK,FAMILIES:F.map(f=>f[0]),suggest,matchFamilies:t=>matchFamilies(t).map(f=>f[0]),hazardRow,hazardsForWork,
 riskPercent,band,completeAssessment,jsaSteps,completeModule,completeDoc,dueDate};
});
