/* HSEye Excel outputs: dependency-free .xlsx (stored ZIP + OOXML) only.
   Owner rule 2026-12-30: file outputs are Excel (.xlsx), PDF (print) and Word (.docx) only.
   Sheets: summary KPIs, actions register, inspection answers, records,
   module documents. Demo exports are stamped and row-capped; paid clean.
   Formula-injection safe: cells starting = + - @ are prefixed. */
(function(root,factory){const api=factory();if(typeof module!=='undefined'&&module.exports)module.exports=api;else root.HSEyeExcel=api;})(typeof self!=='undefined'?self:this,function(){
const DEMO_STAMP='نسخة تجريبية — HSEye Demo',DEMO_ROWS=10;
function esc(s){return String(s==null?'':s).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;');}
function safeCell(v){let s=v==null?'':String(v);if(/^[=+\-@\t\r]/.test(s))s="'"+s;return s;}
function parseDelimited(text){text=String(text==null?'':text).replace(/^\ufeff/,'');
 const rows=[];let row=[],cell='',q=false;
 for(let i=0;i<text.length;i++){const c=text[i],n=text[i+1];
  if(q){if(c==='"'&&n==='"'){cell+='"';i++;}else if(c==='"')q=false;else cell+=c;}
  else if(c==='"'&&cell==='')q=true;
  else if(c===','){row.push(cell);cell='';}
  else if(c==='\n'||c==='\r'){if(c==='\r'&&n==='\n')i++;row.push(cell);cell='';if(row.some(v=>String(v).trim()!==''))rows.push(row);row=[];}
  else cell+=c;}
 row.push(cell);if(row.some(v=>String(v).trim()!==''))rows.push(row);
 return rows;}
function workbookFromRows(rows,name,rtl){const clean=(rows&&rows.length?rows:[['']]).map(r=>Array.isArray(r)?r:[r]);
 return workbook([{name:name||'HSEye',rows:clean}],rtl);}
function workbookFromDelimited(text,name,rtl){return workbookFromRows(parseDelimited(text),name,rtl);}
const CRC=(()=>{const t=[];for(let n=0;n<256;n++){let c=n;for(let k=0;k<8;k++)c=c&1?0xEDB88320^(c>>>1):c>>>1;t[n]=c>>>0;}return t;})();
function crc32(bytes){let c=0xFFFFFFFF;for(const b of bytes)c=CRC[(c^b)&0xFF]^(c>>>8);return (c^0xFFFFFFFF)>>>0;}
function zip(files){const enc=new TextEncoder();let offset=0;const chunks=[],central=[];
 for(const f of files){const name=enc.encode(f.name),data=typeof f.data==='string'?enc.encode(f.data):f.data,crc=crc32(data);
  const h=new DataView(new ArrayBuffer(30));h.setUint32(0,0x04034b50,true);h.setUint16(4,20,true);h.setUint16(6,0x0800,true);
  h.setUint32(14,crc,true);h.setUint32(18,data.length,true);h.setUint32(22,data.length,true);h.setUint16(26,name.length,true);
  chunks.push(new Uint8Array(h.buffer),name,data);
  const c=new DataView(new ArrayBuffer(46));c.setUint32(0,0x02014b50,true);c.setUint16(4,20,true);c.setUint16(6,20,true);c.setUint16(8,0x0800,true);
  c.setUint32(16,crc,true);c.setUint32(20,data.length,true);c.setUint32(24,data.length,true);c.setUint16(28,name.length,true);c.setUint32(42,offset,true);
  central.push(new Uint8Array(c.buffer),name);offset+=30+name.length+data.length;}
 let cdSize=0;for(const x of central)cdSize+=x.length;
 const end=new DataView(new ArrayBuffer(22));end.setUint32(0,0x06054b50,true);end.setUint16(8,files.length,true);end.setUint16(10,files.length,true);
 end.setUint32(12,cdSize,true);end.setUint32(16,offset,true);
 const all=[...chunks,...central,new Uint8Array(end.buffer)];let len=0;for(const x of all)len+=x.length;
 const out=new Uint8Array(len);let p=0;for(const x of all){out.set(x,p);p+=x.length;}return out;}
function colName(i){let s='';i++;while(i>0){const m=(i-1)%26;s=String.fromCharCode(65+m)+s;i=(i-m-1)/26;}return s;}
function sheetXml(rows,rtl){const body=rows.map((r,ri)=>'<row r="'+(ri+1)+'">'+r.map((c,ci)=>{
  const ref=colName(ci)+(ri+1),v=safeCell(c);
  if(typeof c==='number'&&isFinite(c))return '<c r="'+ref+'"'+(ri===0?' s="1"':'')+'><v>'+c+'</v></c>';
  return '<c r="'+ref+'" t="inlineStr"'+(ri===0?' s="1"':'')+'><is><t xml:space="preserve">'+esc(v)+'</t></is></c>';}).join('')+'</row>').join('');
 const widths=(rows[0]||[]).map((_,i)=>'<col min="'+(i+1)+'" max="'+(i+1)+'" width="24" customWidth="1"/>').join('');
 return '<?xml version="1.0" encoding="UTF-8" standalone="yes"?><worksheet xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006"><sheetViews><sheetView workbookViewId="0"'+(rtl?' rightToLeft="1"':'')+'><pane ySplit="1" topLeftCell="A2" activePane="bottomLeft" state="frozen"/></sheetView></sheetViews><cols>'+widths+'</cols><sheetData>'+body+'</sheetData><autoFilter ref="A1:'+colName(Math.max(0,(rows[0]||[]).length-1))+Math.max(1,rows.length)+'"/></worksheet>';}
function workbook(sheets,rtl){
 const files=[{name:'[Content_Types].xml',data:'<?xml version="1.0" encoding="UTF-8" standalone="yes"?><Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types"><Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/><Default Extension="xml" ContentType="application/xml"/><Override PartName="/xl/workbook.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.sheet.main+xml"/><Override PartName="/xl/styles.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.styles+xml"/>'+sheets.map((s,i)=>'<Override PartName="/xl/worksheets/sheet'+(i+1)+'.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.worksheet+xml"/>').join('')+'</Types>'},
 {name:'_rels/.rels',data:'<?xml version="1.0" encoding="UTF-8" standalone="yes"?><Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships"><Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/officeDocument" Target="xl/workbook.xml"/></Relationships>'},
 {name:'xl/workbook.xml',data:'<?xml version="1.0" encoding="UTF-8" standalone="yes"?><workbook xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006" xmlns:r="http://schemas.openxmlformats.org/officeDocument/2006/relationships"><sheets>'+sheets.map((s,i)=>'<sheet name="'+esc(String(s.name).slice(0,31))+'" sheetId="'+(i+1)+'" r:id="rId'+(i+1)+'"/>').join('')+'</sheets></workbook>'},
 {name:'xl/_rels/workbook.xml.rels',data:'<?xml version="1.0" encoding="UTF-8" standalone="yes"?><Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">'+sheets.map((s,i)=>'<Relationship Id="rId'+(i+1)+'" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/worksheet" Target="worksheets/sheet'+(i+1)+'.xml"/>').join('')+'<Relationship Id="rId'+(sheets.length+1)+'" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/styles" Target="styles.xml"/></Relationships>'},
 {name:'xl/styles.xml',data:'<?xml version="1.0" encoding="UTF-8" standalone="yes"?><styleSheet xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006"><fonts count="2"><font><sz val="11"/><name val="Calibri"/></font><font><b/><color rgb="FFFFFFFF"/><sz val="11"/><name val="Calibri"/></font></fonts><fills count="3"><fill><patternFill patternType="none"/></fill><fill><patternFill patternType="gray125"/></fill><fill><patternFill patternType="solid"><fgColor rgb="FF0E6B52"/></patternFill></fill></fills><borders count="1"><border/></borders><cellStyleXfs count="1"><xf numFmtId="0" fontId="0" fillId="0" borderId="0"/></cellStyleXfs><cellXfs count="2"><xf numFmtId="0" fontId="0" fillId="0" borderId="0" xfId="0"/><xf numFmtId="0" fontId="1" fillId="2" borderId="0" xfId="0" applyFont="1" applyFill="1"/></cellXfs></styleSheet>'}];
 sheets.forEach((s,i)=>files.push({name:'xl/worksheets/sheet'+(i+1)+'.xml',data:sheetXml(s.rows,rtl)}));
 return zip(files);}
const L={ar:{summary:'الملخص',actions:'سجل الإجراءات',answers:'بنود الفحص',records:'الملاحظات والمخالفات',docs:'المستندات',field:'البند',value:'القيمة',site:'الموقع / المشروع',date:'التاريخ',inspector:'المفتش',open:'مفتوحة',overdue:'متأخرة',closed:'مغلقة',total:'الإجمالي',desc:'الوصف',kind:'النوع',sev:'الخطورة',owner:'المسؤول',due:'موعد الإغلاق',status:'الحالة',created:'تاريخ الرصد',item:'بند الفحص',answer:'الإجابة',module:'الوحدة',title:'العنوان',stamp:'الختم',inventory:'جرد كل الوحدات',store:'المخزن',path:'المسار',weekly:'ملف الإدارة الأسبوعي'},
en:{summary:'Summary',actions:'Actions register',answers:'Checklist',records:'Findings',docs:'Documents',field:'Field',value:'Value',site:'Site / project',date:'Date',inspector:'Inspector',open:'Open',overdue:'Overdue',closed:'Closed',total:'Total',desc:'Description',kind:'Type',sev:'Severity',owner:'Owner',due:'Due date',status:'Status',created:'Observed',item:'Checklist item',answer:'Answer',module:'Module',title:'Title',stamp:'Stamp',inventory:'All modules inventory',store:'Store',path:'Path',weekly:'Weekly management'}};
function cap(rows,demo){return demo?rows.slice(0,DEMO_ROWS+1):rows;}
function sheetsFromData(d,lang,demo){const t=L[lang==='en'?'en':'ar'];d=d||{};const insp=d.inspection||{},records=Array.isArray(insp.records)?insp.records:[];
 const now=Date.now();let open=0,overdue=0,closed=0;
 for(const r of records){if(r.status==='closed'||r.closedAt)closed++;else{open++;if(r.dueAt&&new Date(r.dueAt).getTime()<now)overdue++;}}
 const summary=[[t.field,t.value]];if(demo)summary.push([t.stamp,lang==='en'?'HSEye Demo':DEMO_STAMP]);
 summary.push([t.site,insp.site||''],[t.date,insp.date||''],[t.inspector,insp.inspector||''],[t.total,records.length],[t.open,open],[t.overdue,overdue],[t.closed,closed]);
 const actions=[[t.desc,t.kind,t.sev,t.owner,t.due,t.status,t.created]];
 for(const r of records)actions.push([r.description||'',r.kind||r.type||'',r.severity||'',r.owner||'',r.dueAt||'',r.status||(r.closedAt?'closed':'open'),r.createdAt||'']);
 const answers=[[t.item,t.answer]];for(const[k,v]of Object.entries(insp.answers||{}))answers.push([k,typeof v==='object'?JSON.stringify(v):v]);
 const docs=[[t.module,t.title,t.status,t.created]];
 for(const m of(d.documents||[]))docs.push([m.module||'',m.title||m.name||'',m.status||'',m.createdAt||m.date||'']);
 const inventory=[[t.module,t.store,t.path,t.title,t.status,t.created]];
 for(const m of(d.inventory||d.documents||[]))inventory.push([m.module||'',m.store||'',m.path||'',m.title||m.name||'',m.status||'',m.date||m.createdAt||'']);
 const sheets=[{name:t.summary,rows:summary},{name:t.actions,rows:cap(actions,demo)},{name:t.answers,rows:cap(answers,demo)},{name:t.records,rows:cap(actions,demo)},{name:t.docs,rows:cap(docs,demo)},{name:t.inventory,rows:cap(inventory,demo)}];
 if(d.weekly){const w=d.weekly;const weekly=[[t.field,t.value]];if(demo)weekly.push([t.stamp,lang==='en'?'HSEye Demo':DEMO_STAMP]);
  weekly.push([t.site,w.site||''],[t.inspector,w.inspector||''],[t.total,w.total||0],[t.open,w.open||0],[t.closed,w.closed||0],[t.overdue,w.overdue||0],[t.created,w.generatedAt||'']);
  sheets.push({name:t.weekly,rows:weekly});}
 return sheets;}
return{DEMO_STAMP,DEMO_ROWS,safeCell,parseDelimited,workbook,workbookFromRows,workbookFromDelimited,sheetsFromData,crc32};});
