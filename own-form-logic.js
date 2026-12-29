/* HSEye «نموذجك أنت» — engineer uploads his own blank Word form (.docx),
   the app detects fillable fields, auto-fills from project data, engineer
   reviews/edits, exports filled .docx keeping his original layout/logo/
   tables. File never leaves the device. No macros ever run: .docm/.doc
   rejected. Demo: 1 template, 3 fills, stamped. Basic: up to 5 own forms,
   clean fills. Professional (incl. legacy consultant): unlimited.
   Existing forms over a limit stay readable/fillable/exportable. */
(function(root,factory){const api=factory();if(typeof module!=='undefined'&&module.exports)module.exports=api;else root.HSEyeOwnForm=api;})(typeof self!=='undefined'?self:this,function(){
const DEMO_TEMPLATES=1,DEMO_FILLS=3,BASIC_TEMPLATES=5,MAX_BYTES=10*1024*1024;
const DEMO_STAMP='نسخة تجريبية — HSEye Demo';
function validateUpload(name,size){
 const n=String(name||'').toLowerCase();
 if(n.endsWith('.docm'))return{ok:false,error:'ملف بماكرو مرفوض أمنيًا — احفظه .docx بلا ماكرو وارفعه'};
 if(n.endsWith('.doc'))return{ok:false,error:'الصيغة القديمة .doc غير مدعومة — افتحه في Word واحفظه .docx'};
 if(!n.endsWith('.docx'))return{ok:false,error:'ارفع نموذجك بصيغة Word ‏(.docx) فقط'};
 if(size>MAX_BYTES)return{ok:false,error:'الملف أكبر من ١٠ ميجا — صغّر الصور داخله وارفعه'};
 if(!size)return{ok:false,error:'الملف فارغ'};
 return{ok:true};}
/* Synonyms (AR/EN) mapping a form label to HSEye project-data keys. */
const SYNONYMS=[
 ['name',['اسم المشروع','المشروع','project name','project']],
 ['company',['اسم الشركة','الشركة','company name','company']],
 ['location',['الموقع','مكان العمل','location','site']],
 ['contractor',['المقاول','contractor']],
 ['pm',['مدير المشروع','project manager']],
 ['safetyManager',['مدير السلامة','مسؤول السلامة','مهندس السلامة','safety manager','safety engineer','prepared by','أعدّه','اعداد','إعداد']],
 ['workers',['عدد العمال','العمال','workers','manpower']],
 ['type',['نوع المشروع','نوع العمل','project type','work type']],
 ['date',['التاريخ','تاريخ','date']],
 ['permitNo',['رقم التصريح','permit no','permit number']],
 ['activity',['النشاط','وصف العمل','activity','work description']]];
function norm(s){return String(s||'').replace(/[ً-ٰٟ]/g,'').replace(/[إأآ]/g,'ا').replace(/ة/g,'ه').replace(/[:：\-–—_.\s]+$/,'').trim().toLowerCase();}
function mapLabel(label){
 const l=norm(label);if(!l)return null;
 for(const[key,words]of SYNONYMS)for(const w of words)if(l===norm(w)||l.endsWith(norm(w)))return key;
 return null;}
function xmlText(fragment){
 return (String(fragment).match(/<w:t[^>]*>([^<]*)<\/w:t>/g)||[])
  .map(t=>t.replace(/<[^>]+>/g,'')).join('')
  .replace(/&lt;/g,'<').replace(/&gt;/g,'>').replace(/&quot;/g,'"').replace(/&apos;/g,"'").replace(/&amp;/g,'&');}
function esc(s){return String(s).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;');}
/* Detect fillable fields in word/document.xml.
   Types: placeholder {{...}} | blank ____/.... after a label |
   cell = empty table cell beside a label cell | check ☐ with label. */
function detectFields(xml){
 const fields=[];let seq=0;
 const paras=String(xml).match(/<w:p[\s>][\s\S]*?<\/w:p>/g)||[];
 for(const p of paras){
  const text=xmlText(p);
  for(const m of text.matchAll(/\{\{\s*([^{}]+?)\s*\}\}/g))
   fields.push({id:'f'+(++seq),type:'placeholder',label:m[1].trim(),key:mapLabel(m[1])});
  for(const m of text.matchAll(/([^\s:：][^:：]{0,60}?)\s*[:：]?\s*(_{3,}|\.{4,}|…{2,})/g)){
   const label=m[1].replace(/\{\{[^}]*\}\}/g,'').trim();
   if(label)fields.push({id:'f'+(++seq),type:'blank',label,key:mapLabel(label)});}
  for(const m of text.matchAll(/☐\s*([^\s☐][^☐]{0,50})/g))
   fields.push({id:'f'+(++seq),type:'check',label:m[1].trim(),key:null});
 }
 const rows=String(xml).match(/<w:tr[\s>][\s\S]*?<\/w:tr>/g)||[];
 for(const row of rows){
  const cells=row.match(/<w:tc[\s>][\s\S]*?<\/w:tc>/g)||[];
  for(let i=1;i<cells.length;i++){
   const cur=xmlText(cells[i]).trim(),prev=xmlText(cells[i-1]).trim();
   if(prev&&(!cur||/^(_+|\.+)$/.test(cur))&&!/☐/.test(prev))
    fields.push({id:'f'+(++seq),type:'cell',label:prev.replace(/[:：]$/,''),key:mapLabel(prev)});
  }
 }
 return fields;}
/* Auto-fill from project data + today. Never invents: unknown stays ''. */
function autofill(fields,project,today){
 const p=Object.assign({},project||{});if(today&&!p.date)p.date=today;
 return fields.map(f=>Object.assign({},f,{value:f.key&&p[f.key]!=null?String(p[f.key]):'',
  source:f.key&&p[f.key]!=null?'auto':'manual'}));}
function completeness(fields){
 const empty=fields.filter(f=>f.type!=='check'&&!String(f.value||'').trim());
 return{total:fields.length,filled:fields.length-empty.length,empty:empty.map(f=>f.label),
  ready:empty.length===0,
  message:empty.length?'⚠ حقول فارغة لن تُخترع قيمها: '+empty.map(f=>f.label).join('، ')
   :'كل الحقول ممتلئة — راجع قبل التصدير ✓'};}
/* Fill document.xml with values (map id->value, checks id->true).
   Only filled paragraphs/cells change; logo, headers, tables, styles and
   every other part stay byte-identical. Split-run placeholders are handled
   by rebuilding that one paragraph with its first run's formatting. */
function fillDocumentXml(xml,fields,values){
 let out=String(xml);const byType=t=>fields.filter(f=>f.type===t);
 for(const f of byType('placeholder')){
  const v=values[f.id];if(v==null||v==='')continue;
  const pat=new RegExp('\\{\\{\\s*'+f.label.replace(/[.*+?^${}()|[\]\\]/g,'\\$&')+'\\s*\\}\\}');
  if(pat.test(out))out=out.replace(pat,esc(v));
  else out=out.replace(/<w:p[\s>][\s\S]*?<\/w:p>/g,p=>{
   const text=xmlText(p);if(!pat.test(text))return p;
   const pPr=(p.match(/<w:pPr>[\s\S]*?<\/w:pPr>/)||[''])[0];
   const rPr=(p.match(/<w:rPr>[\s\S]*?<\/w:rPr>/)||[''])[0];
   return '<w:p>'+pPr+'<w:r>'+rPr+'<w:t xml:space="preserve">'+esc(text.replace(pat,v))+'</w:t></w:r></w:p>';});
 }
 const blanks=byType('blank');let bi=0;
 out=out.replace(/_{3,}|\.{4,}|…{2,}/g,m=>{
  const f=blanks[bi++];const v=f?values[f.id]:'';
  return v?esc(v):m;});
 const checks=byType('check');let ci=0;
 out=out.replace(/☐/g,m=>{const f=checks[ci++];return f&&values[f.id]?'☑':m;});
 const cellFields=byType('cell');let cellIdx=0;
 out=out.replace(/<w:tr[\s>][\s\S]*?<\/w:tr>/g,row=>{
  const cells=row.match(/<w:tc[\s>][\s\S]*?<\/w:tc>/g)||[];let changed=row;
  for(let i=1;i<cells.length;i++){
   const cur=xmlText(cells[i]).trim(),prev=xmlText(cells[i-1]).trim();
   if(prev&&(!cur||/^(_+|\.+)$/.test(cur))&&!/☐/.test(prev)){
    const f=cellFields[cellIdx++];const v=f?values[f.id]:'';
    if(v){const tcPr=(cells[i].match(/<w:tcPr>[\s\S]*?<\/w:tcPr>/)||[''])[0];
     changed=changed.replace(cells[i],'<w:tc>'+tcPr+'<w:p><w:r><w:t xml:space="preserve">'+esc(v)+'</w:t></w:r></w:p></w:tc>');}
   }
  }
  return changed;});
 return out;}
/* Minimal ZIP read (central directory) + stored-entry write, no library.
   Inflate is injected: browser DecompressionStream / node zlib in tests. */
function listEntries(bytes){
 const dv=new DataView(bytes.buffer,bytes.byteOffset,bytes.byteLength);
 let eocd=-1;for(let i=bytes.length-22;i>=0;i--)if(dv.getUint32(i,true)===0x06054b50){eocd=i;break;}
 if(eocd<0)throw new Error('ليس ملف docx صالحًا');
 const count=dv.getUint16(eocd+10,true);let off=dv.getUint32(eocd+16,true);const entries=[];
 for(let i=0;i<count;i++){
  const method=dv.getUint16(off+10,true),csize=dv.getUint32(off+20,true),
   nlen=dv.getUint16(off+28,true),elen=dv.getUint16(off+30,true),clen=dv.getUint16(off+32,true),
   lho=dv.getUint32(off+42,true);
  const name=new TextDecoder().decode(bytes.subarray(off+46,off+46+nlen));
  const lnlen=dv.getUint16(lho+26,true),lelen=dv.getUint16(lho+28,true);
  entries.push({name,method,dataStart:lho+30+lnlen+lelen,csize});
  off+=46+nlen+elen+clen;}
 return entries;}
async function extractEntry(bytes,entry,inflate){
 const raw=bytes.subarray(entry.dataStart,entry.dataStart+entry.csize);
 if(entry.method===0)return raw.slice();
 if(entry.method===8)return inflate(raw);
 throw new Error('ضغط غير مدعوم داخل الملف: '+entry.name);}
const CRC_TABLE=(()=>{const t=[];for(let n=0;n<256;n++){let c=n;for(let k=0;k<8;k++)c=c&1?0xEDB88320^(c>>>1):c>>>1;t[n]=c>>>0;}return t;})();
function crc32(bytes){let c=0xFFFFFFFF;for(const b of bytes)c=CRC_TABLE[(c^b)&0xFF]^(c>>>8);return(c^0xFFFFFFFF)>>>0;}
function buildStoredZip(parts){ /* parts: [{name, data, compressed?, method?}]
   Stored by default; method 8 with pre-deflated bytes keeps a filled
   engineer form near its original size instead of ballooning uncompressed. */
 const enc=new TextEncoder();const chunks=[];const central=[];let offset=0;
 for(const part of parts){
  const name=enc.encode(part.name),crc=crc32(part.data),size=part.data.length;
  const method=part.method===8&&part.compressed?8:0;
  const stored=method===8?part.compressed:part.data;
  const lh=new DataView(new ArrayBuffer(30));
  lh.setUint32(0,0x04034b50,true);lh.setUint16(4,20,true);lh.setUint16(8,method,true);
  lh.setUint32(14,crc,true);lh.setUint32(18,stored.length,true);lh.setUint32(22,size,true);
  lh.setUint16(26,name.length,true);
  chunks.push(new Uint8Array(lh.buffer),name,stored);
  const ch=new DataView(new ArrayBuffer(46));
  ch.setUint32(0,0x02014b50,true);ch.setUint16(4,20,true);ch.setUint16(6,20,true);
  ch.setUint16(10,method,true);
  ch.setUint32(16,crc,true);ch.setUint32(20,stored.length,true);ch.setUint32(24,size,true);
  ch.setUint16(28,name.length,true);ch.setUint32(42,offset,true);
  central.push(new Uint8Array(ch.buffer),name);
  offset+=30+name.length+stored.length;}
 const cdSize=central.reduce((a,c)=>a+c.length,0);
 const eo=new DataView(new ArrayBuffer(22));
 eo.setUint32(0,0x06054b50,true);eo.setUint16(8,parts.length,true);eo.setUint16(10,parts.length,true);
 eo.setUint32(12,cdSize,true);eo.setUint32(16,offset,true);
 const all=[...chunks,...central,new Uint8Array(eo.buffer)];
 const out=new Uint8Array(all.reduce((a,c)=>a+c.length,0));let o=0;
 for(const c of all){out.set(c,o);o+=c.length;}
 return out;}
/* Demo stamp inside the exported document itself (paid exports never call
   this): append one visible paragraph before the section properties. */
function stampDocumentXml(xml,text){
 const p='<w:p><w:r><w:t xml:space="preserve">'+esc(text||DEMO_STAMP)+'</w:t></w:r></w:p>';
 const s=String(xml);
 if(s.includes('</w:body>')){
  const sect=s.lastIndexOf('<w:sectPr');
  const bodyEnd=s.lastIndexOf('</w:body>');
  if(sect>0&&sect<bodyEnd)return s.slice(0,sect)+p+s.slice(sect);
  return s.replace('</w:body>',p+'</w:body>');}
 return s+p;}
function normalizeTier(tier){return tier==='basic'?'basic':(tier==='pro'||tier==='consultant')?'pro':'demo';}
function templateLimit(tier){const t=normalizeTier(tier);return t==='basic'?BASIC_TEMPLATES:t==='pro'?null:DEMO_TEMPLATES;}
/* paid boolean kept for backward compatibility (true = Professional). */
function canAddTemplate(count,paidOrTier){
 const tier=typeof paidOrTier==='string'?normalizeTier(paidOrTier):(paidOrTier?'pro':'demo');
 const limit=templateLimit(tier);return limit==null||count<limit;}
function canFill(count,paidOrTier){
 const tier=typeof paidOrTier==='string'?normalizeTier(paidOrTier):(paidOrTier?'pro':'demo');
 return tier!=='demo'||count<DEMO_FILLS;}
function reportText(templateName,fields,opts){
 opts=opts||{};const c=completeness(fields);
 const lines=['نموذجك أنت — HSEye — '+templateName,
  'حقول مكتشفة '+c.total+' | ممتلئة '+c.filled+' | فارغة '+(c.total-c.filled),
  c.message,
  'تنبيه: النموذج ملف المهندس نفسه بلا أي رفع لخادم؛ التعبئة التلقائية من بيانات مشروعه، والمراجعة والاعتماد مسؤوليته قبل التصدير أو التوقيع.'];
 if(opts.demo)lines.push(DEMO_STAMP);
 return lines.join('\n');}
return{DEMO_TEMPLATES,DEMO_FILLS,BASIC_TEMPLATES,MAX_BYTES,DEMO_STAMP,normalizeTier,templateLimit,validateUpload,mapLabel,detectFields,
 autofill,completeness,fillDocumentXml,listEntries,extractEntry,buildStoredZip,crc32,
 stampDocumentXml,canAddTemplate,canFill,reportText};});