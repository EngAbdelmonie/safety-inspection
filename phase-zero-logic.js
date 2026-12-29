/* HSEye Phase Zero — pure logic (owner-approved 2026-12-27, QC-2026-2140).
   Local continuity only: encrypted backup validation, safe CSV import,
   local reminders, manual WhatsApp share, licence register, registered-only
   referral, complete Excel inventory and weekly management pack.
   No server, account, push service or automatic external notification. */
(function(root,factory){const api=factory();if(typeof module!=='undefined'&&module.exports)module.exports=api;else root.HSEyePhaseZero=api;})(typeof self!=='undefined'?self:this,function(){
'use strict';
const BACKUP_FORMAT='hseye-encrypted-backup',BACKUP_VERSION=1;
const EXCLUDED_KEYS=['safety-inspection-gemini','hseye-pin-lock','hseye-device-salt','hseye-ref'];
/* Two paid plans: Basic 2 devices (same person), Professional 3.
   Legacy consultant converts to Professional (3). Demo: no licence devices. */
const DEVICE_LIMITS={basic:2,pro:3,consultant:3,demo:0};
function normalizeTier(tier){return tier==='basic'?'basic':(tier==='pro'||tier==='consultant')?'pro':'demo';}
const REGISTERED_REFERRALS=[]; /* add a code here only when a trainer is actually issued one */
function isAppKey(k){return /^(hseye-|safety-inspection-)/.test(String(k||''));}
function backupKeys(keys){return (keys||[]).filter(k=>isAppKey(k)&&EXCLUDED_KEYS.indexOf(k)<0).sort();}
function validateEnvelope(x){
 if(!x||typeof x!=='object')return{ok:false,error:'format'};
 if(x.format!==BACKUP_FORMAT||x.version!==BACKUP_VERSION)return{ok:false,error:'version'};
 if(!x.kdf||x.kdf.name!=='PBKDF2'||x.kdf.hash!=='SHA-256'||!(x.kdf.iterations>=100000))return{ok:false,error:'kdf'};
 if(!x.cipher||x.cipher.name!=='AES-GCM')return{ok:false,error:'cipher'};
 for(const f of['salt','iv','ciphertext'])if(typeof x[f]!=='string'||x[f].length<8)return{ok:false,error:f};
 return{ok:true};
}
function validatePayload(p){
 if(!p||typeof p!=='object'||p.format!=='hseye-backup-payload'||p.version!==1)return{ok:false,error:'payload'};
 if(!p.localStorage||typeof p.localStorage!=='object'||Array.isArray(p.localStorage))return{ok:false,error:'localStorage'};
 if(!Array.isArray(p.indexedDB))return{ok:false,error:'indexedDB'};
 for(const k of Object.keys(p.localStorage)){
  if(!isAppKey(k)||EXCLUDED_KEYS.indexOf(k)>=0)return{ok:false,error:'key:'+k};
  if(typeof p.localStorage[k]!=='string')return{ok:false,error:'value:'+k};
 }
 let blobs=0;
 for(const db of p.indexedDB){
  if(!db||typeof db.name!=='string'||!Array.isArray(db.stores))return{ok:false,error:'database'};
  for(const st of db.stores){
   if(!st||typeof st.name!=='string'||!Array.isArray(st.records))return{ok:false,error:'store'};
   for(const r of st.records){
    if(!r||typeof r!=='object'||!('key' in r)||!r.value||typeof r.value!=='object')return{ok:false,error:'record'};
    const walk=v=>{if(!v||typeof v!=='object')return true;
      if(v.__hseyeBlob===1){blobs++;return typeof v.type==='string'&&typeof v.base64==='string'&&/^[A-Za-z0-9+/=]*$/.test(v.base64);}
      return Object.values(v).every(walk);};
    if(!walk(r.value))return{ok:false,error:'blob'};
   }
  }
 }
 const m=p.manifest||{};
 if(m.localKeys!==Object.keys(p.localStorage).length)return{ok:false,error:'manifest-local'};
 if(m.blobCount!==blobs)return{ok:false,error:'manifest-blobs'};
 return{ok:true,localKeys:Object.keys(p.localStorage).length,blobCount:blobs};
}
/* CSV parser: quoted cells, CRLF, BOM. Imported text is data only. */
function parseCsv(text){
 text=String(text==null?'':text).replace(/^\ufeff/,'');
 const rows=[];let row=[],cell='',q=false;
 for(let i=0;i<text.length;i++){const c=text[i],n=text[i+1];
  if(q){if(c==='"'&&n==='"'){cell+='"';i++;}else if(c==='"')q=false;else cell+=c;}
  else if(c==='"'&&cell==='')q=true;
  else if(c===','){row.push(cell);cell='';}
  else if(c==='\n'||c==='\r'){if(c==='\r'&&n==='\n')i++;row.push(cell);cell='';if(row.some(v=>String(v).trim()!==''))rows.push(row);row=[];}
  else cell+=c;
 }
 row.push(cell);if(row.some(v=>String(v).trim()!==''))rows.push(row);
 return rows;
}
const CSV_HEADERS={description:['description','desc','action','الوصف','الإجراء','الاجراء'],owner:['owner','responsible','المسؤول','المسئول'],due:['due','due date','deadline','الموعد','تاريخ الإغلاق','تاريخ الاغلاق'],severity:['severity','priority','الخطورة','الأولوية','الاولويه'],status:['status','الحالة','الحاله']};
function csvActions(text,existing,opts){
 opts=opts||{};const rows=parseCsv(text);const errors=[],out=[];
 if(rows.length<2)return{ok:false,errors:['empty'],actions:[]};
 const head=rows[0].map(h=>String(h).trim().toLowerCase());const idx={};
 for(const field of Object.keys(CSV_HEADERS))idx[field]=head.findIndex(h=>CSV_HEADERS[field].indexOf(h)>=0);
 if(idx.description<0)return{ok:false,errors:['missing-description'],actions:[]};
 if(rows.length-1>1000)return{ok:false,errors:['too-many'],actions:[]};
 const seen=new Set((existing||[]).map(r=>actionFingerprint(r)));
 let duplicates=0;
 rows.slice(1).forEach((r,i)=>{
  const get=f=>idx[f]>=0?String(r[idx[f]]==null?'':r[idx[f]]).trim():'';
  const description=get('description').slice(0,1000);
  if(!description){errors.push('row '+(i+2)+': description');return;}
  let due=get('due');let dueAt=null;
  if(due){const d=new Date(/^\d{4}-\d{2}-\d{2}$/.test(due)?due+'T23:59:59':due);
   if(isNaN(d.getTime())){errors.push('row '+(i+2)+': due');return;}dueAt=d.toISOString();}
  const sevRaw=get('severity').toLowerCase();
  const severity=/high|عال/.test(sevRaw)?'عالية':/low|منخفض/.test(sevRaw)?'منخفضة':'متوسطة';
  const closed=/closed|done|مغلق|منجز/.test(get('status').toLowerCase());
  const rec={id:'rec-csv-'+(opts.now||Date.now())+'-'+i,kind:'observation',type:'ملاحظة',description,
   severity,itemKey:null,itemText:null,itemTextEn:null,category:null,categoryEn:null,
   owner:get('owner').slice(0,200),frameId:null,frameHash:null,source:'csv-import',
   createdAt:new Date(opts.now||Date.now()).toISOString(),dueAt,status:closed?'مغلقة':'مفتوحة',
   escalated:false,closedAt:closed?new Date(opts.now||Date.now()).toISOString():null,afterFrameId:null,afterFrameHash:null};
  const fp=actionFingerprint(rec);
  if(seen.has(fp)){duplicates++;return;}
  seen.add(fp);out.push(rec);
 });
 return{ok:errors.length===0,errors,actions:out,duplicates,totalRows:rows.length-1};
}
function actionFingerprint(r){return [r&&r.description,r&&r.owner,r&&r.dueAt?String(r.dueAt).slice(0,10):''].map(v=>String(v||'').trim().toLowerCase()).join('|');}
function csvTemplate(lang){return lang==='en'
 ?'description,owner,due,severity,status\n"Replace damaged cable guard","Maintenance lead",2026-12-30,high,open\n'
 :'الوصف,المسؤول,الموعد,الخطورة,الحالة\n"استبدال واقي كابل تالف","مسؤول الصيانة",2026-12-30,عالية,مفتوحة\n';}
/* Reminders from dated open work. Closed/done rows never remind. */
function collectReminders(stores,now,lang){ const en=lang==='en';
 const t=now?new Date(now).getTime():Date.now();const out=[];
 const add=(source,title,owner,due,status)=>{
  if(!due||/closed|done|verified|مغلق|منجز|تم التحقق/i.test(String(status||'')))return;
  const d=new Date(/^\d{4}-\d{2}-\d{2}$/.test(String(due))?due+'T23:59:59':due);
  if(isNaN(d.getTime()))return;
  const dayStart=x=>{const y=new Date(x);y.setHours(0,0,0,0);return y.getTime();};
  const days=Math.round((dayStart(d)-dayStart(t))/86400000);
  if(days<=1)out.push({source,title:String(title||'').slice(0,240),owner:String(owner||''),due:d.toISOString(),days,bucket:days<0?'overdue':days===0?'today':'tomorrow'});
 };
 const insp=stores&&stores.inspection||{};
 (insp.records||[]).forEach(r=>add('actions',r.description,r.owner,r.dueAt,r.closedAt?'closed':r.status));
 const capa=stores&&stores.capa||{};
 (capa.actions||capa.items||[]).forEach(r=>add('capa',en?(r.titleEn||r.title||r.description||r.action):(r.title||r.description||r.action),en?(r.ownerEn||r.owner):r.owner,r.dueDate||r.due,r.status));
 const kd=stores&&stores.knownDefect||{};
 (kd.defects||kd.items||[]).forEach(r=>add('known-defect',r.title||r.description||r.location,r.repairOwner||r.owner,r.repairDate||r.due,r.status));
 const oh=stores&&stores.outsideHoarding||{};
 (oh.sites||oh.items||[]).forEach(s=>(s.holdPoints||s.steps||[]).forEach(r=>add('outside-hoarding',(s.name||'')+' — '+(r.title||r.description||''),r.competentPerson||r.owner,r.dueDate||r.due,r.signedAt?'closed':r.status)));
 return out.sort((a,b)=>a.due.localeCompare(b.due));
}
function reminderText(items,lang){
 const en=lang==='en';const L=[en?'[HSEye] Manual follow-up reminder':'[عين السلامة HSEye] تذكير متابعة يدوي'];
 if(!items.length)L.push(en?'No overdue, today or tomorrow items.':'لا بنود متأخرة أو مستحقة اليوم أو غدًا.');
 items.slice(0,30).forEach((r,i)=>L.push((i+1)+'. '+(r.bucket==='overdue'?(en?'Overdue':'متأخر'):r.bucket==='today'?(en?'Due today':'مستحق اليوم'):(en?'Due tomorrow':'مستحق غدًا'))+': '+r.title+(r.owner?' — '+(en?'Owner: ':'المسؤول: ')+r.owner:'')+' — '+(en?'Due: ':'الموعد: ')+String(r.due).slice(0,10)));
 L.push(en?'Sent manually by the engineer from HSEye.':'أرسله المهندس يدويًا من عين السلامة.');
 return L.join('\n');
}
function whatsappShareUrl(text){return 'https://api.whatsapp.com/send?text='+encodeURIComponent(String(text||''));}
function cleanReferral(v){v=String(v||'').trim().toUpperCase();return /^[A-Z0-9][A-Z0-9-]{2,23}$/.test(v)?v:'';}
function referralState(v,registered){
 const code=cleanReferral(v);const list=(registered||REGISTERED_REFERRALS).map(cleanReferral);
 if(!code)return{code:'',registered:false,discount:false};
 const ok=list.indexOf(code)>=0;
 return{code,registered:ok,discount:ok,pendingVerification:!ok};
}
function licenceRegisterState(register,tier,deviceLimitOverride){
 tier=normalizeTier(tier);
 /* Signed v2 codes carry their own device limit (e.g. trainer trial = 1). */
 const limit=(tier!=='demo'&&Number.isInteger(deviceLimitOverride)&&deviceLimitOverride>=1&&deviceLimitOverride<=10)
  ?deviceLimitOverride:(DEVICE_LIMITS[tier]==null?0:DEVICE_LIMITS[tier]);
 const devices=((register&&register.devices)||[]).filter(d=>d&&d.status!=='retired');
 return{limit,used:devices.length,remaining:Math.max(0,limit-devices.length),over:limit>0&&devices.length>limit,
  canAdd:limit>0&&devices.length<limit,serverEnforced:false};
}
function addLicenceDevice(register,device,tier,deviceLimitOverride){
 register=register&&typeof register==='object'?register:{devices:[]};
 register.devices=Array.isArray(register.devices)?register.devices:[];
 const label=String(device&&device.label||'').trim().slice(0,120);
 if(!label)return{ok:false,error:'label',register};
 if(register.devices.some(d=>d.label.toLowerCase()===label.toLowerCase()&&d.status!=='retired'))return{ok:false,error:'duplicate',register};
 if(!licenceRegisterState(register,tier,deviceLimitOverride).canAdd)return{ok:false,error:'limit',register};
 register.devices.push({id:'dev-'+Date.now()+'-'+register.devices.length,label,addedAt:new Date().toISOString(),status:'active',note:String(device.note||'').slice(0,240)});
 return{ok:true,register};
}
/* Complete inventory: every app store is named, even when empty. */
const STORE_INVENTORY=[
 ['inspection','safety-inspection-v2','الفحص والإجراءات','Inspection and actions'],
 ['modules','hseye-modules-v7','الوحدات والمستندات','Modules and documents'],
 ['extras','hseye-extras-v8','أدوات إضافية','Extra tools'],
 ['attachments','hseye-attachments-v9','المرفقات','Attachments'],
 ['consultant','hseye-consultant-v10','المستشار والإشراف','Consultant and supervision'],
 ['critical','hseye-critical-controls-v11','الضوابط الحرجة','Critical controls'],
 ['fitness','hseye-fitness-readiness-v12','جاهزية اللياقة','Fitness readiness'],
 ['ownForm','hseye-own-form-v14','نموذجك','Your form'],
 ['companyManual','hseye-company-manual-v19','دليل الشركة','Company manual'],
 ['saudi','hseye-saudi-obligations-v19','الالتزامات السعودية','Saudi obligations'],
 ['egypt','hseye-egypt-obligations-v1','الالتزامات المصرية','Egypt obligations'],
 ['safeHours','hseye-safe-hours-v20','ساعات العمل الآمنة','Safe hours'],
 ['competency','hseye-competency-v21','الكفاءة','Competency'],
 ['ppe','hseye-ppe-v1','مهمات الوقاية','PPE'],
 ['wellness','hseye-wellness-v1','العافية','Wellness'],
 ['hazard','hseye-hazard-reference-v1','مرجع المخاطر','Hazard reference'],
 ['helmet','hseye-helmet-ppe-local-v1','الخوذة والأكواد','Helmet and codes'],
 ['photoDraft','hseye-photo-draft-local-v1','مسودة الصورة','Photo draft'],
 ['capa','hseye-capa-board-local-v1','CAPA وTRIR','CAPA and TRIR'],
 ['knownDefect','hseye-known-defect-local-v1','العيب المعروف','Known defect'],
 ['outsideHoarding','hseye-outside-hoarding-local-v1','خارج السور','Outside the hoarding'],
 ['brand','hseye-brand','هوية الشركة','Company identity'],
 ['licence','hseye-licence','الترخيص','Licence'],
 ['licenceRegister','hseye-licence-register-v1','سجل الأجهزة','Device register'],
 ['frames','safety-inspection-frames','بيانات اللقطات','Frame metadata']
];
function flattenStore(value,path,out,depth){
 if(depth>5||out.length>=500)return;
 if(Array.isArray(value)){value.forEach((v,i)=>{
   if(v&&typeof v==='object')out.push({path:path+'['+i+']',title:v.title||v.name||v.description||v.id||'',status:v.status||'',date:v.createdAt||v.savedAt||v.date||v.dueAt||v.dueDate||''});
   flattenStore(v,path+'['+i+']',out,depth+1);});return;}
 if(value&&typeof value==='object')for(const[k,v]of Object.entries(value)){
   if(Array.isArray(v)||(v&&typeof v==='object'))flattenStore(v,path?path+'.'+k:k,out,depth+1);
 }
}
function inventoryRows(read,lang){
 const en=lang==='en';const rows=[];
 for(const[id,key,ar,enName]of STORE_INVENTORY){
  let value=null;try{value=read(key);}catch(e){}
  const flat=[];if(value!=null)flattenStore(value,'',flat,0);
  if(!flat.length)rows.push({module:en?enName:ar,store:key,path:'',title:en?'No saved records':'لا سجلات محفوظة',status:'',date:''});
  else flat.forEach(r=>rows.push({module:en?enName:ar,store:key,path:r.path,title:String(r.title||''),status:String(r.status||''),date:String(r.date||'')}));
 }
 return rows;
}
function weeklySummary(stores,now,lang){
 const insp=stores&&stores.inspection||{};const records=insp.records||[];
 const t=now?new Date(now).getTime():Date.now();
 const closed=records.filter(r=>r.closedAt||/closed|مغلق/i.test(String(r.status||''))).length;
 const overdue=records.filter(r=>!r.closedAt&&r.dueAt&&new Date(r.dueAt).getTime()<t).length;
 const reminders=collectReminders(stores,now,lang);
 return{site:insp.site||'',inspector:insp.inspector||'',total:records.length,open:records.length-closed,closed,overdue,
  reminders:reminders.length,generatedAt:new Date(t).toISOString()};
}
function weeklyText(stores,lang,now){
 const en=lang==='en',s=weeklySummary(stores,now,lang),items=collectReminders(stores,now,lang);
 const L=[en?'HSEye weekly management pack':'ملف إدارة أسبوعي — عين السلامة HSEye',
  (en?'Site: ':'الموقع: ')+(s.site||'—'),(en?'Engineer: ':'المهندس: ')+(s.inspector||'—'),
  (en?'Actions total/open/closed/overdue: ':'الإجراءات إجمالي/مفتوحة/مغلقة/متأخرة: ')+[s.total,s.open,s.closed,s.overdue].join(' / '),''];
 L.push(reminderText(items,lang));
 L.push('',en?'Attach the weekly Excel file from HSEye for the full register and inventory.':'أرفق ملف Excel الأسبوعي من عين السلامة للسجل والجرد الكاملين.');
 return L.join('\n');
}
return{BACKUP_FORMAT,BACKUP_VERSION,EXCLUDED_KEYS,DEVICE_LIMITS,normalizeTier,REGISTERED_REFERRALS,STORE_INVENTORY,
 isAppKey,backupKeys,validateEnvelope,validatePayload,parseCsv,csvActions,csvTemplate,actionFingerprint,
 collectReminders,reminderText,whatsappShareUrl,cleanReferral,referralState,licenceRegisterState,
 addLicenceDevice,inventoryRows,weeklySummary,weeklyText};
});
