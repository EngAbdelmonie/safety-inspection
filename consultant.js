/* HSEye consultant supervision evidence file UI.
   Evidence chain per visit; demo stamped/capped 10, paid clean/unlimited. */
(function(){
'use strict';
const C=window.HSEyeConsultant; if(!C)return;
const LS='hseye-consultant-v10';
let lang=localStorage.getItem('safety-inspection-lang')==='en'?'en':'ar';
let store={records:null};
try{store=JSON.parse(localStorage.getItem(LS)||'{}');}catch(e){store={};}
const $=id=>document.getElementById(id);
const esc=s=>String(s==null?'':s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
const t=(ar,en)=>lang==='en'?en:ar;
const SAMPLE_EN={'الواجهة الشمالية — سقالة الدور الرابع':'North facade — fourth-floor scaffold','سقالة بلا درابزين علوي وعمال يعملون على الحافة':'Scaffold without a top guardrail and workers at the edge','اشتراطات السلامة بالمشروع — بند العمل على ارتفاع':'Project safety requirements — work-at-height clause','مدير موقع المقاول':'Contractor site manager','المالك':'Owner','أُوقف العمل وصُعّد كتابةً في نفس اليوم':'Work stopped and escalated in writing the same day','حفرة الأساسات — المحور ج':'Foundation pit — axis C','حفر عميق بلا تدعيم جانبي وبلا سلّم خروج':'Deep excavation without side support or an exit ladder','مواصفات الحفر والتدعيم بالمشروع':'Project excavation and shoring specifications','مهندس تنفيذ المقاول':'Contractor execution engineer','مدير مشروع المقاول':'Contractor project manager','تأخر التصحيح عن مهلة اليوم':'Correction missed the one-day deadline','منطقة الرفع — الرافعة البرجية ٢':'Lifting area — tower crane 2','رفع حمولة فوق ممر عمال دون إخلاء المنطقة':'Load lifted over a workers walkway without clearing the area','خطة الرفع المعتمدة بالمشروع':'Approved project lifting plan','مشرف الرفع بالمقاول':'Contractor lifting supervisor','أُخلي الممر وأُعيدت خطة الرفع':'Walkway cleared and lifting plan reissued','مهندس الإشراف':'Supervising consultant','مهندس الإشراف (عينة)':'Supervising consultant (sample)','الدور الثاني — فتحة مصعد':'Second floor — lift opening','فتحة أرضية مغطاة بلوح خشب غير مثبت وبلا علامة':'Floor opening covered by an unsecured, unmarked timber board','اشتراطات حماية الفتحات بالمشروع':'Project opening-protection requirements'};
const sv=v=>lang==='en'&&SAMPLE_EN[v]?SAMPLE_EN[v]:v;
const today=()=>new Date().toISOString().slice(0,10);
function save(){try{localStorage.setItem(LS,JSON.stringify(store));}catch(e){}}
function isDemo(){try{const tier=window.HSEyeCurrentTier?window.HSEyeCurrentTier():'demo';
 return['basic','pro','consultant'].indexOf(tier)<0;}catch(e){return true;}}
function own(){return(store.records||[]).filter(r=>!r.sample);}let editCs=null;
function demoFull(){return isDemo()&&own().length>=10;}
function stamp(){return isDemo()?'\n\n'+t('نسخة تجريبية — HSEye Demo','Demo version — HSEye Demo'):'';}
function demoNote(){return isDemo()?'<p class="note">'+t('نسخة تجريبية: التقارير مختومة والحفظ حتى 10 سجلات. فعّل اشتراكك للحفظ بلا حد وبلا ختم.',
 'Demo: reports are stamped and saving is capped at 10 records. Activate a subscription for unlimited clean saving.')+'</p>':'';}
if(!store.records){
 const now=new Date();const iso=d=>{const x=new Date(now);x.setDate(x.getDate()+d);return x.toISOString();};
 const mk=(inp,d,extra)=>{const r=C.recordVisit(inp,iso(d)).record;return Object.assign(r,{sample:true},extra||{});};
 store.records=[
  mk({photoRef:'sample-scaffold',observation:'سقالة بلا درابزين علوي وعمال يعملون على الحافة',location:'الواجهة الشمالية — سقالة الدور الرابع',severity:'critical',requirementRef:'اشتراطات السلامة بالمشروع — بند العمل على ارتفاع',noticeTo:'مدير موقع المقاول',consultant:'مهندس الإشراف (عينة)'},0,{escalations:[{at:iso(0),to:'المالك',note:'أُوقف العمل وصُعّد كتابةً في نفس اليوم',stopWork:true}]}),
  mk({photoRef:'sample-excavation',observation:'حفر عميق بلا تدعيم جانبي وبلا سلّم خروج',location:'حفرة الأساسات — المحور ج',severity:'high',requirementRef:'مواصفات الحفر والتدعيم بالمشروع',noticeTo:'مهندس تنفيذ المقاول',consultant:'مهندس الإشراف (عينة)'},-4,{escalations:[{at:iso(-2),to:'مدير مشروع المقاول',note:'تأخر التصحيح عن مهلة اليوم',stopWork:false}]}),
  mk({photoRef:'sample-lifting',observation:'رفع حمولة فوق ممر عمال دون إخلاء المنطقة',location:'منطقة الرفع — الرافعة البرجية ٢',severity:'high',requirementRef:'خطة الرفع المعتمدة بالمشروع',noticeTo:'مشرف الرفع بالمقاول',consultant:'مهندس الإشراف (عينة)'},-3,{status:'closed',afterPhotoRef:'sample-after-lifting',closureNote:'أُخلي الممر وأُعيدت خطة الرفع',verifiedBy:'مهندس الإشراف',closedAt:iso(-2)}),
  mk({photoRef:'sample-opening',observation:'فتحة أرضية مغطاة بلوح خشب غير مثبت وبلا علامة',location:'الدور الثاني — فتحة مصعد',severity:'high',requirementRef:'اشتراطات حماية الفتحات بالمشروع',noticeTo:'مهندس تنفيذ المقاول',consultant:'مهندس الإشراف (عينة)'},0,{})
 ];save();}
function statusLabel(r){const s=C.statusOf(r,today());
 return s==='closed'?t('مغلق بصورة بعد','Closed with after-photo'):s==='overdue'?t('متأخر','Overdue'):t('مفتوح داخل المهلة','Open within deadline');}
function card(r){const ch=C.evidenceChain(r);
 return'<div class="rec-card"><p><strong>'+esc(r.id)+' — '+esc(sv(r.location))+'</strong> <span class="meta">'+esc(C.SEV[r.severity][lang])+(r.sample?' · '+t('عينة افتراضية','sample'):'')+'</span></p>'+
 '<p>'+esc(sv(r.observation))+'</p>'+
 '<p class="meta">'+t('مرجع الاشتراط: ','Requirement: ')+esc(sv(r.requirementRef))+' · '+t('أُخطر: ','Notified: ')+esc(sv(r.noticeTo))+' '+esc(String(r.noticeAt).slice(0,10))+' · '+t('مهلة التصحيح: ','Due: ')+esc(r.due)+'</p>'+
 '<p class="meta">'+(r.stopWork?'⛔ '+t('إيقاف عمل سارٍ','Stop-work in force')+' · ':'')+esc(statusLabel(r))+' · '+t('سلسلة الإثبات ','Evidence chain ')+ch.done+'/'+ch.total+(ch.complete?' ✓':' — '+t('ناقص: ','missing: ')+ch.links.filter(l=>!l.ok).map(l=>lang==='en'?(l.en||l.ar):l.ar).join('، '))+'</p>'+
 (r.escalations.length?'<p class="meta">'+t('تصعيدات: ','Escalations: ')+r.escalations.map(e=>esc(String(e.at).slice(0,10))+' → '+esc(sv(e.to))+': '+esc(sv(e.note))).join(' | ')+'</p>':'')+
 (r.status==='closed'?'<p class="meta">'+t('التصحيح: ','Correction: ')+esc(sv(r.closureNote))+' · '+t('تحقق: ','Verified by: ')+esc(sv(r.verifiedBy))+'</p>':'')+
 (r.sample?'':'<div class="row"><button type="button" class="small alt" data-editcs="'+esc(r.id)+'">'+t('تعديل','Edit')+'</button>'+(r.status!=='closed'?'<button type="button" class="small alt" data-esc="'+esc(r.id)+'">'+t('تصعيد','Escalate')+'</button><button type="button" class="small" data-close="'+esc(r.id)+'">'+t('إغلاق بصورة بعد','Close with after-photo')+'</button>':'')+
 '<button type="button" class="small danger2" data-del="'+esc(r.id)+'">'+t('حذف','Delete')+'</button></div><div id="act-'+esc(r.id)+'"></div>')+'</div>';}
function reportText(){const s=C.packSummary(store.records,today());
 const lines=[t('عين السلامة HSEye — ملف إثبات إشراف الاستشاري','HSEye — Consultant supervision evidence file'),
  t('التاريخ: ','Date: ')+today(),
  t('السجلات: ','Records: ')+s.total+' · '+t('مفتوح: ','Open: ')+s.open+' · '+t('متأخر: ','Overdue: ')+s.overdue+' · '+t('مغلق: ','Closed: ')+s.closed+' · '+t('إيقافات عمل: ','Stop-works: ')+s.stopWork+' · '+t('تصعيدات: ','Escalations: ')+s.escalated,
  t('نسبة الإغلاق: ','Closure rate: ')+s.closureRate+'% · '+t('اكتمال سلاسل الإثبات: ','Evidence completeness: ')+s.evidenceRate+'%',''];
 store.records.forEach(r=>{const ch=C.evidenceChain(r);
  lines.push(r.id+' — '+sv(r.location)+' ['+C.SEV[r.severity][lang]+']'+(r.sample?' ('+t('عينة افتراضية','sample')+')':''));
  lines.push('  '+sv(r.observation));
  lines.push('  '+t('مرجع: ','Requirement: ')+sv(r.requirementRef)+' | '+t('أُخطر: ','Notified: ')+sv(r.noticeTo)+' '+String(r.noticeAt).slice(0,10)+' | '+t('مهلة: ','Due: ')+r.due+' | '+statusLabel(r)+(r.stopWork?' | ⛔ '+t('إيقاف عمل','stop-work'):''));
  r.escalations.forEach(e=>lines.push('  '+t('تصعيد ','Escalation ')+String(e.at).slice(0,10)+' → '+sv(e.to)+': '+sv(e.note)));
  if(r.status==='closed')lines.push('  '+t('إغلاق بصورة بعد: ','Closed with after-photo: ')+sv(r.closureNote)+' — '+t('تحقق: ','verified by: ')+sv(r.verifiedBy));
  lines.push('  '+t('سلسلة الإثبات ','Evidence chain ')+ch.done+'/'+ch.total);});
 lines.push('',t('الملف يوثّق الإشراف ولا يمنح حصانة قانونية ولا يضمن قرار أي جهة رقابية.','This file documents supervision; it grants no legal immunity and guarantees no regulator decision.'));
 return lines.join('\n')+stamp();}
function share(text){if(window.HSEyeIntlForms)window.HSEyeIntlForms.shareTextAsFile(text,lang,'consultant');}
function photoName(input,cb){const f=input.files&&input.files[0];cb(f?f.name:'');}
/* Designed A4 print via the intl-forms engine (textToSpec -> printDesigned);
   plain-text window fallback if the engine is absent or fails, so printing
   never breaks on a partial offline cache. Text/share paths unchanged. */
function printReport(txt){const F=window.HSEyeIntlForms;
 if(F&&F.printDesigned&&F.textToSpec){try{
  let brand={name:'',logo:''};
  if(!isDemo()){try{const b=JSON.parse(localStorage.getItem('hseye-brand')||'null');
   if(b)brand={name:b.name||'',logo:b.logo||''};}catch(e){}}
  if(F.printDesigned(F.textToSpec(txt,{lang:lang,id:'consultant',
   meta:{company:brand.name,logoUrl:brand.logo||undefined,demo:isDemo(),
    dateISO:new Date().toISOString().slice(0,10)}})))return;
 }catch(e){}}
 const w=window.open('','_blank');if(w){w.document.write('<pre style="font-family:sans-serif;white-space:pre-wrap;direction:'+(lang==='en'?'ltr':'rtl')+'">'+esc(txt)+'</pre>');w.document.close();w.focus();w.print();}}
function render(){lang=localStorage.getItem('safety-inspection-lang')==='en'?'en':'ar';
 const root=$('modulesRoot');const s=C.packSummary(store.records,today());
 root.innerHTML='<div class="card"><div class="row" style="margin:0 0 8px"><button type="button" class="small alt" id="csBack">← '+t('رجوع','Back')+'</button></div>'+
 '<h2>🧾 '+t('ملف إثبات إشراف الاستشاري','Consultant supervision evidence file')+'</h2>'+
 '<p class="tagline">'+t('سلسلة إثبات كاملة لكل زيارة: صورة موثقة، مرجع اشتراط، إخطار مقاول مؤرخ باسم مستلمه، مهلة تصحيح، ثم إغلاق بصورة «بعد» أو تصعيد/إيقاف عمل موثق، باسم الاستشاري المشرف. لو دخل مفتش موقعك بكرة، توريه في دقيقة أنك بلّغت وأوقفت الخطر.',
  'A complete evidence chain per visit: documented photo, requirement reference, dated contractor notice with recipient name, correction deadline, then closure with an after-photo or documented escalation/stop-work, signed by the supervising consultant.')+'</p>'+demoNote()+
 '<p class="note">'+t('السجلات: ','Records: ')+s.total+' · '+t('مفتوح: ','Open: ')+s.open+' · '+t('متأخر: ','Overdue: ')+s.overdue+' · '+t('مغلق: ','Closed: ')+s.closed+' · '+t('نسبة الإغلاق: ','Closure: ')+s.closureRate+'% · '+t('اكتمال الإثبات: ','Evidence: ')+s.evidenceRate+'%</p>'+
 '<div class="row"><button type="button" id="csShare">'+t('مشاركة ملف Word — ملف الإثبات','Share Word file — evidence file')+'</button>'+
 '<button type="button" class="alt" id="csPrint">'+t('طباعة / حفظ PDF','Print / save PDF')+'</button></div>'+
 '<h3>'+t('السجلات','Records')+' ('+store.records.length+')</h3>'+store.records.map(card).join('')+
 '<h3>'+t(editCs?'تعديل سجل محفوظ':'تسجيل زيارة / ملاحظة جديدة',editCs?'Edit saved record':'Record a new visit / observation')+'</h3>'+
 '<label>'+t('صورة الملاحظة','Observation photo')+'</label><input id="csPhoto" type="file" accept="image/*" capture="environment">'+
 '<label>'+t('الملاحظة','Observation')+'</label><input id="csObs">'+
 '<label>'+t('الموقع داخل المشروع','Location in project')+'</label><input id="csLoc">'+
 '<label>'+t('الخطورة','Severity')+'</label><select id="csSev">'+Object.keys(C.SEV).map(k=>'<option value="'+k+'">'+esc(C.SEV[k][lang])+'</option>').join('')+'</select>'+
 '<label>'+t('مرجع الاشتراط (بند عقد/مواصفة/لائحة)','Requirement reference (contract clause / specification / regulation)')+'</label><input id="csRef">'+
 '<label>'+t('أُخطر — اسم مسؤول المقاول','Notified — contractor responsible name')+'</label><input id="csNotice">'+
 '<label>'+t('اسم الاستشاري المشرف','Supervising consultant name')+'</label><input id="csConsultant">'+
 (editCs?'<p class="note">'+t('الصورة الحالية محفوظة ما لم تختر صورة جديدة.','The current photo is kept unless you choose a new one.')+'</p>':'')+
 '<div class="row"><button type="button" id="csAdd">'+t(editCs?'حفظ التعديل':'حفظ السجل',editCs?'Save edit':'Save record')+'</button>'+(editCs?'<button type="button" class="alt" id="csCancelEdit">'+t('إلغاء التعديل','Cancel edit')+'</button>':'')+'</div><p class="note" id="csMsg"></p>'+
 '<p class="note">'+t('المهلات: حرجة/عالية يوم، متوسطة ٣ أيام، منخفضة ٧ أيام. الملاحظة الحرجة تسجل إيقاف عمل فوريًا. الملف يوثّق الإشراف ولا يمنح حصانة قانونية.',
  'Deadlines: critical/high 1 day, medium 3 days, low 7 days. A critical observation records an immediate stop-work. This file documents supervision; it grants no legal immunity.')+'</p></div>';
 $('csBack').onclick=()=>{if(window.HSEyeModulesUI)window.HSEyeModulesUI.renderHome();};
 $('csShare').onclick=()=>share(reportText());
 if(window.HSEyeIntlForms&&window.HSEyeIntlForms.mountActions)window.HSEyeIntlForms.mountActions($('csShare'),()=>reportText(),lang,'consultant');
 $('csPrint').onclick=()=>printReport(reportText());
 $('csAdd').onclick=()=>{if(!editCs&&demoFull()){$('csMsg').textContent=t('وصلت لحد النسخة التجريبية (10 سجلات).','Demo limit reached (10 records).');return;}
  const old=editCs?store.records.find(x=>x.id===editCs):null;
  if(editCs&&!old){editCs=null;render();return;}
  photoName($('csPhoto'),name=>{const r=C.recordVisit({photoRef:name||(old?old.photoRef:''),observation:$('csObs').value,location:$('csLoc').value,
   severity:$('csSev').value,requirementRef:$('csRef').value,noticeTo:$('csNotice').value,consultant:$('csConsultant').value},
   old?old.noticeAt:undefined);
   if(!r.ok){$('csMsg').textContent=r.errors.join(' — ');return;}
   if(old){const rec=Object.assign({},old,r.record,{id:old.id,at:old.at,noticeAt:old.noticeAt,
     status:old.status,escalations:old.escalations,afterPhotoRef:old.afterPhotoRef,
     closureNote:old.closureNote,verifiedBy:old.verifiedBy,closedAt:old.closedAt,
     gps:old.gps,photoHash:name?'':old.photoHash,stopWork:old.stopWork||r.record.stopWork});
    store.records=store.records.map(x=>x.id===old.id?rec:x);editCs=null;}
   else{r.record.id='CS-'+Date.now().toString(36).toUpperCase();store.records.unshift(r.record);}
   save();render();});};
 const csCancel=$('csCancelEdit');if(csCancel)csCancel.onclick=()=>{editCs=null;render();};
 root.querySelectorAll('[data-editcs]').forEach(b=>b.onclick=()=>{const r=store.records.find(x=>x.id===b.dataset.editcs);
  if(!r||r.sample)return;editCs=r.id;render();
  $('csObs').value=r.observation||'';$('csLoc').value=r.location||'';$('csSev').value=r.severity;
  $('csRef').value=r.requirementRef||'';$('csNotice').value=r.noticeTo||'';$('csConsultant').value=r.consultant||'';
  const f=$('csObs');if(f.scrollIntoView)f.scrollIntoView({behavior:'smooth',block:'center'});if(f.focus)f.focus();});
 root.querySelectorAll('[data-del]').forEach(b=>b.onclick=()=>{if(editCs===b.dataset.del)editCs=null;
  store.records=store.records.filter(r=>r.id!==b.dataset.del);save();render();});
 root.querySelectorAll('[data-esc]').forEach(b=>b.onclick=()=>{const r=store.records.find(x=>x.id===b.dataset.esc);
  const el=$('act-'+r.id);el.innerHTML='<label>'+t('صعّدت لمن؟','Escalated to whom?')+'</label><input id="escTo-'+r.id+'">'+
   '<label>'+t('سبب التصعيد','Escalation reason')+'</label><input id="escNote-'+r.id+'">'+
   '<label style="display:block;font-weight:400"><input type="checkbox" id="escStop-'+r.id+'" style="width:auto"> '+t('إيقاف عمل','Stop work')+'</label>'+
   '<div class="row"><button type="button" class="small" id="escGo-'+r.id+'">'+t('حفظ التصعيد','Save escalation')+'</button></div><p class="note" id="escMsg-'+r.id+'"></p>';
  $('escGo-'+r.id).onclick=()=>{const res=C.escalate(r,{to:$('escTo-'+r.id).value,note:$('escNote-'+r.id).value,stopWork:$('escStop-'+r.id).checked});
   if(!res.ok){$('escMsg-'+r.id).textContent=res.errors.join(' — ');return;}
   store.records=store.records.map(x=>x.id===r.id?res.record:x);save();render();};});
 root.querySelectorAll('[data-close]').forEach(b=>b.onclick=()=>{const r=store.records.find(x=>x.id===b.dataset.close);
  const el=$('act-'+r.id);el.innerHTML='<label>'+t('صورة «بعد»','After photo')+'</label><input id="clPhoto-'+r.id+'" type="file" accept="image/*" capture="environment">'+
   '<label>'+t('ماذا صحّح المقاول فعلًا؟','What did the contractor actually correct?')+'</label><input id="clNote-'+r.id+'">'+
   '<label>'+t('من تحقق ميدانيًا؟','Who verified on site?')+'</label><input id="clBy-'+r.id+'">'+
   '<div class="row"><button type="button" class="small" id="clGo-'+r.id+'">'+t('إغلاق السجل','Close record')+'</button></div><p class="note" id="clMsg-'+r.id+'"></p>';
  $('clGo-'+r.id).onclick=()=>{photoName($('clPhoto-'+r.id),name=>{
   const res=C.close(r,{afterPhotoRef:name,closureNote:$('clNote-'+r.id).value,verifiedBy:$('clBy-'+r.id).value});
   if(!res.ok){$('clMsg-'+r.id).textContent=res.errors.join(' — ');return;}
   store.records=store.records.map(x=>x.id===r.id?res.record:x);save();render();});};});
 window.scrollTo({top:0});}
function mountHome(el){if(!el)return;lang=localStorage.getItem('safety-inspection-lang')==='en'?'en':'ar';
 const s=C.packSummary(store.records,today());
 const div=document.createElement('div');div.className='card';
 div.innerHTML='<h2>'+t('إثبات إشراف الاستشاري','Consultant supervision evidence')+'</h2>'+
  (s.overdue?'<p class="note">⚠ '+s.overdue+' '+t('سجل متأخر — افتح الملف وصعّد أو أغلق بصورة بعد.','overdue records — open the file to escalate or close with an after-photo.')+'</p>':'')+
  '<div class="mod-grid"><button type="button" class="mod-tile" id="csTile"><strong>🧾 '+t('ملف إثبات إشراف الاستشاري','Consultant supervision evidence file')+'</strong><span>'+
  t('كل زيارة بسلسلة إثبات كاملة: صورة ومرجع وإخطار مؤرخ ومهلة وإغلاق بصورة بعد أو تصعيد موثق.','Every visit with a full evidence chain: photo, reference, dated notice, deadline, closure with after-photo or documented escalation.')+
  '</span></button></div>'+demoNote();
 el.appendChild(div);
 div.querySelector('#csTile').onclick=render;}
window.HSEyeConsultantUI={mountHome,render};
})();
