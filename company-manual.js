/* Company manual UI: paste/upload text manual on device, approve clauses,
   free-tour evidence counter, observation matching with engineer gate. */
(function(){'use strict';const C=window.HSEyeCompanyManual;if(!C)return;
const LS='hseye-company-manual-v19';let lang=localStorage.getItem('safety-inspection-lang')==='en'?'en':'ar';
let store={manualName:'',clauses:null,evidence:[],findings:[]};
try{Object.assign(store,JSON.parse(localStorage.getItem(LS)||'{}'));}catch(e){}
const $=id=>document.getElementById(id),esc=s=>String(s==null?'':s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
const t=(a,e)=>lang==='en'?e:a,
SAMPLE_EN={'العمل على ارتفاع':'Work at height','يفحص حزام الأمان ونقطة التثبيت قبل العمل على ارتفاع':'Inspect the harness and anchor point before working at height','المواد الكيميائية':'Chemicals','توضع الملصقات على عبوات المواد الكيميائية':'Labels are placed on chemical containers','دليل افتراضي':'Sample manual','عالية':'High','متوسطة':'Medium','منخفضة':'Low'},
sv=v=>lang==='en'&&SAMPLE_EN[v]?SAMPLE_EN[v]:v,today=()=>new Date().toISOString().slice(0,10);
function save(){try{localStorage.setItem(LS,JSON.stringify(store));}catch(e){}}
function isDemo(){try{return['basic','pro','consultant'].indexOf(window.HSEyeCurrentTier?window.HSEyeCurrentTier():'demo')<0;}catch(e){return true;}}
if(!store.clauses){store.clauses=C.SAMPLE_CLAUSES.map((c,i)=>Object.assign({uid:'CM-S'+i},c));save();}
function own(){return store.clauses.filter(c=>!c.sample);}
function demoNote(){return isDemo()?'<p class="note">'+t('نسخة تجريبية: دليل واحد وحتى 10 بنود خاصة وتقرير مختوم. الجولة المجانية للقياس: 30 وحدة أدلة و5 ملاحظات صوتية وتقرير واحد — ليست سعرًا.','Demo: one manual, up to 10 own clauses, stamped report. Free tour for measurement: 30 evidence units, 5 voice notes, one report — not a price.')+'</p>':'';}
function report(){return C.reportText(store,{today:today(),demo:isDemo(),lang:lang});}
function share(txt){if(navigator.share)navigator.share({text:txt}).catch(()=>{});
 else if(navigator.clipboard)navigator.clipboard.writeText(txt).then(()=>alert(t('اتنسخ التقرير.','Copied.'))).catch(()=>{});}
/* Designed A4 print via the intl-forms engine (textToSpec -> printDesigned);
   plain-text window fallback if the engine is absent or fails, so printing
   never breaks on a partial offline cache. Text/share paths unchanged. */
function printReport(txt){const F=window.HSEyeIntlForms;
 if(F&&F.printDesigned&&F.textToSpec){try{
  let brand={name:'',logo:''};
  if(!isDemo()){try{const b=JSON.parse(localStorage.getItem('hseye-brand')||'null');
   if(b)brand={name:b.name||'',logo:b.logo||''};}catch(e){}}
  if(F.printDesigned(F.textToSpec(txt,{lang:lang,id:'company-manual',
   meta:{company:brand.name,logoUrl:brand.logo||undefined,demo:isDemo(),
    dateISO:new Date().toISOString().slice(0,10)}})))return;
 }catch(e){}}
 const w=window.open('','_blank');if(w){w.document.write('<pre style="font-family:sans-serif;white-space:pre-wrap;direction:'+(lang==='en'?'ltr':'rtl')+'">'+esc(txt)+'</pre>');w.document.close();w.focus();w.print();}}
function render(){lang=localStorage.getItem('safety-inspection-lang')==='en'?'en':'ar';
 const tour=C.evaluateFreeTour(store.evidence);
 $('modulesRoot').innerHTML='<div class="card"><div class="row"><button type="button" class="small alt" id="cmBack">← '+t('رجوع','Back')+'</button></div>'+
 '<h2>📘 '+t('دليل شركتك يحكم الجولة','Your company manual governs the tour')+'</h2>'+
 '<p class="tagline">'+t('ارفع دليل شركتك نصًا أو الصق أقسامه، واعتمد كل بند بنفسك. لا يُستشهد ببند غير معتمد أبدًا، وعند غياب بند مطابق لا يُخترع مرجع. الدليل يبقى على جهازك في هذه المرحلة، ولا تُرسل مقتطفات لأي تحليل إلا باختيارك ومفتاحك وتحذير خصوصية.','Upload your manual as text or paste sections, and approve each clause yourself. Unapproved clauses are never cited, and no reference is invented. The manual stays on your device in this phase.')+'</p>'+demoNote()+
 '<p class="note">'+t('وحدات أدلة الجولة المجانية ','Free-tour evidence units ')+tour.units+'/30 · '+t('ملاحظات صوتية ','voice notes ')+tour.voiceNotes+'/5'+(tour.allowed?'':' · ⛔ '+t('تجاوزت حد الجولة المجانية','Free-tour limit exceeded'))+'</p>'+
 '<label>'+t('اسم الدليل','Manual name')+'</label><input id="cmName" value="'+esc(store.manualName)+'">'+
 '<label>'+t('نص الدليل (بنود مرقمة مثل 7.2) أو ارفع ملف نصي','Manual text (numbered clauses like 7.2) or upload a text file')+'</label><textarea id="cmText" rows="6"></textarea>'+
 '<input type="file" id="cmFile" accept=".txt,.md,text/plain">'+
 '<div class="row"><button type="button" id="cmSplit">'+t('اقترح بطاقات البنود','Propose clause cards')+'</button></div><p class="note" id="cmMsg"></p>'+
 '<h3>'+t('بطاقات البنود','Clause cards')+' ('+store.clauses.length+')</h3>'+
 store.clauses.map(c=>'<div class="rec-card"><p><strong>'+esc(c.id)+' — '+esc(sv(c.title))+'</strong> <span class="meta">'+esc(sv(c.source))+(c.sample?' · '+t('عينة افتراضية','sample'):'')+'</span></p><p>'+esc(sv(c.text))+'</p>'+
 '<label style="display:block;font-weight:400"><input type="checkbox" data-cmapprove="'+esc(c.uid)+'" style="width:auto"'+(c.approved?' checked':'')+'> '+t('أعتمد هذا البند للاستشهاد','I approve this clause for citation')+'</label></div>').join('')+
 '<h3>'+t('ملاحظة الجولة','Tour observation')+'</h3>'+
 '<label>'+t('الملاحظة','Observation')+'</label><textarea id="cmObs" rows="3"></textarea>'+
 '<div class="grid"><div><label>'+t('الخطورة','Severity')+'</label><select id="cmSev"><option value="عالية">'+t('عالية','High')+'</option><option value="متوسطة" selected>'+t('متوسطة','Medium')+'</option><option value="منخفضة">'+t('منخفضة','Low')+'</option></select></div>'+
 '<div><label>'+t('المسؤول','Owner')+'</label><input id="cmOwner"></div>'+
 '<div><label>'+t('موعد الإغلاق','Due date')+'</label><input id="cmDue" type="date"></div></div>'+
 '<label>'+t('نوع الدليل','Evidence type')+'</label><select id="cmEv"><option value="photo">'+t('صورة','Photo')+'</option><option value="audio">'+t('ملاحظة صوتية (دقيقة)','Voice note (1 min)')+'</option><option value="video">'+t('فيديو (دقيقة)','Video (1 min)')+'</select>'+
 '<div class="row"><button type="button" id="cmMatch">'+t('طابق مع الدليل واعرض القرار','Match against manual')+'</button></div><div id="cmResult"></div>'+
 '<h3>'+t('ملاحظات معتمدة','Approved findings')+' ('+store.findings.length+')</h3>'+
 store.findings.map(f=>'<div class="rec-card"><p>'+esc(f.observation)+'</p><p class="meta">'+esc(f.reference)+' · '+esc(sv(f.severity))+' · '+esc(f.owner||'—')+' · '+esc(f.due||'—')+'</p></div>').join('')+
 '<div class="row"><button type="button" id="cmShare">'+t('مشاركة / نسخ التقرير','Share / copy report')+'</button>'+
 '<button type="button" class="alt" id="cmPrint">'+t('طباعة / حفظ PDF','Print / save PDF')+'</button></div>'+
 '<p class="note">'+t('حدود صادقة: لا قراءة آلية لملفات PDF ولا تفريغ صوت في هذه المرحلة؛ النص والصوت يُدخلان يدويًا، والمطابقة اقتراح يحتاج قرار المهندس، ولا ضمان امتثال قانوني.','Honest limits: no automatic PDF parsing or voice transcription in this phase; matching is a suggestion needing the engineer decision, with no legal-compliance guarantee.')+'</p></div>';
 $('cmBack').onclick=()=>window.HSEyeModulesUI&&window.HSEyeModulesUI.renderHome();
 $('cmFile').onchange=e=>{const f=e.target.files[0];if(!f)return;
  if(f.size>2*1024*1024){$('cmMsg').textContent=t('الملف أكبر من 2 ميجا.','File over 2 MB.');return;}
  f.text().then(txt=>{$('cmText').value=txt;if(!$('cmName').value)$('cmName').value=f.name;});};
 $('cmSplit').onclick=()=>{const name=$('cmName').value.trim()||t('دليل الشركة','Company manual');
  let clauses=C.splitClauses($('cmText').value,name);
  if(!clauses.length){$('cmMsg').textContent=t('الصق نص الدليل أولًا.','Paste the manual text first.');return;}
  if(isDemo())clauses=clauses.slice(0,C.DEMO_CLAUSE_LIMIT);
  store.manualName=name;store.clauses=clauses.map((c,i)=>Object.assign({uid:'CM-'+Date.now()+'-'+i},c));save();render();};
 document.querySelectorAll('[data-cmapprove]').forEach(cb=>cb.onchange=()=>{
  const c=store.clauses.find(x=>x.uid===cb.dataset.cmapprove);if(c){c.approved=cb.checked;save();}});
 $('cmMatch').onclick=()=>{const obs=$('cmObs').value.trim();if(!obs)return;
  const ev={type:$('cmEv').value,seconds:60};
  const trial=C.evaluateFreeTour(store.evidence.concat([ev]));
  if(isDemo()&&!trial.allowed){$('cmResult').innerHTML='<p class="note">⛔ '+t('تجاوزت حد الجولة المجانية (30 وحدة / 5 صوتية).','Free-tour limit exceeded (30 units / 5 voice).')+'</p>';return;}
  const gate=C.findingGate({observation:obs,clauses:store.clauses,engineerDecision:'pending'});
  const manual=gate.match.status==='no-approved-clause';
  $('cmResult').innerHTML='<div class="rec-card"><p><strong>'+esc(manual?t('لا يوجد بند معتمد مطابق — لا يُخترع مرجع','No approved matching clause — no invented reference'):gate.reference)+'</strong></p>'+
   '<div class="row"><button type="button" id="cmApprove">'+t(manual?'اعتمد كملاحظة يدوية بلا مرجع':'اعتمد الملاحظة بهذا المرجع',manual?'Approve as manual finding, no reference':'Approve finding with this reference')+'</button>'+
   '<button type="button" class="alt" id="cmReject">'+t('ارفض الاقتراح','Reject suggestion')+'</button></div></div>';
  $('cmApprove').onclick=()=>{const g=C.findingGate({observation:obs,clauses:store.clauses,
    engineerDecision:manual?'manual-observation':'approved'});
   if(!g.canPublishToReport)return;
   store.evidence.push(ev);store.findings.unshift({observation:obs,reference:g.reference,
    severity:$('cmSev').value,owner:$('cmOwner').value.trim(),due:$('cmDue').value});save();render();};
  $('cmReject').onclick=()=>{$('cmResult').innerHTML='<p class="note">'+t('اترفض الاقتراح ولم يدخل التقرير.','Suggestion rejected; not in report.')+'</p>';};};
 $('cmShare').onclick=()=>share(report());
 $('cmPrint').onclick=()=>printReport(report());
 window.scrollTo({top:0});}
function mountHome(el){if(!el)return;lang=localStorage.getItem('safety-inspection-lang')==='en'?'en':'ar';
 const div=document.createElement('div');div.className='card';
 div.innerHTML='<h2>'+t('دليل الشركة والجولة المجانية','Company manual and free tour')+'</h2><div class="mod-grid">'+
 '<button type="button" class="mod-tile" id="cmTile"><strong>📘 '+t('دليل شركتك يحكم الجولة','Your manual governs the tour')+'</strong><span>'+
 t('بنود معتمدة منك فقط، ملاحظة مربوطة بمرجعها أو بلا مرجع مخترع، وجولة مجانية 30 وحدة للقياس.','Clauses approved by you only, findings linked to their reference or none invented, and a 30-unit free tour for measurement.')+
 '</span></button></div>'+demoNote();el.appendChild(div);
 div.querySelector('#cmTile').onclick=render;}
window.HSEyeCompanyManualUI={mountHome,render};})();
