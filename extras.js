/* HSEye v8 extras UI — passport/gate, chemicals, QR, smart camera, references, news.
   Demo protection mirrors modules: demo reports stamped, saved records capped. */
(function(){
'use strict';
const X=window.HSEyeExtrasLogic; if(!X)return;
const LS='hseye-extras-v8';
let lang=localStorage.getItem('safety-inspection-lang')==='en'?'en':'ar';
let store={}; try{store=JSON.parse(localStorage.getItem(LS)||'{}');}catch(e){store={};}
if(!store.workers){store.workers=X.SAMPLE_WORKERS.slice();store.chemicals=X.SAMPLE_CHEMICALS.slice();
 store.equipment=X.SAMPLE_EQUIPMENT.slice();store.audit=[];save();}
const $=id=>document.getElementById(id);
const esc=s=>String(s==null?'':s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
const t=(ar,en)=>lang==='en'?en:ar;
const countryLabel=c=>lang==='en'?c:({SA:'السعودية',EG:'مصر',WORLD:'العالم'}[c]||c);
const today=()=>new Date().toISOString().slice(0,10);
function save(){try{localStorage.setItem(LS,JSON.stringify(store));}catch(e){}}
const DEMO_LIMIT=10;
function isDemo(){try{const tier=window.HSEyeCurrentTier?window.HSEyeCurrentTier():'demo';
 return['basic','pro','consultant'].indexOf(tier)<0;}catch(e){return true;}}
function recordCount(){return(store.workers||[]).filter(w=>!w.sample).length
 +(store.chemicals||[]).filter(c=>!c.sample).length+(store.equipment||[]).filter(e=>!e.sample).length;}
function demoFull(){return isDemo()&&recordCount()>=DEMO_LIMIT;}
let editWorker=null,editChem=null;
function stamp(){return isDemo()?'\n\n'+t('نسخة تجريبية — HSEye Demo','Demo version — HSEye Demo'):'';}
function demoNote(){return isDemo()?'<p class="note">'+t('نسخة تجريبية: التقارير مختومة والحفظ حتى 10 سجلات. فعّل اشتراكك للحفظ بلا حد وبلا ختم.',
 'Demo: reports are stamped and saving is capped at 10 records. Activate a subscription for unlimited clean saving.')+'</p>':'';}
const nm=o=>lang==='en'?(o.nameEn||o.name):o.name;
const loc=o=>lang==='en'?(o.locationEn||o.location||''): (o.location||'');
function backBtn(){return'<div class="row" style="margin:0 0 8px"><button type="button" class="small alt" id="xBack">← '+t('رجوع','Back')+'</button></div>';}
function wireBack(){const b=$('xBack');if(b)b.onclick=()=>{if(window.HSEyeModulesUI)window.HSEyeModulesUI.renderHome();};}
function shareReport(text){if(window.HSEyeIntlForms)window.HSEyeIntlForms.shareTextAsFile(text,lang,'extras');}

/* ---------- International form (HSEyeIntlForms) from visible data ----------
   Every extras tool gets: show designed form / print A4 / Word / Excel,
   built only from the data that tool is already showing on screen. */
let lastGate=null,lastQr=null,lastLabel=null,currentRefs=null,currentFeed=null;
function intlMeta(){let brand={name:'',logo:''},project={};
 if(!isDemo()){try{const b=JSON.parse(localStorage.getItem('hseye-brand')||'null');
  if(b)brand={name:b.name||'',logo:b.logo||''};}catch(e){}}
 try{const m=JSON.parse(localStorage.getItem('hseye-modules-v7')||'{}');
  project=(m.projects||[]).find(x=>x.id===m.activeProjectId)||(m.projects||[])[0]||{};}catch(e){}
 return{project,meta:{company:brand.name||project.company||'',
  logoUrl:brand.logo||undefined,demo:isDemo(),dateISO:today()}};}
function intlSpec(id,title,sections,wide){const u=intlMeta();
 return{lang,kind:'text',id,title,sections,wide:!!wide,project:u.project,meta:u.meta};}
function intlRowHTML(prefix){return '<div class="row"><button type="button" class="small" id="'+prefix+'IntlShow">'+
 t('نموذج دولي','International form')+'</button>'+
 '<button type="button" class="small alt" id="'+prefix+'IntlPrint">'+t('طباعة A4','Print A4')+'</button>'+
 '<button type="button" class="small alt" id="'+prefix+'IntlShare">'+t('مشاركة ملف Word','Share Word file')+'</button>'+
 '<button type="button" class="small alt" id="'+prefix+'IntlWord">Word</button>'+
 '<button type="button" class="small alt" id="'+prefix+'IntlExcel">Excel</button></div>'+
 '<div id="'+prefix+'IntlDoc" style="display:none"></div><p class="note" id="'+prefix+'IntlMsg"></p>';}
function downloadIntlBlob(name,bytes,type){const a=document.createElement('a');
 a.href=URL.createObjectURL(new Blob([bytes],{type}));a.download=name;
 document.body.appendChild(a);a.click();setTimeout(()=>{URL.revokeObjectURL(a.href);a.remove();},600);}
function wireIntl(prefix,getSpec){
 const F=()=>window.HSEyeIntlForms;
 const msg=m=>{const el=$(prefix+'IntlMsg');if(el)el.textContent=m;};
 const unavailable=()=>msg(t('النموذج الدولي غير متاح على هذا الجهاز الآن.','The international form is not available on this device right now.'));
 const show=$(prefix+'IntlShow');if(!show)return;
 show.onclick=()=>{if(!F())return unavailable();const spec=getSpec();if(!spec)return;
  const doc=$(prefix+'IntlDoc');doc.innerHTML=F().render(spec);doc.style.display='block';
  doc.scrollIntoView({behavior:'smooth',block:'start'});};
 const pr=$(prefix+'IntlPrint');if(pr)pr.onclick=()=>{if(!F()||!F().printDesigned)return unavailable();
  const spec=getSpec();if(spec&&!F().printDesigned(spec))
   msg(t('تعذر فتح نافذة الطباعة — اسمح بالنوافذ المنبثقة أو اعرض النموذج واطبعه من المتصفح.','Could not open the print window — allow pop-ups, or show the form and print from the browser.'));};
 const sh=$(prefix+'IntlShare');if(sh)sh.onclick=()=>{if(!F()||!F().shareDesigned)return unavailable();
  const spec=getSpec();if(spec)F().shareDesigned(spec);};
 const wd=$(prefix+'IntlWord');if(wd)wd.onclick=()=>{if(!F())return unavailable();
  const spec=getSpec();if(!spec)return;const w=F().wordBytes(spec);
  downloadIntlBlob(w.filename,w.bytes,'application/vnd.openxmlformats-officedocument.wordprocessingml.document');};
 const xl=$(prefix+'IntlExcel');if(xl)xl.onclick=()=>{if(!F()||!window.HSEyeExcel)return unavailable();
  const spec=getSpec();if(!spec)return;const x=F().excelBytes(spec,window.HSEyeExcel);
  if(!x)return unavailable();
  downloadIntlBlob(x.filename,x.bytes,'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet');};}
const dash=v=>String(v==null||v===''?'—':v);
function passportSpec(){
 const alerts=X.expiryAlerts(store.workers,today(),lang);
 const rows=store.workers.map(w=>{const med=X.docStatus(w.medical,today());
  const medTxt=!w.medical||!w.medical.expiry?t('لا لياقة مسجلة','No fitness on record')
   :(w.medical.expiry+' · '+(med.state==='expired'?t('منتهية','Expired'):med.state==='expiring'?t('قريبة الانتهاء','Expiring soon'):t('سارية','Valid')));
  return[dash(nm(w)),dash(w.id)+(w.sample?' ('+t('عينة افتراضية','sample')+')':''),
   dash(lang==='en'?(w.jobEn||w.job):w.job),medTxt,
   (w.certs||[]).map(c=>{const st=X.docStatus(c,today());
    return (X.CERT_LABELS[c.code]?X.CERT_LABELS[c.code][lang]:c.code)+' '+c.expiry+
     (st.state==='expired'?' ⛔':st.state==='expiring'?' ⚠':' ✓');}).join(' · ')||'—'];});
 const sections=[{type:'fields',title:t('الملخص','Summary'),pairs:[
   {label:t('العمال','Workers'),value:String(store.workers.length)},
   {label:t('تنبيهات الانتهاء','Expiry alerts'),value:String(alerts.length),
    chip:alerts.length?{text:String(alerts.length),chip:'high'}:null},
   {label:t('التاريخ','Date'),value:today()}]},
  {type:'table',title:t('جواز السلامة — العمال وشهاداتهم ولياقتهم','Safety passport — workers, certificates and fitness'),
   headers:[t('العامل','Worker'),t('الكود','Code'),t('الوظيفة','Job'),t('اللياقة الطبية','Medical fitness'),t('الشهادات','Certificates')],rows}];
 if(alerts.length)sections.push({type:'table',title:t('تنبيهات الانتهاء (60/30/7)','Expiry alerts (60/30/7)'),
  headers:[t('العامل','Worker'),t('المستند','Document'),t('المستوى','Level'),t('الأيام','Days')],
  rows:alerts.map(a=>[a.worker,a.doc,a.level,String(a.days)])});
 if(lastGate)sections.push({type:'table',
  title:t('قرار بوابة التصريح','Permit gate decision')+' — '+lastGate.typeLabel+' · '+lastGate.date+' · '+lastGate.decision,
  headers:[t('العامل','Worker'),t('الحالة','Status'),t('أسباب الحظر','Blocking reasons'),t('تنبيهات','Warnings')],
  rows:lastGate.results.map(r=>[r.worker,
   {text:r.allowed?t('مسموح','Allowed'):t('محظور','Blocked'),chip:r.allowed?'low':'extreme'},
   r.reasons.join('\n')||'—',r.warnings.join('\n')||'—'])});
 if(store.audit&&store.audit.length)sections.push({type:'table',title:t('سجل تدقيق البوابة','Gate audit log'),
  headers:[t('الوقت','Time'),t('النوع','Type'),t('القرار','Decision')],
  rows:store.audit.slice(0,8).map(a=>[a.at.slice(0,16).replace('T',' '),
   X.PERMIT_REQUIREMENTS[a.type]?X.PERMIT_REQUIREMENTS[a.type].label[lang]:a.type,
   {text:a.issuable?t('يُصدر التصريح','Permit may be issued'):t('محظور — لا يُصدر التصريح','BLOCKED — permit must not be issued'),
    chip:a.issuable?'low':'extreme'}])});
 sections.push({type:'note',title:t('قاعدة البوابة','Gate rule'),
  text:t('عامل واحد بشهادة ناقصة أو منتهية أو لياقة منتهية يحظر التصريح كله — لا يوجد تجاوز داخل البرنامج.',
   'One worker with a missing/expired certificate or expired fitness blocks the whole permit — there is no override in the app.')});
 return intlSpec('passport',t('جواز السلامة الرقمي وبوابة التصريح','Digital safety passport and permit gate'),sections,true);}
function chemicalsSpec(){
 const rows=store.chemicals.map(c=>{const st=X.chemicalStatus(c,today(),lang);
  return[dash(nm(c)),dash(c.id)+(c.sample?' ('+t('عينة افتراضية','sample')+')':''),
   dash(loc(c)),dash([c.qty,lang==='en'?(c.unitEn||c.unit):c.unit].filter(Boolean).join(' ')),
   dash(lang==='en'?(c.containerEn||c.container):c.container),
   {text:st.label,chip:st.code==='ok'?'low':st.code==='missing'?'extreme':'high'},
   dash(c.sdsRef),dash(c.sdsReviewDate),
   'https://engabdelmonie.github.io/safety-inspection/#chemical/'+c.id];});
 return intlSpec('chemicals',t('سجل الكيماويات','Chemical register'),[
  {type:'fields',title:t('الملخص','Summary'),pairs:[
   {label:t('المواد المسجلة','Registered substances'),value:String(store.chemicals.length)},
   {label:t('بلا صحيفة مورد — لا استخدام','Without supplier sheet — do not use'),
    value:String(store.chemicals.filter(c=>!c.sdsRef).length)},
   {label:t('التاريخ','Date'),value:today()}]},
  {type:'table',title:t('المواد وبطاقاتها ومراجع صحائف مورديها','Substances, cards and supplier-sheet references'),
   headers:[t('المادة','Substance'),t('الكود','Code'),t('المكان','Location'),t('الكمية','Quantity'),
    t('العبوة','Container'),t('الحالة','Status'),t('مرجع صحيفة المورد SDS','Supplier SDS reference'),
    t('مراجعة الصحيفة','SDS review'),t('رابط البطاقة','Card link')],rows},
  {type:'note',title:t('قاعدة الصحيفة','Sheet rule'),
   text:t('الاحتياطات والإسعافات ومهمات الوقاية تُنقل حرفيًا من صحيفة المورد؛ البرنامج لا يؤلف صحيفة ولا يصنف مادة، وبلا صحيفة: لا استخدام.',
    'Precautions, first aid and PPE are copied verbatim from the supplier sheet; the app never authors a sheet or classifies a substance, and without a sheet: do not use.')}],true);}
function qrSpec(){
 const pairs=[{label:t('نص الرمز/الرابط المدخل','Code/link text entered'),
   value:dash(($('qrText')||{}).value)},
  {label:t('نص الملصق المقروء','Label text read'),value:dash(($('labelText')||{}).value)},
  {label:t('سجلات قابلة للمسح','Scannable records'),
   value:t('كيماويات ','Chemicals ')+store.chemicals.length+' · '+
    t('معدات ','Equipment ')+store.equipment.length+' · '+
    t('عمال ','Workers ')+store.workers.length+' · '+
    t('مراجع ','References ')+X.REFERENCES.length}];
 const sections=[{type:'fields',title:t('المدخل الظاهر','Visible input'),pairs}];
 if(lastQr){const r=lastQr;
  if(r.found){const it=r.item;const rows=[[t('النوع','Type'),r.type],
    [t('الكود','Code'),dash(it.id)],[t('الاسم','Name'),dash(nm(it)||it.code||it.id)]];
   if(r.type==='chemical'){const st=X.chemicalStatus(it,today(),lang);
    rows.push([t('المكان','Location'),dash(loc(it))],[t('الحالة','Status'),st.label],
     [t('صحيفة المورد','Supplier sheet'),dash(it.sdsRef)]);}
   else if(r.type==='equipment')rows.push([t('المكان','Location'),dash(loc(it))],
    [t('آخر فحص','Last inspection'),dash(it.lastInspection)],
    [t('الفحص التالي','Next inspection'),dash(it.nextInspection)]);
   else if(r.type==='worker')rows.push([t('الوظيفة','Job'),dash(lang==='en'?(it.jobEn||it.job):it.job)],
    [t('اللياقة حتى','Fitness until'),dash(it.medical&&it.medical.expiry)],
    [t('الشهادات','Certificates'),(it.certs||[]).map(c=>
      (X.CERT_LABELS[c.code]?X.CERT_LABELS[c.code][lang]:c.code)+' '+c.expiry).join(' · ')||'—']);
   else if(r.type==='reference')rows.push(
    [t('العنوان','Title'),dash(lang==='en'?it.titleEn:it.title)],
    [t('المصدر','Source'),dash(lang==='en'?(it.sourceEn||it.source):it.source)],
    [t('التاريخ','Date'),dash(it.date)],[t('الرابط','Link'),dash(it.url)]);
   sections.push({type:'table',title:t('نتيجة المسح','Scan result'),
    headers:[t('البند','Item'),t('التفصيل','Detail')],rows});}
  else sections.push({type:'note',title:t('نتيجة المسح','Scan result'),
   text:(r.msg||t('غير معروف','Unknown'))+(r.raw?'\n'+r.raw:'')});}
 else sections.push({type:'note',title:t('نتيجة المسح','Scan result'),
  text:t('لا نتيجة مسح بعد — امسح رمزًا أو الصق نصه ثم اعرض التفاصيل، وبعدها يخرج النموذج بالنتيجة الظاهرة.',
   'No scan result yet — scan a code or paste its text and show details; the form then carries the visible result.')});
 if(lastLabel){const r=lastLabel;
  sections.push({type:'table',title:t('مطابقة ملصق العبوة','Container-label match'),
   headers:[t('البند','Item'),t('التفصيل','Detail')],
   rows:[[t('النتيجة','Result'),r.msg],
    ...(r.found?[[t('المادة','Substance'),dash(nm(r.item))],
     [t('الكود','Code'),dash(r.item.id)],[t('الثقة','Confidence'),r.confidence+'%'],
     [t('المكان','Location'),dash(loc(r.item))],
     [t('صحيفة المورد','Supplier sheet'),dash(r.sds.ref||r.sds.msg)]]:[])]});}
 return intlSpec('qr',t('قارئ QR والكاميرا الذكية — نتيجة الفحص','QR reader and smart camera — check result'),sections);}
function refsSpec(){
 const list=currentRefs||X.REFERENCES;
 return intlSpec('references',t('البحث المرجعي — النتائج الظاهرة','Reference search — visible results'),[
  {type:'fields',title:t('البحث','Search'),pairs:[
   {label:t('كلمة البحث','Search term'),value:dash(($('refQ')||{}).value)},
   {label:t('النتائج الظاهرة','Visible results'),value:String(list.length)},
   {label:t('كل المراجع','All references'),value:String(X.REFERENCES.length)}]},
  {type:'table',title:t('المراجع ومصادرها الرسمية','References and their official sources'),
   headers:[t('الكود/البند','Code/clause'),t('العنوان','Title'),t('المصدر','Source'),
    t('التاريخ','Date'),t('الدولة','Country'),t('الدرس لموقعك','Lesson for your site'),t('الرابط الرسمي','Official link')],
   rows:list.map(r=>[dash(lang==='en'?(r.codeEn||r.code):r.code),
    dash(lang==='en'?r.titleEn:r.title),
    dash(lang==='en'?(r.sourceEn||r.source):r.source),dash(r.date),dash(r.country),
    dash(lang==='en'?r.lessonEn:r.lesson),dash(r.url)])},
  {type:'note',title:t('حد المرجع','Reference limit'),
   text:t('النص القانوني يبقى في مصدره الرسمي لا عندنا — الملخصات بكلماتنا والرابط يوصلك للأصل.',
    'Legal text stays at its official source, not with us — summaries are in our words and the link reaches the original.')}],true);}
function newsSpec(){
 const fresh=X.feedFreshness(X.FEED,today(),lang);
 const list=currentFeed||X.filterFeed(X.FEED,{});
 return intlSpec('news',t('حوادث ودروس وأخبار السلامة — الظاهر الآن','Incidents, lessons and safety news — currently shown'),[
  {type:'fields',title:t('الملخص','Summary'),pairs:[
   {label:t('العناصر الظاهرة','Visible items'),value:String(list.length)},
   {label:t('آخر تحديث','Latest'),value:fresh.latest},
   {label:t('حالة القسم','Section status'),value:fresh.msg}]},
  {type:'table',title:t('الحوادث والأخبار ودروسها','Incidents, news and their lessons'),
   headers:[t('التاريخ','Date'),t('العنوان','Title'),t('المصدر','Source'),t('الدولة','Country'),
    t('الدرس لموقعك','Lesson for your site'),t('المصدر الرسمي','Official source')],
   rows:list.map(i=>[i.date,dash(lang==='en'?i.titleEn:i.title),
    dash(lang==='en'?(i.sourceEn||i.source):i.source),dash(i.country),
    dash(lang==='en'?i.lessonEn:i.lesson),dash(i.url)])}],true);}

/* ---------- Home tiles (mounted inside modules home) ---------- */
function mountHome(el){if(!el)return;lang=localStorage.getItem('safety-inspection-lang')==='en'?'en':'ar';
 const alerts=X.expiryAlerts(store.workers,today(),lang).length;
 const tiles=[
  ['passport','🪪',t('جواز السلامة وبوابة التصريح','Safety passport and permit gate'),
   t('ملف كل عامل وشهاداته ولياقته — شهادة منتهية واحدة تحظر التصريح كله بلا تجاوز.','Each worker file, certificates and fitness — one expired certificate blocks the whole permit, no override.')],
  ['chemicals','🧪',t('سجل الكيماويات العربي','Chemical register'),
   t('كل عبوة ببطاقة ومرجع صحيفة موردها وتنبيه مراجعة — وبلا صحيفة: لا استخدام.','Every container with a card, supplier-sheet reference and review alert — no sheet, no use.')],
  ['qr','📷',t('قارئ QR والكاميرا الذكية','QR reader and smart camera'),
   t('امسح رمز أي مادة أو معدة أو عامل، أو صوّر ملصق عبوة فيطابق السجل.','Scan any substance, equipment or worker code, or photograph a label to match the register.')],
  ['refs','🔎',t('البحث المرجعي','Reference search'),
   t('ابحث عن بند أو مواصفة واصِل لمصدرها الرسمي مباشرة.','Search a clause or standard and reach its official source directly.')],
  ['news','📰',t('حوادث ودروس وأخبار السلامة','Incidents, lessons and safety news'),
   t('حوادث عالمية بدروس عملية وقوانين جديدة — كل خبر بمصدره وتاريخه.','World incidents with practical lessons and new laws — every item with source and date.')]];
 el.innerHTML='<div class="card"><h2>'+t('جواز السلامة والكيماويات والمرجع','Passport, chemicals and reference')+'</h2>'+
  (alerts?'<p class="note">⚠ '+alerts+' '+t('تنبيه انتهاء شهادة/لياقة خلال 60 يومًا أو منتهٍ — افتح جواز السلامة.','certificate/fitness expiry alerts within 60 days or expired — open the safety passport.')+'</p>':'')+
  '<div class="mod-grid">'+tiles.map(x=>'<button type="button" class="mod-tile" data-x="'+x[0]+'"><strong>'+x[1]+' '+esc(x[2])+'</strong><span>'+esc(x[3])+'</span></button>').join('')+'</div>'+demoNote()+'</div>';
 el.querySelectorAll('[data-x]').forEach(b=>b.onclick=()=>open(b.dataset.x));}
function open(kind){lang=localStorage.getItem('safety-inspection-lang')==='en'?'en':'ar';
 ({passport:renderPassport,chemicals:renderChemicals,qr:renderQr,refs:renderRefs,news:renderNews}[kind]||renderPassport)();
 window.scrollTo({top:0});}
/* ---------- Passport + hard gate ---------- */
function workerCard(w){const med=X.docStatus(w.medical,today());
 const medTxt=!w.medical||!w.medical.expiry?t('لا لياقة مسجلة','No fitness on record')
  :t('لياقة حتى ','Fitness until ')+w.medical.expiry+(med.state==='expired'?t(' — منتهية',' — expired'):med.state==='expiring'?t(' — قريبة الانتهاء',' — expiring soon'):'');
 return'<div class="rec-card"><p><strong>'+esc(nm(w))+'</strong> <span class="meta">'+esc(w.id)+(w.sample?' · '+t('عينة افتراضية','sample'):'')+'</span></p>'+
  '<p class="meta">'+esc(lang==='en'?(w.jobEn||w.job||''):(w.job||''))+' · '+esc(medTxt)+'</p>'+
  '<p class="meta">'+(w.certs||[]).map(c=>{const st=X.docStatus(c,today());
   return esc(X.CERT_LABELS[c.code]?X.CERT_LABELS[c.code][lang]:c.code)+' '+esc(c.expiry)+(st.state==='expired'?' ⛔':st.state==='expiring'?' ⚠':' ✓');}).join(' · ')+'</p>'+
  (w.sample?'':'<div class="row"><button type="button" class="small alt" data-editw="'+esc(w.id)+'">'+t('تعديل','Edit')+'</button><button type="button" class="small danger2" data-delw="'+esc(w.id)+'">'+t('حذف','Delete')+'</button></div>')+'</div>';}
function gateHTML(prefix){return'<h3>'+t('بوابة إصدار التصريح — بلا زر تجاوز','Permit issue gate — no override button')+'</h3>'+
 '<label>'+t('نوع التصريح','Permit type')+'</label><select id="'+prefix+'Type">'+
 Object.keys(X.PERMIT_REQUIREMENTS).map(k=>'<option value="'+k+'">'+esc(X.PERMIT_REQUIREMENTS[k].label[lang])+'</option>').join('')+'</select>'+
 '<label>'+t('العمال في التصريح','Workers on the permit')+'</label>'+
 store.workers.map(w=>'<label style="display:block;font-weight:400"><input type="checkbox" data-gw="'+esc(w.id)+'" style="width:auto"> '+esc(nm(w))+'</label>').join('')+
 '<div class="row"><button type="button" id="'+prefix+'Check">'+t('افحص البوابة','Check the gate')+'</button>'+
 '<button type="button" class="alt" id="'+prefix+'Share" style="display:none">'+t('مشاركة قرار البوابة','Share gate decision')+'</button></div>'+
 '<div id="'+prefix+'Result"></div>'+
 '<p class="note">'+t('عامل واحد بشهادة ناقصة أو منتهية أو لياقة منتهية يحظر التصريح كله. الحل: تجديد المستند أو استبدال العامل — لا يوجد تجاوز داخل البرنامج، وكل فحص يُسجل في سجل التدقيق.',
  'One worker with a missing/expired certificate or expired fitness blocks the whole permit. Fix: renew the document or replace the worker — there is no override in the app, and every check is audit-logged.')+'</p>';}
function wireGate(prefix){let lastText='';
 const btn=$(prefix+'Check');if(!btn)return;
 btn.onclick=()=>{const type=$(prefix+'Type').value;
  const ids=[...document.querySelectorAll('[data-gw]:checked')].map(c=>c.dataset.gw);
  const workers=store.workers.filter(w=>ids.includes(w.id));
  const r=X.checkPermit(workers,type,today(),lang);
  /* Fitness-documentation hard gate (v12): undocumented/expired blocks too. */
  if(window.HSEyeFitnessReadinessUI){
   const fg=window.HSEyeFitnessReadinessUI.gateForNames(workers.map(w=>w.name));
   if(fg&&!fg.issuable){r.issuable=false;
    r.decision=t('⛔ محظور — لا يُصدر التصريح','BLOCKED — permit must not be issued');
    fg.results.forEach(x=>{if(x.allowed)return;
     const row=r.results.find(y=>y.worker===x.worker||y.worker===nm(workers.find(w=>w.name===x.worker)||{}));
     if(row){row.allowed=false;x.reasons.forEach(s2=>row.reasons.push(s2));}});}}
  store.audit.unshift({at:new Date().toISOString(),type,workers:ids,issuable:r.issuable,decision:r.decision});
  store.audit=store.audit.slice(0,100);save();
  const lines=[t('عين السلامة HSEye — قرار بوابة التصريح','HSEye — Permit gate decision'),
   t('النوع: ','Type: ')+X.PERMIT_REQUIREMENTS[type].label[lang],t('التاريخ: ','Date: ')+today(),r.decision];
  r.results.forEach(x=>{lines.push('- '+x.worker+': '+(x.allowed?t('مسموح','allowed'):t('محظور','blocked')));
   x.reasons.forEach(s=>lines.push('   ⛔ '+s));x.warnings.forEach(s=>lines.push('   ⚠ '+s));});
  lastGate={typeLabel:X.PERMIT_REQUIREMENTS[type].label[lang],date:today(),decision:r.decision,results:r.results};
  lastText=lines.join('\n')+stamp();
  $(prefix+'Result').innerHTML='<div class="rec-card"><p><strong>'+esc(r.decision)+'</strong></p>'+
   r.results.map(x=>'<p>'+esc(x.worker)+': '+(x.allowed?'✓ '+t('مسموح','allowed'):'⛔ '+t('محظور','blocked'))+
    x.reasons.map(s=>'<br>⛔ '+esc(s)).join('')+x.warnings.map(s=>'<br>⚠ '+esc(s)).join('')+'</p>').join('')+'</div>';
  const sh=$(prefix+'Share');sh.style.display='';sh.onclick=()=>shareReport(lastText);};}
function renderPassport(){const root=$('modulesRoot');
 const alerts=X.expiryAlerts(store.workers,today(),lang);
 root.innerHTML='<div class="card">'+backBtn()+'<h2>🪪 '+t('جواز السلامة الرقمي','Digital safety passport')+'</h2>'+
  '<p class="tagline">'+t('ملف سلامة لكل عامل: تدريب وشهادات ولياقة طبية وقيود تشغيلية فقط — بلا تشخيصات. العينات افتراضية موسومة؛ ادخل عمالك الحقيقيين.',
   'A safety file per worker: training, certificates, medical fitness and operational restrictions only — no diagnoses. Samples are labelled; enter your real workers.')+'</p>'+demoNote()+
  (alerts.length?'<h3>⚠ '+t('تنبيهات الانتهاء (60/30/7)','Expiry alerts (60/30/7)')+'</h3>'+alerts.slice(0,15).map(a=>'<p class="meta">'+esc(a.worker)+' — '+esc(a.doc)+': '+esc(a.level)+' ('+a.days+' '+t('يوم','days')+')</p>').join(''):'')+
  '<h3>'+t('العمال','Workers')+' ('+store.workers.length+')</h3>'+store.workers.map(workerCard).join('')+
  '<h3>'+t(editWorker?'تعديل عامل محفوظ':'إضافة عامل',editWorker?'Edit saved worker':'Add worker')+'</h3>'+
  '<label>'+t('الاسم','Name')+'</label><input id="wName">'+
  '<label>'+t('الوظيفة','Job')+'</label><input id="wJob">'+
  '<label>'+t('انتهاء اللياقة الطبية','Medical fitness expiry')+'</label><input id="wMed" type="date">'+
  '<label>'+t('حالة اللياقة','Fitness status')+'</label><select id="wFit"><option value="fit">'+t('لائق','Fit')+'</option><option value="fit-with-restrictions">'+t('لائق بقيود','Fit with restrictions')+'</option><option value="unfit">'+t('غير لائق','Unfit')+'</option></select>'+
  '<label>'+t('شهادة','Certificate')+'</label><select id="wCert">'+Object.keys(X.CERT_LABELS).map(k=>'<option value="'+k+'">'+esc(X.CERT_LABELS[k][lang])+'</option>').join('')+'</select>'+
  '<label>'+t('انتهاء الشهادة','Certificate expiry')+'</label><input id="wCertExp" type="date">'+
  '<div class="row"><button type="button" id="wAdd">'+t(editWorker?'حفظ التعديل':'حفظ العامل',editWorker?'Save edit':'Save worker')+'</button>'+(editWorker?'<button type="button" class="alt" id="wCancelEdit">'+t('إلغاء التعديل','Cancel edit')+'</button>':'')+'</div><p class="note" id="wMsg"></p>'+
  intlRowHTML('passport')+gateHTML('gate')+
  (store.audit.length?'<h3>'+t('سجل تدقيق البوابة','Gate audit log')+'</h3>'+store.audit.slice(0,8).map(a=>'<p class="meta">'+esc(a.at.slice(0,16).replace('T',' '))+' — '+esc(X.PERMIT_REQUIREMENTS[a.type]?X.PERMIT_REQUIREMENTS[a.type].label[lang]:a.type)+': '+(a.issuable?t('يُصدر التصريح','Permit may be issued'):t('محظور — لا يُصدر التصريح','BLOCKED — permit must not be issued'))+'</p>').join(''):'')+
  '</div>';
 wireBack();wireGate('gate');wireIntl('passport',passportSpec);
 root.querySelectorAll('[data-editw]').forEach(b=>b.onclick=()=>{const w=store.workers.find(x=>x.id===b.dataset.editw);
  if(!w||w.sample)return;editWorker=w.id;renderPassport();
  $('wName').value=w.name||'';$('wJob').value=w.job||'';
  $('wMed').value=(w.medical&&w.medical.expiry)||'';
  $('wFit').value=(w.medical&&w.medical.fitness)||'fit';
  const c0=(w.certs||[])[0];if(c0){$('wCert').value=c0.code;$('wCertExp').value=c0.expiry||'';}
  const f=$('wName');if(f.scrollIntoView)f.scrollIntoView({behavior:'smooth',block:'center'});if(f.focus)f.focus();});
 root.querySelectorAll('[data-delw]').forEach(b=>b.onclick=()=>{if(editWorker===b.dataset.delw)editWorker=null;
  store.workers=store.workers.filter(w=>w.id!==b.dataset.delw);save();renderPassport();});
 const wCancel=$('wCancelEdit');if(wCancel)wCancel.onclick=()=>{editWorker=null;renderPassport();};
 $('wAdd').onclick=()=>{if(!editWorker&&demoFull()){$('wMsg').textContent=t('وصلت لحد النسخة التجريبية (10 سجلات).','Demo limit reached (10 records).');return;}
  const name=$('wName').value.trim();if(!name){$('wMsg').textContent=t('اكتب اسم العامل أولًا.','Enter the worker name first.');return;}
  const old=editWorker?store.workers.find(x=>x.id===editWorker):null;
  if(editWorker&&!old){editWorker=null;renderPassport();return;}
  const certForm=$('wCertExp').value?{code:$('wCert').value,expiry:$('wCertExp').value}:null;
  if(old){const rest=(old.certs||[]).slice(1);
   const rec=Object.assign({},old,{name,job:$('wJob').value.trim(),
    medical:$('wMed').value?{expiry:$('wMed').value,fitness:$('wFit').value,
     restrictions:(old.medical&&old.medical.restrictions)||[]}:null,
    certs:certForm?[certForm].concat(rest):rest});
   if(name!==old.name)delete rec.nameEn;
   if(rec.job!==old.job)delete rec.jobEn;
   store.workers=store.workers.map(w=>w.id===old.id?rec:w);editWorker=null;}
  else store.workers.push({id:'W-'+Date.now().toString(36).toUpperCase(),name,job:$('wJob').value.trim(),
   medical:$('wMed').value?{expiry:$('wMed').value,fitness:$('wFit').value,restrictions:[]}:null,
   certs:certForm?[certForm]:[]});
  save();renderPassport();};}
/* ---------- Chemicals ---------- */
function chemCard(c){const st=X.chemicalStatus(c,today(),lang);
 const link='https://engabdelmonie.github.io/safety-inspection/#chemical/'+c.id;
 return'<div class="rec-card"><p><strong>'+esc(nm(c))+'</strong> <span class="meta">'+esc(c.id)+(c.sample?' · '+t('عينة افتراضية','sample'):'')+'</span></p>'+
  '<p class="meta">'+esc(loc(c))+' · '+esc(c.qty||'')+' '+esc(lang==='en'?(c.unitEn||c.unit||''):(c.unit||''))+' · '+esc(lang==='en'?(c.containerEn||c.container||''):(c.container||''))+'</p>'+
  '<p>'+(st.code==='ok'?'✓':st.code==='missing'?'⛔':'⚠')+' '+esc(st.label)+
  (c.sdsRef?' · '+esc(c.sdsRef)+' · '+t('مراجعة ','review ')+esc(c.sdsReviewDate||''):'')+'</p>'+
  '<p class="meta">'+t('رابط البطاقة (يُطبع بجانب QR): ','Card link (printed beside the QR): ')+esc(link)+'</p>'+
  '<div class="row"><button type="button" class="small alt" data-sharechem="'+esc(c.id)+'">'+t('مشاركة البطاقة','Share card')+'</button>'+
  (c.sample?'':'<button type="button" class="small alt" data-editchem="'+esc(c.id)+'">'+t('تعديل','Edit')+'</button><button type="button" class="small danger2" data-delchem="'+esc(c.id)+'">'+t('حذف','Delete')+'</button>')+'</div></div>';}
function renderChemicals(){const root=$('modulesRoot');
 root.innerHTML='<div class="card">'+backBtn()+'<h2>🧪 '+t('سجل الكيماويات العربي','Chemical register')+'</h2>'+
  '<p class="tagline">'+t('كل عبوة — خاصة المنقولة بلا ملصق — لها بطاقة عربية ومرجع صحيفة موردها. الاحتياطات والإسعافات ومهمات الوقاية تُنقل حرفيًا من صحيفة المورد عند الإدخال؛ البرنامج لا يؤلف صحيفة ولا يصنف مادة.',
   'Every container — especially decanted unlabelled ones — gets an Arabic card and its supplier-sheet reference. Precautions, first aid and PPE are copied verbatim from the supplier sheet; the app never authors a sheet or classifies a substance.')+'</p>'+demoNote()+intlRowHTML('chem')+
  store.chemicals.map(chemCard).join('')+
  '<h3>'+t(editChem?'تعديل مادة محفوظة':'إضافة مادة',editChem?'Edit saved substance':'Add substance')+'</h3>'+
  '<label>'+t('اسم المادة كما على عبوة المورد','Substance name as on the supplier container')+'</label><input id="cName">'+
  '<label>'+t('مكان التخزين','Storage location')+'</label><input id="cLoc">'+
  '<label>'+t('الكمية والوحدة','Quantity and unit')+'</label><input id="cQty" placeholder="20 L">'+
  '<label>'+t('مرجع صحيفة سلامة المورد SDS','Supplier SDS reference')+'</label><input id="cSds">'+
  '<label>'+t('تاريخ مراجعة الصحيفة','SDS review date')+'</label><input id="cSdsDate" type="date">'+
  '<div class="row"><button type="button" id="cAdd">'+t(editChem?'حفظ التعديل':'حفظ المادة',editChem?'Save edit':'Save substance')+'</button>'+(editChem?'<button type="button" class="alt" id="cCancelEdit">'+t('إلغاء التعديل','Cancel edit')+'</button>':'')+'</div><p class="note" id="cMsg"></p></div>';
 wireBack();wireIntl('chem',chemicalsSpec);
 root.querySelectorAll('[data-editchem]').forEach(b=>b.onclick=()=>{const c=store.chemicals.find(x=>x.id===b.dataset.editchem);
  if(!c||c.sample)return;editChem=c.id;renderChemicals();
  $('cName').value=c.name||'';$('cLoc').value=c.location||'';
  $('cQty').value=[c.qty,c.unit].filter(Boolean).join(' ');
  $('cSds').value=c.sdsRef||'';$('cSdsDate').value=c.sdsReviewDate||'';
  const f=$('cName');if(f.scrollIntoView)f.scrollIntoView({behavior:'smooth',block:'center'});if(f.focus)f.focus();});
 root.querySelectorAll('[data-delchem]').forEach(b=>b.onclick=()=>{if(editChem===b.dataset.delchem)editChem=null;
  store.chemicals=store.chemicals.filter(c=>c.id!==b.dataset.delchem);save();renderChemicals();});
 const cCancel=$('cCancelEdit');if(cCancel)cCancel.onclick=()=>{editChem=null;renderChemicals();};
 root.querySelectorAll('[data-sharechem]').forEach(b=>b.onclick=()=>{const c=store.chemicals.find(x=>x.id===b.dataset.sharechem);
  const st=X.chemicalStatus(c,today(),lang);
  shareReport([t('بطاقة مادة — عين السلامة HSEye','Substance card — HSEye'),nm(c)+' ('+c.id+')',
   t('المكان: ','Location: ')+loc(c),t('الحالة: ','Status: ')+st.label,
   t('صحيفة المورد: ','Supplier sheet: ')+(c.sdsRef||t('لا توجد — لا استخدام','none — do not use')),
   'https://engabdelmonie.github.io/safety-inspection/#chemical/'+c.id].join('\n')+stamp());});
 $('cAdd').onclick=()=>{if(!editChem&&demoFull()){$('cMsg').textContent=t('وصلت لحد النسخة التجريبية (10 سجلات).','Demo limit reached (10 records).');return;}
  const name=$('cName').value.trim();if(!name){$('cMsg').textContent=t('اكتب اسم المادة أولًا.','Enter the substance name first.');return;}
  const old=editChem?store.chemicals.find(x=>x.id===editChem):null;
  if(editChem&&!old){editChem=null;renderChemicals();return;}
  const q=$('cQty').value.trim().split(/\s+/);
  if(old){const rec=Object.assign({},old,{name,keywords:[name.toLowerCase()],
    location:$('cLoc').value.trim(),qty:q[0]||'',unit:q.slice(1).join(' '),
    sdsRef:$('cSds').value.trim()||null,sdsReviewDate:$('cSdsDate').value||null});
   if(name!==old.name)delete rec.nameEn;
   if(rec.location!==old.location)delete rec.locationEn;
   if(rec.unit!==old.unit)delete rec.unitEn;
   store.chemicals=store.chemicals.map(c=>c.id===old.id?rec:c);editChem=null;}
  else store.chemicals.push({id:'CHEM-'+Date.now().toString(36).toUpperCase(),name,keywords:[name.toLowerCase()],
   location:$('cLoc').value.trim(),qty:q[0]||'',unit:q.slice(1).join(' '),container:'',
   sdsRef:$('cSds').value.trim()||null,sdsReviewDate:$('cSdsDate').value||null});
  save();renderChemicals();};}
/* ---------- QR + smart camera ---------- */
function db(){return{chemicals:store.chemicals,equipment:store.equipment,workers:store.workers,
 cards:[],references:X.REFERENCES};}
function resultHTML(r){if(!r.found)return'<div class="rec-card"><p>⛔ '+esc(r.msg||t('غير معروف','Unknown'))+'</p>'+
  (r.type==='external-url'?'<p class="meta">'+esc(r.raw)+'</p><div class="row"><button type="button" class="small alt" id="qrOpenExt">'+t('افتح الرابط الخارجي بعد تأكيدي','Open external link — I confirm')+'</button></div>':'')+'</div>';
 const it=r.item;let h='<div class="rec-card"><p><strong>'+esc(nm(it)||it.code||it.id)+'</strong> <span class="meta">'+esc(it.id)+'</span></p>';
 if(r.type==='chemical'){const st=X.chemicalStatus(it,today(),lang);
  h+='<p class="meta">'+esc(loc(it))+'</p><p>'+esc(st.label)+(it.sdsRef?' · '+esc(it.sdsRef):'')+'</p>';}
 else if(r.type==='equipment')h+='<p class="meta">'+esc(loc(it))+'</p><p>'+t('آخر فحص: ','Last inspection: ')+esc(it.lastInspection||'—')+' · '+t('التالي: ','Next: ')+esc(it.nextInspection||'—')+'</p>';
 else if(r.type==='worker')h+=workerCard(it);
 else if(r.type==='reference')h+='<p>'+esc(lang==='en'?it.titleEn:it.title)+'</p><p class="meta">'+esc(lang==='en'?(it.sourceEn||it.source):it.source)+' · '+esc(it.date)+'</p><p><a href="'+esc(it.url)+'" target="_blank" rel="noopener">'+esc(it.url)+'</a></p>';
 return h+'</div>';}
function renderQr(){const root=$('modulesRoot');let stream=null;
 root.innerHTML='<div class="card">'+backBtn()+'<h2>📷 '+t('قارئ QR والكاميرا الذكية','QR reader and smart camera')+'</h2>'+
  '<p class="tagline">'+t('امسح رمز مادة أو معدة أو عامل أو مرجع فتظهر تفاصيله من سجلاتك. رمز غريب أو بلا سجل = غير معروف، بلا اختراع.',
   'Scan a substance, equipment, worker or reference code to see its details from your records. A foreign or unrecorded code is unknown — nothing invented.')+'</p>'+demoNote()+
  '<div class="row"><button type="button" id="qrCam">'+t('افتح الكاميرا وامسح QR','Open camera and scan QR')+'</button></div>'+
  '<video id="qrVideo" playsinline style="width:100%;border-radius:12px;display:none"></video>'+
  '<label>'+t('أو الصق نص الرمز/الرابط','Or paste the code/link text')+'</label><input id="qrText" placeholder="CHEM-001">'+
  '<div class="row"><button type="button" class="alt" id="qrGo">'+t('اعرض التفاصيل','Show details')+'</button></div>'+
  '<div id="qrResult"></div>'+
  '<h3>'+t('الكاميرا الذكية — صوّر ملصق العبوة','Smart camera — photograph the container label')+'</h3>'+
  '<p class="note">'+t('الصورة تُقرأ بمفتاح Gemini الخاص بك إن أدخلته في إعدادات الذكاء الاصطناعي، ويُطابَق النص المقروء ضد سجل الكيماويات فقط. بلا مفتاح: اكتب نص الملصق بنفسك. المطابقة الضعيفة تحتاج تأكيدك، والمادة بلا صحيفة مورد: لا استخدام.',
   'The photo is read with your own Gemini key if you entered one in AI settings, and the read text is matched against the chemical register only. Without a key, type the label text yourself. A weak match needs your confirmation; a substance without a supplier sheet must not be used.')+'</p>'+
  '<input type="file" id="labelPhoto" accept="image/*" capture="environment">'+
  '<label>'+t('نص الملصق المقروء','Label text read')+'</label><textarea id="labelText" rows="2"></textarea>'+
  '<div class="row"><button type="button" id="labelGo">'+t('طابِق مع السجل','Match against register')+'</button></div>'+
  '<div id="labelResult"></div><p class="note" id="qrMsg"></p>'+intlRowHTML('qr')+'</div>';
 wireBack();wireIntl('qr',qrSpec);
 const show=r=>{lastQr=r;$('qrResult').innerHTML=resultHTML(r);
  const ext=$('qrOpenExt');if(ext)ext.onclick=()=>window.open(r.raw,'_blank','noopener');};
 $('qrGo').onclick=()=>show(X.resolveQr($('qrText').value,db(),lang));
 $('qrCam').onclick=async()=>{const msg=$('qrMsg');
  if(!('BarcodeDetector' in window)){msg.textContent=t('متصفحك لا يدعم قراءة QR بالكاميرا — الصق نص الرمز أو جرّب Chrome على أندرويد.',
   'Your browser does not support camera QR reading — paste the code text or try Chrome on Android.');return;}
  try{stream=await navigator.mediaDevices.getUserMedia({video:{facingMode:'environment'}});
   const v=$('qrVideo');v.srcObject=stream;v.style.display='block';await v.play();
   const det=new BarcodeDetector({formats:['qr_code']});
   const tick=async()=>{if(!stream)return;
    try{const codes=await det.detect(v);
     if(codes.length){const val=codes[0].rawValue;$('qrText').value=val;show(X.resolveQr(val,db(),lang));
      stream.getTracks().forEach(tr=>tr.stop());stream=null;v.style.display='none';return;}}catch(e){}
    requestAnimationFrame(tick);};
   tick();
  }catch(e){msg.textContent=t('تعذر فتح الكاميرا — اسمح بالكاميرا أو الصق نص الرمز.','Could not open the camera — allow camera access or paste the code text.');}};
 $('labelPhoto').onchange=async e=>{const f=e.target.files[0];if(!f)return;const msg=$('qrMsg');
  let s={};try{s=JSON.parse(localStorage.getItem('safety-inspection-gemini')||'{}');}catch(err){}
  if(!s.key){msg.textContent=t('لا يوجد مفتاح Gemini محفوظ — اكتب نص الملصق بنفسك في الخانة، أو أدخل مفتاحك في إعدادات الذكاء الاصطناعي.',
   'No Gemini key saved — type the label text yourself, or enter your key in AI settings.');return;}
  msg.textContent=t('جارٍ قراءة الملصق بمفتاحك…','Reading the label with your key…');
  try{const b64=await new Promise((res,rej)=>{const r=new FileReader();
    r.onload=()=>res(String(r.result).split(',')[1]);r.onerror=rej;r.readAsDataURL(f);});
   const resp=await fetch('https://generativelanguage.googleapis.com/v1beta/models/'+(s.model||'gemini-3.5-flash')+':generateContent',
    {method:'POST',headers:{'Content-Type':'application/json','x-goog-api-key':s.key},
     body:JSON.stringify({contents:[{parts:[{text:'Read only the text printed on this container label. Reply with the label text exactly, nothing else. If unreadable reply: UNREADABLE'},
      {inline_data:{mime_type:f.type||'image/jpeg',data:b64}}]}]})});
   const j=await resp.json();
   const txt=((j.candidates||[])[0]?.content?.parts||[]).map(p=>p.text||'').join(' ').trim();
   if(!txt||txt==='UNREADABLE'){msg.textContent=t('لم يُقرأ نص واضح من الصورة — المادة غير معروفة.','No clear text read from the photo — substance unknown.');return;}
   $('labelText').value=txt;msg.textContent=t('اتقرأ الملصق — راجع النص ثم طابِق.','Label read — review the text, then match.');
  }catch(err){msg.textContent=t('تعذرت القراءة — اكتب نص الملصق بنفسك.','Reading failed — type the label text yourself.');}};
 $('labelGo').onclick=()=>{const r=X.matchChemicalFromLabel($('labelText').value,store.chemicals,lang);lastLabel=r;
  $('labelResult').innerHTML='<div class="rec-card"><p>'+(r.found?'✓':'⛔')+' '+esc(r.msg)+'</p>'+
   (r.found?'<p><strong>'+esc(nm(r.item))+'</strong> <span class="meta">'+esc(r.item.id)+' · '+r.confidence+'%</span></p>'+
    '<p class="meta">'+esc(loc(r.item))+'</p><p>'+esc(r.sds.ref?r.sds.ref:r.sds.msg)+'</p>':'')+'</div>';};}
/* ---------- References ---------- */
function refCard(r){return'<div class="rec-card"><p><strong>'+esc(lang==='en'?(r.codeEn||r.code):r.code)+'</strong></p>'+
 '<p>'+esc(lang==='en'?r.titleEn:r.title)+'</p>'+
 '<p class="meta">'+esc(lang==='en'?(r.sourceEn||r.source):r.source)+' · '+esc(r.date)+' · '+esc(countryLabel(r.country))+'</p>'+
 '<p>'+esc(lang==='en'?r.lessonEn:r.lesson)+'</p>'+
 '<p><a href="'+esc(r.url)+'" target="_blank" rel="noopener">'+t('افتح المصدر الرسمي','Open the official source')+'</a></p></div>';}
function renderRefs(){const root=$('modulesRoot');
 root.innerHTML='<div class="card">'+backBtn()+'<h2>🔎 '+t('البحث المرجعي','Reference search')+'</h2>'+
  '<p class="tagline">'+t('ابحث برقم البند أو اسم المواصفة أو كلمة — النتيجة توصلك للمصدر الرسمي مباشرة، والنص القانوني يبقى في مصدره لا عندنا.',
   'Search by clause number, standard name or keyword — results take you straight to the official source; legal text stays at its source, not with us.')+'</p>'+
  intlRowHTML('refs')+'<label>'+t('ابحث','Search')+'</label><input id="refQ" placeholder="'+t('مثال: 249 أو SDS أو نظام العمل','e.g. 249, SDS, labour law')+'">'+
  '<div id="refList">'+X.REFERENCES.map(refCard).join('')+'</div></div>';
 wireBack();currentRefs=X.REFERENCES;wireIntl('refs',refsSpec);
 $('refQ').oninput=e=>{const res=X.searchReferences(e.target.value,X.REFERENCES);currentRefs=res;
  $('refList').innerHTML=res.length?res.map(refCard).join('')
   :'<p class="note">'+t('لا نتيجة مؤكدة — جرّب رقم البند أو اسم الجهة الرسمية.','No confirmed result — try the clause number or official body name.')+'</p>';};}
/* ---------- Incidents & news ---------- */
function renderNews(){const root=$('modulesRoot');
 const fresh=X.feedFreshness(X.FEED,today(),lang);
 const item=i=>'<div class="rec-card"><p><strong>'+esc(lang==='en'?i.titleEn:i.title)+'</strong></p>'+
  '<p class="meta">'+esc(i.date)+' · '+esc(lang==='en'?(i.sourceEn||i.source):i.source)+' · '+esc(countryLabel(i.country))+'</p>'+
  '<p><strong>'+t('الدرس لموقعك: ','Lesson for your site: ')+'</strong>'+esc(lang==='en'?i.lessonEn:i.lesson)+'</p>'+
  '<p><a href="'+esc(i.url)+'" target="_blank" rel="noopener">'+t('المصدر الرسمي','Official source')+'</a></p></div>';
 root.innerHTML='<div class="card">'+backBtn()+'<h2>📰 '+t('حوادث ودروس وأخبار السلامة','Incidents, lessons and safety news')+'</h2>'+
  '<p class="tagline">'+t('كل خبر أو حادث بمصدره الرسمي وتاريخه الحقيقي ودرس عملي لموقعك. آخر تحديث: ','Every item with its official source, true date and a practical lesson. Latest: ')+esc(fresh.latest)+' — '+esc(fresh.msg)+'.</p>'+
  '<div class="row"><button type="button" class="small alt" data-feed="all">'+t('الكل','All')+'</button>'+
  '<button type="button" class="small alt" data-feed="incident">'+t('حوادث ودروس','Incidents')+'</button>'+
  '<button type="button" class="small alt" data-feed="law">'+t('قوانين وأخبار','Laws and news')+'</button></div>'+
  intlRowHTML('news')+'<div id="feedList">'+X.filterFeed(X.FEED,{}).map(item).join('')+'</div></div>';
 wireBack();currentFeed=X.filterFeed(X.FEED,{});wireIntl('news',newsSpec);
 root.querySelectorAll('[data-feed]').forEach(b=>b.onclick=()=>{
  currentFeed=X.filterFeed(X.FEED,b.dataset.feed==='all'?{}:{category:b.dataset.feed});
  $('feedList').innerHTML=currentFeed.map(item).join('');});}
/* PTW module hook: same hard gate inside the permit form */
function mountPtwGate(el){if(!el)return;lang=localStorage.getItem('safety-inspection-lang')==='en'?'en':'ar';
 el.innerHTML='<div class="card" style="background:#fff8ec">'+gateHTML('ptwGate')+'</div>';wireGate('ptwGate');}
window.HSEyeExtras={mountHome,mountPtwGate,open};
})();
