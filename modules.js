/* HSEye v7 modules UI — separate inspections, 7 modules, documents library */
(function(){
'use strict';
const M=window.HSEyeModules, IL=window.InspectionLogic;
const LS='hseye-modules-v7';
let lang=(function(){try{const q=new URLSearchParams(location.search).get('lang');if(q==='en'||q==='ar')return q;}catch(e){}return localStorage.getItem('safety-inspection-lang')==='en'?'en':'ar';})();
let store={}; try{store=JSON.parse(localStorage.getItem(LS)||'{}');}catch(e){store={};}
let view={kind:'home'}; // home|module|doc|inspect
const $=id=>document.getElementById(id);
const esc=s=>String(s==null?'':s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
const t=(ar,en)=>lang==='en'?en:ar;
function saveStore(){try{localStorage.setItem(LS,JSON.stringify(store));}catch(e){}}
/* Demo protection mirrors the main app: demo reports are stamped and saved
   module/document entries are capped; every paid tier gets the modules clean. */
const DEMO_ENTRY_LIMIT=10;
function isDemo(){try{const tier=window.HSEyeCurrentTier?window.HSEyeCurrentTier():'demo';return ['basic','pro','consultant'].indexOf(tier)<0;}catch(e){return true;}}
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
 add('نوع الأعمال','Work type',p.workType);add('أرقام الطوارئ','Emergency numbers',p.emergency);
 return L.join('\n');}
function autofill(def,data){data=Object.assign({},data||{});const p=activeProject();if(!p)return data;
 const map={site:p.name||p.location,location:p.location,responsible:p.safetyManager,assessor:p.safetyManager,
  coordinator:p.safetyManager,contacts:p.emergency,team:p.workType};
 def.fields.forEach(f=>{if(!data[f.id]&&map[f.id])data[f.id]=map[f.id];});
 return data;}
function instantGenerate(){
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
function fieldHTML(f,prefix,val){
 const id=prefix+'-'+f.id, lab=f.label[lang];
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
function reportActionsHTML(){return '<div class="row"><button type="button" id="modSave">'+t('حفظ','Save')+'</button>'+
 '<button type="button" class="alt" id="modReportBtn">'+t('التقرير','Report')+'</button>'+
 '<button type="button" class="alt" id="modFollow">'+t('إرسال الإجراءات للمتابعة','Send actions to follow-up')+'</button></div>'+
 '<div id="modMsg" class="note" role="status"></div><pre id="modReport" style="display:none"></pre>'+
 '<div class="row" id="modReportBtns" style="display:none"><button type="button" class="small" id="modPrint">'+t('طباعة / PDF','Print / PDF')+'</button>'+
 '<button type="button" class="small alt" id="modShare">'+t('مشاركة / نسخ','Share / copy')+'</button>'+
 '<button type="button" class="small alt" id="modDownload">'+t('تنزيل .txt','Download .txt')+'</button></div>';}
function wireReport(getReport,getActions){
 const show=()=>{const r=getReport()+(window.HSEyeAttachments?window.HSEyeAttachments.indexText(lang):'')+demoStampText();const pre=$('modReport');pre.textContent=r;pre.style.display='block';$('modReportBtns').style.display='flex';return r;};
 $('modReportBtn').onclick=show;
 $('modPrint').onclick=()=>{show();document.body.classList.remove('print-report');
  document.body.classList.add('print-module');window.print();};
 $('modShare').onclick=async()=>{const r=show();
  if(navigator.share){try{await navigator.share({text:r});return;}catch(e){}}
  try{await navigator.clipboard.writeText(r);$('modMsg').textContent=t('اتنسخ التقرير.','Report copied.');}catch(e){}};
 $('modDownload').onclick=()=>{const r=show();const a=document.createElement('a');
  a.href=URL.createObjectURL(new Blob([r],{type:'text/plain;charset=utf-8'}));a.download='hseye-report.txt';a.click();};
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
function savedListHTML(key){
 const list=entries(key);if(!list.length)return '';
 return '<h3>'+t('المحفوظ على الجهاز','Saved on device')+' ('+list.length+')</h3>'+list.map((e,i)=>
  '<div class="rec-card"><p><strong>'+esc(e.title||e.savedAt)+'</strong></p><p class="meta">'+esc(e.savedAt)+'</p>'+
  '<div class="row"><button type="button" class="small alt" data-open="'+i+'">'+t('فتح','Open')+'</button>'+
  '<button type="button" class="small danger2" data-del="'+i+'">'+t('حذف','Delete')+'</button></div></div>').join('');
}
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
 const ptype=ap?ap.type:null;const relBadge=t('مناسب لمشروعك','For your project');
 h+='<div class="row"><button type="button" id="projSave">'+t('حفظ بيانات المشروع','Save project details')+'</button>'+
  '<button type="button" class="alt" id="projNew">'+t('مشروع جديد','New project')+'</button>'+
  '<button type="button" class="alt" id="projGenerate">'+t('توليد فوري للمستندات','Instantly generate documents')+'</button></div>'+
  '<p class="note" id="projMsg">'+t('ادخل البيانات الرئيسية بس: اسم المشروع ونوعه ومدير السلامة، واضغط توليد فوري فيطلع لك 10 مستندات كاملة جاهزة للمراجعة والتعديل.',
   'Enter at least the project name; details auto-fill every document and report.')+'</p></div>';
 h+='<div class="card"><h2>'+t('فحص منفصل لكل مجال','Separate inspection per field')+'</h2><div class="mod-grid">';
 h+='<button type="button" class="mod-tile" data-insp="all"><strong>'+t('فحص شامل','Full inspection')+'</strong><span>60 '+t('بندًا','items')+'</span></button>';
 M.sortRelevant(IL.CATEGORIES,ptype,'cat').forEach(c=>{const rel=ptype&&M.projectTypeById(ptype).categories.includes(c.id);h+='<button type="button" class="mod-tile" data-insp="'+c.id+'"><strong>'+esc(lang==='en'?c.nameEn:c.name)+(rel?' ★':'')+'</strong><span>5 '+t('بنود فقط','items only')+(rel?' · '+relBadge:'')+'</span></button>';});
 h+='</div></div>';
 h+='<div class="card"><h2>'+t('الوحدات','Modules')+'</h2><div class="mod-grid">';
 M.sortRelevant(M.MODULES,ptype,'mod').forEach(m=>{const rel=ptype&&M.projectTypeById(ptype).modules.includes(m.id);h+='<button type="button" class="mod-tile" data-mod="'+m.id+'"><strong>'+m.icon+' '+esc(m.title[lang])+(rel?' ★':'')+'</strong><span>'+esc(m.desc[lang])+(rel?' · '+relBadge:'')+'</span></button>';});
 h+='</div></div>';
 h+='<div id="extrasHome"></div>';
 h+='<div class="card"><h2>'+t('مكتبة مستندات قسم السلامة','Safety documents library')+'</h2>';
 M.DOC_GROUPS.forEach(g=>{h+='<h3>'+esc(g.label[lang])+'</h3><div class="mod-grid">';
  M.sortRelevant(M.DOCUMENTS.filter(d=>d.group===g.id),ptype,'doc').forEach(d=>{const rel=ptype&&M.projectTypeById(ptype).docs.includes(d.id);h+='<button type="button" class="mod-tile" data-doc="'+d.id+'"><strong>'+d.id+' — '+esc(d.title[lang])+(rel?' ★':'')+'</strong>'+(rel?'<span>'+relBadge+'</span>':'')+'</button>';});
  h+='</div>';});
 h+='</div>';
 root.innerHTML=h;

 const ps=$('projSelect');if(ps)ps.onchange=()=>{store.activeProjectId=ps.value;saveStore();renderHome();};
 const collectProj=()=>{const o={};document.querySelectorAll('[data-proj]').forEach(el=>o[el.dataset.proj]=el.value.trim());return o;};
 $('projSave').onclick=()=>{const o=collectProj();
  if(!o.name){$('projMsg').textContent=t('اكتب اسم المشروع أولًا.','Enter the project name first.');return;}
  let list=projects();let cur=activeProject();
  if(cur&&cur.name===o.name){Object.assign(cur,o);}
  else if(cur&&store._projEditing){Object.assign(cur,o);}
  else{cur=Object.assign({id:'proj-'+Date.now()},o);list.push(cur);}
  store.projects=list;store.activeProjectId=cur.id;saveStore();renderHome();};
 $('projNew').onclick=()=>{store.activeProjectId=null;store._projEditing=false;
  document.querySelectorAll('[data-proj]').forEach(el=>el.value='');
  const sel=$('projSelect');if(sel)sel.value='';
  $('projMsg').textContent=t('اكتب بيانات المشروع الجديد واضغط حفظ.','Enter the new project details and save.');};
 $('projGenerate').onclick=()=>{if(demoLimitReached()){$('projMsg').textContent=t('وصلت لحد النسخة التجريبية (10 محفوظات). فعّل اشتراكك للتوليد بلا حد.','Demo limit reached (10 saved entries). Activate a subscription for unlimited generation.');return;}const o=collectProj();
  if(o.name){let list=projects();let cur=list.find(p=>p.name===o.name);
   if(!cur){cur=Object.assign({id:'proj-'+Date.now()},o);list.push(cur);}else Object.assign(cur,o);
   store.projects=list;store.activeProjectId=cur.id;saveStore();}
  const n=instantGenerate();
  $('projMsg').textContent=n?t('اتولدت '+n+' مستندات جاهزة للطباعة والمشاركة ومحفوظة في وحداتها ومكتبة المستندات.',
   n+' documents generated, ready to print/share and saved in their modules/library.')
   :t('اكتب اسم المشروع أولًا.','Enter the project name first.');};
 if(window.HSEyeExtras)window.HSEyeExtras.mountHome($('extrasHome'));
 if(window.HSEyeConsultantUI)window.HSEyeConsultantUI.mountHome($('extrasHome'));
 if(window.HSEyeCriticalControlsUI)window.HSEyeCriticalControlsUI.mountHome($('extrasHome'));
 if(window.HSEyeFitnessReadinessUI)window.HSEyeFitnessReadinessUI.mountHome($('extrasHome'));
 if(window.HSEyeOwnFormUI)window.HSEyeOwnFormUI.mountHome($('ownFormHome'));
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
 if(window.HSEyePhaseZeroUI)window.HSEyePhaseZeroUI.mountHome($('extrasHome'));
 if(window.HSEyeChangeGateUI)window.HSEyeChangeGateUI.mountHome($('extrasHome'));
 if(window.HSEyeRiskAssessmentUI)window.HSEyeRiskAssessmentUI.mountHome($('extrasHome'));
 root.querySelectorAll('[data-mod]').forEach(b=>b.onclick=()=>renderForm('module',b.dataset.mod));
 root.querySelectorAll('[data-doc]').forEach(b=>b.onclick=()=>renderForm('doc',b.dataset.doc));
 root.querySelectorAll('[data-insp]').forEach(b=>b.onclick=()=>{
  if(b.dataset.insp==='all'){if(window.showPanel)window.showPanel('inspect');}
  else renderInspection(b.dataset.insp);});
}
function renderForm(kind,id,data){
 view={kind,id};const def=kind==='module'?M.moduleById(id):M.docById(id);
 const root=$('modulesRoot');const key=kind+':'+id;
 root.innerHTML='<div class="card"><div class="row" style="margin:0 0 8px"><button type="button" class="small alt" id="modBack">← '+t('رجوع','Back')+'</button></div>'+
  '<h2>'+esc((kind==='doc'?id+' — ':'')+def.title[lang])+'</h2>'+
  '<div class="row"><button type="button" id="modGenerate">✨ '+t('ولّد المستند كاملًا من بياناتي','Generate the full document from my data')+'</button></div>'+
  '<p class="note">'+t('ادخل البيانات الرئيسية بس واضغط التوليد: البرنامج يكتب المستند كاملًا حسب نوع مشروعك، وكل نص قابل للتعديل قبل الحفظ. ما عليه علامة ⚠ افتراضي يحتاج تأكيدك الميداني.','Enter only the master data and tap generate: the app drafts the full document for your project type; every text is editable before saving. Items marked as default need your on-site confirmation.')+'</p>'+(def.desc?'<p class="tagline">'+esc(def.desc[lang])+'</p>':'')+(def.refs?'<p class="note">'+esc(def.refs[lang])+'</p>':'')+
  '<form id="modForm">'+formHTML(def,autofill(def,data))+'</form>'+reportActionsHTML()+
  '<div id="modSaved">'+savedListHTML(key)+'</div></div>';
 $('modBack').onclick=renderHome;wireAddRows(def);
 if(kind==='module'&&id==='ptw'&&window.HSEyeExtras){const g=document.createElement('div');$('modForm').appendChild(g);window.HSEyeExtras.mountPtwGate(g);}
 $('modGenerate').onclick=()=>{const cur=collectForm(def,$('modForm'));
  const gen=kind==='module'?M.generateModuleData(id,activeProject()||{},cur,lang):M.generateDocData(id,activeProject()||{},cur,lang);
  renderForm(kind,id,gen);
  const msg=$('modMsg');if(msg)msg.textContent=t('اتولد المستند كاملًا من بياناتك — راجع وعدّل ثم احفظ.','Full document generated from your data — review, edit, then save.');};
 const collect=()=>collectForm(def,$('modForm'));
 const titleOf=d=>d[def.fields[0].id]||def.title[lang];
 $('modSave').onclick=()=>{if(demoLimitReached()){$('modMsg').textContent=t('وصلت لحد النسخة التجريبية (10 محفوظات). فعّل اشتراكك للحفظ بلا حد وبلا ختم تجريبي.','Demo limit reached (10 saved entries). Activate a subscription for unlimited clean saving.');return;}const d=collect();
  if(kind==='module'){const v=M.validateEntry(id,d);
   if(!v.ok){$('modMsg').textContent=t('اكتب أول حقل على الأقل قبل الحفظ.','Fill at least the first field before saving.');return;}}
  const list=entries(key);list.unshift({title:titleOf(d),savedAt:new Date().toLocaleString(lang==='en'?'en-GB':'ar-EG'),data:d});
  store[key]=list.slice(0,50);saveStore();
  $('modMsg').textContent=t('اتحفظ على جهازك.','Saved on your device.');
  $('modSaved').innerHTML=savedListHTML(key);wireSaved(kind,id,key);};
 wireReport(()=>{const head=projectHeader(lang);const body=kind==='module'?M.buildModuleReport(id,collect(),lang,{savedAt:new Date().toLocaleString(lang==='en'?'en-GB':'ar-EG')}):M.buildDocReport(id,collect(),lang,{savedAt:new Date().toLocaleString(lang==='en'?'en-GB':'ar-EG')});return head?body.split('\n').slice(0,1).join('')+'\n'+head+'\n'+body.split('\n').slice(1).join('\n'):body;},
  ()=>kind==='module'?M.actionsFromEntry(id,collect()):[]);
 wireSaved(kind,id,key);
 window.scrollTo({top:0});
}
function wireSaved(kind,id,key){
 document.querySelectorAll('[data-open]').forEach(b=>b.onclick=()=>renderForm(kind,id,entries(key)[+b.dataset.open].data));
 document.querySelectorAll('[data-del]').forEach(b=>b.onclick=()=>{store[key]=entries(key).filter((_,i)=>i!==+b.dataset.del);saveStore();renderForm(kind,id);});
}
function renderInspection(catId){
 view={kind:'inspect',id:catId};
 const cat=IL.CATEGORIES.find(c=>c.id===catId);const root=$('modulesRoot');
 const items=lang==='en'?cat.itemsEn:cat.items;
 let h='<div class="card"><div class="row" style="margin:0 0 8px"><button type="button" class="small alt" id="modBack">← '+t('رجوع','Back')+'</button></div>'+
  '<h2>'+t('فحص','Inspection')+': '+esc(lang==='en'?cat.nameEn:cat.name)+'</h2>'+
  '<p class="tagline">'+t('بنود هذا المجال فقط، وتقريره المستقل.','Only this field items, with its own report.')+'</p>'+
  '<label>'+t('الموقع','Site')+'</label><input id="inspSite"><label>'+t('المفتش','Inspector')+'</label><input id="inspBy">'+
  '<label>'+t('التاريخ','Date')+'</label><input id="inspDate" type="date">';
 items.forEach((text,i)=>{
  h+='<div class="item"><p>'+(i+1)+'. '+esc(text)+'</p><div class="opts" data-item="'+i+'">'+
   [['ok',t('مطابق','Compliant')],['no',t('غير مطابق','Non-compliant')],['na',t('لا ينطبق','N/A')]].map(o=>
   '<button type="button" data-v="'+o[0]+'">'+o[1]+'</button>').join('')+'</div>'+
   '<div class="action-box" id="inspAct'+i+'"><label>'+t('الإجراء التصحيحي','Corrective action')+'</label><textarea rows="2" data-a="action"></textarea>'+
   '<label>'+t('المسؤول','Owner')+'</label><input data-a="owner"><label>'+t('الموعد','Due date')+'</label><input type="date" data-a="due"></div></div>';});
 h+='<p class="note" id="inspScore"></p>'+reportActionsHTML()+'</div>';
 root.innerHTML=h;$('modBack').onclick=renderHome;
 const answers={};
 root.querySelectorAll('[data-item]').forEach(box=>{
  box.querySelectorAll('button').forEach(b=>b.onclick=()=>{
   const i=box.dataset.item;answers[i]=b.dataset.v;
   box.querySelectorAll('button').forEach(x=>x.className='');b.className='sel-'+b.dataset.v;
   $('inspAct'+i).classList.toggle('show',b.dataset.v==='no');
   const s=M.inspectionScore(answers);
   $('inspScore').textContent=t('النتيجة حتى الآن: ','Score so far: ')+(s.percent==null?'—':s.percent+'%')+
    ' ('+s.ok+'/'+s.applicable+')';});});
 const collectActs=()=>items.map((text,i)=>{if(answers[i]!=='no')return null;
   const box=$('inspAct'+i);const g=n=>box.querySelector('[data-a="'+n+'"]').value;
   return{description:(lang==='en'?cat.nameEn:cat.name)+': '+text+' — '+g('action'),owner:g('owner'),due:g('due')};}).filter(Boolean);
 const report=()=>{const s=M.inspectionScore(answers);const L=[];
  L.push(t('عين السلامة HSEye — تقرير فحص ','HSEye — Inspection report: ')+(lang==='en'?cat.nameEn:cat.name));
  L.push(t('الموقع: ','Site: ')+$('inspSite').value);L.push(t('المفتش: ','Inspector: ')+$('inspBy').value);
  L.push(t('التاريخ: ','Date: ')+$('inspDate').value);
  L.push(t('النتيجة: ','Score: ')+(s.percent==null?'—':s.percent+'%')+' ('+s.ok+'/'+s.applicable+')');L.push('');
  items.forEach((text,i)=>{const v=answers[i];
   L.push((i+1)+'. ['+(v==='ok'?t('مطابق','Compliant'):v==='no'?t('غير مطابق','Non-compliant'):v==='na'?t('لا ينطبق','N/A'):t('غير مقيّم','Not rated'))+'] '+text);
   if(v==='no'){const a=collectActs().find(x=>x.description.includes(text));
    if(a)L.push('   '+t('الإجراء: ','Action: ')+a.description.split(' — ')[1]+' · '+t('المسؤول: ','Owner: ')+a.owner+' · '+t('الموعد: ','Due: ')+a.due);}});
  L.push('');L.push(t('أداة مساعدة للتوثيق — لا تحل محل مهندس سلامة مختص.','Assistive documentation tool — not a substitute for a competent safety engineer.'));
  return L.join('\n');};
 $('modSave').onclick=()=>{const key='inspect:'+catId;const list=entries(key);
  list.unshift({title:(lang==='en'?cat.nameEn:cat.name)+' — '+$('inspSite').value,
   savedAt:new Date().toLocaleString(lang==='en'?'en-GB':'ar-EG'),data:{answers,report:report()}});
  store[key]=list.slice(0,50);saveStore();$('modMsg').textContent=t('اتحفظ الفحص على جهازك.','Inspection saved on your device.');};
 wireReport(report,collectActs);
 window.scrollTo({top:0});
}
function refresh(){lang=localStorage.getItem('safety-inspection-lang')==='en'?'en':'ar';
 const btn=$('mModulesBtn');if(btn)btn.textContent=t('الوحدات والمستندات','Modules and documents');
 if(view.kind==='home')renderHome();
 else if(view.kind==='inspect')renderInspection(view.id);
 else renderForm(view.kind,view.id);}
document.addEventListener('DOMContentLoaded',()=>{
 const btn=$('mModulesBtn');
 if(btn)btn.addEventListener('click',()=>{$('moreMenu').classList.remove('show');
  if(window.showPanel)window.showPanel('modules');renderHome();});
 ['langAr','langEn'].forEach(id=>{const el=$(id);if(el)el.addEventListener('click',()=>setTimeout(refresh,50));});
 refresh();
});
window.HSEyeModulesUI={renderHome};
})();
