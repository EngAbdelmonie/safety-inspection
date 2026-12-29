/* Photo draft UI — local merge 2026-12-25, unpublished.
   Draft from photo time/location + hazard reference + own previous similar
   findings + phone-browser dictation/typing. Every field source-badged;
   engineer confirms/edits/rejects field by field before any approved save.
   No external service call from this module; no face recognition. */
(function(){'use strict';const D=window.HSEyePhotoDraft;if(!D)return;
const LS='hseye-photo-draft-local-v1';
let lang=localStorage.getItem('safety-inspection-lang')==='en'?'en':'ar';
let store={drafts:null};
try{store=Object.assign(store,JSON.parse(localStorage.getItem(LS)||'{}'));}catch(e){}
const $=id=>document.getElementById(id),esc=s=>String(s==null?'':s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
const t=(a,e)=>lang==='en'?e:a;
function save(){try{localStorage.setItem(LS,JSON.stringify(store));}catch(e){}}
function isDemo(){try{return['basic','pro','consultant'].indexOf(window.HSEyeCurrentTier?window.HSEyeCurrentTier():'demo')<0;}catch(e){return true;}}
if(!store.drafts)store.drafts=D.SAMPLE.map(a=>JSON.parse(JSON.stringify(a)));
save();
const own=()=>store.drafts.filter(d=>!d.sample);
const demoNote=()=>isDemo()?'<p class="note">'+t('نسخة تجريبية: التقارير مختومة والحفظ حتى 10 مسودات خاصة.','Demo: stamped reports, up to 10 own drafts.')+'</p>':'';
const badge=f=>{const s=D.sourceOf(f.originalSource);
 const st=f.status==='confirmed'?t('مؤكدة ✓','Confirmed ✓')
  :f.status==='edited'?t('عدّلها المهندس ✎','Edited by engineer ✎')
  :f.status==='rejected'?t('مرفوضة ✕','Rejected ✕'):t('بانتظار قرارك','Awaiting your decision');
 return '<span class="meta" style="border:1px solid currentColor;border-radius:999px;padding:2px 10px;display:inline-block;margin:2px 0">🏷 '+
  esc(lang==='en'?s.en:s.ar)+' · '+st+'</span>';};
function share(txt){if(navigator.share)navigator.share({text:txt}).catch(()=>{});
 else if(navigator.clipboard)navigator.clipboard.writeText(txt).then(()=>alert(t('اتنسخ التقرير.','Copied.'))).catch(()=>{});}
function typeOptions(){const HR=window.HSEyeHazardReference;if(!HR)return '';
 const seen={};return HR.MAP.filter(r=>!seen[r.type]&&(seen[r.type]=1))
  .map(r=>'<option value="'+esc(r.type)+'">'+esc(lang==='en'?r.en:r.ar)+'</option>').join('');}
function previousPool(){const approved=store.drafts.filter(d=>d.status==='approved')
  .map(d=>{const v=k=>{const f=d.fields.find(x=>x.key===k);return f?f.value:'';};
   return{hazardType:d.hazardType,title:v('title'),location:v('location'),
    severity:v('severity'),owner:v('owner'),correctiveAction:v('correctiveAction')};});
 return approved.concat(D.SAMPLE_PREVIOUS);}
function fieldCard(d,f){const dis=d.status!=='draft';
 const val=f.key==='severity'
  ?'<select id="fv_'+esc(d.uid)+'_'+f.key+'" '+(dis?'disabled':'')+'>'+
    D.SEVERITIES.map(s=>'<option value="'+s.id+'"'+(f.value===s.id?' selected':'')+'>'+
    esc(lang==='en'?s.en:s.ar)+'</option>').join('')+'</select>'
  :'<input id="fv_'+esc(d.uid)+'_'+f.key+'" value="'+esc(f.value)+'" '+(dis?'disabled':'')+
    (f.key==='due'?' type="date"':'')+'>';
 return '<div class="rec-card" style="word-break:break-word;overflow-wrap:anywhere">'+
  '<p><strong>'+esc(lang==='en'?f.en:f.ar)+'</strong>'+(f.required?' *':'')+'<br>'+badge(f)+'</p>'+val+
  (dis?'':'<div class="row"><button type="button" data-fconfirm="'+esc(d.uid)+'|'+f.key+'">✓ '+
   t('تأكيد الخانة','Confirm field')+'</button>'+
   '<button type="button" class="alt" data-fedit="'+esc(d.uid)+'|'+f.key+'">✎ '+
   t('حفظ تعديلي','Save my edit')+'</button></div>'+
   '<label>'+t('سبب الرفض','Reject reason')+'</label><select id="fr_'+esc(d.uid)+'_'+f.key+'">'+
   D.REASONS.map(r=>'<option value="'+r.id+'">'+esc(lang==='en'?r.en:r.ar)+'</option>').join('')+'</select>'+
   '<label>'+t('نص السبب إن كانت أخرى','Reason text if other')+'</label>'+
   '<input id="fn_'+esc(d.uid)+'_'+f.key+'">'+
   '<div class="row"><button type="button" class="alt" data-freject="'+esc(d.uid)+'|'+f.key+'">✕ '+
   t('رفض الخانة بسبب','Reject field with reason')+'</button></div>')+'</div>';}
function draftCard(d){const p=D.progress(d);const can=D.canApprove(d);
 return '<div class="card"><h3>'+esc((d.fields.find(f=>f.key==='title')||{}).value||d.hazardType)+
  (d.sample?' <span class="meta">'+t('(عينة افتراضية)','(sample)')+'</span>':'')+'</h3>'+
  '<p class="note">'+(d.status==='approved'
   ?'✅ '+t('معتمدة بتوقيع ','Approved, signed by ')+esc(d.signedBy)+' · '+esc(d.signedAt||'')
   :'⏳ '+t('مسودة غير معتمدة — قررت ','Draft, not approved — decided ')+p.decided+'/'+p.total+
    ' '+t('خانة، باقي ','fields, ')+p.pending+' '+t('بانتظارك','awaiting you'))+'</p>'+
  d.fields.map(f=>fieldCard(d,f)).join('')+
  (d.status==='draft'?'<label>'+t('اسم المهندس الموقّع','Signing engineer name')+'</label>'+
   '<input id="sign_'+esc(d.uid)+'">'+
   '<div class="row"><button type="button" data-approve="'+esc(d.uid)+'" '+(can.ok?'':'disabled')+
   ' style="font-size:19px;padding:14px 20px">🖊 '+t('اعتماد وتوقيع المسودة','Approve & sign draft')+'</button></div>'+
   (can.ok?'':'<p class="note">'+t('الاعتماد مقفول لحد ما تقرر كل خانة، والخانة الإلزامية لا تُرفض.','Approval stays locked until every field is decided; a required field cannot be rejected.')+'</p>')
   :'')+'</div>';}
/* Designed A4 print via the intl-forms engine (textToSpec -> printDesigned);
   plain-text window fallback if the engine is absent or fails, so printing
   never breaks on a partial offline cache. Text/share paths unchanged. */
function printReport(txt){const F=window.HSEyeIntlForms;
 if(F&&F.printDesigned&&F.textToSpec){try{
  let brand={name:'',logo:''};
  if(!isDemo()){try{const b=JSON.parse(localStorage.getItem('hseye-brand')||'null');
   if(b)brand={name:b.name||'',logo:b.logo||''};}catch(e){}}
  if(F.printDesigned(F.textToSpec(txt,{lang:lang,id:'photo-draft',
   meta:{company:brand.name,logoUrl:brand.logo||undefined,demo:isDemo(),
    dateISO:new Date().toISOString().slice(0,10)}})))return;
 }catch(e){}}
 const w=window.open('','_blank');if(w){w.document.write('<pre style="font-family:sans-serif;white-space:pre-wrap;word-break:break-word;direction:'+(lang==='en'?'ltr':'rtl')+'">'+esc(txt)+'</pre>');w.document.close();w.focus();w.print();}}
function render(){lang=localStorage.getItem('safety-inspection-lang')==='en'?'en':'ar';
 const a=D.accuracy(store.drafts);
 const speechOK=!!(window.SpeechRecognition||window.webkitSpeechRecognition);
 $('modulesRoot').innerHTML='<div class="card"><div class="row"><button type="button" class="small alt" id="pdBack">← '+t('رجوع','Back')+'</button></div>'+
 '<h2>📸 '+t('مسودة من الصورة','Photo draft')+'</h2>'+
 '<p class="tagline">'+t('كل خانة موسومة بمصدرها، ولا اعتماد إلا بتوقيعك خانة خانة. المسودة تتبني على جهازك من وقت الصورة وموقعها ومرجع الخطر وملاحظاتك السابقة المشابهة وإملائك أو كتابتك.','Every field is tagged with its source, and nothing is approved until you sign field by field. The draft is built on your device from photo time/location, the hazard reference, your previous similar findings, and your dictation or typing.')+'</p>'+
 '<p class="note">🔒 '+t('القوالب والمرجع المحلي ليست ذكاء اصطناعيًا، ولا صورة ولا نص يخرج لخدمة خارجية من هذه الوحدة، ولا تعرف على الوجوه. الإملاء الصوتي يستخدم خدمة متصفح هاتفك إن توفرت وقد تُعالج خارج الجهاز حسب المتصفح، والكتابة محلية بالكامل.','Templates and the local reference are not artificial intelligence; no photo or text leaves to an external service from this module, and there is no face recognition. Dictation uses your phone browser speech service if available and may be processed off-device depending on the browser; typing is fully local.')+'</p>'+demoNote()+
 '<h3>'+t('١ — صوّر واختر نوع الخطر','1 — Photograph and pick the hazard type')+'</h3>'+
 '<label>'+t('لقطة من كاميرا الهاتف','Frame from the phone camera')+'</label>'+
 '<input id="pdPhoto" type="file" accept="image/*" capture="environment">'+
 '<label>'+t('نوع الخطر','Hazard type')+'</label><select id="pdType">'+typeOptions()+'</select>'+
 '<label>'+t('الدولة','Country')+'</label><select id="pdCountry"><option value="SA">'+t('السعودية','Saudi Arabia')+'</option><option value="EG">'+t('مصر','Egypt')+'</option></select>'+
 '<label>'+t('الموقع / المنطقة','Location / zone')+'</label><input id="pdLoc" type="text">'+
 '<div class="row"><button type="button" class="alt" id="pdGps">📍 '+t('موقعي الآن من الهاتف','My location now from the phone')+'</button></div>'+
 '<h3>'+t('٢ — املِ أو اكتب وصف ما في الصورة','2 — Dictate or type what the photo shows')+'</h3>'+
 '<textarea id="pdDict" rows="3" style="width:100%;box-sizing:border-box"></textarea>'+
 (speechOK?'<div class="row"><button type="button" class="alt" id="pdMic">🎙 '+t('إملاء صوتي','Voice dictation')+'</button></div>'
  :'<p class="note">'+t('الإملاء الصوتي غير متوفر في هذا المتصفح — اكتب الوصف، وهو محلي بالكامل.','Voice dictation is not available in this browser — type the description; it stays fully local.')+'</p>')+
 '<label>'+t('مهلة الإغلاق المقترحة منك','Due date you propose')+'</label><input id="pdDue" type="date">'+
 '<div class="row"><button type="button" id="pdBuild" style="font-size:20px;padding:16px 22px">🧾 '+
 t('ابنِ المسودة الموسومة','Build the tagged draft')+'</button></div>'+
 '<p class="note" id="pdMsg"></p></div>'+
 '<h2>'+t('٣ — وقّع خانة خانة','3 — Sign field by field')+'</h2>'+
 store.drafts.map(draftCard).join('')+
 '<div class="card"><h3>'+t('سجل قبول ورفض الاقتراحات','Suggestion accept/reject register')+'</h3>'+
 '<p class="note">'+t('مؤكد ','Confirmed ')+a.confirmed+' · '+t('معدل ','Edited ')+a.edited+
 ' · '+t('مرفوض ','Rejected ')+a.rejected+' · '+t('بانتظار القرار ','Pending ')+a.pending+
 (a.acceptRate==null?'':' · '+t('نسبة القبول ','Accept rate ')+a.acceptRate+'%')+'</p>'+
 D.SOURCES.map(s=>{const b=a.bySource[s.id];
  return '<p class="meta">🏷 '+esc(lang==='en'?s.en:s.ar)+': ✓ '+b.confirmed+' · ✎ '+b.edited+' · ✕ '+b.rejected+'</p>';}).join('')+
 '<div class="row"><button type="button" id="pdShare">'+t('مشاركة / نسخ التقرير بالمصادر','Share / copy report with sources')+'</button>'+
 '<button type="button" class="alt" id="pdPrint">'+t('طباعة / حفظ PDF','Print / save PDF')+'</button></div></div>';
 $('pdBack').onclick=()=>window.HSEyeModulesUI&&window.HSEyeModulesUI.renderHome();
 let gpsLoc='';
 $('pdGps').onclick=()=>{if(!navigator.geolocation){$('pdMsg').textContent=t('الموقع غير متوفر — اكتبه يدويًا.','Location unavailable — type it manually.');return;}
  navigator.geolocation.getCurrentPosition(p=>{gpsLoc=p.coords.latitude.toFixed(5)+','+p.coords.longitude.toFixed(5);
   $('pdLoc').value=gpsLoc;$('pdMsg').textContent=t('اتسجل موقع الهاتف.','Phone location recorded.');},
   ()=>{$('pdMsg').textContent=t('الموقع غير متوفر — اكتبه يدويًا.','Location unavailable — type it manually.');},{timeout:4000});};
 if(speechOK)$('pdMic').onclick=()=>{const SR=window.SpeechRecognition||window.webkitSpeechRecognition;
  const rec=new SR();rec.lang=lang==='en'?'en-US':'ar-EG';rec.interimResults=false;
  rec.onresult=e=>{const txt=e.results[0][0].transcript;
   $('pdDict').value=($('pdDict').value?$('pdDict').value+' ':'')+txt;};
  rec.onerror=()=>{$('pdMsg').textContent=t('الإملاء ما اشتغلش — اكتب الوصف.','Dictation did not work — type the description.');};
  try{rec.start();$('pdMsg').textContent=t('اتكلم دلوقتي…','Speak now…');}catch(e){}};
 $('pdBuild').onclick=()=>{if(!D.canSave(own().length,!isDemo())){
   $('pdMsg').textContent=t('وصلت لحد النسخة التجريبية (10 مسودات).','Demo limit reached (10 drafts).');return;}
  const HR=window.HSEyeHazardReference;
  const sug=HR?HR.suggest($('pdType').value,$('pdCountry').value):{row:null};
  const f=$('pdPhoto').files&&$('pdPhoto').files[0];
  const loc=$('pdLoc').value.trim();
  const r=D.buildDraft({hazardType:$('pdType').value,country:$('pdCountry').value,
   capturedAt:new Date().toISOString().slice(0,16),location:loc,
   locationSource:loc&&loc===gpsLoc?'photo':'engineer',
   evidence:f?f.name:'',dictation:$('pdDict').value,due:$('pdDue').value,
   refRow:sug.row,previous:previousPool(),lang});
  if(!r.ok){$('pdMsg').textContent=r.error;return;}
  r.draft.uid='PD-'+Date.now().toString(36).toUpperCase();
  store.drafts.unshift(r.draft);save();render();};
 const decide=(uid,key,decision,extra)=>{const i=store.drafts.findIndex(d=>d.uid===uid);
  const r=D.decideField(store.drafts[i],key,decision,extra);
  if(!r.ok){alert(t('راجع الخانة: الفاضية لا تُؤكد، والتعديل يحتاج قيمة، والرفض يحتاج سببًا ونصًا إن كانت أخرى.',
   'Check the field: an empty field cannot be confirmed, an edit needs a value, rejection needs a reason and text if other.'));return;}
  store.drafts[i]=r.draft;save();render();};
 document.querySelectorAll('[data-fconfirm]').forEach(b=>b.onclick=()=>{
  const[uid,key]=b.dataset.fconfirm.split('|');
  /* confirming uses the shown value; if the engineer changed it, that is an edit */
  const shown=$('fv_'+uid+'_'+key).value;
  const cur=store.drafts.find(d=>d.uid===uid).fields.find(f=>f.key===key).value;
  decide(uid,key,shown===cur?'confirm':'edit',{value:shown});});
 document.querySelectorAll('[data-fedit]').forEach(b=>b.onclick=()=>{
  const[uid,key]=b.dataset.fedit.split('|');
  decide(uid,key,'edit',{value:$('fv_'+uid+'_'+key).value});});
 document.querySelectorAll('[data-freject]').forEach(b=>b.onclick=()=>{
  const[uid,key]=b.dataset.freject.split('|');
  decide(uid,key,'reject',{reason:$('fr_'+uid+'_'+key).value,note:$('fn_'+uid+'_'+key).value});});
 document.querySelectorAll('[data-approve]').forEach(b=>b.onclick=()=>{
  const uid=b.dataset.approve;const i=store.drafts.findIndex(d=>d.uid===uid);
  const r=D.approve(store.drafts[i],$('sign_'+uid).value,new Date().toISOString().slice(0,16));
  if(!r.ok){alert(t('لازم تقرر كل خانة وتكتب اسم المهندس الموقّع.','Decide every field and write the signing engineer name.'));return;}
  store.drafts[i]=r.draft;save();render();});
 $('pdShare').onclick=()=>share(D.reportText(store.drafts,{demo:isDemo(),lang}));
 $('pdPrint').onclick=()=>printReport(D.reportText(store.drafts,{demo:isDemo(),lang}));
 window.scrollTo({top:0});}
function mountHome(el){if(!el)return;lang=localStorage.getItem('safety-inspection-lang')==='en'?'en':'ar';
 const pending=store.drafts.filter(d=>d.status==='draft').length;
 const div=document.createElement('div');div.className='card';
 div.innerHTML='<h2>'+t('مسودة من الصورة','Photo draft')+'</h2>'+
 (pending?'<p class="note">⏳ '+pending+' '+t('مسودة بانتظار توقيعك خانة خانة.','draft(s) awaiting your field-by-field signature.')+'</p>':'')+
 '<div class="mod-grid"><button type="button" class="mod-tile" id="pdTile"><strong>📸 '+
 t('مسودة موسومة المصدر','Source-tagged draft')+'</strong><span>'+
 t('من وقت الصورة وموقعها ومرجع الخطر وملاحظاتك السابقة وإملائك، وكل خانة بشارة مصدرها ولا اعتماد إلا بتوقيعك.','From photo time/location, the hazard reference, your previous findings and your dictation — every field source-badged, approved only by your signature.')+
 '</span></button></div>'+demoNote();el.appendChild(div);
 div.querySelector('#pdTile').onclick=render;}
window.HSEyePhotoDraftUI={mountHome,render};})();
