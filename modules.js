/* HSEye v7 modules UI — separate inspections, 7 modules, documents library */
(function(){
'use strict';
const M=window.HSEyeModules, IL=window.InspectionLogic;
const LS='hseye-modules-v7';
let lang=(function(){try{const saved=localStorage.getItem('safety-inspection-lang');if(saved==='en'||saved==='ar')return saved;const q=new URLSearchParams(location.search).get('lang');if(q==='en'||q==='ar')return q;}catch(e){}return 'ar';})();
let store={}; try{store=JSON.parse(localStorage.getItem(LS)||'{}');}catch(e){store={};}
let view={kind:'home'}; // home|module|doc|inspect
const $=id=>document.getElementById(id);
const esc=s=>String(s==null?'':s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
const t=(ar,en)=>lang==='en'?en:ar;
function saveStore(){try{localStorage.setItem(LS,JSON.stringify(store));}catch(e){}}
/* Two paid plans: Basic = daily/separate inspection + own forms (5) +
   3 projects; advanced modules/documents/analytics are locked with an
   explanation, while older saved data stays readable/exportable.
   Professional (incl. legacy consultant) = everything. Demo keeps its
   existing stamped/capped trial and does not break existing data. */
const DEMO_ENTRY_LIMIT=10;
function tier(){try{const x=window.HSEyeCurrentTier?window.HSEyeCurrentTier():'demo';
 return IL&&IL.normalizeTier?IL.normalizeTier(x):(x==='basic'?'basic':(x==='pro'||x==='consultant')?'pro':'demo');}catch(e){return'demo';}}
function isDemo(){return tier()==='demo';}
function isBasic(){return tier()==='basic';}
function advancedAllowed(){return tier()==='pro';} /* link-only demo + Basic: advanced locked; full = signed code */
function downloadBlob(name,bytes,type){const a=document.createElement('a');
 a.href=URL.createObjectURL(new Blob([bytes],{type}));a.download=name;
 document.body.appendChild(a);a.click();setTimeout(()=>{URL.revokeObjectURL(a.href);a.remove();},600);}
/* Designed international form (intl-forms.js): header, column tables,
   5x5 matrix, signature boxes, chips, timeline. Plain text stays for
   share/copy; the designed document is what shows and prints. */
function brandInfo(){if(isDemo())return{name:'',logo:''};
 try{const b=JSON.parse(localStorage.getItem('hseye-brand')||'null');
  if(b)return{name:b.name||'',logo:b.logo||''};}catch(e){}return{name:'',logo:''};}
function formSpec(kind,id,data){
 const def=kind==='module'?M.moduleById(id):M.docById(id);
 const p=activeProject()||{},brand=brandInfo();
 return{lang,kind,id,def,data:data||{},project:p,
  meta:{company:brand.name||p.company||'',logoUrl:brand.logo||undefined,demo:isDemo(),
   dateISO:new Date().toISOString().slice(0,10),
   attachments:window.HSEyeAttachments?window.HSEyeAttachments.indexText(lang):''}};}
function inspectionSpec(cat,answers,actionsByIndex,site,inspector,date){
 const p=activeProject()||{},brand=brandInfo();
 return{lang,kind:'inspection',id:cat.id,
  title:t('تقرير فحص: ','Inspection report: ')+(lang==='en'?cat.nameEn:cat.name),
  project:p,inspection:{items:lang==='en'?cat.itemsEn:cat.items,answers,actions:actionsByIndex,site,inspector,date},
  meta:{company:brand.name||p.company||'',logoUrl:brand.logo||undefined,demo:isDemo(),
   dateISO:date||new Date().toISOString().slice(0,10),
   attachments:window.HSEyeAttachments?window.HSEyeAttachments.indexText(lang):''}};}
function downloadWord(spec){const F=window.HSEyeIntlForms;if(!F||!spec)return false;
 const w=F.wordBytes(spec);
 downloadBlob(w.filename,w.bytes,'application/vnd.openxmlformats-officedocument.wordprocessingml.document');return true;}
function downloadExcel(spec){const F=window.HSEyeIntlForms;if(!F||!spec||!window.HSEyeExcel)return false;
 const x=F.excelBytes(spec,window.HSEyeExcel);if(!x)return false;
 downloadBlob(x.filename,x.bytes,'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet');return true;}
function legacyEntries(onlyKey){
 const out=[];
 Object.keys(store).filter(k=>(k.indexOf('module:')===0||k.indexOf('doc:')===0||k.indexOf('inspect:')===0)&&(!onlyKey||k===onlyKey))
  .sort().forEach(k=>{(store[k]||[]).forEach((e,i)=>out.push({key:k,index:i,entry:e}));});
 return out;}
function legacyReport(item){
 const e=item.entry||{};
 if(item.key.indexOf('inspect:')===0)return (e.data&&e.data.report)||e.title||'';
 const kind=item.key.split(':')[0],id=item.key.slice(kind.length+1);
 const body=kind==='module'?M.buildModuleReport(id,e.data||{},lang,{savedAt:e.savedAt||''})
  :M.buildDocReport(id,e.data||{},lang,{savedAt:e.savedAt||''});
 return body||e.title||'';}
function exportLegacyAll(){
 const excluded=['safety-inspection-gemini','hseye-pin-lock','hseye-device-salt','hseye-ref','hseye-licence','hseye-account-session-v1'];
 const data={exportedAt:new Date().toISOString(),plan:tier(),note:'Older HSEye data export — read/export only on Basic; nothing was deleted.',stores:{}};
 try{Object.keys(localStorage).filter(k=>/^(hseye-|safety-inspection-)/.test(k)&&excluded.indexOf(k)<0&&!/session|token|password|passwd|secret|api[-_]?key|gemini|pin-lock/i.test(k)).sort()
  .forEach(k=>{const v=localStorage.getItem(k);try{data.stores[k]=JSON.parse(v);}catch(e){data.stores[k]=v;}});}catch(e){}
 const rows=[[t('المخزن','Store'),t('الجزء','Part'),t('البيانات','Data')]];
 Object.keys(data.stores).sort().forEach(k=>{const v=typeof data.stores[k]==='string'?data.stores[k]:JSON.stringify(data.stores[k]);
  const parts=v.match(/[\s\S]{1,30000}/g)||[''];parts.forEach((part,i)=>rows.push([k,i+1+'/'+parts.length,part]));});
 downloadBlob('hseye-legacy-data-export.xlsx',window.HSEyeExcel.workbookFromRows(rows,t('بيانات قديمة','Older data'),lang!=='en'),'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet');}
function lockedHTML(onlyKey){
 const items=legacyEntries(onlyKey);
 let h='<div class="card"><h2>🔒 '+t('الوحدات المتقدمة والتحليلات — الاحترافية','Advanced modules and analytics — Professional')+'</h2>'+
  '<p class="tagline">'+(isDemo()
   ? t('أنت على التجريبية المحدودة: الفحص اليومي والفحص المنفصل والكاميرا والإجراءات وتقرير مختوم بحد 10 سجلات ومشروع واحد. تقييم المخاطر وJSA والتصاريح والخطط ومكتبة المستندات وباقي الوحدات المتقدمة والتحليلات والذكاء الاصطناعي مقفولة حتى تدخل كود تفعيل موقّع خاص بك — الرابط وحده لا يفتح النسخة الكاملة.',
       'You are on the limited demo: daily and separate inspection, camera, actions and a stamped report, up to 10 records and one project. Risk assessment, JSA, permits, plans, the documents library, other advanced modules, analytics and AI stay locked until you enter your own signed activation code — the link alone never opens the full version.')
   : t('الأساسية تشمل الفحص اليومي والفحص المنفصل لكل مجال واسمك وشعارك وتوقيعك ونماذجك حتى 5 و3 مشروعات. تقييم المخاطر وJSA والتصاريح والخطط ومكتبة المستندات وباقي الوحدات المتقدمة والتحليلات والذكاء الاصطناعي في الاحترافية.',
   'Basic includes daily and separate field inspection, your name/logo/signature, up to 5 own forms and 3 projects. Risk assessment, JSA, permits, plans, the documents library, other advanced modules, analytics and AI are in Professional.'))+'</p>'+
  '<p class="note">'+t('بياناتك القديمة محفوظة كما هي — لم يُحذف شيء. يمكنك قراءتها وتصديرها هنا، والترقية تفتح التحرير وكل الوحدات دون حذف أي بيانات.',
   'Your older data is kept exactly as it is — nothing was deleted. Read and export it here; upgrading opens editing and every module without deleting any data.')+'</p>'+
  '<div class="row"><button type="button" id="planUpgradeBtn">'+(isDemo()?t('إدخال كود التفعيل','Enter activation code'):t('الترقية إلى الاحترافية','Upgrade to Professional'))+'</button>'+
  '<button type="button" class="alt" id="legacyExportAll">'+t('تصدير كل بياناتي القديمة','Export all my older data')+'</button></div>'+
  '<h3>'+t('بيانات قديمة للقراءة والتصدير','Older data — read and export')+' ('+items.length+')</h3>';
 if(!items.length)h+='<p class="note">'+t('لا محفوظات قديمة في الوحدات المتقدمة على هذا الجهاز.','No older advanced-module records on this device.')+'</p>';
 items.forEach((item,n)=>{h+='<div class="rec-card"><p><strong>'+esc(item.entry.title||item.key)+'</strong></p>'+
  '<p class="meta">'+esc(item.key)+' · '+esc(item.entry.savedAt||'')+'</p>'+
  '<div class="row"><button type="button" class="small alt" data-legacy-read="'+n+'">'+t('قراءة','Read')+'</button>'+

  '<button type="button" class="small alt" data-legacy-word="'+n+'">Word</button>'+
  '<button type="button" class="small alt" data-legacy-excel="'+n+'">Excel</button></div>'+
  '<div id="legacyDoc'+n+'" style="display:none"></div>'+
  '<pre id="legacyPre'+n+'" style="display:none;white-space:pre-wrap"></pre></div>';});
 return h+'</div>';}
function wireLocked(onlyKey){
 const up=$('planUpgradeBtn');if(up)up.onclick=()=>{
  if(window.HSEyeGoUpgrade)window.HSEyeGoUpgrade();
  else if(window.showPanel)window.showPanel('licence');};
 const all=$('legacyExportAll');if(all)all.onclick=exportLegacyAll;
 const items=legacyEntries(onlyKey);
 const legacySpec=item=>{const e=item.entry||{};
  if(item.key.indexOf('inspect:')===0){const cat=IL.CATEGORIES.find(c=>c.id===item.key.slice(8));
   if(!cat)return null;const d=restoreInspectionData(e);
   return inspectionSpec(cat,d.answers,d.actions,d.site,d.inspector,d.date);}
  const kind=item.key.split(':')[0],id=item.key.slice(kind.length+1);
  return formSpec(kind,id,e.data||{});};
 document.querySelectorAll('[data-legacy-read]').forEach(b=>b.onclick=()=>{
  const item=items[+b.dataset.legacyRead];
  const pre=$('legacyPre'+b.dataset.legacyRead),doc=$('legacyDoc'+b.dataset.legacyRead);
  if(!pre)return;pre.textContent=legacyReport(item);
  const spec=legacySpec(item);
  if(doc&&spec&&window.HSEyeIntlForms){doc.innerHTML=window.HSEyeIntlForms.render(spec);
   doc.style.display='block';pre.style.display='none';}
  else pre.style.display='block';});
 document.querySelectorAll('[data-legacy-word]').forEach(b=>b.onclick=()=>downloadWord(legacySpec(items[+b.dataset.legacyWord])));
 document.querySelectorAll('[data-legacy-excel]').forEach(b=>b.onclick=()=>downloadExcel(legacySpec(items[+b.dataset.legacyExcel])));
}
function savedEntryCount(){return Object.keys(store).filter(k=>k.indexOf('module:')===0||k.indexOf('doc:')===0).reduce((n,k)=>n+(Array.isArray(store[k])?store[k].length:0),0);}
function demoLimitReached(){return isDemo()&&savedEntryCount()>=DEMO_ENTRY_LIMIT;}
function demoStampText(){return isDemo()?'\n\n'+t('نسخة تجريبية — HSEye Demo','Demo version — HSEye Demo'):'';}

function projects(){return store.projects||[];}
function activeProject(){return projects().find(p=>p.id===store.activeProjectId)||projects()[0]||null;}
function projectHeader(lang2){const p=activeProject();if(!p)return '';
 const en=lang2==='en';const L=[];
 const add=(ar,en2,v)=>{if(v)L.push((en?en2:ar)+': '+v);};
 add('المشروع','Project',p.name);add('الشركة','Company',p.company);add('الموقع','Location',p.location);
 add('المقاول','Contractor',p.contractor);add('مدير المشروع','Project manager',p.pm);
 add('مدير السلامة','Safety manager',p.safetyManager);add('عدد العمال','Workers',p.workers);
 add('نوع الأعمال','Work type',p.workType);add('نمط الدولة','Country pattern',p.country);add('أرقام الطوارئ','Emergency numbers',p.emergency);
 return L.join('\n');}
function autofill(def,data){data=Object.assign({},data||{});const p=activeProject();if(!p)return data;
 const map={site:p.name||p.location,location:p.location,responsible:p.safetyManager,assessor:p.safetyManager,
  coordinator:p.safetyManager,contacts:p.emergency,team:p.workType,jurisdiction:p.country||'all',contractor:p.contractor,contractorName:p.contractor};
 def.fields.forEach(f=>{if(!data[f.id]&&map[f.id])data[f.id]=map[f.id];});
 return data;}
function instantGenerate(){
 if(!advancedAllowed())return 0; /* advanced document generation is Professional-code only */
 const p=activeProject();if(!p||!p.name)return 0;let n=0;
 const stamp=new Date().toLocaleString(lang==='en'?'en-GB':'ar-EG');
 M.generateAll(p,lang).forEach(g=>{
  if(demoLimitReached())return;
  const def=g.kind==='module'?M.moduleById(g.id):M.docById(g.id);
  const key=g.kind+':'+g.id;const list=entries(key);
  list.unshift({title:def.title[lang]+' — '+p.name,savedAt:stamp,data:g.data});
  store[key]=list.slice(0,50);n++;});
 saveStore();return n;}

function entries(key){return store[key]||[];}
/* Edit-in-place: saving while editing replaces the SAME saved entry
   (count unchanged, nothing deleted); only a brand-new entry is added. */
function upsertSaved(list,entry,editIndex){
 const next=(list||[]).slice();
 if(editIndex!=null&&Number.isInteger(editIndex)&&editIndex>=0&&editIndex<next.length){
  next[editIndex]=entry;return{list:next,index:editIndex,created:false};}
 next.unshift(entry);return{list:next,index:0,created:true};}
function inspectionData(site,inspector,date,answers,actions,report){
 return{site:site||'',inspector:inspector||'',date:date||'',
  answers:Object.assign({},answers||{}),
  actions:JSON.parse(JSON.stringify(actions||{})),report:report||''};}
/* Older saved inspections hold only {answers,report}; restore those too,
   with empty site/inspector/date/actions, never dropping the record. */
function restoreInspectionData(entry){
 const d=(entry&&entry.data)||{};
 const actions={};
 if(Array.isArray(d.actions))d.actions.forEach((a,i)=>{if(a)actions[i]={action:a.action||'',owner:a.owner||'',due:a.due||''};});
 else Object.keys(d.actions||{}).forEach(i=>{const a=d.actions[i]||{};
  actions[i]={action:a.action||'',owner:a.owner||'',due:a.due||''};});
 return inspectionData(d.site,d.inspector,d.date,d.answers,actions,d.report);}
function fieldHTML(f,prefix,val){
 const id=prefix+'-'+f.id, lab=f.label[lang];
 if(f.type==='hidden')return '<input id="'+id+'" data-f="'+f.id+'" type="hidden" value="'+esc(val||'')+'">';
 let input='';
 if(f.type==='textarea')input='<textarea id="'+id+'" data-f="'+f.id+'" rows="2">'+esc(val||'')+'</textarea>';
 else if(f.type==='select')input='<select id="'+id+'" data-f="'+f.id+'">'+f.options.map(o=>'<option value="'+o.v+'"'+(val===o.v?' selected':'')+'>'+esc(o.label[lang])+'</option>').join('')+'</select>';
 else if(f.type==='score')input='<select id="'+id+'" data-f="'+f.id+'"><option value="">—</option>'+[1,2,3,4,5].map(n=>'<option'+(String(val)===String(n)?' selected':'')+'>'+n+'</option>').join('')+'</select>';
 else input='<input id="'+id+'" data-f="'+f.id+'" type="'+(f.type||'text')+'" value="'+esc(val||'')+'">';
 return '<label for="'+id+'">'+esc(lab)+'</label>'+input;
}
function collectForm(def,root){
 const data={};
 def.fields.forEach(f=>{const el=root.querySelector('[data-f="'+f.id+'"]');data[f.id]=el?el.value:'';});
 (def.groups||[]).forEach(g=>{data[g.id]=[];
  root.querySelectorAll('[data-group="'+g.id+'"] .mod-row').forEach(row=>{const r={};
   g.fields.forEach(f=>{const el=row.querySelector('[data-f="'+f.id+'"]');r[f.id]=el?el.value:'';});
   if(Object.values(r).some(v=>String(v).trim()!==''))data[g.id].push(r);});});
 return data;
}
function formHTML(def,data){
 data=data||{};let h=def.fields.map(f=>fieldHTML(f,'mf',data[f.id])).join('');
 (def.groups||[]).forEach(g=>{
  h+='<h3>'+esc(g.label[lang])+'</h3><div data-group="'+g.id+'">';
  const rows=(data[g.id]&&data[g.id].length)?data[g.id]:[{}];
  rows.forEach((r,i)=>{h+='<div class="mod-row card" style="background:#f7fbf9">'+g.fields.map(f=>fieldHTML(f,'g-'+g.id+'-'+i,r[f.id])).join('')+'</div>';});
  h+='</div><div class="row"><button type="button" class="small alt" data-addrow="'+g.id+'">+ '+t('إضافة بند','Add item')+'</button></div>';
 });
 return h;
}
function reportActionsHTML(editing){return '<div class="row"><button type="button" id="modSave">'+(editing?t('حفظ التعديل','Save changes'):t('حفظ','Save'))+'</button>'+
 '<button type="button" class="alt" id="modNew"'+(editing?'':' style="display:none"')+'>'+t('جديد فارغ','New blank')+'</button>'+
 '<button type="button" class="alt" id="modReportBtn">'+t('التقرير','Report')+'</button>'+
 '<button type="button" class="alt" id="modFollow">'+t('إرسال الإجراءات للمتابعة','Send actions to follow-up')+'</button></div>'+
 '<div id="modMsg" class="note" role="status"></div><div id="modFormDoc" style="display:none"></div>'+
 '<pre id="modReport" style="display:none"></pre>'+
 '<div class="row" id="modReportBtns" style="display:none"><button type="button" class="small" id="modPrint">'+t('طباعة / PDF','Print / PDF')+'</button>'+
 '<button type="button" class="small alt" id="modWord">'+t('تنزيل Word','Download Word')+'</button>'+
 '<button type="button" class="small alt" id="modExcel">'+t('تنزيل Excel','Download Excel')+'</button>'+
 '<button type="button" class="small alt" id="modShare">'+t('مشاركة ملف Word','Share Word file')+'</button>'+
'</div>';}
function wireReport(getReport,getActions,getSpec){
 let lastSpec=null;
 const show=()=>{const r=getReport()+(window.HSEyeAttachments?window.HSEyeAttachments.indexText(lang):'')+demoStampText();
  const pre=$('modReport'),doc=$('modFormDoc');pre.textContent=r;
  lastSpec=getSpec?getSpec():null;
  /* Tap-edited designed preview (editable-everywhere.js): never re-render
     over the engineer's edits — printDesigned prints that edited DOM.
     The text report and Word/Excel spec above still refresh from fields. */
  const editedPreview=doc&&doc.querySelector?doc.querySelector('.ifx[data-hseye-edited="1"]'):null;
  if(editedPreview){doc.style.display='block';pre.style.display='none';}
  else if(doc&&lastSpec&&window.HSEyeIntlForms){doc.innerHTML=window.HSEyeIntlForms.render(lastSpec);
   doc.style.display='block';pre.style.display='none';}
  else if(doc){/* fallback: text inside the printable container, never a blank print */
   doc.innerHTML='<pre style="white-space:pre-wrap;font-family:inherit">'+esc(r)+'</pre>';
   doc.style.display='block';pre.style.display='none';}
  else pre.style.display='block';
  $('modReportBtns').style.display='flex';return r;};
 const wordBtn=$('modWord');if(wordBtn)wordBtn.onclick=()=>{show();
  if(!downloadWord(lastSpec))$('modMsg').textContent=t('تعذر إنشاء ملف Word على هذا الجهاز.','Could not create the Word file on this device.');};
 const excelBtn=$('modExcel');if(excelBtn)excelBtn.onclick=()=>{show();
  if(!downloadExcel(lastSpec))$('modMsg').textContent=t('تعذر إنشاء ملف Excel على هذا الجهاز.','Could not create the Excel file on this device.');};
 $('modReportBtn').onclick=show;
 $('modPrint').onclick=()=>{show();
  if(lastSpec&&window.HSEyeIntlForms)window.HSEyeIntlForms.printDesigned(lastSpec);
  else{document.body.classList.remove('print-report');
   document.body.classList.add('print-module');window.print();}};
 $('modShare').onclick=async()=>{show();
  const res=lastSpec&&window.HSEyeIntlForms?await window.HSEyeIntlForms.shareDesigned(lastSpec):'none';
  $('modMsg').textContent=res==='downloaded'
   ?t('جهازك لا يدعم مشاركة الملفات مباشرة، فنزل ملف Word المصمم — أرفقه في واتساب.','Direct file sharing is unavailable, so the designed Word file was downloaded — attach it in WhatsApp.')
   :res==='shared'?t('تمت مشاركة ملف Word المصمم.','Designed Word file shared.'):$('modMsg').textContent;};
 $('modFollow').onclick=()=>{
  const acts=getActions?getActions():[];
  if(!acts.length){$('modMsg').textContent=t('لا إجراءات بمسؤول/موعد لإرسالها.','No actions to send.');return;}
  try{const raw=JSON.parse(localStorage.getItem('safety-inspection-v2')||'{}');
   raw.records=raw.records||[];
   acts.forEach(a=>{const due=a.due?new Date(a.due+'T23:59:59').toISOString():null;
    raw.records.push({id:'rec-mod-'+Date.now()+'-'+Math.floor(Math.random()*1e6),kind:'observation',type:'ملاحظة',
     description:a.description,severity:'متوسطة',itemKey:null,itemText:null,itemTextEn:null,category:null,categoryEn:null,
     owner:a.owner||'',frameId:null,frameHash:null,source:'manual',createdAt:new Date().toISOString(),dueAt:due,
     status:'مفتوحة',escalated:false,closedAt:null,afterFrameId:null,afterFrameHash:null});});
   localStorage.setItem('safety-inspection-v2',JSON.stringify(raw));
   $('modMsg').textContent=t('اتضافت '+acts.length+' إجراء لشاشة الإجراءات — افتحها بعد إعادة فتح البرنامج أو تحديث الصفحة.',
     acts.length+' action(s) added to Actions — reopen or refresh to see them.');
  }catch(e){$('modMsg').textContent=t('تعذر الإرسال للمتابعة.','Could not send to follow-up.');}
 };
}
function wireAddRows(def){
 document.querySelectorAll('[data-addrow]').forEach(btn=>btn.onclick=()=>{
  const g=def.groups.find(x=>x.id===btn.dataset.addrow);
  const wrap=document.querySelector('[data-group="'+g.id+'"]');
  const div=document.createElement('div');div.className='mod-row card';div.style.background='#f7fbf9';
  div.innerHTML=g.fields.map(f=>fieldHTML(f,'g-'+g.id+'-'+Date.now(),'' )).join('');
  wrap.appendChild(div);});
}
function savedListHTML(key,listOverride){
 const list=listOverride||entries(key);if(!list.length)return '';
 return '<h3>'+t('المحفوظ على الجهاز','Saved on device')+' ('+list.length+')</h3>'+list.map((e,i)=>
  '<div class="rec-card"><p><strong>'+esc(e.title||e.savedAt)+'</strong></p><p class="meta">'+esc(e.savedAt)+
  (e.updatedAt?' · '+t('آخر تعديل: ','Last edited: ')+esc(e.updatedAt):'')+'</p>'+
  '<div class="row"><button type="button" class="small alt" data-open="'+i+'">✏️ '+t('تعديل','Edit')+'</button>'+
  '<button type="button" class="small danger2" data-del="'+i+'">'+t('حذف','Delete')+'</button></div></div>').join('');
}
function editingBannerHTML(entry){
 if(!entry)return '';
 return '<p class="note">✏️ '+t('أنت تعدّل محفوظة: ','You are editing a saved record: ')+
  esc(entry.title||entry.savedAt||'')+' — '+
  t('حفظ التعديل يحدّثها في مكانها بدون نسخة جديدة.','Save changes updates it in place, with no duplicate.')+'</p>';}
function renderHome(){
 view={kind:'home'};const root=$('modulesRoot');
 let h='<div class="card"><h2>'+t('وحدات السلامة والمستندات','Safety modules and documents')+'</h2>'+
  '<p class="tagline">'+t('كل شغل قسم السلامة في مكان واحد: فحص منفصل لكل مجال، تقييم مخاطر، تصاريح، خطط، ومكتبة مستندات. الحفظ على جهازك.',
   'All safety-department work in one place: separate inspection per field, risk, permits, plans and a documents library. Saved on your device.')+'</p></div>';

 h+='<div id="ownFormHome"></div>';
 h+='<div class="card"><h2>'+t('بيانات المشروع','Project details')+'</h2>';
 const ap=activeProject();
 if(projects().length){h+='<label>'+t('المشروع الحالي','Current project')+'</label><select id="projSelect">'+
  projects().map(p=>'<option value="'+p.id+'"'+(ap&&p.id===ap.id?' selected':'')+'>'+esc(p.name)+'</option>').join('')+'</select>';}
 const pf=[['name',t('اسم المشروع','Project name')],['company',t('الشركة','Company')],['location',t('الموقع','Location')],
  ['contractor',t('المقاول','Contractor')],['pm',t('مدير المشروع','Project manager')],['safetyManager',t('مدير السلامة','Safety manager')],
  ['workers',t('عدد العمال','Number of workers')],['workType',t('نوع الأعمال','Work type')],['emergency',t('أرقام الطوارئ','Emergency numbers')]];
 pf.forEach(f=>{h+='<label>'+f[1]+'</label><input data-proj="'+f[0]+'" value="'+esc(ap?ap[f[0]]||'':'')+'">';});
 h+='<label>'+t('نوع المشروع','Project type')+'</label><select data-proj="type"><option value="">'+t('اختر النوع','Choose type')+'</option>'+
  M.PROJECT_TYPES.map(x=>'<option value="'+x.id+'"'+(ap&&ap.type===x.id?' selected':'')+'>'+esc(x.label[lang])+'</option>').join('')+'</select>';
 h+='<label>'+t('نمط الدولة للمستندات','Country pattern for documents')+'</label><select data-proj="country">'+
  M.JURISDICTIONS.map(o=>'<option value="'+o.v+'"'+(((ap&&ap.country)||'all')===o.v?' selected':'')+'>'+esc(o.label[lang])+'</option>').join('')+'</select>'+
  '<p class="note">'+t('كل مستند وتصريح يطلع بنمط الدولة دي: مراجع سعودية أو مصرية أو عالمية، وعند الاختلاف يطبق الأشد.','Every document and permit follows this country pattern: Saudi, Egyptian or global references; where they differ, the strictest applies.')+'</p>';
 const ptype=ap?ap.type:null;const relBadge=t('مناسب لمشروعك','For your project');
 h+='<div class="row"><button type="button" id="projSave">'+t('حفظ بيانات المشروع','Save project details')+'</button>'+
  '<button type="button" class="alt" id="projNew">'+t('مشروع جديد','New project')+'</button>'+
  '<button type="button" class="alt" id="projGenerate">'+t('توليد فوري للمستندات','Instantly generate documents')+'</button></div>'+
  '<p class="note" id="projMsg">'+t('ادخل البيانات الرئيسية بس: اسم المشروع ونوعه ومدير السلامة، واضغط توليد فوري فيطلع لك 10 مستندات كاملة جاهزة للمراجعة والتعديل.',
   'Enter at least the project name; details auto-fill every document and report.')+'</p>'+
  (isBasic()?'<p class="note">'+t('الأساسية: حتى 3 مشروعات محفوظة ('+projects().length+'/3). مشروعاتك القديمة فوق الحد تبقى ظاهرة وقابلة للاختيار والتصدير، وإضافة مشروع جديد فوق 3 تحتاج الترقية للاحترافية. التوليد الفوري للمستندات المتقدمة احترافي.',
   'Basic: up to 3 saved projects ('+projects().length+'/3). Older projects above the limit stay visible, selectable and exportable; adding a new project above 3 needs Professional. Instant advanced-document generation is Professional.')+'</p>':'')+'</div>';
 h+='<div class="card"><h2>'+t('فحص منفصل لكل مجال','Separate inspection per field')+'</h2><div class="mod-grid">';
 const totalItems=IL.TOTAL_ITEMS||IL.CATEGORIES.reduce((n,c)=>n+c.items.length,0);
 h+='<button type="button" class="mod-tile" data-insp="all"><strong>'+t('فحص شامل','Full inspection')+'</strong><span>'+totalItems+' '+t('بندًا','items')+'</span></button>';
 M.sortRelevant(IL.CATEGORIES,ptype,'cat').forEach(c=>{const rel=ptype&&M.projectTypeById(ptype).categories.includes(c.id);h+='<button type="button" class="mod-tile" data-insp="'+c.id+'"><strong>'+esc(lang==='en'?c.nameEn:c.name)+(rel?' ★':'')+'</strong><span>'+c.items.length+' '+t('بندًا فقط','items only')+(rel?' · '+relBadge:'')+'</span></button>';});
 h+='</div></div>';
 if(!advancedAllowed()){h+=lockedHTML()+'<div id="extrasHome"></div>';}
 else{
 h+='<div class="card" style="border:2px solid #22c55e;background:#f0fdf4"><h2>🗣 '+t('حديث سلامة قصير قبل الوردية','Toolbox talk — pre-shift safety meeting')+'</h2>'+
  '<p class="tagline">'+t('24 موضوعًا جاهزًا بحزمة يوم: نقاط خمس دقائق وسؤال للفريق وحضور وتوقيع وإقرار فهم وربط بملاحظة الموقع، داخل مستند E7 بلا حذف أي شيء.','24 ready topics with a daily pack: five-minute points, a team question, attendance, signatures, understanding confirmation and a linked site observation, inside document E7 with nothing deleted.')+'</p>'+
  '<div class="row"><button type="button" data-doc="E7">'+t('افتح حديث اليوم E7','Open today talk E7')+'</button></div></div>';
 h+='<div class="card"><h2>'+t('الوحدات','Modules')+'</h2><div class="mod-grid">';
 M.sortRelevant(M.MODULES,ptype,'mod').forEach(m=>{const rel=ptype&&M.projectTypeById(ptype).modules.includes(m.id);h+='<button type="button" class="mod-tile" data-mod="'+m.id+'"><strong>'+m.icon+' '+esc(m.title[lang])+(rel?' ★':'')+'</strong><span>'+esc(m.desc[lang])+(rel?' · '+relBadge:'')+'</span></button>';});
 h+='</div></div>';
 h+='<div id="extrasHome"></div>';
 h+='<div class="card"><h2>'+t('مكتبة مستندات قسم السلامة','Safety documents library')+'</h2>';
 M.DOC_GROUPS.forEach(g=>{h+='<h3>'+esc(g.label[lang])+'</h3><div class="mod-grid">';
  M.sortRelevant(M.DOCUMENTS.filter(d=>d.group===g.id),ptype,'doc').forEach(d=>{const rel=ptype&&M.projectTypeById(ptype).docs.includes(d.id);h+='<button type="button" class="mod-tile" data-doc="'+d.id+'"><strong>'+d.id+' — '+esc(d.title[lang])+(rel?' ★':'')+'</strong>'+(rel?'<span>'+relBadge+'</span>':'')+'</button>';});
  h+='</div>';});
 h+='</div>';}
 root.innerHTML=h;
 if(!advancedAllowed())wireLocked();

 const ps=$('projSelect');if(ps)ps.onchange=()=>{store.activeProjectId=ps.value;saveStore();renderHome();};
 const collectProj=()=>{const o={};document.querySelectorAll('[data-proj]').forEach(el=>o[el.dataset.proj]=el.value.trim());return o;};
 $('projSave').onclick=()=>{const o=collectProj();
  if(!o.name){$('projMsg').textContent=t('اكتب اسم المشروع أولًا.','Enter the project name first.');return;}
  let list=projects();let cur=activeProject();
  const editingExisting=!!(cur&&(cur.name===o.name||store._projEditing));
  const projLimit=isDemo()?1:(isBasic()?3:null);
  if(!editingExisting&&projLimit!=null&&list.length>=projLimit){
   $('projMsg').textContent=isDemo()
    ?t('🔒 التجريبية مشروع واحد فقط. فعّل كودك لإضافة مشروعات.','🔒 Demo allows one project only. Activate your code to add projects.')
    :t('🔒 وصلت لحد الأساسية: 3 مشروعات. مشروعاتك الحالية والقديمة تبقى للاختيار والقراءة والتصدير؛ رقِّ للاحترافية لإضافة مشروعات بلا حد.','🔒 Basic limit reached: 3 projects. Your current and older projects stay selectable, readable and exportable; upgrade to Professional for unlimited projects.');return;}
  if(cur&&cur.name===o.name){Object.assign(cur,o);}
  else if(cur&&store._projEditing){Object.assign(cur,o);}
  else{cur=Object.assign({id:'proj-'+Date.now()},o);list.push(cur);}
  store.projects=list;store.activeProjectId=cur.id;saveStore();renderHome();};
 $('projNew').onclick=()=>{store.activeProjectId=null;store._projEditing=false;
  document.querySelectorAll('[data-proj]').forEach(el=>el.value='');
  const sel=$('projSelect');if(sel)sel.value='';
  $('projMsg').textContent=t('اكتب بيانات المشروع الجديد واضغط حفظ.','Enter the new project details and save.');};
 $('projGenerate').onclick=()=>{if(!advancedAllowed()){$('projMsg').textContent=t('🔒 التوليد الفوري للمستندات المتقدمة متاح في الاحترافية. فحصك اليومي ونماذجك ومشروعاتك وبياناتك القديمة كما هي للقراءة والتصدير.','🔒 Instant advanced-document generation is available in Professional. Your daily inspection, forms, projects and older data stay readable/exportable.');return;}
  if(demoLimitReached()){$('projMsg').textContent=t('وصلت لحد النسخة التجريبية (10 محفوظات). فعّل اشتراكك للتوليد بلا حد.','Demo limit reached (10 saved entries). Activate a subscription for unlimited generation.');return;}const o=collectProj();
  if(o.name){let list=projects();let cur=list.find(p=>p.name===o.name);
   if(!cur){cur=Object.assign({id:'proj-'+Date.now()},o);list.push(cur);}else Object.assign(cur,o);
   store.projects=list;store.activeProjectId=cur.id;saveStore();}
  const n=instantGenerate();
  $('projMsg').textContent=n?t('اتولدت '+n+' مستندات جاهزة للطباعة والمشاركة ومحفوظة في وحداتها ومكتبة المستندات.',
   n+' documents generated, ready to print/share and saved in their modules/library.')
   :t('اكتب اسم المشروع أولًا.','Enter the project name first.');};
 if(window.HSEyeOwnFormUI)window.HSEyeOwnFormUI.mountHome($('ownFormHome'));
 if(advancedAllowed()){
  if(window.HSEyeExtras)window.HSEyeExtras.mountHome($('extrasHome'));
  if(window.HSEyeConsultantUI)window.HSEyeConsultantUI.mountHome($('extrasHome'));
  if(window.HSEyeCriticalControlsUI)window.HSEyeCriticalControlsUI.mountHome($('extrasHome'));
  if(window.HSEyeFitnessReadinessUI)window.HSEyeFitnessReadinessUI.mountHome($('extrasHome'));
  if(window.HSEyeCompanyManualUI)window.HSEyeCompanyManualUI.mountHome($('extrasHome'));
  if(window.HSEyeSaudiObligationsUI)window.HSEyeSaudiObligationsUI.mountHome($('extrasHome'));
  if(window.HSEyeSafeHoursUI)window.HSEyeSafeHoursUI.mountHome($('extrasHome'));
  if(window.HSEyeCompetencyUI)window.HSEyeCompetencyUI.mountHome($('extrasHome'));
  if(window.HSEyePPEUI)window.HSEyePPEUI.mountHome($('extrasHome'));
  if(window.HSEyeWellnessUI)window.HSEyeWellnessUI.mountHome($('extrasHome'));
  if(window.HSEyeHazardReferenceUI)window.HSEyeHazardReferenceUI.mountHome($('extrasHome'));
  if(window.HSEyeHelmetPPEUI)window.HSEyeHelmetPPEUI.mountHome($('extrasHome'));
  if(window.HSEyePhotoDraftUI)window.HSEyePhotoDraftUI.mountHome($('extrasHome'));
  if(window.HSEyeCapaBoardUI)window.HSEyeCapaBoardUI.mountHome($('extrasHome'));
  if(window.HSEyeKnownDefectUI)window.HSEyeKnownDefectUI.mountHome($('extrasHome'));
  if(window.HSEyeOutsideHoardingUI)window.HSEyeOutsideHoardingUI.mountHome($('extrasHome'));
  if(window.HSEyeChangeGateUI)window.HSEyeChangeGateUI.mountHome($('extrasHome'));
  if(window.HSEyeRiskAssessmentUI)window.HSEyeRiskAssessmentUI.mountHome($('extrasHome'));
 }
 /* Continuity stays for every plan: encrypted backup/export, reminders and
    the device register. Its weekly analytics + Excel import lock on Basic. */
 if(window.HSEyePhaseZeroUI)window.HSEyePhaseZeroUI.mountHome($('extrasHome'));
 root.querySelectorAll('[data-mod]').forEach(b=>b.onclick=()=>renderForm('module',b.dataset.mod));
 root.querySelectorAll('[data-doc]').forEach(b=>b.onclick=()=>renderForm('doc',b.dataset.doc));
 root.querySelectorAll('[data-insp]').forEach(b=>b.onclick=()=>{
  if(b.dataset.insp==='all'){if(window.showPanel)window.showPanel('inspect');}
  else renderInspection(b.dataset.insp);});
}
function renderForm(kind,id,data,editIndex){
 view={kind,id,editIndex:editIndex==null?null:editIndex};
 if(!advancedAllowed()){const root=$('modulesRoot');
  root.innerHTML='<div class="card"><div class="row" style="margin:0 0 8px"><button type="button" class="small alt" id="modBack">← '+t('رجوع','Back')+'</button></div></div>'+lockedHTML(kind+':'+id);
  $('modBack').onclick=renderHome;wireLocked(kind+':'+id);window.scrollTo({top:0});return;}
 const def=kind==='module'?M.moduleById(id):M.docById(id);
 const root=$('modulesRoot');const key=kind+':'+id;
 let curEdit=(editIndex!=null&&entries(key)[editIndex])?editIndex:null;
 root.innerHTML='<div class="card"><div class="row" style="margin:0 0 8px"><button type="button" class="small alt" id="modBack">← '+t('رجوع','Back')+'</button></div>'+
  '<h2>'+esc((kind==='doc'?id+' — ':'')+def.title[lang])+'</h2>'+editingBannerHTML(curEdit!=null?entries(key)[curEdit]:null)+
  '<div class="row"><button type="button" id="modGenerate">✨ '+t('أكمل تلقائيًا من كلمات قليلة','Auto-complete from a few words')+'</button></div>'+
  '<p class="note">'+t('اكتب نوع العمل أو الخطر بكلمات قليلة بس واضغط الإكمال التلقائي: البرنامج يقترح الأسباب ومن يتضرر والضوابط ومهمات الوقاية والمسؤول والموعد والاحتمالية والشدة ونسبة الخطر ٪ ويكمل باقي الخانات، وكلها قابلة للتعديل. المقترحات تحتاج تأكيدك الميداني، ولا قياسات أو حدود مخترعة.','Type only the work type or hazard in a few words and tap auto-complete: the app suggests causes, who may be harmed, controls, PPE, owner, due date, likelihood, severity and risk % and fills the rest; all editable. Suggestions need your on-site confirmation; no invented readings or limits.')+'</p>'+(def.desc?'<p class="tagline">'+esc(def.desc[lang])+'</p>':'')+(def.refs?'<p class="note">'+esc(def.refs[lang])+'</p>':'')+
  (kind==='doc'&&id==='E7'?'<div id="tbPanel"></div>':'')+
  '<form id="modForm">'+formHTML(def,curEdit!=null?(kind==='doc'&&M.normalizeDocData?M.normalizeDocData(def,data):data):autofill(def,kind==='doc'&&M.normalizeDocData?M.normalizeDocData(def,data):data))+'</form>'+reportActionsHTML(curEdit!=null)+
  '<div id="modSaved">'+savedListHTML(key)+'</div></div>';
 $('modBack').onclick=renderHome;wireAddRows(def);
 if(kind==='doc'&&id==='E7'&&window.HSEyeToolboxTalkUI){
  window.HSEyeToolboxTalkUI.mount($('tbPanel'),{lang,
   collect:()=>collectForm(def,$('modForm')),
   applyData:d=>{renderForm(kind,id,d,curEdit);},
   setField:(fid,v)=>{const el=document.querySelector('#modForm [data-f="'+fid+'"]');if(el)el.value=v;},
   msg:m=>{const el=$('modMsg');if(el)el.textContent=m;},
   recentTopicIds:()=>entries(key).map(e=>e.data&&e.data.topicId).filter(Boolean)});}
 if(kind==='module'&&id==='ptw'&&window.HSEyeExtras){const g=document.createElement('div');$('modForm').appendChild(g);window.HSEyeExtras.mountPtwGate(g);}
 $('modGenerate').onclick=()=>{const cur=collectForm(def,$('modForm'));const proj=activeProject()||{};
  const base=kind==='module'?M.generateModuleData(id,proj,cur,lang):M.generateDocData(id,proj,cur,lang);
  let gen=base;const AC=window.HSEyeAutoComplete;
  if(AC){const auto=kind==='module'?AC.completeModule(id,cur,proj,lang):AC.completeDoc(id,cur,proj,lang);
   gen=Object.assign({},base,auto);
   /* keep generated rows when auto has none; auto rows win when present */
   ['hazards','steps','rows','scenarios','routes','actions','kpis','rigging'].forEach(k=>{
     if(!(auto[k]&&auto[k].length)&&base[k])gen[k]=base[k];});
   /* engineer-typed text always wins */
   Object.keys(cur).forEach(k=>{if(cur[k]&&typeof cur[k]==='string'&&cur[k].trim())gen[k]=cur[k];});}
  renderForm(kind,id,gen,curEdit);
  const msg=$('modMsg');if(msg)msg.textContent=t('اتولد المستند كاملًا من بياناتك — راجع وعدّل ثم احفظ.','Full document generated from your data — review, edit, then save.');};
 const collect=()=>collectForm(def,$('modForm'));
 const newBtn=$('modNew');if(newBtn)newBtn.onclick=()=>renderForm(kind,id);
 const titleOf=d=>{const pref=['topic','work','job','activity','description','site','load','title','name'].map(k=>d[k]).find(v=>v&&String(v).trim());if(pref)return String(pref).slice(0,80);const f0=def.fields[0];const v=d[f0.id];const opt=f0.options&&f0.options.find(o=>o.v===v);return (opt?opt.label[lang]:v)||def.title[lang];};
 $('modSave').onclick=()=>{if(curEdit==null&&demoLimitReached()){$('modMsg').textContent=t('وصلت لحد النسخة التجريبية (10 محفوظات). فعّل اشتراكك للحفظ بلا حد وبلا ختم تجريبي.','Demo limit reached (10 saved entries). Activate a subscription for unlimited clean saving.');return;}const d=collect();
  if(kind==='module'){const v=M.validateEntry(id,d);
   if(!v.ok){$('modMsg').textContent=t('اكتب أول حقل على الأقل قبل الحفظ.','Fill at least the first field before saving.');return;}}
  if(kind==='doc'&&id==='E7'&&d.completionStatus==='completed'&&window.HSEyeToolboxTalk){
   const g=window.HSEyeToolboxTalk.gate(d);
   if(!g.ok){$('modMsg').textContent=t('⛔ لا يمكن حفظ الحديث كمكتمل قبل: ','The talk cannot be saved as completed before: ')+window.HSEyeToolboxTalk.missingText(g.missing,lang)+t('. احفظه مسودة أو أكمل المطلوب.','. Save it as a draft or complete the missing items.');return;}}
  const now=new Date().toLocaleString(lang==='en'?'en-GB':'ar-EG');
  const prev=curEdit!=null?entries(key)[curEdit]:null;
  const entry={title:titleOf(d),savedAt:(prev&&prev.savedAt)||now,data:d};
  if(prev)entry.updatedAt=now;
  const res=upsertSaved(entries(key),entry,curEdit);
  store[key]=res.list;saveStore();curEdit=res.index;view.editIndex=curEdit;
  $('modSave').textContent=t('حفظ التعديل','Save changes');
  const nb=$('modNew');if(nb)nb.style.display='';
  $('modMsg').textContent=res.created?t('اتحفظ على جهازك.','Saved on your device.')
   :t('اتحفظ التعديل في نفس المحفوظة بدون نسخة جديدة.','Changes saved to the same record, no duplicate created.');
  $('modSaved').innerHTML=savedListHTML(key);wireSaved(kind,id,key,{getEdit:()=>curEdit,collect});};
 wireReport(()=>{const head=projectHeader(lang);const body=kind==='module'?M.buildModuleReport(id,collect(),lang,{savedAt:new Date().toLocaleString(lang==='en'?'en-GB':'ar-EG')}):M.buildDocReport(id,collect(),lang,{savedAt:new Date().toLocaleString(lang==='en'?'en-GB':'ar-EG')});return head?body.split('\n').slice(0,1).join('')+'\n'+head+'\n'+body.split('\n').slice(1).join('\n'):body;},
  ()=>{if(kind==='module')return M.actionsFromEntry(id,collect());
   if(kind==='doc'&&id==='E7'&&window.HSEyeToolboxTalk){const a=window.HSEyeToolboxTalk.followAction(collect());return a?[a]:[];}
   return[];},
  ()=>formSpec(kind,id,collect()));
 wireSaved(kind,id,key,{getEdit:()=>curEdit,collect});
 window.scrollTo({top:0});
}
function wireSaved(kind,id,key,ctx){
 document.querySelectorAll('[data-open]').forEach(b=>b.onclick=()=>{
  const i=+b.dataset.open;renderForm(kind,id,entries(key)[i].data,i);});
 document.querySelectorAll('[data-del]').forEach(b=>b.onclick=()=>{
  const i=+b.dataset.del;const cur=ctx&&ctx.getEdit?ctx.getEdit():null;
  store[key]=entries(key).filter((_,x)=>x!==i);saveStore();
  if(i===cur)renderForm(kind,id);
  else renderForm(kind,id,ctx&&ctx.collect?ctx.collect():undefined,
   cur==null?null:(i<cur?cur-1:cur));});
}
function renderInspection(catId,savedEntry,editIndex){
 const key='inspect:'+catId;
 let curEdit=(editIndex!=null&&entries(key)[editIndex])?editIndex:null;
 view={kind:'inspect',id:catId,editIndex:curEdit};
 const cat=IL.CATEGORIES.find(c=>c.id===catId);const root=$('modulesRoot');
 const items=lang==='en'?cat.itemsEn:cat.items;
 const restored=savedEntry?restoreInspectionData(savedEntry)
  :inspectionData('','','',{},{},'');
 const answers=Object.assign({},restored.answers);
 let h='<div class="card"><div class="row" style="margin:0 0 8px"><button type="button" class="small alt" id="modBack">← '+t('رجوع','Back')+'</button></div>'+
  '<h2>'+t('فحص','Inspection')+': '+esc(lang==='en'?cat.nameEn:cat.name)+'</h2>'+
  editingBannerHTML(curEdit!=null?entries(key)[curEdit]:null)+
  '<p class="tagline">'+items.length+' '+t('بندًا — بنود هذا المجال فقط، وتقريره المستقل.','items — only this field items, with its own report.')+'</p>'+
  '<label>'+t('الموقع','Site')+'</label><input id="inspSite" value="'+esc(restored.site)+'"><label>'+t('المفتش','Inspector')+'</label><input id="inspBy" value="'+esc(restored.inspector)+'">'+
  '<label>'+t('التاريخ','Date')+'</label><input id="inspDate" type="date" value="'+esc(restored.date)+'">';
 items.forEach((text,i)=>{
  const a=restored.actions[i]||{};
  h+='<div class="item"><p>'+(i+1)+'. '+esc(text)+'</p><div class="opts" data-item="'+i+'">'+
   [['ok',t('ينطبق','Applies')],['no',t('لا ينطبق','Does not apply')],['na',t('غير منطبق على هذا العمل','Not applicable to this work')]].map(o=>
   '<button type="button" data-v="'+o[0]+'"'+(answers[i]===o[0]?' class="sel-'+o[0]+'"':'')+'>'+o[1]+'</button>').join('')+'</div>'+
   '<div class="action-box'+(answers[i]==='no'?' show':'')+'" id="inspAct'+i+'"><label>'+t('الإجراء التصحيحي','Corrective action')+'</label><textarea rows="2" data-a="action">'+esc(a.action||'')+'</textarea>'+
   '<label>'+t('المسؤول','Owner')+'</label><input data-a="owner" value="'+esc(a.owner||'')+'"><label>'+t('الموعد','Due date')+'</label><input type="date" data-a="due" value="'+esc(a.due||'')+'"></div></div>';});
 h+='<p class="note" id="inspScore"></p>'+reportActionsHTML(curEdit!=null)+
  '<div id="inspSaved">'+savedListHTML(key)+'</div></div>';
 root.innerHTML=h;$('modBack').onclick=renderHome;
 const showScore=()=>{const s=M.inspectionScore(answers);
  $('inspScore').textContent=Object.keys(answers).length
   ?t('النتيجة حتى الآن: ','Score so far: ')+(s.percent==null?'—':s.percent+'%')+' ('+s.ok+'/'+s.applicable+')':'';};
 showScore();
 root.querySelectorAll('[data-item]').forEach(box=>{
  box.querySelectorAll('button').forEach(b=>b.onclick=()=>{
   const i=box.dataset.item;answers[i]=b.dataset.v;
   box.querySelectorAll('button').forEach(x=>x.className='');b.className='sel-'+b.dataset.v;
   $('inspAct'+i).classList.toggle('show',b.dataset.v==='no');
   showScore();});});
 const collectRawActs=()=>{const acts={};
  items.forEach((text,i)=>{const box=$('inspAct'+i);const g=n=>box.querySelector('[data-a="'+n+'"]').value;
   const a={action:g('action'),owner:g('owner'),due:g('due')};
   if(answers[i]==='no'||a.action||a.owner||a.due)acts[i]=a;});
  return acts;};
 const currentEntry=()=>({title:(lang==='en'?cat.nameEn:cat.name)+' — '+($('inspSite').value||$('inspDate').value),
  savedAt:(curEdit!=null&&entries(key)[curEdit]&&entries(key)[curEdit].savedAt)||'',
  data:inspectionData($('inspSite').value,$('inspBy').value,$('inspDate').value,answers,collectRawActs(),'')});
 const wireInspSaved=()=>{
  document.querySelectorAll('#inspSaved [data-open]').forEach(b=>b.onclick=()=>{
   const i=+b.dataset.open;renderInspection(catId,entries(key)[i],i);});
  document.querySelectorAll('#inspSaved [data-del]').forEach(b=>b.onclick=()=>{
   const i=+b.dataset.del;const snap=i!==curEdit?currentEntry():null;
   store[key]=entries(key).filter((_,x)=>x!==i);saveStore();
   if(snap)renderInspection(catId,snap,curEdit==null?null:(i<curEdit?curEdit-1:curEdit));
   else renderInspection(catId);});};
 wireInspSaved();
 const inspNew=$('modNew');if(inspNew)inspNew.onclick=()=>renderInspection(catId);
 const collectActs=()=>items.map((text,i)=>{if(answers[i]!=='no')return null;
   const box=$('inspAct'+i);const g=n=>box.querySelector('[data-a="'+n+'"]').value;
   return{description:(lang==='en'?cat.nameEn:cat.name)+': '+text+' — '+g('action'),owner:g('owner'),due:g('due')};}).filter(Boolean);
 const report=()=>{const s=M.inspectionScore(answers);const L=[];
  L.push(t('عين السلامة HSEye — تقرير فحص ','HSEye — Inspection report: ')+(lang==='en'?cat.nameEn:cat.name));
  L.push(t('الموقع: ','Site: ')+$('inspSite').value);L.push(t('المفتش: ','Inspector: ')+$('inspBy').value);
  L.push(t('التاريخ: ','Date: ')+$('inspDate').value);
  L.push(t('النتيجة: ','Score: ')+(s.percent==null?'—':s.percent+'%')+' ('+s.ok+'/'+s.applicable+')');L.push('');
  items.forEach((text,i)=>{const v=answers[i];
   L.push((i+1)+'. ['+(v==='ok'?t('ينطبق','Applies'):v==='no'?t('لا ينطبق','Does not apply'):v==='na'?t('غير منطبق على هذا العمل','Not applicable to this work'):t('غير مقيّم','Not rated'))+'] '+text);
   if(v==='no'){const a=collectActs().find(x=>x.description.includes(text));
    if(a)L.push('   '+t('الإجراء: ','Action: ')+a.description.split(' — ')[1]+' · '+t('المسؤول: ','Owner: ')+a.owner+' · '+t('الموعد: ','Due: ')+a.due);}});
  L.push('');L.push(t('أداة مساعدة للتوثيق — لا تحل محل مهندس سلامة مختص.','Assistive documentation tool — not a substitute for a competent safety engineer.'));
  return L.join('\n');};
 $('modSave').onclick=()=>{
  const now=new Date().toLocaleString(lang==='en'?'en-GB':'ar-EG');
  const prev=curEdit!=null?entries(key)[curEdit]:null;
  const entry=currentEntry();entry.savedAt=(prev&&prev.savedAt)||now;
  if(prev)entry.updatedAt=now;
  entry.data.report=report();
  const res=upsertSaved(entries(key),entry,curEdit);
  store[key]=res.list;saveStore();curEdit=res.index;view.editIndex=curEdit;
  $('modSave').textContent=t('حفظ التعديل','Save changes');
  const nb=$('modNew');if(nb)nb.style.display='';
  $('modMsg').textContent=res.created?t('اتحفظ الفحص على جهازك.','Inspection saved on your device.')
   :t('اتحفظ تعديل الفحص في نفس المحفوظة بدون نسخة جديدة.','Inspection changes saved to the same record, no duplicate created.');
  $('inspSaved').innerHTML=savedListHTML(key);wireInspSaved();};
 wireReport(report,collectActs,()=>{
  const raw=collectRawActs();const acts={};
  Object.keys(raw).forEach(i=>{if(answers[i]==='no')acts[i]=raw[i];});
  return inspectionSpec(cat,answers,acts,$('inspSite').value,$('inspBy').value,$('inspDate').value);});
 window.scrollTo({top:0});
}
function refresh(){lang=localStorage.getItem('safety-inspection-lang')==='en'?'en':'ar';
 const btn=$('mModulesBtn');if(btn)btn.textContent=t('الوحدات والمستندات','Modules and documents');
 if(view.kind==='home')renderHome();
 else if(view.kind==='inspect'){const e=view.editIndex!=null?entries('inspect:'+view.id)[view.editIndex]:null;
  renderInspection(view.id,e||null,e?view.editIndex:null);}
 else{const e=view.editIndex!=null?entries(view.kind+':'+view.id)[view.editIndex]:null;
  renderForm(view.kind,view.id,e?e.data:undefined,e?view.editIndex:null);}}
document.addEventListener('DOMContentLoaded',()=>{
 const btn=$('mModulesBtn');
 if(btn)btn.addEventListener('click',()=>{$('moreMenu').classList.remove('show');
  if(window.showPanel)window.showPanel('modules');renderHome();});
 ['langAr','langEn'].forEach(id=>{const el=$(id);if(el)el.addEventListener('click',()=>setTimeout(refresh,50));});
 refresh();
});
window.HSEyeModulesUI={renderHome,renderForm,renderInspection,
 _test:{upsertSaved,inspectionData,restoreInspectionData,savedListHTML,reportActionsHTML}};
})();
