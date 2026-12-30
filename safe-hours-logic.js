/* HSEye safe-hours + inspection-time indicators — merged into modules locally 2026-12-20, NOT published.
   Original implementation. Formulas: incidence rate per 200,000 actual
   hours (U.S. BLS method, page modified 2025-03-10); LTIFR/severity per
   1,000,000 hours (common normalisation, stated as basis, not a claim of
   official adoption). Leading indicators follow the principle that
   inspection/response/closure activity is tracked beside outcomes.
   No statistic is invented: every input is entered by the engineer.
   Demo stamped, 10 own periods; paid clean/unlimited. */
(function(root,factory){const api=factory();if(typeof module!=='undefined'&&module.exports)module.exports=api;else root.HSEyeSafeHours=api;})(typeof self!=='undefined'?self:this,function(){
const DEMO_LIMIT=10,DEMO_STAMP='نسخة تجريبية — HSEye Demo';
const num=v=>{const n=Number(v);return isFinite(n)&&n>=0?n:null;};
const r2=v=>v==null?null:Math.round(v*100)/100;
function validate(p){const e=[];if(!p||!String(p.site||'').trim())e.push('الموقع إلزامي');
 if(!p||!p.from||!p.to)e.push('فترة القياس إلزامية');
 if(p&&p.from&&p.to&&p.from>p.to)e.push('بداية الفترة بعد نهايتها');
 const req=['manHours','recordable','lti','lostDays','nearMiss','hoursSinceLti',
  'plannedInspections','doneInspections','inspectionMinutes','itemsChecked',
  'findings','actionsDue','actionsClosedOnTime','overdueActions'];
 for(const k of req)if(!p||num(p[k])==null)e.push('رقم غير صحيح: '+k);
 if(p&&num(p.manHours)===0)e.push('ساعات العمل الفعلية لازم تكون أكبر من صفر');
 if(p&&num(p.lti)!=null&&num(p.recordable)!=null&&num(p.lti)>num(p.recordable))
  e.push('حوادث الوقت الضائع لا تتجاوز الحالات المسجلة');
 if(p&&num(p.actionsClosedOnTime)!=null&&num(p.actionsDue)!=null&&
    num(p.actionsClosedOnTime)>num(p.actionsDue))
  e.push('المغلق في الموعد لا يتجاوز المستحق');
 if(p&&num(p.doneInspections)>0&&num(p.inspectionMinutes)===0)
  e.push('دقائق التفتيش إلزامية عند وجود جولات منجزة');
 return{ok:!e.length,errors:e};}
function indicators(p){const v=validate(p);if(!v.ok)return{ok:false,errors:v.errors};
 const h=+p.manHours,per=(n,base)=>r2(n*base/h);
 const milestone=h>0?Math.ceil((+p.hoursSinceLti+1)/100000)*100000:100000;
 return{ok:true,
  incidenceRate200k:per(+p.recordable,200000),
  ltifr1m:per(+p.lti,1000000),
  severity1m:per(+p.lostDays,1000000),
  nearMissRate200k:per(+p.nearMiss,200000),
  safeHoursSinceLti:+p.hoursSinceLti,
  nextMilestone:milestone,
  milestoneProgressPct:r2(100*(+p.hoursSinceLti)/milestone),
  inspectionCompletionPct:+p.plannedInspections?r2(100*+p.doneInspections/+p.plannedInspections):null,
  avgInspectionMinutes:+p.doneInspections?r2(+p.inspectionMinutes/+p.doneInspections):null,
  minutesPerItem:+p.itemsChecked?r2(+p.inspectionMinutes/+p.itemsChecked):null,
  findingsPerInspectionHour:+p.inspectionMinutes?r2(+p.findings/(+p.inspectionMinutes/60)):null,
  inspectionHoursPer100kManHours:r2((+p.inspectionMinutes/60)*100000/h),
  onTimeClosurePct:+p.actionsDue?r2(100*+p.actionsClosedOnTime/+p.actionsDue):null,
  overdueActions:+p.overdueActions,
  smallHoursWarning:h<200000,
  zeroRecordable:+p.recordable===0};}
function alertLevel(p){const i=indicators(p);if(!i.ok)return'grey';
 if(+p.lti>0||i.overdueActions>0)return'red';
 if(i.inspectionCompletionPct!=null&&i.inspectionCompletionPct<100)return'amber';
 if(i.onTimeClosurePct!=null&&i.onTimeClosurePct<95)return'amber';
 return'green';}
function canSave(own,paid){return !!paid||own<DEMO_LIMIT;}
function tableText(list,lang){const q=v=>'"'+String(v==null?'':v).replace(/"/g,'""').replace(/^([=+\-@])/, "'$1")+'"';
 const head=lang==='en'?['Site','From','To','Actual man-hours','Recordable cases','Rate per 200,000 hours','Lost-time injuries','LTIFR per 1,000,000 hours','Lost days','Severity per 1,000,000 hours','Near-miss reports','Safe hours since last LTI','Inspection completion %','Avg minutes per round','Findings per inspection hour','On-time closure %','Overdue actions']:['الموقع','من','إلى','ساعات عمل فعلية','حالات مسجلة','معدل لكل 200 ألف ساعة',
  'حوادث وقت ضائع','LTIFR لكل مليون ساعة','أيام ضائعة','شدة لكل مليون ساعة',
  'بلاغات وشيك','ساعات آمنة منذ آخر حادث وقت ضائع','إنجاز التفتيش %',
  'متوسط دقائق الجولة','ملاحظات لكل ساعة تفتيش','إغلاق في الموعد %','إجراءات متأخرة'];
 const rows=list.map(p=>{const i=indicators(p);return[p.site,p.from,p.to,p.manHours,p.recordable,
  i.incidenceRate200k,p.lti,i.ltifr1m,p.lostDays,i.severity1m,p.nearMiss,i.safeHoursSinceLti,
  i.inspectionCompletionPct,i.avgInspectionMinutes,i.findingsPerInspectionHour,
  i.onTimeClosurePct,i.overdueActions].map(q).join(',');});
 return'\ufeff'+[head.map(q).join(',')].concat(rows).join('\r\n');}
function reportText(list,opts){opts=opts||{};if(opts.lang==='en')return reportEn(list,opts);const L=['مؤشرات ساعات السلامة ووقت التفتيش — HSEye'];
 for(const p of list){const i=indicators(p);if(!i.ok){L.push(p.site+': بيانات ناقصة — '+i.errors.join('، '));continue;}
  L.push('— '+p.site+' ('+p.from+' ← '+p.to+')'+(p.sample?' [عينة افتراضية]':''));
  L.push('ساعات عمل فعلية '+p.manHours+' | حالات مسجلة '+p.recordable+
   ' | معدل الحوادث '+i.incidenceRate200k+' لكل 200,000 ساعة');
  L.push('حوادث وقت ضائع '+p.lti+' | LTIFR '+i.ltifr1m+' لكل 1,000,000 ساعة'+
   ' | أيام ضائعة '+p.lostDays+' | شدة '+i.severity1m+' لكل 1,000,000 ساعة');
  L.push('ساعات آمنة منذ آخر حادث وقت ضائع '+i.safeHoursSinceLti+
   ' | الهدف التالي '+i.nextMilestone+' ('+i.milestoneProgressPct+'%)'+
   ' | بلاغات وشيك '+p.nearMiss+' ('+i.nearMissRate200k+' لكل 200,000 ساعة)');
  L.push('تفتيش: منجز '+p.doneInspections+'/'+p.plannedInspections+
   ' ('+(i.inspectionCompletionPct==null?'—':i.inspectionCompletionPct+'%')+')'+
   ' | متوسط الجولة '+(i.avgInspectionMinutes==null?'—':i.avgInspectionMinutes+' دقيقة')+
   ' | دقيقة/بند '+(i.minutesPerItem==null?'—':i.minutesPerItem)+
   ' | ملاحظات/ساعة تفتيش '+(i.findingsPerInspectionHour==null?'—':i.findingsPerInspectionHour)+
   ' | ساعات تفتيش لكل 100,000 ساعة عمل '+i.inspectionHoursPer100kManHours);
  L.push('إغلاق في الموعد '+(i.onTimeClosurePct==null?'—':i.onTimeClosurePct+'%')+
   ' | إجراءات متأخرة '+i.overdueActions);
  if(i.smallHoursWarning)L.push('⚠ ساعات الفترة أقل من 200,000: المعدل شديد الحساسية لحالة واحدة — قارنه بحذر ولا تعرضه وحده.');
  if(i.zeroRecordable)L.push('صفر حالات مسجلة في الفترة لا يعني صفر مخاطر؛ راجعه مع بلاغات الوشيك واكتمال التفتيش والإغلاق.');}
 L.push('تنبيه صدق: الأرقام من إدخال المهندس وسجلات الموقع؛ ساعات العمل الفعلية تستبعد الإجازات والغياب. لا تكافئ قلة البلاغات وحدها حتى لا تُخفى الحوادث والوشيك.');
 L.push('المصدر المنهجي: U.S. Bureau of Labor Statistics — How To Compute Your Firm’s Incidence Rate (آخر تعديل 2025-03-10).');
 if(opts.demo)L.push(DEMO_STAMP);return L.join('\n');}

function reportEn(list,opts){const L=['Safe-hours and inspection-time indicators — HSEye'];
 for(const p of list){const i=indicators(p);const site=p.sample?'Sample site A':p.site;
  if(!i.ok){L.push(site+': incomplete data');continue;}
  L.push('- '+site+' ('+p.from+' to '+p.to+')'+(p.sample?' [sample]':''));
  L.push('Actual man-hours '+p.manHours+' | recordable cases '+p.recordable+' | incidence rate '+i.incidenceRate200k+' per 200,000 hours');
  L.push('Lost-time injuries '+p.lti+' | LTIFR '+i.ltifr1m+' per 1,000,000 hours | lost days '+p.lostDays+' | severity '+i.severity1m+' per 1,000,000 hours');
  L.push('Safe hours since last LTI '+i.safeHoursSinceLti+' | next milestone '+i.nextMilestone+' ('+i.milestoneProgressPct+'%) | near-miss reports '+p.nearMiss+' ('+i.nearMissRate200k+' per 200,000 hours)');
  L.push('Inspections done '+p.doneInspections+'/'+p.plannedInspections+' ('+(i.inspectionCompletionPct==null?'-':i.inspectionCompletionPct+'%')+') | avg round '+(i.avgInspectionMinutes==null?'-':i.avgInspectionMinutes+' min')+' | min/item '+(i.minutesPerItem==null?'-':i.minutesPerItem)+' | findings/inspection hour '+(i.findingsPerInspectionHour==null?'-':i.findingsPerInspectionHour)+' | inspection hours per 100,000 man-hours '+i.inspectionHoursPer100kManHours);
  L.push('On-time closure '+(i.onTimeClosurePct==null?'-':i.onTimeClosurePct+'%')+' | overdue actions '+i.overdueActions);
  if(i.smallHoursWarning)L.push('Warning: period hours below 200,000 - the rate is highly sensitive to one case; compare with care.');
  if(i.zeroRecordable)L.push('Zero recordable cases does not mean zero risk; read it with near-miss reporting, inspection completion and closure.');}
 L.push('Honesty note: figures come from the engineer and site records; actual hours exclude leave and absence. Never reward low reporting alone, or incidents and near misses get hidden.');
 L.push('Method source: U.S. Bureau of Labor Statistics - How To Compute Your Firm Incidence Rate (modified 2025-03-10).');
 if(opts.demo)L.push('HSEye Demo');return L.join('\n');}
const SAMPLE=[{site:'موقع افتراضي أ',from:'2026-11-21',to:'2026-12-20',manHours:120000,
 recordable:1,lti:0,lostDays:0,nearMiss:14,hoursSinceLti:245000,plannedInspections:20,
 doneInspections:19,inspectionMinutes:1140,itemsChecked:760,findings:38,actionsDue:30,
 actionsClosedOnTime:28,overdueActions:1,sample:true}];
return{DEMO_LIMIT,DEMO_STAMP,validate,indicators,alertLevel,canSave,tableText,reportText,SAMPLE};});
