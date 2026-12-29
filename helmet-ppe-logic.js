/* HSEye helmet & PPE walk logic — local merge, unpublished 2026-12-25.
   Simulation/suggestion only: no helmet hardware, no fixed camera, no 24/7
   detection, NO face recognition, NO worker identification, NO biometric
   templates. A competent engineer confirms or dismisses every suggestion.
   Identifying who erred is done only by a large code on helmet/vest read
   manually (or OCR suggestion confirmed by the engineer) or an optional QR
   card the worker scans with consent. No automatic penalty. */
(function(root,factory){const api=factory();if(typeof module!=='undefined'&&module.exports)module.exports=api;else root.HSEyeHelmetPPE=api;})(typeof self!=='undefined'?self:this,function(){
'use strict';
const DEMO_LIMIT=10,DEMO_STAMP_AR='نسخة تجريبية — HSEye Demo',DEMO_STAMP_EN='HSEye Demo';
const TYPES=[
 {id:'missing-helmet',ar:'خوذة غير ظاهرة',en:'Helmet not visible',hazardType:'missing-ppe',severity:'high'},
 {id:'missing-vest',ar:'سترة عاكسة غير ظاهرة',en:'Hi-vis vest not visible',hazardType:'missing-ppe',severity:'medium'},
 {id:'person-near-machinery',ar:'شخص قرب آلة',en:'Person near machinery',hazardType:'unguarded-machine',severity:'high'},
 {id:'danger-zone-entry',ar:'دخول منطقة خطر',en:'Danger-zone entry',hazardType:null,severity:'high'},
 {id:'visible-smoke',ar:'دخان مرئي',en:'Visible smoke',hazardType:'fire-precautions',severity:'high'}];
const REASONS=[
 {id:'not-a-hazard',ar:'ليس خطرًا',en:'Not a hazard'},
 {id:'ppe-out-of-frame',ar:'المهمة موجودة خارج اللقطة',en:'PPE present, out of frame'},
 {id:'reflection-dust',ar:'انعكاس أو غبار',en:'Reflection or dust'},
 {id:'angle',ar:'زاوية تصوير',en:'Camera angle'},
 {id:'duplicate',ar:'مكرر',en:'Duplicate'},
 {id:'other',ar:'أخرى',en:'Other'}];
const typeOf=id=>TYPES.find(x=>x.id===id)||null;
const reasonOf=id=>REASONS.find(x=>x.id===id)||null;
function makeSuggestion(o){o=o||{};const ty=typeOf(o.type);
 if(!ty)return{ok:false,error:'unknown-type'};
 return{ok:true,suggestion:{type:ty.id,hazardType:ty.hazardType,severity:o.severity||ty.severity,
  country:o.country==='EG'?'EG':'SA',capturedAt:o.capturedAt||null,location:o.location||'',
  evidence:o.evidence||'',source:o.source||'manual-simulation',status:'pending',
  codeRead:(o.codeRead||'').trim().toUpperCase(),codeSource:o.codeSource||'manual',
  faceBlur:o.faceBlur==='requested'?'requested':'not-requested'}};}
function decide(s,decision,o){o=o||{};if(!s||s.status!=='pending')return{ok:false,error:'not-pending'};
 if(decision==='confirm'){
  if(!o.owner||!o.due||!o.decider)return{ok:false,error:'owner-due-decider-required'};
  return{ok:true,suggestion:Object.assign({},s,{status:'confirmed',owner:o.owner,due:o.due,
   decider:o.decider,companyClause:o.companyClause||'',closed:false,afterEvidence:''})};}
 if(decision==='dismiss'){const r=reasonOf(o.reason);
  if(!r)return{ok:false,error:'reason-required'};
  if(r.id==='other'&&!(o.note||'').trim())return{ok:false,error:'other-note-required'};
  return{ok:true,suggestion:Object.assign({},s,{status:'dismissed',reason:r.id,note:(o.note||'').trim(),
   decider:o.decider||''})};}
 return{ok:false,error:'unknown-decision'};}
function closeWithAfter(s,afterEvidence){if(!s||s.status!=='confirmed')return{ok:false,error:'not-confirmed'};
 if(!(afterEvidence||'').trim())return{ok:false,error:'after-evidence-required'};
 return{ok:true,suggestion:Object.assign({},s,{closed:true,afterEvidence:afterEvidence.trim()})};}
function accuracy(list){const byType={},byReason={};let confirmed=0,dismissed=0,pending=0;
 (list||[]).forEach(s=>{byType[s.type]=byType[s.type]||{confirmed:0,dismissed:0,pending:0};
  if(s.status==='confirmed'){confirmed++;byType[s.type].confirmed++;}
  else if(s.status==='dismissed'){dismissed++;byType[s.type].dismissed++;
   byReason[s.reason]=(byReason[s.reason]||0)+1;}
  else{pending++;byType[s.type].pending++;}});
 const decided=confirmed+dismissed;
 return{confirmed,dismissed,pending,byType,byReason,
  confirmRate:decided?Math.round(confirmed/decided*100):null};}
const confirmedFindings=list=>(list||[]).filter(s=>s.status==='confirmed');
/* --- Helmet/vest code generator + assignment register (company prints) --- */
function checkChar(body){let sum=0;for(const c of body)sum+=c.charCodeAt(0);
 return 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789'[sum%32];}
function makeCode(seq,prefix){const p=(prefix||'HLM').toUpperCase().replace(/[^A-Z]/g,'').slice(0,4)||'HLM';
 const body=p+'-'+String(seq).padStart(4,'0');return body+'-'+checkChar(body);}
function validCode(code){const m=/^([A-Z]{2,4}-\d{4})-([A-Z2-9])$/.exec((code||'').trim().toUpperCase());
 return !!m&&checkChar(m[1])===m[2];}
function nextCode(register,prefix){const used=new Set((register||[]).map(r=>r.code));
 let seq=1;while(used.has(makeCode(seq,prefix)))seq++;return makeCode(seq,prefix);}
function assign(register,o){o=o||{};const code=(o.code||'').trim().toUpperCase();
 if(!validCode(code))return{ok:false,error:'invalid-code'};
 if((register||[]).some(r=>r.code===code&&r.status==='active'))return{ok:false,error:'code-in-use'};
 if(!(o.name||'').trim()&&!(o.employeeNo||'').trim())return{ok:false,error:'name-or-employee-no-required'};
 return{ok:true,record:{code,name:(o.name||'').trim(),employeeNo:(o.employeeNo||'').trim(),
  kind:o.kind==='vest'?'vest':'helmet',assignedDate:o.assignedDate||null,status:'active',
  qrPayload:'HSEYE-CODE:'+code}};}
function retire(register,code){return(register||[]).map(r=>r.code===code?
 Object.assign({},r,{status:'retired'}):r);}
function lookup(register,code){const c=(code||'').trim().toUpperCase()
  .replace(/^HSEYE-CODE:/,'');
 return(register||[]).find(r=>r.code===c&&r.status==='active')||null;}
function labelRows(register){return(register||[]).filter(r=>r.status==='active')
 .map(r=>({code:r.code,name:r.name,employeeNo:r.employeeNo,kind:r.kind,qrPayload:r.qrPayload}));}
function canSave(ownCount,paid){return !!paid||ownCount<DEMO_LIMIT;}
const SAMPLE=[
 {uid:'HP-S0',sample:true,type:'missing-helmet',hazardType:'missing-ppe',severity:'high',country:'SA',
  capturedAt:'2026-12-25T09:00',location:'Sample zone A',evidence:'sample-frame-1.jpg',
  source:'manual-simulation',status:'confirmed',codeRead:'HLM-0007-X',codeSource:'manual',
  owner:'Sample supervisor',due:'2026-12-26',decider:'Sample engineer',companyClause:'',
  closed:false,afterEvidence:'',faceBlur:'requested'},
 {uid:'HP-S1',sample:true,type:'visible-smoke',hazardType:'fire-precautions',severity:'high',country:'SA',
  capturedAt:'2026-12-25T09:05',location:'Sample zone B',evidence:'sample-frame-2.jpg',
  source:'manual-simulation',status:'dismissed',reason:'reflection-dust',note:'',
  decider:'Sample engineer',codeRead:'',codeSource:'manual',faceBlur:'not-requested'}];
const SAMPLE_CODES=[
 {code:makeCode(7),name:'Sample worker',employeeNo:'E-007',kind:'helmet',
  assignedDate:'2026-12-25',status:'active',qrPayload:'HSEYE-CODE:'+makeCode(7)}];
function reportText(list,register,opts){opts=opts||{};const en=opts.lang==='en';
 const a=accuracy(list);const L=[];
 if(opts.demo)L.push(en?DEMO_STAMP_EN:DEMO_STAMP_AR);
 L.push(en?'HSEye — Helmet & PPE walk (local merge, suggestion only)':'عين السلامة — جولة الخوذة ومهمات الوقاية (دمج محلي، اقتراح فقط)');
 L.push(en?'No face recognition, no worker identification, no biometric templates. Who erred is known only by the large helmet/vest code read manually or an optional QR card scanned with consent, confirmed by the supervisor. No automatic penalty.'
  :'لا تعرف على الوجوه ولا تحديد هوية عامل ولا قوالب بيومترية. معرفة المخطئ فقط بالكود الكبير على الخوذة/السترة يُقرأ يدويًا أو بطاقة QR اختيارية برضا العامل، ويؤكده المشرف. لا عقوبة تلقائية.');
 L.push((en?'Confirmed: ':'مؤكد: ')+a.confirmed+' · '+(en?'Dismissed: ':'مرفوض: ')+a.dismissed+
  ' · '+(en?'Pending: ':'بانتظار القرار: ')+a.pending+
  (a.confirmRate==null?'':' · '+(en?'Confirm rate: ':'نسبة التأكيد: ')+a.confirmRate+'%'));
 confirmedFindings(list).forEach(s=>{const ty=typeOf(s.type);
  L.push('- '+(en?ty.en:ty.ar)+' · '+(s.capturedAt||'')+' · '+(s.location||'')+
   ' · '+(en?'code ':'كود ')+(s.codeRead||'—')+' · '+(en?'owner ':'مسؤول ')+(s.owner||'—')+
   ' · '+(en?'due ':'مهلة ')+(s.due||'—')+' · '+(s.closed?(en?'closed with after evidence':'أُغلقت بدليل بعد'):(en?'open':'مفتوحة')));});
 L.push(en?'Dismissed by reason:':'المرفوض حسب السبب:');
 Object.keys(a.byReason).forEach(r=>{const rr=reasonOf(r);
  L.push('  '+(rr?(en?rr.en:rr.ar):r)+': '+a.byReason[r]);});
 L.push((en?'Active helmet/vest codes: ':'أكواد خوذة/سترة نشطة: ')+labelRows(register).length);
 return L.join('\n');}
return{DEMO_LIMIT,TYPES,REASONS,typeOf,reasonOf,makeSuggestion,decide,closeWithAfter,
 accuracy,confirmedFindings,makeCode,validCode,nextCode,assign,retire,lookup,labelRows,
 canSave,SAMPLE,SAMPLE_CODES,
 sampleFor:lang=>{const en=lang!=='ar';return{
  list:SAMPLE.map(s=>Object.assign({},s,{
   location:en?s.location:(s.location==='Sample zone A'?'منطقة افتراضية أ':'منطقة افتراضية ب'),
   owner:en?s.owner:'مشرف افتراضي',decider:en?s.decider:'مهندس افتراضي'})),
  codes:SAMPLE_CODES.map(r=>Object.assign({},r,{name:en?r.name:'عامل افتراضي'}))};},
 reportText};});
