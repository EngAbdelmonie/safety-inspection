/* HSEye consultant supervision evidence file — original local model, not published.
   Evidence chain per visit: photo -> requirement ref -> dated contractor notice
   -> correction deadline -> closure with after-photo OR documented escalation/stop-work.
   Demo stamped/capped like modules; paid clean/unlimited. No new price. */
(function(root,factory){const api=factory();if(typeof module!=='undefined'&&module.exports)module.exports=api;else root.HSEyeConsultant=api;})(typeof self!=='undefined'?self:this,function(){
const DUE_DAYS={critical:1,high:1,medium:3,low:7};
const SEV={critical:{ar:'حرجة — خطر وشيك، إيقاف عمل',en:'Critical — imminent danger, stop work'},
 high:{ar:'عالية — إصابة جسيمة ممكنة',en:'High — serious injury possible'},
 medium:{ar:'متوسطة — إصابة ممكنة',en:'Medium — injury possible'},
 low:{ar:'منخفضة — ملاحظة تحسين',en:'Low — improvement note'}};
function dueDate(fromISO,sev){const d=new Date(fromISO);d.setDate(d.getDate()+(DUE_DAYS[sev]??3));return d.toISOString().slice(0,10);}
let seq=0;
function recordVisit(inp,nowISO){
 inp=inp||{};const now=nowISO||new Date().toISOString();const errors=[];
 if(!inp.photoRef)errors.push('صورة الملاحظة مطلوبة — الإثبات يبدأ بالصورة');
 if(!String(inp.observation||'').trim())errors.push('اكتب الملاحظة بجملة واضحة');
 if(!String(inp.location||'').trim())errors.push('الموقع داخل المشروع مطلوب');
 if(!SEV[inp.severity])errors.push('حدد الخطورة');
 if(!String(inp.requirementRef||'').trim())errors.push('مرجع الاشتراط مطلوب (بند عقد/مواصفة/لائحة) — بلا مرجع لا إثبات');
 if(!String(inp.noticeTo||'').trim())errors.push('لمن أُخطر؟ اسم مسؤول المقاول مطلوب');
 if(errors.length)return{ok:false,errors};
 seq++;
 return{ok:true,record:{
  id:'CS-'+String(seq).padStart(3,'0'),at:now,photoRef:inp.photoRef,photoHash:inp.photoHash||'',
  gps:inp.gps||null,location:String(inp.location).trim(),
  observation:String(inp.observation).trim(),severity:inp.severity,
  requirementRef:String(inp.requirementRef).trim(),
  noticeTo:String(inp.noticeTo).trim(),noticeAt:now,
  due:dueDate(now,inp.severity),
  stopWork:inp.severity==='critical'||!!inp.stopWork,
  status:'open',escalations:[],afterPhotoRef:'',closureNote:'',verifiedBy:'',closedAt:'',
  consultant:String(inp.consultant||'').trim()}};}
function statusOf(r,todayISO){
 if(r.status==='closed')return'closed';
 const today=(todayISO||new Date().toISOString()).slice(0,10);
 return r.due<today?'overdue':'open';}
function escalate(r,inp,nowISO){
 inp=inp||{};const errors=[];
 if(r.status==='closed')errors.push('مغلق أصلًا — لا تصعيد بعد الإغلاق');
 if(!String(inp.to||'').trim())errors.push('صعّدت لمن؟ (مدير مشروع المقاول/المالك) مطلوب');
 if(!String(inp.note||'').trim())errors.push('اكتب سبب التصعيد بجملة');
 if(errors.length)return{ok:false,errors};
 const esc={at:nowISO||new Date().toISOString(),to:String(inp.to).trim(),note:String(inp.note).trim(),stopWork:!!inp.stopWork};
 return{ok:true,record:Object.assign({},r,{stopWork:r.stopWork||esc.stopWork,escalations:r.escalations.concat([esc])})};}
function close(r,inp,nowISO){
 inp=inp||{};const errors=[];
 if(r.status==='closed')errors.push('مغلق أصلًا');
 if(!inp.afterPhotoRef)errors.push('⛔ لا إغلاق بلا صورة «بعد» موثقة');
 if(!String(inp.closureNote||'').trim())errors.push('اكتب ماذا صحّح المقاول فعلًا');
 if(!String(inp.verifiedBy||'').trim())errors.push('من تحقق ميدانيًا من التصحيح؟');
 if(errors.length)return{ok:false,errors};
 return{ok:true,record:Object.assign({},r,{status:'closed',afterPhotoRef:inp.afterPhotoRef,
  closureNote:String(inp.closureNote).trim(),verifiedBy:String(inp.verifiedBy).trim(),
  closedAt:nowISO||new Date().toISOString()})};}
/* Evidence-chain completeness: the 6 links a regulator/inspector would ask for. */
function evidenceChain(r){
 const links=[
  {id:'photo',ar:'صورة موثقة بالتاريخ',en:'dated documented photo',ok:!!r.photoRef},
  {id:'requirement',ar:'مرجع اشتراط',en:'requirement reference',ok:!!String(r.requirementRef||'').trim()},
  {id:'notice',ar:'إخطار مقاول مؤرخ باسم مستلمه',en:'dated contractor notice with recipient',ok:!!(r.noticeTo&&r.noticeAt)},
  {id:'deadline',ar:'مهلة تصحيح محددة',en:'set correction deadline',ok:!!r.due},
  {id:'outcome',ar:'إغلاق بصورة بعد أو تصعيد/إيقاف موثق',en:'after-photo closure or documented escalation/stop-work',ok:r.status==='closed'?!!r.afterPhotoRef:(r.escalations.length>0||r.stopWork)},
  {id:'signature',ar:'اسم الاستشاري المشرف',en:'supervising consultant name',ok:!!String(r.consultant||'').trim()}];
 const done=links.filter(l=>l.ok).length;
 return{links,done,total:links.length,complete:done===links.length};}
function packSummary(records,todayISO){
 const today=(todayISO||new Date().toISOString()).slice(0,10);
 const s={total:records.length,open:0,overdue:0,closed:0,stopWork:0,escalated:0,completeChains:0};
 for(const r of records){const st=statusOf(r,today);s[st]++;
  if(r.stopWork)s.stopWork++;if(r.escalations.length)s.escalated++;
  if(evidenceChain(r).complete)s.completeChains++;}
 s.closureRate=s.total?Math.round(100*s.closed/s.total):0;
 s.evidenceRate=s.total?Math.round(100*s.completeChains/s.total):0;
 return s;}
function protection(tier,count){
 if(tier==='demo')return{stamp:'نسخة تجريبية — HSEye Demo',limit:10,canSave:count<10};
 return{stamp:'',limit:Infinity,canSave:true};}
return{SEV,DUE_DAYS,recordVisit,escalate,close,statusOf,evidenceChain,packSummary,protection,dueDate};});
