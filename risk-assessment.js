/* HSEye Risk Assessment UI — local prototype, unpublished. */
(function(){'use strict';const D=window.HSEyeRiskAssessment;if(!D)return;
const LS='hseye-risk-assessment-local-v1';
function detectLang(){try{const saved=localStorage.getItem('safety-inspection-lang');if(saved==='en'||saved==='ar')return saved;const q=new URLSearchParams(location.search).get('lang');if(q==='en'||q==='ar')return q;}catch(e){}return document.documentElement.lang==='en'?'en':'ar';}
let lang=detectLang(),store={items:null,current:null},editingUid=null;/* edit-in-place same uid; editing an approved assessment = revised draft needing fresh independent approval */
try{store=Object.assign(store,JSON.parse(localStorage.getItem(LS)||'{}'));}catch(e){}
const $=id=>document.getElementById(id),esc=s=>String(s==null?'':s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
const t=(a,e)=>lang==='en'?e:a,today=()=>new Date().toISOString().slice(0,10);
function save(){try{localStorage.setItem(LS,JSON.stringify(store));}catch(e){}}
function isDemo(){try{return['basic','pro','consultant'].indexOf(window.HSEyeCurrentTier?window.HSEyeCurrentTier():'demo')<0;}catch(e){return true;}}
function ensure(){lang=detectLang();if(!store.items){store.items=[D.sample(lang,today())];store.sampleLang=lang;}
 if(store.sampleLang!==lang){store.items=[D.sample(lang,today())].concat(store.items.filter(x=>!x.sample));store.sampleLang=lang;
  if(store.current&&store.current.sample)store.current=JSON.parse(JSON.stringify(store.items[0]));}
 if(!store.current)store.current=JSON.parse(JSON.stringify(store.items[0]));save();}
ensure();
const demoNote=()=>isDemo()?'<p class="note">'+t('نسخة تجريبية: النماذج مختومة والحفظ حتى 10 تقييمات خاصة.','Demo: stamped forms, up to 10 own assessments.')+'</p>':'';
function download(name,content,type){const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([content],{type:type||'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet'}));a.download=name;a.click();setTimeout(()=>URL.revokeObjectURL(a.href),2000);}
function scoreOptions(list,val){return list.map(x=>'<option value="'+x.v+'"'+(String(val)===String(x.v)?' selected':'')+'>'+x.v+' — '+esc(lang==='en'?x.en:x.ar)+'</option>').join('');}
function hazardCard(h,i){const ini=D.score(h.likelihood,h.severity),res=D.score(h.resLikelihood,h.resSeverity),bi=D.band(ini,lang),br=D.band(res,lang);
 return '<div class="card"><h3>'+t('خطر ','Hazard ')+(i+1)+'</h3>'+
 '<label>'+t('الخطر','Hazard')+'</label><input data-ra="hazard" data-i="'+i+'" value="'+esc(h.hazard)+'">'+
 '<label>'+t('الأسباب / كيف يحدث الضرر','Causes / how harm may occur')+'</label><textarea data-ra="causes" data-i="'+i+'">'+esc(h.causes)+'</textarea>'+
 '<label>'+t('من قد يتضرر','Who may be harmed')+'</label><input data-ra="who" data-i="'+i+'" value="'+esc(h.who)+'">'+
 '<label>'+t('الضوابط الحالية وفاعليتها','Existing controls and effectiveness')+'</label><textarea data-ra="existing" data-i="'+i+'">'+esc(h.existing)+'</textarea>'+
 '<label>'+t('الاحتمالية قبل الضوابط الإضافية','Likelihood before additional controls')+'</label><select data-ra="likelihood" data-i="'+i+'">'+scoreOptions(D.LIKELIHOOD,h.likelihood)+'</select>'+
 '<label>'+t('الشدة','Severity')+'</label><select data-ra="severity" data-i="'+i+'">'+scoreOptions(D.SEVERITY,h.severity)+'</select>'+
  '<p class="note" style="background:'+bi.color+'">'+t('الخطر الأولي: ','Initial risk: ')+'<strong>'+ini+'/25 = '+Math.round(ini/25*100)+'% — '+esc(bi.label)+'</strong></p>'+
 '<label>'+t('ضوابط إضافية مطلوبة','Additional controls required')+'</label><textarea data-ra="additional" data-i="'+i+'">'+esc(h.additional)+'</textarea>'+
 '<label>'+t('تسلسل الضوابط','Hierarchy of controls')+'</label><select data-ra="hierarchy" data-i="'+i+'">'+D.HIERARCHY.map(x=>'<option value="'+x.id+'"'+(h.hierarchy===x.id?' selected':'')+'>'+esc(lang==='en'?x.en:x.ar)+'</option>').join('')+'</select>'+
 '<label>'+t('المسؤول عن التنفيذ','Action owner')+'</label><input data-ra="owner" data-i="'+i+'" value="'+esc(h.owner)+'">'+
 '<label>'+t('مهلة التنفيذ','Due date')+'</label><input type="date" data-ra="due" data-i="'+i+'" value="'+esc(h.due)+'">'+
 '<label>'+t('الاحتمالية المتبقية بعد الضوابط','Residual likelihood after controls')+'</label><select data-ra="resLikelihood" data-i="'+i+'">'+scoreOptions(D.LIKELIHOOD,h.resLikelihood)+'</select>'+
 '<label>'+t('الشدة المتبقية','Residual severity')+'</label><select data-ra="resSeverity" data-i="'+i+'">'+scoreOptions(D.SEVERITY,h.resSeverity)+'</select>'+
  '<p class="note" style="background:'+br.color+'">'+t('الخطر المتبقي: ','Residual risk: ')+'<strong>'+res+'/25 = '+Math.round(res/25*100)+'% — '+esc(br.label)+'</strong></p>'+
 '<div class="row"><button type="button" class="alt" data-radel="'+i+'">'+t('احذف هذا الخطر','Remove this hazard')+'</button></div></div>';}
function matrix(){let h='<div style="overflow-x:auto;max-width:100%"><table style="border-collapse:collapse;min-width:0;width:100%;table-layout:fixed;text-align:center;font-size:12.5px;overflow-wrap:anywhere"><tr><th style="border:1px solid #999;padding:6px">'+t('الاحتمالية ↓ / الشدة →','Likelihood ↓ / Severity →')+'</th>';
 for(let s=1;s<=5;s++)h+='<th style="border:1px solid #999;padding:6px">'+s+'</th>';h+='</tr>';
 for(let l=5;l>=1;l--){h+='<tr><th style="border:1px solid #999;padding:6px">'+l+'</th>';for(let s=1;s<=5;s++){const n=l*s,b=D.band(n,lang);h+='<td style="border:1px solid #999;padding:8px;background:'+b.color+'"><strong>'+n+'</strong><br>'+esc(b.label)+'</td>';}h+='</tr>';}
 return h+'</table></div><p class="note">'+t('1-4 منخفض · 5-9 متوسط · 10-16 عالٍ · 17-25 قصوى','1-4 Low · 5-9 Medium · 10-16 High · 17-25 Extreme')+'</p>';}
function formTable(a){const hs=D.headers(lang),rs=D.rows(a,lang);
 return '<div style="overflow-x:auto;max-width:100%"><table style="border-collapse:collapse;min-width:980px;width:100%;font-size:13px"><thead><tr>'+hs.map(x=>'<th style="border:1px solid #777;padding:6px;background:#15803d;color:white">'+esc(x)+'</th>').join('')+'</tr></thead><tbody>'+
 rs.map(r=>'<tr>'+r.map((v,i)=>{let bg='';if(i===7)bg=D.band(parseInt(v,10),lang).color;if(i===14)bg=D.band(parseInt(v,10),lang).color;
  return '<td style="border:1px solid #999;padding:6px;vertical-align:top;background:'+bg+'">'+esc(v)+'</td>';}).join('')+'</tr>').join('')+'</tbody></table></div>';}
function reviseIfApproved(){const a=store.current;
 if(a&&a.status==='approved'){a.status='draft';a.reviewer='';a.signature='';a.approvalDate='';a.revisedAt=today();}}
function blankAssessment(){return{uid:'',sample:false,project:'',activity:'',location:'',team:'',
 date:today(),preparer:'',reviewDate:'',status:'draft',reviewer:'',signature:'',approvalDate:'',
 hazards:[D.blankHazard()]};}
function collect(){const a=store.current;
 document.querySelectorAll('[data-head]').forEach(e=>a[e.dataset.head]=e.value);
 document.querySelectorAll('[data-ra]').forEach(e=>{const i=+e.dataset.i;a.hazards[i][e.dataset.ra]=e.value;});
 return a;}
function printForm(){const a=collect(),en=lang==='en',w=window.open('','_blank');if(!w){alert(t('اسمح بالنوافذ المنبثقة للطباعة أو حفظ PDF.','Allow pop-ups to print or save as PDF.'));return;}
 const stamp=isDemo()?'<p style="color:#b91c1c;font-weight:800">'+esc(en?'HSEye Demo':D.DEMO_STAMP)+'</p>':'';
 w.document.write('<!doctype html><html lang="'+lang+'" dir="'+(en?'ltr':'rtl')+'"><head><meta charset="utf-8"><title>'+esc(t('نموذج تقييم المخاطر','Risk Assessment'))+'</title><style>body{font-family:Arial,sans-serif;margin:24px;color:#102a43}table{border-collapse:collapse;width:100%;font-size:11px}th,td{border:1px solid #777;padding:5px;vertical-align:top}th{background:#15803d;color:#fff}.meta{display:grid;grid-template-columns:1fr 1fr;gap:6px;margin:14px 0}@media print{button{display:none}@page{size:A4 landscape;margin:10mm}}</style></head><body>'+
 '<h1>'+esc(t('عين السلامة HSEye — نموذج تقييم المخاطر','HSEye — Risk Assessment'))+'</h1>'+stamp+
 '<div class="meta"><div><strong>'+esc(t('المشروع: ','Project: '))+'</strong>'+esc(a.project)+'</div><div><strong>'+esc(t('النشاط: ','Activity: '))+'</strong>'+esc(a.activity)+'</div><div><strong>'+esc(t('الموقع: ','Location: '))+'</strong>'+esc(a.location)+'</div><div><strong>'+esc(t('الفريق: ','Team: '))+'</strong>'+esc(a.team)+'</div><div><strong>'+esc(t('تاريخ التقييم: ','Assessment date: '))+'</strong>'+esc(a.date)+'</div><div><strong>'+esc(t('إعداد: ','Prepared by: '))+'</strong>'+esc(a.preparer)+'</div><div><strong>'+esc(t('تاريخ المراجعة: ','Review date: '))+'</strong>'+esc(a.reviewDate)+'</div><div><strong>'+esc(t('المراجع المعتمد: ','Independent reviewer: '))+'</strong>'+esc(a.reviewer||t('بانتظار الاعتماد','Pending'))+'</div></div>'+
 formTable(a)+'<p>'+esc(t('مراجعة دورية وعند أي تغيير في العمل أو المعدة أو المادة أو الأشخاص أو المسار، مع ربط التغيير ببوابة التغيير قبل التنفيذ.','Periodic review and whenever work, equipment, materials, people or route change, linking the change to the Change Gate before implementation.'))+'</p>'+
 '<p><strong>'+esc(t('التوقيع: ','Signature: '))+'</strong>'+esc(a.signature||'________________')+' &nbsp; <strong>'+esc(t('تاريخ الاعتماد: ','Approval date: '))+'</strong>'+esc(a.approvalDate||'________________')+'</p>'+
 '<p>'+esc(t('نموذج أصلي لدعم توثيق شخص مختص، وليس شهادة ISO ولا معتمدًا من ISO أو أي جهة.','An original form supporting documentation by a competent person; not ISO certification and not approved by ISO or any authority.'))+'</p>'+
 '<button onclick="window.print()">'+esc(t('اطبع / احفظ PDF','Print / save PDF'))+'</button></body></html>');
 w.document.close();w.focus();setTimeout(()=>w.print(),350);}
function excel(){const a=collect();
 download('hseye-risk-assessment.xlsx',window.HSEyeExcel.workbookFromDelimited(D.tableText(a,{demo:isDemo(),lang}),lang==='en'?'Risk Assessment':'تقييم المخاطر',lang!=='en'),'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet');}
function render(){ensure();const a=store.current,state=D.reviewState(a,today());
 $('modulesRoot').innerHTML='<div class="card"><div class="row"><button type="button" class="small alt" id="raBack">← '+t('رجوع','Back')+'</button></div>'+
 '<h2>⚠ '+t('تقييم المخاطر — نموذج كامل','Risk Assessment — complete form')+'</h2>'+
 '<p class="tagline">'+t('ادخل بيانات المشروع والنشاط والمخاطر، والبرنامج يحسب الخطر الأولي والمتبقي بمصفوفة 5×5 ويطلع نموذجًا كاملًا للطباعة وPDF وWord وExcel.','Enter the project, activity and hazards; the app scores initial and residual risk with a 5x5 matrix and produces a complete form for print, PDF, Word and Excel.')+'</p>'+
 (editingUid&&a.uid===editingUid?'<p class="note">✎ '+t('أنت تعدّل تقييمًا محفوظًا — الحفظ يحدّث نفس التقييم بلا نسخة مكررة. لو كان معتمدًا يرجع مسودة معدّلة تحتاج اعتماد مراجع مستقل من جديد.','You are editing a saved assessment — saving updates the same assessment, no duplicate. If it was approved it returns as a revised draft needing fresh independent approval.')+'</p>':'')+
 (a.revisedAt&&a.status!=='approved'?'<p class="note">✎ '+t('مسودة معدّلة بعد اعتماد سابق — تحتاج اعتمادًا جديدًا. آخر تعديل ','Revised draft after a previous approval — needs fresh approval. Last revised ')+esc(a.revisedAt)+'</p>':'')+
 '<p class="note">'+t('المنهج مستند لمفاهيم ISO 45001 في تحديد المخاطر وتسلسل الضوابط وإرشادات HSE وILO ذات الخطوات الخمس. ISO لا تفرض هذا النموذج أو المصفوفة، ولا ندعي اعتماد ISO أو أي جهة.','The method follows ISO 45001 hazard and hierarchy concepts and HSE/ILO five-step guidance. ISO does not prescribe this form or matrix, and no ISO or authority approval is claimed.')+'</p>'+demoNote()+
 '<h3>'+t('١ — بيانات التقييم','1 — Assessment details')+'</h3>'+
 [['project',t('المشروع','Project')],['activity',t('النشاط / المهمة','Activity / task')],['location',t('الموقع','Location')],['team',t('الفريق / المشاركون','Team / participants')],['preparer',t('إعداد بواسطة','Prepared by')]].map(x=>'<label>'+x[1]+'</label><input data-head="'+x[0]+'" value="'+esc(a[x[0]]||'')+'">').join('')+
 '<label>'+t('تاريخ التقييم','Assessment date')+'</label><input type="date" data-head="date" value="'+esc(a.date||'')+'">'+
 '<label>'+t('تاريخ المراجعة الدورية','Periodic review date')+'</label><input type="date" data-head="reviewDate" value="'+esc(a.reviewDate||'')+'">'+
 '<p class="note">'+t('حالة المراجعة: ','Review state: ')+'<strong>'+esc(state==='overdue'?t('متأخرة','Overdue'):state==='dueSoon'?t('قريبة','Due soon'):t('سارية','Current'))+'</strong><br>'+
 t('راجع أيضًا عند أي تغيير في العمل أو المعدة أو المادة أو الأشخاص أو المسار، واربط التغيير ببوابة التغيير قبل التنفيذ.','Also review whenever work, equipment, materials, people or route change, and link the change to the Change Gate before implementation.')+'</p>'+
 '<div class="row"><button type="button" id="raAuto">✨ '+t('أكمل تلقائيًا من نوع العمل/الخطر','Auto-complete from work/hazard')+'</button></div>'+
 '<p class="note">'+t('اكتب النشاط أو الخطر بكلمات قليلة واضغط الإكمال: البرنامج يقترح الأسباب ومن يتضرر والضوابط والمسؤول والموعد والاحتمالية والشدة ونسبة الخطر ٪. راجع وعدّل قبل الاعتماد.','Type activity/hazard in a few words and tap auto-complete: causes, who, controls, owner, due, likelihood, severity and risk % are suggested. Review/edit before approval.')+'</p>'+
 '<div class="row"><button type="button" class="alt" id="raChangeGate">🚪 '+t('افتح بوابة التغيير','Open Change Gate')+'</button></div></div>'+
 '<h2>'+t('٢ — المخاطر والضوابط','2 — Hazards and controls')+'</h2>'+a.hazards.map(hazardCard).join('')+
 '<div class="card"><div class="row"><button type="button" id="raAdd">＋ '+t('أضف خطرًا','Add hazard')+'</button></div>'+
 '<h3>'+t('مصفوفة الخطر 5×5','5x5 risk matrix')+'</h3>'+matrix()+'</div>'+
 '<div class="card"><h3>'+t('٣ — اعتماد مراجع مستقل','3 — Independent reviewer approval')+'</h3>'+
 '<p class="note">'+t('المعتمد لازم يكون غير المعد، وكل الحقول والمهل والمسؤولين مكتملة قبل الاعتماد.','The approver must differ from the preparer, and all fields, owners and due dates must be complete before approval.')+'</p>'+
 '<label>'+t('المراجع / المعتمد','Reviewer / approver')+'</label><input id="raReviewer" value="'+esc(a.reviewer||'')+'">'+
 '<label>'+t('التوقيع','Signature')+'</label><input id="raSignature" value="'+esc(a.signature||'')+'" placeholder="'+t('اكتب الاسم توقيعًا','Type the name as signature')+'">'+
 '<div class="row"><button type="button" id="raApprove">🖊 '+t('اعتمد التقييم','Approve assessment')+'</button></div>'+
 '<p class="note" id="raMsg">'+(a.status==='approved'?t('معتمد بتوقيع ','Approved and signed by ')+esc(a.reviewer)+' · '+esc(a.approvalDate):'')+'</p></div>'+
 '<div class="card"><h3>'+t('٤ — النموذج الكامل والإخراج','4 — Complete form and outputs')+'</h3>'+formTable(a)+
 '<pre style="white-space:pre-wrap;word-break:break-word">'+esc(D.reportText(a,{demo:isDemo(),lang}))+'</pre>'+
 '<div class="row"><button type="button" id="raSave">💾 '+(editingUid&&a.uid===editingUid?t('حفظ التعديل','Save edit'):t('احفظ التقييم','Save assessment'))+'</button>'+
 (editingUid?'<button type="button" class="alt" id="raCancelEdit">'+t('إلغاء التعديل — تقييم جديد','Cancel edit — new assessment')+'</button>':'')+
 '<button type="button" class="alt" id="raNew">➕ '+t('تقييم جديد','New assessment')+'</button>'+
 '<button type="button" id="raPrint">🖨 '+t('طباعة / PDF','Print / PDF')+'</button>'+
 '<button type="button" class="alt" id="raExcel">Excel (.xlsx)</button></div>'+
 '<h3>'+t('محفوظاتك الخاصة','Your saved assessments')+' ('+store.items.filter(x=>!x.sample).length+')</h3>'+
 store.items.filter(x=>!x.sample).map(x=>'<div class="rec-card"><p><strong>'+esc(x.project||'—')+'</strong> · '+esc(x.activity||'—')+
  '<br><span class="meta">'+esc(x.uid||'')+' · '+esc(x.date||'')+' · '+
  (x.status==='approved'?t('معتمد','Approved'):t('مسودة','Draft'))+'</span></p>'+
  '<div class="row"><button type="button" class="small alt" data-raedit="'+esc(x.uid)+'">✎ '+t('تعديل','Edit')+'</button></div></div>').join('')+'</div>';
 $('raBack').onclick=()=>window.HSEyeModulesUI&&window.HSEyeModulesUI.renderHome();
 $('raAuto').onclick=()=>{collect();reviseIfApproved();const AC=window.HSEyeAutoComplete;
  if(AC)store.current=AC.completeAssessment(store.current,lang,{today:today()});save();render();};
 $('raChangeGate').onclick=()=>{collect();save();if(window.HSEyeChangeGateUI)window.HSEyeChangeGateUI.render();};
 document.querySelectorAll('[data-head],[data-ra]').forEach(e=>e.onchange=()=>{collect();reviseIfApproved();save();render();});
 $('raAdd').onclick=()=>{collect();reviseIfApproved();a.hazards.push(D.blankHazard());save();render();};
 document.querySelectorAll('[data-radel]').forEach(b=>b.onclick=()=>{collect();reviseIfApproved();a.hazards.splice(+b.dataset.radel,1);if(!a.hazards.length)a.hazards.push(D.blankHazard());save();render();});
 $('raApprove').onclick=()=>{collect();const r=D.approve(a,$('raReviewer').value,$('raSignature').value,today());
  if(!r.ok){$('raMsg').textContent=t('لا اعتماد: أكمل كل الحقول والمسؤولين والمهل، ومراجع مستقل غير المعد وتوقيعه.','No approval: complete all fields, owners and due dates, with an independent reviewer and signature.');return;}
  store.current=r.assessment;editingUid=null;save();render();};
 document.querySelectorAll('[data-raedit]').forEach(b=>b.onclick=()=>{
  collect();const cur=store.current;
  if(cur.uid&&!cur.sample){const ci=store.items.findIndex(x=>x.uid===cur.uid);
   if(ci>=0)store.items[ci]=JSON.parse(JSON.stringify(cur));}
  const target=store.items.find(x=>x.uid===b.dataset.raedit);if(!target)return;
  store.current=JSON.parse(JSON.stringify(target));editingUid=target.uid;save();render();});
 if($('raCancelEdit'))$('raCancelEdit').onclick=()=>{editingUid=null;store.current=blankAssessment();save();render();};
 $('raNew').onclick=()=>{collect();const cur=store.current;
  if(cur.uid&&!cur.sample){const ci=store.items.findIndex(x=>x.uid===cur.uid);
   if(ci>=0)store.items[ci]=JSON.parse(JSON.stringify(cur));}
  editingUid=null;store.current=blankAssessment();save();render();};
 $('raSave').onclick=()=>{collect();const own=store.items.filter(x=>!x.sample);
  const exists=a.uid&&store.items.some(x=>x.uid===a.uid&&!x.sample);
  if(!exists&&!D.canSave(own.length,!isDemo())){$('raMsg').textContent=t('وصلت لحد النسخة التجريبية 10 تقييمات.','Demo limit reached: 10 assessments.');return;}
  if(editingUid&&a.uid===editingUid)reviseIfApproved();
  const copy=JSON.parse(JSON.stringify(a));copy.sample=false;
  if(!copy.uid)copy.uid='RA-'+Date.now().toString(36).toUpperCase();
  const i=store.items.findIndex(x=>x.uid&&x.uid===copy.uid);if(i>=0)store.items[i]=copy;else store.items.unshift(copy);
  store.current=copy;editingUid=null;save();render();};
 $('raPrint').onclick=()=>{collect();const F=window.HSEyeIntlForms;
   if(F&&F.printDesigned){const um=F.textToSpec(D.reportText(store.current,{demo:isDemo(),lang}),{lang,id:'risk-assessment',meta:{demo:isDemo(),dateISO:today()}});
    if(F.printDesigned(um))return;} printForm();};
 $('raExcel').onclick=excel;
 if(window.HSEyeIntlForms&&window.HSEyeIntlForms.mountActions)
  window.HSEyeIntlForms.mountActions($('raPrint'),()=>{collect();return D.reportText(store.current,{demo:isDemo(),lang});},lang,'risk-assessment');
 window.scrollTo({top:0});}
function mountHome(el){if(!el)return;ensure();const div=document.createElement('div');div.className='card';
 div.innerHTML='<h2>'+t('تقييم المخاطر الكامل','Complete Risk Assessment')+'</h2><div class="mod-grid"><button type="button" class="mod-tile" id="raTile"><strong>⚠ '+
 t('تقييم المخاطر الكامل — ادخل البيانات وطلّع النموذج كاملًا','Complete Risk Assessment — enter data and produce the complete form')+'</strong><span>'+
 t('مخاطر وأسباب وضوابط ومصفوفة 5×5 وخطر متبق واعتماد مستقل ومراجعة وطباعة PDF وWord وExcel.','Hazards, causes, controls, 5x5 matrix, residual risk, independent approval, review, print/PDF, Word and Excel.')+
 '</span></button></div>'+demoNote();el.appendChild(div);div.querySelector('#raTile').onclick=render;}
window.HSEyeRiskAssessmentUI={mountHome,render};})();
