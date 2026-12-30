/* Competency-practice log UI — local only 2026-12-22, NOT published.
   Rolling 12-month documented practices per person + critical task.
   Required count is company-set; no regulatory number claimed.
   Demo stamped, 10 own practices; paid clean/unlimited. */
(function(){'use strict';const C=window.HSEyeCompetency;if(!C)return;
const LS='hseye-competency-v21';let lang=localStorage.getItem('safety-inspection-lang')==='en'?'en':'ar';
let store={list:null,required:{}};try{store=Object.assign(store,JSON.parse(localStorage.getItem(LS)||'{}'));}catch(e){}
const $=id=>document.getElementById(id),esc=s=>String(s==null?'':s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
const t=(a,e)=>lang==='en'?e:a;
const SAMPLE_EN={'تفتيش افتراضي H-101':'Sample inspection H-101','تصريح افتراضي P-204':'Sample permit P-204','تفتيش افتراضي H-317':'Sample inspection H-317','ملاحظة افتراضية O-88':'Sample observation O-88','تصريح افتراضي L-12':'Sample permit L-12','مشرف افتراضي':'Sample supervisor'};
const sv=v=>lang==='en'&&SAMPLE_EN[v]?SAMPLE_EN[v]:v;
function save(){try{localStorage.setItem(LS,JSON.stringify(store));}catch(e){}}
function isDemo(){try{return['basic','pro','consultant'].indexOf(window.HSEyeCurrentTier?window.HSEyeCurrentTier():'demo')<0;}catch(e){return true;}}
if(!store.list){store.list=C.SAMPLE.map((a,i)=>Object.assign({uid:'CP-S'+i},a));save();}
const own=()=>store.list.filter(a=>!a.sample);let editCp=null;
const demoNote=()=>isDemo()?'<p class="note">'+t('نسخة تجريبية: التقارير مختومة والحفظ حتى 10 ممارسات خاصة.','Demo: stamped reports, up to 10 own practices.')+'</p>':'';
const personName=p=>p.sample?t('شخص افتراضي','Sample person'):p.person;
function report(){return C.reportText(store.list,{demo:isDemo(),lang:lang,requiredByTask:store.required});}
const badge=s=>'<span style="border-radius:999px;padding:1px 9px;font-weight:800;background:'+(s.qualified?'#bbf7d0':'#fca5a5')+'">'+(s.qualified?t('مؤهل ✓','Qualified ✓'):t('غير مؤهل ✗','Not qualified ✗'))+'</span>';
function share(txt){if(window.HSEyeIntlForms)window.HSEyeIntlForms.shareTextAsFile(txt,lang,'competency');}
function printReport(txt){const F=window.HSEyeIntlForms;
 if(F&&F.printDesigned&&F.textToSpec){try{
  let brand={name:'',logo:''};if(!isDemo()){try{const b=JSON.parse(localStorage.getItem('hseye-brand')||'null');if(b)brand={name:b.name||'',logo:b.logo||''};}catch(e){}}
  if(F.printDesigned(F.textToSpec(txt,{lang:lang,id:'competency',
   meta:{company:brand.name,logoUrl:brand.logo||undefined,demo:isDemo(),
    dateISO:new Date().toISOString().slice(0,10)}})))return;
 }catch(e){}}
 const w=window.open('','_blank');if(w){w.document.write('<pre style="font-family:sans-serif;white-space:pre-wrap;direction:'+(lang==='en'?'ltr':'rtl')+'">'+esc(txt)+'</pre>');w.document.close();w.focus();w.print();}}
function render(){lang=localStorage.getItem('safety-inspection-lang')==='en'?'en':'ar';
 const rows=C.summary(store.list,store.required);
 $('modulesRoot').innerHTML='<div class="card"><div class="row"><button type="button" class="small alt" id="cpBack">← '+t('رجوع','Back')+'</button></div>'+
 '<h2>🎯 '+t('سجل ممارسة الكفاءة','Competency-practice log')+'</h2>'+
 '<p class="tagline">'+t('الشهادة وحدها لا تكفي: كم مرة مارس المهمة الحرجة فعلًا وموثقة في آخر 12 شهرًا، بمرجع دليل ومشرف مسمى. العدد المطلوب تضعه شركتك، ولا ندّعي رقمًا تنظيميًا.','A certificate alone is not enough: how many documented practices of the critical task in the last 12 months, each with an evidence reference and a named supervisor. Your company sets the required count; we claim no regulatory number.')+'</p>'+demoNote()+
 '<h3>'+t('مين مؤهل فعلًا اليوم','Who is actually qualified today')+'</h3>'+
 (rows.length?rows.map(s=>{const tk=C.taskById(s.task);return '<div class="rec-card"><p><strong>'+badge(s)+' '+esc(s.sample?t('شخص افتراضي','Sample person'):s.person)+'</strong> <span class="meta">'+esc(lang==='en'?tk.en:tk.ar)+'</span></p>'+
  '<p class="meta">'+s.count+'/'+s.required+' '+t('ممارسة في آخر 12 شهرًا','practices in last 12 months')+' · '+
  (s.qualified?t('مؤهل','Qualified'):t('غير مؤهل — ناقص ','Not qualified — missing ')+s.missing)+' · '+
  t('آخر ممارسة ','Last ')+esc(s.last||'—')+' · '+t('انتهاء أقدم محسوبة ','Next expiry ')+esc(s.nextExpiry||'—')+'</p></div>';}).join('')
  :'<p class="note">'+t('لا ممارسات موثقة بعد.','No documented practices yet.')+'</p>')+
 '<div class="row"><button type="button" id="cpShare">'+t('مشاركة ملف Word — التقرير','Share Word file — report')+'</button>'+
 '<button type="button" class="alt" id="cpXlsx">'+t('تنزيل Excel ‏(.xlsx)','Download Excel (.xlsx)')+'</button>'+
 '<button type="button" class="alt" id="cpPrint">'+t('طباعة / حفظ PDF','Print / save PDF')+'</button></div>'+
 '<h3>'+t('العدد المطلوب لكل مهمة (تضعه شركتك)','Required count per task (company-set)')+'</h3>'+
 C.TASKS.map(tk=>'<label>'+esc(lang==='en'?tk.en:tk.ar)+'</label><input id="cp_req_'+tk.id+'" type="number" min="1" max="99" step="1" inputmode="numeric" value="'+esc(store.required[tk.id]||4)+'">').join('')+
 '<div class="row"><button type="button" class="alt" id="cpReqSave">'+t('احفظ المطلوب','Save required counts')+'</button></div>'+
 '<h3>'+t('الممارسات المحفوظة','Saved practices')+' ('+store.list.length+')</h3>'+
 store.list.map(p=>{const tk=C.taskById(p.task);return '<div class="rec-card"><p><strong>'+esc(personName(p))+'</strong> <span class="meta">'+esc(tk?(lang==='en'?tk.en:tk.ar):p.task)+' · '+esc(p.date)+(p.sample?' · '+t('عينة افتراضية','sample'):'')+'</span></p>'+
  '<p class="meta">'+t('الدليل: ','Evidence: ')+esc(sv(p.evidence))+' · '+t('المشرف: ','Supervisor: ')+esc(sv(p.supervisor))+'</p>'+
  (p.sample?'':'<div class="row"><button type="button" class="small alt" data-editcp="'+esc(p.uid)+'">'+t('تعديل','Edit')+'</button><button type="button" class="small danger2" data-delcp="'+esc(p.uid)+'">'+t('حذف','Delete')+'</button></div>')+'</div>';}).join('')+
 '<h3>'+t(editCp?'تعديل ممارسة محفوظة':'ممارسة موثقة جديدة',editCp?'Edit saved practice':'New documented practice')+'</h3>'+
 '<label>'+t('اسم الشخص','Person name')+'</label><input id="cp_person" type="text">'+
 '<label>'+t('المهمة الحرجة','Critical task')+'</label><select id="cp_task">'+
 C.TASKS.map(tk=>'<option value="'+tk.id+'">'+esc(lang==='en'?tk.en:tk.ar)+'</option>').join('')+'</select>'+
 '<label>'+t('تاريخ الممارسة','Practice date')+'</label><input id="cp_date" type="date">'+
 '<label>'+t('مرجع الدليل (رقم تفتيش/تصريح/ملاحظة)','Evidence reference (inspection/permit/observation)')+'</label><input id="cp_evidence" type="text">'+
 '<label>'+t('اسم المشرف الموقّع','Signing supervisor')+'</label><input id="cp_supervisor" type="text">'+
 '<div class="row"><button type="button" id="cpAdd">'+t(editCp?'حفظ التعديل':'احفظ الممارسة',editCp?'Save edit':'Save practice')+'</button>'+(editCp?'<button type="button" class="alt" id="cpCancelEdit">'+t('إلغاء التعديل','Cancel edit')+'</button>':'')+'</div><p class="note" id="cpMsg"></p></div>';
 $('cpBack').onclick=()=>window.HSEyeModulesUI&&window.HSEyeModulesUI.renderHome();
 $('cpShare').onclick=()=>share(report());
 if(window.HSEyeIntlForms&&window.HSEyeIntlForms.mountActions)window.HSEyeIntlForms.mountActions($('cpShare'),()=>report(),lang,'competency');
 $('cpXlsx').onclick=()=>{const a=document.createElement('a');
  a.href=URL.createObjectURL(new Blob([window.HSEyeExcel.workbookFromDelimited(C.tableText(store.list,store.required,lang),lang==='en'?'Competency':'الكفاءة',lang!=='en')],{type:'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet'}));
  a.download='hseye-competency-practice.xlsx';a.click();};
 $('cpPrint').onclick=()=>printReport(report());
 $('cpReqSave').onclick=()=>{C.TASKS.forEach(tk=>{const v=Math.floor(Number($('cp_req_'+tk.id).value));
  if(v>=1&&v<=99)store.required[tk.id]=v;});save();render();};
 $('cpAdd').onclick=()=>{if(!editCp&&!C.canSave(own().length,!isDemo())){$('cpMsg').textContent=t('وصلت لحد النسخة التجريبية (10 ممارسات).','Demo limit reached (10 practices).');return;}
  const o={person:$('cp_person').value.trim(),task:$('cp_task').value,date:$('cp_date').value,
   evidence:$('cp_evidence').value.trim(),supervisor:$('cp_supervisor').value.trim()};
  const v=C.validate(o);if(!v.ok){$('cpMsg').textContent=lang==='en'?'Check: person, task, a non-future date, evidence reference, and a supervisor who is not the person.':v.errors.join(' — ');return;}
  if(editCp){const old=store.list.find(a=>a.uid===editCp);if(!old){editCp=null;render();return;}
   store.list=store.list.map(a=>a.uid===editCp?Object.assign({},a,o,{uid:a.uid}):a);editCp=null;}
  else{o.uid='CP-'+Date.now().toString(36).toUpperCase();store.list.unshift(o);}
  save();render();};
 const cpCancel=$('cpCancelEdit');if(cpCancel)cpCancel.onclick=()=>{editCp=null;render();};
 document.querySelectorAll('[data-editcp]').forEach(b=>b.onclick=()=>{const p=store.list.find(a=>a.uid===b.dataset.editcp);
  if(!p||p.sample)return;editCp=p.uid;render();
  $('cp_person').value=p.person||'';$('cp_task').value=p.task;$('cp_date').value=p.date||'';
  $('cp_evidence').value=p.evidence||'';$('cp_supervisor').value=p.supervisor||'';
  const f=$('cp_person');if(f.scrollIntoView)f.scrollIntoView({behavior:'smooth',block:'center'});if(f.focus)f.focus();});
 document.querySelectorAll('[data-delcp]').forEach(b=>b.onclick=()=>{if(editCp===b.dataset.delcp)editCp=null;
  store.list=store.list.filter(a=>a.uid!==b.dataset.delcp);save();render();});
 window.scrollTo({top:0});}
function mountHome(el){if(!el)return;lang=localStorage.getItem('safety-inspection-lang')==='en'?'en':'ar';
 const rows=C.summary(store.list,store.required);
 const bad=rows.filter(s=>!s.qualified).length;
 const div=document.createElement('div');div.className='card';
 div.innerHTML='<h2>'+t('ممارسة الكفاءة','Competency practice')+'</h2>'+
 (bad?'<p class="note">⛔ '+bad+' '+t('حالة غير مؤهلة لمهمة حرجة — افتح السجل وراجع الناقص.','not qualified for a critical task — open the log and review the gap.')+'</p>':'')+
 '<div class="mod-grid"><button type="button" class="mod-tile" id="cpTile"><strong>🎯 '+t('سجل ممارسة الكفاءة','Competency-practice log')+'</strong><span>'+
 t('ممارسات موثقة آخر 12 شهرًا لكل شخص ومهمة حرجة، وحالة مؤهل/غير مؤهل.','Documented practices in the last 12 months per person and critical task, qualified or not.')+
 '</span></button></div>'+demoNote();el.appendChild(div);
 div.querySelector('#cpTile').onclick=render;}
window.HSEyeCompetencyUI={mountHome,render};})();
