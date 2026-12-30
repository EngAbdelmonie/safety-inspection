/* HSEye Phase Zero UI — local continuity, no server or automatic sending. */
(function(){'use strict';
const P=window.HSEyePhaseZero;if(!P)return;
const $=id=>document.getElementById(id);
const lang=()=>{try{const saved=localStorage.getItem('safety-inspection-lang');if(saved==='en'||saved==='ar')return saved;const q=new URLSearchParams(location.search).get('lang');if(q==='en'||q==='ar')return q;}catch(e){}return document.documentElement.lang==='en'?'en':'ar';};
const t=(ar,en)=>lang()==='en'?en:ar;
const esc=s=>String(s==null?'':s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
function read(k){try{return JSON.parse(localStorage.getItem(k)||'null');}catch(e){return null;}}
function isDemo(){return ['basic','pro','consultant'].indexOf(window.HSEyeCurrentTier?window.HSEyeCurrentTier():'demo')<0;}
function tier(){const x=window.HSEyeCurrentTier?window.HSEyeCurrentTier():'demo';return P.normalizeTier?P.normalizeTier(x):x;}
function isBasic(){return tier()==='basic';}
function isPro(){return tier()==='pro';} /* analytics/Excel import: signed Professional code only, demo locked too */
function lockedNote(){return '<p class="note">🔒 '+t('متاح في الاحترافية: هذه التحليلات/الاستيراد المتقدم غير مشمول في الأساسية. بياناتك القديمة محفوظة للقراءة والتصدير والنسخ الاحتياطي، والترقية من «الترخيص والتفعيل» تفتح كل شيء دون حذف.','Available in Professional: this analytics/advanced import is not included in Basic. Your older data stays readable, exportable and backed up; upgrade via Licence & activation to open everything without deleting data.')+'</p>';}
function download(blob,name){const a=document.createElement('a');a.href=URL.createObjectURL(blob);a.download=name;document.body.appendChild(a);a.click();setTimeout(()=>{URL.revokeObjectURL(a.href);a.remove();},800);}
function status(id,msg,kind){const e=$(id);if(!e)return;e.textContent=msg||'';e.className='warn'+(msg?' show':'')+(kind==='err'?' err':kind==='ok'?' ok':'');e.setAttribute('role','status');e.setAttribute('aria-live','polite');}
function stores(){return{inspection:read('safety-inspection-v2')||{},capa:read('hseye-capa-board-local-v1')||{},
 knownDefect:read('hseye-known-defect-local-v1')||{},outsideHoarding:read('hseye-outside-hoarding-local-v1')||{}};}
/* ---------- encrypted backup ---------- */
const enc=new TextEncoder(),dec=new TextDecoder();
function b64(bytes){let s='';for(let i=0;i<bytes.length;i+=32768)s+=String.fromCharCode.apply(null,bytes.subarray(i,i+32768));return btoa(s);}
function unb64(s){const bin=atob(s),out=new Uint8Array(bin.length);for(let i=0;i<bin.length;i++)out[i]=bin.charCodeAt(i);return out;}
async function sha256(bytes){const h=await crypto.subtle.digest('SHA-256',bytes);return Array.from(new Uint8Array(h)).map(b=>b.toString(16).padStart(2,'0')).join('');}
async function deriveKey(password,salt,iterations){
 const base=await crypto.subtle.importKey('raw',enc.encode(password),'PBKDF2',false,['deriveKey']);
 return crypto.subtle.deriveKey({name:'PBKDF2',salt,iterations,hash:'SHA-256'},base,{name:'AES-GCM',length:256},false,['encrypt','decrypt']);
}
function idbOpen(name,storeNames){
 return new Promise((res,rej)=>{
  const rq=indexedDB.open(name);
  rq.onupgradeneeded=()=>{const db=rq.result;(storeNames||[]).forEach(s=>{if(!db.objectStoreNames.contains(s))db.createObjectStore(s,{keyPath:'id'});});};
  rq.onsuccess=()=>res(rq.result);rq.onerror=()=>rej(rq.error);
 });
}
function idbAll(db,store){
 return new Promise((res,rej)=>{
  if(!db.objectStoreNames.contains(store)){res([]);return;}
  const tx=db.transaction(store,'readonly'),os=tx.objectStore(store);
  const keys=os.getAllKeys(),vals=os.getAll();let k,v;
  keys.onsuccess=()=>{k=keys.result;if(v)res(k.map((key,i)=>({key,value:v[i]})));};
  vals.onsuccess=()=>{v=vals.result;if(k)res(k.map((key,i)=>({key,value:v[i]})));};
  tx.onerror=()=>rej(tx.error);
 });
}
async function encodeValue(v){
 if(v instanceof Blob)return{__hseyeBlob:1,type:v.type||'application/octet-stream',base64:b64(new Uint8Array(await v.arrayBuffer()))};
 if(Array.isArray(v))return Promise.all(v.map(encodeValue));
 if(v&&typeof v==='object'){const o={};for(const[k,val]of Object.entries(v))o[k]=await encodeValue(val);return o;}
 return v;
}
function decodeValue(v){
 if(v&&typeof v==='object'&&v.__hseyeBlob===1)return new Blob([unb64(v.base64)],{type:v.type});
 if(Array.isArray(v))return v.map(decodeValue);
 if(v&&typeof v==='object'){const o={};for(const[k,val]of Object.entries(v))o[k]=decodeValue(val);return o;}
 return v;
}
const IDB_DBS=[{name:'safety-inspection-v3',stores:['frames']},{name:'hseye-own-forms',stores:['templates']}];
async function collectPayload(){
 const local={};P.backupKeys(Object.keys(localStorage)).forEach(k=>local[k]=localStorage.getItem(k));
 const dbs=[];let blobCount=0;
 for(const spec of IDB_DBS){
  const db=await idbOpen(spec.name,spec.stores);const out={name:spec.name,stores:[]};
  for(const store of spec.stores){
   const records=[];
   for(const r of await idbAll(db,store)){const value=await encodeValue(r.value);
    blobCount+=(JSON.stringify(value).match(/__hseyeBlob/g)||[]).length;records.push({key:r.key,value});}
   out.stores.push({name:store,records});
  }
  db.close();dbs.push(out);
 }
 const payload={format:'hseye-backup-payload',version:1,createdAt:new Date().toISOString(),
  localStorage:local,indexedDB:dbs,excluded:P.EXCLUDED_KEYS,
  manifest:{localKeys:Object.keys(local).length,blobCount}};
 const plain=enc.encode(JSON.stringify(payload));
 payload.manifest.sha256=await sha256(plain);
 return payload;
}
async function exportBackup(){
 const pass=$('pzBackupPass').value,pass2=$('pzBackupPass2').value;
 if(pass.length<8){status('pzBackupStatus',t('كلمة سر النسخة 8 أحرف على الأقل.','Backup password must be at least 8 characters.'),'err');return;}
 if(pass!==pass2){status('pzBackupStatus',t('كلمتا السر غير متطابقتين.','Passwords do not match.'),'err');return;}
 try{
  status('pzBackupStatus',t('جارٍ تجهيز النسخة المشفرة…','Preparing encrypted backup…'));
  const payload=await collectPayload();const plain=enc.encode(JSON.stringify(payload));
  const salt=crypto.getRandomValues(new Uint8Array(16)),iv=crypto.getRandomValues(new Uint8Array(12));
  const iterations=210000,key=await deriveKey(pass,salt,iterations);
  const aad=enc.encode(P.BACKUP_FORMAT+':'+P.BACKUP_VERSION);
  const cipher=new Uint8Array(await crypto.subtle.encrypt({name:'AES-GCM',iv,additionalData:aad},key,plain));
  const envelope={format:P.BACKUP_FORMAT,version:P.BACKUP_VERSION,createdAt:payload.createdAt,
   kdf:{name:'PBKDF2',hash:'SHA-256',iterations},cipher:{name:'AES-GCM'},
   salt:b64(salt),iv:b64(iv),ciphertext:b64(cipher),
   manifest:{localKeys:payload.manifest.localKeys,blobCount:payload.manifest.blobCount,excluded:P.EXCLUDED_KEYS}};
  download(new Blob([JSON.stringify(envelope)],{type:'application/json'}),'HSEye-encrypted-backup-'+new Date().toISOString().slice(0,10)+'.hseye-backup');
  status('pzBackupStatus',t('اتعملت نسخة مشفرة كاملة للبيانات والصور. احفظ كلمة السر؛ لا استرجاع لها عندنا. مفتاح Gemini وPIN وبصمة الجهاز غير داخلين لأمانك.',
   'Encrypted full backup created for data and photos. Keep the password; we cannot recover it. Gemini key, PIN and device identity are excluded for your security.'),'ok');
 }catch(e){status('pzBackupStatus',t('تعذر عمل النسخة على هذا المتصفح.','Backup failed in this browser.'),'err');}
}
async function restoreBackup(file){
 const pass=$('pzRestorePass').value;
 if(!file){status('pzBackupStatus',t('اختر ملف النسخة أولًا.','Choose the backup file first.'),'err');return;}
 if(!pass){status('pzBackupStatus',t('اكتب كلمة سر النسخة.','Enter the backup password.'),'err');return;}
 if(!$('pzRestoreConfirm').checked){status('pzBackupStatus',t('علّم تأكيد الاستبدال بعد فهم أن البيانات الحالية ستُستبدل.','Tick replacement confirmation after understanding current data will be replaced.'),'err');return;}
 try{
  const envelope=JSON.parse(await file.text());
  const ve=P.validateEnvelope(envelope);if(!ve.ok)throw new Error('envelope');
  const key=await deriveKey(pass,unb64(envelope.salt),envelope.kdf.iterations);
  const aad=enc.encode(P.BACKUP_FORMAT+':'+P.BACKUP_VERSION);
  let plain;
  try{plain=new Uint8Array(await crypto.subtle.decrypt({name:'AES-GCM',iv:unb64(envelope.iv),additionalData:aad},key,unb64(envelope.ciphertext)));}
  catch(e){status('pzBackupStatus',t('كلمة السر خاطئة أو الملف فاسد. لم تتغير بياناتك.','Wrong password or corrupt file. Your data was not changed.'),'err');return;}
  const payload=JSON.parse(dec.decode(plain));
  const vp=P.validatePayload(payload);if(!vp.ok)throw new Error('payload:'+vp.error);
  const checksumPayload=JSON.parse(dec.decode(plain));const expected=checksumPayload.manifest.sha256;
  delete checksumPayload.manifest.sha256;
  /* checksum was made before adding sha256 to the same manifest shape */
  const check=Object.assign({},payload,{manifest:Object.assign({},payload.manifest)});delete check.manifest.sha256;
  if(await sha256(enc.encode(JSON.stringify(check)))!==expected)throw new Error('checksum');
  /* All validation passed before any mutation. */
  Object.keys(localStorage).filter(P.isAppKey).forEach(k=>{if(P.EXCLUDED_KEYS.indexOf(k)<0)localStorage.removeItem(k);});
  Object.entries(payload.localStorage).forEach(([k,v])=>localStorage.setItem(k,v));
  for(const spec of IDB_DBS){
   const saved=payload.indexedDB.find(d=>d.name===spec.name);const db=await idbOpen(spec.name,spec.stores);
   for(const store of spec.stores){
    const recs=saved?(saved.stores.find(s=>s.name===store)||{records:[]}).records:[];
    await new Promise((res,rej)=>{const tx=db.transaction(store,'readwrite'),os=tx.objectStore(store);
     os.clear();recs.forEach(r=>os.put(decodeValue(r.value)));tx.oncomplete=res;tx.onerror=()=>rej(tx.error);});
   }
   db.close();
  }
  status('pzBackupStatus',t('تمت الاستعادة والتحقق. إعادة فتح البرنامج الآن…','Restore verified. Reopening the app…'),'ok');
  setTimeout(()=>location.reload(),700);
 }catch(e){status('pzBackupStatus',t('الملف غير صالح أو فاسد. لم نبدأ الاستبدال قبل اكتمال التحقق.','Invalid or corrupt file. Replacement did not start before validation completed.'),'err');}
}
/* ---------- Excel (.xlsx) action import ---------- */
let excelPreview=null;
async function unzipEntry(bytes,view,entry){
 const local=entry.offset;
 if(view.getUint32(local,true)!==0x04034b50)throw new Error('zip');
 const nameLen=view.getUint16(local+26,true),extraLen=view.getUint16(local+28,true);
 const start=local+30+nameLen+extraLen;
 const data=bytes.subarray(start,start+entry.compSize);
 if(entry.method===0)return data;
 if(entry.method===8&&typeof DecompressionStream!=='undefined'){
  const stream=new Blob([data]).stream().pipeThrough(new DecompressionStream('deflate-raw'));
  return new Uint8Array(await new Response(stream).arrayBuffer());}
 throw new Error('zip-method');}
async function readExcelRows(file){
 const bytes=new Uint8Array(await file.arrayBuffer()),view=new DataView(bytes.buffer,bytes.byteOffset,bytes.byteLength);
 let eocd=-1;
 for(let i=bytes.length-22;i>=Math.max(0,bytes.length-66000);i--){if(view.getUint32(i,true)===0x06054b50){eocd=i;break;}}
 if(eocd<0)throw new Error('not-xlsx');
 const count=view.getUint16(eocd+10,true);let pos=view.getUint32(eocd+16,true);
 const entries={};
 for(let n=0;n<count;n++){
  if(view.getUint32(pos,true)!==0x02014b50)break;
  const method=view.getUint16(pos+10,true),compSize=view.getUint32(pos+20,true);
  const nameLen=view.getUint16(pos+28,true),extraLen=view.getUint16(pos+30,true),commentLen=view.getUint16(pos+32,true);
  const offset=view.getUint32(pos+42,true);
  const name=dec.decode(bytes.subarray(pos+46,pos+46+nameLen));
  entries[name]={method,compSize,offset};pos+=46+nameLen+extraLen+commentLen;}
 const xml=async name=>entries[name]?new DOMParser().parseFromString(dec.decode(await unzipEntry(bytes,view,entries[name])),'application/xml'):null;
 const sharedDoc=await xml('xl/sharedStrings.xml');
 const shared=sharedDoc?Array.from(sharedDoc.getElementsByTagNameNS('*','si')).map(si=>
  Array.from(si.getElementsByTagNameNS('*','t')).map(t=>t.textContent).join('')):[];
 let sheetName='xl/worksheets/sheet1.xml';
 const wb=await xml('xl/workbook.xml'),rels=await xml('xl/_rels/workbook.xml.rels');
 if(wb&&rels){
  const firstSheet=wb.getElementsByTagNameNS('*','sheet')[0];
  const rid=firstSheet&&(firstSheet.getAttribute('r:id')||firstSheet.getAttributeNS('http://schemas.openxmlformats.org/officeDocument/2006/relationships','id'));
  const rel=Array.from(rels.getElementsByTagNameNS('*','Relationship')).find(r=>r.getAttribute('Id')===rid);
  if(rel){const target=rel.getAttribute('Target')||'';
   sheetName=target.startsWith('/')?target.slice(1):target.startsWith('xl/')?target:'xl/'+target.replace(/^\.\//,'');}}
 const sheet=await xml(sheetName);
 if(!sheet)throw new Error('no-sheet');
 const colIndex=ref=>{let n=0;for(const ch of String(ref||'')){if(ch>='A'&&ch<='Z')n=n*26+(ch.charCodeAt(0)-64);else break;}return n-1;};
 return Array.from(sheet.getElementsByTagNameNS('*','row')).map(rowEl=>{
  const row=[];
  Array.from(rowEl.getElementsByTagNameNS('*','c')).forEach((c,i)=>{
   const idx=Math.max(0,colIndex(c.getAttribute('r'))||i),type=c.getAttribute('t');
   let value='';
   if(type==='inlineStr')value=Array.from(c.getElementsByTagNameNS('*','t')).map(t=>t.textContent).join('');
   else{const v=c.getElementsByTagNameNS('*','v')[0];value=v?v.textContent:'';
    if(type==='s')value=shared[Number(value)]||'';}
   row[idx]=value;});
  for(let i=0;i<row.length;i++)if(row[i]==null)row[i]='';
  return row;});}
async function previewExcel(file){
 if(!file)return;
 try{
  const insp=read('safety-inspection-v2')||{};
  excelPreview=P.tableActions(await readExcelRows(file),Array.isArray(insp.records)?insp.records:[]);
  const msg=excelPreview.errors.length
   ?t('وجدنا أخطاء ولن نستورد: ','Errors found; nothing will be imported: ')+excelPreview.errors.slice(0,5).join('، ')
   :t('جاهز للاستيراد: ','Ready to import: ')+excelPreview.actions.length+t(' إجراء، وتكرار متجاوز: ',' actions, duplicates skipped: ')+excelPreview.duplicates;
  status('pzExcelStatus',msg,excelPreview.errors.length?'err':'ok');
  $('pzExcelImport').disabled=!!excelPreview.errors.length||!excelPreview.actions.length;
 }catch(e){status('pzExcelStatus',t('تعذر قراءة ملف Excel. تأكد إنه ملف ‏(.xlsx) من القالب.','Could not read the Excel file. Make sure it is an (.xlsx) file from the template.'),'err');}
}
function importExcel(){
 if(!isPro()){status('pzExcelStatus',t('🔒 استيراد Excel المتقدم متاح في الاحترافية. إجراءاتك وبياناتك القديمة كما هي للقراءة والتصدير، ورقِّ من الترخيص والتفعيل.','🔒 Advanced Excel import is available in Professional. Your actions and older data stay readable/exportable; upgrade via Licence & activation.'),'err');return;}
 if(!excelPreview||excelPreview.errors.length)return;
 const insp=read('safety-inspection-v2')||{};insp.records=Array.isArray(insp.records)?insp.records:[];
 if(isDemo()&&insp.records.length+excelPreview.actions.length>10){
  status('pzExcelStatus',t('الاستيراد هيعدي حد النسخة التجريبية 10 سجلات. قلل الملف أو فعّل اشتراكك.','Import would exceed the demo limit of 10 records. Reduce the file or activate a subscription.'),'err');return;}
 insp.records=insp.records.concat(excelPreview.actions);
 localStorage.setItem('safety-inspection-v2',JSON.stringify(insp));
 status('pzExcelStatus',t('تم الاستيراد. أعد فتح البرنامج لترى الإجراءات.','Imported. Reopen the app to see the actions.'),'ok');
 excelPreview=null;$('pzExcelImport').disabled=true;
}
/* ---------- reminders / WhatsApp / weekly ---------- */
function reminderItems(){return P.collectReminders(stores(),null,lang());}
async function enableReminders(){
 if(!('Notification' in window)){status('pzReminderStatus',t('هذا المتصفح لا يدعم إشعارات الجهاز. التذكير داخل البرنامج وواتساب اليدوي متاحان.','This browser does not support device notifications. In-app reminders and manual WhatsApp remain available.'),'err');return;}
 const perm=await Notification.requestPermission();
 if(perm!=='granted'){status('pzReminderStatus',t('الإشعارات غير مفعلة من إعدادات الجهاز.','Notifications are not enabled in device settings.'),'err');return;}
 localStorage.setItem('hseye-local-reminders-v1','1');
 await notifyDue(true);
}
async function notifyDue(force){
 const items=reminderItems();renderReminders();
 if(!items.length){status('pzReminderStatus',t('لا بنود متأخرة أو مستحقة اليوم أو غدًا.','No overdue, today or tomorrow items.'),'ok');return;}
 const stamp=new Date().toISOString().slice(0,10)+':'+items.length+':'+items[0].due;
 if(!force&&localStorage.getItem('hseye-local-reminders-last')===stamp)return;
 if('Notification' in window&&Notification.permission==='granted'){
  const title=t('عين السلامة: متابعة مستحقة','HSEye: follow-up due');
  const body=items.length+' '+t('بند متأخر أو مستحق اليوم/غدًا. افتح عين السلامة للمراجعة.','item(s) overdue or due today/tomorrow. Open HSEye to review.');
  try{const reg=await navigator.serviceWorker.ready;await reg.showNotification(title,{body,tag:'hseye-due',icon:'icon-192.svg'});}
  catch(e){try{new Notification(title,{body,icon:'icon-192.svg'});}catch(_){}}
  localStorage.setItem('hseye-local-reminders-last',stamp);
 }
 status('pzReminderStatus',t('وجدنا ','Found ')+items.length+t(' بندًا للمتابعة.',' follow-up item(s).'),'ok');
}
function renderReminders(){
 const box=$('pzReminderList');if(!box)return;const items=reminderItems();
 box.innerHTML=items.length?items.map(r=>'<p><strong>'+esc(r.bucket==='overdue'?t('متأخر','Overdue'):r.bucket==='today'?t('اليوم','Today'):t('غدًا','Tomorrow'))+':</strong> '+esc(r.title)+(r.owner?' — '+esc(r.owner):'')+' — '+esc(String(r.due).slice(0,10))+'</p>').join('')
  :'<p class="note">'+t('لا بنود متأخرة أو مستحقة اليوم أو غدًا.','No overdue, today or tomorrow items.')+'</p>';
}
function weeklyExcel(){
 if(!isPro()){status('pzWeeklyStatus',t('🔒 ملف الإدارة الأسبوعي تحليلات احترافية. بياناتك القديمة متاحة للقراءة والتصدير والنسخة المشفرة، ورقِّ من الترخيص والتفعيل لفتحه.','🔒 The weekly management pack is Professional analytics. Your older data remains readable/exportable via the encrypted backup; upgrade via Licence & activation to open it.'),'err');return;}
 const X=window.HSEyeExcel;if(!X)return;
 const inventory=P.inventoryRows(k=>read(k),lang());
 const sheets=X.sheetsFromData({inspection:read('safety-inspection-v2')||{},documents:inventory,inventory,weekly:P.weeklySummary(stores())},lang(),isDemo());
 download(new Blob([X.workbook(sheets,lang()!=='en')],{type:'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet'}),'HSEye-weekly-management.xlsx');
 status('pzWeeklyStatus',t('اتعمل ملف الإدارة الأسبوعي Excel بالسجل والجرد الكاملين.','Weekly management Excel created with the full register and inventory.'),'ok');
}
/* ---------- licence register ---------- */
function licenceRegister(){return read('hseye-licence-register-v1')||{devices:[]};}
function renderLicenceRegister(){
 const box=$('pzLicenceList');if(!box)return;
 const lic=read('hseye-licence')||{},reg=licenceRegister(),st=P.licenceRegisterState(reg,tier(),lic.deviceLimit);
 const tierName={basic:t('الأساسية (جهازان لنفس الشخص)','Basic (2 devices, same person)'),pro:t('الاحترافية (3 أجهزة)','Professional (3 devices)'),demo:t('تجريبية','Demo')}[tier()];
 box.innerHTML='<p><strong>'+t('الفئة الحالية: ','Current plan: ')+esc(tierName)+'</strong> · '+
  t('حد الأجهزة التعاقدي: ','Contract device limit: ')+(st.limit||'—')+' · '+
  t('المسجل هنا: ','Registered here: ')+st.used+(lic.serial?' · '+t('رقم الترخيص: ','Licence serial: ')+esc(lic.serial):'')+'</p>'+
  (reg.devices||[]).map(d=>'<p>'+esc(d.label)+' — '+esc(String(d.addedAt||'').slice(0,10))+(d.note?' — '+esc(d.note):'')+'</p>').join('')+
  '<p class="note">'+t('هذا سجل محلي يساعدك على عد الأجهزة. من غير خادم لا يمكن منع نفس الكود تقنيًا على جهاز نظيف آخر؛ الحد التزام تعاقدي وسجل يدوي حتى مرحلة الخادم المدفوعة.',
   'This local register helps you count devices. Without a server, the same code cannot be technically blocked on another clean device; the limit is contractual and manually registered until the paid server phase.')+'</p>';
}
function addDevice(){
 const reg=licenceRegister();
 const lic2=read('hseye-licence')||{};const res=P.addLicenceDevice(reg,{label:$('pzDeviceLabel').value,note:$('pzDeviceNote').value},tier(),lic2.deviceLimit);
 if(!res.ok){status('pzLicenceStatus',res.error==='limit'?t('وصلت لحد أجهزة فئتك في هذا السجل.','You reached your plan device limit in this register.'):
  res.error==='duplicate'?t('الجهاز مسجل قبل ذلك.','This device is already registered.'):
  t('اكتب اسم الجهاز.','Enter a device name.'),'err');return;}
 localStorage.setItem('hseye-licence-register-v1',JSON.stringify(res.register));
 $('pzDeviceLabel').value='';$('pzDeviceNote').value='';renderLicenceRegister();
 status('pzLicenceStatus',t('اتسجل الجهاز محليًا.','Device registered locally.'),'ok');
}
function mountHome(root){
 if(!root||$('pzBackupExport'))return;
 const wrap=document.createElement('div');
 wrap.innerHTML=
 '<div class="card"><h2>'+t('استمرارية البيانات والنسخة المشفرة','Data continuity and encrypted backup')+'</h2>'+
 '<p class="tagline">'+t('نسخة كاملة مشفرة بكلمة سرك للبيانات والصور والمرفقات، واستعادة متحقق منها قبل أي استبدال. مفتاح Gemini وPIN وبصمة الجهاز بره النسخة لأمانك، فهتعيد إدخالهم بعد الاستعادة.',
 'A full password-encrypted backup of data, photos and attachments, verified before any replacement. Gemini key, PIN and device identity stay out for security and are re-entered after restore.')+'</p>'+
 '<label for="pzBackupPass">'+t('كلمة سر النسخة','Backup password')+'</label><input id="pzBackupPass" type="password" autocomplete="new-password">'+
 '<label for="pzBackupPass2">'+t('تأكيد كلمة السر','Confirm password')+'</label><input id="pzBackupPass2" type="password" autocomplete="new-password">'+
 '<div class="row"><button type="button" id="pzBackupExport">'+t('تنزيل نسخة مشفرة','Download encrypted backup')+'</button></div>'+
 '<label for="pzRestoreFile">'+t('ملف الاستعادة','Restore file')+'</label><input id="pzRestoreFile" type="file" accept=".hseye-backup,application/json">'+
 '<label for="pzRestorePass">'+t('كلمة سر الاستعادة','Restore password')+'</label><input id="pzRestorePass" type="password" autocomplete="current-password">'+
 '<label><input id="pzRestoreConfirm" type="checkbox" style="width:auto;min-height:auto"> '+t('أفهم أن الاستعادة تستبدل بيانات هذا الجهاز بعد نجاح التحقق','I understand restore replaces this device data after validation succeeds')+'</label>'+
 '<div class="row"><button type="button" class="alt" id="pzBackupRestore">'+t('استعادة متحقق منها','Verified restore')+'</button></div>'+
 '<div id="pzBackupStatus" class="warn"></div></div>'+

 '<div class="card"><h2>'+t('استيراد إجراءات Excel آمن ‏(.xlsx)','Safe Excel (.xlsx) action import')+'</h2>'+
 '<p class="tagline">'+t('قالب ثابت ومعاينة قبل الاستيراد ومنع تكرار وحد 1000 صف. النص المستورد بيانات فقط ولا يتنفذ كصيغة أو كود.',
 'Fixed template, preview before import, duplicate protection and a 1,000-row cap. Imported text is data only, never a formula or code.')+'</p>'+
 (!isPro()?lockedNote():'')+
 '<div class="row"><button type="button" class="alt" id="pzExcelTemplate">'+t('تنزيل قالب Excel ‏(.xlsx)','Download Excel template (.xlsx)')+'</button></div>'+
 '<label for="pzExcelFile">'+t('ملف Excel ‏(.xlsx)','Excel file (.xlsx)')+'</label><input id="pzExcelFile" type="file" accept=".xlsx,application/vnd.openxmlformats-officedocument.spreadsheetml.sheet">'+
 '<div class="row"><button type="button" id="pzExcelImport" disabled>'+t('استيراد بعد المعاينة','Import after preview')+'</button></div>'+
 '<div id="pzExcelStatus" class="warn"></div></div>'+

 '<div class="card"><h2>'+t('تذكير محلي وواتساب يدوي','Local reminders and manual WhatsApp')+'</h2>'+
 '<p class="tagline">'+t('بنراجع المتأخر والمستحق اليوم وغدًا عند فتح البرنامج. إشعار الجهاز محلي وبموافقتك، ومش مضمون والبرنامج مقفول أو على كل آيفون؛ الإشعار الخارجي المضمون يحتاج خادمًا مدفوعًا. واتساب يدوي: تختار المستلم وتضغط إرسال بنفسك.',
 'We check overdue, today and tomorrow items when the app opens. Device notification is local and consent-based, not guaranteed while closed or on every iPhone; guaranteed external notification needs the paid server. WhatsApp is manual: you choose the recipient and press send.')+'</p>'+
 '<div id="pzReminderList"></div>'+
 '<div class="row"><button type="button" id="pzReminderEnable">'+t('تفعيل إشعار الجهاز المحلي','Enable local device notification')+'</button>'+
 '<button type="button" class="alt" id="pzReminderCheck">'+t('مراجعة المستحق الآن','Check due items now')+'</button>'+
 '<button type="button" class="alt" id="pzWhatsApp">'+t('مشاركة ملف Word — التذكير','Share Word file — reminder')+'</button></div>'+
 '<div id="pzReminderStatus" class="warn"></div></div>'+

 '<div class="card"><h2>'+t('سجل أجهزة الترخيص','Licence device register')+'</h2><div id="pzLicenceList"></div>'+
 '<label for="pzDeviceLabel">'+t('اسم الجهاز','Device name')+'</label><input id="pzDeviceLabel">'+
 '<label for="pzDeviceNote">'+t('ملحوظة اختيارية','Optional note')+'</label><input id="pzDeviceNote">'+
 '<div class="row"><button type="button" id="pzDeviceAdd">'+t('تسجيل الجهاز','Register device')+'</button></div>'+
 '<div id="pzLicenceStatus" class="warn"></div></div>'+

 '<div class="card"><h2>'+t('ملف الإدارة الأسبوعي','Weekly management pack')+'</h2>'+
 '<p class="tagline">'+t('Excel واحد فيه الملخص وسجل الإجراءات وجرد كل الوحدات الحديثة، وملف Word مصمم للمشاركة مع الإدارة.',
 'One Excel file with summary, action register and inventory of every current module, plus a designed Word file to share with management.')+'</p>'+
 (!isPro()?lockedNote():'')+
 '<div class="row"><button type="button" id="pzWeeklyExcel">'+t('تنزيل Excel الأسبوعي','Download weekly Excel')+'</button>'+
 '<button type="button" class="alt" id="pzWeeklyWhatsApp">'+t('مشاركة ملف Word — ملخص الإدارة','Share Word file — management summary')+'</button></div>'+
 '<div id="pzWeeklyStatus" class="warn"></div></div>';
 /* each Phase Zero card is its own short page in modules home */
 Array.from(wrap.children).forEach(card=>root.appendChild(card));
 $('pzBackupExport').onclick=exportBackup;
 $('pzBackupRestore').onclick=()=>restoreBackup($('pzRestoreFile').files[0]);
 $('pzExcelTemplate').onclick=()=>download(new Blob([window.HSEyeExcel.workbookFromRows(P.templateRows(lang()),lang()==='en'?'Actions':'الإجراءات',lang()!=='en')],{type:'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet'}),'HSEye-actions-template.xlsx');
 $('pzExcelFile').onchange=e=>previewExcel(e.target.files[0]);
 $('pzExcelImport').onclick=importExcel;
 $('pzReminderEnable').onclick=enableReminders;
 $('pzReminderCheck').onclick=()=>notifyDue(true);
 $('pzWhatsApp').onclick=()=>{if(window.HSEyeIntlForms)window.HSEyeIntlForms.shareTextAsFile(P.reminderText(reminderItems(),lang()),lang(),'reminder');};
 $('pzWeeklyWhatsApp').onclick=()=>{if(window.HSEyeIntlForms)window.HSEyeIntlForms.shareTextAsFile(P.weeklyText(stores(),lang()),lang(),'weekly-summary');};renderReminders();renderLicenceRegister();
 $('pzDeviceAdd').onclick=addDevice;
 $('pzWeeklyExcel').onclick=weeklyExcel;
 if(!isPro()){const w=$('pzWeeklyExcel');if(w)w.textContent='🔒 '+t('ملف الإدارة الأسبوعي — احترافي','Weekly management pack — Professional');}
 if(localStorage.getItem('hseye-local-reminders-v1')==='1')notifyDue(false);
}
window.HSEyePhaseZeroUI={mountHome,exportBackup,restoreBackup,notifyDue,weeklyExcel};
})();
