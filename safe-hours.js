/* Safe-hours + inspection-time indicators UI: per-site periods, KPI cards,
   Excel (.xlsx) + print/share. Demo stamped, 10 own periods; paid clean.
   Merged locally 2026-12-20 (owner-approved), NOT published. */
(function(){'use strict';const S=window.HSEyeSafeHours;if(!S)return;
const LS='hseye-safe-hours-v20';let lang=localStorage.getItem('safety-inspection-lang')==='en'?'en':'ar';
let store={list:null};try{store=JSON.parse(localStorage.getItem(LS)||'{}');}catch(e){}
const $=id=>document.getElementById(id),esc=s=>String(s==null?'':s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
const t=(a,e)=>lang==='en'?e:a;
function save(){try{localStorage.setItem(LS,JSON.stringify(store));}catch(e){}}
function isDemo(){try{return['basic','pro','consultant'].indexOf(window.HSEyeCurrentTier?window.HSEyeCurrentTier():'demo')<0;}catch(e){return true;}}
if(!store.list){store.list=S.SAMPLE.map((a,i)=>Object.assign({uid:'SH-S'+i},a));save();}
function own(){return store.list.filter(a=>!a.sample);}let editSh=null;
function demoNote(){return isDemo()?'<p class="note">'+t('نسخة تجريبية: التقارير مختومة والحفظ حتى 10 فترات خاصة.','Demo: stamped reports, up to 10 own periods.')+'</p>':'';}
function siteName(p){return p.sample?t('موقع افتراضي أ','Sample site A'):p.site;}
function report(){return S.reportText(store.list,{demo:isDemo(),lang:lang});}
const F=[['site','الموقع','Site','text'],['from','من','From','date'],['to','إلى','To','date'],
 ['manHours','ساعات عمل فعلية','Actual man-hours','number'],['recordable','حالات مسجلة','Recordable cases','number'],
 ['lti','حوادث وقت ضائع','Lost-time injuries','number'],['lostDays','أيام ضائعة','Lost days','number'],
 ['nearMiss','بلاغات وشيك','Near-miss reports','number'],['hoursSinceLti','ساعات آمنة منذ آخر حادث وقت ضائع','Safe hours since last LTI','number'],
 ['plannedInspections','جولات تفتيش مخططة','Planned inspections','number'],['doneInspections','جولات منجزة','Done inspections','number'],
 ['inspectionMinutes','دقائق التفتيش','Inspection minutes','number'],['itemsChecked','بنود مفحوصة','Items checked','number'],
 ['findings','ملاحظات','Findings','number'],['actionsDue','إجراءات مستحقة','Actions due','number'],
 ['actionsClosedOnTime','أُغلق في الموعد','Closed on time','number'],['overdueActions','إجراءات متأخرة','Overdue actions','number']];
function kpi(p){const i=S.indicators(p);if(!i.ok)return '<p class="note">'+esc(i.errors.join(' — '))+'</p>';
 const cell=(v,l)=>'<div style="border:1px solid #d8e6df;border-radius:8px;padding:5px;text-align:center"><strong style="display:block;font-size:18px">'+esc(v==null?'—':v)+'</strong><span class="meta">'+esc(l)+'</span></div>';
 return '<div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(105px,1fr));gap:5px;margin:5px 0">'+
  cell(i.safeHoursSinceLti,t('ساعات آمنة','Safe hours'))+cell(i.incidenceRate200k,t('معدل / 200 ألف','Rate / 200k'))+
  cell(i.ltifr1m,'LTIFR / 1M')+cell(i.severity1m,t('شدة / مليون','Severity / 1M'))+
  cell(i.inspectionCompletionPct==null?null:i.inspectionCompletionPct+'%',t('إنجاز التفتيش','Inspection done'))+
  cell(i.onTimeClosurePct==null?null:i.onTimeClosurePct+'%',t('إغلاق في الموعد','On-time closure'))+
  cell(i.overdueActions,t('متأخر','Overdue'))+'</div>';}
function share(txt){if(window.HSEyeIntlForms)window.HSEyeIntlForms.shareTextAsFile(txt,lang,'safe-hours');}
function printReport(txt){const F=window.HSEyeIntlForms;
 if(F&&F.printDesigned&&F.textToSpec){try{
  let brand={name:'',logo:''};if(!isDemo()){try{const b=JSON.parse(localStorage.getItem('hseye-brand')||'null');if(b)brand={name:b.name||'',logo:b.logo||''};}catch(e){}}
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
 '<div class="row"><button type="button" id="shShare">'+t('مشاركة ملف Word — التقرير','Share Word file — report')+'</button>'+
 '<button type="button" class="alt" id="shXlsx">'+t('تنزيل Excel ‏(.xlsx)','Download Excel (.xlsx)')+'</button>'+
 '<button type="button" class="alt" id="shPrint">'+t('طباعة / حفظ PDF','Print / save PDF')+'</button></div>'+
 '<h3>'+t('الفترات المحفوظة','Saved periods')+' ('+store.list.length+')</h3>'+
 store.list.map(p=>{const i=S.indicators(p);return '<div class="rec-card"><p><strong>'+esc(siteName(p))+'</strong> <span class="meta">'+esc(p.from)+' ← '+esc(p.to)+(p.sample?' · '+t('عينة افتراضية','sample'):'')+'</span></p>'+
  (i.ok?'<p class="meta">'+t('ساعات آمنة ','Safe hours ')+i.safeHoursSinceLti+' · '+t('معدل الحوادث ','Incidence ')+i.incidenceRate200k+' · LTIFR '+i.ltifr1m+' · '+t('إنجاز التفتيش ','Inspection ')+(i.inspectionCompletionPct==null?'—':i.inspectionCompletionPct+'%')+' · '+t('إغلاق في الموعد ','On-time ')+(i.onTimeClosurePct==null?'—':i.onTimeClosurePct+'%')+' · '+t('متأخر ','Overdue ')+i.overdueActions+'</p>':'')+
  (p.sample?'':'<div class="row"><button type="button" class="small alt" data-editsh="'+esc(p.uid)+'">'+t('تعديل','Edit')+'</button><button type="button" class="small danger2" data-delsh="'+esc(p.uid)+'">'+t('حذف','Delete')+'</button></div>')+'</div>';}).join('')+
 '<h3>'+t(editSh?'تعديل فترة محفوظة':'فترة جديدة من سجلات موقعك',editSh?'Edit saved period':'New period from your site records')+'</h3>'+
 F.map(f=>'<label>'+t(f[1],f[2])+'</label><input id="sh_'+f[0]+'" type="'+f[3]+'"'+(f[3]==='number'?' min="0" step="any" inputmode="decimal"':'')+' value="'+esc(latest&&f[0]!=='site'?(latest[f[0]]==null?'':latest[f[0]]):'')+'">').join('')+
 '<div class="row"><button type="button" id="shAdd">'+t(editSh?'حفظ التعديل':'احسب واحفظ',editSh?'Save edit':'Calculate and save')+'</button>'+(editSh?'<button type="button" class="alt" id="shCancelEdit">'+t('إلغاء التعديل','Cancel edit')+'</button>':'')+'</div><p class="note" id="shMsg"></p></div>';
 $('shBack').onclick=()=>window.HSEyeModulesUI&&window.HSEyeModulesUI.renderHome();
 $('shShare').onclick=()=>share(report());
 if(window.HSEyeIntlForms&&window.HSEyeIntlForms.mountActions)window.HSEyeIntlForms.mountActions($('shShare'),()=>report(),lang,'safe-hours');
 $('shXlsx').onclick=()=>{const a=document.createElement('a');
  a.href=URL.createObjectURL(new Blob([window.HSEyeExcel.workbookFromDelimited(S.tableText(store.list,lang),lang==='en'?'Safe hours':'ساعات السلامة',lang!=='en')],{type:'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet'}));
  a.download='hseye-safe-hours.xlsx';a.click();};
 $('shPrint').onclick=()=>printReport(report());
 $('shAdd').onclick=()=>{if(!editSh&&!S.canSave(own().length,!isDemo())){$('shMsg').textContent=t('وصلت لحد النسخة التجريبية (10 فترات).','Demo limit reached (10 periods).');return;}
  const o={};F.forEach(f=>o[f[0]]=f[3]==='number'?Number($('sh_'+f[0]).value):$('sh_'+f[0]).value.trim());
  const v=S.validate(o);if(!v.ok){$('shMsg').textContent=lang==='en'?'Check the period data: site, dates, and non-negative numbers; LTI cannot exceed recordable cases.':v.errors.join(' — ');return;}
  if(editSh){const old=store.list.find(a=>a.uid===editSh);if(!old){editSh=null;render();return;}
   store.list=store.list.map(a=>a.uid===editSh?Object.assign({},a,o,{uid:a.uid}):a);editSh=null;}
  else{o.uid='SH-'+Date.now().toString(36).toUpperCase();store.list.unshift(o);}
  save();render();};
 const shCancel=$('shCancelEdit');if(shCancel)shCancel.onclick=()=>{editSh=null;render();};
 document.querySelectorAll('[data-editsh]').forEach(b=>b.onclick=()=>{const p=store.list.find(a=>a.uid===b.dataset.editsh);
  if(!p||p.sample)return;editSh=p.uid;render();
  F.forEach(f=>{$('sh_'+f[0]).value=p[f[0]]==null?'':p[f[0]];});
  const f=$('sh_site');if(f.scrollIntoView)f.scrollIntoView({behavior:'smooth',block:'center'});if(f.focus)f.focus();});
 document.querySelectorAll('[data-delsh]').forEach(b=>b.onclick=()=>{if(editSh===b.dataset.delsh)editSh=null;
  store.list=store.list.filter(a=>a.uid!==b.dataset.delsh);save();render();});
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
