/* HSEye "your own form" UI — engineer uploads his blank Word form (.docx),
   fields are detected and auto-filled from project data, he reviews/edits,
   exports the filled .docx with his original layout. The file never leaves
   the device (IndexedDB only). Demo: 1 saved template, 3 stamped fills;
   Basic: up to 5 own forms, clean. Professional: unlimited. */
(function(){
'use strict';
const F=window.HSEyeOwnForm; if(!F)return;
const LS='hseye-own-form-v14';
let lang=localStorage.getItem('safety-inspection-lang')==='en'?'en':'ar';
let meta={fills:0};
try{meta=Object.assign(meta,JSON.parse(localStorage.getItem(LS)||'{}'));}catch(e){}
let current=null; /* {id,name,bytes:Uint8Array,fields:[...]} */
const $=id=>document.getElementById(id);
const esc=s=>String(s==null?'':s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
const t=(ar,en)=>lang==='en'?en:ar;
const today=()=>new Date().toISOString().slice(0,10);
function saveMeta(){try{localStorage.setItem(LS,JSON.stringify(meta));}catch(e){}}
function tier(){try{return F.normalizeTier(window.HSEyeCurrentTier?window.HSEyeCurrentTier():'demo');}catch(e){return'demo';}}
function isDemo(){return tier()==='demo';}
function demoNote(){const x=tier();
 if(x==='basic')return '<p class="note">'+t('الأساسية: نماذجك حتى 5 قوالب محفوظة وتعبئة وتصدير نظيف بلا ختم. نماذجك القديمة فوق الحد تبقى للفتح والتعبئة والتصدير، وإضافة قالب جديد فوق 5 تحتاج حذف قالب أو الترقية للاحترافية.',
  'Basic: up to 5 saved own forms with clean fill/export. Older forms above the limit stay openable, fillable and exportable; adding a new form above 5 needs deleting one or upgrading to Professional.')+'</p>';
 if(x==='pro')return '<p class="note">'+t('الاحترافية: نماذج وتعبئات بلا حد وبلا ختم.','Professional: unlimited forms and fills, no stamp.')+'</p>';
 return '<p class="note">'+t('نسخة تجريبية: قالب محفوظ واحد و٣ تعبئات مختومة «نسخة تجريبية — HSEye Demo» داخل المستند. فعّل الأساسية حتى 5 نماذج نظيفة أو الاحترافية بلا حد.',
 'Demo: one saved template and 3 fills stamped inside the document. Activate Basic for up to 5 clean forms or Professional for unlimited.')+'</p>';}
function projectData(){
 try{const s=JSON.parse(localStorage.getItem('hseye-modules-v7')||'{}');
  const p=(s.projects||[]).find(x=>x.id===s.activeProjectId)||(s.projects||[])[0]||{};
  return{name:p.name,company:p.company,location:p.location,contractor:p.contractor,
   pm:p.pm,safetyManager:p.safetyManager,workers:p.workers,type:p.workType||p.type};}
 catch(e){return{};}}
/* IndexedDB: templates stay on the engineer's device only. */
function idb(){return new Promise((res,rej)=>{
 const r=indexedDB.open('hseye-own-forms',1);
 r.onupgradeneeded=()=>r.result.createObjectStore('templates',{keyPath:'id'});
 r.onsuccess=()=>res(r.result);r.onerror=()=>rej(r.error);});}
async function idbAll(){const db=await idb();return new Promise((res,rej)=>{
 const q=db.transaction('templates').objectStore('templates').getAll();
 q.onsuccess=()=>res(q.result||[]);q.onerror=()=>rej(q.error);});}
async function idbPut(rec){const db=await idb();return new Promise((res,rej)=>{
 const q=db.transaction('templates','readwrite').objectStore('templates').put(rec);
 q.onsuccess=()=>res();q.onerror=()=>rej(q.error);});}
async function idbDel(id){const db=await idb();return new Promise((res,rej)=>{
 const q=db.transaction('templates','readwrite').objectStore('templates').delete(id);
 q.onsuccess=()=>res();q.onerror=()=>rej(q.error);});}
async function inflate(raw){
 if(typeof DecompressionStream==='undefined')throw new Error('inflate');
 const stream=new Blob([raw]).stream().pipeThrough(new DecompressionStream('deflate-raw'));
 return new Uint8Array(await new Response(stream).arrayBuffer());}
async function openTemplate(rec){
 const bytes=new Uint8Array(rec.data);
 const entries=F.listEntries(bytes);
 const doc=entries.find(e=>e.name==='word/document.xml');
 if(!doc)throw new Error('document.xml');
 const xml=new TextDecoder().decode(await F.extractEntry(bytes,doc,inflate));
 const fields=F.autofill(F.detectFields(xml),projectData(),today());
 current={id:rec.id,name:rec.name,bytes,fields};
 render();}
function uploadError(file){
 const n=String(file&&file.name||'').toLowerCase();
 if(n.endsWith('.docm'))return t('ملف بماكرو مرفوض أمنيًا — احفظه .docx بلا ماكرو وارفعه.','Macro files are rejected for safety — save it as .docx without macros and upload again.');
 if(n.endsWith('.doc'))return t('الصيغة القديمة .doc غير مدعومة — افتحه في Word واحفظه .docx.','The old .doc format is not supported — open it in Word and save as .docx.');
 if(!n.endsWith('.docx'))return t('ارفع نموذجك بصيغة Word ‏(.docx) فقط.','Upload your form as a Word .docx file only.');
 if(file.size>F.MAX_BYTES)return t('الملف أكبر من ١٠ ميجا — صغّر الصور داخله وارفعه.','The file is larger than 10 MB — shrink its images and upload again.');
 if(!file.size)return t('الملف فارغ.','The file is empty.');
 return t('تعذر قراءة الملف — تأكد أنه نموذج Word سليم بصيغة .docx.','Could not read the file — make sure it is a valid Word .docx form.');}
function fieldHTML(f){
 if(f.type==='check')return '<label style="display:block;font-weight:400"><input type="checkbox" data-of="'+f.id+'" style="width:auto"> ☐ '+esc(f.label)+'</label>';
 return '<label>'+esc(f.label)+(f.source==='auto'?' <span class="meta">('+t('اتعبّى تلقائيًا من بيانات مشروعك — عدّله لو محتاج','auto-filled from your project data — edit if needed')+')</span>':'')+
  '</label><input data-of="'+f.id+'" value="'+esc(f.value||'')+'">';}
function collectValues(){
 const values={};
 if(!current)return values;
 current.fields.forEach(f=>{const el=document.querySelector('[data-of="'+f.id+'"]');
  values[f.id]=f.type==='check'?!!(el&&el.checked):(el?el.value.trim():'');});
 return values;}
function completenessHTML(){
 if(!current)return '';
 const values=collectValues();
 const fields=current.fields.map(f=>Object.assign({},f,{value:f.type==='check'?(values[f.id]?'✓':''):values[f.id]}));
 const c=F.completeness(fields);
 if(lang==='en')return c.empty.length?
  '⚠ Empty fields will not be invented: '+esc(c.empty.join(', '))+' — fill them or export as they are.':
  'All fields are filled — review before export ✓';
 return esc(c.message);}

/* ---------- International completeness report (HSEyeIntlForms) ----------
   Built from the fields currently visible in the fill screen: filled vs
   empty, auto-filled vs typed, values as shown. Empty stays empty. */
function completenessSpec(){
 if(!current)return null;
 const values=collectValues();
 const fields=current.fields.map(f=>Object.assign({},f,
  {value:f.type==='check'?(values[f.id]?'✓':''):values[f.id]}));
 const c=F.completeness(fields);
 const filled=fields.length-c.empty.length;
 const pct=fields.length?Math.round(filled/fields.length*100):null;
 let brand={name:'',logo:''};const proj=projectData();
 if(!isDemo()){try{const b=JSON.parse(localStorage.getItem('hseye-brand')||'null');
  if(b)brand={name:b.name||'',logo:b.logo||''};}catch(e){}}
 const typeLabel=f=>f.type==='check'?t('خانة اختيار','Checkbox')
  :f.source==='auto'?t('معبّأ تلقائيًا من بيانات المشروع','Auto-filled from project data')
  :t('يُكتب يدويًا','Typed manually');
 return{lang,kind:'text',id:'own-form-completeness',
  title:t('تقرير اكتمال نموذجك: ','Your form completeness report: ')+current.name,
  project:{name:proj.name||'',company:proj.company||'',location:proj.location||''},
  meta:{company:brand.name||proj.company||'',logoUrl:brand.logo||undefined,
   demo:isDemo(),dateISO:today()},
  sections:[
   {type:'fields',title:t('الملخص','Summary'),pairs:[
    {label:t('القالب','Template'),value:current.name},
    {label:t('الحقول المكتشفة','Fields detected'),value:String(fields.length)},
    {label:t('الممتلئ','Filled'),value:filled+(pct==null?'':' ('+pct+'%)')},
    {label:t('الفارغ — لا يُخترع','Empty — never invented'),value:String(c.empty.length),
     chip:c.empty.length?{text:String(c.empty.length),chip:'high'}:{text:'0',chip:'low'}},
    {label:t('التاريخ','Date'),value:today()}]},
   {type:'table',title:t('الحقول كما هي ظاهرة في شاشة التعبئة','Fields as shown in the fill screen'),
    headers:[t('م','No.'),t('الحقل','Field'),t('النوع/المصدر','Type/source'),
     t('الحالة','Status'),t('القيمة الظاهرة','Visible value')],
    rows:fields.map((f,i)=>{const v=f.type==='check'?(values[f.id]?'☑':'☐'):(values[f.id]||'');
     const isFilled=f.type==='check'?!!values[f.id]:!!String(values[f.id]||'').trim();
     return[String(i+1),f.label,typeLabel(f),
      {text:isFilled?t('ممتلئ','Filled'):t('فارغ','Empty'),chip:isFilled?'low':'high'},
      v||'—'];})},
   {type:'note',title:t('تنبيه الاكتمال','Completeness note'),
    text:(lang==='en'?(c.empty.length?
      'Empty fields will not be invented: '+c.empty.join(', ')+' — fill them or export as they are.':
      'All fields are filled — review before export.')
     :c.message)+' '+
     t('هذا التقرير يصف اكتمال التعبئة فقط؛ مراجعة النموذج واعتماده وتوقيعه مسؤوليتك، والملف الأصلي لا يغادر جهازك.',
      'This report describes fill completeness only; reviewing, approving and signing the form are your responsibility, and the original file never leaves your device.')}]};}
function completenessRowHTML(){return '<div class="row"><button type="button" class="small alt" id="ofIntlShow">'+
 t('تقرير اكتمال دولي','International completeness report')+'</button>'+
 '<button type="button" class="small alt" id="ofIntlPrint">'+t('طباعة A4','Print A4')+'</button>'+
 '<button type="button" class="small alt" id="ofIntlWord">Word</button>'+
 '<button type="button" class="small alt" id="ofIntlExcel">Excel</button></div>'+
 '<div id="ofIntlDoc" style="display:none"></div>';}
function wireCompleteness(){
 const show=$('ofIntlShow');if(!show)return;
 const msg=m=>{const el=$('ofMsg');if(el)el.textContent=m;};
 const unavailable=()=>msg(t('النموذج الدولي غير متاح على هذا الجهاز الآن.','The international form is not available on this device right now.'));
 const dl=(name,bytes,type)=>{const a=document.createElement('a');
  a.href=URL.createObjectURL(new Blob([bytes],{type}));a.download=name;
  document.body.appendChild(a);a.click();setTimeout(()=>{URL.revokeObjectURL(a.href);a.remove();},600);};
 show.onclick=()=>{const Fm=window.HSEyeIntlForms;if(!Fm)return unavailable();
  const spec=completenessSpec();if(!spec)return;
  const doc=$('ofIntlDoc');doc.innerHTML=Fm.render(spec);doc.style.display='block';
  doc.scrollIntoView({behavior:'smooth',block:'start'});};
 const pr=$('ofIntlPrint');if(pr)pr.onclick=()=>{const Fm=window.HSEyeIntlForms;
  if(!Fm||!Fm.printDesigned)return unavailable();
  const spec=completenessSpec();if(spec&&!Fm.printDesigned(spec))
   msg(t('تعذر فتح نافذة الطباعة — اسمح بالنوافذ المنبثقة أو اعرض التقرير واطبعه من المتصفح.','Could not open the print window — allow pop-ups, or show the report and print from the browser.'));};
 const wd=$('ofIntlWord');if(wd)wd.onclick=()=>{const Fm=window.HSEyeIntlForms;if(!Fm)return unavailable();
  const spec=completenessSpec();if(!spec)return;const w=Fm.wordBytes(spec);
  dl(w.filename,w.bytes,'application/vnd.openxmlformats-officedocument.wordprocessingml.document');};
 const xl=$('ofIntlExcel');if(xl)xl.onclick=()=>{const Fm=window.HSEyeIntlForms;
  if(!Fm||!window.HSEyeExcel)return unavailable();
  const spec=completenessSpec();if(!spec)return;const x=Fm.excelBytes(spec,window.HSEyeExcel);
  if(!x)return unavailable();
  dl(x.filename,x.bytes,'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet');};}

async function exportFilled(){
 const msg=$('ofMsg');
 if(!current)return;
 if(!F.canFill(meta.fills,tier())){
  msg.textContent=t('وصلت لحد النسخة التجريبية (٣ تعبئات). فعّل الأساسية أو الاحترافية للتعبئة النظيفة.','Demo limit reached (3 fills). Activate Basic or Professional for clean fills.');return;}
 try{
  const values=collectValues();
  const entries=F.listEntries(current.bytes);
  const doc=entries.find(e=>e.name==='word/document.xml');
  let xml=new TextDecoder().decode(await F.extractEntry(current.bytes,doc,inflate));
  xml=F.fillDocumentXml(xml,current.fields,values);
  if(isDemo())xml=F.stampDocumentXml(xml,t(F.DEMO_STAMP,'Demo version — HSEye Demo'));
  const parts=[];
  for(const e of entries)parts.push({name:e.name,
   data:e.name==='word/document.xml'?new TextEncoder().encode(xml):await F.extractEntry(current.bytes,e,inflate)});
  /* Deflate each part when the browser can, so the filled form stays near
     its original size; stored fallback keeps export working everywhere. */
  if(typeof CompressionStream!=='undefined'){
   for(const p of parts){try{
    const stream=new Blob([p.data]).stream().pipeThrough(new CompressionStream('deflate-raw'));
    const compressed=new Uint8Array(await new Response(stream).arrayBuffer());
    if(compressed.length<p.data.length){p.compressed=compressed;p.method=8;}
   }catch(e){}}
  }
  const out=F.buildStoredZip(parts);
  const a=document.createElement('a');
  a.href=URL.createObjectURL(new Blob([out],{type:'application/vnd.openxmlformats-officedocument.wordprocessingml.document'}));
  /* ASCII suffix: an Arabic suffix lost its .docx extension in some
     download paths, leaving the engineer a file Word would not open. */
  a.download=current.name.replace(/\.docx$/i,'')+'-filled.docx';
  document.body.appendChild(a);a.click();a.remove();
  setTimeout(()=>URL.revokeObjectURL(a.href),4000);
  meta.fills=(meta.fills||0)+1;saveMeta();
  msg.textContent=t('اتصدّر نموذجك ممتلئًا بنفس تنسيقه وشعاره وجداوله. راجعه ووقّعه بنفسك قبل أي اعتماد.','Your form was exported filled, keeping its layout, logo and tables. Review and sign it yourself before any approval.');
 }catch(e){msg.textContent=t('تعذر التصدير — جرّب فتح النموذج من جديد.','Export failed — try opening the template again.');}}
async function render(){
 lang=localStorage.getItem('safety-inspection-lang')==='en'?'en':'ar';
 const root=$('modulesRoot');let templates=[];
 try{templates=await idbAll();}catch(e){}
 root.innerHTML='<div class="card"><div class="row" style="margin:0 0 8px"><button type="button" class="small alt" id="ofBack">← '+t('رجوع','Back')+'</button></div>'+
 '<h2>📄 '+t('نموذجك أنت — ارفع فورمك واملأه','Your own form — upload it and fill it')+'</h2>'+
 '<p class="tagline">'+t('ارفع فورم شركتك الثابت الفارغ بصيغة Word ‏(.docx) مرة واحدة؛ التطبيق يكتشف حقوله ويعبّيها تلقائيًا من بيانات مشروعك، وتراجع وتعدّل ثم تصدّره ممتلئًا بنفس تنسيقه وشعاره وجداوله. الملف لا يغادر جهازك أبدًا، والحقل الذي لا نعرف قيمته يبقى فارغًا بتنبيه صريح — لا اختراع أبدًا.',
  'Upload your company blank Word form (.docx) once; the app detects its fields and auto-fills them from your project data, you review and edit, then export it filled with its original layout, logo and tables. The file never leaves your device, and a field whose value is unknown stays empty with a clear warning — nothing is invented.')+'</p>'+demoNote()+
 '<h3>'+t('رفع نموذج فارغ','Upload a blank form')+'</h3>'+
 '<label>'+t('ملف Word ‏(.docx) — بلا ماكرو، حتى ١٠ ميجا','Word file (.docx) — no macros, up to 10 MB')+'</label>'+
 '<input type="file" id="ofFile" accept=".docx">'+
 '<p class="note" id="ofMsg" role="status"></p>'+
 '<h3>'+t('قوالبك المحفوظة على جهازك','Your templates saved on this device')+' ('+templates.length+')</h3>'+
 (templates.length?templates.map(x=>'<div class="rec-card"><p><strong>'+esc(x.name)+'</strong></p>'+
  '<div class="row"><button type="button" class="small" data-ofopen="'+esc(x.id)+'">'+t('افتح واملأ','Open and fill')+'</button>'+
  '<button type="button" class="small danger2" data-ofdel="'+esc(x.id)+'">'+t('حذف','Delete')+'</button></div></div>').join('')
  :'<p class="note">'+t('لا قوالب بعد — ارفع أول فورم.','No templates yet — upload your first form.')+'</p>')+
 (current?'<h3>'+t('تعبئة: ','Fill: ')+esc(current.name)+'</h3>'+
  '<p class="note">'+t('حقول مكتشفة: ','Fields detected: ')+current.fields.length+' · '+
  t('المعبّأ تلقائيًا من بيانات مشروعك موسوم، والباقي اكتبه بنفسك.','Auto-filled fields are marked; type the rest yourself.')+'</p>'+
  current.fields.map(fieldHTML).join('')+
  '<p class="note" id="ofComplete">'+completenessHTML()+'</p>'+
  '<div class="row"><button type="button" id="ofExport">'+t('تصدير Word ممتلئ','Export filled Word')+'</button></div>'+completenessRowHTML()
  :'')+
 '<p class="note">'+t('حدود صريحة: .docx فقط هذه المرحلة (لا PDF ولا Excel بعد)، والتخطيطات المعقدة جدًا قد لا تُكتشف كل حقولها — شاشة التعبئة تُظهر المكتشف بصراحة. المراجعة والاعتماد والتوقيع مسؤوليتك.',
  'Clear limits: .docx only at this stage (no PDF or Excel yet), and very complex layouts may not have every field detected — the fill screen shows what was detected honestly. Review, approval and signing are your responsibility.')+'</p></div>';
 $('ofBack').onclick=()=>{if(window.HSEyeModulesUI)window.HSEyeModulesUI.renderHome();};
 $('ofFile').onchange=async ev=>{
  const file=ev.target.files&&ev.target.files[0];if(!file)return;
  const v=F.validateUpload(file.name,file.size);
  if(!v.ok){$('ofMsg').textContent=uploadError(file);return;}
  try{
   const existing=await idbAll();
   const same=existing.find(x=>x.name===file.name);
   if(!same&&!F.canAddTemplate(existing.length,tier())){
    $('ofMsg').textContent=tier()==='basic'
     ?t('🔒 وصلت لحد الأساسية: 5 نماذج محفوظة. نماذجك الحالية تبقى للفتح والتعبئة والتصدير؛ احذف قالبًا لإضافة جديد أو رقِّ للاحترافية بلا حد.','🔒 Basic limit reached: 5 saved forms. Your current forms stay openable, fillable and exportable; delete one to add another or upgrade to Professional for unlimited.')
     :t('وصلت لحد النسخة التجريبية (قالب واحد). احذف القالب الحالي أو فعّل الأساسية حتى 5 نماذج أو الاحترافية بلا حد.','Demo limit reached (one template). Delete the current template or activate Basic for up to 5 forms or Professional for unlimited.');return;}
   const data=await file.arrayBuffer();
   const rec={id:same?same.id:'OF-'+Date.now().toString(36).toUpperCase(),name:file.name,data,savedAt:today()};
   await openTemplate(rec); /* validates the docx before saving */
   await idbPut(rec);render();
  }catch(e){$('ofMsg').textContent=uploadError(file);}};
 root.querySelectorAll('[data-ofopen]').forEach(b=>b.onclick=async()=>{
  try{const all=await idbAll();const rec=all.find(x=>x.id===b.dataset.ofopen);
   if(rec)await openTemplate(rec);}catch(e){$('ofMsg').textContent=t('تعذر فتح القالب.','Could not open the template.');}});
 root.querySelectorAll('[data-ofdel]').forEach(b=>b.onclick=async()=>{
  await idbDel(b.dataset.ofdel);
  if(current&&current.id===b.dataset.ofdel)current=null;render();});
 root.querySelectorAll('[data-of]').forEach(el=>el.addEventListener('input',()=>{
  const c=$('ofComplete');if(c)c.textContent=completenessHTML();}));
 const ex=$('ofExport');if(ex)ex.onclick=exportFilled;
 wireCompleteness();
 window.scrollTo({top:0});}
function mountHome(el){if(!el)return;lang=localStorage.getItem('safety-inspection-lang')==='en'?'en':'ar';
 const div=document.createElement('div');div.className='card';
 div.innerHTML='<h2>'+t('نموذجك أنت','Your own form')+'</h2>'+
  '<div class="mod-grid"><button type="button" class="mod-tile" id="ofTile"><strong>📄 '+
  t('ارفع فورمك واملأه','Upload your form and fill it')+'</strong><span>'+
  t('فورم شركتك الثابت بصيغة Word يُرفع مرة واحدة، تُكتشف حقوله وتُعبَّأ من بيانات مشروعك، ويُصدَّر ممتلئًا بنفس تنسيقه وشعاره — والملف لا يغادر جهازك.','Your fixed company Word form is uploaded once, its fields are detected and filled from your project data, and it exports filled with its original layout and logo — the file never leaves your device.')+
  '</span></button></div>'+demoNote();
 el.appendChild(div);
 div.querySelector('#ofTile').onclick=render;}
window.HSEyeOwnFormUI={mountHome,render};
/* مدخل مباشر من قائمة ⋯ حتى لا تضيع الميزة داخل الوحدات */
(function(){const btn=document.getElementById('mOwnFormBtn');if(!btn)return;
 const label=()=>{lang=localStorage.getItem('safety-inspection-lang')==='en'?'en':'ar';
  btn.textContent='📄 '+t('نموذجك أنت — ارفع فورمك واملأه','Your own form — upload and fill it');};
 label();
 ['langAr','langEn'].forEach(id=>{const el=document.getElementById(id);
  if(el)el.addEventListener('click',()=>setTimeout(label,60));});
 btn.addEventListener('click',()=>{const m=document.getElementById('moreMenu');
  if(m)m.classList.remove('show');
  if(window.showPanel)window.showPanel('modules');render();});})();
})();
