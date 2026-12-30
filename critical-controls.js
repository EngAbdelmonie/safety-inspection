/* HSEye critical controls UI — fatal scenarios, owner + pass/fail criterion,
   photographed verification, one failure = red alert until re-verified.
   Demo stamped/capped 10 own records, paid clean/unlimited. */
(function(){
'use strict';
const C=window.HSEyeCriticalControls; if(!C)return;
const LS='hseye-critical-controls-v11';
let lang=localStorage.getItem('safety-inspection-lang')==='en'?'en':'ar';
let store={records:null};
try{store=JSON.parse(localStorage.getItem(LS)||'{}');}catch(e){store={};}
const $=id=>document.getElementById(id);
const esc=s=>String(s==null?'':s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
const t=(ar,en)=>lang==='en'?en:ar;
const SAMPLE_EN={'مشرف السقالات (عينة)':'Scaffold supervisor (sample)','الواجهة الشرقية — الدور الرابع':'East facade — fourth floor','مشرف الرفع (عينة)':'Lifting supervisor (sample)','منطقة الرفع — الرافعة البرجية ٢':'Lifting area — tower crane 2','مهندس السلامة (عينة)':'Safety engineer (sample)','تسييج منطقة الاستبعاد وإخلاء الممر قبل أي رفعة':'Fence the exclusion zone and clear the walkway before any lift','مشرف الصيانة (عينة)':'Maintenance supervisor (sample)','غرفة المضخات':'Pump room'};
const sv=v=>lang==='en'&&SAMPLE_EN[v]?SAMPLE_EN[v]:v;
const today=()=>new Date().toISOString().slice(0,10);
function save(){try{localStorage.setItem(LS,JSON.stringify(store));}catch(e){}}
function isDemo(){try{const tier=window.HSEyeCurrentTier?window.HSEyeCurrentTier():'demo';
 return['basic','pro','consultant'].indexOf(tier)<0;}catch(e){return true;}}
function own(){return(store.records||[]).filter(r=>!r.sample);}let editCc=null;
function demoFull(){return isDemo()&&own().length>=C.DEMO_LIMIT;}
function stamp(){return isDemo()?'\n\n'+t('نسخة تجريبية — HSEye Demo','Demo version — HSEye Demo'):'';}
function demoNote(){return isDemo()?'<p class="note">'+t('نسخة تجريبية: التقارير مختومة والحفظ حتى 10 ضوابط. فعّل اشتراكك للحفظ بلا حد وبلا ختم.',
 'Demo: reports are stamped and saving is capped at 10 controls. Activate a subscription for unlimited clean saving.')+'</p>':'';}
function tpl(r){const s=C.SCENARIOS.find(x=>x.id===r.scenarioId);
 return s?s.controls.find(c=>c.id===r.templateId):null;}
function scenName(r){const s=C.SCENARIOS.find(x=>x.id===r.scenarioId);
 return s?(lang==='en'?s.en:s.ar):r.scenarioId;}
function ctlName(r){const c=tpl(r);return c?(lang==='en'?c.en:c.ar):r.name;}
function ctlCriterion(r){const c=tpl(r);
 return c?(lang==='en'?c.criterionEn:c.criterion):r.criterion;}
if(!store.records){
 const now=new Date();const iso=d=>{const x=new Date(now);x.setDate(x.getDate()+d);return x.toISOString();};
 const mk=(inp,extra)=>{const r=C.addControl(inp,iso(0)).record;return Object.assign(r,{sample:true},extra||{});};
 const g=mk({scenarioId:'fall-edge',templateId:'guardrail',owner:'مشرف السقالات (عينة)',location:'الواجهة الشرقية — الدور الرابع'});
 const gv=C.verify(g,{result:'pass',photoRef:'sample-guardrail',checkedBy:'مهندس السلامة (عينة)'},iso(0)).record;
 const e=mk({scenarioId:'suspended-load',templateId:'exclusion',owner:'مشرف الرفع (عينة)',location:'منطقة الرفع — الرافعة البرجية ٢'});
 const ev=C.verify(e,{result:'fail',photoRef:'sample-exclusion',checkedBy:'مهندس السلامة (عينة)',
  action:'تسييج منطقة الاستبعاد وإخلاء الممر قبل أي رفعة',actionOwner:'مشرف الرفع (عينة)',due:today()},iso(0)).record;
 const l=mk({scenarioId:'energy',templateId:'loto',owner:'مشرف الصيانة (عينة)',location:'غرفة المضخات'});
 store.records=[ev,gv,l];save();}
function statusLabel(r){const s=C.statusOf(r,today());
 return s==='failed'?'⛔ '+t('لا يعمل — تنبيه أحمر','Not working — red alert')
  :s==='overdue'?t('متأخر التحقق','Verification overdue')
  :s==='never'?t('لم يُتحقق بعد','Not verified yet')
  :t('يعمل ✓','Working ✓');}
function card(r){
 return '<div class="rec-card"><p><strong>'+esc(r.id)+' — '+esc(ctlName(r))+'</strong> <span class="meta">'+
  esc(scenName(r))+(r.sample?' · '+t('عينة افتراضية','sample'):'')+'</span></p>'+
 '<p class="meta">'+t('المعيار: ','Criterion: ')+esc(ctlCriterion(r))+'</p>'+
 '<p class="meta">'+t('المالك: ','Owner: ')+esc(sv(r.owner))+(r.location?' · '+esc(sv(r.location)):'')+
 ' · '+t('تحقق كل ','Verify every ')+r.freqDays+' '+t('يوم','day(s)')+
 ' · '+t('آخر تحقق: ','Last verified: ')+(r.lastCheck?esc(String(r.lastCheck).slice(0,10))+' '+t('بواسطة ','by ')+esc(sv(r.lastCheckedBy||'')):t('لم يُتحقق','never'))+'</p>'+
 '<p class="meta"><strong>'+esc(statusLabel(r))+'</strong>'+
 (r.failStreak>=2?' · ⚠ '+t('فشل متكرر ','Repeated failure ×')+r.failStreak:'')+'</p>'+
 (r.openAction?'<p class="meta">⛔ '+t('إجراء إغلاق مفتوح: ','Open closure action: ')+esc(sv(r.openAction.action))+
  ' ('+esc(sv(r.openAction.owner))+t('، ',', ')+t('حتى ','due ')+esc(r.openAction.due)+')</p>':'')+
 (r.sample?'':'<div class="row"><button type="button" class="small alt" data-editcc="'+esc(r.id)+'">'+t('تعديل','Edit')+'</button>'+
  '<button type="button" class="small" data-verify="'+esc(r.id)+'">'+
  t('تحقق ميداني مصوّر','Photographed field verification')+'</button>'+
  '<button type="button" class="small danger2" data-del="'+esc(r.id)+'">'+t('حذف','Delete')+'</button></div>'+
  '<div id="act-'+esc(r.id)+'"></div>')+'</div>';}
function reportText(){const d=C.dashboard(store.records,today());
 const lines=[t('عين السلامة HSEye — الضوابط الحرجة التي لا يجوز أن تفشل','HSEye — Critical controls that must not fail'),
  t('التاريخ: ','Date: ')+today(),
  lang==='en'?(d.failed?'⛔ '+d.failed+' critical control(s) failing now — no normal work until successful re-verification':'No critical control recorded as failing now'):d.headline,
  t('إجمالي ','Total ')+d.total+' · '+t('يعمل ','Working ')+d.ok+' · '+t('فاشل ','Failing ')+d.failed+
  ' · '+t('متأخر تحقق ','Overdue ')+d.overdue+' · '+t('لم يُتحقق ','Never verified ')+d.never,''];
 store.records.forEach(r=>{lines.push(r.id+' — '+scenName(r)+' | '+ctlName(r)+(r.sample?' ('+t('عينة افتراضية','sample')+')':''));
  lines.push('  '+t('المعيار: ','Criterion: ')+ctlCriterion(r));
  lines.push('  '+t('المالك: ','Owner: ')+sv(r.owner)+(r.location?' | '+sv(r.location):'')+
   ' | '+t('آخر تحقق: ','Last verified: ')+(r.lastCheck?String(r.lastCheck).slice(0,10):t('لم يُتحقق','never'))+
   ' | '+statusLabel(r));
  if(r.openAction)lines.push('  ⛔ '+t('إجراء مفتوح: ','Open action: ')+sv(r.openAction.action)+' ('+sv(r.openAction.owner)+', '+t('حتى ','due ')+r.openAction.due+')');});
 lines.push('',t('الوحدة توثّق التحقق الميداني ولا تضمن سلامة موقع؛ الحكم الأخير لمهندس السلامة.',
  'This module documents field verification; it does not guarantee site safety. Final judgement is the safety engineer’s.'));
 return lines.join('\n')+stamp();}
function share(text){if(window.HSEyeIntlForms)window.HSEyeIntlForms.shareTextAsFile(text,lang,'critical-controls');}
function photoName(input,cb){const f=input.files&&input.files[0];cb(f?f.name:'');}
/* Designed A4 print via the intl-forms engine (textToSpec -> printDesigned);
   plain-text window fallback if the engine is absent or fails, so printing
   never breaks on a partial offline cache. Text/share paths unchanged. */
function printReport(txt){const F=window.HSEyeIntlForms;
 if(F&&F.printDesigned&&F.textToSpec){try{
  let brand={name:'',logo:''};
  if(!isDemo()){try{const b=JSON.parse(localStorage.getItem('hseye-brand')||'null');
   if(b)brand={name:b.name||'',logo:b.logo||''};}catch(e){}}
  if(F.printDesigned(F.textToSpec(txt,{lang:lang,id:'critical-controls',
   meta:{company:brand.name,logoUrl:brand.logo||undefined,demo:isDemo(),
    dateISO:new Date().toISOString().slice(0,10)}})))return;
 }catch(e){}}
 const w=window.open('','_blank');if(w){w.document.write('<pre style="font-family:sans-serif;white-space:pre-wrap;direction:'+(lang==='en'?'ltr':'rtl')+'">'+esc(txt)+'</pre>');w.document.close();w.focus();w.print();}}
function render(){lang=localStorage.getItem('safety-inspection-lang')==='en'?'en':'ar';
 const root=$('modulesRoot');const d=C.dashboard(store.records,today());
 root.innerHTML='<div class="card"><div class="row" style="margin:0 0 8px"><button type="button" class="small alt" id="ccBack">← '+t('رجوع','Back')+'</button></div>'+
 '<h2>⛔ '+t('الضوابط الحرجة التي لا يجوز أن تفشل','Critical controls that must not fail')+'</h2>'+
 '<p class="tagline">'+t('لكل سيناريو قاتل ضابط حرج بمالك بالاسم ومعيار «يعمل / لا يعمل» قابل للملاحظة وتحقق ميداني مصوّر. فشل ضابط واحد = تنبيه أحمر وإجراء إغلاق بمسؤول وموعد، ولا يُغلق إلا بإعادة تحقق مصوّرة ناجحة.',
  'Every fatal scenario gets a critical control with a named owner, an observable works / does-not-work criterion and photographed field verification. One failed control = red alert and a closure action with owner and due date, closed only by a successful photographed re-verification.')+'</p>'+demoNote()+
 '<p class="note"><strong>'+esc(lang==='en'?(d.failed?'⛔ '+d.failed+' critical control(s) failing now — no normal work until successful re-verification':'No critical control recorded as failing now'):d.headline)+'</strong></p>'+
 '<p class="note">'+t('إجمالي ','Total ')+d.total+' · '+t('يعمل ','Working ')+d.ok+' · '+t('فاشل ','Failing ')+d.failed+
 ' · '+t('متأخر تحقق ','Overdue ')+d.overdue+' · '+t('لم يُتحقق ','Never verified ')+d.never+
 (d.repeatFailures?' · ⚠ '+t('فشل متكرر: ','Repeated failures: ')+d.repeatFailures:'')+'</p>'+
 '<div class="row"><button type="button" id="ccShare">'+t('مشاركة ملف Word — تقرير الضوابط','Share Word file — controls report')+'</button>'+
 '<button type="button" class="alt" id="ccPrint">'+t('طباعة / حفظ PDF','Print / save PDF')+'</button></div>'+
 '<h3>'+t('الضوابط','Controls')+' ('+store.records.length+')</h3>'+store.records.map(card).join('')+
 '<h3>'+t(editCc?'تعديل ضابط محفوظ':'إضافة ضابط حرج من المكتبة',editCc?'Edit saved control':'Add a critical control from the library')+'</h3>'+
 '<label>'+t('السيناريو القاتل','Fatal scenario')+'</label><select id="ccScen">'+
 C.SCENARIOS.map(s=>'<option value="'+s.id+'">'+esc(lang==='en'?s.en:s.ar)+'</option>').join('')+'</select>'+
 '<label>'+t('الضابط الحرج','Critical control')+'</label><select id="ccTpl"></select>'+
 '<p class="note" id="ccCrit"></p>'+
 '<label>'+t('مالك الضابط بالاسم','Control owner by name')+'</label><input id="ccOwner">'+
 '<label>'+t('الموقع داخل المشروع','Location in project')+'</label><input id="ccLoc">'+
 '<div class="row"><button type="button" id="ccAdd">'+t(editCc?'حفظ التعديل':'حفظ الضابط',editCc?'Save edit':'Save control')+'</button>'+(editCc?'<button type="button" class="alt" id="ccCancelEdit">'+t('إلغاء التعديل','Cancel edit')+'</button>':'')+'</div><p class="note" id="ccMsg"></p>'+
 '<p class="note">'+t('الوحدة توثّق التحقق الميداني ولا تضمن سلامة موقع؛ الحكم الأخير لمهندس السلامة. لا كشف تلقائي — التحقق بصورة يلتقطها فريقك.',
  'This module documents field verification; it does not guarantee site safety. Final judgement is the safety engineer’s. No automatic detection — verification uses a photo your team takes.')+'</p></div>';
 const fillTpl=()=>{const s=C.SCENARIOS.find(x=>x.id===$('ccScen').value);
  $('ccTpl').innerHTML=s.controls.map(c=>'<option value="'+c.id+'">'+esc(lang==='en'?c.en:c.ar)+'</option>').join('');
  const showCrit=()=>{const c=s.controls.find(x=>x.id===$('ccTpl').value);
   $('ccCrit').textContent=t('المعيار: ','Criterion: ')+(lang==='en'?c.criterionEn:c.criterion)+' · '+t('تحقق كل ','verify every ')+c.freqDays+' '+t('يوم','day(s)');};
  $('ccTpl').onchange=showCrit;showCrit();};
 $('ccScen').onchange=fillTpl;fillTpl();
 $('ccBack').onclick=()=>{if(window.HSEyeModulesUI)window.HSEyeModulesUI.renderHome();};
 $('ccShare').onclick=()=>share(reportText());
 if(window.HSEyeIntlForms&&window.HSEyeIntlForms.mountActions)window.HSEyeIntlForms.mountActions($('ccShare'),()=>reportText(),lang,'critical-controls');
 $('ccPrint').onclick=()=>printReport(reportText());
 $('ccAdd').onclick=()=>{if(!editCc&&demoFull()){$('ccMsg').textContent=t('وصلت لحد النسخة التجريبية (10 ضوابط).','Demo limit reached (10 controls).');return;}
  const old=editCc?store.records.find(x=>x.id===editCc):null;
  if(editCc&&!old){editCc=null;render();return;}
  const r=C.addControl({scenarioId:$('ccScen').value,templateId:$('ccTpl').value,
   owner:$('ccOwner').value,location:$('ccLoc').value},old?old.createdAt:undefined);
  if(!r.ok){$('ccMsg').textContent=r.errors.join(' — ');return;}
  if(old){const rec=Object.assign({},old,r.record,{id:old.id,createdAt:old.createdAt,
     lastCheck:old.lastCheck,lastResult:old.lastResult,failStreak:old.failStreak,
     openAction:old.openAction,lastPhotoRef:old.lastPhotoRef,lastCheckedBy:old.lastCheckedBy});
   store.records=store.records.map(x=>x.id===old.id?rec:x);editCc=null;}
  else{r.record.id='CC-'+Date.now().toString(36).toUpperCase();store.records.unshift(r.record);}
  save();render();};
 const ccCancel=$('ccCancelEdit');if(ccCancel)ccCancel.onclick=()=>{editCc=null;render();};
 root.querySelectorAll('[data-editcc]').forEach(b=>b.onclick=()=>{const r=store.records.find(x=>x.id===b.dataset.editcc);
  if(!r||r.sample)return;editCc=r.id;render();
  $('ccScen').value=r.scenarioId;if($('ccScen').onchange)$('ccScen').onchange();
  $('ccTpl').value=r.templateId;if($('ccTpl').onchange)$('ccTpl').onchange();
  $('ccOwner').value=r.owner||'';$('ccLoc').value=r.location||'';
  const f=$('ccOwner');if(f.scrollIntoView)f.scrollIntoView({behavior:'smooth',block:'center'});if(f.focus)f.focus();});
 root.querySelectorAll('[data-del]').forEach(b=>b.onclick=()=>{if(editCc===b.dataset.del)editCc=null;
  store.records=store.records.filter(r=>r.id!==b.dataset.del);save();render();});
 root.querySelectorAll('[data-verify]').forEach(b=>b.onclick=()=>{const r=store.records.find(x=>x.id===b.dataset.verify);
  const el=$('act-'+r.id);
  el.innerHTML='<label>'+t('صورة الضابط كما هو الآن','Photo of the control as it is now')+'</label><input id="vfPhoto-'+r.id+'" type="file" accept="image/*" capture="environment">'+
   '<label>'+t('النتيجة','Result')+'</label><select id="vfRes-'+r.id+'">'+
   '<option value="pass">'+t('يعمل ✓','Working ✓')+'</option>'+
   '<option value="fail">'+t('لا يعمل ⛔','Not working ⛔')+'</option></select>'+
   '<label>'+t('اسم من تحقق ميدانيًا','Verified on site by')+'</label><input id="vfBy-'+r.id+'">'+
   '<label>'+t('عند الفشل: إجراء الإغلاق','If failed: closure action')+'</label><input id="vfAction-'+r.id+'">'+
   '<label>'+t('مسؤول الإجراء','Action owner')+'</label><input id="vfActionOwner-'+r.id+'">'+
   '<label>'+t('موعد الإغلاق','Closure due date')+'</label><input id="vfDue-'+r.id+'" type="date" value="'+today()+'">'+
   '<div class="row"><button type="button" class="small" id="vfGo-'+r.id+'">'+t('حفظ التحقق','Save verification')+'</button></div><p class="note" id="vfMsg-'+r.id+'"></p>';
  $('vfGo-'+r.id).onclick=()=>{photoName($('vfPhoto-'+r.id),name=>{
   const res=C.verify(r,{result:$('vfRes-'+r.id).value,photoRef:name,checkedBy:$('vfBy-'+r.id).value,
    action:$('vfAction-'+r.id).value,actionOwner:$('vfActionOwner-'+r.id).value,due:$('vfDue-'+r.id).value});
   if(!res.ok){$('vfMsg-'+r.id).textContent=res.errors.join(' — ');return;}
   store.records=store.records.map(x=>x.id===r.id?res.record:x);save();render();});};});
 window.scrollTo({top:0});}
function mountHome(el){if(!el)return;lang=localStorage.getItem('safety-inspection-lang')==='en'?'en':'ar';
 const d=C.dashboard(store.records,today());
 const div=document.createElement('div');div.className='card';
 div.innerHTML='<h2>'+t('الضوابط الحرجة','Critical controls')+'</h2>'+
  (d.redAlert?'<p class="note">⛔ '+d.failed+' '+t('ضابط حرج فاشل الآن — افتح الوحدة واعمل إعادة تحقق مصوّرة بعد الإصلاح.','critical control(s) failing now — open the module and re-verify with a photo after fixing.')+'</p>':'')+
  '<div class="mod-grid"><button type="button" class="mod-tile" id="ccTile"><strong>⛔ '+t('الضوابط الحرجة التي لا يجوز أن تفشل','Critical controls that must not fail')+'</strong><span>'+
  t('سيناريوهات قاتلة بضوابط حرجة: مالك بالاسم ومعيار يعمل/لا يعمل وتحقق مصوّر وتنبيه أحمر عند فشل واحد.','Fatal scenarios with critical controls: named owner, works / does-not-work criterion, photographed verification and a red alert on a single failure.')+
  '</span></button></div>'+demoNote();
 el.appendChild(div);
 div.querySelector('#ccTile').onclick=render;}
window.HSEyeCriticalControlsUI={mountHome,render};
})();
