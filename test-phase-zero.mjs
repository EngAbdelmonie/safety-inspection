import assert from 'node:assert';import fs from 'node:fs';import {createRequire} from 'node:module';
const require=createRequire(import.meta.url);const P=require('./phase-zero-logic.js');const X=require('./excel-export-logic.js');
let n=0;const ok=(c,m)=>{assert(c,m);n++;console.log('PASS',m);};
/* backup scope + validation */
ok(P.backupKeys(['hseye-capa-board-local-v1','safety-inspection-gemini','hseye-pin-lock','other']).join()==='hseye-capa-board-local-v1','backup excludes secrets and foreign keys');
ok(P.validateEnvelope({format:P.BACKUP_FORMAT,version:1,kdf:{name:'PBKDF2',hash:'SHA-256',iterations:210000},cipher:{name:'AES-GCM'},salt:'12345678',iv:'12345678',ciphertext:'12345678'}).ok,'envelope valid');
ok(!P.validateEnvelope({format:'x'}).ok,'bad envelope rejected');
const payload={format:'hseye-backup-payload',version:1,localStorage:{'hseye-brand':'{}'},indexedDB:[{name:'safety-inspection-v3',stores:[{name:'frames',records:[{key:'f1',value:{id:'f1',blob:{__hseyeBlob:1,type:'image/jpeg',base64:'aGk='}}}]}]}],manifest:{localKeys:1,blobCount:1}};
ok(P.validatePayload(payload).ok,'payload with photo blob valid');
ok(!P.validatePayload({...payload,localStorage:{'safety-inspection-gemini':'{}'}}).ok,'payload secret key rejected');
/* encrypted round trip with WebCrypto (same primitives as UI) */
const enc=new TextEncoder(),dec=new TextDecoder();
async function key(pass,salt){const b=await crypto.subtle.importKey('raw',enc.encode(pass),'PBKDF2',false,['deriveKey']);
 return crypto.subtle.deriveKey({name:'PBKDF2',salt,iterations:210000,hash:'SHA-256'},b,{name:'AES-GCM',length:256},false,['encrypt','decrypt']);}
const salt=crypto.getRandomValues(new Uint8Array(16)),iv=crypto.getRandomValues(new Uint8Array(12));
const plain=enc.encode(JSON.stringify(payload));
const cipher=await crypto.subtle.encrypt({name:'AES-GCM',iv,additionalData:enc.encode(P.BACKUP_FORMAT+':1')},await key('correct horse',salt),plain);
const opened=await crypto.subtle.decrypt({name:'AES-GCM',iv,additionalData:enc.encode(P.BACKUP_FORMAT+':1')},await key('correct horse',salt),cipher);
ok(dec.decode(opened)===dec.decode(plain),'encrypted backup round trip restores exact payload');
let wrongRejected=false;try{await crypto.subtle.decrypt({name:'AES-GCM',iv,additionalData:enc.encode(P.BACKUP_FORMAT+':1')},await key('wrong password',salt),cipher);}catch(e){wrongRejected=true;}
ok(wrongRejected,'wrong password rejected');
const corrupt=new Uint8Array(cipher);corrupt[0]^=1;let corruptRejected=false;
try{await crypto.subtle.decrypt({name:'AES-GCM',iv,additionalData:enc.encode(P.BACKUP_FORMAT+':1')},await key('correct horse',salt),corrupt);}catch(e){corruptRejected=true;}
ok(corruptRejected,'corrupt ciphertext rejected');
/* Excel */
const table=P.tableActions([['description','owner','due','severity','status'],['=HYPERLINK(x)','Lead, A','2026-12-30','high','open'],['Second','B',46387,'low','closed']],[],{now:Date.UTC(2026,11,27)});
ok(table.ok&&table.actions.length===2,'Excel rows import parses');
ok(table.actions[0].description.startsWith('=HYPERLINK'),'Excel formula kept as inert text data');
ok(P.tableActions([['description','due'],['X','not-a-date']],[]).errors.length===1,'Excel bad date rejected in preview');
const dup=P.tableActions([['description','owner','due'],['Same','A','2026-12-30']],table.actions.map(a=>({...a,description:'Same',owner:'A',dueAt:'2026-12-30T23:59:59.000Z'})));
ok(dup.duplicates===1&&dup.actions.length===0,'Excel duplicate skipped');
ok(P.templateRows('en')[0][0]==='description'&&P.templateRows('ar')[0][0]==='الوصف','Excel template rows AR/EN');
ok(table.actions[1].dueAt.startsWith('2026-12-31'),'Excel date serial converted');
/* reminders + WhatsApp */
const stores={inspection:{site:'Site',inspector:'Eng',records:[
 {description:'Overdue action',owner:'A',dueAt:'2026-12-26T23:59:59Z',status:'open'},
 {description:'Closed action',owner:'B',dueAt:'2026-12-26T23:59:59Z',status:'closed',closedAt:'2026-12-26'}]},
 capa:{actions:[{title:'CAPA tomorrow',owner:'C',dueDate:'2026-12-28',status:'open'}]},
 knownDefect:{defects:[{title:'Defect today',repairOwner:'D',repairDate:'2026-12-27',status:'open'}]},outsideHoarding:{sites:[]}};
const rems=P.collectReminders(stores,'2026-12-27T12:00:00Z');
ok(rems.length===3&&rems[0].bucket==='overdue','reminders overdue/today/tomorrow, closed excluded');
ok(P.reminderText(rems,'en').includes('[HSEye] Manual follow-up'),'EN manual reminder tagged');
ok(P.whatsappShareUrl('a b').startsWith('https://api.whatsapp.com/send?text=a%20b'),'manual WhatsApp share URL');
/* referral + licence */
ok(P.referralState('HSE-FAKE').discount===false,'unregistered referral gets no discount');
ok(P.referralState('HSE-REAL',['HSE-REAL']).discount===true,'registered referral gets discount');
ok(P.DEVICE_LIMITS.basic===2&&P.DEVICE_LIMITS.pro===3&&P.DEVICE_LIMITS.consultant===3&&P.DEVICE_LIMITS.demo===0,'device limits basic 2 / pro 3 / legacy consultant 3');
ok(P.licenceRegisterState({devices:[{label:'a'}]},'basic').remaining===1,'basic device register counts limit 2');
let reg={devices:[]};for(const label of['a','b']){const r=P.addLicenceDevice(reg,{label},'basic');assert(r.ok);reg=r.register;}
ok(!P.addLicenceDevice(reg,{label:'c'},'basic').ok,'device register blocks third basic device');
let regPro={devices:[]};for(const label of['a','b','c']){const r=P.addLicenceDevice(regPro,{label},'consultant');assert(r.ok);regPro=r.register;}
ok(!P.addLicenceDevice(regPro,{label:'d'},'pro').ok,'pro/legacy-consultant register blocks fourth device');
ok(P.licenceRegisterState({devices:[{label:'a'},{label:'b'},{label:'c'},{label:'d'}]},'basic').over===true,'over-limit legacy devices flagged, not deleted');
ok(P.licenceRegisterState(reg,'basic').serverEnforced===false,'no-server enforcement limit stated in logic');
/* inventory + weekly + Excel */
const inv=P.inventoryRows(k=>k==='hseye-known-defect-local-v1'?{defects:[{title:'D1',status:'open'}]}:null,'en');
ok(inv.length>=P.STORE_INVENTORY.length,'inventory names every store even empty');
ok(inv.some(r=>r.module==='Known defect'&&r.title==='D1'),'inventory includes newest modules');
ok(!/[\u0600-\u06FF]/.test(JSON.stringify(inv.map(r=>r.module))),'EN inventory module names zero Arabic');
const weekly=P.weeklySummary(stores,'2026-12-27T12:00:00Z');
ok(weekly.total===2&&weekly.overdue===1&&weekly.reminders===3,'weekly summary counts');
const sheets=X.sheetsFromData({inspection:stores.inspection,documents:inv,inventory:inv,weekly},'en',true);
ok(sheets.length===7&&sheets.some(s=>s.name==='All modules inventory')&&sheets.some(s=>s.name==='Weekly management'),'Excel inventory and weekly sheets');
ok(sheets[0].rows[1][1]==='HSEye Demo','weekly Excel demo stamped');
/* wiring + security */
const idx=fs.readFileSync(new URL('./index.html',import.meta.url),'utf8');
const sales=fs.readFileSync(new URL('./sales/referral.js',import.meta.url),'utf8')+fs.readFileSync(new URL('./sales/pricing/index.html',import.meta.url),'utf8');
const sw=fs.readFileSync(new URL('./sw.js',import.meta.url),'utf8');
ok(idx.includes('phase-zero.js')&&idx.includes('Content-Security-Policy'),'app wired with CSP');
ok(!idx.includes('generateContent?key='),'Gemini key not in URL');
ok(idx.includes("'x-goog-api-key':key"),'Gemini key header only');
ok(sales.includes('pendingVerification')&&sales.includes('state.discount')&&sales.includes('id="refInput"'),'sales pending referral no final discount');
ok(sw.includes('v113-single-logo-gallery')&&sw.includes('phase-zero.js'),'offline cache includes phase zero');
ok(sales.includes('899')&&sales.includes('3,900')&&sales.includes('249'),'two-plan prices');
const capaRems=P.collectReminders({capa:{items:[{title:'سجل تدريب ناقص التوقيعات',titleEn:'Training register missing signatures',owner:'منسق التدريب',ownerEn:'Training Coordinator',due:'2026-12-15',status:'open'}]}},'2026-12-28T12:00:00Z','en');
ok(capaRems.length===1&&capaRems[0].title==='Training register missing signatures'&&capaRems[0].owner==='Training Coordinator'&&!/[\u0600-\u06FF]/.test(JSON.stringify(capaRems)),'EN CAPA sample reminders zero Arabic (ten-rounds fix)');
console.log('ALL PASS',n);
