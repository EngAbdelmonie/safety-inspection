/* HSEye photo draft logic — local merge 2026-12-25, unpublished.
   «مسودة من الصورة، وكل خانة موسومة بمصدرها، ولا اعتماد إلا بتوقيع
   المهندس خانة خانة». Draft built ON DEVICE only from: photo time/location,
   the published hazard reference (30 hazards), the engineer's own previous
   similar findings on this device, and phone-browser dictation or typing.
   Every field carries a source badge; no approved save until the engineer
   confirms or edits every suggested field one by one; rejection needs a
   reason; an accept/reject accuracy register is kept. Templates and the
   local reference are NOT called artificial intelligence. No photo or text
   is sent to any external service by this module. No face recognition. */
(function(root,factory){const api=factory();if(typeof module!=='undefined'&&module.exports)module.exports=api;else root.HSEyePhotoDraft=api;})(typeof self!=='undefined'?self:this,function(){
'use strict';
const DEMO_LIMIT=10,DEMO_STAMP_AR='نسخة تجريبية — HSEye Demo',DEMO_STAMP_EN='HSEye Demo';
const SOURCES=[
 {id:'photo-meta',ar:'وقت وموقع الصورة',en:'Photo time & location'},
 {id:'hazard-reference',ar:'مقترح من مرجع الخطر',en:'Suggested from hazard reference'},
 {id:'previous',ar:'من ملاحظة سابقة',en:'From a previous finding'},
 {id:'dictation',ar:'إملاء صوتي',en:'Voice dictation'},
 {id:'engineer',ar:'أدخله المهندس',en:'Entered by the engineer'}];
const REASONS=[
 {id:'not-accurate',ar:'غير دقيق',en:'Not accurate'},
 {id:'not-applicable',ar:'لا ينطبق على هذا الموقع',en:'Not applicable to this site'},
 {id:'outdated',ar:'قديم / تغيّر الوضع',en:'Outdated / situation changed'},
 {id:'duplicate',ar:'مكرر',en:'Duplicate'},
 {id:'other',ar:'أخرى',en:'Other'}];
const SEVERITIES=[
 {id:'high',ar:'عالية — إغلاق خلال 24 ساعة',en:'High — close within 24 hours',days:1},
 {id:'medium',ar:'متوسطة — إغلاق خلال 3 أيام',en:'Medium — close within 3 days',days:3},
 {id:'low',ar:'منخفضة — إغلاق خلال 7 أيام',en:'Low — close within 7 days',days:7}];
const sourceOf=id=>SOURCES.find(x=>x.id===id)||null;
const reasonOf=id=>REASONS.find(x=>x.id===id)||null;
const severityOf=id=>SEVERITIES.find(x=>x.id===id)||null;
/* previous similar findings: same hazard type first, then same location word */
function similar(previous,hazardType,location){
 const loc=(location||'').trim().toLowerCase();
 return (previous||[]).map(p=>({p,score:(p.hazardType===hazardType?2:0)+
   (loc&&String(p.location||'').toLowerCase().includes(loc)?1:0)}))
  .filter(x=>x.score>0).sort((a,b)=>b.score-a.score).map(x=>x.p);}
function field(key,ar,en,value,source,required){
 return{key,ar,en,value:value||'',source,originalSource:source,
  required:!!required,status:'pending',reason:'',note:''};}
/* input: {hazardType,country,capturedAt,location,locationSource,evidence,
   dictation,engineerNote,refRow (hazard-reference row or null),previous[]} */
function buildDraft(o){o=o||{};
 if(!o.hazardType)return{ok:false,error:'hazard-type-required'};
 if(!o.capturedAt)return{ok:false,error:'captured-at-required'};
 const prev=similar(o.previous,o.hazardType,o.location)[0]||null;
 const row=o.refRow||null;
 const sev=(prev&&severityOf(prev.severity))?prev.severity:'medium';
 const fields=[
  field('capturedAt','وقت الصورة','Photo time',o.capturedAt,'photo-meta',true),
  field('location','الموقع','Location',o.location||'',
   o.locationSource==='photo'?'photo-meta':'engineer',true),
  field('title','عنوان الملاحظة','Finding title',
   row?(o.lang==='en'?row.en:row.ar):(prev?prev.title||'':''),
   row?'hazard-reference':(prev?'previous':'engineer'),true),
  field('reference','المرجع الرسمي','Official reference',
   row?((o.lang==='en'?row.docEn:row.docAr)+' — '+(o.lang==='en'?'Article ':'المادة ')+
     row.clause+' — '+(o.lang==='en'?'checked ':'فُحص ')+row.checked+' — '+row.url)
    :(o.lang==='en'?'No verified reference yet for this type in this country — add your approved company-manual clause or leave it unreferenced.'
      :'لا مرجع موثق بعد لهذا النوع في هذه الدولة — أضف بند دليل شركتك المعتمد أو اتركه بلا مرجع.'),
   'hazard-reference',false),
  field('description','وصف ما في الصورة','What the photo shows',
   (o.dictation||'').trim(),(o.dictation||'').trim()?'dictation':'engineer',true),
  field('correctiveAction','الإجراء التصحيحي المقترح','Suggested corrective action',
   prev&&prev.correctiveAction?prev.correctiveAction
    :(row?(o.lang==='en'?row.sumEn:row.sumAr):''),
   prev&&prev.correctiveAction?'previous':'hazard-reference',true),
  field('severity','الخطورة','Severity',sev,
   prev&&severityOf(prev.severity)?'previous':'engineer',true),
  field('owner','مسؤول التصحيح','Corrective owner',
   prev?prev.owner||'':'',prev&&prev.owner?'previous':'engineer',true),
  field('due','مهلة الإغلاق','Due date',o.due||'','engineer',true),
  field('engineerNote','ملاحظة المهندس','Engineer note',
   (o.engineerNote||'').trim(),'engineer',false)];
 return{ok:true,draft:{hazardType:o.hazardType,country:o.country==='EG'?'EG':'SA',
  evidence:o.evidence||'',fields,status:'draft',signedBy:'',signedAt:'',
  similarUsed:prev?1:0,referenceUsed:row?1:0}};}
function decideField(draft,key,decision,o){o=o||{};
 if(!draft||draft.status!=='draft')return{ok:false,error:'not-a-draft'};
 const i=draft.fields.findIndex(f=>f.key===key);
 if(i<0)return{ok:false,error:'unknown-field'};
 const f=Object.assign({},draft.fields[i]);
 if(decision==='confirm'){
  if(!String(f.value).trim())return{ok:false,error:'empty-field-cannot-confirm'};
  f.status='confirmed';f.reason='';}
 else if(decision==='edit'){
  if(!String(o.value||'').trim())return{ok:false,error:'edit-value-required'};
  f.value=String(o.value).trim();f.source='engineer';f.status='edited';f.reason='';}
 else if(decision==='reject'){const r=reasonOf(o.reason);
  if(!r)return{ok:false,error:'reason-required'};
  if(r.id==='other'&&!(o.note||'').trim())return{ok:false,error:'other-note-required'};
  f.status='rejected';f.reason=r.id;f.note=(o.note||'').trim();}
 else return{ok:false,error:'unknown-decision'};
 const fields=draft.fields.slice();fields[i]=f;
 return{ok:true,draft:Object.assign({},draft,{fields})};}
function progress(draft){const total=draft.fields.length;
 const decided=draft.fields.filter(f=>f.status!=='pending').length;
 return{decided,total,pending:total-decided};}
function canApprove(draft){
 if(!draft||draft.status!=='draft')return{ok:false,error:'not-a-draft'};
 if(progress(draft).pending>0)return{ok:false,error:'fields-still-pending'};
 const bad=draft.fields.find(f=>f.required&&(f.status==='rejected'||!String(f.value).trim()));
 if(bad)return{ok:false,error:'required-field-rejected-or-empty',key:bad.key};
 return{ok:true};}
function approve(draft,engineerName,signedAt){
 const c=canApprove(draft);if(!c.ok)return c;
 if(!(engineerName||'').trim())return{ok:false,error:'engineer-signature-required'};
 return{ok:true,draft:Object.assign({},draft,{status:'approved',
  signedBy:engineerName.trim(),signedAt:signedAt||''})};}
/* accept/reject accuracy register across drafts, by original source */
function accuracy(drafts){const bySource={};let confirmed=0,edited=0,rejected=0,pending=0;
 SOURCES.forEach(s=>bySource[s.id]={confirmed:0,edited:0,rejected:0,pending:0});
 (drafts||[]).forEach(d=>(d.fields||[]).forEach(f=>{
  const b=bySource[f.originalSource]||(bySource[f.originalSource]={confirmed:0,edited:0,rejected:0,pending:0});
  if(f.status==='confirmed'){confirmed++;b.confirmed++;}
  else if(f.status==='edited'){edited++;b.edited++;}
  else if(f.status==='rejected'){rejected++;b.rejected++;}
  else{pending++;b.pending++;}}));
 const decided=confirmed+edited+rejected;
 return{confirmed,edited,rejected,pending,bySource,
  acceptRate:decided?Math.round((confirmed+edited)/decided*100):null};}
function canSave(ownCount,paid){return !!paid||ownCount<DEMO_LIMIT;}
const SAMPLE_PREVIOUS=[
 {hazardType:'blocked-fire-exit',title:'مخرج نجاة مسدود بألواح — عينة افتراضية',
  location:'Sample zone A',severity:'high',owner:'Sample supervisor',
  correctiveAction:'Remove the boards today and keep the exit route clear.'}];
const SAMPLE_PREVIOUS_AR=[
 {hazardType:'blocked-fire-exit',title:'مخرج نجاة مسدود بألواح — عينة افتراضية',
  location:'منطقة افتراضية أ',severity:'high',owner:'مشرف افتراضي',
  correctiveAction:'أزل الألواح اليوم وخلِّ مسار الخروج خاليًا.'}];
function sampleDraft(lang){const en=lang!=='ar';
 const r=buildDraft({hazardType:'blocked-fire-exit',country:'SA',
  capturedAt:'2026-12-25T09:00',location:en?'Sample zone A':'منطقة افتراضية أ',locationSource:'photo',
  evidence:'sample-frame.jpg',dictation:en?'Boards blocking the fire exit door.':'ألواح تسد باب مخرج النجاة.',
  engineerNote:'',due:'2026-12-26',previous:en?SAMPLE_PREVIOUS:SAMPLE_PREVIOUS_AR,lang:en?'en':'ar',
  refRow:{ar:'مخرج نجاة مسدود',en:'Blocked fire exit',docAr:'نظام العمل السعودي',
   docEn:'Saudi Labour Law',clause:'123',checked:'2026-12-25',
   url:'https://laws.boe.gov.sa/',sumAr:'ملخص مبسط بصياغتنا.',
   sumEn:'Plain summary in our words.'}});
 let d=r.draft;d.sample=true;d.uid='PD-S0';
 d.fields.forEach(f=>{const dec=f.key==='engineerNote'
   ?decideField(d,f.key,'reject',{reason:'not-applicable'})
   :decideField(d,f.key,'confirm',{});if(dec.ok)d=dec.draft;});
 return approve(d,en?'Sample engineer':'مهندس افتراضي','2026-12-25T09:10').draft;}
const SAMPLE=[sampleDraft()];
function fieldValue(draft,key){const f=(draft.fields||[]).find(x=>x.key===key);
 return f?f.value:'';}
function reportText(drafts,opts){opts=opts||{};const en=opts.lang==='en';const L=[];
 if(opts.demo)L.push(en?DEMO_STAMP_EN:DEMO_STAMP_AR);
 L.push(en?'HSEye — Photo draft, every field tagged with its source (local merge, unpublished)'
  :'عين السلامة — مسودة من الصورة، كل خانة موسومة بمصدرها (نموذج محلي)');
 L.push(en?'Built on this device only from photo time/location, the hazard reference, your previous similar findings, and dictation or typing. Templates and the local reference are not artificial intelligence. No photo or text is sent to an external service by this module. No field is approved until the engineer confirms or edits it, field by field.'
  :'تتبني على هذا الجهاز فقط من وقت الصورة وموقعها ومرجع الخطر وملاحظاتك السابقة المشابهة والإملاء أو الكتابة. القوالب والمرجع المحلي ليست ذكاء اصطناعيًا. لا صورة ولا نص يخرج لخدمة خارجية من هذه الوحدة. لا خانة تُعتمد إلا بتأكيد المهندس أو تعديله خانة خانة.');
 (drafts||[]).forEach(d=>{
  L.push('— '+(fieldValue(d,'title')||d.hazardType)+' · '+
   (d.status==='approved'?(en?'approved, signed by ':'معتمدة بتوقيع ')+d.signedBy
    :(en?'draft, not approved':'مسودة غير معتمدة')));
  d.fields.forEach(f=>{const s=sourceOf(f.originalSource);
   const st=f.status==='confirmed'?(en?'confirmed':'مؤكدة')
    :f.status==='edited'?(en?'edited by engineer':'عدّلها المهندس')
    :f.status==='rejected'?(en?'rejected':'مرفوضة')+(f.reason?' ('+(en?reasonOf(f.reason).en:reasonOf(f.reason).ar)+')':'')
    :(en?'pending':'بانتظار القرار');
   const val=f.key==='severity'&&severityOf(f.value)
    ?(en?severityOf(f.value).en:severityOf(f.value).ar):f.value;
   L.push('  '+(en?f.en:f.ar)+': '+(val||'—')+' ['+(en?s.en:s.ar)+' · '+st+']');});});
 const a=accuracy(drafts);
 L.push((en?'Suggestion register — confirmed: ':'سجل الاقتراحات — مؤكد: ')+a.confirmed+
  ' · '+(en?'edited: ':'معدل: ')+a.edited+' · '+(en?'rejected: ':'مرفوض: ')+a.rejected+
  ' · '+(en?'pending: ':'بانتظار القرار: ')+a.pending+
  (a.acceptRate==null?'':' · '+(en?'accept rate: ':'نسبة القبول: ')+a.acceptRate+'%'));
 SOURCES.forEach(s=>{const b=a.bySource[s.id];
  L.push('  '+(en?s.en:s.ar)+': ✓ '+b.confirmed+' · ✎ '+b.edited+' · ✕ '+b.rejected);});
 return L.join('\n');}
return{DEMO_LIMIT,SOURCES,REASONS,SEVERITIES,sourceOf,reasonOf,severityOf,similar,
 buildDraft,decideField,progress,canApprove,approve,accuracy,canSave,
 SAMPLE,SAMPLE_PREVIOUS,sampleFor:lang=>[sampleDraft(lang)],reportText};});
