/* Photo draft UI — local merge 2026-12-25, unpublished.
   Draft from photo time/location + hazard reference + own previous similar
   findings + phone-browser dictation/typing. Every field source-badged;
   engineer confirms/edits/rejects field by field before any approved save.
   No external service call from this module; no face recognition. */
(function(){'use strict';const D=window.HSEyePhotoDraft;if(!D)return;
const LS='hseye-photo-draft-local-v1';
let lang=localStorage.getItem('safety-inspection-lang')==='en'?'en':'ar';let editingUid=null;/* edit-in-place same uid; editing an approved draft = revised draft, fields re-decided and re-signed */
let store={drafts:null};
try{store=Object.assign(store,JSON.parse(localStorage.getItem(LS)||'{}'));}catch(e){}
const $=id=>document.getElementById(id),esc=s=>String(s==null?'':s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
const t=(a,e)=>lang==='en'?e:a;
function save(){try{localStorage.setItem(LS,JSON.stringify(store));}catch(e){}}
function isDemo(){try{return['basic','pro','consultant'].indexOf(window.HSEyeCurrentTier?window.HSEyeCurrentTier():'demo')<0;}catch(e){return true;}}
if(!store.drafts)store.drafts=D.sampleFor(lang);
if(store.sampleLang!==lang){store.drafts=D.sampleFor(lang).concat(store.drafts.filter(d=>!d.sample));store.sampleLang=lang;}
save();
const own=()=>store.drafts.filter(d=>!d.sample);
const demoNote=()=>isDemo()?'<p class="note">'+t('نسخة تجريبية: التقارير مختومة والحفظ حتى 10 مسودات خاصة.','Demo: stamped reports, up to 10 own drafts.')+'</p>':'';
const badge=f=>{const s=D.sourceOf(f.originalSource);
 const st=f.status==='confirmed'?t('مؤكدة ✓','Confirmed ✓')
  :f.status==='edited'?t('عدّلها المهندس ✎','Edited by engineer ✎')
  :f.status==='rejected'?t('مرفوضة ✕','Rejected ✕'):t('بانتظار قرارك','Awaiting your decision');
 return '<span class="meta" style="border:1px solid currentColor;border-radius:999px;padding:2px 10px;display:inline-block;margin:2px 0">🏷 '+
  esc(lang==='en'?s.en:s.ar)+' · '+st+'</span>';};
function share(txt){if(window.HSEyeIntlForms)window.HSEyeIntlForms.shareTextAsFile(txt,lang,'photo-draft');}
function typeOptions(sel){const HR=window.HSEyeHazardReference;
 const types=HR&&HR.TYPES?HR.TYPES:['blocked-fire-exit'];
 if(sel&&types.indexOf(sel)<0)types.unshift(sel);
 return types.map(x=>'<option value="'+esc(x)+'"'+(x===sel?' selected':'')+'>'+esc(x)+'</option>').join('');}
const fieldVal=(d,k)=>{const f=(d.fields||[]).find(y=>y.key===k);return f?f.value:'';};
function previousPool(){const out=[];
 store.drafts.forEach(d=>{const v=k=>{const f=(d.fields||[]).find(y=>y.key===k);return f?f.value:'';};
  out.push({hazardType:d.hazardType,title:v('title'),location:v('location'),
   severity:v('severity'),owner:v('owner'),correctiveAction:v('correctiveAction')});});
 return out.concat(D.SAMPLE_PREVIOUS||[]);}
function draftCard(d){const uid=esc(d.uid||'');
 const fields=(d.fields||[]).map(f=>{
  const val=f.key==='severity'&&D.severityOf(f.value)?(lang==='en'?D.severityOf(f.value).en:D.severityOf(f.value).ar):f.value;
  return '<div class="rec-card"><p><strong>'+esc(lang==='en'?f.en:f.ar)+'</strong> '+badge(f)+'</p>'+
   '<textarea id="fv_'+uid+'_'+esc(f.key)+'" rows="2" style="width:100%;box-sizing:border-box">'+esc(val)+'</textarea>'+
   (d.status==='draft'?'<div class="row"><button type="button" class="small" data-fconfirm="'+uid+'|'+esc(f.key)+'">'+t('أكّد','Confirm')+'</button>'+
   '<button type="button" class="small alt" data-fedit="'+uid+'|'+esc(f.key)+'">'+t('عدّل','Edit')+'</button>'+
   '<select id="fr_'+uid+'_'+esc(f.key)+'">'+D.REASONS.map(r=>'<option value="'+r.id+'">'+esc(lang==='en'?r.en:r.ar)+'</option>').join('')+'</select>'+
   '<input id="fn_'+uid+'_'+esc(f.key)+'" placeholder="'+t('سبب آخر','Other reason')+'">'+
   '<button type="button" class="small danger2" data-freject="'+uid+'|'+esc(f.key)+'">'+t('ارفض','Reject')+'</button></div>':'')+
   '</div>';}).join('');
 return '<div class="card"><h3>'+esc((d.fields&&d.fields[2]?d.fields[2].value:'')||d.hazardType)+
  (d.sample?' — '+t('عينة افتراضية','sample'):'')+'</h3><p class="meta">'+
  (d.status==='approved'?t('معتمدة بتوقيع ','Approved, signed by ')+esc(d.signedBy)+' · '+esc(d.signedAt)
   :t('مسودة غير معتمدة','Draft, not approved'))+'</p>'+
  (d.revisedAt&&d.status!=='approved'?'<p class="note">✎ '+t('مسودة معدّلة بعد اعتماد سابق — قرر كل خانة ووقّع من جديد. آخر تعديل ','Revised draft after a previous approval — decide every field and sign again. Last revised ')+esc(d.revisedAt)+'</p>':'')+
  (d.sample?'':'<div class="row"><button type="button" class="small alt" data-pdedit="'+esc(d.uid)+'">✎ '+t('تعديل','Edit')+'</button></div>')+fields+
  (d.status==='draft'?'<label>'+t('اسم المهندس الموقّع','Signing engineer')+'</label><input id="sign_'+uid+'" type="text">'+
   '<div class="row"><button type="button" data-approve="'+uid+'">'+t('اعتمد ووقّع','Approve and sign')+'</button></div>':'')+
  '</div>';}
function printReport(txt){const F=window.HSEyeIntlForms;
 if(F&&F.printDesigned&&F.textToSpec){try{
  let brand={name:'',logo:''};if(!isDemo()){try{const b=JSON.parse(localStorage.getItem('hseye-brand')||'null');if(b)brand={name:b.name||'',logo:b.logo||''};}catch(e){}}
  if(F.printDesigned(F.textToSpec(txt,{lang:lang,id:'photo-draft',
   meta:{company:brand.name,logoUrl:brand.logo||undefined,demo:isDemo(),
    dateISO:new Date().toISOString().slice(0,10)}})))return;
 }catch(e){}}
 const w=window.open('','_blank');if(w){w.document.write('<pre style="font-family:sans-serif;white-space:pre-wrap;word-break:break-word;direction:'+(lang==='en'?'ltr':'rtl')+'">'+esc(txt)+'</pre>');w.document.close();w.focus();w.print();}}
function render(){lang=localStorage.getItem('safety-inspection-lang')==='en'?'en':'ar';
 if(store.sampleLang!==lang){store.drafts=D.sampleFor(lang).concat(store.drafts.filter(d=>!d.sample));store.sampleLang=lang;save();}
 const a=D.accuracy(store.drafts);
 const speechOK=!!(window.SpeechRecognition||window.webkitSpeechRecognition);
 const ed=editingUid?store.drafts.find(d=>d.uid===editingUid):null;if(editingUid&&!ed)editingUid=null;
 $('modulesRoot').innerHTML='<div class="card"><div class="row"><button type="button" class="small alt" id="pdBack">← '+t('رجوع','Back')+'</button></div>'+
 '<h2>📸 '+t('مسودة من الصورة','Photo draft')+'</h2>'+
 '<p class="tagline">'+t('كل خانة موسومة بمصدرها، ولا اعتماد إلا بتوقيعك خانة خانة. المسودة تتبني على جهازك من وقت الصورة وموقعها ومرجع الخطر وملاحظاتك السابقة المشابهة وإملائك أو كتابتك.','Every field is tagged with its source, and nothing is approved until you sign field by field. The draft is built on your device from photo time/location, the hazard reference, your previous similar findings, and your dictation or typing.')+'</p>'+
 '<p class="note">🔒 '+t('القوالب والمرجع المحلي ليست ذكاء اصطناعيًا، ولا صورة ولا نص يخرج لخدمة خارجية من هذه الوحدة، ولا تعرف على الوجوه. الإملاء الصوتي يستخدم خدمة متصفح هاتفك إن توفرت وقد تُعالج خارج الجهاز حسب المتصفح، والكتابة محلية بالكامل.','Templates and the local reference are not artificial intelligence; no photo or text leaves to an external service from this module, and there is no face recognition. Dictation uses your phone browser speech service if available and may be processed off-device depending on the browser; typing is fully local.')+'</p>'+demoNote()+
 '<h3>'+(ed?t('تعديل المسودة ','Edit draft ')+esc(ed.uid):t('١ — صوّر واختر نوع الخطر','1 — Photograph and pick the hazard type'))+'</h3>'+
 (ed?'<p class="note">✎ '+t('أنت تعدّل سجلًا محفوظًا — الحفظ يحدّث نفس المسودة بلا نسخة مكررة، وخاناتها تحتفظ بقيمها وقراراتها. لو كانت معتمدة ترجع مسودة معدّلة: كل خانة بانتظار قرارك وتوقيعك من جديد، ولا اعتماد صامت.','You are editing a saved record — saving updates the same draft, no duplicate, keeping its field values and decisions. If it was approved it returns as a revised draft: every field awaits your decision and signature again, no silent approval.')+'</p>':'')+
 '<label>'+t('لقطة من كاميرا الهاتف','Frame from the phone camera')+'</label>'+
 '<input id="pdPhoto" type="file" accept="image/*" capture="environment">'+
 '<label>'+t('نوع الخطر','Hazard type')+'</label><select id="pdType">'+typeOptions(ed?ed.hazardType:'')+'</select>'+
 '<label>'+t('الدولة','Country')+'</label><select id="pdCountry"><option value="SA"'+(ed&&ed.country==='SA'?' selected':'')+'>'+t('السعودية','Saudi Arabia')+'</option><option value="EG"'+(ed&&ed.country==='EG'?' selected':'')+'>'+t('مصر','Egypt')+'</option></select>'+
 '<label>'+t('الموقع / المنطقة','Location / zone')+'</label><input id="pdLoc" type="text" value="'+esc(ed?fieldVal(ed,'location'):'')+'">'+
 '<div class="row"><button type="button" class="alt" id="pdGps">📍 '+t('موقعي الآن من الهاتف','My location now from the phone')+'</button></div>'+
 '<h3>'+t('٢ — املِ أو اكتب وصف ما في الصورة','2 — Dictate or type what the photo shows')+'</h3>'+
 '<textarea id="pdDict" rows="3" style="width:100%;box-sizing:border-box">'+esc(ed?fieldVal(ed,'description'):'')+'</textarea>'+
 (speechOK?'<div class="row"><button type="button" class="alt" id="pdMic">🎙 '+t('إملاء صوتي','Voice dictation')+'</button></div>'
  :'<p class="note">'+t('الإملاء الصوتي غير متوفر في هذا المتصفح — اكتب الوصف، وهو محلي بالكامل.','Voice dictation is not available in this browser — type the description; it stays fully local.')+'</p>')+
 '<label>'+t('مهلة الإغلاق المقترحة منك','Due date you propose')+'</label><input id="pdDue" type="date" value="'+esc(ed?fieldVal(ed,'due'):'')+'">'+
 '<div class="row"><button type="button" id="pdBuild" style="font-size:20px;padding:16px 22px">'+
 (ed?'✎ '+t('حفظ التعديل','Save edit'):'🧾 '+t('ابنِ المسودة الموسومة','Build the tagged draft'))+'</button>'+
 (ed?'<button type="button" class="alt" id="pdCancelEdit">'+t('إلغاء التعديل — مسودة جديدة','Cancel edit — new draft')+'</button>':'')+'</div>'+
 '<p class="note" id="pdMsg"></p></div>'+
 '<h2>'+t('٣ — وقّع خانة خانة','3 — Sign field by field')+'</h2>'+
 store.drafts.map(draftCard).join('')+
 '<div class="card"><h3>'+t('سجل قبول ورفض الاقتراحات','Suggestion accept/reject register')+'</h3>'+
 '<p class="note">'+t('مؤكد ','Confirmed ')+a.confirmed+' · '+t('معدل ','Edited ')+a.edited+
 ' · '+t('مرفوض ','Rejected ')+a.rejected+' · '+t('بانتظار القرار ','Pending ')+a.pending+
 (a.acceptRate==null?'':' · '+t('نسبة القبول ','Accept rate ')+a.acceptRate+'%')+'</p>'+
 D.SOURCES.map(s=>{const b=a.bySource[s.id];
  return '<p class="meta">🏷 '+esc(lang==='en'?s.en:s.ar)+': ✓ '+b.confirmed+' · ✎ '+b.edited+' · ✕ '+b.rejected+'</p>';}).join('')+
 '<div class="row"><button type="button" id="pdShare">'+t('مشاركة ملف Word — التقرير بالمصادر','Share Word file — report with sources')+'</button>'+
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
 if($('pdCancelEdit'))$('pdCancelEdit').onclick=()=>{editingUid=null;render();};
 document.querySelectorAll('[data-pdedit]').forEach(b=>b.onclick=()=>{
  if(store.drafts.some(d=>d.uid===b.dataset.pdedit)){editingUid=b.dataset.pdedit;render();}});
 $('pdBuild').onclick=()=>{if(editingUid){const i=store.drafts.findIndex(d=>d.uid===editingUid);
   if(i<0){editingUid=null;render();return;}
   const old=store.drafts[i],next=JSON.parse(JSON.stringify(old));
   const f=$('pdPhoto').files&&$('pdPhoto').files[0];if(f)next.evidence=f.name;
   next.hazardType=$('pdType').value;next.country=$('pdCountry').value==='EG'?'EG':'SA';
   const setF=(k,v)=>{const fld=next.fields.find(y=>y.key===k);
    if(fld&&String(v).trim()&&fld.value!==String(v).trim()){fld.value=String(v).trim();fld.source='engineer';fld.status='edited';fld.reason='';}};
   setF('location',$('pdLoc').value);setF('description',$('pdDict').value);setF('due',$('pdDue').value);
   if(old.status==='approved'){next.status='draft';next.signedBy='';next.signedAt='';
    next.revisedAt=new Date().toISOString().slice(0,10);
    next.fields.forEach(fld=>{fld.status='pending';fld.reason='';fld.note='';});}
   store.drafts[i]=next;editingUid=null;save();render();return;}
  if(!D.canSave(own().length,!isDemo())){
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
 if(window.HSEyeIntlForms&&window.HSEyeIntlForms.mountActions)window.HSEyeIntlForms.mountActions($('pdShare'),()=>D.reportText(store.drafts,{demo:isDemo(),lang}),lang,'photo-draft');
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
