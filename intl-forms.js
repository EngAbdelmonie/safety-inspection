/* HSEye international forms engine — original designed documents, 2026-12-29.
   Owner rejected stacked plain-text outputs: every module, library document
   and separate inspection now renders as a designed international form —
   logo/company/project/document-no/date/revision header, column tables for
   fields and groups, coloured 5x5 risk matrix with before/after scoring
   (Risk + JSA), permit signature boxes, inspection status chips, incident
   timeline, prepared/reviewed/approved signatures, A4 print Arabic/English,
   and Word (.docx) + Excel (.xlsx) downloads built from the same tables.
   The plain text stays for share/copy. Pure logic: node-testable, no DOM. */
(function(root,factory){const api=factory();if(typeof module!=='undefined'&&module.exports)module.exports=api;else root.HSEyeIntlForms=api;})(typeof self!=='undefined'?self:this,function(){
'use strict';
const esc=s=>String(s==null?'':s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
const clean=s=>String(s==null?'':s).trim();
const L={
 ar:{brand:'عين السلامة HSEye',tag:'عين مهندس السلامة في الموقع: صوّر، وثّق، وتابع حتى الإغلاق',
  company:'الشركة',project:'المشروع',location:'الموقع',docNo:'رقم المستند',date:'التاريخ',revision:'المراجعة',
  demo:'نسخة تجريبية — HSEye Demo',details:'بيانات المستند',no:'م',
  matrix:'مصفوفة المخاطر 5×5',likelihood:'الاحتمال',severity:'الشدة',
  initial:'الخطورة قبل الضوابط',residual:'الخطورة بعد الضوابط (المتبقية)',
  bands:'النطاقات: 1–4 منخفضة · 5–9 متوسطة · 10–16 عالية · 17–25 قصوى. العلامة ● قبل الضوابط و○ بعدها، والرقم بجانبها رقم البند.',
  low:'منخفضة',medium:'متوسطة',high:'عالية',extreme:'قصوى',notScored:'غير مقيّم',
  signatures:'التوقيعات',signHere:'التوقيع',name:'الاسم',role:'الدور',
  prepared:'إعداد',reviewed:'مراجعة',approved:'اعتماد',
  timeline:'تسلسل الحادث والتحقيق',occurred:'وقوع الحادث',injuries:'الإصابات / التلفيات',
  immediate:'الإجراء الفوري',causes:'الأسباب (لماذا ×5)',rootCause:'السبب الجذري',
  inspection:'بنود الفحص',item:'البند',status:'الحالة',action:'الإجراء التصحيحي',owner:'المسؤول',due:'الموعد',
  ok:'ينطبق',no:'لا ينطبق',na:'غير منطبق على هذا العمل',unrated:'غير مقيّم',score:'النتيجة',applicable:'من البنود المنطبقة',
  attachments:'فهرس المرفقات',refs:'المراجع',
  disclaimer:'أداة مساعدة للتوثيق — لا تحل محل مهندس سلامة مختص ولا اشتراطات الجهات المختصة.',
  empty:'—',cover:'بيانات المستند'},
 en:{brand:'HSEye',tag:'The safety engineer eye on site: photograph, document, follow to closure',
  company:'Company',project:'Project',location:'Location',docNo:'Document No.',date:'Date',revision:'Revision',
  demo:'DEMO — HSEye Demo',details:'Document details',no:'No.',
  matrix:'5x5 risk matrix',likelihood:'Likelihood',severity:'Severity',
  initial:'Initial risk (before controls)',residual:'Residual risk (after controls)',
  bands:'Bands: 1-4 low, 5-9 medium, 10-16 high, 17-25 extreme. ● = before controls, ○ = after; the number beside it is the item number.',
  low:'Low',medium:'Medium',high:'High',extreme:'Extreme',notScored:'Not scored',
  signatures:'Signatures',signHere:'Signature',name:'Name',role:'Role',
  prepared:'Prepared by',reviewed:'Reviewed by',approved:'Approved by',
  timeline:'Incident sequence and investigation',occurred:'Incident occurrence',injuries:'Injuries / damage',
  immediate:'Immediate action',causes:'Causes (5 Whys)',rootCause:'Root cause',
  inspection:'Inspection items',item:'Item',status:'Status',action:'Corrective action',owner:'Owner',due:'Due date',
  ok:'Applies',no:'Does not apply',na:'Not applicable to this work',unrated:'Not rated',score:'Score',applicable:'of applicable items',
  attachments:'Attachments index',refs:'References',
  disclaimer:'Assistive tool for documentation — it does not replace a competent safety engineer or the requirements of the competent authorities.',
  empty:'—',cover:'Document control'}};
const BAND_COLOR={low:'#bbf7d0',medium:'#fde68a',high:'#fdba74',extreme:'#fca5a5',none:'#e5e7eb'};
const BAND_TEXT={low:'#14532d',medium:'#713f12',high:'#7c2d12',extreme:'#7f1d1d',none:'#374151'};
function score(l,s){l=parseInt(l,10);s=parseInt(s,10);return(l>=1&&l<=5&&s>=1&&s<=5)?l*s:null;}
function bandKey(n){if(n==null)return'none';if(n<=4)return'low';if(n<=9)return'medium';if(n<=16)return'high';return'extreme';}
function bandLabel(n,lang){const t=L[lang==='en'?'en':'ar'];return n==null?t.notScored:t[bandKey(n)];}
const PREFIX={risk:'RA',jsa:'JSA',ptw:'PTW',incident:'INC',emergency:'EMP',evacuation:'EVAC',safetyplan:'HSEP',lifting:'LIFT'};
function docNoFor(spec){
 const meta=spec.meta||{};if(meta.docNo)return meta.docNo;
 const d=clean(meta.dateISO)||new Date().toISOString().slice(0,10);
 const ymd=d.replace(/[^0-9]/g,'').slice(0,8);
 let code;
 if(spec.kind==='doc')code=String(spec.id||'DOC').toUpperCase();
 else if(spec.kind==='inspection')code='INSP-'+String(spec.id||'').toUpperCase();
 else if(spec.kind==='capa')code='CAPA';
 else code=PREFIX[spec.id]||String(spec.id||'RPT').toUpperCase().replace(/[^A-Z0-9-]/g,'');
 return 'HSE-'+code+'-'+ymd;}
const SIGN_FIELDS=['issuer','receiver','areaOwner','liftDirector','operator','rigger','signal','approval','entrySupervisor','supervisor','fireWatch'];
const TIMELINE_FIELDS=['when','description','injuries','immediate','causes','rootCause'];
function fieldLabel(f,lang){return f.label[lang==='en'?'en':'ar'];}
function fieldValue(f,v,lang){
 if(v==null||clean(v)==='')return'';
 if(f.type==='select'){const o=(f.options||[]).find(x=>x.v===v);return o?o.label[lang==='en'?'en':'ar']:String(v);}
 return String(v);}
function statusChip(v,lang){const t=L[lang==='en'?'en':'ar'];
 const map={open:['medium',lang==='en'?'Open':'مفتوح'],closed:['low',lang==='en'?'Closed':'مغلق'],
  done:['low',lang==='en'?'Done':'منجز'],ok:['low',lang==='en'?'Applies':'ينطبق'],no:['extreme',lang==='en'?'Does not apply':'لا ينطبق'],na:['none',lang==='en'?'Not applicable':'غير منطبق'],suspended:['extreme',lang==='en'?'Suspended':'موقوف مؤقتًا']};
 const m=map[v];return m?{text:m[1],chip:m[0]}:null;}

/* ---------- model: one structure feeds HTML + Word + Excel ---------- */
function buildModel(spec){
 spec=spec||{};const lang=spec.lang==='en'?'en':'ar',en=lang==='en',t=L[lang];
 const meta=spec.meta||{},data=spec.data||{},project=spec.project||{},def=spec.def||null;
 const title=spec.title||(def?(spec.kind==='doc'?spec.id+' — ':'')+def.title[lang]:'HSEye');
 const date=clean(meta.date)||clean(data.date)||clean(meta.dateISO)||new Date().toISOString().slice(0,10);
 const model={lang,en,title,docNo:docNoFor(spec),date,revision:clean(meta.revision)||'R00',
  company:clean(meta.company)||clean(project.company),projectName:clean(project.name)||clean(data.site)||clean(data.location),
  location:clean(project.location)||clean(data.location)||clean(data.site),
  logoUrl:meta.logoUrl||'logo-mark-2026.svg',demo:!!meta.demo,sections:[],wide:false,
  customLogo:!!meta.logoUrl&&meta.logoUrl!=='logo-mark-2026.svg',
  refs:def&&def.refs?def.refs[lang]:'',disclaimer:t.disclaimer,attachments:clean(meta.attachments)};
 if(Array.isArray(spec.sections)&&spec.sections.length){
  model.sections=spec.sections.slice();
  model.wide=!!spec.wide||model.sections.some(s=>s.type==='table'&&s.headers.length>7);
  model.preparedName=clean(spec.preparedName);
 }else if(spec.kind==='inspection'&&spec.inspection){
  const ins=spec.inspection,answers=ins.answers||{};
  model.projectName=model.projectName||clean(ins.site);model.location=model.location||clean(ins.site);
  if(ins.date)model.date=ins.date;
  const pairs=[];
  if(clean(ins.site))pairs.push({label:t.location,value:ins.site});
  if(clean(ins.inspector))pairs.push({label:en?'Inspector':'المفتش',value:ins.inspector});
  if(clean(ins.date))pairs.push({label:t.date,value:ins.date});
  if(pairs.length)model.sections.push({type:'fields',title:t.details,pairs});
  let ok=0,no=0,na=0,un=0;
  const rows=(ins.items||[]).map((text,i)=>{const v=answers[i];
   if(v==='ok')ok++;else if(v==='no')no++;else if(v==='na')na++;else un++;
   const a=(ins.actions||{})[i]||{};
   return{n:i+1,item:text,status:v||'unrated',action:v==='no'?clean(a.action):'',owner:v==='no'?clean(a.owner):'',due:v==='no'?clean(a.due):''};});
  const applicable=ok+no;
  model.sections.push({type:'inspection',title:t.inspection,rows,
   summary:{ok,no,na,unrated:un,applicable,percent:applicable?Math.round(ok/applicable*100):null}});
  model.preparedName=clean(ins.inspector);
 }else if(def){
  const isIncident=spec.kind==='module'&&spec.id==='incident';
  const pairs=[],signBoxes=[];
  def.fields.forEach(f=>{
   if(SIGN_FIELDS.indexOf(f.id)>=0){signBoxes.push({role:fieldLabel(f,lang),name:fieldValue(f,data[f.id],lang)});return;}
   if(isIncident&&TIMELINE_FIELDS.indexOf(f.id)>=0)return;
   const v=fieldValue(f,data[f.id],lang);if(!v)return;
   const chip=f.id==='status'?statusChip(data[f.id],lang):null;
   pairs.push({label:fieldLabel(f,lang),value:v,wide:f.type==='textarea'||v.length>60,chip});});
  if(pairs.length)model.sections.push({type:'fields',title:t.details,pairs});
  if(isIncident){
   const steps=[];
   const when=clean(data.when),desc=clean(data.description);
   if(when||desc)steps.push({label:t.occurred,value:[when,desc].filter(Boolean).join(' — ')});
   [['injuries',t.injuries],['immediate',t.immediate],['causes',t.causes],['rootCause',t.rootCause]]
    .forEach(x=>{if(clean(data[x[0]]))steps.push({label:x[1],value:clean(data[x[0]])});});
   if(steps.length)model.sections.push({type:'timeline',title:t.timeline,steps});}
  const scored=(spec.kind==='module'&&(spec.id==='risk'||spec.id==='jsa'))||(spec.kind==='doc'&&(spec.id==='A1'||spec.id==='A2'));
  const markers={initial:[],residual:[]};
  (def.groups||[]).forEach(g=>{
   const rows=(data[g.id]||[]).map(r=>{r=Object.assign({},r||{});
     const ids=g.fields.map(f=>f.id);
     if(r.item&&ids[0]&&!r[ids[0]])r[ids[0]]=r.item;
     if(r.detail&&ids[1]&&!r[ids[1]])r[ids[1]]=r.detail;
     return r;}).filter(r=>Object.values(r).some(v=>clean(v)!==''));
   if(!rows.length)return;
   const headers=[t.no].concat(g.fields.map(f=>fieldLabel(f,lang)));
   if(scored)headers.push(t.initial,t.residual);
   const body=rows.map((r,i)=>{
    const cells=[String(i+1)].concat(g.fields.map(f=>{
     const v=fieldValue(f,r[f.id],lang);
     const chip=f.id==='status'?statusChip(r[f.id],lang):null;
     return chip||v||t.empty;}));
    if(scored){
     const a=score(r.likelihood,r.severity),b=score(r.resLikelihood,r.resSeverity);
     if(a!=null)markers.initial.push({l:+r.likelihood,s:+r.severity,n:i+1});
     if(b!=null)markers.residual.push({l:+r.resLikelihood,s:+r.resSeverity,n:i+1});
     cells.push(a==null?t.empty:{text:a+' · '+bandLabel(a,lang)+' ('+r.likelihood+'×'+r.severity+')',chip:bandKey(a)});
     cells.push(b==null?t.empty:{text:b+' · '+bandLabel(b,lang)+' ('+r.resLikelihood+'×'+r.resSeverity+')',chip:bandKey(b)});}
    return cells;});
   if(headers.length>7)model.wide=true;
   model.sections.push({type:'table',title:g.label[lang],headers,rows:body});});
  if(scored)
   model.sections.push({type:'matrix',title:t.matrix,initial:markers.initial,residual:markers.residual});
  if(signBoxes.length)model.sections.push({type:'signatures',title:t.signatures,boxes:signBoxes});
  model.preparedName=clean(data.assessor)||clean(data.responsible)||clean(data.preparer)||clean(data.issuer)||clean(data.coordinator)||'';
  model.reviewedName=clean(data.reviewer)||'';
  model.approvedName='';
  if(spec.kind==='module'&&spec.id==='lifting'){
   const total=(parseFloat(data.loadWeight)||0)+(parseFloat(data.riggingWeight)||0),cap=parseFloat(data.chartCapacity);
   if(total&&cap)model.sections.push({type:'note',title:en?'Lift calculation':'حساب الرفع',
    text:(en?'Total load / chart capacity: ':'الحمل الكلي / سعة الجدول: ')+total+' / '+cap+' = '+Math.round(total/cap*100)+'%'});}}
 if(model.attachments)model.sections.push({type:'note',title:t.attachments,text:model.attachments,pre:true});
 model.signoff=[{role:t.prepared,name:model.preparedName||''},
  {role:t.reviewed,name:model.reviewedName||''},{role:t.approved,name:model.approvedName||''}];
 return model;}

/* ---------- HTML (screen + A4 print) ---------- */
const CSS='<style>'+
'@page ifxland{size:A4 landscape;margin:8mm}@page{size:A4;margin:9mm}'+
'.ifx{font-family:"Segoe UI",Tahoma,Arial,sans-serif;color:#0F2D5B;font-size:13.5px;line-height:1.5;background:#fff;border:1px solid #d8e6df;border-radius:10px;padding:10px 12px;margin:6px 0;overflow-wrap:break-word;word-break:normal}'+
'.ifx[data-wide="1"]{page:ifxland}'+
'.ifx-head{display:flex;align-items:center;gap:10px;border-bottom:3px solid #F97316;padding-bottom:5px;flex-wrap:wrap}'+
'.ifx-logo{height:44px;width:auto;max-width:140px;object-fit:contain}'+
'.ifx-brandwrap{flex:1;min-width:160px}.ifx-brand{font-size:20px;font-weight:900;color:#15803D}'+
'.ifx-tag{color:#5b6b7a;font-size:12.5px}.ifx-company{font-weight:800}'+
'.ifx-stamp{border:2px solid #c0392b;color:#c0392b;border-radius:8px;padding:2px 10px;font-weight:900;transform:rotate(-2deg);white-space:nowrap}'+
'.ifx-title{background:linear-gradient(90deg,#0F2D5B,#15803D);color:#fff;border-radius:8px;padding:5px 10px;font-size:17px;font-weight:900;margin:7px 0 5px}'+
'.ifx-control{display:grid;grid-template-columns:repeat(3,1fr);gap:4px;margin:5px 0}'+
'.ifx-control div{background:#eef7f3;border:1px solid #dff5e6;border-radius:8px;padding:3px 8px;min-width:0}'+
'.ifx-control b{display:block;color:#15803D;font-size:12px}'+
'.ifx-h{background:#15803D;color:#fff;border-radius:8px;padding:3px 10px;font-size:14.5px;margin:8px 0 4px;break-after:avoid}'+
'.ifx{scroll-margin-top:150px}.ifx-fields{table-layout:fixed}.ifx td,.ifx th{overflow-wrap:anywhere}.ifx-scroll{overflow-x:auto}.ifx[data-wide="1"] .ifx-scroll table{min-width:760px}'+
'.ifx table{width:100%;border-collapse:collapse;margin:3px 0;font-size:12.5px}'+
'.ifx th{background:#0F2D5B;color:#fff;padding:4px 6px;text-align:start;break-inside:avoid;word-break:normal;overflow-wrap:break-word}'+
'.ifx td{border:1px solid #d8e6df;padding:4px 6px;vertical-align:top;word-break:normal;overflow-wrap:break-word}'+
'.ifx tr:nth-child(even) td{background:#f7fbf9}'+
'.ifx td.ifx-lab{background:#eef7f3;font-weight:800;color:#14532d;width:18%}'+
'.ifx-chip{display:inline-block;border-radius:999px;padding:1px 10px;font-weight:800;font-size:12.5px;white-space:nowrap}'+
'.ifx-kpi{display:grid;grid-template-columns:repeat(5,1fr);gap:4px;text-align:center;margin:5px 0}'+
'.ifx-kpi div{border:1px solid #d8e6df;border-radius:8px;padding:4px 3px}.ifx-kpi strong{display:block;font-size:18px;line-height:1.3}'+
'.ifx-kpi span{font-size:12px;color:#5b6b7a;font-weight:700}'+
'.ifx-bar{height:12px;background:#e5e7eb;border-radius:999px;overflow:hidden;margin:4px 0 8px}'+
'.ifx-bar i{display:block;height:100%;background:linear-gradient(90deg,#15803D,#22C55E)}'+
'.ifx-matrix{max-width:620px;width:100%;min-width:0!important}.ifx-matrix td,.ifx-matrix th{text-align:center;font-weight:800;min-width:52px}'+
'.ifx-matrix td small{display:block;font-weight:900;font-size:11px}'+
'.ifx-legend{font-size:12.5px;color:#5b6b7a;margin:4px 0}'+
'.ifx-timeline{margin:6px 0;padding:0;list-style:none}'+
'.ifx-timeline li{position:relative;padding:0 0 8px 0;margin-inline-start:14px;border-inline-start:3px solid #22C55E;padding-inline-start:16px}'+
'.ifx-timeline li:before{content:"";position:absolute;inset-inline-start:-8px;top:4px;width:13px;height:13px;border-radius:50%;background:#F97316;border:2px solid #fff}'+
'.ifx-timeline b{color:#15803D;display:block}'+
'.ifx-sign{display:grid;grid-template-columns:repeat(3,1fr);gap:5px;margin:5px 0}'+
'.ifx-sign div{border:1px solid #d8e6df;border-radius:8px;padding:6px 8px;min-height:58px;break-inside:avoid}'+
'.ifx-sign b{color:#15803D;display:block;font-size:13px}'+
'.ifx-sign .ifx-line{border-bottom:1px dashed #9db8ab;margin-top:14px;font-size:11.5px;color:#5b6b7a}'+
'.ifx-note{white-space:pre-wrap;background:#f7fbf9;border:1px solid #d8e6df;border-radius:8px;padding:5px 8px}'+
'.ifx-refs{font-size:10.5px;line-height:1.45;color:#5b6b7a;margin:5px 0 0}.ifx-foot{border-top:2px solid #F97316;margin-top:5px;padding-top:4px;font-size:10.5px;line-height:1.45;color:#5b6b7a;display:flex;justify-content:space-between;gap:8px;flex-wrap:wrap}'+
'@media(max-width:640px){.ifx-fields{table-layout:fixed;width:100%}.ifx-fields td.ifx-lab{width:38%}.ifx-fields td{min-width:0;overflow-wrap:anywhere}.ifx[data-wide="1"] .ifx-scroll table.ifx-fields{min-width:0;width:100%}.ifx-control{grid-template-columns:repeat(2,1fr)}.ifx-sign{grid-template-columns:1fr}.ifx-kpi{grid-template-columns:repeat(3,1fr)}}'+
'@media print{.ifx{border:0;border-radius:0;padding:0;margin:0;font-size:12.5px}'+
'.ifx table{font-size:11.5px}.ifx[data-wide="1"] .ifx-scroll table{min-width:0;width:100%;font-size:9.5px}.ifx[data-wide="1"] th,.ifx[data-wide="1"] td{padding:4px 5px}'+
'.ifx thead{display:table-header-group}.ifx tr,.ifx-sign div,.ifx-timeline li{break-inside:avoid}'+
'.ifx-scroll{overflow:visible}}'+
'</style>';
function chipHTML(c){return '<span class="ifx-chip" style="background:'+BAND_COLOR[c.chip]+';color:'+BAND_TEXT[c.chip]+'">'+esc(c.text)+'</span>';}
function cellHTML(c){return c&&typeof c==='object'?chipHTML(c):esc(c).replace(/\n/g,'<br>');}
function matrixHTML(m,sec){
 const t=L[m.lang];let h='<div class="ifx-scroll"><table class="ifx-matrix"><thead><tr><th>'+esc(t.severity)+' ↓ / '+esc(t.likelihood)+' →</th>';
 for(let l=1;l<=5;l++)h+='<th>'+l+'</th>';
 h+='</tr></thead><tbody>';
 for(let s=5;s>=1;s--){h+='<tr><th>'+s+'</th>';
  for(let l=1;l<=5;l++){const n=l*s,k=bandKey(n);
   const ini=sec.initial.filter(x=>x.l===l&&x.s===s).map(x=>'●'+x.n).join(' ');
   const res=sec.residual.filter(x=>x.l===l&&x.s===s).map(x=>'○'+x.n).join(' ');
   h+='<td style="background:'+BAND_COLOR[k]+';color:'+BAND_TEXT[k]+'">'+n+
    ((ini||res)?'<small>'+esc([ini,res].filter(Boolean).join(' '))+'</small>':'')+'</td>';}
  h+='</tr>';}
 return h+'</tbody></table></div><p class="ifx-legend">'+esc(t.bands)+'</p>';}
function sectionHTML(m,sec){
 const t=L[m.lang];let h='<h3 class="ifx-h">'+esc(sec.title)+'</h3>';
 if(sec.type==='fields'){
  h+='<div class="ifx-scroll"><table class="ifx-fields"><tbody>';let row=[];
  const flush=()=>{if(!row.length)return;
   if(row.length===1)h+='<tr><td class="ifx-lab">'+esc(row[0].label)+'</td><td>'+(row[0].chip?chipHTML(row[0].chip):esc(row[0].value).replace(/\n/g,'<br>'))+'</td></tr>';
   else h+='<tr>'+row.map(p=>'<td class="ifx-lab">'+esc(p.label)+'</td><td>'+(p.chip?chipHTML(p.chip):esc(p.value).replace(/\n/g,'<br>'))+'</td>').join('')+'</tr>';
   row=[];};
  sec.pairs.forEach(p=>{row=[p];flush();});
  flush();h+='</tbody></table></div>';}
 else if(sec.type==='table'){
  h+='<div class="ifx-scroll"><table><thead><tr>'+sec.headers.map(x=>'<th>'+esc(x)+'</th>').join('')+'</tr></thead><tbody>'+
   sec.rows.map(r=>'<tr>'+r.map(c=>'<td>'+cellHTML(c)+'</td>').join('')+'</tr>').join('')+'</tbody></table></div>';}
 else if(sec.type==='matrix')h+=matrixHTML(m,sec);
 else if(sec.type==='timeline')
  h+='<ol class="ifx-timeline">'+sec.steps.map(s=>'<li><b>'+esc(s.label)+'</b>'+esc(s.value).replace(/\n/g,'<br>')+'</li>').join('')+'</ol>';
 else if(sec.type==='signatures')
  h+='<div class="ifx-sign">'+sec.boxes.map(b=>'<div><b>'+esc(b.role)+'</b>'+esc(b.name||t.empty)+
   '<div class="ifx-line">'+esc(t.signHere)+' · '+esc(t.date)+'</div></div>').join('')+'</div>';
 else if(sec.type==='inspection'){
  const s=sec.summary;
  h+='<div class="ifx-kpi">'+
   '<div><strong>'+(s.percent==null?t.empty:s.percent+'%')+'</strong><span>'+esc(t.score)+' ('+s.ok+'/'+s.applicable+' '+esc(t.applicable)+')</span></div>'+
   '<div><strong style="color:#166534">'+s.ok+'</strong><span>'+esc(t.ok)+'</span></div>'+
   '<div><strong style="color:#991b1b">'+s.no+'</strong><span>'+esc(t.no)+'</span></div>'+
   '<div><strong style="color:#374151">'+s.na+'</strong><span>'+esc(t.na)+'</span></div>'+
   '<div><strong style="color:#92400e">'+s.unrated+'</strong><span>'+esc(t.unrated)+'</span></div></div>';
  if(s.percent!=null)h+='<div class="ifx-bar"><i style="width:'+s.percent+'%"></i></div>';
  const chipOf=v=>({ok:{text:'✓ '+t.ok,chip:'low'},no:{text:'✗ '+t.no,chip:'extreme'},
   na:{text:t.na,chip:'none'},unrated:{text:t.unrated,chip:'medium'}})[v];
  h+='<div class="ifx-scroll"><table><thead><tr><th>'+esc(t.no)+'</th><th>'+esc(t.item)+'</th><th>'+esc(t.status)+'</th><th>'+
   esc(t.action)+'</th><th>'+esc(t.owner)+'</th><th>'+esc(t.due)+'</th></tr></thead><tbody>'+
   sec.rows.map(r=>'<tr><td>'+r.n+'</td><td>'+esc(r.item)+'</td><td>'+chipHTML(chipOf(r.status))+'</td><td>'+
    esc(r.action||t.empty)+'</td><td>'+esc(r.owner||t.empty)+'</td><td>'+esc(r.due||t.empty)+'</td></tr>').join('')+
   '</tbody></table></div>';}
 else if(sec.type==='note')h+='<div class="ifx-note">'+esc(sec.text)+'</div>';
 return h;}
function render(spec){
 const m=buildModel(spec),t=L[m.lang];
 let h=CSS+'<article class="ifx" dir="'+(m.en?'ltr':'rtl')+'" lang="'+m.lang+'" data-wide="'+(m.wide?1:0)+'">';
 const ownBrand=!m.demo&&(m.company||m.customLogo);
 h+='<div class="ifx-head">'+(ownBrand?(m.customLogo?'<img class="ifx-logo" src="'+esc(m.logoUrl)+'" alt="'+esc(m.company||'')+'">':''):
  '<img class="ifx-logo" src="'+esc(m.logoUrl)+'" alt="'+esc(t.brand)+'">')+
  '<div class="ifx-brandwrap">'+(ownBrand
   ?'<div class="ifx-brand">'+esc(m.company||'')+'</div>'
   :'<div class="ifx-brand">'+esc(t.brand)+'</div>'+
    (m.company?'<div class="ifx-company">'+esc(m.company)+'</div>':'')+
    '<div class="ifx-tag">'+esc(t.tag)+'</div>')+'</div>'+
  (m.demo?'<div class="ifx-stamp">'+esc(t.demo)+'</div>':'')+'</div>';
 h+='<div class="ifx-title">'+esc(m.title)+'</div>';
 const ctl=[[t.company,m.company],[t.project,m.projectName],[t.location,m.location],
  [t.docNo,m.docNo],[t.date,m.date],[t.revision,m.revision]].filter(x=>clean(x[1]));
 h+='<div class="ifx-control">'+ctl.map(x=>'<div><b>'+esc(x[0])+'</b>'+esc(x[1])+'</div>').join('')+'</div>';
 m.sections.forEach(sec=>{h+=sectionHTML(m,sec);});
 h+='<h3 class="ifx-h">'+esc(t.signatures)+'</h3><div class="ifx-sign">'+
  m.signoff.map(b=>'<div><b>'+esc(b.role)+'</b>'+esc(b.name||t.empty)+
   '<div class="ifx-line">'+esc(t.signHere)+' · '+esc(t.date)+'</div></div>').join('')+'</div>';
 h+='<div class="ifx-foot"><span>'+(m.refs?'<b>'+esc(t.refs)+':</b> '+esc(m.refs)+' · ':'')+
  esc(m.disclaimer)+'</span><span dir="ltr">'+esc(m.docNo)+' · '+esc(m.revision)+'</span></div>';
 return h+'</article>';}

/* ---------- Excel: same tables as sheets ---------- */
function cellText(c){return c&&typeof c==='object'?c.text:String(c==null?'':c);}
function sheetName(s,i){const n=String(s||'Sheet').replace(/[\[\]:*?\/\\]/g,' ').trim().slice(0,28)||'Sheet';
 return (i+1)+'-'+n;}
function tables(spec){
 const m=buildModel(spec),t=L[m.lang],sheets=[];
 const cover=[[t.cover,''],[t.docNo,m.docNo],[t.date,m.date],[t.revision,m.revision],
  [t.company,m.company],[t.project,m.projectName],[t.location,m.location]];
 if(m.demo)cover.push([t.demo,'']);
 sheets.push({name:sheetName(t.cover,0),rows:cover});
 m.sections.forEach((sec,i)=>{
  let rows=null;
  if(sec.type==='fields')rows=[[t.details,'']].concat(sec.pairs.map(p=>[p.label,p.chip?p.chip.text:p.value]));
  else if(sec.type==='table')rows=[sec.headers].concat(sec.rows.map(r=>r.map(cellText)));
  else if(sec.type==='matrix'){rows=[[t.severity+' \\ '+t.likelihood,1,2,3,4,5]];
   for(let s=5;s>=1;s--){const r=[s];for(let l=1;l<=5;l++){const n=l*s;
    const ini=sec.initial.filter(x=>x.l===l&&x.s===s).map(x=>'●'+x.n).join(' ');
    const res=sec.residual.filter(x=>x.l===l&&x.s===s).map(x=>'○'+x.n).join(' ');
    r.push(n+' ('+bandLabel(n,m.lang)+')'+((ini||res)?' '+[ini,res].filter(Boolean).join(' '):''));}rows.push(r);}}
  else if(sec.type==='timeline')rows=[[t.timeline,'']].concat(sec.steps.map(s=>[s.label,s.value]));
  else if(sec.type==='signatures')rows=[[t.role,t.name,t.signHere,t.date]].concat(sec.boxes.map(b=>[b.role,b.name,'','']));
  else if(sec.type==='inspection'){const s=sec.summary;
   rows=[[t.no,t.item,t.status,t.action,t.owner,t.due]]
    .concat(sec.rows.map(r=>[r.n,r.item,t[r.status]||r.status,r.action,r.owner,r.due]));
   rows.push([t.score,(s.percent==null?t.empty:s.percent+'%')+' ('+s.ok+'/'+s.applicable+')',t.ok+' '+s.ok,t.no+' '+s.no,t.na+' '+s.na,t.unrated+' '+s.unrated]);}
  else if(sec.type==='note')rows=[[sec.title],[sec.text]];
  if(rows)sheets.push({name:sheetName(sec.title,sheets.length),rows});});
 sheets.push({name:sheetName(t.signatures,sheets.length),
  rows:[[t.role,t.name,t.signHere,t.date]].concat(m.signoff.map(b=>[b.role,b.name,'','']))});
 return{model:m,sheets};}
function excelBytes(spec,excelApi){
 if(!excelApi||!excelApi.workbook)return null;
 const out=tables(spec);
 return{bytes:excelApi.workbook(out.sheets,!out.model.en),filename:out.model.docNo+'.xlsx'};}

/* ---------- Word .docx: stored-zip OOXML from the same model ---------- */
const CRC=(()=>{const tb=[];for(let n=0;n<256;n++){let c=n;for(let k=0;k<8;k++)c=c&1?0xEDB88320^(c>>>1):c>>>1;tb[n]=c>>>0;}return tb;})();
function crc32(bytes){let c=0xFFFFFFFF;for(const b of bytes)c=CRC[(c^b)&0xFF]^(c>>>8);return(c^0xFFFFFFFF)>>>0;}
function zip(files){const enc=new TextEncoder();let offset=0;const chunks=[],central=[];
 for(const f of files){const name=enc.encode(f.name),data=enc.encode(f.data),crc=crc32(data);
  const h=new DataView(new ArrayBuffer(30));h.setUint32(0,0x04034b50,true);h.setUint16(4,20,true);h.setUint16(6,0x0800,true);
  h.setUint32(14,crc,true);h.setUint32(18,data.length,true);h.setUint32(22,data.length,true);h.setUint16(26,name.length,true);
  chunks.push(new Uint8Array(h.buffer),name,data);
  const c=new DataView(new ArrayBuffer(46));c.setUint32(0,0x02014b50,true);c.setUint16(4,20,true);c.setUint16(6,20,true);c.setUint16(8,0x0800,true);
  c.setUint32(16,crc,true);c.setUint32(20,data.length,true);c.setUint32(24,data.length,true);c.setUint16(28,name.length,true);c.setUint32(42,offset,true);
  central.push(new Uint8Array(c.buffer),name);offset+=30+name.length+data.length;}
 let cdSize=0;for(const x of central)cdSize+=x.length;
 const end=new DataView(new ArrayBuffer(22));end.setUint32(0,0x06054b50,true);
 end.setUint16(8,files.length,true);end.setUint16(10,files.length,true);
 end.setUint32(12,cdSize,true);end.setUint32(16,offset,true);
 const all=chunks.concat(central,[new Uint8Array(end.buffer)]);
 let len=0;for(const x of all)len+=x.length;
 const out=new Uint8Array(len);let p=0;for(const x of all){out.set(x,p);p+=x.length;}return out;}
function wP(text,opts){opts=opts||{};const rtl=opts.rtl;
 const rPr='<w:rPr>'+(opts.bold?'<w:b/><w:bCs/>':'')+(opts.size?'<w:sz w:val="'+opts.size+'"/><w:szCs w:val="'+opts.size+'"/>':'')+
  (opts.color?'<w:color w:val="'+opts.color+'"/>':'')+(rtl?'<w:rtl/>':'')+
  '<w:rFonts w:ascii="Calibri" w:hAnsi="Calibri" w:cs="Calibri"/></w:rPr>';
 const runs=String(text==null?'':text).split('\n').map((line,i)=>
  (i?'<w:r>'+rPr+'<w:br/></w:r>':'')+'<w:r>'+rPr+'<w:t xml:space="preserve">'+esc(line)+'</w:t></w:r>').join('');
 return '<w:p><w:pPr>'+(rtl?'<w:bidi/>':'')+(opts.align?'<w:jc w:val="'+opts.align+'"/>':'')+
  '<w:spacing w:after="30" w:line="276" w:lineRule="auto"/></w:pPr>'+runs+'</w:p>';}
function wCell(content,opts){opts=opts||{};
 return '<w:tc><w:tcPr>'+(opts.shade?'<w:shd w:fill="'+opts.shade+'"/>':'')+
  '<w:tcBorders><w:top w:val="single" w:sz="4" w:color="D8E6DF"/><w:left w:val="single" w:sz="4" w:color="D8E6DF"/>'+
  '<w:bottom w:val="single" w:sz="4" w:color="D8E6DF"/><w:right w:val="single" w:sz="4" w:color="D8E6DF"/></w:tcBorders></w:tcPr>'+
  content+'</w:tc>';}
function wTable(rows,rtl,headerRow){
 return '<w:tbl><w:tblPr><w:tblW w:w="0" w:type="auto"/>'+(rtl?'<w:bidiVisual/>':'')+
  '<w:tblLayout w:type="autofit"/></w:tblPr>'+
  rows.map((r,ri)=>'<w:tr>'+(ri===0&&headerRow?'<w:trPr><w:tblHeader/></w:trPr>':'')+
   r.map(c=>{
    if(c&&typeof c==='object'&&c.chip)
     return wCell(wP(c.text,{rtl,bold:true,size:20,color:BAND_TEXT[c.chip].slice(1)}),
      {shade:BAND_COLOR[c.chip].slice(1).toUpperCase()});
    const head=ri===0&&headerRow;
    return wCell(wP(cellText(c),{rtl,bold:head,size:20,color:head?'FFFFFF':undefined}),
     head?{shade:'0F2D5B'}:null);}).join('')+'</w:tr>').join('')+'</w:tbl>';}
function wordBytes(spec){
 const m=buildModel(spec),t=L[m.lang],rtl=!m.en,body=[];
 const ownBrand=!m.demo&&(m.company||m.customLogo);
 body.push(wP(ownBrand?m.company:t.brand+(m.company?' — '+m.company:''),{rtl,bold:true,size:32,color:'15803D'}));
 if(!ownBrand)body.push(wP(t.tag,{rtl,size:20,color:'5B6B7A'}));
 if(m.demo)body.push(wP(t.demo,{rtl,bold:true,size:24,color:'C0392B'}));
 body.push(wP(m.title,{rtl,bold:true,size:30,color:'0F2D5B'}));
 const ctl=[[t.company,m.company],[t.project,m.projectName],[t.location,m.location],
  [t.docNo,m.docNo],[t.date,m.date],[t.revision,m.revision]].filter(x=>clean(x[1]));
 body.push(wTable(ctl.map(x=>[x[0],x[1]]),rtl,false));
 m.sections.forEach(sec=>{
  body.push(wP(sec.title,{rtl,bold:true,size:26,color:'15803D'}));
  if(sec.type==='fields'){
   const rows=[];let row=[];
   const flush=()=>{if(row.length===1)rows.push([row[0].label,row[0].chip||row[0].value,'','']);
    else if(row.length===2)rows.push([row[0].label,row[0].chip||row[0].value,row[1].label,row[1].chip||row[1].value]);row=[];};
   sec.pairs.forEach(p=>{row=[p];flush();});
   flush();body.push(wTable(rows,rtl,false));}
  else if(sec.type==='table')body.push(wTable([sec.headers].concat(sec.rows),rtl,true));
  else if(sec.type==='matrix'){
   const rows=[[t.severity+' \\ '+t.likelihood,'1','2','3','4','5']];
   for(let s=5;s>=1;s--){const r=[String(s)];
    for(let l=1;l<=5;l++){const n=l*s;
     const ini=sec.initial.filter(x=>x.l===l&&x.s===s).map(x=>'●'+x.n).join(' ');
     const res=sec.residual.filter(x=>x.l===l&&x.s===s).map(x=>'○'+x.n).join(' ');
     r.push({text:n+((ini||res)?' '+[ini,res].filter(Boolean).join(' '):''),chip:bandKey(n)});}
    rows.push(r);}
   body.push(wTable(rows,rtl,true));body.push(wP(t.bands,{rtl,size:18,color:'5B6B7A'}));}
  else if(sec.type==='timeline')sec.steps.forEach((s,i)=>
   body.push(wP((i+1)+'. '+s.label+': '+s.value,{rtl,size:22})));
  else if(sec.type==='signatures')
   body.push(wTable([[t.role,t.name,t.signHere,t.date]].concat(sec.boxes.map(b=>[b.role,b.name,'',''])),rtl,true));
  else if(sec.type==='inspection'){const s=sec.summary;
   body.push(wP(t.score+': '+(s.percent==null?t.empty:s.percent+'%')+' ('+s.ok+'/'+s.applicable+') · '+
    t.ok+' '+s.ok+' · '+t.no+' '+s.no+' · '+t.na+' '+s.na+' · '+t.unrated+' '+s.unrated,{rtl,bold:true,size:22}));
   const chipOf=v=>({ok:{text:'✓ '+t.ok,chip:'low'},no:{text:'✗ '+t.no,chip:'extreme'},
    na:{text:t.na,chip:'none'},unrated:{text:t.unrated,chip:'medium'}})[v];
   body.push(wTable([[t.no,t.item,t.status,t.action,t.owner,t.due]].concat(
    sec.rows.map(r=>[String(r.n),r.item,chipOf(r.status),r.action||t.empty,r.owner||t.empty,r.due||t.empty])),rtl,true));}
  else if(sec.type==='note')body.push(wP(sec.text,{rtl,size:22}));});
 body.push(wP(t.signatures,{rtl,bold:true,size:26,color:'15803D'}));
 body.push(wTable([[t.role,t.name,t.signHere,t.date]].concat(m.signoff.map(b=>[b.role,b.name,'',''])),rtl,true));
 body.push(wP((m.refs?t.refs+': '+m.refs+' · ':'')+m.disclaimer+' · '+m.docNo+' · '+m.revision,{rtl,size:16,color:'5B6B7A'}));
 const sect='<w:sectPr><w:pgSz w:w="'+(m.wide?16838:11906)+'" w:h="'+(m.wide?11906:16838)+'"'+
  (m.wide?' w:orient="landscape"':'')+'/><w:pgMar w:top="510" w:right="510" w:bottom="510" w:left="510"/></w:sectPr>';
 const doc='<?xml version="1.0" encoding="UTF-8" standalone="yes"?>'+
  '<w:document xmlns:w="http://schemas.openxmlformats.org/wordprocessingml/2006/main"><w:body>'+
  body.join('')+sect+'</w:body></w:document>';
 const files=[
  {name:'[Content_Types].xml',data:'<?xml version="1.0" encoding="UTF-8" standalone="yes"?><Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types"><Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/><Default Extension="xml" ContentType="application/xml"/><Override PartName="/word/document.xml" ContentType="application/vnd.openxmlformats-officedocument.wordprocessingml.document.main+xml"/></Types>'},
  {name:'_rels/.rels',data:'<?xml version="1.0" encoding="UTF-8" standalone="yes"?><Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships"><Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/officeDocument" Target="word/document.xml"/></Relationships>'},
  {name:'word/document.xml',data:doc}];
 return{bytes:zip(files),filename:m.docNo+'.docx',documentXml:doc};}

/* ---------- text -> international form converter ----------
   Units outside modules.js still emit plain-text reports in <pre>.
   This turns that text into the same designed tabular form:
   label:value lines become meta field tables, "a | b | c" lines become
   column tables (label:value cells give the headers), section headings
   start sections, numbered label blocks become rows, and status words
   become coloured badges. Nothing is dropped: unmatched lines land in
   a notes section verbatim. */
const STATUS_WORDS=[
 [/^(open|مفتوح|مفتوحة|pending|قيد الانتظار|بانتظار.*)$/i,'medium'],
 [/^(closed|done|complete|completed|مغلق|مغلقة|منجز|منجزة|مكتمل|effective|فعال|فعالة|compliant|مطابق|مطابقة|ok|✓.*)$/i,'low'],
 [/^(overdue|متأخر|متأخرة|non-?compliant|غير مطابق|غير مطابقة|rejected|مرفوض|expired|منتهي|منتهية|not-effective|غير فعال|✗.*|extreme|قصوى|critical|حرج|حرجة)$/i,'extreme'],
 [/^(suspended|موقوف|موقوفة|high|عالية|عالٍ|warning|تحذير)$/i,'high'],
 [/^(medium|متوسطة|متوسط|low|منخفضة|منخفض|n\/a|لا ينطبق)$/i,'none']];
function statusBadge(v){const s=clean(v);if(!s||s.length>40)return null;
 for(const pair of STATUS_WORDS)if(pair[0].test(s))return{text:s,chip:pair[1]};
 return null;}
function splitLabel(line){
 const m=String(line).match(/^([^:：]{1,60})[:：]\s*(.*)$/);
 if(!m)return null;
 const label=clean(m[1]);
 if(!label||/[|]/.test(label))return null;
 return{label,value:clean(m[2])};}
function textToSpec(text,opts){
 opts=opts||{};const lang=opts.lang==='en'?'en':'ar',en=lang==='en',t=L[lang];
 const raw=String(text==null?'':text).replace(/\r/g,'').split('\n');
 const sections=[];let title=clean(opts.title),demo=false;
 let cur=null; /* current section being filled */
 const newSection=(ttl,type)=>{cur={type:type||'fields',title:ttl||t.details,pairs:[],rows:[],headers:null,notes:[]};
  sections.push(cur);return cur;};
 const ensure=type=>{if(!cur||(type&&cur.type!==type&&cur.type!=='mixed'))return newSection(null,type);
  return cur;};
 let i=0;
 const lines=raw.map(s=>s.replace(/\s+$/,''));
 while(i<lines.length&&!clean(lines[i]))i++;
 if(i<lines.length){const first=clean(lines[i]);
  if(/demo|تجريبي/i.test(first)&&first.length<60){demo=true;i++;}
  else if(!title||first.length<120){if(!title)title=first;i++;}}
 if(!title)title=en?'HSEye report':'تقرير عين السلامة';
 let pendingTable=null; /* {headers,rows,section} consecutive pipe lines */
 let numbered=null; /* numbered label blocks -> table */
 const flushNumbered=()=>{if(numbered&&numbered.rows.length){
   const sec=newSection(numbered.title,'table');
   sec.headers=numbered.headers;sec.rows=numbered.rows;delete sec.pairs;delete sec.notes;}
  numbered=null;};
 for(;i<lines.length;i++){
  const line=lines[i],s=clean(line);
  if(!s){pendingTable=null;continue;}
  if(/^(نسخة تجريبية|DEMO|HSEye Demo)/i.test(s)&&s.length<60){demo=true;continue;}
  const heading=s.match(/^—\s*(.+?)\s*—$/)||s.match(/^#{1,3}\s+(.+)$/)||
   s.match(/^[-=]{3,}\s*(.+?)\s*[-=]{3,}$/);
  if(heading){flushNumbered();pendingTable=null;newSection(clean(heading[1]),'mixed');continue;}
  /* numbered block start: "1." or "1)" alone or with a title */
  const numStart=s.match(/^(\d{1,3})[.)]\s*(.*)$/);
  if(numStart&&(!numStart[2]||splitLabel(numStart[2])||numStart[2].length<80)){
   const rest=clean(numStart[2]);
   if(!numbered)numbered={title:cur&&cur.type==='mixed'?cur.title:(en?'Records':'السجلات'),
    headers:[t.no],rows:[],curRow:null};
   numbered.curRow={_n:numStart[1]};
   numbered.rows.push(numbered.curRow);
   if(rest){const lv=splitLabel(rest);
    if(lv){if(numbered.headers.indexOf(lv.label)<0)numbered.headers.push(lv.label);
     numbered.curRow[lv.label]=lv.value;}
    else{const h=en?'Item':'البند';
     if(numbered.headers.indexOf(h)<0)numbered.headers.push(h);
     numbered.curRow[h]=rest;}}
   pendingTable=null;continue;}
  /* pipe table line */
  if(s.indexOf('|')>=0){
   flushNumbered();
   const cells=s.replace(/^[-•*]\s*/,'').split('|').map(clean);
   const labelled=cells.map(splitLabel);
   if(labelled.every(x=>x)){
    const headers=labelled.map(x=>x.label);
    if(!pendingTable||pendingTable.headers.join('|')!==headers.join('|')){
     const sec=newSection(cur&&cur.type==='mixed'?cur.title:(en?'Records':'السجلات'),'table');
     sec.headers=headers;sec.rows=[];delete sec.pairs;delete sec.notes;
     pendingTable={headers,sec};}
    pendingTable.sec.rows.push(labelled.map(x=>statusBadge(x.value)||x.value||t.empty));}
   else{
    if(!pendingTable||pendingTable.plain!==cells.length){
     const sec=newSection(cur&&cur.type==='mixed'?cur.title:(en?'Records':'السجلات'),'table');
     sec.headers=cells.map((_,ci)=>ci===0?(en?'Item':'البند'):(en?'Detail ':'تفصيل ')+(ci));
     sec.rows=[];delete sec.pairs;delete sec.notes;
     pendingTable={plain:cells.length,sec};}
    pendingTable.sec.rows.push(cells.map(c=>statusBadge(c)||c||t.empty));}
   continue;}
  pendingTable=null;
  /* "label: value · label: value" summary line */
  if(s.indexOf('·')>=0){
   const segs=s.split('·').map(clean).filter(Boolean);
   const labelled=segs.map(splitLabel);
   if(segs.length>1&&labelled.every(x=>x)){
    flushNumbered();const sec=ensure('fields');
    labelled.forEach(x=>sec.pairs.push({label:x.label,value:x.value,chip:statusBadge(x.value)}));
    continue;}}
  const lv=splitLabel(s);
  if(lv&&lv.value){
   if(numbered&&numbered.curRow&&(/^\s/.test(line)||numbered.rows.length)){
    if(numbered.headers.indexOf(lv.label)<0)numbered.headers.push(lv.label);
    numbered.curRow[lv.label]=lv.value;continue;}
   flushNumbered();
   const sec=ensure('fields');
   sec.pairs.push({label:lv.label,value:lv.value,wide:lv.value.length>60,chip:statusBadge(lv.value)});
   continue;}
  if(lv&&!lv.value){ /* "Heading:" alone starts a section */
   flushNumbered();newSection(lv.label,'mixed');continue;}
  /* bullet or plain sentence: keep verbatim in notes of current section */
  if(numbered&&numbered.curRow&&/^\s/.test(line)){
   const h=en?'Notes':'ملاحظات';
   if(numbered.headers.indexOf(h)<0)numbered.headers.push(h);
   numbered.curRow[h]=clean((numbered.curRow[h]||'')+' '+s.replace(/^[-•*]\s*/,''));continue;}
  flushNumbered();
  const sec=cur&&cur.type==='mixed'?cur:ensure('mixed');
  sec.notes.push(s.replace(/^[-•*]\s*/,''));}
 flushNumbered();
 const out=[];
 sections.forEach(sec=>{
  if(sec.type==='table'&&sec.rows&&sec.rows.length){
   if(sec.rows.length&&sec.rows[0]&&!Array.isArray(sec.rows[0])){ /* numbered objects */
    const headers=sec.headers;
    sec.rows=sec.rows.map(r=>headers.map(h=>h===t.no?r._n:(statusBadge(r[h])||r[h]||t.empty)));}
   out.push({type:'table',title:sec.title,headers:sec.headers,rows:sec.rows});}
  if(sec.pairs&&sec.pairs.length)
   out.push({type:'fields',title:sec.type==='mixed'?sec.title:t.details,pairs:sec.pairs});
  if(sec.notes&&sec.notes.length)
   out.push({type:'note',title:sec.type==='mixed'&&!(sec.pairs&&sec.pairs.length)?sec.title:(en?'Notes':'ملاحظات'),
    text:sec.notes.join('\n')});});
 for(let i=out.length-1;i>0;i--){if(out[i].type==='fields'&&out[i-1].type==='fields'&&out[i].title===out[i-1].title){
  out[i-1].pairs.push(...out[i].pairs);out.splice(i,1);}}
 if(!out.length)out.push({type:'note',title:en?'Report':'التقرير',text:clean(text)||t.empty});
 const meta=Object.assign({},opts.meta||{});
 if(demo)meta.demo=true;
 return{lang,kind:'text',id:opts.id||'report',title,sections:out,meta,
  preparedName:opts.preparedName||''};}

/* ---------- CAPA register spec from device storage ---------- */
function capaSpec(store,lang,meta){
 const en=lang==='en',items=(store&&store.items)||[];
 const today=new Date().toISOString().slice(0,10);
 const cleanEn=v=>en?String(v==null?'':v).replace(/[؀-ۿ]/g,'').trim():'';
 const pick=(a,arKey,enKey)=>en?(clean(a[enKey])||cleanEn(a[arKey])||'—'):(clean(a[arKey])||'—');
 let open=0,closed=0,overdue=0,eff=0;
 items.forEach(a=>{if(a.status==='closed'){closed++;if(a.effectiveness==='effective')eff++;}
  else{open++;if(a.due&&a.due<today)overdue++;}});
 const pct=items.length?Math.round(closed/items.length*100):null;
 const head=en?['Code','Title','Source','Type','Root cause','Action','Owner','Due','Priority','Status','Effectiveness']
  :['الكود','العنوان','المصدر','النوع','السبب الجذري','الإجراء','المسؤول','الموعد','الأولوية','الحالة','الفعالية'];
 const rows=items.map(a=>{
  const late=a.status!=='closed'&&a.due&&a.due<today;
  return[a.uid||'—',pick(a,'title','titleEn'),a.source||'—',a.type||'—',
   pick(a,'rootCause','rootCauseEn'),pick(a,'action','actionEn'),pick(a,'owner','ownerEn'),
   a.due||'—',statusBadge(a.priority)||a.priority||'—',
   late?{text:(en?'Overdue':'متأخر'),chip:'extreme'}:(statusBadge(a.status)||a.status||'—'),
   statusBadge(a.effectiveness)||a.effectiveness||'—'];});
 const rates=(store&&store.rates)||{};
 const pairs=[{label:en?'Total actions':'إجمالي الإجراءات',value:String(items.length)},
  {label:en?'Open':'مفتوح',value:String(open),chip:open?{text:String(open),chip:'medium'}:null},
  {label:en?'Overdue':'متأخر',value:String(overdue),chip:overdue?{text:String(overdue),chip:'extreme'}:null},
  {label:en?'Closed':'مغلق',value:String(closed)+(pct==null?'':' ('+pct+'%)')},
  {label:en?'Effectiveness verified':'فعالية متحقق منها',value:String(eff)}];
 if(clean(rates.manHours))pairs.push({label:en?'Man-hours':'ساعات العمل',value:String(rates.manHours)},
  {label:en?'Recordable cases':'حالات مسجلة',value:String(rates.recordable||'—')},
  {label:'TRIR',value:(+rates.manHours>0&&rates.recordable!=='')
   ?String(Math.round(+rates.recordable*200000/+rates.manHours*100)/100):'—'});
 return{lang:en?'en':'ar',kind:'capa',id:'capa',wide:true,
  title:en?'Unified CAPA register & TRIR board':'سجل CAPA الموحد ولوحة TRIR',
  sections:[{type:'fields',title:en?'Summary':'الملخص',pairs},
   {type:'table',title:en?'CAPA register':'سجل CAPA',headers:head,rows}],
  meta:meta||{}};}

/* ---------- browser: button beside every visible report <pre> ---------- */
function printDesigned(spec){
 if(typeof document==='undefined'||!spec)return false;
 const old=document.getElementById('ifxPrintRoot');if(old)old.remove();
 const root=document.createElement('div');root.id='ifxPrintRoot';
 /* Engineer tap-edited the preview (editable-everywhere.js): print HIS
    edited document, never a regenerated copy that drops his edits. */
 const edited=document.querySelector('.ifx[data-hseye-edited="1"]');
 const editedHTML=edited?('<div class="ifx-wrap">'+edited.outerHTML.replace(/ contenteditable="true"/g,'')+'</div>'):null;
 root.innerHTML=(editedHTML||render(spec))+'<style>@media screen{#ifxPrintRoot{display:none!important}}'+
 '@media print{body.ifx-printing>*:not(#ifxPrintRoot){display:none!important}'+
 'body.ifx-printing #ifxPrintRoot{display:block!important;position:static!important}'+
 'body.ifx-printing{background:#fff!important;padding:0!important;margin:0!important}'+'body.ifx-printing #ifxPrintRoot .ifx{width:100%!important;max-width:none!important;box-sizing:border-box}}</style>';
 document.body.appendChild(root);
 document.body.classList.add('ifx-printing');
 const cleanup=()=>{document.body.classList.remove('ifx-printing');root.remove();
  window.removeEventListener('afterprint',cleanup);};
 window.addEventListener('afterprint',cleanup);
 /* Same-page print root: phone browsers blank/block document.write popups.
    Wait two frames so the designed form is laid out before printing. */
 requestAnimationFrame(()=>requestAnimationFrame(()=>setTimeout(()=>window.print(),60)));
 setTimeout(()=>{if(document.body.contains(root)&&!window.matchMedia('print').matches)cleanup();},120000);
 return true;}
async function shareDesigned(spec){
 if(!spec)return'none';
 const w=wordBytes(spec);
 const type='application/vnd.openxmlformats-officedocument.wordprocessingml.document';
 try{
  const file=new File([w.bytes],w.filename,{type});
  if(navigator.share&&(!navigator.canShare||navigator.canShare({files:[file]}))){
   await navigator.share({files:[file],title:buildModel(spec).title});return'shared';}
 }catch(e){if(e&&e.name==='AbortError')return'cancelled';}
 downloadBytes(w.filename,w.bytes,type);return'downloaded';}
async function shareTextAsFile(txt,lang,id){
 const um=uiMeta();
 const spec=textToSpec(String(txt||''),{lang:lang==='en'?'en':'ar',id:id||'report',meta:um.meta});
 spec.project=um.project;return shareDesigned(spec);}
function downloadBytes(name,bytes,type){const a=document.createElement('a');
 a.href=URL.createObjectURL(new Blob([bytes],{type}));a.download=name;
 document.body.appendChild(a);a.click();setTimeout(()=>{URL.revokeObjectURL(a.href);a.remove();},600);}
function uiLang(){try{return localStorage.getItem('safety-inspection-lang')==='en'?'en':'ar';}catch(e){return'ar';}}
function uiMeta(){
 let brand={name:'',logo:''},demo=true,project={};
 try{const b=JSON.parse(localStorage.getItem('hseye-brand')||'null');if(b)brand={name:b.name||'',logo:b.logo||''};}catch(e){}
 try{demo=['basic','pro','consultant'].indexOf(window.HSEyeCurrentTier?window.HSEyeCurrentTier():'demo')<0;}catch(e){}
 try{const s=JSON.parse(localStorage.getItem('hseye-modules-v7')||'{}');
  project=(s.projects||[]).find(p=>p.id===s.activeProjectId)||(s.projects||[])[0]||{};}catch(e){}
 return{project,meta:{company:demo?'':(brand.name||project.company||''),
  logoUrl:(!demo&&brand.logo)||undefined,demo,
  dateISO:new Date().toISOString().slice(0,10)}};}
function actionRow(getSpec,lang){
 const en=lang==='en';
 const row=document.createElement('div');row.className='row ifx-actions';
 const mk=(label,fn,alt)=>{const b=document.createElement('button');b.type='button';
  b.className='small'+(alt?' alt':'');b.textContent=label;b.onclick=fn;row.appendChild(b);return b;};
 const holder=document.createElement('div');holder.className='ifx-wrap';holder.style.display='none';
 let shown=false;
 mk(en?'International form for printing':'نموذج دولي للطباعة',()=>{
  const spec=getSpec();if(!spec)return;
  holder.innerHTML=render(spec);holder.style.display='block';shown=true;
  holder.scrollIntoView({behavior:'smooth',block:'start'});});
 mk(en?'Print A4':'طباعة A4',()=>{const spec=getSpec();if(spec)printDesigned(spec);},true);
 mk(en?'Share Word file':'مشاركة ملف Word',()=>{const spec=getSpec();if(spec)shareDesigned(spec);},true);
 mk('Word',()=>{const spec=getSpec();if(!spec)return;const w=wordBytes(spec);
  downloadBytes(w.filename,w.bytes,'application/vnd.openxmlformats-officedocument.wordprocessingml.document');},true);
 mk('Excel',()=>{const spec=getSpec();if(!spec||!window.HSEyeExcel)return;
  const x=excelBytes(spec,window.HSEyeExcel);if(x)downloadBytes(x.filename,x.bytes,
   'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet');},true);
 return{row,holder,isShown:()=>shown};}
function mountActions(anchor,getText,lang,id){
 if(typeof document==='undefined'||!anchor||anchor.dataset.ifxActions)return null;
 anchor.dataset.ifxActions='1';
 const ui=actionRow(()=>{const um=uiMeta();
  const spec=textToSpec(getText(),{lang:lang==='en'?'en':'ar',id:id||'report',meta:um.meta});
  spec.project=um.project;return spec;},lang==='en'?'en':'ar');
 const row=anchor.closest('.row')||anchor.parentElement;
 row.insertAdjacentElement('afterend',ui.holder);
 row.insertAdjacentElement('afterend',ui.row);
 return ui;}
function mountObserver(){
 if(typeof document==='undefined'||!document.body)return null;
 const scan=()=>{
  const lang=uiLang();
  document.querySelectorAll('pre').forEach(pre=>{
   if(pre.dataset.ifxDone)return;
   if(pre.id==='modReport'||pre.id==='report')return;
   if(pre.closest('.ifx')||pre.closest('.ifx-wrap'))return;
   const txt=(pre.textContent||'').trim();
   if(txt.length<40)return;
   const st=window.getComputedStyle(pre);
   if(st.display==='none'||st.visibility==='hidden')return;
   pre.dataset.ifxDone='1';
   const ui=actionRow(()=>{
    const um=uiMeta();
    const spec=textToSpec(pre.textContent,{lang,id:'report',meta:um.meta});
    spec.project=um.project;return spec;},lang);
   pre.insertAdjacentElement('afterend',ui.holder);
   pre.insertAdjacentElement('afterend',ui.row);});
};
 let timer=null;
 const obs=new MutationObserver(()=>{clearTimeout(timer);timer=setTimeout(scan,250);});
 obs.observe(document.body,{childList:true,subtree:true});
 scan();
 return obs;}
if(typeof document!=='undefined'){
 if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',mountObserver);
 else mountObserver();}

return{render,buildModel,tables,excelBytes,wordBytes,docNoFor,score,bandKey,bandLabel,
 textToSpec,capaSpec,statusBadge,printDesigned,shareDesigned,shareTextAsFile,mountObserver,mountActions,CSS};
});