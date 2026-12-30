/* HSEye competency-practice log — original local implementation 2026-12-22, NOT published.
   Idea direction from dated public sources (see idea-hunt 2026-12-22):
   competence kept by documented recent practice, not certificate alone.
   The required count is set by the client/company; HSEye claims NO
   Saudi regulatory number. A practice counts only with an evidence
   reference (inspection/permit/observation) and a named supervisor.
   Demo stamped, 10 own practices; paid clean/unlimited. */
(function(root,factory){const api=factory();if(typeof module!=='undefined'&&module.exports)module.exports=api;else root.HSEyeCompetency=api;})(typeof self!=='undefined'?self:this,function(){
const DEMO_LIMIT=10,DEMO_STAMP='نسخة تجريبية — HSEye Demo',WINDOW_DAYS=365,WARN_DAYS=60;
const TASKS=[
 {id:'height',ar:'عمل على ارتفاع',en:'Work at height'},
 {id:'lifting',ar:'رفع ومناولة أحمال',en:'Lifting operations'},
 {id:'loto',ar:'عزل طاقة LOTO',en:'Energy isolation / LOTO'},
 {id:'confined',ar:'مساحة محصورة',en:'Confined space'},
 {id:'supervision',ar:'إشراف موقع',en:'Site supervision'}];
const taskById=id=>TASKS.find(t=>t.id===id)||null;
const DAY=86400000;
function parseDate(s){if(!/^\d{4}-\d{2}-\d{2}$/.test(String(s||'')))return null;
 const d=new Date(s+'T00:00:00Z');return isNaN(d)?null:d;}
const iso=d=>d.toISOString().slice(0,10);
function validate(p,today){const e=[];today=today||iso(new Date());
 if(!p||!String(p.person||'').trim())e.push('اسم الشخص إلزامي');
 if(!p||!taskById(p.task))e.push('المهمة الحرجة إلزامية');
 const d=p&&parseDate(p.date);if(!d)e.push('تاريخ الممارسة إلزامي');
 if(d&&p.date>today)e.push('تاريخ الممارسة في المستقبل');
 if(!p||!String(p.evidence||'').trim())e.push('مرجع الدليل إلزامي (تفتيش/تصريح/ملاحظة)');
 if(!p||!String(p.supervisor||'').trim())e.push('اسم المشرف الموقّع إلزامي');
 if(p&&String(p.person||'').trim()&&String(p.person).trim()===String(p.supervisor||'').trim())
  e.push('المشرف لا يوقّع ممارسته بنفسه');
 return{ok:!e.length,errors:e};}
function counted(list,person,task,today){today=today||iso(new Date());
 const t0=parseDate(today);if(!t0)return[];
 return list.filter(p=>p.person===person&&p.task===task&&validate(p,today).ok)
  .filter(p=>{const age=(t0-parseDate(p.date))/DAY;return age>=0&&age<WINDOW_DAYS;})
  .sort((a,b)=>a.date<b.date?-1:1);}
function status(list,person,task,required,today){today=today||iso(new Date());
 required=Math.max(1,Math.floor(Number(required)||1));
 const c=counted(list,person,task,today);
 const last=c.length?c[c.length-1].date:null;
 const nextExpiry=c.length?iso(new Date(parseDate(c[0].date).getTime()+WINDOW_DAYS*DAY)):null;
 const daysToExpiry=nextExpiry?Math.round((parseDate(nextExpiry)-parseDate(today))/DAY):null;
 const qualified=c.length>=required,missing=Math.max(0,required-c.length);
 const level=qualified?(daysToExpiry<=WARN_DAYS?'amber':'green'):(missing===1?'amber':'red');
 return{person,task,required,count:c.length,missing,qualified,level,last,nextExpiry,daysToExpiry,sample:c.some(x=>x.sample)};}
function summary(list,requiredByTask,today){today=today||iso(new Date());
 const seen=new Map();
 for(const p of list){if(!validate(p,today).ok)continue;
  seen.set(p.person+'|'+p.task,[p.person,p.task]);}
 return[...seen.values()].map(([person,task])=>
  status(list,person,task,(requiredByTask||{})[task]||4,today))
  .sort((a,b)=>({red:0,amber:1,green:2}[a.level]-{red:0,amber:1,green:2}[b.level])||
   String(a.person).localeCompare(String(b.person)));}
function canSave(own,paid){return !!paid||own<DEMO_LIMIT;}
function tableText(list,requiredByTask,lang,today){
 const q=v=>'"'+String(v==null?'':v).replace(/"/g,'""').replace(/^([=+\-@])/, "'$1")+'"';
 const head=lang==='en'?['Person','Critical task','Practices in last 12 months','Required (company-set)','Missing','Qualified','Last practice','Next practice expires']:
  ['الشخص','المهمة الحرجة','ممارسات آخر 12 شهرًا','المطلوب (تضعه الشركة)','الناقص','مؤهل','آخر ممارسة','انتهاء أقدم ممارسة محسوبة'];
 const rows=summary(list,requiredByTask,today).map(s=>{const t=taskById(s.task);
  return[lang==='en'&&s.sample?'Sample person':s.person,lang==='en'?t.en:t.ar,s.count,s.required,s.missing,
   lang==='en'?(s.qualified?'Yes':'No'):(s.qualified?'نعم':'لا'),s.last||'',s.nextExpiry||''].map(q).join(',');});
 return'\ufeff'+[head.map(q).join(',')].concat(rows).join('\r\n');}
function reportText(list,opts){opts=opts||{};const en=opts.lang==='en';
 const L=[en?'Competency-practice log — HSEye':'سجل ممارسة الكفاءة — HSEye'];
 const rows=summary(list,opts.requiredByTask,opts.today);
 if(!rows.length)L.push(en?'No documented practices yet.':'لا ممارسات موثقة بعد.');
 for(const s of rows){const t=taskById(s.task);
  L.push(en?('- '+(s.sample?'Sample person':s.person)+' | '+t.en+' | '+s.count+'/'+s.required+' practices in last 12 months | '+
    (s.qualified?'QUALIFIED':'NOT qualified, missing '+s.missing)+' | last '+(s.last||'-')+
    ' | next expiry '+(s.nextExpiry||'-'))
   :('— '+s.person+' | '+t.ar+' | '+s.count+'/'+s.required+' ممارسة في آخر 12 شهرًا | '+
    (s.qualified?'مؤهل':'غير مؤهل، ناقص '+s.missing)+' | آخر ممارسة '+(s.last||'—')+
    ' | انتهاء أقدم محسوبة '+(s.nextExpiry||'—')));}
 L.push(en?'Honesty note: the required count is set by the company; HSEye claims no regulatory number. A practice counts only with an evidence reference and a named supervisor. A certificate alone does not prove recent practice, and this log does not replace the engineer decision before a critical task.'
  :'تنبيه صدق: العدد المطلوب تضعه الشركة، ولا ندّعي رقمًا تنظيميًا. الممارسة لا تُحسب إلا بمرجع دليل ومشرف مسمى. الشهادة وحدها لا تثبت ممارسة حديثة، وهذا السجل لا يغني عن قرار المهندس قبل المهمة الحرجة.');
 if(opts.demo)L.push(en?'HSEye Demo':DEMO_STAMP);return L.join('\n');}
const SAMPLE=[
 {person:'مهندس افتراضي أ',task:'height',date:'2026-03-10',evidence:'تفتيش افتراضي H-101',supervisor:'مشرف افتراضي',sample:true},
 {person:'مهندس افتراضي أ',task:'height',date:'2026-06-15',evidence:'تصريح افتراضي P-204',supervisor:'مشرف افتراضي',sample:true},
 {person:'مهندس افتراضي أ',task:'height',date:'2026-09-20',evidence:'تفتيش افتراضي H-317',supervisor:'مشرف افتراضي',sample:true},
 {person:'مهندس افتراضي أ',task:'height',date:'2026-12-01',evidence:'ملاحظة افتراضية O-88',supervisor:'مشرف افتراضي',sample:true},
 {person:'فني افتراضي ب',task:'loto',date:'2026-11-05',evidence:'تصريح افتراضي L-12',supervisor:'مشرف افتراضي',sample:true}];
return{DEMO_LIMIT,DEMO_STAMP,WINDOW_DAYS,WARN_DAYS,TASKS,taskById,validate,counted,status,summary,canSave,tableText,reportText,SAMPLE};});
