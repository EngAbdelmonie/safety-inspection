/* Outside-hoarding UI — local prototype 2026-12-27, unpublished.
   Boundary map per side with declared fall-reach formula and public
   exclusion, public-side photos, demolition hold points signed by the
   competent person with photo evidence, documented stop/reopen,
   three-party responsibilities, daily external hoarding check.
   On-device only. */
(function(){'use strict';const D=window.HSEyeOutsideHoarding;if(!D)return;
const LS='hseye-outside-hoarding-local-v1';
function detectLang(){try{const saved=localStorage.getItem('safety-inspection-lang');if(saved==='en'||saved==='ar')return saved;const q=new URLSearchParams(location.search).get('lang');if(q==='en'||q==='ar')return q;}catch(e){}return document.documentElement.lang==='en'?'en':'ar';}
let lang=detectLang();let editing=null,editingStep=null,editingCheck=null;/* edit-in-place same site/side/step/check ids; signed hold points & responsibilities locked; side edit resets exclusion confirmation */
let store={sites:null};
try{store=Object.assign(store,JSON.parse(localStorage.getItem(LS)||'{}'));}catch(e){}
const $=id=>document.getElementById(id),esc=s=>String(s==null?'':s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
const t=(a,e)=>lang==='en'?e:a;
function save(){try{localStorage.setItem(LS,JSON.stringify(store));}catch(e){}}
function isDemo(){try{return['basic','pro','consultant'].indexOf(window.HSEyeCurrentTier?window.HSEyeCurrentTier():'demo')<0;}catch(e){return true;}}
if(!store.sites){store.sites=D.sample(new Date().toISOString(),lang);store.sampleLang=lang;}
function ensureSamples(){lang=detectLang();
 if(store.sampleLang!==lang&&store.sites.some(s=>s.sample)){
  store.sites=D.sample(new Date().toISOString(),lang).concat(store.sites.filter(s=>!s.sample));
  store.sampleLang=lang;save();}}
save();
const own=()=>store.sites.filter(s=>!s.sample);
const demoNote=()=>isDemo()?'<p class="note">'+t('نسخة تجريبية: التقارير مختومة والحفظ حتى 10 مواقع خاصة.','Demo: stamped reports, up to 10 own sites.')+'</p>':'';
function share(txt){if(window.HSEyeIntlForms)window.HSEyeIntlForms.shareTextAsFile(txt,lang,'outside-hoarding');}
function download(name,txt){const a=document.createElement('a');
 a.href=URL.createObjectURL(new Blob([window.HSEyeExcel.workbookFromDelimited(txt,lang==='en'?'Outside hoarding':'حماية الجمهور',lang!=='en')],{type:'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet'}));
 a.download=name;a.click();setTimeout(()=>URL.revokeObjectURL(a.href),2000);}
const today=()=>new Date().toISOString().slice(0,10);
const photoRef=(fileId,refId)=>{const f=$(fileId)&&$(fileId).files&&$(fileId).files[0];
 return f?f.name:($(refId)?$(refId).value:'');};
function sideForm(p,v){v=v||{};return '<label>'+t('اسم الجهة','Side name')+'</label><input id="'+p+'Name" value="'+esc(v.name||'')+'">'+
 '<label>'+t('تطل على','Faces')+'</label><select id="'+p+'Facing">'+
 D.FACING.map(f=>'<option value="'+f.id+'"'+(v.facing===f.id?' selected':'')+'>'+esc(lang==='en'?f.en:f.ar)+'</option>').join('')+'</select>'+
 '<label>'+t('ارتفاع أطول عنصر (متر)','Tallest element height (m)')+'</label>'+
 '<input id="'+p+'Height" type="number" min="0" step="0.1" value="'+esc(v.height==null?'':v.height)+'">'+
 '<label>'+t('صورة من جهة الجمهور','Photo from the public side')+'</label>'+
 '<input id="'+p+'Photo" type="file" accept="image/*" capture="environment">'+
 '<label>'+t('أو مرجع صورة جهة الجمهور','Or public-side photo reference')+'</label>'+
 '<input id="'+p+'PhotoRef" value="'+esc(v.publicPhotoRef||'')+'">';}
function readSide(p){return{name:$(p+'Name').value,facing:$(p+'Facing').value,
 height:$(p+'Height').value,publicPhotoRef:photoRef(p+'Photo',p+'PhotoRef')};}
function siteCard(s){const now=new Date().toISOString(),stop=D.openStop(s);
 const c=D.lastCheck(s),overdue=D.hoardingOverdue(s,now);
 let h='<div class="card"><h3>'+esc(s.name)+
  (s.sample?' <span class="meta">'+t('(عينة افتراضية)','(sample)')+'</span>':'')+
  (stop?' 🔴 '+t('العمل موقوف','WORK STOPPED'):'')+'</h3>'+
  (s.sample?'':'<div class="row"><button type="button" class="small alt" data-ohedit="'+esc(s.uid)+'|'+esc(s.sides[0]?s.sides[0].id:'')+'">✎ '+t('تعديل الموقع وجهته الأولى','Edit site and its first side')+'</button></div>');
 h+='<h4>'+t('خريطة الحدود ومدى السقوط','Boundary map and fall reach')+'</h4>';
 s.sides.forEach(sd=>{const f=D.facingOf(sd.facing);
  h+='<p class="note">🧭 '+esc(sd.name)+' · '+esc(lang==='en'?f.en:f.ar)+
   (f.public?' · '+t('ارتفاع ','height ')+sd.height+t(' م',' m')+
    ' · '+t('مدى سقوط ','fall reach ')+'<strong>'+sd.reach+t(' م',' m')+'</strong>'+
    ' · '+(sd.exclusionConfirmed?'✅ '+t('إخلاء جمهور مؤكد','public exclusion confirmed')
      :'🔴 '+t('إخلاء الجمهور غير مؤكد','public exclusion NOT confirmed'))+
    '<br>📷 '+t('صورة جهة الجمهور: ','Public-side photo: ')+esc(sd.publicPhotoRef):'')+'</p>'+
   (s.sample?'':'<div class="row"><button type="button" class="small alt" data-ohedit="'+esc(s.uid)+'|'+esc(sd.id)+'">✎ '+t('تعديل الجهة','Edit side')+'</button></div>');
  if(f.public&&!sd.exclusionConfirmed)
   h+='<label>'+t('دليل إخلاء منطقة الجمهور','Public exclusion evidence')+'</label>'+
    '<input id="ex_'+esc(s.uid)+'_'+esc(sd.id)+'">'+
    '<label>'+t('أكده','Confirmed by')+'</label>'+
    '<input id="exb_'+esc(s.uid)+'_'+esc(sd.id)+'">'+
    '<div class="row"><button type="button" data-excl="'+esc(s.uid)+'|'+esc(sd.id)+'">🚧 '+
    t('أكد إخلاء الجمهور','Confirm public exclusion')+'</button></div>';});
 h+='<h4>'+t('إضافة جهة','Add a side')+'</h4>'+sideForm('as_'+s.uid)+
  '<div class="row"><button type="button" class="alt" data-addside="'+esc(s.uid)+'">'+
  t('أضف الجهة','Add side')+'</button></div>';
 h+='<h4>'+t('تسلسل الهدم ونقاط التوقف','Demolition sequence and hold points')+'</h4>';
 s.steps.forEach((v,i)=>{h+='<p class="note">'+(i+1)+'. '+esc(v.title)+' — '+
   (v.status==='signed'?'✅ '+t('موقعة من ','signed by ')+esc(v.competent)+' · '+esc(v.signedAt)+' 🔒'
    :'⏸ '+t('نقطة توقف مفتوحة','hold point open'))+'</p>'+
   (!s.sample&&v.status!=='signed'?'<div class="row"><button type="button" class="small alt" data-editstep="'+esc(s.uid)+'|'+esc(v.id)+'">✎ '+t('تعديل الخطوة','Edit step')+'</button></div>':'');
  if(v.status!=='signed')
   h+='<label>'+t('الشخص الكفء الموقّع','Signing competent person')+'</label>'+
    '<input id="cp_'+esc(s.uid)+'_'+esc(v.id)+'">'+
    '<label>'+t('صورة الحالة','State photo')+'</label>'+
    '<input id="ph_'+esc(s.uid)+'_'+esc(v.id)+'" type="file" accept="image/*" capture="environment">'+
    '<label>'+t('أو مرجع صورة الحالة','Or state photo reference')+'</label>'+
    '<input id="pr_'+esc(s.uid)+'_'+esc(v.id)+'">'+
    '<div class="row"><button type="button" data-signstep="'+esc(s.uid)+'|'+esc(v.id)+'">🖊 '+
    t('وقّع نقطة التوقف','Sign hold point')+'</button></div>';});
 const es=editingStep&&editingStep.siteUid===s.uid?s.steps.find(v=>v.id===editingStep.stepId):null;
 h+='<label>'+(es?t('تعديل خطوة التسلسل','Edit sequence step'):t('خطوة تسلسل جديدة','New sequence step'))+'</label>'+
  '<input id="ns_'+esc(s.uid)+'" value="'+esc(es?es.title:'')+'">'+
  '<div class="row"><button type="button" class="alt" data-addstep="'+esc(s.uid)+'">'+
  (es?'✎ '+t('حفظ تعديل الخطوة','Save step edit'):t('أضف الخطوة','Add step'))+'</button>'+
  (es?'<button type="button" class="small alt" data-cancelstep="1">'+t('إلغاء التعديل — خطوة جديدة','Cancel edit — new step')+'</button>':'')+'</div>';
 h+='<h4>'+t('سجل المسؤوليات الثلاثي','Three-party responsibility register')+'</h4>';
 D.ROLES.forEach(r=>{const v=s.responsibilities[r.id];
  h+='<p class="note">'+esc(lang==='en'?r.en:r.ar)+': '+
   (v&&v.signedAt?'✅ '+esc(v.name)+' · '+esc(v.signedAt)+' — '+esc(v.ref)
    :'🔴 '+t('بلا توقيع','unsigned'))+'</p>';
  if(!v||!v.signedAt)
   h+='<label>'+t('الاسم الموقّع','Signing name')+'</label>'+
    '<input id="rn_'+esc(s.uid)+'_'+r.id+'">'+
    '<label>'+t('مرجع المستند','Document reference')+'</label>'+
    '<input id="rr_'+esc(s.uid)+'_'+r.id+'">'+
    '<div class="row"><button type="button" data-role="'+esc(s.uid)+'|'+r.id+'">🖊 '+
    t('وقّع المسؤولية','Sign responsibility')+'</button></div>';});
 h+='<h4>'+t('فحص السور اليومي من الخارج','Daily external hoarding check')+'</h4>'+
  '<p class="note">'+(c?t('آخر فحص ','Last check ')+esc(c.at)+' · '+esc(c.inspector)+
    ' · '+(c.status==='ok'?'✅ '+t('سليم','OK'):'🔴 '+t('عيب','defect'))
   :t('لا فحص مسجل','No check recorded'))+
  (overdue?' · 🔴 '+t('متأخر — يفحص اليوم من الخارج','overdue — check from outside today'):'')+'</p>'+
  (c&&!s.sample?'<div class="row"><button type="button" class="small alt" data-editcheck="'+esc(s.uid)+'">✎ '+t('تعديل آخر فحص','Edit last check')+'</button></div>':'')+
  '<label>'+t('الفاحص','Inspector')+'</label><input id="hi_'+esc(s.uid)+'" value="'+esc(editingCheck===s.uid&&c?c.inspector:'')+'">'+
  '<label>'+t('الحالة','Status')+'</label><select id="hs_'+esc(s.uid)+'">'+
  '<option value="ok"'+(editingCheck===s.uid&&c&&c.status==='ok'?' selected':'')+'>'+t('سليم: تثبيت وميل وفتحات ولافتات','OK: fixing, lean, gaps, signs')+'</option>'+
  '<option value="defect"'+(editingCheck===s.uid&&c&&c.status==='defect'?' selected':'')+'>'+t('عيب في السور','Hoarding defect')+'</option></select>'+
  '<label>'+t('ملحوظة','Note')+'</label><input id="hn_'+esc(s.uid)+'" value="'+esc(editingCheck===s.uid&&c?c.note||'':'')+'">'+
  '<label>'+t('صورة السور من الخارج','Hoarding photo from outside')+'</label>'+
  '<input id="hp_'+esc(s.uid)+'" type="file" accept="image/*" capture="environment">'+
  '<label>'+t('أو مرجع الصورة','Or photo reference')+'</label><input id="hr_'+esc(s.uid)+'" value="'+esc(editingCheck===s.uid&&c?c.photoRef||'':'')+'">'+
  '<div class="row"><button type="button" data-hoard="'+esc(s.uid)+'">'+
  (editingCheck===s.uid?'✎ '+t('حفظ تعديل الفحص','Save check edit'):'🔍 '+t('سجّل فحص اليوم','Record today\'s check'))+'</button>'+
  (editingCheck===s.uid?'<button type="button" class="small alt" data-cancelcheck="1">'+t('إلغاء التعديل — فحص جديد','Cancel edit — new check')+'</button>':'')+'</div>';
 if(stop)
  h+='<h4>🔴 '+t('العمل موقوف','Work stopped')+'</h4><p class="note">'+esc(stop.at)+
   ' · '+esc(stop.by)+' — '+esc(stop.reason)+'</p>'+
   '<label>'+t('شروط إعادة الفتح المستوفاة','Reopening conditions met')+'</label>'+
   '<input id="rc_'+esc(s.uid)+'">'+
   '<label>'+t('دليل إعادة الفتح','Reopening evidence')+'</label>'+
   '<input id="rrf_'+esc(s.uid)+'">'+
   '<label>'+t('أعاد الفتح','Reopened by')+'</label><input id="rb_'+esc(s.uid)+'">'+
   '<div class="row"><button type="button" data-reopen="'+esc(s.uid)+'">▶ '+
   t('أعد فتح العمل بالشروط','Reopen work on conditions')+'</button></div>';
 else
  h+='<h4>'+t('إيقاف موثق عند انحراف أو تغير جدار/سور','Documented stop on deviation or wall/hoarding change')+'</h4>'+
   '<label>'+t('سبب الإيقاف','Stop reason')+'</label><input id="sr_'+esc(s.uid)+'">'+
   '<label>'+t('أوقفه','Stopped by')+'</label><input id="sb_'+esc(s.uid)+'">'+
   '<div class="row"><button type="button" data-stop="'+esc(s.uid)+'">⛔ '+
   t('أوقف العمل ووثّق','Stop work and document')+'</button></div>';
 return h+'</div>';}
function apply(uid,r,errMsg){if(!r.ok){alert(errMsg);return;}
 const i=store.sites.findIndex(s=>s.uid===uid);store.sites[i]=r.site;save();render();}
function render(){ensureSamples();lang=detectLang();
 const now=new Date().toISOString(),b=D.dashboard(store.sites,now);
 const edSite=editing?store.sites.find(x=>x.uid===editing.siteUid):null;
 const edSide=edSite?edSite.sides.find(x=>x.id===editing.sideId):null;
 if(editing&&(!edSite||!edSide))editing=null;
 $('modulesRoot').innerHTML='<div class="card"><div class="row"><button type="button" class="small alt" id="ohBack">← '+t('رجوع','Back')+'</button></div>'+
 '<h2>🚧 '+t('خارج السور — حماية الجمهور وتسلسل الهدم','Outside the hoarding — public protection and demolition sequence')+'</h2>'+
 '<p class="tagline">'+t('الخطر لا يقف عند سور الموقع: لكل جهة على شارع أو رصيف أو جار مدى سقوط محسوب ومنطقة إخلاء جمهور وصورة من جهة الجمهور، ولا خطوة هدم تتجاوز نقطة توقفها بلا توقيع الشخص الكفء وصورة، وأي انحراف أو تغير جدار أو سور يوقف العمل موثقًا.','Danger does not stop at the site hoarding: every side facing a street, sidewalk or neighbour has a calculated fall reach, a public exclusion zone and a public-side photo, no demolition step passes its hold point without the competent person\'s signature and photo, and any deviation or wall/hoarding change stops the work, documented.')+'</p>'+
 '<p class="note">🎯 '+t('جهات جمهور بلا إخلاء مؤكد: ','Public sides without confirmed exclusion: ')+
 '<strong>'+b.sidesNoExclusion+'</strong> '+t('(الهدف صفر)','(target zero)')+
 ' · '+t('نقاط توقف مفتوحة ','Open hold points ')+b.openHoldPoints+
 ' · '+t('فحوص سور متأخرة ','Hoarding checks overdue ')+b.overdueHoarding+
 ' · '+t('أعمال موقوفة ','Works stopped ')+b.openStops+
 ' · '+t('مسؤوليات بلا توقيع ','Unsigned responsibilities ')+b.unsignedRoles+'</p>'+
 '<p class="note">'+t('معادلة مدى السقوط التخطيطية المعلنة: الارتفاع × 1.5 + 2 متر هامش، يؤكدها أو يوسعها الشخص الكفء، وهي قيمة تخطيطية لا مرجع تنظيمي.','Declared planning fall-reach formula: height x 1.5 + 2 m margin, confirmed or widened by the competent person; a planning value, not a regulatory reference.')+'</p>'+demoNote()+
 '<h3>'+(edSite?t('تعديل الموقع والجهة ','Edit site and side ')+esc(edSite.uid):t('١ — موقع هدم جديد وخريطة حدوده','1 — New demolition site and its boundary map'))+'</h3>'+
 (edSite?'<p class="note">✎ '+t('أنت تعدّل سجلًا محفوظًا — الحفظ يحدّث نفس الموقع والجهة بلا نسخة مكررة، ومدى السقوط يتحسب من جديد. لو غيّرت الجهة يرجع تأكيد إخلاء الجمهور غير مؤكد لحد ما تأكده من جديد، ونقاط التوقف والمسؤوليات الموقعة مقفولة لا تُعدَّل.','You are editing a saved record — saving updates the same site and side, no duplicate, and fall reach is recalculated. If you change the side, public-exclusion confirmation resets until you confirm it again; signed hold points and responsibilities stay locked.')+'</p>':'')+
 '<label>'+t('اسم الموقع','Site name')+'</label><input id="ohName" value="'+esc(edSite?edSite.name:'')+'">'+
 sideForm('ohSide',edSide)+
 '<div class="row"><button type="button" id="ohAdd" style="font-size:20px;padding:16px 22px">'+
 (edSite?'✎ '+t('حفظ التعديل','Save edit'):'🚧 '+t('افتح الموقع بجهته الأولى','Open site with its first side'))+'</button>'+
 (edSite?'<button type="button" class="alt" id="ohCancelEdit">'+t('إلغاء التعديل — موقع جديد','Cancel edit — new site')+'</button>':'')+'</div>'+
 '<p class="note" id="ohMsg"></p></div>'+
 '<h2>'+t('٢ — الحدود والتسلسل والمسؤوليات والسور','2 — Boundaries, sequence, responsibilities, hoarding')+'</h2>'+
 store.sites.map(siteCard).join('')+
 '<div class="card"><h3>'+t('تقرير خارج السور','Outside-the-hoarding report')+'</h3>'+
 '<pre style="white-space:pre-wrap;word-break:break-word">'+
 esc(D.reportText(store.sites,{demo:isDemo(),lang,now}))+'</pre>'+
 '<div class="row"><button type="button" id="ohShare">'+t('مشاركة ملف Word — التقرير','Share Word file — report')+'</button>'+
 '<button type="button" class="alt" id="ohXlsx">'+t('تنزيل Excel ‏(.xlsx)','Download Excel (.xlsx)')+'</button></div></div>';
 $('ohBack').onclick=()=>window.HSEyeModulesUI&&window.HSEyeModulesUI.renderHome();
 if($('ohCancelEdit'))$('ohCancelEdit').onclick=()=>{editing=null;render();};
 document.querySelectorAll('[data-ohedit]').forEach(btn=>btn.onclick=()=>{
  const[siteUid,sideId]=btn.dataset.ohedit.split('|');editing={siteUid,sideId};render();});
 document.querySelectorAll('[data-editstep]').forEach(btn=>btn.onclick=()=>{
  const[siteUid,stepId]=btn.dataset.editstep.split('|');editingStep={siteUid,stepId};render();});
 document.querySelectorAll('[data-cancelstep]').forEach(btn=>btn.onclick=()=>{editingStep=null;render();});
 document.querySelectorAll('[data-editcheck]').forEach(btn=>btn.onclick=()=>{editingCheck=btn.dataset.editcheck;render();});
 document.querySelectorAll('[data-cancelcheck]').forEach(btn=>btn.onclick=()=>{editingCheck=null;render();});
 $('ohAdd').onclick=()=>{const side=readSide('ohSide');
  if(editing){const i=store.sites.findIndex(x=>x.uid===editing.siteUid);
   if(i<0){editing=null;render();return;}
   side.id=editing.sideId;
   const v=D.validateSide(side);
   if(!String($('ohName').value||'').trim()||!v.ok){$('ohMsg').textContent=t('لا موقع بلا اسم وجهة، ولا جهة جمهور بلا ارتفاع وصورة من جهة الجمهور — راجع الخانات الناقصة.',
    'No site without a name and a side, and no public side without height and a public-side photo — check the missing fields.');return;}
   const site=JSON.parse(JSON.stringify(store.sites[i])),j=site.sides.findIndex(x=>x.id===editing.sideId);
   const oldSide=site.sides[j],changed=oldSide.name!==v.side.name||oldSide.facing!==v.side.facing||
    Number(oldSide.height)!==Number(v.side.height)||oldSide.publicPhotoRef!==v.side.publicPhotoRef;
   site.name=$('ohName').value.trim();site.sides[j]=v.side;
   if(changed){site.sides[j].exclusionConfirmed=false;site.sides[j].exclusionRef='';
    site.history=site.history||[];site.history.push({at:today(),event:'side-edited-exclusion-reset',side:v.side.name});}
   else{site.sides[j].exclusionConfirmed=oldSide.exclusionConfirmed;site.sides[j].exclusionRef=oldSide.exclusionRef||'';}
   store.sites[i]=site;editing=null;save();render();return;}
  if(!D.canSave(own().length,!isDemo())){
   $('ohMsg').textContent=t('وصلت لحد النسخة التجريبية (10 مواقع).','Demo limit reached (10 sites).');return;}
  side.id='side-1';
  const r=D.createSite({name:$('ohName').value,sides:[side],at:today()});
  if(!r.ok){$('ohMsg').textContent=t('لا موقع بلا اسم وجهة، ولا جهة جمهور بلا ارتفاع وصورة من جهة الجمهور — راجع الخانات الناقصة.',
   'No site without a name and a side, and no public side without height and a public-side photo — check the missing fields.');return;}
  r.site.uid='OH-'+Date.now().toString(36).toUpperCase();
  store.sites.unshift(r.site);save();render();};
 const find=uid=>store.sites.find(s=>s.uid===uid);
 document.querySelectorAll('[data-addside]').forEach(btn=>btn.onclick=()=>{
  const uid=btn.dataset.addside,side=readSide('as_'+uid);
  side.id='side-'+Date.now().toString(36);
  apply(uid,D.addSide(find(uid),side),
   t('جهة الجمهور تحتاج اسمًا وارتفاعًا وصورة من جهة الجمهور.','A public side needs a name, height and a public-side photo.'));});
 document.querySelectorAll('[data-excl]').forEach(btn=>btn.onclick=()=>{
  const[uid,sideId]=btn.dataset.excl.split('|');
  apply(uid,D.confirmExclusion(find(uid),sideId,
   {ref:$('ex_'+uid+'_'+sideId).value,by:$('exb_'+uid+'_'+sideId).value,at:today()}),
   t('تأكيد الإخلاء يحتاج دليلًا واسم من أكده.','Exclusion confirmation needs evidence and who confirmed it.'));});
 document.querySelectorAll('[data-addstep]').forEach(btn=>btn.onclick=()=>{
  const uid=btn.dataset.addstep,title=$('ns_'+uid).value.trim();
  if(editingStep&&editingStep.siteUid===uid){
   if(!title){alert(t('اكتب عنوان خطوة التسلسل.','Write the sequence step title.'));return;}
   const i=store.sites.findIndex(x=>x.uid===uid),site=JSON.parse(JSON.stringify(store.sites[i]));
   const st=site.steps.find(v=>v.id===editingStep.stepId);
   if(!st||st.status==='signed'){editingStep=null;render();return;}
   st.title=title;store.sites[i]=site;editingStep=null;save();render();return;}
  apply(uid,D.addStep(find(uid),{title,
   id:'step-'+Date.now().toString(36)}),
   t('اكتب عنوان خطوة التسلسل.','Write the sequence step title.'));});
 document.querySelectorAll('[data-signstep]').forEach(btn=>btn.onclick=()=>{
  const[uid,stepId]=btn.dataset.signstep.split('|');
  apply(uid,D.signStep(find(uid),stepId,
   {competent:$('cp_'+uid+'_'+stepId).value,
    photoRef:photoRef('ph_'+uid+'_'+stepId,'pr_'+uid+'_'+stepId),at:today()}),
   t('نقطة التوقف لا تُوقّع بلا شخص كفء وصورة حالة، ولا تتجاوز خطوة قبلها، والعمل الموقوف لا يُوقّع.',
    'A hold point needs the competent person and a state photo, cannot jump a previous step, and stopped work cannot be signed.'));});
 document.querySelectorAll('[data-role]').forEach(btn=>btn.onclick=()=>{
  const[uid,roleId]=btn.dataset.role.split('|');
  apply(uid,D.signResponsibility(find(uid),roleId,
   {name:$('rn_'+uid+'_'+roleId).value,ref:$('rr_'+uid+'_'+roleId).value,at:today()}),
   t('توقيع المسؤولية يحتاج اسمًا ومرجع مستند.','A responsibility signature needs a name and a document reference.'));});
 document.querySelectorAll('[data-hoard]').forEach(btn=>btn.onclick=()=>{
  const uid=btn.dataset.hoard;
  const vals={inspector:$('hi_'+uid).value.trim(),status:$('hs_'+uid).value,
   note:$('hn_'+uid).value.trim(),photoRef:photoRef('hp_'+uid,'hr_'+uid)};
  if(editingCheck===uid){
   if(!vals.inspector){alert(t('فحص السور يحتاج فاحصًا وحالة.','The hoarding check needs an inspector and a status.'));return;}
   const i=store.sites.findIndex(x=>x.uid===uid),site=JSON.parse(JSON.stringify(store.sites[i]));
   const last=D.lastCheck(site),j=site.hoardingChecks.indexOf(site.hoardingChecks.find(c=>c.at===last.at&&c.inspector===last.inspector));
   site.hoardingChecks[j]=Object.assign({},site.hoardingChecks[j],vals,{editedAt:today()});
   store.sites[i]=site;editingCheck=null;save();render();return;}
  apply(uid,D.hoardingCheck(find(uid),Object.assign(vals,{at:today()})),
   t('فحص السور يحتاج فاحصًا وحالة.','The hoarding check needs an inspector and a status.'));});
 document.querySelectorAll('[data-stop]').forEach(btn=>btn.onclick=()=>{
  const uid=btn.dataset.stop;
  apply(uid,D.recordStop(find(uid),
   {reason:$('sr_'+uid).value,by:$('sb_'+uid).value,at:today()}),
   t('الإيقاف يحتاج سببًا واسم من أوقفه.','A stop needs a reason and who stopped it.'));});
 document.querySelectorAll('[data-reopen]').forEach(btn=>btn.onclick=()=>{
  const uid=btn.dataset.reopen;
  apply(uid,D.reopenStop(find(uid),
   {conditions:$('rc_'+uid).value,ref:$('rrf_'+uid).value,
    by:$('rb_'+uid).value,at:today()}),
   t('إعادة الفتح تحتاج شروطًا مستوفاة ودليلًا واسمًا.','Reopening needs conditions met, evidence and a name.'));});
 $('ohShare').onclick=()=>share(D.reportText(store.sites,{demo:isDemo(),lang}));
 if(window.HSEyeIntlForms&&window.HSEyeIntlForms.mountActions)window.HSEyeIntlForms.mountActions($('ohShare'),()=>D.reportText(store.sites,{demo:isDemo(),lang}),lang,'outside-hoarding');
 $('ohXlsx').onclick=()=>download('hseye-outside-hoarding.xlsx',
  D.tableText(store.sites,{demo:isDemo(),lang}));
 window.scrollTo({top:0});}
function mountHome(el){if(!el)return;ensureSamples();lang=detectLang();
 const b=D.dashboard(store.sites,new Date().toISOString());
 const div=document.createElement('div');div.className='card';
 div.innerHTML='<h2>'+t('خارج السور — حماية الجمهور','Outside the hoarding — public protection')+'</h2>'+
 '<p class="note">🎯 '+t('جهات بلا إخلاء: ','Sides without exclusion: ')+b.sidesNoExclusion+
 ' · '+t('نقاط توقف مفتوحة ','Open hold points ')+b.openHoldPoints+
 ' · '+t('فحوص سور متأخرة ','Hoarding overdue ')+b.overdueHoarding+
 ' · '+t('أعمال موقوفة ','Works stopped ')+b.openStops+'</p>'+
 '<div class="mod-grid"><button type="button" class="mod-tile" id="ohTile"><strong>🚧 '+
 t('بوابة حماية الجمهور وتسلسل الهدم','Public-protection gate and demolition sequence')+'</strong><span>'+
 t('مدى سقوط محسوب لكل جهة وصورة من جهة الجمهور ونقاط توقف موقعة من الشخص الكفء وإيقاف موثق عند أي انحراف.','Calculated fall reach per side, public-side photos, hold points signed by the competent person, and a documented stop on any deviation.')+
 '</span></button></div>'+demoNote();el.appendChild(div);
 div.querySelector('#ohTile').onclick=render;}
window.HSEyeOutsideHoardingUI={mountHome,render};})();
