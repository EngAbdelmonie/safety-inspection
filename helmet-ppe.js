/* Helmet & PPE walk UI — local merge 2026-12-25, NOT published.
   Phone-camera walk simulation. Suggestions only; engineer confirms/dismisses
   with a structured reason. No face recognition or worker identification. */
(function(){'use strict';const H=window.HSEyeHelmetPPE;if(!H)return;
const LS='hseye-helmet-ppe-local-v1';
let lang=localStorage.getItem('safety-inspection-lang')==='en'?'en':'ar';let editingUid=null,editingCode=null;/* edit-in-place same uid/code; editing confirmed/dismissed returns to pending for fresh engineer decision; closed locked */
let store={list:null,codes:null};
try{store=Object.assign(store,JSON.parse(localStorage.getItem(LS)||'{}'));}catch(e){}
const $=id=>document.getElementById(id),esc=s=>String(s==null?'':s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
const t=(a,e)=>lang==='en'?e:a;
function save(){try{localStorage.setItem(LS,JSON.stringify(store));}catch(e){}}
function isDemo(){try{return['basic','pro','consultant'].indexOf(window.HSEyeCurrentTier?window.HSEyeCurrentTier():'demo')<0;}catch(e){return true;}}
if(!store.list)store.list=H.sampleFor(lang).list;
if(!store.codes)store.codes=H.sampleFor(lang).codes;
if(store.sampleLang!==lang){const sm=H.sampleFor(lang);store.list=sm.list.concat(store.list.filter(a=>!a.sample));store.codes=sm.codes.concat(store.codes.filter(r=>r.code!==sm.codes[0].code));store.sampleLang=lang;}
save();
const own=()=>store.list.filter(a=>!a.sample);
const demoNote=()=>isDemo()?'<p class="note">'+t('نسخة تجريبية: التقارير مختومة والحفظ حتى 10 اقتراحات خاصة.','Demo: stamped reports, up to 10 own suggestions.')+'</p>':'';
const typeLabel=id=>{const x=H.typeOf(id);return x?(lang==='en'?x.en:x.ar):id;};
const reasonLabel=id=>{const x=H.reasonOf(id);return x?(lang==='en'?x.en:x.ar):id;};
function chip(s){const HR=window.HSEyeHazardReference;
 if(!HR||!s.hazardType)return '<p class="note">⚠ '+t('لا مرجع موثق بعد — أضف بند دليل شركتك المعتمد أو اتركه بلا مرجع.','No verified reference yet — add your approved company-manual clause or leave it unreferenced.')+'</p>';
 const r=HR.suggest(s.hazardType,s.country);
 if(!r.row)return '<p class="note">⚠ '+esc(lang==='en'?r.messageEn:r.messageAr)+'</p>';
 return '<p class="meta">🔖 '+esc(lang==='en'?r.row.docEn:r.row.docAr)+' — '+t('المادة ','Article ')+esc(r.row.clause)+
  ' · '+t('فُحص ','Checked ')+esc(r.row.checked)+' · <a href="'+esc(r.row.url)+'" target="_blank" rel="noopener">'+
  t('المصدر الرسمي','Official source')+'</a>'+(s.companyClause?' · '+t('بند الشركة: ','Company clause: ')+esc(s.companyClause):'')+'</p>';}
function share(txt){if(window.HSEyeIntlForms)window.HSEyeIntlForms.shareTextAsFile(txt,lang,'helmet-ppe');}
function labelsHtml(){const rows=H.labelRows(store.codes);
 return '<html dir="'+(lang==='en'?'ltr':'rtl')+'"><body style="font-family:sans-serif">'+
 '<h2>'+t('ملصقات أكواد الخوذة والسترة — اطبع والزق','Helmet & vest code labels — print and stick')+'</h2>'+
 '<p>'+t('البرنامج يولد ويسجل، والشركة تطبع وتلصق. الكود كبير ليُقرأ من بعيد، ونص QR اختياري أسفله.','The program generates and registers; the company prints and sticks. The code is large to read at distance, with optional QR payload below.')+'</p>'+
 rows.map(r=>'<div style="border:3px solid #0F2D5B;border-radius:12px;padding:18px;margin:12px 0;text-align:center;page-break-inside:avoid">'+
  '<div style="font-size:54px;font-weight:900;letter-spacing:2px">'+esc(r.code)+'</div>'+
  '<div style="font-size:18px">'+esc(r.kind==='vest'?t('سترة','Vest'):t('خوذة','Helmet'))+
  (r.employeeNo?' · '+esc(r.employeeNo):'')+'</div>'+
  '<div style="font-size:13px;color:#555">'+esc(r.qrPayload)+'</div></div>').join('')+'</body></html>';}
/* Designed A4 print via the intl-forms engine (textToSpec -> printDesigned);
   plain-text window fallback if the engine is absent or fails, so printing
   never breaks on a partial offline cache. Text/share paths unchanged. */
function printReport(txt){const F=window.HSEyeIntlForms;
 if(F&&F.printDesigned&&F.textToSpec){try{
  let brand={name:'',logo:''};
  if(!isDemo()){try{const b=JSON.parse(localStorage.getItem('hseye-brand')||'null');
   if(b)brand={name:b.name||'',logo:b.logo||''};}catch(e){}}
  if(F.printDesigned(F.textToSpec(txt,{lang:lang,id:'helmet-ppe',
   meta:{company:brand.name,logoUrl:brand.logo||undefined,demo:isDemo(),
    dateISO:new Date().toISOString().slice(0,10)}})))return;
 }catch(e){}}
 const w=window.open('','_blank');if(w){w.document.write('<pre style="font-family:sans-serif;white-space:pre-wrap;word-break:break-word;direction:'+(lang==='en'?'ltr':'rtl')+'">'+esc(txt)+'</pre>');w.document.close();w.focus();w.print();}}
function printHtml(html){const w=window.open('','_blank');if(w){w.document.write(html);w.document.close();w.focus();w.print();}}
function render(){lang=localStorage.getItem('safety-inspection-lang')==='en'?'en':'ar';
 if(store.sampleLang!==lang){const sm=H.sampleFor(lang);store.list=sm.list.concat(store.list.filter(a=>!a.sample));store.codes=sm.codes.concat(store.codes.filter(r=>r.code!==sm.codes[0].code));store.sampleLang=lang;save();}
 const a=H.accuracy(store.list);
 const ed=editingUid?store.list.find(x=>x.uid===editingUid):null;if(editingUid&&!ed)editingUid=null;
 const edCode=editingCode?store.codes.find(x=>x.code===editingCode):null;if(editingCode&&!edCode)editingCode=null;
 $('modulesRoot').innerHTML='<div class="card"><div class="row"><button type="button" class="small alt" id="hpBack">← '+t('رجوع','Back')+'</button></div>'+
 '<h2>⛑ '+t('جولة الخوذة ومهمات الوقاية','Helmet & PPE walk')+'</h2>'+
 '<p class="tagline">'+t('نموذج محاكاة على هاتفك: جولة بالكاميرا واقتراحات نقص خوذة/سترة وقرب آلة ومنطقة خطر ودخان مرئي، والمهندس يؤكد أو يرفض بسبب منظم. ليس تصنيع خوذة ولا كاميرا ثابتة ولا كشفًا على مدار الساعة.','A simulation on your phone: a camera walk with suggestions for missing helmet/vest, person near machinery, danger-zone entry and visible smoke; the engineer confirms or dismisses with a structured reason. Not helmet hardware, not fixed cameras, not round-the-clock detection.')+'</p>'+
 '<p class="note">🔒 '+t('لا تعرف على الوجوه ولا تحديد هوية عامل ولا قوالب بيومترية. معرفة المخطئ فقط بالكود الكبير على الخوذة/السترة يُقرأ يدويًا أو اقتراح قراءة يؤكده المهندس، أو بطاقة QR برضا العامل، مع وقت وموقع ومشرف يؤكد قبل أي إجراء. لا عقوبة تلقائية من اقتراح آلي. البيانات على جهازك.','No face recognition, no worker identification, no biometric templates. Who erred is known only by the large helmet/vest code read manually or an OCR suggestion the engineer confirms, or a QR card scanned with the worker’s consent, with time, location and a supervisor confirming before any action. No automatic penalty from an automated suggestion. Data stays on your device.')+'</p>'+demoNote()+
 '<div class="row"><button type="button" class="alt" id="hpPpe">🦺 '+t('مختار وفاحص PPE','PPE selector & checker')+'</button>'+
 '<button type="button" class="alt" id="hpRef">🔖 '+t('مرجع الخطر','Hazard reference')+'</button></div>'+
 '<h3>'+(ed?t('تعديل الاقتراح ','Edit suggestion ')+esc(ed.uid):t('ابدأ جولة','Start a walk'))+'</h3>'+
 (ed?'<p class="note">✎ '+t('أنت تعدّل سجلًا محفوظًا — الحفظ يحدّث نفس السجل بلا نسخة مكررة. لو كان مؤكدًا أو مرفوضًا يرجع بانتظار قرار المهندس من جديد.','You are editing a saved record — saving updates the same record, no duplicate. If it was confirmed or dismissed it returns to awaiting a fresh engineer decision.')+'</p>':'')+
 '<label>'+t('لقطة دليل من كاميرا الهاتف','Evidence frame from the phone camera')+'</label>'+
 '<input id="hpPhoto" type="file" accept="image/*" capture="environment">'+
 '<label>'+t('نوع الاقتراح (محاكاة رصد — أو اختر يدويًا)','Suggestion type (detection simulation — or choose manually)')+'</label>'+
 '<select id="hpType">'+H.TYPES.map(x=>'<option value="'+x.id+'"'+(ed&&ed.type===x.id?' selected':'')+'>'+esc(lang==='en'?x.en:x.ar)+'</option>').join('')+'</select>'+
 '<label>'+t('الدولة','Country')+'</label><select id="hpCountry"><option value="SA"'+(ed&&ed.country==='SA'?' selected':'')+'>'+t('السعودية','Saudi Arabia')+'</option><option value="EG"'+(ed&&ed.country==='EG'?' selected':'')+'>'+t('مصر','Egypt')+'</option></select>'+
 '<label>'+t('الموقع / المنطقة','Location / zone')+'</label><input id="hpLoc" type="text" value="'+esc(ed?ed.location||'':'')+'">'+
 '<label>'+t('كود الخوذة/السترة كما قرأته (اختياري)','Helmet/vest code as you read it (optional)')+'</label><input id="hpCode" type="text" placeholder="HLM-0007-X" value="'+esc(ed?ed.codeRead||'':'')+'">'+
 '<label><input type="checkbox" id="hpBlur"'+(ed&&ed.faceBlur==='requested'?' checked':'')+'> '+t('اطلب طمس الوجوه في اللقطة للخصوصية (دون تحديد صاحبها)','Request face blurring in the frame for privacy (without identifying anyone)')+'</label>'+
 '<div class="row"><button type="button" id="hpAdd" style="font-size:20px;padding:16px 22px">'+
 (ed?'✎ '+t('حفظ التعديل','Save edit'):'📸 '+t('سجّل الاقتراح بالوقت الآن','Record suggestion with time now'))+'</button>'+
 (ed?'<button type="button" class="alt" id="hpCancelEdit">'+t('إلغاء التعديل — اقتراح جديد','Cancel edit — new suggestion')+'</button>':'')+'</div>'+
 '<p class="note" id="hpMsg"></p>'+
 '<h3>'+t('بانتظار قرار المهندس','Awaiting engineer decision')+' ('+a.pending+')</h3>'+
 store.list.filter(s=>s.status==='pending').map(s=>'<div class="rec-card" style="word-break:break-word;overflow-wrap:anywhere">'+
  '<p><strong>'+esc(typeLabel(s.type))+'</strong> <span class="meta">'+esc(s.capturedAt||'')+' · '+esc(s.location||'—')+
  ' · '+t('دليل ','Evidence ')+esc(s.evidence||'—')+' · '+t('كود ','Code ')+esc(s.codeRead||'—')+'</span></p>'+chip(s)+
  '<label>'+t('مسؤول التصحيح','Corrective owner')+'</label><input id="own_'+esc(s.uid)+'">'+
  '<label>'+t('مهلة الإغلاق','Due date')+'</label><input id="due_'+esc(s.uid)+'" type="date">'+
  '<label>'+t('المهندس المقرر','Deciding engineer')+'</label><input id="dec_'+esc(s.uid)+'">'+
  '<label>'+t('بند دليل الشركة إن وجد','Company-manual clause if any')+'</label><input id="cc_'+esc(s.uid)+'">'+
  '<div class="row"><button type="button" data-confirm="'+esc(s.uid)+'">✓ '+t('تأكيد كملاحظة','Confirm as finding')+'</button></div>'+
  '<label>'+t('سبب الرفض','Dismiss reason')+'</label><select id="rsn_'+esc(s.uid)+'">'+
  H.REASONS.map(r=>'<option value="'+r.id+'">'+esc(lang==='en'?r.en:r.ar)+'</option>').join('')+'</select>'+
  '<label>'+t('نص السبب إن كانت أخرى','Reason text if other')+'</label><input id="note_'+esc(s.uid)+'">'+
  '<div class="row"><button type="button" class="alt" data-dismiss="'+esc(s.uid)+'">✕ '+t('رفض بسبب','Dismiss with reason')+'</button>'+
  (s.sample?'':'<button type="button" class="small alt" data-hpedit="'+esc(s.uid)+'">✎ '+t('تعديل','Edit')+'</button>')+'</div></div>').join('')+
 '<h3>'+t('ملاحظات مؤكدة','Confirmed findings')+' ('+a.confirmed+')</h3>'+
 H.confirmedFindings(store.list).map(s=>'<div class="rec-card" style="word-break:break-word;overflow-wrap:anywhere">'+
  '<p><strong>'+esc(typeLabel(s.type))+'</strong> <span class="meta">'+esc(s.capturedAt||'')+' · '+esc(s.location||'—')+
  ' · '+t('كود ','Code ')+esc(s.codeRead||'—')+' · '+t('مسؤول ','Owner ')+esc(s.owner||'—')+
  ' · '+t('مهلة ','Due ')+esc(s.due||'—')+' · '+(s.closed?t('أُغلقت بدليل بعد ✓','Closed with after evidence ✓'):t('مفتوحة','Open'))+'</span></p>'+chip(s)+
  (s.sample?'':'<div class="row"><button type="button" class="small alt" data-hpedit="'+esc(s.uid)+'">✎ '+t('تعديل','Edit')+'</button></div>')+
  (s.closed?'':'<label>'+t('دليل صورة بعد (اسم/وصف)','After-photo evidence (name/description)')+'</label><input id="after_'+esc(s.uid)+'">'+
  '<div class="row"><button type="button" data-close="'+esc(s.uid)+'">'+t('إغلاق بصورة بعد','Close with after photo')+'</button></div>')+'</div>').join('')+
 '<h3>'+t('اقتراحات مرفوضة','Dismissed suggestions')+' ('+a.dismissed+')</h3>'+
 store.list.filter(x=>x.status==='dismissed').map(x=>'<div class="rec-card"><p><strong>'+esc(typeLabel(x.type))+'</strong> <span class="meta">'+
  esc(x.capturedAt||'')+' · '+esc(x.location||'—')+' · '+t('سبب الرفض: ','Dismiss reason: ')+esc(reasonLabel(x.reason||''))+'</span></p>'+
  (x.sample?'':'<div class="row"><button type="button" class="small alt" data-hpedit="'+esc(x.uid)+'">✎ '+t('تعديل','Edit')+'</button></div>')+'</div>').join('')+
 '<h3>'+t('سجل الدقة','Accuracy register')+'</h3>'+
 '<p class="note">'+t('مؤكد ','Confirmed ')+a.confirmed+' · '+t('مرفوض ','Dismissed ')+a.dismissed+
 ' · '+t('بانتظار القرار ','Pending ')+a.pending+
 (a.confirmRate==null?'':' · '+t('نسبة التأكيد ','Confirm rate ')+a.confirmRate+'%')+'</p>'+
 H.TYPES.map(x=>{const b=a.byType[x.id]||{confirmed:0,dismissed:0,pending:0};
  return '<p class="meta">'+esc(lang==='en'?x.en:x.ar)+': ✓ '+b.confirmed+' · ✕ '+b.dismissed+' · ⏳ '+b.pending+'</p>';}).join('')+
 Object.keys(a.byReason).map(r=>'<p class="meta">'+t('سبب رفض: ','Dismiss reason: ')+esc(reasonLabel(r))+': '+a.byReason[r]+'</p>').join('')+
 '<div class="row"><button type="button" id="hpShare">'+t('مشاركة ملف Word — التقرير','Share Word file — report')+'</button>'+
 '<button type="button" class="alt" id="hpPrint">'+t('طباعة / حفظ PDF','Print / save PDF')+'</button></div>'+
 '<h2>🏷 '+t('مولد أكواد الخوذة والسترة','Helmet & vest code generator')+'</h2>'+
 '<p class="tagline">'+t('البرنامج يولد كودًا فريدًا لكل عامل أو معدة ويسجل إسناده، والشركة تطبع الملصق الكبير وتلصقه على الخوذة والسترة.','The program generates a unique code per worker or equipment and registers its assignment; the company prints the large label and sticks it on the helmet and vest.')+'</p>'+
 (edCode?'<p class="note">✎ '+t('أنت تعدّل إسناد الكود ','You are editing assignment of code ')+esc(edCode.code)+t(' — الحفظ يحدّث نفس الكود بلا نسخة مكررة. تغيير نوعه (خوذة/سترة) يحتاج تقاعد الكود وتوليد كود جديد.',' — saving updates the same code, no duplicate. Changing its kind (helmet/vest) needs retiring it and generating a new code.')+'</p>':'')+
 '<label>'+t('اسم العامل (يدخله المشرف)','Worker name (entered by supervisor)')+'</label><input id="cdName" type="text" value="'+esc(edCode?edCode.name||'':'')+'">'+
 '<label>'+t('الرقم الوظيفي','Employee number')+'</label><input id="cdNo" type="text" value="'+esc(edCode?edCode.employeeNo||'':'')+'">'+
 '<label>'+t('يلصق على','Stick on')+'</label><select id="cdKind"><option value="helmet"'+(edCode&&edCode.kind==='helmet'?' selected':'')+'>'+t('خوذة','Helmet')+'</option><option value="vest"'+(edCode&&edCode.kind==='vest'?' selected':'')+'>'+t('سترة','Vest')+'</option></select>'+
 '<div class="row"><button type="button" id="cdGen">'+(edCode?'✎ '+t('حفظ تعديل الإسناد','Save assignment edit'):t('ولّد كودًا وسجّل الإسناد','Generate code & register assignment'))+'</button>'+
 (edCode?'<button type="button" class="alt" id="cdCancelEdit">'+t('إلغاء التعديل — كود جديد','Cancel edit — new code')+'</button>':'')+'</div>'+
 '<p class="note" id="cdMsg"></p>'+
 '<h3>'+t('سجل الإسناد','Assignment register')+' ('+H.labelRows(store.codes).length+' '+t('نشط','active')+')</h3>'+
 store.codes.map(r=>'<div class="rec-card"><p><strong style="font-size:22px">'+esc(r.code)+'</strong> <span class="meta">'+
  esc(r.kind==='vest'?t('سترة','Vest'):t('خوذة','Helmet'))+' · '+esc(r.name||'—')+' · '+esc(r.employeeNo||'—')+
  ' · '+esc(r.assignedDate||'')+' · '+esc(r.status==='active'?t('نشط','Active'):t('متقاعد','Retired'))+'</span></p>'+
  '<p class="meta">QR: '+esc(r.qrPayload)+'</p>'+
  (r.status==='active'?'<div class="row"><button type="button" class="small alt" data-codeedit="'+esc(r.code)+'">✎ '+t('تعديل','Edit')+'</button>'+
  '<button type="button" class="small alt" data-retire="'+esc(r.code)+'">'+t('تقاعد الكود','Retire code')+'</button></div>'
  :'<p class="meta">🔒 '+t('كود متقاعد — لا يُعدَّل، ولّد كودًا جديدًا.','Retired code — not edited; generate a new code.')+'</p>')+'</div>').join('')+
 '<label>'+t('ابحث بكود مقروء أو نص QR','Look up a read code or QR text')+'</label><input id="cdLookup" type="text" placeholder="HLM-0007-X">'+
 '<div class="row"><button type="button" class="alt" id="cdLookupBtn">'+t('ابحث','Look up')+'</button>'+
 '<button type="button" id="cdLabels">🖨 '+t('ورقة ملصقات كبيرة للطباعة','Large label sheet for printing')+'</button></div>'+
 '<p class="note" id="cdLookupOut"></p></div>';
 $('hpBack').onclick=()=>window.HSEyeModulesUI&&window.HSEyeModulesUI.renderHome();
 $('hpPpe').onclick=()=>window.HSEyePPEUI&&window.HSEyePPEUI.render();
 $('hpRef').onclick=()=>window.HSEyeHazardReferenceUI&&window.HSEyeHazardReferenceUI.render();
 if($('hpCancelEdit'))$('hpCancelEdit').onclick=()=>{editingUid=null;render();};
 document.querySelectorAll('[data-hpedit]').forEach(b=>b.onclick=()=>{
  const x=store.list.find(v=>v.uid===b.dataset.hpedit);if(!x)return;
  if(x.closed){alert(t('هذه الملاحظة مغلقة بدليل صورة بعد — لا تُعدَّل صامتًا حتى لا يضيع دليل الإغلاق. سجّل اقتراحًا جديدًا لو ظهرت من جديد.','This finding is closed with after-photo evidence — it is not edited silently, so closure evidence is never lost. Record a new suggestion if it reappears.'));return;}
  editingUid=x.uid;render();});
 $('hpAdd').onclick=()=>{const f=$('hpPhoto').files&&$('hpPhoto').files[0];
  const old=editingUid?store.list.find(x=>x.uid===editingUid):null;
  const r=H.makeSuggestion({type:$('hpType').value,country:$('hpCountry').value,
   capturedAt:old?old.capturedAt:new Date().toISOString().slice(0,16),location:$('hpLoc').value.trim(),
   evidence:f?f.name:(old?old.evidence||'':''),codeRead:$('hpCode').value,codeSource:'manual',
   faceBlur:$('hpBlur').checked?'requested':'not-requested'});
  if(!r.ok){$('hpMsg').textContent=r.error;return;}
  if(old){const i=store.list.findIndex(x=>x.uid===old.uid);
   const next=Object.assign({},old,r.suggestion,{uid:old.uid,sample:old.sample,status:'pending',closed:false});
   delete next.owner;delete next.due;delete next.decider;delete next.reason;delete next.note;
   delete next.afterEvidence;next.revisedAt=new Date().toISOString().slice(0,10);
   store.list[i]=next;editingUid=null;save();render();return;}
  if(!H.canSave(own().length,!isDemo())){$('hpMsg').textContent=t('وصلت لحد النسخة التجريبية (10 اقتراحات).','Demo limit reached (10 suggestions).');return;}
  r.suggestion.uid='HP-'+Date.now().toString(36).toUpperCase();
  const done=loc=>{if(loc)r.suggestion.location=(r.suggestion.location?r.suggestion.location+' · ':'')+loc;
   store.list.unshift(r.suggestion);save();render();};
  if(navigator.geolocation&&!$('hpLoc').value.trim())
   navigator.geolocation.getCurrentPosition(p=>done(p.coords.latitude.toFixed(5)+','+p.coords.longitude.toFixed(5)),
    ()=>done(''),{timeout:3000});
  else done('');};
 document.querySelectorAll('[data-confirm]').forEach(b=>b.onclick=()=>{const uid=b.dataset.confirm;
  const i=store.list.findIndex(s=>s.uid===uid);
  const r=H.decide(store.list[i],'confirm',{owner:$('own_'+uid).value.trim(),due:$('due_'+uid).value,
   decider:$('dec_'+uid).value.trim(),companyClause:$('cc_'+uid).value.trim()});
  if(!r.ok){alert(t('لازم مسؤول ومهلة ومهندس مقرر.','Owner, due date and deciding engineer are required.'));return;}
  store.list[i]=r.suggestion;save();render();});
 document.querySelectorAll('[data-dismiss]').forEach(b=>b.onclick=()=>{const uid=b.dataset.dismiss;
  const i=store.list.findIndex(s=>s.uid===uid);
  const r=H.decide(store.list[i],'dismiss',{reason:$('rsn_'+uid).value,note:$('note_'+uid).value,
   decider:$('dec_'+uid).value.trim()});
  if(!r.ok){alert(t('اختر سبب الرفض، واكتب النص إن كانت أخرى.','Choose a dismiss reason; write the text if other.'));return;}
  store.list[i]=r.suggestion;save();render();});
 document.querySelectorAll('[data-close]').forEach(b=>b.onclick=()=>{const uid=b.dataset.close;
  const i=store.list.findIndex(s=>s.uid===uid);
  const r=H.closeWithAfter(store.list[i],$('after_'+uid).value);
  if(!r.ok){alert(t('لازم دليل صورة بعد للإغلاق.','After-photo evidence is required to close.'));return;}
  store.list[i]=r.suggestion;save();render();});
 $('hpShare').onclick=()=>share(H.reportText(store.list,store.codes,{demo:isDemo(),lang}));
 if(window.HSEyeIntlForms&&window.HSEyeIntlForms.mountActions)window.HSEyeIntlForms.mountActions($('hpShare'),()=>H.reportText(store.list,store.codes,{demo:isDemo(),lang}),lang,'helmet-ppe');
 $('hpPrint').onclick=()=>printReport(H.reportText(store.list,store.codes,{demo:isDemo(),lang}));
 if($('cdCancelEdit'))$('cdCancelEdit').onclick=()=>{editingCode=null;render();};
 document.querySelectorAll('[data-codeedit]').forEach(b=>b.onclick=()=>{editingCode=b.dataset.codeedit;render();});
 $('cdGen').onclick=()=>{if(editingCode){const i=store.codes.findIndex(x=>x.code===editingCode);
   if(i<0||store.codes[i].status!=='active'){editingCode=null;render();return;}
   if($('cdKind').value!==store.codes[i].kind){$('cdMsg').textContent=t('نوع الكود لا يتغير بالتعديل — قعّد الكود وولّد كودًا جديدًا للنوع الآخر.','A code kind cannot change by editing — retire it and generate a new code for the other kind.');return;}
   if(!$('cdName').value.trim()&&!$('cdNo').value.trim()){$('cdMsg').textContent=t('لازم اسم العامل أو رقمه الوظيفي.','Worker name or employee number is required.');return;}
   store.codes[i]=Object.assign({},store.codes[i],{name:$('cdName').value.trim(),employeeNo:$('cdNo').value.trim()});
   editingCode=null;save();render();return;}
  const code=H.nextCode(store.codes,$('cdKind').value==='vest'?'VST':'HLM');
  const r=H.assign(store.codes,{code,name:$('cdName').value,employeeNo:$('cdNo').value,
   kind:$('cdKind').value,assignedDate:new Date().toISOString().slice(0,10)});
  if(!r.ok){$('cdMsg').textContent=t('لازم اسم العامل أو رقمه الوظيفي.','Worker name or employee number is required.');return;}
  store.codes.unshift(r.record);save();render();};
 document.querySelectorAll('[data-retire]').forEach(b=>b.onclick=()=>{
  store.codes=H.retire(store.codes,b.dataset.retire);save();render();});
 $('cdLookupBtn').onclick=()=>{const r=H.lookup(store.codes,$('cdLookup').value);
  $('cdLookupOut').textContent=r?(r.code+' · '+(r.name||'—')+' · '+(r.employeeNo||'—')+' · '+
   t('يؤكده المشرف قبل أي إجراء.','Supervisor confirms before any action.'))
   :t('كود غير مسجل نشط — لا تخترع هوية، راجع المشرف.','No active registered code — do not invent an identity; check with the supervisor.');};
 $('cdLabels').onclick=()=>printHtml(labelsHtml());
 window.scrollTo({top:0});}
function mountHome(el){if(!el)return;lang=localStorage.getItem('safety-inspection-lang')==='en'?'en':'ar';
 const a=H.accuracy(store.list);
 const div=document.createElement('div');div.className='card';
 div.innerHTML='<h2>'+t('الخوذة ومهمات الوقاية','Helmet & PPE')+'</h2>'+
 (a.pending?'<p class="note">⏳ '+a.pending+' '+t('اقتراح بانتظار قرار المهندس.','suggestion(s) awaiting engineer decision.')+'</p>':'')+
 '<div class="mod-grid"><button type="button" class="mod-tile" id="hpTile"><strong>⛑ '+t('جولة الخوذة ومهمات الوقاية','Helmet & PPE walk')+'</strong><span>'+
 t('اقتراحات نقص خوذة وسترة يؤكدها المهندس أو يرفضها بسبب، وأكواد كبيرة للخوذة والسترة بلا تعرف وجوه.','Missing helmet/vest suggestions the engineer confirms or dismisses with a reason, plus large helmet/vest codes with no face recognition.')+
 '</span></button></div>'+demoNote();el.appendChild(div);
 div.querySelector('#hpTile').onclick=render;}
window.HSEyeHelmetPPEUI={mountHome,render};})();
