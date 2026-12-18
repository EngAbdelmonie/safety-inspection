/* HSEye critical controls — integrated v11, owner approved 2026-12-18.
   Fatal scenario -> critical control -> owner + observable pass/fail criterion
   -> photographed verification. One failed control = red alert + linked
   closure action until a successful re-verification. Demo stamped/capped
   like modules; paid clean/unlimited. No ICMM/competitor tables copied. */
(function(root,factory){const api=factory();if(typeof module!=='undefined'&&module.exports)module.exports=api;else root.HSEyeCriticalControls=api;})(typeof self!=='undefined'?self:this,function(){
const SCENARIOS=[
 {id:'fall-edge',ar:'سقوط من حافة أو فتحة',en:'Fall from edge or opening',controls:[
  {id:'guardrail',ar:'حاجز حماية كامل على الحافة',en:'Complete edge guardrail',criterionEn:'Top rail, mid rail and toe board present and fixed with no gap',criterion:'حاجز علوي ووسطي ولوح قدم موجودة ومثبتة بلا فجوة',freqDays:1},
  {id:'harness-anchor',ar:'حزام مربوط بنقطة تثبيت معتمدة',en:'Harness tied to an approved anchor point',criterionEn:'Every worker at the edge actually tied to a tagged point, not a pipe or rebar',criterion:'كل عامل على الحافة مربوط فعليًا بنقطة موسومة لا بأنبوب أو حديد تسليح',freqDays:1},
  {id:'opening-cover',ar:'فتحات الأرضية مغطاة ومثبتة',en:'Floor openings covered and fixed',criterionEn:'Fixed load-bearing tagged cover, not a loose board',criterion:'غطاء مثبت يتحمل الحمل وموسوم، لا لوح سائب',freqDays:1}]},
 {id:'suspended-load',ar:'حمل معلّق فوق مشاة',en:'Suspended load over people',controls:[
  {id:'exclusion',ar:'منطقة استبعاد تحت مسار الحمل',en:'Exclusion zone under the load path',criterionEn:'No person under the load or inside the fenced zone during lifting',criterion:'لا شخص تحت الحمل أو داخل المنطقة المسيّجة أثناء الرفع',freqDays:1},
  {id:'lift-plan',ar:'خطة رفع معتمدة قبل الرفع',en:'Approved lift plan before lifting',criterionEn:'Load, weight, path and signaller defined and signed before the first lift',criterion:'حمل ووزن ومسار وموجّه إشارات محددون وموقّعون قبل أول رفعة',freqDays:1},
  {id:'rigging-check',ar:'فحص أدوات الرفع قبل الاستخدام',en:'Rigging checked before use',criterionEn:'Slings and hooks tagged with safe working load and no visible damage',criterion:'حبال وخطافات موسومة بالحمل المسموح وبلا تلف ظاهر',freqDays:7}]},
 {id:'energy',ar:'طاقة غير معزولة أثناء الصيانة',en:'Unisolated energy during maintenance',controls:[
  {id:'loto',ar:'عزل وقفل وبطاقة لكل مصدر طاقة',en:'Isolation, lock and tag on every energy source',criterionEn:'Personal lock on every source with a tag in its owner name',criterion:'قفل شخصي على كل مصدر وبطاقة باسم صاحبها',freqDays:1},
  {id:'zero-energy',ar:'تحقق صفر طاقة قبل اللمس',en:'Zero-energy verified before touching',criterionEn:'Try-start and measurement prove no energy before work starts',criterion:'محاولة تشغيل وقياس يثبتان غياب الطاقة قبل بدء العمل',freqDays:1}]},
 {id:'confined',ar:'دخول مكان محصور',en:'Confined-space entry',controls:[
  {id:'gas-test',ar:'قياس غازات قبل الدخول وأثناءه',en:'Gas testing before and during entry',criterionEn:'Oxygen and gas readings within permit limits, recorded with their time',criterion:'قراءات أكسجين وغازات ضمن الحدود المكتوبة في التصريح ومسجلة بوقتها',freqDays:1},
  {id:'attendant',ar:'مراقب خارجي ووسيلة إنقاذ جاهزة',en:'Outside attendant and rescue means ready',criterionEn:'Named attendant outside and rescue rope/winch rigged before entry',criterion:'مراقب بالاسم خارج المكان وحبل/رافعة إنقاذ مركبة قبل الدخول',freqDays:1},
  {id:'permit',ar:'تصريح دخول سارٍ وموقّع',en:'Valid signed entry permit',criterionEn:'Permit for today and this shift naming entrants, not expired',criterion:'تصريح لليوم والوردية بأسماء الداخلين، لا تصريح منتهٍ',freqDays:1}]},
 {id:'mobile-plant',ar:'معدة متحركة في منطقة مختلطة',en:'Mobile plant in mixed-traffic area',controls:[
  {id:'segregation',ar:'فصل مسارات المشاة عن المعدات',en:'Pedestrian routes separated from plant',criterionEn:'Real barrier or marked route, not paint only at crossing points',criterion:'حاجز فعلي أو مسار موسوم، لا خط دهان فقط عند نقاط العبور',freqDays:1},
  {id:'spotter',ar:'موجّه عند الرجوع للخلف',en:'Spotter when reversing',criterionEn:'Spotter visible to the driver on every reverse in the mixed area',criterion:'موجّه مرئي للسائق في كل رجوع داخل المنطقة المختلطة',freqDays:1},
  {id:'reversing-aid',ar:'إنذار وكاميرا رجوع يعملان',en:'Reversing alarm and camera working',criterionEn:'Audible alarm and clear camera when tested before the shift',criterion:'إنذار مسموع وكاميرا واضحة عند اختبارهما قبل الوردية',freqDays:1}]}];
function scenario(id){return SCENARIOS.find(s=>s.id===id)||null;}
function controlOf(scId,ctlId){const s=scenario(scId);return s?s.controls.find(c=>c.id===ctlId)||null:null;}
let seq=0;
function addControl(inp,nowISO){
 inp=inp||{};const errors=[];
 const tpl=controlOf(inp.scenarioId,inp.templateId);
 if(!scenario(inp.scenarioId))errors.push('اختر سيناريو قاتلًا من المكتبة');
 if(!String(inp.owner||'').trim())errors.push('مالك الضابط بالاسم مطلوب — ضابط بلا مالك لا يُتحقق منه');
 const criterion=String(inp.criterion||(tpl?tpl.criterion:'')).trim();
 if(!criterion)errors.push('معيار «يعمل/لا يعمل» القابل للملاحظة مطلوب');
 if(errors.length)return{ok:false,errors};
 seq++;
 return{ok:true,record:{id:'CC-'+String(seq).padStart(3,'0'),
  scenarioId:inp.scenarioId,templateId:inp.templateId||'custom',
  name:String(inp.name||(tpl?tpl.ar:'ضابط حرج')).trim(),
  criterion,owner:String(inp.owner).trim(),
  location:String(inp.location||'').trim(),
  freqDays:inp.freqDays||(tpl?tpl.freqDays:1),
  createdAt:nowISO||new Date().toISOString(),
  lastCheck:null,lastResult:'never',failStreak:0,openAction:null}};}
function verify(rec,inp,nowISO){
 inp=inp||{};const errors=[];const now=nowISO||new Date().toISOString();
 if(!['pass','fail'].includes(inp.result))errors.push('النتيجة: يعمل أو لا يعمل — لا منطقة رمادية');
 if(!inp.photoRef)errors.push('التحقق مصوّر: صورة الضابط كما هو الآن مطلوبة');
 if(!String(inp.checkedBy||'').trim())errors.push('اسم من تحقق ميدانيًا مطلوب');
 if(inp.result==='fail'&&!String(inp.action||'').trim())errors.push('ضابط فاشل = إجراء إغلاق فوري بمسؤول وموعد');
 if(errors.length)return{ok:false,errors};
 const r=Object.assign({},rec,{lastCheck:now,lastResult:inp.result,
  lastPhotoRef:inp.photoRef,lastCheckedBy:String(inp.checkedBy).trim()});
 if(inp.result==='fail'){r.failStreak=(rec.failStreak||0)+1;
  r.openAction={action:String(inp.action).trim(),owner:String(inp.actionOwner||rec.owner).trim(),
   due:String(inp.due||now.slice(0,10)),openedAt:now};}
 else{r.failStreak=0;r.openAction=null;}
 return{ok:true,record:r,alert:inp.result==='fail'};}
function statusOf(rec,todayISO){
 const today=(todayISO||new Date().toISOString()).slice(0,10);
 if(rec.lastResult==='fail')return'failed';
 if(!rec.lastCheck)return'never';
 const due=new Date(rec.lastCheck);due.setDate(due.getDate()+(rec.freqDays||1));
 return due.toISOString().slice(0,10)<today?'overdue':'ok';}
function dashboard(records,todayISO){
 const st=records.map(r=>statusOf(r,todayISO));
 const failed=records.filter((r,i)=>st[i]==='failed');
 return{total:records.length,ok:st.filter(s=>s==='ok').length,
  failed:failed.length,overdue:st.filter(s=>s==='overdue').length,
  never:st.filter(s=>s==='never').length,
  repeatFailures:records.filter(r=>(r.failStreak||0)>=2).length,
  redAlert:failed.length>0,
  headline:failed.length?('⛔ '+failed.length+' ضابط حرج فاشل الآن — لا عمل عادي حتى إعادة التحقق الناجحة')
   :'لا ضابط حرج فاشلًا مسجلًا الآن'};}
function report(records,opts){
 opts=opts||{};const d=dashboard(records,opts.today);
 const lines=['الضوابط الحرجة التي لا يجوز أن تفشل — HSEye',d.headline,
  'إجمالي '+d.total+' | يعمل '+d.ok+' | فاشل '+d.failed+' | متأخر تحقق '+d.overdue+' | لم يُتحقق '+d.never];
 for(const r of records){const s=scenario(r.scenarioId);
  lines.push(r.id+' | '+(s?s.ar:r.scenarioId)+' | '+r.name+' | المالك: '+r.owner+
   ' | المعيار: '+r.criterion+' | آخر تحقق: '+(r.lastCheck?r.lastCheck.slice(0,10):'لم يُتحقق')+
   ' | النتيجة: '+(r.lastResult==='pass'?'يعمل ✓':r.lastResult==='fail'?'لا يعمل ⛔':'—')+
   (r.openAction?' | إجراء مفتوح: '+r.openAction.action+' ('+r.openAction.owner+'، حتى '+r.openAction.due+')':''));}
 if(opts.demo)lines.push('نسخة تجريبية — HSEye Demo');
 lines.push('تنبيه: الوحدة توثّق التحقق الميداني ولا تضمن سلامة موقع؛ الحكم الأخير لمهندس السلامة.');
 return lines.join('\n');}
const DEMO_LIMIT=10;
function canSave(count,paid){return paid||count<DEMO_LIMIT;}
return{SCENARIOS,addControl,verify,statusOf,dashboard,report,canSave,DEMO_LIMIT};});
