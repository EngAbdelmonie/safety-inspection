/* Safe-hours + inspection-time indicators UI: per-site periods, KPI cards,
   CSV (Excel) + print/share. Demo stamped, 10 own periods; paid clean.
   Merged locally 2026-12-20 (owner-approved), NOT published. */
(function(){'use strict';const S=window.HSEyeSafeHours;if(!S)return;
const LS='hseye-safe-hours-v20';let lang=localStorage.getItem('safety-inspection-lang')==='en'?'en':'ar';
let store={list:null};try{store=JSON.parse(localStorage.getItem(LS)||'{}');}catch(e){}
const $=id=>document.getElementById(id),esc=s=>String(s==null?'':s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
const t=(a,e)=>lang==='en'?e:a;
function save(){try{localStorage.setItem(LS,JSON.stringify(store));}catch(e){}}
function isDemo(){try{return['basic','pro','consultant'].indexOf(window.HSEyeCurrentTier?window.HSEyeCurrentTier():'demo')<0;}catch(e){return true;}}
if(!store.list){store.list=S.SAMPLE.map((a,i)=>Object.assign({uid:'SH-S'+i},a));save();}
function own(){return store.list.filter(a=>!a.sample);}
function demoNote(){return isDemo()?'<p class="note">'+t('نسخة تجريبية: التقارير مختومة والحفظ حتى 10 فترات خاصة.','Demo: stamped reports, up to 10 own periods.')+'</p>':'';}
function siteName(p){return p.sample?t('موقع افتراضي أ','Sample site A'):p.site;}
function report(){return S.reportText(store.list,{demo:isDemo(),lang:lang});}
function share(txt){if(navigator.share)navigator.share({text:txt}).catch(()=>{});
 else if(navigator.clipboard)navigator.clipboard.writeText(txt).then(()=>alert(t('اتنسخ التقرير.','Copied.'))).catch(()=>{});}
const F=[['site','الموقع','Site','text'],['from','من','From','date'],['to','إلى','To','date'],
['manHours','ساعات عمل فعلية','Actual man-hours','number'],['recordable','حالات مسجلة','Recordable cases','number'],
['lti','حوادث وقت ضائع','Lost-time injuries','number'],['lostDays','أيام ضائعة','Lost days','number'],
['nearMiss','بلاغات وشيك','Near-miss reports','number'],['hoursSinceLti','ساعات آمنة منذ آخر حادث وقت ضائع','Safe hours since last LTI','number'],
['plannedInspections','جولات مخططة','Planned rounds','number'],['doneInspections','جولات منجزة','Done rounds','number'],
['inspectionMinutes','دقائق التفتيش الكلية','Total inspection minutes','number'],['itemsChecked','بنود مفحوصة','Items checked','number'],
['findings','ملاحظات مكتشفة','Findings','number'],['actionsDue','إجراءات مستحقة','Actions due','number'],
['actionsClosedOnTime','أُغلقت في الموعد','Closed on time','number'],['overdueActions','إجراءات متأخرة','Overdue actions','number']];
function kpi(p){const i=S.indicators(p);if(!i.ok)return'';
 const cells=[[t('ساعات آمنة','Safe hours'),i.safeHoursSinceLti],
 [t('الهدف التالي','Next milestone'),i.nextMilestone+' ('+i.milestoneProgressPct+'%)'],
 [t('معدل الحوادث /200 ألف ساعة','Incidence /200k hours'),i.incidenceRate200k],
 ['LTIFR /1,000,000',i.ltifr1m],
 [t('إنجاز التفتيش','Inspection completion'),(i.inspectionCompletionPct==null?'—':i.inspectionCompletionPct+'%')],
 [t('متوسط الجولة','Avg round'),(i.avgInspectionMinutes==null?'—':i.avgInspectionMinutes+' '+t('دقيقة','min'))],
 [t('ملاحظات/ساعة تفتيش','Findings/inspection hour'),(i.findingsPerInspectionHour==null?'—':i.findingsPerInspectionHour)],
 [t('إغلاق في الموعد','On-time closure'),(i.onTimeClosurePct==null?'—':i.onTimeClosurePct+'%')]];
 return '<div class="mod-grid">'+cells.map(c=>'<div class="rec-card" style="text-align:center"><p><strong style="font-size:20px">'+esc(c[1])+'</strong></p><p class="meta">'+esc(c[0])+'</p></div>').join('')+'</div>'+
 (i.smallHoursWarning?'<p class="note">⚠ '+t('ساعات الفترة أقل من 200,000 — المعدل حساس جدًا لحالة واحدة، قارنه بحذر.','Period hours below 200,000 — the rate is highly sensitive to one case; compare with care.')+'</p>':'')+
 (i.zeroRecordable?'<p class="note">'+t('صفر حالات لا يعني صفر مخاطر؛ راجعه مع بلاغات الوشيك واكتمال التفتيش والإغلاق.','Zero cases does not mean zero risk; read it with near-miss reporting, inspection completion and closure.')+'</p>':'');}
/* Designed A4 print via the intl-forms engine (textToSpec -> printDesigned);
   plain-text window fallback if the engine is absent or fails, so printing
   never breaks on a partial offline cache. Text/share paths unchanged. */
function printReport(txt){const F=window.HSEyeIntlForms;
 if(F&&F.printDesigned&&F.textToSpec){try{
  let brand={name:'',logo:''};
  if(!isDemo()){try{const b=JSON.parse(localStorage.getItem('hseye-brand')||'null');
   if(b)brand={name:b.name||'',logo:b.logo||''};}catch(e){}}
  if(F.printDesigned(F.textToSpec(txt,{lang:lang,id:'safe-hours',
   meta:{company:brand.name,logoUrl:brand.logo||undefined,demo:isDemo(),
    dateISO:new Date().toISOString().slice(0,10)}})))return;
 }catch(e){}}
 const w=window.open('','_blank');if(w){w.document.write('<pre style="font-family:sans-serif;white-space:pre-wrap;direction:'+(lang==='en'?'ltr':'rtl')+'">'+esc(txt)+'</pre>');w.document.close();w.focus();w.print();}}
function render(){lang=localStorage.getItem('safety-inspection-lang')==='en'?'en':'ar';
 const latest=store.list[0];
 $('modulesRoot').innerHTML='<div class="card"><div class="row"><button type="button" class="small alt" id="shBack">← '+t('رجوع','Back')+'</button></div>'+
 '<h2>⏱ '+t('مؤشرات ساعات السلامة ووقت التفتيش','Safe-hours and inspection-time indicators')+'</h2>'+
 '<p class="tagline">'+t('كل رقم من إدخالك وسجلات موقعك؛ ساعات العمل الفعلية تستبعد الإجازات والغياب. المعدل لكل 200,000 ساعة بمنهج مكتب إحصاءات العمل الأمريكي، وLTIFR والشدة لكل 1,000,000 ساعة. لا تكافئ قلة البلاغات وحدها حتى لا تُخفى الحوادث.','Every figure comes from your input and site records; actual hours exclude leave and absence. Incidence per 200,000 hours follows the U.S. Bureau of Labor Statistics method; LTIFR and severity per 1,000,000 hours. Never reward low reporting alone.')+'</p>'+demoNote()+
 (latest?'<h3>'+esc(siteName(latest))+(latest.sample?' — '+t('عينة افتراضية','sample'):'')+' ('+esc(latest.from)+' ← '+esc(latest.to)+')</h3>'+kpi(latest):'')+
 '<div class="row"><button type="button" id="shShare">'+t('مشاركة / نسخ التقرير','Share / copy report')+'</button>'+
 '<button type="button" class="alt" id="shCsv">'+t('تنزيل Excel (CSV)','Download Excel (CSV)')+'</button>'+
 '<button type="button" class="alt" id="shPrint">'+t('طباعة / حفظ PDF','Print / save PDF')+'</button></div>'+
 '<h3>'+t('الفترات المحفوظة','Saved periods')+' ('+store.list.length+')</h3>'+
 store.list.map(p=>{const i=S.indicators(p);return '<div class="rec-card"><p><strong>'+esc(siteName(p))+'</strong> <span class="meta">'+esc(p.from)+' ← '+esc(p.to)+(p.sample?' · '+t('عينة افتراضية','sample'):'')+'</span></p>'+
  (i.ok?'<p class="meta">'+t('ساعات آمنة ','Safe hours ')+i.safeHoursSinceLti+' · '+t('معدل الحوادث ','Incidence ')+i.incidenceRate200k+' · LTIFR '+i.ltifr1m+' · '+t('إنجاز التفتيش ','Inspection ')+(i.inspectionCompletionPct==null?'—':i.inspectionCompletionPct+'%')+' · '+t('إغلاق في الموعد ','On-time ')+(i.onTimeClosurePct==null?'—':i.onTimeClosurePct+'%')+' · '+t('متأخر ','Overdue ')+i.overdueActions+'</p>':'')+
  (p.sample?'':'<div class="row"><button type="button" class="small danger2" data-delsh="'+esc(p.uid)+'">'+t('حذف','Delete')+'</button></div>')+'</div>';}).join('')+
 '<h3>'+t('فترة جديدة من سجلات موقعك','New period from your site records')+'</h3>'+
 F.map(f=>'<label>'+t(f[1],f[2])+'</label><input id="sh_'+f[0]+'" type="'+f[3]+'"'+(f[3]==='number'?' min="0" step="any" inputmode="decimal"':'')+' value="'+esc(latest&&f[0]!=='site'?(latest[f[0]]==null?'':latest[f[0]]):'')+'">').join('')+
 '<div class="row"><button type="button" id="shAdd">'+t('احسب واحفظ','Calculate and save')+'</button></div><p class="note" id="shMsg"></p></div>';
 $('shBack').onclick=()=>window.HSEyeModulesUI&&window.HSEyeModulesUI.renderHome();
 $('shShare').onclick=()=>share(report());
 $('shCsv').onclick=()=>{const a=document.createElement('a');
  a.href=URL.createObjectURL(new Blob([S.csv(store.list,lang)],{type:'text/csv;charset=utf-8'}));
  a.download='hseye-safe-hours.csv';a.click();};
 $('shPrint').onclick=()=>printReport(report());
 $('shAdd').onclick=()=>{if(!S.canSave(own().length,!isDemo())){$('shMsg').textContent=t('وصلت لحد النسخة التجريبية (10 فترات).','Demo limit reached (10 periods).');return;}
  const o={};F.forEach(f=>o[f[0]]=f[3]==='number'?Number($('sh_'+f[0]).value):$('sh_'+f[0]).value.trim());
  const v=S.validate(o);if(!v.ok){$('shMsg').textContent=lang==='en'?'Check the period data: site, dates, and non-negative numbers; LTI cannot exceed recordable cases.':v.errors.join(' — ');return;}
  o.uid='SH-'+Date.now().toString(36).toUpperCase();store.list.unshift(o);save();render();};
 document.querySelectorAll('[data-delsh]').forEach(b=>b.onclick=()=>{store.list=store.list.filter(a=>a.uid!==b.dataset.delsh);save();render();});
 window.scrollTo({top:0});}
function mountHome(el){if(!el)return;lang=localStorage.getItem('safety-inspection-lang')==='en'?'en':'ar';
 const latest=store.list[0];const i=latest?S.indicators(latest):null;
 const div=document.createElement('div');div.className='card';
 div.innerHTML='<h2>'+t('مؤشرات ساعات السلامة','Safe-hours indicators')+'</h2>'+
 (i&&i.ok&&i.overdueActions>0?'<p class="note">⛔ '+t('عندك إجراءات متأخرة في آخر فترة — افتح المؤشرات وراجع الإغلاق.','Overdue actions in the latest period — open the indicators and review closure.')+'</p>':'')+
 '<div class="mod-grid"><button type="button" class="mod-tile" id="shTile"><strong>⏱ '+t('مؤشرات ساعات السلامة ووقت التفتيش','Safe-hours and inspection-time indicators')+'</strong><span>'+
 t('ساعات آمنة ومعدل حوادث وLTIFR وإنجاز تفتيش وإغلاق في الموعد لكل موقع وفترة.','Safe hours, incidence rate, LTIFR, inspection completion and on-time closure per site and period.')+
 '</span></button></div>'+demoNote();el.appendChild(div);
 div.querySelector('#shTile').onclick=render;}
window.HSEyeSafeHoursUI={mountHome,render};})();
