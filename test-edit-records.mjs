/* Edit-in-place tests for saved-record lists (owner order 2026-12-30).
   No jsdom/headless browser on this VM: a minimal DOM stub parses the
   innerHTML the UI renders (ids, data-* buttons, inputs, selects) and
   clicks through add -> edit -> save, asserting same uid/id, unchanged
   count, loaded form values, cancel-to-add, and sample non-editable.
   Behavioural: competency, ppe, extras chemicals, consultant, wellness.
   Static wiring checks cover the remaining scoped lists. */
import fs from 'fs';import vm from 'vm';import path from 'path';
import {fileURLToPath} from 'url';
const DIR=path.dirname(fileURLToPath(import.meta.url));
let pass=0,fail=0;
const eq=(n,a,b)=>{if(JSON.stringify(a)===JSON.stringify(b)){pass++;console.log('✓',n);}
 else{fail++;console.log('✗',n,JSON.stringify(a),'≠',JSON.stringify(b));}};
const ok=(n,v)=>eq(n,!!v,true);

/* ---------- minimal DOM ---------- */
const decode=s=>String(s==null?'':s).replace(/&quot;/g,'"').replace(/&lt;/g,'<')
 .replace(/&gt;/g,'>').replace(/&amp;/g,'&');
class El{
 constructor(tag,attrs){this.tagName=tag.toUpperCase();this.attrs=attrs||{};
  this.id=this.attrs.id||'';this._kids=[];this._html='';this._text='';
  this.style={};this.files=[];this.onclick=null;this.onchange=null;
  this.checked='checked' in this.attrs;
  this._value=('value' in this.attrs)?decode(this.attrs.value):'';
  this.dataset={};
  for(const k in this.attrs)if(k.startsWith('data-'))
   this.dataset[k.slice(5).replace(/-([a-z])/g,(m,c)=>c.toUpperCase())]=decode(this.attrs[k]);}
 get children(){return this._kids;}
 set innerHTML(html){this._html=String(html);this._kids=parseHTML(this._html);}
 get innerHTML(){return this._html;}
 set textContent(v){this._text=String(v);}
 get textContent(){return this._text;}
 get value(){
  if(this.tagName==='SELECT'){
   if(this._value!==''&&this._value!=null)return this._value;
   const opts=this._kids.filter(k=>k.tagName==='OPTION');
   const sel=opts.find(o=>'selected' in o.attrs)||opts[0];
   return sel?sel.value:'';}
  return this._value;}
 set value(v){this._value=v==null?'':String(v);}
 set selectedIndex(i){const opts=this._kids.filter(k=>k.tagName==='OPTION');
  if(opts[i])this._value=opts[i].value;}
 get selectedIndex(){const opts=this._kids.filter(k=>k.tagName==='OPTION');
  return opts.findIndex(o=>o.value===this.value);}
 scrollIntoView(){} focus(){} click(){if(this.onclick)this.onclick();}
 appendChild(c){this._kids.push(c);return c;}
 querySelectorAll(sel){return queryAll(this,sel);}
 querySelector(sel){return queryAll(this,sel)[0]||null;}
}
function parseHTML(html){
 const roots=[],stack=[];
 const re=/<(\/?)([a-zA-Z][\w-]*)((?:\s+[\w-]+(?:\s*=\s*"[^"]*")?)*)\s*(\/?)>|([^<]+)/g;
 let m;const VOID=new Set(['INPUT','BR','IMG','HR','META','LINK']);
 while((m=re.exec(html))){
  if(m[5]!=null){const top=stack[stack.length-1];
   if(top&&top.tagName==='OPTION'&&!('value' in top.attrs))top._value=decode(m[5].trim());
   continue;}
  const tag=m[2].toUpperCase();
  if(m[1]==='/'){while(stack.length&&stack[stack.length-1].tagName!==tag)stack.pop();
   stack.pop();continue;}
  const attrs={};const are=/([\w-]+)(?:\s*=\s*"([^"]*)")?/g;let a;
  while((a=are.exec(m[3]||'')))attrs[a[1]]=a[2]==null?'':a[2];
  const el=new El(tag,attrs);
  const parent=stack[stack.length-1];
  if(parent)parent._kids.push(el);else roots.push(el);
  if(!VOID.has(tag)&&m[4]!=='/')stack.push(el);}
 return roots;}
function walk(el,out){out=out||[];for(const k of el._kids){out.push(k);walk(k,out);}return out;}
function queryAll(root,sel){
 const checked=sel.endsWith(':checked');if(checked)sel=sel.slice(0,-8);
 const dm=sel.match(/^\[data-([\w-]+)\]$/);
 const key=dm?dm[1].replace(/-([a-z])/g,(x,c)=>c.toUpperCase()):null;
 return walk(root).filter(el=>{
  if(checked&&!el.checked)return false;
  if(key)return key in el.dataset;
  if(sel.startsWith('#'))return el.id===sel.slice(1);
  return el.tagName===sel.toUpperCase();});}

const modulesRoot=new El('div',{id:'modulesRoot'});
const documentStub={
 getElementById:id=>id==='modulesRoot'?modulesRoot:
  walk(modulesRoot).find(el=>el.id===id)||null,
 querySelectorAll:sel=>queryAll(modulesRoot,sel),
 querySelector:sel=>queryAll(modulesRoot,sel)[0]||null,
 createElement:tag=>new El(tag,{}),
 body:new El('body',{})};
const lsData=new Map();
const localStorageStub={
 getItem:k=>lsData.has(k)?lsData.get(k):null,
 setItem:(k,v)=>lsData.set(k,String(v)),
 removeItem:k=>lsData.delete(k)};
const windowStub={document:documentStub,localStorage:localStorageStub,
 scrollTo(){},open:()=>null,addEventListener(){},
 HSEyeCurrentTier:()=>'pro'};
windowStub.window=windowStub;windowStub.self=windowStub;
const ctx=vm.createContext({window:windowStub,self:windowStub,
 document:documentStub,localStorage:localStorageStub,console,
 setTimeout,clearTimeout,URL,Blob:globalThis.Blob});
const load=f=>vm.runInContext(fs.readFileSync(path.join(DIR,f),'utf8'),ctx,{filename:f});
const $=id=>documentStub.getElementById(id);
const storeOf=key=>JSON.parse(lsData.get(key));
const editBtns=attr=>documentStub.querySelectorAll('[data-'+attr+']');

/* ---------- competency: add -> edit -> same uid, count unchanged ---------- */
load('competency-logic.js');load('competency.js');
windowStub.HSEyeCompetencyUI.render();
eq('competency samples have no edit button',editBtns('editcp').length,0);
ok('competency AR heading',modulesRoot.innerHTML.includes('ممارسة موثقة جديدة'));
$('cp_person').value='أحمد';$('cp_task').value='height';
$('cp_date').value='2026-12-01';$('cp_evidence').value='H-1';
$('cp_supervisor').value='مشرف';$('cpAdd').click();
let list=storeOf('hseye-competency-v21').list;
const cpOwn=list.filter(a=>!a.sample);
eq('competency added one own',cpOwn.length,1);
const cpUid=cpOwn[0].uid,countBefore=list.length;
eq('competency one edit button',editBtns('editcp').length,1);
editBtns('editcp')[0].click();
eq('competency form loaded person',$('cp_person').value,'أحمد');
eq('competency form loaded evidence',$('cp_evidence').value,'H-1');
ok('competency cancel shown',!!$('cpCancelEdit'));
$('cp_evidence').value='H-2';$('cpAdd').click();
list=storeOf('hseye-competency-v21').list;
eq('competency count unchanged after edit',list.length,countBefore);
eq('competency same uid',list.filter(a=>!a.sample)[0].uid,cpUid);
eq('competency value updated',list.filter(a=>!a.sample)[0].evidence,'H-2');
/* cancel returns to add mode */
editBtns('editcp')[0].click();$('cpCancelEdit').click();
$('cp_person').value='سارة';$('cp_date').value='2026-12-02';
$('cp_evidence').value='H-3';$('cp_supervisor').value='مشرف';$('cpAdd').click();
eq('competency cancel then add grows count',
 storeOf('hseye-competency-v21').list.length,countBefore+1);

/* ---------- ppe: answers selects round-trip ---------- */
load('ppe-logic.js');load('ppe.js');
windowStub.HSEyePPEUI.render();
eq('ppe samples have no edit button',editBtns('editppe').length,0);
$('ppe_person').value='محمود';$('ppe_kind').value='shoe';
$('ppe_code').value='s3';$('ppe_decider').value='مهندس';
const checks=windowStub.HSEyePPE.CHECKS;
$('ppe_chk_'+checks[0].id).value='1';
$('ppe_chk_'+checks[1].id).value='0';
$('ppeAdd').click();
list=storeOf('hseye-ppe-v1').list;
const ppeOwn=list.filter(a=>!a.sample),ppeCount=list.length;
eq('ppe added one own',ppeOwn.length,1);
editBtns('editppe')[0].click();
eq('ppe form loaded code',$('ppe_code').value,'S3');
eq('ppe form loaded answer ok',$('ppe_chk_'+checks[0].id).value,'1');
eq('ppe form loaded answer problem',$('ppe_chk_'+checks[1].id).value,'0');
$('ppe_chk_'+checks[1].id).value='1';$('ppe_replace').value='2027-01-15';
$('ppeAdd').click();
list=storeOf('hseye-ppe-v1').list;
eq('ppe count unchanged after edit',list.length,ppeCount);
eq('ppe same uid',list.filter(a=>!a.sample)[0].uid,ppeOwn[0].uid);
eq('ppe answer updated',list.filter(a=>!a.sample)[0].answers[checks[1].id],true);
eq('ppe replaceBy updated',list.filter(a=>!a.sample)[0].replaceBy,'2027-01-15');

/* ---------- extras chemicals: id preserved, qty/unit re-parsed ---------- */
load('extras-logic.js');load('extras.js');
windowStub.HSEyeExtras.open('chemicals');
eq('chemicals samples have no edit button',editBtns('editchem').length,0);
$('cName').value='دهان';$('cLoc').value='مخزن أ';$('cQty').value='20 L';
$('cSds').value='SDS-1';$('cAdd').click();
let chems=storeOf('hseye-extras-v8').chemicals;
const chemOwn=chems.filter(c=>!c.sample),chemCount=chems.length;
eq('chemical added one own',chemOwn.length,1);
editBtns('editchem')[0].click();
eq('chemical form loaded name',$('cName').value,'دهان');
eq('chemical form loaded qty+unit',$('cQty').value,'20 L');
$('cQty').value='35 L';$('cLoc').value='مخزن ب';$('cAdd').click();
chems=storeOf('hseye-extras-v8').chemicals;
eq('chemical count unchanged after edit',chems.length,chemCount);
eq('chemical same id',chems.filter(c=>!c.sample)[0].id,chemOwn[0].id);
eq('chemical qty updated',chems.filter(c=>!c.sample)[0].qty,'35');
eq('chemical location updated',chems.filter(c=>!c.sample)[0].location,'مخزن ب');
/* extras passport workers */
windowStub.HSEyeExtras.open('passport');
eq('workers samples have no edit button',editBtns('editw').length,0);
$('wName').value='عامل واحد';$('wJob').value='لحّام';
$('wMed').value='2027-06-01';$('wAdd').click();
let workers=storeOf('hseye-extras-v8').workers;
const wOwn=workers.filter(w=>!w.sample),wCount=workers.length;
editBtns('editw')[0].click();
eq('worker form loaded name',$('wName').value,'عامل واحد');
eq('worker form loaded medical expiry',$('wMed').value,'2027-06-01');
$('wJob').value='مشرف';$('wAdd').click();
workers=storeOf('hseye-extras-v8').workers;
eq('worker count unchanged after edit',workers.length,wCount);
eq('worker same id',workers.filter(w=>!w.sample)[0].id,wOwn[0].id);
eq('worker job updated',workers.filter(w=>!w.sample)[0].job,'مشرف');

/* ---------- consultant: photo/escalation/status preserved on edit ---------- */
load('consultant-logic.js');load('consultant.js');
windowStub.HSEyeConsultantUI.render();
eq('consultant samples have no edit button',editBtns('editcs').length,0);
$('csPhoto').files=[{name:'before.jpg'}];
$('csObs').value='ملاحظة أولى';$('csLoc').value='الدور الأول';
$('csSev').value='high';$('csRef').value='بند 1';
$('csNotice').value='مسؤول المقاول';$('csConsultant').value='مهندس الإشراف';
$('csAdd').click();
let recs=storeOf('hseye-consultant-v10').records;
const csOwn=recs.filter(r=>!r.sample),csCount=recs.length;
eq('consultant added one own',csOwn.length,1);
/* escalate first, then edit the observation */
documentStub.querySelectorAll('[data-esc]')[0].click();
$('escTo-'+csOwn[0].id).value='مدير المشروع';
$('escNote-'+csOwn[0].id).value='تأخر التصحيح';
$('escGo-'+csOwn[0].id).click();
editBtns('editcs')[0].click();
eq('consultant form loaded observation',$('csObs').value,'ملاحظة أولى');
$('csObs').value='ملاحظة معدلة';$('csAdd').click(); /* no new photo chosen */
recs=storeOf('hseye-consultant-v10').records;
const csEdited=recs.filter(r=>!r.sample)[0];
eq('consultant count unchanged after edit',recs.length,csCount);
eq('consultant same id',csEdited.id,csOwn[0].id);
eq('consultant observation updated',csEdited.observation,'ملاحظة معدلة');
eq('consultant photo kept',csEdited.photoRef,'before.jpg');
eq('consultant escalation kept',csEdited.escalations.length,1);
eq('consultant notice date kept',csEdited.noticeAt,csOwn[0].noticeAt);

/* ---------- wellness: anonymous entry edited by re-answering ---------- */
load('wellness-logic.js');load('wellness.js');
windowStub.HSEyeWellnessUI.render();
eq('wellness samples have no edit button',editBtns('editwel').length,0);
for(let i=0;i<12;i++)$('wel_q'+i).value='2';
$('welScore').click();$('welConsent').checked=true;$('welAddAnon').click();
let pool=storeOf('hseye-wellness-v1').pool;
const welOwn=pool.filter(e=>!e.sample),welCount=pool.length;
eq('wellness added one own entry',welOwn.length,1);
ok('wellness own entry has uid',!!welOwn[0].uid);
editBtns('editwel')[0].click();
ok('wellness cancel shown while editing',!!$('welCancelEdit'));
for(let i=0;i<12;i++)$('wel_q'+i).value='3';
$('welScore').click();$('welConsent').checked=true;$('welAddAnon').click();
pool=storeOf('hseye-wellness-v1').pool;
eq('wellness count unchanged after edit',pool.length,welCount);
eq('wellness same uid',pool.filter(e=>!e.sample)[0].uid,welOwn[0].uid);
eq('wellness overall updated to 100',pool.filter(e=>!e.sample)[0].overall,100);

/* ---------- safe-hours / saudi / hazard / fitness / critical ---------- */
load('safe-hours-logic.js');load('safe-hours.js');
windowStub.HSEyeSafeHoursUI.render();
eq('safe-hours samples have no edit button',editBtns('editsh').length,0);
const shVals={site:'موقع أ',from:'2026-12-01',to:'2026-12-31',manHours:'100000',
 recordable:'2',lti:'1',lostDays:'3',nearMiss:'5',hoursSinceLti:'50000',
 plannedInspections:'10',doneInspections:'9',inspectionMinutes:'600',
 itemsChecked:'100',findings:'4',actionsDue:'4',actionsClosedOnTime:'3',
 overdueActions:'1'};
for(const k in shVals)$('sh_'+k).value=shVals[k];
$('shAdd').click();
list=storeOf('hseye-safe-hours-v20').list;
const shOwn=list.filter(a=>!a.sample),shCount=list.length;
eq('safe-hours added one own',shOwn.length,1);
editBtns('editsh')[0].click();
eq('safe-hours form loaded site',$('sh_site').value,'موقع أ');
eq('safe-hours form loaded manHours',String($('sh_manHours').value),'100000');
$('sh_manHours').value='120000';$('shAdd').click();
list=storeOf('hseye-safe-hours-v20').list;
eq('safe-hours count unchanged after edit',list.length,shCount);
eq('safe-hours same uid',list.filter(a=>!a.sample)[0].uid,shOwn[0].uid);
eq('safe-hours manHours updated',list.filter(a=>!a.sample)[0].manHours,120000);

load('saudi-obligations-logic.js');load('saudi-obligations.js');
windowStub.HSEyeSaudiObligationsUI.render();
eq('saudi samples have no edit button',editBtns('editso').length,0);
$('soSite').value='موقع أ';$('soStatus').value='partial';
$('soOwner').value='مسؤول أول';$('soEvidence').value='سجل تدريب';
$('soAdd').click();
list=storeOf('hseye-saudi-obligations-v19').list;
const soOwn=list.filter(a=>!a.sample),soCount=list.length;
eq('saudi added one own',soOwn.length,1);
editBtns('editso')[0].click();
eq('saudi form loaded owner',$('soOwner').value,'مسؤول أول');
eq('saudi form loaded status',$('soStatus').value,'partial');
$('soOwner').value='مسؤول معدل';$('soAdd').click();
list=storeOf('hseye-saudi-obligations-v19').list;
eq('saudi count unchanged after edit',list.length,soCount);
eq('saudi same uid',list.filter(a=>!a.sample)[0].uid,soOwn[0].uid);
eq('saudi owner updated',list.filter(a=>!a.sample)[0].owner,'مسؤول معدل');
eq('saudi assessedDate kept',list.filter(a=>!a.sample)[0].assessedDate,soOwn[0].assessedDate);

load('hazard-reference-logic.js');load('egypt-obligations-logic.js');
load('hazard-reference.js');
windowStub.HSEyeHazardReferenceUI.render();
eq('hazard samples have no edit button',editBtns('edithr').length,0);
eq('egypt samples have no edit button',editBtns('editeo').length,0);
$('hrTitle').value='مخرج مسدود';$('hrOwner').value='مسؤول أول';
$('hrDue').value='2027-01-10';$('hrApprove').click();
list=storeOf('hseye-hazard-reference-v1').list;
const hrOwn=list.filter(a=>!a.sample),hrCount=list.length;
eq('hazard added one own',hrOwn.length,1);
editBtns('edithr')[0].click();
eq('hazard form loaded title',$('hrTitle').value,'مخرج مسدود');
eq('hazard form loaded owner',$('hrOwner').value,'مسؤول أول');
$('hrOwner').value='مسؤول معدل';$('hrApprove').click();
list=storeOf('hseye-hazard-reference-v1').list;
eq('hazard count unchanged after edit',list.length,hrCount);
eq('hazard same uid',list.filter(a=>!a.sample)[0].uid,hrOwn[0].uid);
eq('hazard owner updated',list.filter(a=>!a.sample)[0].owner,'مسؤول معدل');
$('eoSite').value='موقع مصري';$('eoStatus').value='partial';
$('eoOwner').value='مسؤول أول';$('eoEvidence').value='سجل تفتيش';
$('eoAdd').click();
list=storeOf('hseye-egypt-obligations-v1').list;
const eoOwn=list.filter(a=>!a.sample),eoCount=list.length;
eq('egypt added one own',eoOwn.length,1);
editBtns('editeo')[0].click();
eq('egypt form loaded site',$('eoSite').value,'موقع مصري');
$('eoOwner').value='مسؤول معدل';$('eoAdd').click();
list=storeOf('hseye-egypt-obligations-v1').list;
eq('egypt count unchanged after edit',list.length,eoCount);
eq('egypt same uid',list.filter(a=>!a.sample)[0].uid,eoOwn[0].uid);
eq('egypt owner updated',list.filter(a=>!a.sample)[0].owner,'مسؤول معدل');

load('fitness-readiness-logic.js');load('fitness-readiness.js');
windowStub.HSEyeFitnessReadinessUI.render();
eq('fitness samples have no edit button',editBtns('editfr').length,0);
$('frName').value='عامل لياقة';$('frRole').value='لحّام';
$('frSite').value='برج أ';$('frDoc').checked=true;
$('frDocDate').value='2026-12-01';$('frExpDate').value='2027-12-01';
$('frAdd').click();
let fworkers=storeOf('hseye-fitness-readiness-v12').workers;
const frOwn=fworkers.filter(w=>!w.sample),frCount=fworkers.length;
eq('fitness added one own',frOwn.length,1);
editBtns('editfr')[0].click();
eq('fitness form loaded name',$('frName').value,'عامل لياقة');
eq('fitness form loaded documented',$('frDoc').checked,true);
eq('fitness form loaded expiry',$('frExpDate').value,'2027-12-01');
$('frSite').value='برج ب';$('frAdd').click();
fworkers=storeOf('hseye-fitness-readiness-v12').workers;
eq('fitness count unchanged after edit',fworkers.length,frCount);
eq('fitness same id',fworkers.filter(w=>!w.sample)[0].id,frOwn[0].id);
eq('fitness site updated',fworkers.filter(w=>!w.sample)[0].site,'برج ب');

load('critical-controls-logic.js');load('critical-controls.js');
windowStub.HSEyeCriticalControlsUI.render();
eq('critical samples have no edit button',editBtns('editcc').length,0);
$('ccOwner').value='مالك أول';$('ccLoc').value='الواجهة الشرقية';
const ccTplBefore=$('ccTpl').value;
$('ccAdd').click();
recs=storeOf('hseye-critical-controls-v11').records;
const ccOwn=recs.filter(r=>!r.sample),ccCount=recs.length;
eq('critical added one own',ccOwn.length,1);
/* verify pass first, then edit: verification state must survive */
documentStub.querySelectorAll('[data-verify]')[0].click();
$('vfPhoto-'+ccOwn[0].id).files=[{name:'guard.jpg'}];
$('vfRes-'+ccOwn[0].id).value='pass';
$('vfBy-'+ccOwn[0].id).value='مهندس السلامة';
$('vfGo-'+ccOwn[0].id).click();
editBtns('editcc')[0].click();
eq('critical form loaded owner',$('ccOwner').value,'مالك أول');
eq('critical form loaded template',$('ccTpl').value,ccTplBefore);
$('ccOwner').value='مالك معدل';$('ccAdd').click();
recs=storeOf('hseye-critical-controls-v11').records;
const ccEdited=recs.filter(r=>!r.sample)[0];
eq('critical count unchanged after edit',recs.length,ccCount);
eq('critical same id',ccEdited.id,ccOwn[0].id);
eq('critical owner updated',ccEdited.owner,'مالك معدل');
eq('critical verification kept',ccEdited.lastResult,'pass');
ok('critical lastCheck kept',!!ccEdited.lastCheck);

/* ---------- English UI labels ---------- */
lsData.set('safety-inspection-lang','en');
windowStub.HSEyeCompetencyUI.render();
ok('EN edit button label',modulesRoot.innerHTML.includes('>Edit</button>'));
editBtns('editcp')[0].click();
ok('EN edit heading',modulesRoot.innerHTML.includes('Edit saved practice'));
ok('EN save edit label',modulesRoot.innerHTML.includes('>Save edit</button>'));
ok('EN cancel edit label',modulesRoot.innerHTML.includes('>Cancel edit</button>'));
$('cpCancelEdit').click();
lsData.set('safety-inspection-lang','ar');

/* ---------- static wiring for the remaining scoped lists ---------- */
const scoped={
 'safe-hours.js':['editsh'],'saudi-obligations.js':['editso'],
 'hazard-reference.js':['edithr','editeo'],
 'fitness-readiness.js':['editfr'],'critical-controls.js':['editcc'],
 'extras.js':['editw','editchem'],'competency.js':['editcp'],
 'ppe.js':['editppe'],'consultant.js':['editcs'],'wellness.js':['editwel']};
for(const [file,attrs] of Object.entries(scoped)){
 const src=fs.readFileSync(path.join(DIR,file),'utf8');
 for(const a of attrs){
  ok(file+' edit button data-'+a,src.includes('data-'+a+'='));
  ok(file+' edit handler data-'+a,src.includes("querySelectorAll('[data-"+a+"]')"));}
 ok(file+' AR edit label',src.includes("t('تعديل','Edit')"));
 ok(file+' cancel edit AR/EN',src.includes("t('إلغاء التعديل','Cancel edit')"));
 ok(file+' save edit AR/EN',src.includes("'حفظ التعديل'")||src.includes('حفظ تعديل'));}

console.log('\n'+pass+'/'+(pass+fail));
process.exit(fail?1:0);
