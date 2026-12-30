/* Change-gate UI — local prototype 2026-12-28, unpublished.
   Register any change the moment it is noticed; five questions before
   implementation; no approval without a named approver and signature;
   temporary fixes expire and escalate; emergency-procedure changes
   need a documented simulation. On-device only. */
(function(){'use strict';const D=window.HSEyeChangeGate;if(!D)return;
const LS='hseye-change-gate-local-v1';
function detectLang(){try{const saved=localStorage.getItem('safety-inspection-lang');if(saved==='en'||saved==='ar')return saved;const q=new URLSearchParams(location.search).get('lang');if(q==='en'||q==='ar')return q;}catch(e){}return document.documentElement.lang==='en'?'en':'ar';}
let lang=detectLang();let editingUid=null;/* edit-in-place same uid; editing approved/completed/rejected = revised draft needing re-approval */
let store={changes:null};
try{store=Object.assign(store,JSON.parse(localStorage.getItem(LS)||'{}'));}catch(e){}
const $=id=>document.getElementById(id),esc=s=>String(s==null?'':s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
const t=(a,e)=>lang==='en'?e:a;
function save(){try{localStorage.setItem(LS,JSON.stringify(store));}catch(e){}}
function isDemo(){try{return['basic','pro','consultant'].indexOf(window.HSEyeCurrentTier?window.HSEyeCurrentTier():'demo')<0;}catch(e){return true;}}
if(!store.changes){store.changes=D.sample(new Date().toISOString(),lang);store.sampleLang=lang;}
function ensureSamples(){lang=detectLang();
 if(store.sampleLang!==lang&&store.changes.some(c=>c.sample)){
  store.changes=D.sample(new Date().toISOString(),lang).concat(store.changes.filter(c=>!c.sample));
  store.sampleLang=lang;save();}}
save();
const own=()=>store.changes.filter(c=>!c.sample);
const demoNote=()=>isDemo()?'<p class="note">'+t('نسخة تجريبية: التقارير مختومة والحفظ حتى 10 تغييرات خاصة.','Demo: stamped reports, up to 10 own changes.')+'</p>':'';
function share(txt){if(window.HSEyeIntlForms)window.HSEyeIntlForms.shareTextAsFile(txt,lang,'change-gate');}
function download(name,txt){const a=document.createElement('a');
 a.href=URL.createObjectURL(new Blob([window.HSEyeExcel.workbookFromDelimited(txt,lang==='en'?'Change gate':'بوابة التغيير',lang!=='en')],{type:'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet'}));
 a.download=name;a.click();setTimeout(()=>URL.revokeObjectURL(a.href),2000);}
const today=()=>new Date().toISOString().slice(0,10);
function assessForm(c){
 return '<h4>'+t('التقييم المصغر — خمسة أسئلة قبل التنفيذ','Mini assessment — five questions before implementation')+'</h4>'+
 '<label>'+t('١ — ما الذي تغيّر بالضبط','1 — What exactly changed')+'</label><input id="cgq1_'+esc(c.uid)+'" value="'+esc(c.whatChanged||'')+'">'+
 '<label>'+t('٢ — من يتأثر','2 — Who is affected')+'</label><input id="cgq2_'+esc(c.uid)+'" value="'+esc(c.whoAffected||'')+'">'+
 '<label>'+t('منطقة الأثر','Impact zone')+'</label><input id="cgq2z_'+esc(c.uid)+'" value="'+esc(c.impactZone||'')+'">'+
 '<label>'+t('٣ — أسوأ سيناريو','3 — Worst case')+'</label><input id="cgq3_'+esc(c.uid)+'" value="'+esc(c.worstCase||'')+'">'+
 '<label>'+t('٤ — الضابط البديل','4 — Alternative control')+'</label><input id="cgq4_'+esc(c.uid)+'" value="'+esc(c.alternativeControl||'')+'">'+
 '<label>'+t('من يتحقق من الضابط بالصورة','Who verifies the control with a photo')+'</label><input id="cgq4v_'+esc(c.uid)+'" value="'+esc(c.controlVerifier||'')+'">'+
 '<label>'+t('صورة التحقق من الضابط','Control verification photo')+'</label>'+
 '<input id="cgq4p_'+esc(c.uid)+'" type="file" accept="image/*" capture="environment">'+
 '<label>'+t('أو مرجع صورة التحقق','Or verification photo reference')+'</label><input id="cgq4r_'+esc(c.uid)+'" value="'+esc(c.controlPhotoRef||'')+'">'+
 '<label>'+t('٥ — لو حل مؤقت: تاريخ انتهاء صلاحيته','5 — If a temporary fix: its expiry date')+'</label>'+
 '<input id="cgq5_'+esc(c.uid)+'" type="date" value="'+esc(c.temporaryExpiry||'')+'">'+
 '<div class="row"><button type="button" data-cgassess="'+esc(c.uid)+'">📝 '+
 t('احفظ التقييم','Save assessment')+'</button></div>';}
function approveForm(c){
 let h='<h4>'+t('الاعتماد — مسؤول مسمّى وتوقيع','Approval — named manager and signature')+'</h4>';
 if(D.isEmergency(c))h+='<p class="note">🚨 '+t('تعديل إجراء طوارئ: لا اعتماد قبل محاكاة موثقة تجاوب أين يذهب الخطر ومن يقف هناك.','Emergency-procedure change: no approval before a documented simulation answering where the hazard goes and who stands there.')+'</p>'+
 '<label>'+t('مرجع المحاكاة الموثقة','Documented simulation reference')+'</label><input id="cgsr_'+esc(c.uid)+'" value="'+esc(c.simulationRef||'')+'">'+
 '<label>'+t('تاريخ المحاكاة','Simulation date')+'</label><input id="cgsd_'+esc(c.uid)+'" type="date" value="'+esc(c.simulationDate||'')+'">'+
 '<label>'+t('أين يذهب الخطر','Where does the hazard go')+'</label><input id="cghw_'+esc(c.uid)+'" value="'+esc(c.hazardGoesWhere||'')+'">'+
 '<label>'+t('ومن يقف هناك','And who stands there')+'</label><input id="cgws_'+esc(c.uid)+'" value="'+esc(c.whoStandsThere||'')+'">';
 h+='<label>'+t('المسؤول المعتمد (غير طالب التغيير)','Approving manager (not the requester)')+'</label><input id="cgap_'+esc(c.uid)+'">'+
 '<label>'+t('توقيع المسؤول','Manager signature')+'</label><input id="cgsg_'+esc(c.uid)+'" placeholder="'+t('اكتب الاسم توقيعًا','Type the name as signature')+'">'+
 '<div class="row"><button type="button" data-cgapprove="'+esc(c.uid)+'">🖊 '+
 t('اعتمد التنفيذ','Approve implementation')+'</button>'+
 '<button type="button" class="alt" data-cgreject="'+esc(c.uid)+'">'+
 t('ارفض التغيير','Reject the change')+'</button></div>'+
 '<label>'+t('سبب الرفض لو رفضت','Rejection reason if rejecting')+'</label><input id="cgrj_'+esc(c.uid)+'">';
 return h;}
function completeForm(c){
 return '<h4>'+t('إثبات التنفيذ','Prove implementation')+'</h4>'+
 '<label>'+t('صورة بعد التنفيذ','After-implementation photo')+'</label>'+
 '<input id="cgcp_'+esc(c.uid)+'" type="file" accept="image/*" capture="environment">'+
 '<label>'+t('أو مرجع صورة التنفيذ','Or implementation photo reference')+'</label><input id="cgcr_'+esc(c.uid)+'">'+
 '<label>'+t('من تحقق من التنفيذ','Who verified implementation')+'</label><input id="cgcv_'+esc(c.uid)+'">'+
 '<div class="row"><button type="button" data-cgcomplete="'+esc(c.uid)+'">✅ '+
 t('سجّل التنفيذ المتحقق','Record verified implementation')+'</button></div>';}
function card(c){const now=new Date().toISOString(),ty=D.typeOf(c.type),st=D.statusOf(c.status),
 expired=D.expiredTemporary(c,now),od=D.expiryOverdueDays(c,now),
 lvl=expired?D.levelOf(D.escalation(c,now)):null;
 let h='<div class="card"><h3>'+esc(c.title)+
  (c.sample?' <span class="meta">'+t('(عينة افتراضية)','(sample)')+'</span>':'')+'</h3>'+
  '<p class="note">📍 '+esc(c.site)+' · '+esc(lang==='en'?ty.en:ty.ar)+
  (D.isTemporary(c)?' · ⏳ '+t('مؤقت','Temporary'):'')+
  (D.isEmergency(c)?' · 🚨 '+t('إجراء طوارئ','Emergency procedure'):'')+
  '<br>'+t('الحالة: ','Status: ')+'<strong>'+esc(lang==='en'?st.en:st.ar)+'</strong>'+
  ' · '+t('سجل ','Registered ')+esc(c.createdAt||'')+
  (c.requestedBy?' · '+t('طالب التغيير: ','Requested by: ')+esc(c.requestedBy):'')+'</p>'+
  (c.revisedAt?'<p class="note">✎ '+t('مسودة معدّلة بعد اعتماد سابق — تحتاج اعتمادًا جديدًا. آخر تعديل ','Revised draft after a previous approval — needs fresh approval. Last revised ')+esc(c.revisedAt)+'</p>':'')+
  (c.sample?'':'<div class="row"><button type="button" class="small alt" data-cgedit="'+esc(c.uid)+'">✎ '+t('تعديل','Edit')+'</button></div>');
 if(c.whatChanged)h+='<p class="note">🔀 '+esc(c.whatChanged)+
  '<br>👥 '+esc(c.whoAffected||'')+' — '+esc(c.impactZone||'')+
  '<br>⚠️ '+t('أسوأ سيناريو: ','Worst case: ')+esc(c.worstCase||'')+
  '<br>🛡 '+t('الضابط البديل: ','Alternative control: ')+esc(c.alternativeControl||'')+
  ' ('+esc(c.controlVerifier||'')+' · '+esc(c.controlPhotoRef||'')+')'+
  (c.temporaryExpiry?'<br>📅 '+t('ينتهي المؤقت: ','Temporary expires: ')+esc(c.temporaryExpiry):'')+'</p>';
 if(expired)h+='<p class="note">🔴 '+t('الحل المؤقت منتهي من ','Temporary fix expired ')+od+
  t(' يوم — مصعّد الآن إلى: ',' days ago — escalated now to: ')+
  '<strong>'+esc(lang==='en'?lvl.en:lvl.ar)+'</strong></p>';
 if(D.isEmergency(c)&&D.simulationMissing(c).length&&c.status!=='completed'&&c.status!=='rejected')
  h+='<p class="note">🚨 '+t('بلا محاكاة موثقة بعد — الاعتماد مقفول.','No documented simulation yet — approval is locked.')+'</p>';
 if(c.status==='approved')h+='<p class="note">🖊 '+t('معتمد بتوقيع ','Approved and signed by ')+
  esc(c.approverName||'')+' · '+esc(c.approvedAt||'')+'</p>';
 if(c.status==='rejected')h+='<p class="note">⛔ '+t('مرفوض: ','Rejected: ')+esc(c.rejectReason||'')+
  ' — '+esc(c.approverName||'')+'</p>';
 if(c.status==='completed')h+='<p class="note">✅ '+t('منفذ ومتحقق بواسطة ','Implemented and verified by ')+
  esc(c.verifierName||'')+' · '+esc(c.completedAt||'')+' — '+esc(c.implementationPhotoRef||'')+'</p>';
 if(c.status==='unassessed')h+=assessForm(c);
 if(c.status==='assessed')h+=assessForm(c)+approveForm(c);
 if(c.status==='approved')h+=completeForm(c);
 return h+'</div>';}
function render(){ensureSamples();lang=detectLang();
 const now=new Date().toISOString(),b=D.dashboard(store.changes,now);
 const ed=editingUid?store.changes.find(c=>c.uid===editingUid):null;if(editingUid&&!ed)editingUid=null;
 $('modulesRoot').innerHTML='<div class="card"><div class="row"><button type="button" class="small alt" id="cgBack">← '+t('رجوع','Back')+'</button></div>'+
 '<h2>🚪 '+t('بوابة التغيير — قيّم قبل ما تنفذ','Change gate — assess before you implement')+'</h2>'+
 '<p class="tagline">'+t('أي تغيير في إجراء أو معدة أو مادة أو مسار أو حل مؤقت يفتح تقييم خطر صغير قبل التنفيذ لا بعده، ولا اعتماد إلا بتوقيع مسؤول مسمّى، والحل المؤقت له تاريخ انتهاء يصعّد وحده.','Any change to a procedure, equipment, material, route or temporary fix opens a small risk assessment before implementation, not after; no approval without a named manager signature, and a temporary fix carries an expiry date that escalates on its own.')+'</p>'+
 '<p class="note">🎯 '+t('تغييرات بلا تقييم: ','Unassessed changes: ')+'<strong>'+b.unassessed+'</strong> '+
 t('(الهدف صفر)','(target zero)')+' · '+t('حلول مؤقتة منتهية: ','Expired temporary fixes: ')+'<strong>'+b.expiredTemporary+'</strong>'+
 ' · '+t('تعديلات طوارئ بلا محاكاة: ','Emergency changes without simulation: ')+'<strong>'+b.emergencyNoSimulation+'</strong> '+
 t('(الهدف صفر)','(target zero)')+'<br>'+t('مقيّمة بانتظار الاعتماد ','Assessed awaiting approval ')+b.assessed+
 ' · '+t('معتمدة ','Approved ')+b.approved+' · '+t('منفذة ومتحققة ','Implemented and verified ')+b.completed+'</p>'+
 '<p class="note">'+t('أداة متابعة فقط، ولا تدعي مرجعًا تنظيميًا.','Follow-up aid only; no regulatory reference is claimed.')+'</p>'+demoNote()+
 '<h3>'+(ed?t('تعديل التغيير ','Edit change ')+esc(ed.uid):t('١ — سجّل التغيير لحظة ما يظهر','1 — Register the change the moment it appears'))+'</h3>'+
 (ed?'<p class="note">✎ '+t('أنت تعدّل سجلًا محفوظًا — الحفظ يحدّث نفس السجل بلا نسخة مكررة. لو كان معتمدًا أو منفذًا أو مرفوضًا، يرجع مسودة معدّلة تحتاج اعتمادًا جديدًا ولا يتجاوز الاعتماد صامتًا.','You are editing a saved record — saving updates the same record, no duplicate. If it was approved, completed or rejected, it returns as a revised draft needing fresh approval; approval is never bypassed silently.')+'</p>':'')+
 '<label>'+t('التغيير','The change')+'</label><input id="cgTitle" value="'+esc(ed?ed.title:'')+'">'+
 '<label>'+t('الموقع أو القسم','Site or department')+'</label><input id="cgSite" value="'+esc(ed?ed.site:'')+'">'+
 '<label>'+t('نوع التغيير','Change type')+'</label><select id="cgType">'+
 D.TYPES.map(x=>'<option value="'+x.id+'"'+(ed&&ed.type===x.id?' selected':'')+'>'+esc(lang==='en'?x.en:x.ar)+'</option>').join('')+'</select>'+
 '<label>'+t('طالب التغيير','Requested by')+'</label><input id="cgReq" value="'+esc(ed?ed.requestedBy||'':'')+'">'+
 '<label><input type="checkbox" id="cgTemp" style="width:auto"'+(ed&&D.isTemporary(ed)?' checked':'')+'> '+t('حل مؤقت له تاريخ انتهاء','Temporary fix with an expiry date')+'</label>'+
 '<label><input type="checkbox" id="cgEmerg" style="width:auto"'+(ed&&D.isEmergency(ed)?' checked':'')+'> '+t('يعدّل إجراء طوارئ','Modifies an emergency procedure')+'</label>'+
 '<div class="row"><button type="button" id="cgAdd" style="font-size:20px;padding:16px 22px">'+
 (ed?'✎ '+t('حفظ التعديل','Save edit'):'🚪 '+t('سجّل التغيير وافتح التقييم','Register the change and open assessment'))+'</button>'+
 (ed?'<button type="button" class="alt" id="cgCancelEdit">'+t('إلغاء التعديل — تغيير جديد','Cancel edit — new change')+'</button>':'')+'</div>'+
 '<p class="note" id="cgMsg"></p></div>'+
 '<h2>'+t('٢ — سجل التغييرات والبوابة','2 — Change register and gate')+'</h2>'+
 store.changes.map(card).join('')+
 '<div class="card"><h3>'+t('تقرير البوابة','Gate report')+'</h3>'+
 '<pre style="white-space:pre-wrap;word-break:break-word">'+
 esc(D.shareText(store.changes,{demo:isDemo(),lang,now}))+'</pre>'+
 '<div class="row"><button type="button" id="cgShare">'+t('مشاركة ملف Word — التقرير','Share Word file — report')+'</button>'+
 '<button type="button" class="alt" id="cgXlsx">'+t('تنزيل Excel ‏(.xlsx)','Download Excel (.xlsx)')+'</button></div></div>';
 $('cgBack').onclick=()=>window.HSEyeModulesUI&&window.HSEyeModulesUI.renderHome();
 if($('cgCancelEdit'))$('cgCancelEdit').onclick=()=>{editingUid=null;render();};
 document.querySelectorAll('[data-cgedit]').forEach(btn=>btn.onclick=()=>{
  if(store.changes.some(c=>c.uid===btn.dataset.cgedit)){editingUid=btn.dataset.cgedit;render();}});
 $('cgAdd').onclick=()=>{const vals={title:$('cgTitle').value,site:$('cgSite').value,
   type:$('cgType').value,requestedBy:$('cgReq').value,
   isTemporary:$('cgTemp').checked,isEmergency:$('cgEmerg').checked};
  const r=D.createChange(vals,today());
  if(!r.ok){$('cgMsg').textContent=t('التسجيل يحتاج التغيير والموقع والنوع على الأقل.',
   'Registration needs at least the change, site and type.');return;}
  if(editingUid){const i=store.changes.findIndex(c=>c.uid===editingUid);
   if(i<0){editingUid=null;render();return;}
   const old=store.changes[i],wasDecided=['approved','completed','rejected'].indexOf(old.status)>=0;
   const next=Object.assign({},old,vals,{uid:old.uid,createdAt:old.createdAt,sample:old.sample});
   if(wasDecided){next.status=old.whatChanged?'assessed':'unassessed';next.revisedAt=today();
    next.approverName='';next.approverSignature='';next.approvedAt='';next.rejectReason='';
    next.verifierName='';next.completedAt='';next.implementationPhotoRef='';}
   store.changes[i]=next;editingUid=null;save();render();return;}
  if(!D.canSave(own().length,!isDemo())){
   $('cgMsg').textContent=t('وصلت لحد النسخة التجريبية (10 تغييرات).','Demo limit reached (10 changes).');return;}
  r.change.uid='CG-'+Date.now().toString(36).toUpperCase();
  store.changes.unshift(r.change);save();render();};
 document.querySelectorAll('[data-cgassess]').forEach(btn=>btn.onclick=()=>{
  const uid=btn.dataset.cgassess,i=store.changes.findIndex(c=>c.uid===uid);
  const f=$('cgq4p_'+uid).files&&$('cgq4p_'+uid).files[0];
  const r=D.assessChange(store.changes[i],{whatChanged:$('cgq1_'+uid).value,
   whoAffected:$('cgq2_'+uid).value,impactZone:$('cgq2z_'+uid).value,
   worstCase:$('cgq3_'+uid).value,alternativeControl:$('cgq4_'+uid).value,
   controlVerifier:$('cgq4v_'+uid).value,
   controlPhotoRef:f?f.name:$('cgq4r_'+uid).value,
   temporaryExpiry:$('cgq5_'+uid).value});
  store.changes[i]=r.change;save();
  if(!r.ok){alert(t('التقييم ناقص: الخمسة أسئلة كلها مطلوبة، ومتحقق الضابط وصورته، وتاريخ انتهاء للمؤقت.',
   'Assessment incomplete: all five questions are required, plus the control verifier and photo, and an expiry date for a temporary fix.'));render();return;}
  render();});
 document.querySelectorAll('[data-cgapprove]').forEach(btn=>btn.onclick=()=>{
  const uid=btn.dataset.cgapprove,i=store.changes.findIndex(c=>c.uid===uid);
  const c=store.changes[i],inp={approverName:$('cgap_'+uid).value,
   approverSignature:$('cgsg_'+uid).value};
  if(D.isEmergency(c)){inp.simulationRef=$('cgsr_'+uid).value;
   inp.simulationDate=$('cgsd_'+uid).value;inp.hazardGoesWhere=$('cghw_'+uid).value;
   inp.whoStandsThere=$('cgws_'+uid).value;}
  const r=D.approveChange(c,inp,today());
  if(!r.ok){store.changes[i]=r.change;save();
   alert(t('لا اعتماد: التقييم كامل ومسؤول مسمّى غير طالب التغيير وتوقيعه، ومحاكاة موثقة لتعديل الطوارئ.',
    'No approval: complete assessment, a named manager who is not the requester, their signature, and a documented simulation for an emergency change.'));render();return;}
  store.changes[i]=r.change;save();render();});
 document.querySelectorAll('[data-cgreject]').forEach(btn=>btn.onclick=()=>{
  const uid=btn.dataset.cgreject,i=store.changes.findIndex(c=>c.uid===uid);
  const r=D.rejectChange(store.changes[i],{reason:$('cgrj_'+uid).value,
   approverName:$('cgap_'+uid).value},today());
  if(!r.ok){alert(t('الرفض يحتاج سببًا واسم المسؤول.','Rejection needs a reason and the manager name.'));return;}
  store.changes[i]=r.change;save();render();});
 document.querySelectorAll('[data-cgcomplete]').forEach(btn=>btn.onclick=()=>{
  const uid=btn.dataset.cgcomplete,i=store.changes.findIndex(c=>c.uid===uid);
  const f=$('cgcp_'+uid).files&&$('cgcp_'+uid).files[0];
  const r=D.completeChange(store.changes[i],
   {implementationPhotoRef:f?f.name:$('cgcr_'+uid).value,
    verifierName:$('cgcv_'+uid).value},today());
  if(!r.ok){alert(t('إثبات التنفيذ يحتاج صورة بعد التنفيذ واسم المتحقق.',
   'Proving implementation needs an after photo and the verifier name.'));return;}
  store.changes[i]=r.change;save();render();});
 $('cgShare').onclick=()=>share(D.shareText(store.changes,{demo:isDemo(),lang}));
 if(window.HSEyeIntlForms&&window.HSEyeIntlForms.mountActions)window.HSEyeIntlForms.mountActions($('cgShare'),()=>D.shareText(store.changes,{demo:isDemo(),lang}),lang,'change-gate');
 $('cgXlsx').onclick=()=>download('hseye-change-gate.xlsx',
  D.tableText(store.changes,{demo:isDemo(),lang}));
 window.scrollTo({top:0});}
function mountHome(el){if(!el)return;ensureSamples();lang=detectLang();
 const b=D.dashboard(store.changes,new Date().toISOString());
 const div=document.createElement('div');div.className='card';
 div.innerHTML='<h2>'+t('بوابة التغيير','Change gate')+'</h2>'+
 '<p class="note">🎯 '+t('بلا تقييم: ','Unassessed: ')+b.unassessed+
 ' · '+t('مؤقت منتهي: ','Expired temporary: ')+b.expiredTemporary+
 ' · '+t('طوارئ بلا محاكاة: ','Emergency without simulation: ')+b.emergencyNoSimulation+'</p>'+
 '<div class="mod-grid"><button type="button" class="mod-tile" id="cgTile"><strong>🚪 '+
 t('قيّم التغيير قبل تنفيذه','Assess the change before implementing it')+'</strong><span>'+
 t('خمسة أسئلة قبل التنفيذ، ولا اعتماد إلا بتوقيع مسؤول مسمّى، والحل المؤقت ينتهي ويصعّد، وتعديل الطوارئ بمحاكاة موثقة.','Five questions before implementation, approval only with a named manager signature, temporary fixes expire and escalate, emergency changes need a documented simulation.')+
 '</span></button></div>'+demoNote();el.appendChild(div);
 div.querySelector('#cgTile').onclick=render;}
window.HSEyeChangeGateUI={mountHome,render};})();
