/* Hazard-reference chip + Egypt obligations UI — merged locally 2026-12-25, unpublished.
   Finding card shows the verified official citation chip; engineer approves,
   edits (note only) or rejects before it is cited in the report. */
(function(){'use strict';const H=window.HSEyeHazardReference,E=window.HSEyeEgyptObligations;if(!H||!E)return;
const LS='hseye-hazard-reference-v1',LSE='hseye-egypt-obligations-v1';
let lang=localStorage.getItem('safety-inspection-lang')==='en'?'en':'ar';
let store={list:null},estore={list:null};
try{store=JSON.parse(localStorage.getItem(LS)||'{}');}catch(e){}
try{estore=JSON.parse(localStorage.getItem(LSE)||'{}');}catch(e){}
const $=id=>document.getElementById(id),esc=s=>String(s==null?'':s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
const t=(a,e)=>lang==='en'?e:a,today=()=>new Date().toISOString().slice(0,10);
function save(){try{localStorage.setItem(LS,JSON.stringify(store));localStorage.setItem(LSE,JSON.stringify(estore));}catch(e){}}
function isDemo(){try{return['basic','pro','consultant'].indexOf(window.HSEyeCurrentTier?window.HSEyeCurrentTier():'demo')<0;}catch(e){return true;}}
if(!store.list){store.list=H.SAMPLE.map((a,i)=>Object.assign({uid:'HR-S'+i},a));}
if(!estore.list){estore.list=E.SAMPLE.map((a,i)=>Object.assign({uid:'EO-S'+i},a));}
save();
function own(){return store.list.filter(a=>!a.sample);}
function eown(){return estore.list.filter(a=>!a.sample);}let editHr=null,editEo=null;
function demoNote(){return isDemo()?'<p class="note">'+t('نسخة تجريبية: التقارير مختومة والحفظ حتى 10 ملاحظات/تقييمات خاصة.','Demo: stamped reports, up to 10 own findings/assessments.')+'</p>':'';}
const SAMPLE_EN={'مخرج نجاة مسدود بألواح — عينة افتراضية':'Blocked escape exit with boards — sample','عبوة كيميائية بلا بطاقة — عينة افتراضية':'Unlabeled chemical container — sample','مسؤول افتراضي':'Sample owner','عالية':'High','متوسطة':'Medium','منخفضة':'Low','موقع افتراضي أ':'Sample site A','موقع افتراضي ب':'Sample site B','سجل مواد موجود وبطاقات ناقصة لعبوتين':'Chemical register exists, two labels missing','سجل تفتيش يومي موثق':'Documented daily inspection register'};
function disp(v){return lang==='en'?(SAMPLE_EN[v]||v):v;}
function typeLabel(type){const r=H.MAP.find(x=>x.type===type);return r?(lang==='en'?r.en:r.ar):type;}
function chipHtml(f){const c=f.citation;const s=H.suggest(f.hazardType,f.country);
 const wrap='style="word-break:break-word;overflow-wrap:anywhere"';
 if(c&&c.status==='rejected')return '<p class="note" '+wrap+'>'+esc(H.chipText(f,lang))+'</p>';
 if(!s.row)return '<p class="note" '+wrap+'>⚠ '+esc(lang==='en'?s.messageEn:s.messageAr)+'</p>';
 const r=s.row;const state=!c?t('بانتظار اعتماد المهندس','Pending engineer approval')
  :(c.status==='edited'?t('اعتمدها المهندس بملاحظة معدلة','Engineer-approved with edited note'):t('اعتمدها المهندس','Engineer-approved'));
 return '<div class="rec-card" '+wrap+'><p><strong>🔖 '+t('مرجع الخطر','Hazard reference')+' — '+esc(state)+'</strong></p>'+
 '<p>'+esc(lang==='en'?r.docEn:r.docAr)+' — <strong>'+t('المادة ','Article ')+esc(r.clause)+'</strong></p>'+
 '<p>'+esc(lang==='en'?r.sumEn:r.sumAr)+'</p>'+
 '<p class="meta">'+t('الانطباق: ','Applicability: ')+esc(lang==='en'?r.appEn:r.appAr)+'</p>'+
 '<p class="meta">'+esc(lang==='en'?r.authorityEn:r.authorityAr)+' · '+t('فُحص ','Checked ')+esc(r.checked)+
 ' · <a href="'+esc(r.url)+'" target="_blank" rel="noopener">'+t('المصدر الرسمي','Official source')+'</a></p>'+
 (c&&c.note?'<p class="meta">'+t('ملاحظة المهندس: ','Engineer note: ')+esc(c.note)+'</p>':'')+'</div>';}
function statusLabel(s){return{compliant:t('ممتثل ✓','Compliant ✓'),partial:t('جزئي ⚠','Partial ⚠'),
 noncompliant:t('غير ممتثل ⛔','Noncompliant ⛔'),na:t('لا ينطبق','Not applicable'),unassessed:t('غير مقيّم','Unassessed')}[s]||s;}
function share(txt){if(window.HSEyeIntlForms)window.HSEyeIntlForms.shareTextAsFile(txt,lang,'hazard-reference');}
function printReport(txt){const F=window.HSEyeIntlForms;
 if(F&&F.printDesigned&&F.textToSpec){try{
  let brand={name:'',logo:''};if(!isDemo()){try{const b=JSON.parse(localStorage.getItem('hseye-brand')||'null');if(b)brand={name:b.name||'',logo:b.logo||''};}catch(e){}}
  if(F.printDesigned(F.textToSpec(txt,{lang:lang,id:id||'hazard-reference',
   meta:{company:brand.name,logoUrl:brand.logo||undefined,demo:isDemo(),
    dateISO:new Date().toISOString().slice(0,10)}})))return;
 }catch(e){}}
 const w=window.open('','_blank');if(w){w.document.write('<pre style="font-family:sans-serif;white-space:pre-wrap;word-break:break-word;direction:'+(lang==='en'?'ltr':'rtl')+'">'+esc(txt)+'</pre>');w.document.close();w.focus();w.print();}}
function render(){lang=localStorage.getItem('safety-inspection-lang')==='en'?'en':'ar';
 const d=E.dashboard(estore.list,today());
 $('modulesRoot').innerHTML='<div class="card"><div class="row"><button type="button" class="small alt" id="hrBack">← '+t('رجوع','Back')+'</button></div>'+
 '<h2>🔖 '+t('مرجع الخطر — سعودي ومصري','Hazard reference — Saudi & Egypt')+'</h2>'+
 '<p class="tagline">'+t('صوّر ووثّق كالعادة، والذكاء يقترح نوع الخطر فقط؛ المرجع يأتي من خريطة موثقة يدويًا من المصدر الرسمي، والمهندس يعتمده أو يعدل ملاحظته أو يرفضه قبل التقرير. لا مرجع موثق يعني نكتبها صراحة ولا نخترع رقمًا.','Capture and document as usual; AI suggests the hazard type only. The citation comes from a manually verified official-source map, and the engineer approves, edits the note, or rejects it before the report. No verified reference is stated plainly — never invented.')+'</p>'+demoNote()+
 '<div class="row"><button type="button" id="hrShare">'+t('مشاركة ملف Word — تقرير الملاحظات','Share Word file — findings report')+'</button>'+
 '<button type="button" class="alt" id="hrPrint">'+t('طباعة / حفظ PDF','Print / save PDF')+'</button></div>'+
 '<h3>'+t(editHr?'تعديل بطاقة خطر محفوظة':'بطاقة خطر جديدة',editHr?'Edit saved finding card':'New finding card')+'</h3>'+
 '<label>'+t('عنوان الملاحظة','Finding title')+'</label><input id="hrTitle" value="'+esc(t('مخرج نجاة مسدود — مثال','Blocked escape exit — example'))+'">'+
 '<label>'+t('نوع الخطر المقترح','Suggested hazard type')+'</label><select id="hrType">'+
 H.TYPES.map(ty=>'<option value="'+esc(ty)+'"'+(ty==='blocked-fire-exit'?' selected':'')+'>'+esc(typeLabel(ty))+'</option>').join('')+'</select>'+
 '<label>'+t('الدولة','Country')+'</label><select id="hrCountry"><option value="SA">'+t('السعودية','Saudi Arabia')+'</option><option value="EG">'+t('مصر','Egypt')+'</option></select>'+
 '<label>'+t('الخطورة','Severity')+'</label><select id="hrSev"><option>'+t('عالية','High')+'</option><option>'+t('متوسطة','Medium')+'</option><option>'+t('منخفضة','Low')+'</option></select>'+
 '<label>'+t('المسؤول عن التصحيح','Corrective owner')+'</label><input id="hrOwner">'+
 '<label>'+t('موعد الإغلاق','Due date')+'</label><input id="hrDue" type="date">'+
 '<label>'+t('ملاحظة المهندس عند التعديل','Engineer note when editing')+'</label><input id="hrNote">'+
 '<div id="hrPreview"></div>'+
 '<div class="row"><button type="button" id="hrApprove">✓ '+t('اعتماد المرجع وحفظ','Approve citation & save')+'</button>'+
 '<button type="button" class="alt" id="hrEdit">'+t('حفظ بملاحظة معدلة','Save with edited note')+'</button>'+
 '<button type="button" class="alt" id="hrReject">'+t('رفض المرجع وحفظ','Reject citation & save')+'</button>'+(editHr?'<button type="button" class="alt" id="hrCancelEdit">'+t('إلغاء التعديل','Cancel edit')+'</button>':'')+'</div>'+
 '<p class="note" id="hrMsg"></p>'+
 '<h3>'+t('الملاحظات ومراجعها','Findings and their references')+' ('+store.list.length+')</h3>'+
 store.list.map(f=>'<div class="rec-card"><p><strong>'+esc(disp(f.title))+'</strong> <span class="meta">'+esc(typeLabel(f.hazardType))+' · '+esc(f.country)+(f.sample?' · '+t('عينة افتراضية','sample'):'')+'</span></p>'+
  '<p class="meta">'+esc(disp(f.severity||''))+' · '+t('مسؤول ','Owner ')+esc(disp(f.owner||'—'))+' · '+t('موعد ','Due ')+esc(f.due||'—')+'</p>'+chipHtml(f)+
  (f.sample?'':'<div class="row"><button type="button" class="small alt" data-edithr="'+esc(f.uid)+'">'+t('تعديل','Edit')+'</button><button type="button" class="small danger2" data-delhr="'+esc(f.uid)+'">'+t('حذف','Delete')+'</button></div>')+'</div>').join('')+
 '<h3>'+t('خريطة المراجع الموثقة','Verified reference map')+' ('+H.MAP.length+')</h3>'+
 H.MAP.map(r=>'<div class="rec-card" style="word-break:break-word;overflow-wrap:anywhere"><p><strong>'+esc(r.id)+' — '+esc(lang==='en'?r.en:r.ar)+'</strong> <span class="meta">'+esc(r.country)+' · '+t('المادة ','Article ')+esc(r.clause)+'</span></p>'+
  '<p>'+esc(lang==='en'?r.sumEn:r.sumAr)+'</p><p class="meta">'+esc(lang==='en'?r.docEn:r.docAr)+' · '+t('فُحص ','Checked ')+esc(r.checked)+
  ' · <a href="'+esc(r.url)+'" target="_blank" rel="noopener">'+t('المصدر الرسمي','Official source')+'</a></p></div>').join('')+
 '<h2>🇪🇬 '+t('سجل الالتزامات المصري لكل موقع','Egypt obligations register per site')+'</h2>'+
 '<p class="tagline">'+t('موازٍ للسجل السعودي: حالة ودليل ومسؤول ومراجعة شهرية وإجراء تصحيحي وتصدير وطباعة. ملخصات أصلية مبسطة مع رابط المصدر الرسمي — ليست نص القانون ولا استشارة قانونية.','Parallel to the Saudi register: status, evidence, owner, monthly review, corrective action, export and print. Original plain summaries with official source links — not law text or legal advice.')+'</p>'+
 '<p class="note">'+t('إجمالي ','Total ')+d.total+' · '+t('ممتثل ','Compliant ')+d.compliant+' · '+t('جزئي ','Partial ')+d.partial+
 ' · '+t('غير ممتثل ','Noncompliant ')+d.noncompliant+' · '+t('امتثال ','Compliance ')+d.compliancePercent+'% · '+
 t('مراجعات متأخرة ','Overdue reviews ')+d.overdueReviews+'</p>'+
 '<div class="row"><button type="button" id="eoShare">'+t('مشاركة ملف Word — التقرير','Share Word file — report')+'</button>'+
 '<button type="button" class="alt" id="eoXlsx">'+t('تنزيل Excel ‏(.xlsx)','Download Excel (.xlsx)')+'</button>'+
 '<button type="button" class="alt" id="eoPrint">'+t('طباعة / حفظ PDF','Print / save PDF')+'</button></div>'+
 '<h3>'+t('مكتبة الالتزامات المصرية','Egypt obligations library')+' ('+E.OBLIGATIONS.length+')</h3>'+
 E.OBLIGATIONS.map(ob=>'<div class="rec-card" style="word-break:break-word;overflow-wrap:anywhere"><p><strong>'+esc(ob.id)+' — '+esc(lang==='en'?ob.en:ob.ar)+'</strong> <span class="meta">'+t('المادة ','Article ')+esc(ob.clause)+'</span></p><p>'+esc(lang==='en'?ob.needEn:ob.needAr)+'</p>'+
 '<p class="meta">'+esc(lang==='en'?ob.sourceEn:ob.source)+' · '+t('فُحص ','Checked ')+esc(ob.checked)+' · <a href="'+esc(ob.url)+'" target="_blank" rel="noopener">'+t('المصدر الرسمي','Official source')+'</a></p></div>').join('')+
 '<h3>'+t('تقييمات المواقع','Site assessments')+' ('+estore.list.length+')</h3>'+
 estore.list.map(a=>{const ob=E.OBLIGATIONS.find(x=>x.id===a.obligationId)||{};const ca=E.correctiveAction(a);
  return '<div class="rec-card"><p><strong>'+esc(a.obligationId)+' '+esc(lang==='en'?ob.en:ob.ar)+'</strong> <span class="meta">'+esc(disp(a.site))+(a.sample?' · '+t('عينة افتراضية','sample'):'')+'</span></p>'+
  '<p class="meta"><strong>'+esc(statusLabel(a.status))+'</strong> · '+t('مسؤول ','Owner ')+esc(disp(a.owner||'—'))+
  ' · '+t('دليل ','Evidence ')+esc(disp(a.evidence||t('لا دليل','none')))+' · '+t('مراجعة قادمة ','Next review ')+esc(E.nextReview(a.assessedDate)||'—')+'</p>'+
  (ca?'<p class="note">⛔ '+esc(lang==='en'?('Corrective action for '+a.obligationId+' at '+disp(a.site)):ca.description)+' — '+esc(disp(ca.owner))+' — '+esc(ca.due||t('حدد موعدًا','set a due date'))+'</p>':'')+
  (a.sample?'':'<div class="row"><button type="button" class="small alt" data-editeo="'+esc(a.uid)+'">'+t('تعديل','Edit')+'</button><button type="button" class="small danger2" data-deleo="'+esc(a.uid)+'">'+t('حذف','Delete')+'</button></div>')+'</div>';}).join('')+
 '<h3>'+t(editEo?'تعديل تقييم محفوظ':'تقييم التزام مصري في موقع',editEo?'Edit saved assessment':'Assess an Egypt obligation on a site')+'</h3>'+
 '<label>'+t('الالتزام','Obligation')+'</label><select id="eoObl">'+E.OBLIGATIONS.map(ob=>'<option value="'+esc(ob.id)+'">'+esc(ob.id)+' — '+esc(lang==='en'?ob.en:ob.ar)+'</option>').join('')+'</select>'+
 '<label>'+t('الموقع','Site')+'</label><input id="eoSite">'+
 '<label>'+t('الحالة','Status')+'</label><select id="eoStatus">'+E.STATUSES.map(s=>'<option value="'+esc(s)+'">'+esc(statusLabel(s))+'</option>').join('')+'</select>'+
 '<label>'+t('المسؤول','Owner')+'</label><input id="eoOwner">'+
 '<label>'+t('الدليل (تقرير/سجل/ترخيص)','Evidence (report/record/licence)')+'</label><input id="eoEvidence">'+
 '<label>'+t('سبب عدم الانطباق إن وجد','Not-applicable reason if any')+'</label><input id="eoNa">'+
 '<label>'+t('موعد الإجراء التصحيحي','Corrective-action due date')+'</label><input id="eoDue" type="date">'+
 '<div class="row"><button type="button" id="eoAdd">'+t(editEo?'حفظ التعديل':'حفظ التقييم',editEo?'Save edit':'Save assessment')+'</button>'+(editEo?'<button type="button" class="alt" id="eoCancelEdit">'+t('إلغاء التعديل','Cancel edit')+'</button>':'')+'</div><p class="note" id="eoMsg"></p></div>';
 function preview(){$('hrPreview').innerHTML=chipHtml({hazardType:$('hrType').value,country:$('hrCountry').value});}
 preview();$('hrType').onchange=preview;$('hrCountry').onchange=preview;
 $('hrBack').onclick=()=>window.HSEyeModulesUI&&window.HSEyeModulesUI.renderHome();
 $('hrShare').onclick=()=>share(H.reportText(store.list,lang,{demo:isDemo()}));
 if(window.HSEyeIntlForms&&window.HSEyeIntlForms.mountActions)window.HSEyeIntlForms.mountActions($('hrShare'),()=>H.reportText(store.list,lang,{demo:isDemo()}),lang,'hazard-reference');
 $('hrPrint').onclick=()=>printText(H.reportText(store.list,lang,{demo:isDemo()}),'hazard-reference');
 function addFinding(decision){if(!editHr&&!H.canSave(own().length,!isDemo())){$('hrMsg').textContent=t('وصلت لحد النسخة التجريبية (10 ملاحظات).','Demo limit reached (10 findings).');return;}
  const f={title:$('hrTitle').value.trim()||typeLabel($('hrType').value),hazardType:$('hrType').value,country:$('hrCountry').value,
   severity:$('hrSev').value,owner:$('hrOwner').value.trim(),due:$('hrDue').value||null};
  const r=H.decide(f,decision,$('hrNote').value.trim());
  if(!r.ok){$('hrMsg').textContent=r.error;return;}
  if(editHr){const old=store.list.find(a=>a.uid===editHr);if(!old){editHr=null;render();return;}
   store.list=store.list.map(a=>a.uid===editHr?Object.assign({},a,r.finding,{uid:a.uid}):a);editHr=null;}
  else{r.finding.uid='HR-'+Date.now().toString(36).toUpperCase();store.list.unshift(r.finding);}
  save();render();}
 $('hrApprove').onclick=()=>addFinding('approve');
 $('hrEdit').onclick=()=>addFinding('edit');
 $('hrReject').onclick=()=>addFinding('reject');
 const hrCancel=$('hrCancelEdit');if(hrCancel)hrCancel.onclick=()=>{editHr=null;render();};
 document.querySelectorAll('[data-edithr]').forEach(b=>b.onclick=()=>{const f=store.list.find(a=>a.uid===b.dataset.edithr);
  if(!f||f.sample)return;editHr=f.uid;render();
  $('hrTitle').value=f.title||'';$('hrType').value=f.hazardType;$('hrCountry').value=f.country;
  const sevMap={'عالية':0,'High':0,'متوسطة':1,'Medium':1,'منخفضة':2,'Low':2};
  if(sevMap[f.severity]!=null)$('hrSev').selectedIndex=sevMap[f.severity];
  $('hrOwner').value=f.owner||'';$('hrDue').value=f.due||'';
  $('hrNote').value=(f.citation&&f.citation.note)||'';
  if($('hrType').onchange)$('hrType').onchange();
  const el=$('hrTitle');if(el.scrollIntoView)el.scrollIntoView({behavior:'smooth',block:'center'});if(el.focus)el.focus();});
 document.querySelectorAll('[data-delhr]').forEach(b=>b.onclick=()=>{if(editHr===b.dataset.delhr)editHr=null;
  store.list=store.list.filter(a=>a.uid!==b.dataset.delhr);save();render();});
 $('eoShare').onclick=()=>share(E.reportText(estore.list,today(),{demo:isDemo(),lang}));
 $('eoXlsx').onclick=()=>{const a=document.createElement('a');
  a.href=URL.createObjectURL(new Blob([window.HSEyeExcel.workbookFromDelimited(E.tableText(estore.list,lang),lang==='en'?'Egypt obligations':'الالتزامات المصرية',lang!=='en')],{type:'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet'}));
  a.download='hseye-egypt-obligations.xlsx';a.click();};
 $('eoPrint').onclick=()=>printText(E.reportText(estore.list,today(),{demo:isDemo(),lang}),'egypt-obligations');
 $('eoAdd').onclick=()=>{if(!editEo&&!E.canSave(eown().length,!isDemo())){$('eoMsg').textContent=t('وصلت لحد النسخة التجريبية (10 تقييمات).','Demo limit reached (10 assessments).');return;}
  const old=editEo?estore.list.find(x=>x.uid===editEo):null;
  if(editEo&&!old){editEo=null;render();return;}
  const a={obligationId:$('eoObl').value,site:$('eoSite').value.trim(),status:$('eoStatus').value,
   owner:$('eoOwner').value.trim(),evidence:$('eoEvidence').value.trim(),naReason:$('eoNa').value.trim(),
   due:$('eoDue').value||null,assessedDate:old?old.assessedDate:today()};
  const v=E.validate(a);if(!v.ok){$('eoMsg').textContent=v.errors.join(' — ');return;}
  if(editEo){estore.list=estore.list.map(x=>x.uid===editEo?Object.assign({},x,a,{uid:x.uid}):x);editEo=null;}
  else{a.uid='EO-'+Date.now().toString(36).toUpperCase();estore.list.unshift(a);}
  save();render();};
 const eoCancel=$('eoCancelEdit');if(eoCancel)eoCancel.onclick=()=>{editEo=null;render();};
 document.querySelectorAll('[data-editeo]').forEach(b=>b.onclick=()=>{const a=estore.list.find(x=>x.uid===b.dataset.editeo);
  if(!a||a.sample)return;editEo=a.uid;render();
  $('eoObl').value=a.obligationId;$('eoSite').value=a.site||'';$('eoStatus').value=a.status;
  $('eoOwner').value=a.owner||'';$('eoEvidence').value=a.evidence||'';$('eoNa').value=a.naReason||'';
  $('eoDue').value=a.due||'';
  const f=$('eoSite');if(f.scrollIntoView)f.scrollIntoView({behavior:'smooth',block:'center'});if(f.focus)f.focus();});
 document.querySelectorAll('[data-deleo]').forEach(b=>b.onclick=()=>{if(editEo===b.dataset.deleo)editEo=null;
  estore.list=estore.list.filter(a=>a.uid!==b.dataset.deleo);save();render();});
 window.scrollTo({top:0});}
function mountHome(el){if(!el)return;lang=localStorage.getItem('safety-inspection-lang')==='en'?'en':'ar';
 const div=document.createElement('div');div.className='card';
 div.innerHTML='<h2>'+t('مرجع الخطر والسجل المصري','Hazard reference & Egypt register')+'</h2>'+
 '<div class="mod-grid"><button type="button" class="mod-tile" id="hrTile"><strong>🔖 '+t('مرجع الخطر — سعودي ومصري','Hazard reference — Saudi & Egypt')+'</strong><span>'+
 t('كل خطر بمرجعه الرسمي ورقم مادته باعتماد المهندس، وسجل التزامات مصري موازٍ للسعودي.','Every hazard with its official reference and article, engineer-approved, plus an Egypt obligations register parallel to the Saudi one.')+
 '</span></button></div>'+demoNote();el.appendChild(div);
 div.querySelector('#hrTile').onclick=render;}
window.HSEyeHazardReferenceUI={mountHome,render};})();
