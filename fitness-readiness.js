/* HSEye fitness-documentation readiness UI — status dashboard per site,
   red alert for high-risk undocumented roles, hard permit gate (no override).
   No medical data, no official-link claim. Demo stamped/capped 10 own
   records, paid clean/unlimited. */
(function(){
'use strict';
const F=window.HSEyeFitnessReadiness; if(!F)return;
const LS='hseye-fitness-readiness-v12';
let lang=localStorage.getItem('safety-inspection-lang')==='en'?'en':'ar';
let store={workers:null};
try{store=JSON.parse(localStorage.getItem(LS)||'{}');}catch(e){store={};}
const $=id=>document.getElementById(id);
const esc=s=>String(s==null?'':s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
const t=(ar,en)=>lang==='en'?en:ar;
const SAMPLE_EN={'عامل افتراضي ١':'Sample worker 1','عامل افتراضي ٢':'Sample worker 2','عامل افتراضي ٣':'Sample worker 3','عامل افتراضي ٤':'Sample worker 4','مشغّل رافعة':'Crane operator','لحّام':'Welder','عامل ارتفاعات':'Height worker','نجار':'Carpenter','برج أ':'Tower A','برج ب':'Tower B'};
const sv=v=>lang==='en'&&SAMPLE_EN[v]?SAMPLE_EN[v]:v;
const today=()=>new Date().toISOString().slice(0,10);
function save(){try{localStorage.setItem(LS,JSON.stringify(store));}catch(e){}}
function isDemo(){try{const tier=window.HSEyeCurrentTier?window.HSEyeCurrentTier():'demo';
 return['basic','pro','consultant'].indexOf(tier)<0;}catch(e){return true;}}
function own(){return(store.workers||[]).filter(w=>!w.sample);}let editFr=null;
function demoFull(){return isDemo()&&own().length>=F.DEMO_LIMIT;}
function stamp(){return isDemo()?'\n\n'+t('نسخة تجريبية — HSEye Demo','Demo version — HSEye Demo'):'';}
function demoNote(){return isDemo()?'<p class="note">'+t('نسخة تجريبية: التقارير مختومة والحفظ حتى 10 سجلات. فعّل اشتراكك للحفظ بلا حد وبلا ختم.',
 'Demo: reports are stamped and saving is capped at 10 records. Activate a subscription for unlimited clean saving.')+'</p>':'';}
if(!store.workers){store.workers=F.SAMPLE_WORKERS.map((w,i)=>Object.assign({id:'FR-S'+(i+1)},w));save();}
function statusLabel(w){const s=F.statusOf(w,today());
 return s==='documented'?t('موثّق ✓','Documented ✓')
  :s==='expiring'?t('قرب الانتهاء ⚠','Expiring soon ⚠')
  :s==='expired'?t('منتهٍ ⛔','Expired ⛔')
  :t('غير موثّق ⛔','Undocumented ⛔');}
function card(w){
 return '<div class="rec-card"><p><strong>'+esc(sv(w.name))+'</strong> <span class="meta">'+
  esc(sv(w.role))+' · '+esc(sv(w.site))+(w.sample?' · '+t('عينة افتراضية','sample'):'')+'</span></p>'+
 '<p class="meta"><strong>'+esc(statusLabel(w))+'</strong>'+
 (w.documentedDate?' · '+t('توثيق ','Documented ')+esc(w.documentedDate):'')+
 (w.expiryDate?' · '+t('ينتهي ','Expires ')+esc(w.expiryDate):'')+
 (F.isHighRisk(w.role)?' · '+t('مهنة عالية المخاطر','high-risk role'):'')+'</p>'+
 (w.sample?'':'<div class="row"><button type="button" class="small alt" data-editfr="'+esc(w.id)+'">'+t('تعديل','Edit')+'</button><button type="button" class="small danger2" data-delfr="'+esc(w.id)+'">'+t('حذف','Delete')+'</button></div>')+'</div>';}
function reportText(){
 if(lang==='en'){const d=F.dashboard(store.workers,today());
  const lines=['HSEye — Fitness-documentation readiness — '+today(),
   'Total '+d.total+' | Documented '+d.documented+' | Expiring '+d.expiring+' | Expired '+d.expired+' | Undocumented '+d.undocumented+' | Readiness '+d.readinessPercent+'%'];
  if(d.highRiskUndocumented.length)lines.push('Red alert — high-risk role undocumented/expired: '+d.highRiskUndocumented.map(sv).join(', '));
  store.workers.forEach(w=>lines.push(sv(w.name)+' — '+sv(w.role)+' — '+sv(w.site)+' — '+F.statusOf(w,today())+(w.expiryDate?' — expires '+w.expiryDate:'')+(w.sample?' (sample)':'')));
  lines.push('Note: internal status register for organisation and follow-up only; no medical data or test results, and no claim of an official link to Seha or any authority. Official documentation happens through the official channels themselves; the fitness decision belongs to the official medical body alone.');
  return lines.join('\n')+stamp();}
 return F.reportText(store.workers,today(),{demo:isDemo()});}
function share(text){if(window.HSEyeIntlForms)window.HSEyeIntlForms.shareTextAsFile(text,lang,'fitness-readiness');}
function gateHTML(){return '<h3>'+t('بوابة التصريح من جهة توثيق اللياقة — بلا زر تجاوز','Permit gate (fitness documentation) — no override button')+'</h3>'+
 '<label>'+t('العمال في التصريح','Workers on the permit')+'</label>'+
 store.workers.map(w=>'<label style="display:block;font-weight:400"><input type="checkbox" data-fgw="'+esc(w.id)+'" style="width:auto"> '+esc(sv(w.name))+' — '+esc(sv(w.role))+'</label>').join('')+
 '<div class="row"><button type="button" id="frGateCheck">'+t('افحص البوابة','Check the gate')+'</button></div>'+
 '<div id="frGateResult"></div>'+
 '<p class="note">'+t('عامل واحد توثيق لياقته غير مسجل أو منتهٍ يحظر التصريح كله، ونفس الحظر يعمل داخل بوابة تصريح العمل في جواز السلامة. الحل: التوثيق أو التجديد عبر القناة الرسمية، أو استبدال العامل — لا يوجد تجاوز داخل البرنامج.',
  'One worker with undocumented or expired fitness documentation blocks the whole permit, and the same block works inside the work-permit gate in the safety passport. Fix: document or renew through the official channel, or replace the worker — there is no override in the app.')+'</p>';}
function wireGate(){const btn=$('frGateCheck');if(!btn)return;
 btn.onclick=()=>{const ids=[...document.querySelectorAll('[data-fgw]:checked')].map(c=>c.dataset.fgw);
  const workers=store.workers.filter(w=>ids.includes(w.id));
  if(!workers.length){$('frGateResult').innerHTML='<p class="note">'+t('اختر عاملًا واحدًا على الأقل.','Select at least one worker.')+'</p>';return;}
  const r=F.gateCheck(workers,today());
  $('frGateResult').innerHTML='<div class="rec-card"><p><strong>'+esc(lang==='en'?(r.issuable?'Permit may be issued (fitness documentation)':'BLOCKED — permit must not be issued: fitness documentation missing or expired, no override'):r.decision)+'</strong></p>'+
   r.results.map(x=>'<p>'+esc(sv(x.worker))+': '+(x.allowed?'✓ '+t('مسموح','allowed'):'⛔ '+t('محظور','blocked'))+
    x.reasons.map(s=>'<br>⛔ '+esc(lang==='en'?(s.includes('غير مسجل')?'Fitness documentation not recorded — do not include in a permit until documented through the official channel':'Fitness documentation expired — renew through the official channel or replace the worker'):s)).join('')+x.warnings.map(s=>'<br>⚠ '+esc(lang==='en'?'Fitness documentation is expiring soon':s)).join('')+'</p>').join('')+'</div>';};}
/* Designed A4 print via the intl-forms engine (textToSpec -> printDesigned);
   plain-text window fallback if the engine is absent or fails, so printing
   never breaks on a partial offline cache. Text/share paths unchanged. */
function printReport(txt){const F=window.HSEyeIntlForms;
 if(F&&F.printDesigned&&F.textToSpec){try{
  let brand={name:'',logo:''};
  if(!isDemo()){try{const b=JSON.parse(localStorage.getItem('hseye-brand')||'null');
   if(b)brand={name:b.name||'',logo:b.logo||''};}catch(e){}}
  if(F.printDesigned(F.textToSpec(txt,{lang:lang,id:'fitness-readiness',
   meta:{company:brand.name,logoUrl:brand.logo||undefined,demo:isDemo(),
    dateISO:new Date().toISOString().slice(0,10)}})))return;
 }catch(e){}}
 const w=window.open('','_blank');if(w){w.document.write('<pre style="font-family:sans-serif;white-space:pre-wrap;direction:'+(lang==='en'?'ltr':'rtl')+'">'+esc(txt)+'</pre>');w.document.close();w.focus();w.print();}}
function render(){lang=localStorage.getItem('safety-inspection-lang')==='en'?'en':'ar';
 const root=$('modulesRoot');const d=F.dashboard(store.workers,today());
 root.innerHTML='<div class="card"><div class="row" style="margin:0 0 8px"><button type="button" class="small alt" id="frBack">← '+t('رجوع','Back')+'</button></div>'+
 '<h2>🩺 '+t('جاهزية توثيق اللياقة','Fitness-documentation readiness')+'</h2>'+
 '<p class="tagline">'+t('سجل حالة داخلي لكل موقع: موثّق / قرب الانتهاء / منتهٍ / غير موثّق، بتاريخ التوثيق والانتهاء ومهنة العامل، وتنبيه أحمر عند مهنة عالية المخاطر غير موثّقة. بلا أي بيانات طبية، وبلا ادعاء ربط رسمي بمنصة «صحة» أو أي جهة — التوثيق الرسمي يتم عبر القنوات الرسمية نفسها.',
  'An internal status register per site: documented / expiring / expired / undocumented, with documentation and expiry dates and the worker role, and a red alert for an undocumented high-risk role. No medical data at all, and no claim of an official link to Seha or any authority — official documentation happens through the official channels themselves.')+'</p>'+demoNote()+
 (d.alert==='red'?'<p class="note">⛔ '+t('تنبيه أحمر: مهنة عالية المخاطر غير موثّقة أو منتهية — ','Red alert: high-risk role undocumented or expired — ')+esc(lang==='en'?d.highRiskUndocumented.map(sv).join(', '):d.highRiskUndocumented.join('، '))+'</p>':'')+
 '<p class="note">'+t('إجمالي ','Total ')+d.total+' · '+t('موثّق ','Documented ')+d.documented+
 ' · '+t('قرب الانتهاء ','Expiring ')+d.expiring+' · '+t('منتهٍ ','Expired ')+d.expired+
 ' · '+t('غير موثّق ','Undocumented ')+d.undocumented+' · '+t('جاهزية ','Readiness ')+d.readinessPercent+'%</p>'+
 '<div class="row"><button type="button" id="frShare">'+t('مشاركة ملف Word — تقرير الجاهزية','Share Word file — readiness report')+'</button>'+
 '<button type="button" class="alt" id="frPrint">'+t('طباعة / حفظ PDF','Print / save PDF')+'</button></div>'+
 '<h3>'+t('العمال','Workers')+' ('+store.workers.length+')</h3>'+store.workers.map(card).join('')+
 '<h3>'+t(editFr?'تعديل عامل محفوظ':'إضافة عامل',editFr?'Edit saved worker':'Add worker')+'</h3>'+
 '<label>'+t('اسم العامل','Worker name')+'</label><input id="frName">'+
 '<label>'+t('المهنة','Role')+'</label><input id="frRole" list="frRoles"><datalist id="frRoles">'+
 F.HIGH_RISK_ROLES.map(r=>'<option value="'+esc(lang==='en'?r.en:r.ar)+'">').join('')+'</datalist>'+
 '<label>'+t('الموقع','Site')+'</label><input id="frSite">'+
 '<label style="display:block;font-weight:400"><input type="checkbox" id="frDoc" style="width:auto"> '+t('توثيق اللياقة مسجل رسميًا','Fitness documentation officially recorded')+'</label>'+
 '<label>'+t('تاريخ التوثيق','Documentation date')+'</label><input id="frDocDate" type="date">'+
 '<label>'+t('تاريخ الانتهاء','Expiry date')+'</label><input id="frExpDate" type="date">'+
 '<div class="row"><button type="button" id="frAdd">'+t(editFr?'حفظ التعديل':'حفظ العامل',editFr?'Save edit':'Save worker')+'</button>'+(editFr?'<button type="button" class="alt" id="frCancelEdit">'+t('إلغاء التعديل','Cancel edit')+'</button>':'')+'</div><p class="note" id="frMsg"></p>'+
 gateHTML()+
 '<p class="note">'+t('لا بيانات طبية ولا نتائج فحص تُحفظ هنا، وقرار اللياقة للجهة الطبية الرسمية وحدها؛ السجل ينظّم الحالة والمواعيد فقط ولا يتحقق آليًا من صحة التوثيق لدى المصدر.',
  'No medical data or test results are stored here, and the fitness decision belongs to the official medical body alone; this register organises status and dates only and does not automatically verify documentation with its source.')+'</p></div>';
 $('frBack').onclick=()=>{if(window.HSEyeModulesUI)window.HSEyeModulesUI.renderHome();};
 $('frShare').onclick=()=>share(reportText());
 if(window.HSEyeIntlForms&&window.HSEyeIntlForms.mountActions)window.HSEyeIntlForms.mountActions($('frShare'),()=>reportText(),lang,'fitness-readiness');
 $('frPrint').onclick=()=>printReport(reportText());
 $('frAdd').onclick=()=>{if(!editFr&&demoFull()){$('frMsg').textContent=t('وصلت لحد النسخة التجريبية (10 سجلات).','Demo limit reached (10 records).');return;}
  const w={name:$('frName').value.trim(),role:$('frRole').value.trim(),site:$('frSite').value.trim(),
   documented:$('frDoc').checked,documentedDate:$('frDocDate').value||null,expiryDate:$('frExpDate').value||null};
  const v=F.validateWorker(w);
  if(!v.ok){$('frMsg').textContent=v.errors.join(' — ');return;}
  if(editFr){const old=store.workers.find(x=>x.id===editFr);if(!old){editFr=null;render();return;}
   store.workers=store.workers.map(x=>x.id===editFr?Object.assign({},x,w,{id:x.id}):x);editFr=null;}
  else{w.id='FR-'+Date.now().toString(36).toUpperCase();store.workers.unshift(w);}
  save();render();};
 const frCancel=$('frCancelEdit');if(frCancel)frCancel.onclick=()=>{editFr=null;render();};
 root.querySelectorAll('[data-editfr]').forEach(b=>b.onclick=()=>{const w=store.workers.find(x=>x.id===b.dataset.editfr);
  if(!w||w.sample)return;editFr=w.id;render();
  $('frName').value=w.name||'';$('frRole').value=w.role||'';$('frSite').value=w.site||'';
  $('frDoc').checked=!!w.documented;$('frDocDate').value=w.documentedDate||'';$('frExpDate').value=w.expiryDate||'';
  const f=$('frName');if(f.scrollIntoView)f.scrollIntoView({behavior:'smooth',block:'center'});if(f.focus)f.focus();});
 root.querySelectorAll('[data-delfr]').forEach(b=>b.onclick=()=>{if(editFr===b.dataset.delfr)editFr=null;
  store.workers=store.workers.filter(w=>w.id!==b.dataset.delfr);save();render();});
 wireGate();
 window.scrollTo({top:0});}
function mountHome(el){if(!el)return;lang=localStorage.getItem('safety-inspection-lang')==='en'?'en':'ar';
 const d=F.dashboard(store.workers,today());
 const div=document.createElement('div');div.className='card';
 div.innerHTML='<h2>'+t('جاهزية توثيق اللياقة','Fitness-documentation readiness')+'</h2>'+
  (d.alert==='red'?'<p class="note">⛔ '+t('تنبيه أحمر: مهنة عالية المخاطر غير موثّقة أو منتهية — افتح الوحدة.','Red alert: a high-risk role is undocumented or expired — open the module.')+'</p>':'')+
  '<div class="mod-grid"><button type="button" class="mod-tile" id="frTile"><strong>🩺 '+t('جاهزية توثيق اللياقة','Fitness-documentation readiness')+'</strong><span>'+
  t('حالة توثيق لياقة كل عامل وموقع قبل أي تدقيق، تنبيه انتهاء قبل 30 يومًا، وبوابة تصريح تحظر غير الموثّق بلا تجاوز — بلا بيانات طبية وبلا ادعاء ربط رسمي.','Fitness-documentation status for every worker and site before any audit, expiry alert 30 days ahead, and a permit gate blocking the undocumented with no override — no medical data, no official-link claim.')+
  '</span></button></div>'+demoNote();
 el.appendChild(div);
 div.querySelector('#frTile').onclick=render;}
/* Used by the safety-passport permit gate: match by worker name. */
function gateForNames(names){
 const wanted=(names||[]).map(n=>String(n||'').trim()).filter(Boolean);
 const matched=store.workers.filter(w=>wanted.includes(String(w.name).trim()));
 if(!matched.length)return null;
 return F.gateCheck(matched,today());}
window.HSEyeFitnessReadinessUI={mountHome,render,gateForNames};
})();
