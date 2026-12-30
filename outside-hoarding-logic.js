/* HSEye outside-hoarding logic — local prototype 2026-12-27, unpublished.
   «خارج السور: بوابة حماية الجمهور وتسلسل الهدم»: boundary map per
   side (street/sidewalk/neighbour), declared planning fall-reach
   formula and public exclusion zone, mandatory public-side photo
   references, demolition sequence hold points signed only by the
   competent person with photo evidence, documented stop on deviation
   or wall/hoarding change with conditional reopening, three-party
   responsibility register (owner structure info, main contractor
   plan, demolition contractor execution), daily external hoarding
   check. Original application of the lesson in the UK HSE case
   announced 2026-12-16 (debris crossed the site boundary onto a busy
   pavement; owner, main contractor and demolition contractor fined).
   Planning aid only — no regulatory reference claimed; the competent
   person confirms every reach and sequence. On-device only. */
(function(root,factory){const api=factory();if(typeof module!=='undefined'&&module.exports)module.exports=api;else root.HSEyeOutsideHoarding=api;})(typeof self!=='undefined'?self:this,function(){
'use strict';
const DEMO_LIMIT=10,DEMO_STAMP_AR='نسخة تجريبية — HSEye Demo',DEMO_STAMP_EN='HSEye Demo';
const FACING=[
 {id:'street',ar:'شارع',en:'Street',public:true},
 {id:'sidewalk',ar:'رصيف مشاة',en:'Pedestrian sidewalk',public:true},
 {id:'neighbour',ar:'جار ملاصق',en:'Adjoining neighbour',public:true},
 {id:'internal',ar:'داخلي بلا جمهور',en:'Internal, no public',public:false}];
const ROLES=[
 {id:'ownerInfo',ar:'المالك — معلومات بنية المبنى',en:'Owner — structure information'},
 {id:'mainPlan',ar:'المقاول الرئيسي — خطة الهدم',en:'Main contractor — demolition plan'},
 {id:'demoExec',ar:'مقاول الهدم — التنفيذ بالتسلسل',en:'Demolition contractor — sequenced execution'}];
const facingOf=id=>FACING.find(x=>x.id===id)||null;
const roleOf=id=>ROLES.find(x=>x.id===id)||null;
const DAY=86400000;
function dayMs(s){const t=Date.parse(String(s||'').slice(0,10)+'T00:00:00Z');return isNaN(t)?null:t;}
/* Declared planning formula (not a regulatory value): fall reach =
   element height x 1.5 + 2 m margin. The competent person confirms
   or widens it; the app never narrows it. */
function fallReach(height){const h=Number(height);
 if(!isFinite(h)||h<=0)return null;
 return Math.round((h*1.5+2)*10)/10;}
function validateSide(o){o=o||{};
 if(!String(o.name||'').trim())return{ok:false,error:'side-name-required'};
 const f=facingOf(o.facing);if(!f)return{ok:false,error:'facing-required'};
 const h=Number(o.height);
 if(f.public&&(!isFinite(h)||h<=0))return{ok:false,error:'height-required'};
 if(f.public&&!String(o.publicPhotoRef||'').trim())
  return{ok:false,error:'public-photo-required'};
 return{ok:true,side:{id:o.id||'',name:String(o.name).trim(),facing:o.facing,
  height:isFinite(h)&&h>0?h:0,reach:f.public?fallReach(h):0,
  publicPhotoRef:String(o.publicPhotoRef||'').trim(),
  exclusionConfirmed:!!o.exclusionConfirmed,
  exclusionRef:String(o.exclusionRef||'').trim()}};}
function createSite(o){o=o||{};
 if(!String(o.name||'').trim())return{ok:false,error:'site-name-required'};
 const sides=[];const raw=o.sides||[];
 if(!raw.length)return{ok:false,error:'side-required'};
 for(const s of raw){const r=validateSide(s);if(!r.ok)return r;sides.push(r.side);}
 const resp={};ROLES.forEach(r=>{resp[r.id]={name:'',ref:'',signedAt:''};});
 return{ok:true,site:{uid:o.uid||'',name:String(o.name).trim(),sides,
  steps:[],stops:[],hoardingChecks:[],responsibilities:resp,
  history:[{at:String(o.at||new Date().toISOString()).slice(0,10),
   event:'site-opened'}],sample:!!o.sample}};}
function clone(x){return JSON.parse(JSON.stringify(x));}
function addSide(site,o){const r=validateSide(o);if(!r.ok)return r;
 const x=clone(site);r.side.id=o.id||('side-'+(x.sides.length+1));
 x.sides.push(r.side);return{ok:true,site:x};}
function confirmExclusion(site,sideId,o){o=o||{};const x=clone(site);
 const s=x.sides.find(v=>v.id===sideId);if(!s)return{ok:false,error:'side-not-found'};
 if(!String(o.ref||'').trim())return{ok:false,error:'exclusion-evidence-required'};
 if(!String(o.by||'').trim())return{ok:false,error:'exclusion-by-required'};
 s.exclusionConfirmed=true;s.exclusionRef=String(o.ref).trim();
 x.history.push({at:String(o.at||new Date().toISOString()).slice(0,10),
  event:'exclusion-confirmed',side:s.name,by:String(o.by).trim()});
 return{ok:true,site:x};}
function addStep(site,o){o=o||{};
 if(!String(o.title||'').trim())return{ok:false,error:'step-title-required'};
 const x=clone(site);
 x.steps.push({id:o.id||('step-'+(x.steps.length+1)),
  title:String(o.title).trim(),status:'pending',competent:'',photoRef:'',signedAt:''});
 return{ok:true,site:x};}
const openStop=site=>(site.stops||[]).find(s=>s.status==='open')||null;
/* Hold point: sequence order enforced, open stop blocks everything,
   signature only by the named competent person with photo evidence. */
function signStep(site,stepId,o){o=o||{};const x=clone(site);
 if(openStop(x))return{ok:false,error:'work-stopped'};
 const i=x.steps.findIndex(s=>s.id===stepId);
 if(i<0)return{ok:false,error:'step-not-found'};
 if(x.steps[i].status==='signed')return{ok:false,error:'already-signed'};
 if(x.steps.slice(0,i).some(s=>s.status!=='signed'))
  return{ok:false,error:'previous-hold-point-open'};
 if(!String(o.competent||'').trim())return{ok:false,error:'competent-required'};
 if(!String(o.photoRef||'').trim())return{ok:false,error:'step-photo-required'};
 const at=String(o.at||new Date().toISOString()).slice(0,10);
 x.steps[i].status='signed';x.steps[i].competent=String(o.competent).trim();
 x.steps[i].photoRef=String(o.photoRef).trim();x.steps[i].signedAt=at;
 x.history.push({at,event:'hold-point-signed',step:x.steps[i].title,
  by:x.steps[i].competent});
 return{ok:true,site:x};}
/* Documented stop: deviation from sequence or wall/hoarding change.
   Reopening needs stated conditions met, evidence and a named person. */
function recordStop(site,o){o=o||{};
 if(openStop(site))return{ok:false,error:'already-stopped'};
 if(!String(o.reason||'').trim())return{ok:false,error:'stop-reason-required'};
 if(!String(o.by||'').trim())return{ok:false,error:'stop-by-required'};
 const x=clone(site),at=String(o.at||new Date().toISOString()).slice(0,10);
 x.stops.push({at,reason:String(o.reason).trim(),by:String(o.by).trim(),
  status:'open',reopenConditions:'',reopenedBy:'',reopenRef:'',reopenedAt:''});
 x.history.push({at,event:'work-stopped',by:String(o.by).trim(),
  note:String(o.reason).trim()});
 return{ok:true,site:x};}
function reopenStop(site,o){o=o||{};const x=clone(site);const s=openStop(x);
 if(!s)return{ok:false,error:'no-open-stop'};
 if(!String(o.conditions||'').trim())return{ok:false,error:'reopen-conditions-required'};
 if(!String(o.ref||'').trim())return{ok:false,error:'reopen-evidence-required'};
 if(!String(o.by||'').trim())return{ok:false,error:'reopen-by-required'};
 const at=String(o.at||new Date().toISOString()).slice(0,10);
 s.status='reopened';s.reopenConditions=String(o.conditions).trim();
 s.reopenedBy=String(o.by).trim();s.reopenRef=String(o.ref).trim();s.reopenedAt=at;
 x.history.push({at,event:'work-reopened',by:s.reopenedBy});
 return{ok:true,site:x};}
function signResponsibility(site,roleId,o){o=o||{};
 if(!roleOf(roleId))return{ok:false,error:'role-required'};
 if(!String(o.name||'').trim())return{ok:false,error:'responsibility-name-required'};
 if(!String(o.ref||'').trim())return{ok:false,error:'responsibility-ref-required'};
 const x=clone(site),at=String(o.at||new Date().toISOString()).slice(0,10);
 x.responsibilities[roleId]={name:String(o.name).trim(),
  ref:String(o.ref).trim(),signedAt:at};
 x.history.push({at,event:'responsibility-signed',role:roleId,
  by:String(o.name).trim()});
 return{ok:true,site:x};}
/* Daily external hoarding check: date, inspector, status. */
function hoardingCheck(site,o){o=o||{};
 if(!String(o.inspector||'').trim())return{ok:false,error:'inspector-required'};
 if(o.status!=='ok'&&o.status!=='defect')return{ok:false,error:'check-status-required'};
 const x=clone(site),at=String(o.at||new Date().toISOString()).slice(0,10);
 x.hoardingChecks.push({at,inspector:String(o.inspector).trim(),
  status:o.status,note:String(o.note||'').trim(),
  photoRef:String(o.photoRef||'').trim()});
 if(o.status==='defect')x.history.push({at,event:'hoarding-defect',
  by:String(o.inspector).trim(),note:String(o.note||'').trim()});
 return{ok:true,site:x};}
function lastCheck(site){const c=(site.hoardingChecks||[]).slice()
  .sort((a,b)=>String(a.at).localeCompare(String(b.at)));
 return c.length?c[c.length-1]:null;}
function hoardingOverdue(site,now){const c=lastCheck(site);
 if(!c)return true;
 const a=dayMs(c.at),b=dayMs(now||new Date().toISOString());
 if(a==null||b==null)return true;
 return Math.round((b-a)/DAY)>=1;}
function dashboard(sites,now){sites=sites||[];
 let sidesNoExclusion=0,openHoldPoints=0,overdueHoarding=0,openStops=0,
  unsignedRoles=0,publicSides=0;
 sites.forEach(s=>{(s.sides||[]).forEach(sd=>{const f=facingOf(sd.facing);
   if(f&&f.public){publicSides++;if(!sd.exclusionConfirmed)sidesNoExclusion++;}});
  openHoldPoints+=(s.steps||[]).filter(v=>v.status!=='signed').length;
  if(hoardingOverdue(s,now))overdueHoarding++;
  if(openStop(s))openStops++;
  ROLES.forEach(r=>{if(!s.responsibilities[r.id]||
   !s.responsibilities[r.id].signedAt)unsignedRoles++;});});
 return{sites:sites.length,publicSides,sidesNoExclusion,openHoldPoints,
  overdueHoarding,openStops,unsignedRoles};}
function canSave(ownCount,paid){return !!paid||ownCount<DEMO_LIMIT;}
function sample(now,lang){const en=lang==='en';
 const today=String(now||new Date().toISOString()).slice(0,10);
 const r=createSite({uid:'OH-S1',sample:true,at:today,
  name:en?'Sample demolition — corner building on a busy street':'هدم عينة — مبنى ناصية على شارع مزدحم',
  sides:[
   {id:'side-1',name:en?'North side':'الجهة الشمالية',facing:'sidewalk',height:12,
    publicPhotoRef:'sample-north-from-pavement.jpg',exclusionConfirmed:true,
    exclusionRef:'sample-exclusion-barriers.jpg'},
   {id:'side-2',name:en?'East side':'الجهة الشرقية',facing:'neighbour',height:9,
    publicPhotoRef:'sample-east-from-neighbour.jpg',exclusionConfirmed:false},
   {id:'side-3',name:en?'South yard':'الفناء الجنوبي',facing:'internal',height:0}]});
 let s=r.site;
 s=addStep(s,{id:'step-1',title:en?'Strip-out and services isolation':'تجريد وعزل المرافق'}).site;
 s=addStep(s,{id:'step-2',title:en?'Roof and top floor removal':'إزالة السطح والدور العلوي'}).site;
 s=addStep(s,{id:'step-3',title:en?'North wall down in sections':'إنزال الجدار الشمالي على قطاعات'}).site;
 s=signStep(s,'step-1',{competent:en?'Competent person — demolition supervisor':'الشخص الكفء — مشرف الهدم',
  photoRef:'sample-step1-isolated.jpg',at:today}).site;
 s=signResponsibility(s,'ownerInfo',{name:en?'Owner representative':'ممثل المالك',
  ref:'sample-structure-info.pdf',at:today}).site;
 s=signResponsibility(s,'mainPlan',{name:en?'Main contractor planner':'مخطط المقاول الرئيسي',
  ref:'sample-demolition-plan.pdf',at:today}).site;
 return[s];}
function reportText(sites,opts){opts=opts||{};const en=opts.lang==='en';
 const now=opts.now||new Date().toISOString(),b=dashboard(sites,now),L=[];
 L.push(en?'HSEye — Outside the hoarding: public protection and demolition sequence'
  :'عين السلامة — خارج السور: حماية الجمهور وتسلسل الهدم');
 if(opts.demo)L.push(en?DEMO_STAMP_EN:DEMO_STAMP_AR);
 L.push((en?'Public sides without confirmed exclusion: ':'جهات جمهور بلا إخلاء مؤكد: ')+
  b.sidesNoExclusion+(en?' (target zero)':' (الهدف صفر)')+
  ' · '+(en?'Open hold points: ':'نقاط توقف مفتوحة: ')+b.openHoldPoints+
  ' · '+(en?'Hoarding checks overdue: ':'فحوص سور متأخرة: ')+b.overdueHoarding+
  ' · '+(en?'Works stopped: ':'أعمال موقوفة: ')+b.openStops+
  ' · '+(en?'Unsigned responsibilities: ':'مسؤوليات بلا توقيع: ')+b.unsignedRoles);
 (sites||[]).forEach(s=>{L.push('');
  L.push('■ '+s.name+(openStop(s)?(en?' — WORK STOPPED':' — العمل موقوف'):''));
  (s.sides||[]).forEach(sd=>{const f=facingOf(sd.facing);
   L.push('  - '+sd.name+' · '+(en?f.en:f.ar)+
    (f.public?' · '+(en?'height ':'ارتفاع ')+sd.height+(en?' m':' م')+
     ' · '+(en?'fall reach ':'مدى السقوط ')+sd.reach+(en?' m':' م')+
     ' · '+(sd.exclusionConfirmed?(en?'exclusion confirmed':'إخلاء مؤكد')
       :(en?'EXCLUSION NOT CONFIRMED':'الإخلاء غير مؤكد'))+
     ' · '+(en?'public-side photo: ':'صورة جهة الجمهور: ')+sd.publicPhotoRef:''));});
  (s.steps||[]).forEach((v,i)=>{L.push('  '+(i+1)+'. '+v.title+' — '+
   (v.status==='signed'?(en?'signed by ':'موقعة من ')+v.competent+' · '+v.signedAt
    :(en?'HOLD POINT OPEN':'نقطة توقف مفتوحة')));});
  ROLES.forEach(r=>{const v=s.responsibilities[r.id];
   L.push('  '+(en?r.en:r.ar)+': '+(v&&v.signedAt?v.name+' · '+v.signedAt
    :(en?'UNSIGNED':'بلا توقيع')));});
  const c=lastCheck(s);
  L.push('  '+(en?'Last external hoarding check: ':'آخر فحص سور من الخارج: ')+
   (c?c.at+' · '+c.inspector+' · '+(c.status==='ok'?(en?'OK':'سليم'):(en?'DEFECT':'عيب'))
    :(en?'NONE — overdue':'لا يوجد — متأخر')));});
 L.push(en?'Planning fall reach = height x 1.5 + 2 m margin, confirmed or widened by the competent person; no sequence step passes its hold point without that signature and photo evidence.'
  :'مدى السقوط التخطيطي = الارتفاع × 1.5 + 2 م هامش، يؤكده أو يوسعه الشخص الكفء، ولا خطوة تتجاوز نقطة توقفها بلا توقيعه ودليل صورة.');
 return L.join('\n');}
function tableText(sites,opts){opts=opts||{};const en=opts.lang==='en';
 const now=opts.now||new Date().toISOString();
 const head=en?['Site','Side','Facing','Height m','Fall reach m','Exclusion confirmed','Public-side photo','Hold points open','Work stopped','Last hoarding check','Hoarding overdue']
  :['الموقع','الجهة','تطل على','الارتفاع م','مدى السقوط م','الإخلاء مؤكد','صورة جهة الجمهور','نقاط توقف مفتوحة','العمل موقوف','آخر فحص سور','فحص السور متأخر'];
 const q=v=>'"'+String(v==null?'':v).replace(/"/g,'""')+'"';
 const rows=[head.map(q).join(',')];
 if(opts.demo)rows.push(q(en?DEMO_STAMP_EN:DEMO_STAMP_AR));
 (sites||[]).forEach(s=>{const c=lastCheck(s);
  const open=(s.steps||[]).filter(v=>v.status!=='signed').length;
  (s.sides||[]).forEach(sd=>{const f=facingOf(sd.facing);
   rows.push([s.name,sd.name,en?f.en:f.ar,sd.height||'',sd.reach||'',
    f.public?(sd.exclusionConfirmed?(en?'Yes':'نعم'):(en?'No':'لا')):'',
    sd.publicPhotoRef||'',open,openStop(s)?(en?'Yes':'نعم'):(en?'No':'لا'),
    c?c.at:'',hoardingOverdue(s,now)?(en?'Yes':'نعم'):(en?'No':'لا')]
    .map(q).join(','));});});
 return rows.join('\n');}
return{DEMO_LIMIT,FACING,ROLES,facingOf,roleOf,fallReach,validateSide,
 createSite,addSide,confirmExclusion,addStep,signStep,openStop,recordStop,
 reopenStop,signResponsibility,hoardingCheck,lastCheck,hoardingOverdue,
 dashboard,canSave,sample,reportText,tableText};});
