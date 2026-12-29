/* Known-defect UI — local prototype 2026-12-26, unpublished.
   Isolate now + age clock: no save without isolation evidence, owner and
   repair date; escalation owner -> supervisor -> project manager; closure
   only with after-repair evidence and a verifier who is not the repairer;
   failed verification reopens. On-device only. */
(function(){'use strict';const D=window.HSEyeKnownDefect;if(!D)return;
const LS='hseye-known-defect-local-v1';
function detectLang(){try{const saved=localStorage.getItem('safety-inspection-lang');if(saved==='en'||saved==='ar')return saved;const q=new URLSearchParams(location.search).get('lang');if(q==='en'||q==='ar')return q;}catch(e){}return document.documentElement.lang==='en'?'en':'ar';}
let lang=detectLang();
let store={defects:null};
try{store=Object.assign(store,JSON.parse(localStorage.getItem(LS)||'{}'));}catch(e){}
const $=id=>document.getElementById(id),esc=s=>String(s==null?'':s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
const t=(a,e)=>lang==='en'?e:a;
function save(){try{localStorage.setItem(LS,JSON.stringify(store));}catch(e){}}
function isDemo(){try{return['basic','pro','consultant'].indexOf(window.HSEyeCurrentTier?window.HSEyeCurrentTier():'demo')<0;}catch(e){return true;}}
if(!store.defects){store.defects=D.sample(new Date().toISOString(),lang);store.sampleLang=lang;}
function ensureSamples(){lang=detectLang();
 if(store.sampleLang!==lang&&store.defects.some(d=>d.sample)){
  store.defects=D.sample(new Date().toISOString(),lang).concat(store.defects.filter(d=>!d.sample));
  store.sampleLang=lang;save();}}
save();
const own=()=>store.defects.filter(d=>!d.sample);
const demoNote=()=>isDemo()?'<p class="note">'+t('نسخة تجريبية: التقارير مختومة والحفظ حتى 10 عيوب خاصة.','Demo: stamped reports, up to 10 own defects.')+'</p>':'';
function share(txt){if(window.HSEyeIntlForms)window.HSEyeIntlForms.shareTextAsFile(txt,lang,'known-defect');}
function download(name,txt){const a=document.createElement('a');
 a.href=URL.createObjectURL(new Blob(['\ufeff'+txt],{type:'text/csv;charset=utf-8'}));
 a.download=name;a.click();setTimeout(()=>URL.revokeObjectURL(a.href),2000);}
const today=()=>new Date().toISOString().slice(0,10);
function card(d){const now=new Date().toISOString(),age=D.ageDays(d,now),
 od=D.overdueDays(d,now),lvl=D.levelOf(D.escalation(d,now)),
 sev=D.severityOf(d.severity),iso=D.isolationOf(d.isolationType);
 const head='<div class="card"><h3>'+esc(d.title)+
  (d.sample?' <span class="meta">'+t('(عينة افتراضية)','(sample)')+'</span>':'')+'</h3>'+
  '<p class="note">📍 '+esc(d.location)+' · '+esc(lang==='en'?sev.en:sev.ar)+
  ' · ⏱ '+t('العمر ','Age ')+age+' '+t('يوم','days')+
  (od?' · 🔴 '+t('متأخر ','Overdue ')+od+' '+t('يوم','days'):'')+
  (d.reopenCount?' · ↩ '+t('أعيد فتحه ','Reopened ')+d.reopenCount+'×':'')+'</p>'+
  '<p class="note">🧱 '+t('العزل المؤقت: ','Temporary isolation: ')+esc(lang==='en'?iso.en:iso.ar)+
  ' — '+esc(d.isolationRef)+'<br>👤 '+t('مالك الإصلاح: ','Repair owner: ')+esc(d.owner)+
  (d.supervisor?' · '+t('المشرف: ','Supervisor: ')+esc(d.supervisor):'')+
  '<br>📅 '+t('اكتُشف ','Discovered ')+esc(d.discoveredAt)+' · '+
  t('الإصلاح بحلول ','Repair by ')+esc(d.repairDate)+'</p>';
 if(d.status==='closed')return head+'<p class="note">✅ '+t('مغلق ومتحقق بتوقيع ','Closed and verified by ')+
  esc(d.verifier||'')+' · '+esc(d.closedAt||'')+' — '+esc(d.afterRef||'')+'</p></div>';
 return head+'<p class="note">⬆ '+t('مصعّد الآن إلى: ','Escalated now to: ')+
  '<strong>'+esc(lang==='en'?lvl.en:lvl.ar)+'</strong></p>'+
  '<h4>'+t('إغلاق بعد الإصلاح','Close after repair')+'</h4>'+
  '<label>'+t('صورة بعد الإصلاح','After-repair photo')+'</label>'+
  '<input id="ka_'+esc(d.uid)+'" type="file" accept="image/*" capture="environment">'+
  '<label>'+t('أو مرجع دليل بعد الإصلاح','Or after-repair evidence reference')+'</label>'+
  '<input id="kr_'+esc(d.uid)+'">'+
  '<label>'+t('منفذ الإصلاح','Repairer')+'</label><input id="kp_'+esc(d.uid)+'">'+
  '<label>'+t('الفاحص المتحقق (غير المنفذ)','Verifying inspector (not the repairer)')+'</label>'+
  '<input id="kv_'+esc(d.uid)+'">'+
  '<label>'+t('نتيجة التحقق','Verification result')+'</label><select id="ks_'+esc(d.uid)+'">'+
  '<option value="pass">'+t('ناجح — أغلق','Pass — close')+'</option>'+
  '<option value="fail">'+t('فاشل — أعد الفتح','Fail — reopen')+'</option></select>'+
  '<label>'+t('ملحوظة التحقق','Verification note')+'</label><input id="kn_'+esc(d.uid)+'">'+
  '<div class="row"><button type="button" data-kclose="'+esc(d.uid)+'">🖊 '+
  t('سجّل التحقق','Record verification')+'</button></div></div>';}
function render(){ensureSamples();lang=detectLang();
 const now=new Date().toISOString(),b=D.dashboard(store.defects,now);
 $('modulesRoot').innerHTML='<div class="card"><div class="row"><button type="button" class="small alt" id="kdBack">← '+t('رجوع','Back')+'</button></div>'+
 '<h2>🧱 '+t('عيب معروف — عزل فوري وساعة عمر','Known defect — isolate now, age clock')+'</h2>'+
 '<p class="tagline">'+t('لا عيب معروف يبقى مفتوحًا لحظة بلا عزل مؤقت موثق، وعمره وحده يصعّده من مالك الإصلاح للمشرف لمدير المشروع لحد إغلاق متحقق بصورة وفاحص غير المنفذ.','No known defect stays open a moment without documented temporary isolation, and its age alone escalates it from repair owner to supervisor to project manager until a verified closure with photo evidence and an inspector who is not the repairer.')+'</p>'+
 '<p class="note">🎯 '+t('عيوب معروفة بلا عزل: ','Known defects without isolation: ')+
 '<strong>'+b.unisolated+'</strong> '+t('(الهدف صفر)','(target zero)')+
 ' · '+t('مفتوحة ','Open ')+b.open+' · '+t('متوسط العمر ','Average age ')+b.avgAge+
 ' '+t('يوم','days')+' · '+t('الأقدم ','Oldest ')+b.oldestAge+' '+t('يوم','days')+
 '<br>⬆ '+t('عند المالك ','With owner ')+b.byLevel.owner+' · '+t('عند المشرف ','With supervisor ')+
 b.byLevel.supervisor+' · '+t('عند مدير المشروع ','With project manager ')+b.byLevel.pm+'</p>'+demoNote()+
 '<h3>'+t('١ — اعزل ثم سجّل','1 — Isolate, then record')+'</h3>'+
 '<label>'+t('العيب المعروف','Known defect')+'</label><input id="kdTitle">'+
 '<label>'+t('الموقع','Location')+'</label><input id="kdLoc">'+
 '<label>'+t('الخطورة','Severity')+'</label><select id="kdSev">'+
 D.SEVERITIES.map(s=>'<option value="'+s.id+'">'+esc(lang==='en'?s.en:s.ar)+'</option>').join('')+'</select>'+
 '<label>'+t('نوع العزل المؤقت المنفذ الآن','Temporary isolation done now')+'</label><select id="kdIsoType">'+
 D.ISOLATION.map(s=>'<option value="'+s.id+'">'+esc(lang==='en'?s.en:s.ar)+'</option>').join('')+'</select>'+
 '<label>'+t('صورة العزل المؤقت','Temporary isolation photo')+'</label>'+
 '<input id="kdIsoPhoto" type="file" accept="image/*" capture="environment">'+
 '<label>'+t('أو مرجع دليل العزل','Or isolation evidence reference')+'</label><input id="kdIsoRef">'+
 '<label>'+t('مالك الإصلاح','Repair owner')+'</label><input id="kdOwner">'+
 '<label>'+t('المشرف','Supervisor')+'</label><input id="kdSup">'+
 '<label>'+t('تاريخ الاكتشاف','Discovered on')+'</label><input id="kdDisc" type="date" value="'+today()+'">'+
 '<label>'+t('تاريخ الإصلاح الملتزم به','Committed repair date')+'</label><input id="kdRepair" type="date">'+
 '<div class="row"><button type="button" id="kdAdd" style="font-size:20px;padding:16px 22px">🧱 '+
 t('احفظ العيب المعزول وابدأ ساعة العمر','Save isolated defect and start the age clock')+'</button></div>'+
 '<p class="note" id="kdMsg"></p></div>'+
 '<h2>'+t('٢ — ساعة العمر والتصعيد','2 — Age clock and escalation')+'</h2>'+
 store.defects.map(card).join('')+
 '<div class="card"><h3>'+t('التقرير الأسبوعي — أقدم 5 عيوب معروفة','Weekly report — oldest 5 known defects')+'</h3>'+
 '<pre style="white-space:pre-wrap;word-break:break-word">'+
 esc(D.weeklyText(store.defects,{demo:isDemo(),lang,now}))+'</pre>'+
 '<div class="row"><button type="button" id="kdShare">'+t('مشاركة ملف Word — التقرير الأسبوعي','Share Word file — weekly report')+'</button>'+
 '<button type="button" class="alt" id="kdCsv">'+t('تنزيل CSV','Download CSV')+'</button></div></div>';
 $('kdBack').onclick=()=>window.HSEyeModulesUI&&window.HSEyeModulesUI.renderHome();
 $('kdAdd').onclick=()=>{if(!D.canSave(own().length,!isDemo())){
   $('kdMsg').textContent=t('وصلت لحد النسخة التجريبية (10 عيوب).','Demo limit reached (10 defects).');return;}
  const f=$('kdIsoPhoto').files&&$('kdIsoPhoto').files[0];
  const r=D.createDefect({title:$('kdTitle').value,location:$('kdLoc').value,
   severity:$('kdSev').value,isolationType:$('kdIsoType').value,
   isolationRef:f?f.name:$('kdIsoRef').value,owner:$('kdOwner').value,
   supervisor:$('kdSup').value,discoveredAt:$('kdDisc').value,repairDate:$('kdRepair').value});
  if(!r.ok){$('kdMsg').textContent=t('لا حفظ بلا عزل موثق ومالك إصلاح وتاريخ وموقع وخطورة — راجع الخانات الناقصة.',
   'No save without documented isolation, repair owner, date, location and severity — check the missing fields.');return;}
  r.defect.uid='KD-'+Date.now().toString(36).toUpperCase();
  store.defects.unshift(r.defect);save();render();};
 document.querySelectorAll('[data-kclose]').forEach(btn=>btn.onclick=()=>{
  const uid=btn.dataset.kclose,i=store.defects.findIndex(d=>d.uid===uid);
  const f=$('ka_'+uid).files&&$('ka_'+uid).files[0];
  const r=D.closeDefect(store.defects[i],{afterRef:f?f.name:$('kr_'+uid).value,
   repairer:$('kp_'+uid).value,verifier:$('kv_'+uid).value,
   verification:$('ks_'+uid).value,note:$('kn_'+uid).value,at:today()});
  if(!r.ok){alert(t('الإغلاق يحتاج دليل بعد الإصلاح ومنفذًا وفاحصًا غير المنفذ ونتيجة تحقق.',
   'Closure needs after-repair evidence, a repairer, a verifier who is not the repairer, and a verification result.'));return;}
  store.defects[i]=r.defect;save();render();});
 $('kdShare').onclick=()=>share(D.weeklyText(store.defects,{demo:isDemo(),lang}));
 if(window.HSEyeIntlForms&&window.HSEyeIntlForms.mountActions)window.HSEyeIntlForms.mountActions($('kdShare'),()=>D.weeklyText(store.defects,{demo:isDemo(),lang}),lang,'known-defect');
 $('kdCsv').onclick=()=>download('hseye-known-defects.csv',
  D.csv(store.defects,{demo:isDemo(),lang}));
 window.scrollTo({top:0});}
function mountHome(el){if(!el)return;ensureSamples();lang=detectLang();
 const b=D.dashboard(store.defects,new Date().toISOString());
 const div=document.createElement('div');div.className='card';
 div.innerHTML='<h2>'+t('عيب معروف — عزل فوري','Known defect — isolate now')+'</h2>'+
 '<p class="note">🎯 '+t('بلا عزل: ','Without isolation: ')+b.unisolated+
 ' · '+t('مفتوحة ','Open ')+b.open+' · '+t('الأقدم ','Oldest ')+b.oldestAge+
 ' '+t('يوم','days')+' · '+t('عند مدير المشروع ','With project manager ')+b.byLevel.pm+'</p>'+
 '<div class="mod-grid"><button type="button" class="mod-tile" id="kdTile"><strong>🧱 '+
 t('ساعة عمر العيب المعروف','Known-defect age clock')+'</strong><span>'+
 t('عزل مؤقت موثق قبل الحفظ، وتصعيد بالعمر والخطورة، ولا إغلاق إلا بصورة وفاحص غير المنفذ.','Documented temporary isolation before saving, escalation by age and severity, closure only with photo evidence and an inspector who is not the repairer.')+
 '</span></button></div>'+demoNote();el.appendChild(div);
 div.querySelector('#kdTile').onclick=render;}
window.HSEyeKnownDefectUI={mountHome,render};})();
