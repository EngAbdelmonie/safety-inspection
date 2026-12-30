/* Saudi obligations UI: per-site status, evidence, owner, monthly review,
   corrective action on noncompliance, Excel (.xlsx) + print. Demo protected. */
(function(){'use strict';const S=window.HSEyeSaudiObligations;if(!S)return;
const LS='hseye-saudi-obligations-v19';let lang=localStorage.getItem('safety-inspection-lang')==='en'?'en':'ar';
let store={list:null};try{store=JSON.parse(localStorage.getItem(LS)||'{}');}catch(e){}
const $=id=>document.getElementById(id),esc=s=>String(s==null?'':s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
const t=(a,e)=>lang==='en'?e:a,
SAMPLE_EN={'موقع افتراضي أ':'Sample site A','موقع افتراضي ب':'Sample site B','مسؤول افتراضي':'Sample owner','حالة توثيق لياقة داخل عين السلامة':'Fitness-documentation status inside HSEye','تدريب إخلاء موثق':'Documented evacuation drill'},
sv=v=>lang==='en'&&SAMPLE_EN[v]?SAMPLE_EN[v]:v,today=()=>new Date().toISOString().slice(0,10);
function save(){try{localStorage.setItem(LS,JSON.stringify(store));}catch(e){}}
function isDemo(){try{return['basic','pro','consultant'].indexOf(window.HSEyeCurrentTier?window.HSEyeCurrentTier():'demo')<0;}catch(e){return true;}}
if(!store.list){store.list=S.SAMPLE.map((a,i)=>Object.assign({uid:'SO-S'+i},a));save();}
function own(){return store.list.filter(a=>!a.sample);}let editSo=null;
function demoNote(){return isDemo()?'<p class="note">'+t('نسخة تجريبية: التقارير مختومة والحفظ حتى 10 تقييمات خاصة.','Demo: stamped reports, up to 10 own assessments.')+'</p>':'';}
function statusLabel(s){return{compliant:t('ممتثل ✓','Compliant ✓'),partial:t('جزئي ⚠','Partial ⚠'),
 noncompliant:t('غير ممتثل ⛔','Noncompliant ⛔'),na:t('لا ينطبق','Not applicable'),unassessed:t('غير مقيّم','Unassessed')}[s]||s;}
function report(){return S.reportText(store.list,today(),{demo:isDemo(),lang:lang});}
function share(txt){if(window.HSEyeIntlForms)window.HSEyeIntlForms.shareTextAsFile(txt,lang,'saudi-obligations');}
function printReport(txt){const F=window.HSEyeIntlForms;
 if(F&&F.printDesigned&&F.textToSpec){try{
  let brand={name:'',logo:''};if(!isDemo()){try{const b=JSON.parse(localStorage.getItem('hseye-brand')||'null');if(b)brand={name:b.name||'',logo:b.logo||''};}catch(e){}}
  if(F.printDesigned(F.textToSpec(txt,{lang:lang,id:'saudi-obligations',
   meta:{company:brand.name,logoUrl:brand.logo||undefined,demo:isDemo(),
    dateISO:new Date().toISOString().slice(0,10)}})))return;
 }catch(e){}}
 const w=window.open('','_blank');if(w){w.document.write('<pre style="font-family:sans-serif;white-space:pre-wrap;direction:'+(lang==='en'?'ltr':'rtl')+'">'+esc(txt)+'</pre>');w.document.close();w.focus();w.print();}}
function render(){lang=localStorage.getItem('safety-inspection-lang')==='en'?'en':'ar';
 const d=S.dashboard(store.list,today());
 $('modulesRoot').innerHTML='<div class="card"><div class="row"><button type="button" class="small alt" id="soBack">← '+t('رجوع','Back')+'</button></div>'+
 '<h2>🇸🇦 '+t('سجل الالتزامات السعودي لكل موقع','Saudi obligations register per site')+'</h2>'+
 '<p class="tagline">'+t('كل التزام بحالته ودليله ومسؤوله في كل موقع، ومراجعة شهرية، وإجراء تصحيحي عند عدم الامتثال. ملخصات أصلية مبسطة مع رابط المصدر الرسمي — ليست نص اللوائح ولا استشارة قانونية.','Every obligation with status, evidence and owner per site, monthly review, and corrective action on noncompliance. Original plain summaries with official source links — not regulation text or legal advice.')+'</p>'+demoNote()+
 (d.alert==='red'?'<p class="note">⛔ '+t('عندك التزام غير ممتثل — راجع الإجراء التصحيحي ومسؤوله وموعدده.','A noncompliant obligation needs its corrective action, owner and due date.')+'</p>':'')+
 '<p class="note">'+t('إجمالي ','Total ')+d.total+' · '+t('ممتثل ','Compliant ')+d.compliant+' · '+t('جزئي ','Partial ')+d.partial+
 ' · '+t('غير ممتثل ','Noncompliant ')+d.noncompliant+' · '+t('امتثال ','Compliance ')+d.compliancePercent+'% · '+
 t('مراجعات متأخرة ','Overdue reviews ')+d.overdueReviews+'</p>'+
 '<div class="row"><button type="button" id="soShare">'+t('مشاركة ملف Word — التقرير','Share Word file — report')+'</button>'+
 '<button type="button" class="alt" id="soXlsx">'+t('تنزيل Excel ‏(.xlsx)','Download Excel (.xlsx)')+'</button>'+
 '<button type="button" class="alt" id="soPrint">'+t('طباعة / حفظ PDF','Print / save PDF')+'</button></div>'+
 '<h3>'+t('مكتبة الالتزامات','Obligations library')+' ('+S.OBLIGATIONS.length+')</h3>'+
 S.OBLIGATIONS.map(o=>'<div class="rec-card"><p><strong>'+o.id+' — '+esc(lang==='en'?o.en:o.ar)+'</strong></p><p>'+esc(lang==='en'?o.needEn:o.needAr)+'</p>'+
 '<p class="meta">'+esc(lang==='en'?(o.sourceEn||o.source):o.source)+' · <a href="'+o.url+'" target="_blank" rel="noopener">'+o.url+'</a></p></div>').join('')+
 '<h3>'+t('تقييمات المواقع','Site assessments')+' ('+store.list.length+')</h3>'+
 store.list.map(a=>{const o=S.OBLIGATIONS.find(x=>x.id===a.obligationId)||{};const ca=S.correctiveAction(a);
  return'<div class="rec-card"><p><strong>'+a.obligationId+' '+esc(lang==='en'?o.en:o.ar)+'</strong> <span class="meta">'+esc(sv(a.site))+(a.sample?' · '+t('عينة افتراضية','sample'):'')+'</span></p>'+
  '<p class="meta"><strong>'+esc(statusLabel(a.status))+'</strong> · '+t('مسؤول ','Owner ')+esc(sv(a.owner||'—'))+
  ' · '+t('دليل ','Evidence ')+esc(a.evidence?sv(a.evidence):t('لا دليل','none'))+' · '+t('مراجعة قادمة ','Next review ')+esc(S.nextReview(a.assessedDate)||'—')+'</p>'+
  (ca?'<p class="note">⛔ '+esc(lang==='en'?('Corrective action for obligation '+a.obligationId+' at '+sv(a.site)):ca.description)+' — '+esc(sv(ca.owner))+' — '+esc(ca.due||t('حدد موعدًا','set a due date'))+'</p>':'')+
  (a.sample?'':'<div class="row"><button type="button" class="small alt" data-editso="'+esc(a.uid)+'">'+t('تعديل','Edit')+'</button><button type="button" class="small danger2" data-delso="'+esc(a.uid)+'">'+t('حذف','Delete')+'</button></div>')+'</div>';}).join('')+
 '<h3>'+t(editSo?'تعديل تقييم محفوظ':'تقييم التزام في موقع',editSo?'Edit saved assessment':'Assess an obligation on a site')+'</h3>'+
 '<label>'+t('الالتزام','Obligation')+'</label><select id="soObl">'+S.OBLIGATIONS.map(o=>'<option value="'+o.id+'">'+o.id+' — '+esc(lang==='en'?o.en:o.ar)+'</option>').join('')+'</select>'+
 '<label>'+t('الموقع','Site')+'</label><input id="soSite">'+
 '<label>'+t('الحالة','Status')+'</label><select id="soStatus">'+S.STATUSES.map(s=>'<option value="'+s+'">'+esc(statusLabel(s))+'</option>').join('')+'</select>'+
 '<label>'+t('المسؤول','Owner')+'</label><input id="soOwner">'+
 '<label>'+t('الدليل (تقرير/سجل/ترخيص)','Evidence (report/record/licence)')+'</label><input id="soEvidence">'+
 '<label>'+t('سبب عدم الانطباق إن وجد','Not-applicable reason if any')+'</label><input id="soNa">'+
 '<label>'+t('موعد الإجراء التصحيحي','Corrective-action due date')+'</label><input id="soDue" type="date">'+
 '<div class="row"><button type="button" id="soAdd">'+t(editSo?'حفظ التعديل':'حفظ التقييم',editSo?'Save edit':'Save assessment')+'</button>'+(editSo?'<button type="button" class="alt" id="soCancelEdit">'+t('إلغاء التعديل','Cancel edit')+'</button>':'')+'</div><p class="note" id="soMsg"></p></div>';
 $('soBack').onclick=()=>window.HSEyeModulesUI&&window.HSEyeModulesUI.renderHome();
 $('soShare').onclick=()=>share(report());
 if(window.HSEyeIntlForms&&window.HSEyeIntlForms.mountActions)window.HSEyeIntlForms.mountActions($('soShare'),()=>report(),lang,'saudi-obligations');
 $('soXlsx').onclick=()=>{const a=document.createElement('a');
  a.href=URL.createObjectURL(new Blob([window.HSEyeExcel.workbookFromDelimited(S.tableText(store.list,lang),lang==='en'?'Saudi obligations':'الالتزامات السعودية',lang!=='en')],{type:'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet'}));
  a.download='hseye-saudi-obligations.xlsx';a.click();};
 $('soPrint').onclick=()=>printReport(report());
 $('soAdd').onclick=()=>{if(!editSo&&!S.canSave(own().length,!isDemo())){$('soMsg').textContent=t('وصلت لحد النسخة التجريبية (10 تقييمات).','Demo limit reached (10 assessments).');return;}
  const old=editSo?store.list.find(x=>x.uid===editSo):null;
  if(editSo&&!old){editSo=null;render();return;}
  const a={obligationId:$('soObl').value,site:$('soSite').value.trim(),status:$('soStatus').value,
   owner:$('soOwner').value.trim(),evidence:$('soEvidence').value.trim(),naReason:$('soNa').value.trim(),
   due:$('soDue').value||null,assessedDate:old?old.assessedDate:today()};
  const v=S.validate(a);if(!v.ok){$('soMsg').textContent=v.errors.join(' — ');return;}
  if(editSo){store.list=store.list.map(x=>x.uid===editSo?Object.assign({},x,a,{uid:x.uid}):x);editSo=null;}
  else{a.uid='SO-'+Date.now().toString(36).toUpperCase();store.list.unshift(a);}
  save();render();};
 const soCancel=$('soCancelEdit');if(soCancel)soCancel.onclick=()=>{editSo=null;render();};
 document.querySelectorAll('[data-editso]').forEach(b=>b.onclick=()=>{const a=store.list.find(x=>x.uid===b.dataset.editso);
  if(!a||a.sample)return;editSo=a.uid;render();
  $('soObl').value=a.obligationId;$('soSite').value=a.site||'';$('soStatus').value=a.status;
  $('soOwner').value=a.owner||'';$('soEvidence').value=a.evidence||'';$('soNa').value=a.naReason||'';
  $('soDue').value=a.due||'';
  const f=$('soSite');if(f.scrollIntoView)f.scrollIntoView({behavior:'smooth',block:'center'});if(f.focus)f.focus();});
 document.querySelectorAll('[data-delso]').forEach(b=>b.onclick=()=>{if(editSo===b.dataset.delso)editSo=null;
  store.list=store.list.filter(a=>a.uid!==b.dataset.delso);save();render();});
 window.scrollTo({top:0});}
function mountHome(el){if(!el)return;lang=localStorage.getItem('safety-inspection-lang')==='en'?'en':'ar';
 const d=S.dashboard(store.list,today());const div=document.createElement('div');div.className='card';
 div.innerHTML='<h2>'+t('سجل الالتزامات السعودي','Saudi obligations register')+'</h2>'+
 (d.alert==='red'?'<p class="note">⛔ '+t('التزام غير ممتثل يحتاج إجراءً تصحيحيًا — افتح السجل.','A noncompliant obligation needs corrective action — open the register.')+'</p>':'')+
 '<div class="mod-grid"><button type="button" class="mod-tile" id="soTile"><strong>🇸🇦 '+t('سجل الالتزامات السعودي لكل موقع','Saudi obligations per site')+'</strong><span>'+
 t('أي التزام عندك بلا دليل اليوم؟ حالة ودليل ومسؤول ومراجعة شهرية لكل موقع.','Which obligation has no evidence today? Status, evidence, owner and monthly review per site.')+
 '</span></button></div>'+demoNote();el.appendChild(div);
 div.querySelector('#soTile').onclick=render;}
window.HSEyeSaudiObligationsUI={mountHome,render};})();
