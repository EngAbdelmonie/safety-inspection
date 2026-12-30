/* HSEye workplace wellness readiness — original local implementation 2026-12-23, NOT published.
   Privacy by design: no name/identity field exists. Individual result stays with the
   employee; only anonymous axis scores may join the pool, and management sees
   anonymized averages only at >=10 participants. No diagnosis, no official
   accreditation claim. Demo stamped. */
(function(root,factory){const api=factory();if(typeof module!=='undefined'&&module.exports)module.exports=api;else root.HSEyeWellness=api;})(typeof self!=='undefined'?self:this,function(){
const DEMO_LIMIT=10,DEMO_STAMP='نسخة تجريبية — HSEye Demo',MIN_GROUP=10;
const AXES=[
 {id:'sleep',ar:'النوم',en:'Sleep',icon:'🌙',
  tipAr:'ثبّت موعد نوم واستيقاظ، وخفف الشاشات قبل النوم بساعة.',
  tipEn:'Fix sleep/wake times and dim screens an hour before bed.'},
 {id:'food',ar:'التغذية أثناء الدوام',en:'Food during work',icon:'🥗',
  tipAr:'جهّز وجبة خفيفة وماء على المكتب بدل تخطي الأكل.',
  tipEn:'Keep a light meal and water at your desk instead of skipping food.'},
 {id:'mind',ar:'الصحة النفسية وضغط العمل',en:'Mental wellbeing & work pressure',icon:'🧠',
  tipAr:'فواصل قصيرة منتظمة وحدود واضحة لنهاية الدوام، واطلب دعمًا مختصًا عند الحاجة.',
  tipEn:'Take regular short breaks, set a clear end-of-day boundary, and seek professional support when needed.'},
 {id:'move',ar:'الحركة والجلوس',en:'Movement & sitting',icon:'🚶',
  tipAr:'قم وتحرك دقائق كل ساعة وبدّل وضعية الجلوس.',
  tipEn:'Stand and move a few minutes every hour and vary your posture.'}];
/* 3 original questions per axis, scale 0=rarely 1=sometimes 2=often 3=almost always.
   Wording is habit self-reflection, never symptoms/diagnosis. */
const QUESTIONS=[
 {axis:'sleep',ar:'أنام عدد ساعات يكفيني في أيام الدوام',en:'I sleep enough hours on workdays'},
 {axis:'sleep',ar:'موعد نومي واستيقاظي ثابت تقريبًا',en:'My sleep and wake times are fairly regular'},
 {axis:'sleep',ar:'أستيقظ وأنا مرتاح لبدء اليوم',en:'I wake up feeling rested to start the day'},
 {axis:'food',ar:'آكل وجبة متوازنة أثناء الدوام',en:'I eat a balanced meal during work'},
 {axis:'food',ar:'أشرب ماء كافيًا أثناء الدوام',en:'I drink enough water during work'},
 {axis:'food',ar:'أقلل المشروبات السكرية والمنبهات الزائدة',en:'I limit sugary drinks and excess caffeine'},
 {axis:'mind',ar:'أقدر آخد فواصل قصيرة لما يزيد الضغط',en:'I can take short breaks when pressure rises'},
 {axis:'mind',ar:'أفصل عن الشغل بعد نهاية الدوام',en:'I switch off from work after hours'},
 {axis:'mind',ar:'أعرف أطلب مساعدة لما الحمل يزيد عليّ',en:'I can ask for help when workload grows'},
 {axis:'move',ar:'أتحرك أو أمشي أثناء الدوام بانتظام',en:'I move or walk regularly during work'},
 {axis:'move',ar:'أقوم من الجلوس كل ساعة تقريبًا',en:'I stand up from sitting about every hour'},
 {axis:'move',ar:'وضعية جلوسي ومكتبي مريحة لجسمي',en:'My sitting posture and desk feel comfortable'}];
const SCALE=[{v:0,ar:'نادرًا',en:'Rarely'},{v:1,ar:'أحيانًا',en:'Sometimes'},
 {v:2,ar:'غالبًا',en:'Often'},{v:3,ar:'دائمًا تقريبًا',en:'Almost always'}];
function scoreAnswers(answers){
 const a=Array.isArray(answers)?answers:[];
 if(a.length!==QUESTIONS.length||a.some(v=>![0,1,2,3].includes(v)))
  return{ok:false,error:'incomplete'};
 const axes={};AXES.forEach(x=>{axes[x.id]={sum:0,max:0};});
 QUESTIONS.forEach((q,i)=>{axes[q.axis].sum+=a[i];axes[q.axis].max+=3;});
 const pct={};let total=0;
 AXES.forEach(x=>{pct[x.id]=Math.round(100*axes[x.id].sum/axes[x.id].max);total+=pct[x.id];});
 const overall=Math.round(total/AXES.length);
 const weakest=AXES.slice().sort((x,y)=>pct[x.id]-pct[y.id])[0].id;
 return{ok:true,axes:pct,overall,weakest,
  level:overall>=75?'green':overall>=50?'amber':'red'};}
/* Anonymous pool entry: axis percentages + date only. Any identity-like
   field passed in is stripped, never stored. */
function anonymousEntry(score,date){
 if(!score||!score.ok)return null;
 return{axes:Object.assign({},score.axes),overall:score.overall,
  date:String(date||'').slice(0,10)};}
function aggregate(pool){
 const list=(pool||[]).filter(e=>e&&e.axes);
 if(list.length<MIN_GROUP)
  return{ok:false,hidden:true,count:list.length,needed:MIN_GROUP-list.length};
 const axes={};AXES.forEach(x=>{
  axes[x.id]=Math.round(list.reduce((s,e)=>s+(+e.axes[x.id]||0),0)/list.length);});
 const overall=Math.round(AXES.reduce((s,x)=>s+axes[x.id],0)/AXES.length);
 const weakest=AXES.slice().sort((x,y)=>axes[x.id]-axes[y.id])[0].id;
 return{ok:true,count:list.length,axes,overall,weakest,
  level:overall>=75?'green':overall>=50?'amber':'red'};}
const READINESS=[
 {id:'breaks',ar:'فواصل حركة مجدولة ومعلنة',en:'Scheduled, announced movement breaks'},
 {id:'water',ar:'ماء شرب متاح وقريب',en:'Drinking water available nearby'},
 {id:'food',ar:'خيارات أكل صحي متاحة أو مكان للأكل',en:'Healthy food options or an eating area'},
 {id:'chairs',ar:'كراسي ومكاتب قابلة للضبط',en:'Adjustable chairs and desks'},
 {id:'light',ar:'إضاءة وتهوية مريحة',en:'Comfortable lighting and ventilation'},
 {id:'quiet',ar:'مكان هادئ للتركيز أو الراحة',en:'A quiet place to focus or rest'},
 {id:'support',ar:'قناة دعم نفسي/اجتماعي معروفة للموظفين',en:'A known psychosocial support channel'},
 {id:'policy',ar:'سياسة عافية مكتوبة ومسؤول متابعة',en:'Written wellness policy with an owner'},
 {id:'measure',ar:'قياس دوري مجهّل ومتابعة أثر',en:'Periodic anonymized measurement and impact follow-up'}];
function readinessScore(checked){
 const c=checked||{};const done=READINESS.filter(r=>c[r.id]===true);
 const pct=Math.round(100*done.length/READINESS.length);
 return{pct,done:done.length,total:READINESS.length,
  gaps:READINESS.filter(r=>c[r.id]!==true).map(r=>r.id),
  level:pct>=75?'green':pct>=50?'amber':'red'};}
function plan30(agg,ready){
 const tasks=[];const weak=agg&&agg.ok?agg.weakest:null;
 const axisTasks={
  sleep:[['حملة نوم: رسالة أسبوعية قصيرة عن ثبات موعد النوم','Sleep campaign: a short weekly note on regular sleep times'],
         ['مراجعة مناوبات/اجتماعات متأخرة تختصر النوم','Review late shifts/meetings that cut sleep']],
  food:[['توفير ماء وخيار أكل صحي واحد على الأقل','Provide water and at least one healthy food option'],
        ['تذكير بوجبة الدوام وعدم تخطيها','Remind staff not to skip the work meal']],
  mind:[['إعلان قناة الدعم وكيفية الوصول لها بسرية','Announce the support channel and confidential access'],
        ['تدريب مشرفين على ملاحظة الحمل الزائد وتوزيعه','Train supervisors to spot and rebalance overload']],
  move:[['فواصل حركة 5 دقائق كل ساعة لمدة 30 يومًا','5-minute movement breaks hourly for 30 days'],
        ['تحدي مشي جماعي اختياري بلا أسماء في النتائج','Optional group walking challenge, no names in results']]};
 if(weak&&axisTasks[weak])axisTasks[weak].forEach((t,i)=>
  tasks.push({ar:t[0],en:t[1],ownerAr:'مسؤول العافية',ownerEn:'Wellness owner',dueDay:i?21:7}));
 (ready?ready.gaps:[]).slice(0,3).forEach((id,i)=>{
  const r=READINESS.find(x=>x.id===id);
  tasks.push({ar:'سد فجوة جاهزية: '+r.ar,en:'Close readiness gap: '+r.en,
   ownerAr:'الإدارة',ownerEn:'Management',dueDay:10+i*7});});
 tasks.push({ar:'إعادة قياس مجهّلة ومقارنة بالأساس',en:'Anonymized re-measurement vs baseline',
  ownerAr:'مسؤول العافية',ownerEn:'Wellness owner',dueDay:30});
 return tasks;}
function compare(before,after){
 if(!before||!before.ok||!after||!after.ok)return{ok:false};
 const axes={};AXES.forEach(x=>axes[x.id]=after.axes[x.id]-before.axes[x.id]);
 return{ok:true,axes,overall:after.overall-before.overall,
  countBefore:before.count,countAfter:after.count};}
function canSave(own,paid){return !!paid||own<DEMO_LIMIT;}
function personalReport(score,lang){
 const en=lang==='en';if(!score||!score.ok)return en?'Incomplete answers.':'إجابات غير مكتملة.';
 const L=[en?'My workplace wellness — personal result (only for me)':'عافيتي في الشغل — نتيجتي الشخصية (ليّ وحدي)'];
 AXES.forEach(x=>L.push((en?x.en:x.ar)+': '+score.axes[x.id]+'%'));
 L.push((en?'Overall: ':'الإجمالي: ')+score.overall+'%');
 const w=AXES.find(x=>x.id===score.weakest);
 L.push((en?'Start here: ':'ابدأ من هنا: ')+(en?w.tipEn:w.tipAr));
 L.push(en?'This is habit self-reflection, not a diagnosis. For health concerns, consult a qualified professional.'
  :'ده تأمل في عاداتك، مش تشخيص. لأي قلق صحي راجع مختصًا مؤهلًا.');
 return L.join('\n');}
function groupReport(pool,ready,lang,opts){
 opts=opts||{};const en=lang==='en';const agg=aggregate(pool);
 const L=[en?'Workplace wellness readiness — anonymized group report':'جاهزية مكان العمل المعزز للصحة — تقرير جماعي مجهّل'];
 if(!agg.ok){L.push(en?('Group averages stay hidden until '+MIN_GROUP+' anonymous participants (now '+agg.count+'). Individual results are never shown to management.')
   :('متوسطات المجموعة مخفية لحد '+MIN_GROUP+' مشاركين مجهّلين (الآن '+agg.count+'). النتائج الفردية لا تظهر للإدارة أبدًا.'));}
 else{L.push((en?'Participants (anonymous): ':'المشاركون (مجهّلون): ')+agg.count);
  AXES.forEach(x=>L.push((en?x.en:x.ar)+': '+agg.axes[x.id]+'%'));
  L.push((en?'Group overall: ':'إجمالي المجموعة: ')+agg.overall+'%');}
 if(ready)L.push((en?'Workplace readiness checklist: ':'جاهزية بيئة العمل: ')+
  ready.pct+'% ('+ready.done+'/'+ready.total+')');
 plan30(agg,ready).forEach(t=>L.push('• '+(en?t.en:t.ar)+' — '+
  (en?t.ownerEn:t.ownerAr)+' · '+(en?'day ':'يوم ')+t.dueDay));
 L.push(en?'Honesty note: anonymized averages only, minimum '+MIN_GROUP+' participants; no individual data reaches management. This supports readiness work and is not an official accreditation or a medical diagnosis.'
  :'تنبيه صدق: متوسطات مجهّلة فقط وبحد أدنى '+MIN_GROUP+' مشاركين، ولا بيانات فردية تصل للإدارة. ده دعم لشغل الجاهزية، مش اعتماد رسمي ولا تشخيص طبي.');
 if(opts.demo)L.push(en?'HSEye Demo':DEMO_STAMP);return L.join('\n');}
function tableText(pool,ready,lang){
 const q=v=>'"'+String(v==null?'':v).replace(/"/g,'""').replace(/^([=+@-])/, "'$1")+'"';
 const agg=aggregate(pool);
 const head=lang==='en'?['Measure','Value']:['المقياس','القيمة'];
 const rows=[];
 if(agg.ok){rows.push([lang==='en'?'Anonymous participants':'مشاركون مجهّلون',agg.count]);
  AXES.forEach(x=>rows.push([lang==='en'?x.en:x.ar,agg.axes[x.id]+'%']));
  rows.push([lang==='en'?'Group overall':'إجمالي المجموعة',agg.overall+'%']);}
 else rows.push([lang==='en'?'Group averages hidden below minimum':'متوسطات مخفية تحت الحد الأدنى',agg.count+'/'+MIN_GROUP]);
 if(ready)rows.push([lang==='en'?'Readiness checklist':'جاهزية بيئة العمل',ready.pct+'%']);
 return'\ufeff'+[head.map(q).join(',')].concat(rows.map(r=>r.map(q).join(','))).join('\r\n');}
/* 12 anonymous sample entries so the group view can be reviewed locally. */
const SAMPLE_POOL=[62,58,70,66,74,60,68,72,64,76,69,71].map((o,i)=>({
 axes:{sleep:o-8,food:o-4,mind:o+2,move:o-12},overall:o-5,
 date:'2026-12-2'+(i%3),sample:true}));
return{DEMO_LIMIT,DEMO_STAMP,MIN_GROUP,AXES,QUESTIONS,SCALE,scoreAnswers,
 anonymousEntry,aggregate,READINESS,readinessScore,plan30,compare,canSave,
 personalReport,groupReport,tableText,SAMPLE_POOL};});

