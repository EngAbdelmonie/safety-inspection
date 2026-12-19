/* HSEye fitness-documentation readiness — integrated v12, owner approved 2026-12-19.
   Internal status register only: documented / expiring / expired / undocumented
   per worker, site and role. No medical data (medical fields rejected in code),
   no claim of an official link to Seha or any authority; official documentation
   happens through the official channels themselves. Hard permit gate: a worker
   whose fitness documentation is undocumented or expired blocks the permit,
   no override. Demo stamped/capped like modules; paid clean/unlimited. */
(function(root,factory){const api=factory();if(typeof module!=='undefined'&&module.exports)module.exports=api;else root.HSEyeFitnessReadiness=api;})(typeof self!=='undefined'?self:this,function(){
const DEMO_LIMIT=10;
const DEMO_STAMP='نسخة تجريبية — HSEye Demo';
const FORBIDDEN_FIELDS=['diagnosis','medicalResult','bloodPressure','vision','hearing','disease','تشخيص','نتيجة الفحص','مرض'];
const HIGH_RISK_ROLES=[
 {ar:'مشغّل رافعة',en:'Crane operator'},
 {ar:'عامل أماكن محصورة',en:'Confined-space worker'},
 {ar:'عامل ارتفاعات',en:'Working-at-height worker'},
 {ar:'لحّام',en:'Welder'},
 {ar:'سائق معدة ثقيلة',en:'Heavy plant driver'},
 {ar:'عامل كهرباء',en:'Electrical worker'}];
function isHighRisk(role){return HIGH_RISK_ROLES.some(r=>r.ar===role||r.en===role);}
function validateWorker(w){
 const errors=[];
 if(!w||!String(w.name||'').trim())errors.push('اسم العامل إلزامي');
 if(!w||!String(w.role||'').trim())errors.push('المهنة إلزامية');
 if(!w||!String(w.site||'').trim())errors.push('الموقع إلزامي');
 for(const f of FORBIDDEN_FIELDS){if(w&&f in w&&w[f])errors.push('حقل طبي محظور: '+f);}
 if(w&&w.documented){
  if(!w.documentedDate)errors.push('تاريخ التوثيق إلزامي للموثّق');
  if(!w.expiryDate)errors.push('تاريخ الانتهاء إلزامي للموثّق');
  if(w.documentedDate&&w.expiryDate&&w.expiryDate<=w.documentedDate)errors.push('الانتهاء يجب أن يكون بعد التوثيق');
 }
 return{ok:errors.length===0,errors};}
function statusOf(w,today){
 if(!w.documented)return'undocumented';
 const days=Math.round((new Date(w.expiryDate)-new Date(today))/86400000);
 if(days<0)return'expired';
 if(days<=30)return'expiring';
 return'documented';}
function dashboard(workers,today){
 const d={total:workers.length,documented:0,expiring:0,expired:0,undocumented:0,highRiskUndocumented:[]};
 for(const w of workers){
  const s=statusOf(w,today);d[s]++;
  if((s==='undocumented'||s==='expired')&&isHighRisk(w.role))d.highRiskUndocumented.push(w.name);
 }
 d.readinessPercent=d.total?Math.round(100*(d.documented+d.expiring)/d.total):0;
 d.alert=d.highRiskUndocumented.length?'red':(d.undocumented+d.expired?'amber':'green');
 return d;}
function canSave(count,paid){return paid||count<DEMO_LIMIT;}
/* Hard permit gate over fitness-documentation records: any selected worker
   undocumented or expired blocks the whole permit. Expiring (<=30d) warns. */
function gateCheck(workers,today){
 const results=workers.map(w=>{
  const s=statusOf(w,today);
  const reasons=[],warnings=[];
  if(s==='undocumented')reasons.push('توثيق اللياقة غير مسجل — لا يُدرج في تصريح حتى يوثَّق عبر القناة الرسمية');
  if(s==='expired')reasons.push('توثيق اللياقة منتهٍ منذ '+w.expiryDate+' — جدّد عبر القناة الرسمية أو استبدل العامل');
  if(s==='expiring')warnings.push('توثيق اللياقة يقترب من الانتهاء ('+w.expiryDate+')');
  return{worker:w.name,role:w.role,status:s,allowed:reasons.length===0,reasons,warnings};});
 const issuable=results.length>0&&results.every(r=>r.allowed);
 return{issuable,results,
  decision:issuable?'يُصدر التصريح من جهة توثيق اللياقة ✓'
   :'⛔ محظور — لا يُصدر التصريح: توثيق لياقة ناقص أو منتهٍ، ولا يوجد تجاوز'};}
function reportText(workers,today,opts){
 opts=opts||{};const d=dashboard(workers,today);
 const lines=['جاهزية توثيق اللياقة — HSEye — '+today,
  'إجمالي '+d.total+' | موثّق '+d.documented+' | قرب الانتهاء '+d.expiring+' | منتهٍ '+d.expired+' | غير موثّق '+d.undocumented+' | جاهزية '+d.readinessPercent+'%'];
 if(d.highRiskUndocumented.length)lines.push('⛔ تنبيه أحمر — مهنة عالية المخاطر غير موثّقة/منتهية: '+d.highRiskUndocumented.join('، '));
 for(const w of workers)lines.push(w.name+' — '+w.role+' — '+w.site+' — '+statusOf(w,today)+(w.expiryDate?' — ينتهي '+w.expiryDate:'')+(w.sample?' (عينة افتراضية)':''));
 lines.push('تنبيه: سجل حالة داخلي للتنظيم والمتابعة فقط؛ لا بيانات طبية ولا نتائج فحص، ولا ادعاء ربط رسمي بمنصة «صحة» أو أي جهة، والتوثيق الرسمي يتم عبر القنوات الرسمية نفسها، وقرار اللياقة للجهة الطبية الرسمية وحدها.');
 if(opts.demo)lines.push(DEMO_STAMP);
 return lines.join('\n');}
const SAMPLE_WORKERS=[
 {name:'عامل افتراضي ١',role:'مشغّل رافعة',site:'برج أ',documented:true,documentedDate:'2026-06-01',expiryDate:'2027-06-01',sample:true},
 {name:'عامل افتراضي ٢',role:'لحّام',site:'برج أ',documented:true,documentedDate:'2026-01-10',expiryDate:'2027-01-05',sample:true},
 {name:'عامل افتراضي ٣',role:'عامل ارتفاعات',site:'برج ب',documented:false,sample:true},
 {name:'عامل افتراضي ٤',role:'نجار',site:'برج ب',documented:true,documentedDate:'2025-12-01',expiryDate:'2026-12-01',sample:true}];
return{DEMO_LIMIT,DEMO_STAMP,FORBIDDEN_FIELDS,HIGH_RISK_ROLES,isHighRisk,validateWorker,statusOf,dashboard,canSave,gateCheck,reportText,SAMPLE_WORKERS};});
