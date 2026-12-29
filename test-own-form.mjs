import fs from 'node:fs';import zlib from 'node:zlib';import {createRequire} from 'node:module';
const L=createRequire(import.meta.url)('./own-form-logic.js');
let pass=0,fail=0;const t=(name,cond)=>{cond?pass++:fail++;if(!cond)console.log('FAIL',name);};
// upload validation
t('docx ok',L.validateUpload('form.docx',1000).ok);
t('doc rejected',!L.validateUpload('form.doc',1000).ok);
t('docm rejected',!L.validateUpload('form.docm',1000).ok);
t('pdf rejected',!L.validateUpload('form.pdf',1000).ok);
t('oversize rejected',!L.validateUpload('form.docx',11*1024*1024).ok);
// real sample docx round-trip
const bytes=new Uint8Array(fs.readFileSync(new URL('../../safety_tool_dev/own-form-word/sample-form.docx',import.meta.url)));
const entries=L.listEntries(bytes);
t('entries listed',entries.some(e=>e.name==='word/document.xml'));
const inflate=async raw=>new Uint8Array(zlib.inflateRawSync(raw));
const docEntry=entries.find(e=>e.name==='word/document.xml');
const xml=new TextDecoder().decode(await L.extractEntry(bytes,docEntry,inflate));
const fields=L.detectFields(xml);
t('placeholder detected',fields.some(f=>f.type==='placeholder'&&f.key==='name'));
t('blank contractor',fields.some(f=>f.type==='blank'&&f.key==='contractor'));
t('blank permit',fields.some(f=>f.type==='blank'&&f.key==='permitNo'));
t('checks detected',fields.filter(f=>f.type==='check').length===2);
t('cell safety manager',fields.some(f=>f.type==='cell'&&f.key==='safetyManager'));
t('cell date',fields.some(f=>f.type==='cell'&&f.key==='date'));
const filled=L.autofill(fields,{name:'برج النور',contractor:'مقاول افتراضي',safetyManager:'مهندس افتراضي'},'2026-12-19');
t('autofill name',filled.find(f=>f.key==='name').value==='برج النور');
t('autofill date today',filled.find(f=>f.key==='date').value==='2026-12-19');
t('permit not invented',filled.find(f=>f.key==='permitNo').value==='');
const comp=L.completeness(filled);
t('completeness warns permit',!comp.ready&&comp.empty.some(x=>x.includes('التصريح')));
const values={};for(const f of filled)values[f.id]=f.value;
values[filled.find(f=>f.key==='permitNo').id]='PTW-101';
values[filled.filter(f=>f.type==='check')[0].id]=true;
const outXml=L.fillDocumentXml(xml,fields,values);
t('filled name in xml',outXml.includes('برج النور')&&!outXml.includes('{{'));
t('filled contractor',outXml.includes('مقاول افتراضي'));
t('checkbox ticked once',(outXml.match(/☑/g)||[]).length===1&&(outXml.match(/☐/g)||[]).length===1);
t('cell filled',outXml.includes('مهندس افتراضي')&&outXml.includes('2026-12-19'));
t('title untouched',outXml.includes('تصريح عمل — شركة المهندس الثابت'));
// rebuild docx, other parts byte-identical
const parts=[];
for(const e of entries)parts.push({name:e.name,data:e.name==='word/document.xml'?new TextEncoder().encode(outXml):await L.extractEntry(bytes,e,inflate)});
const rebuilt=L.buildStoredZip(parts);
/* rebuilt kept in memory in app tests */
const re=L.listEntries(rebuilt);
t('rebuilt entries',re.length===entries.length);
const reXml=new TextDecoder().decode(await L.extractEntry(rebuilt,re.find(e=>e.name==='word/document.xml'),inflate));
t('rebuilt xml filled',reXml.includes('PTW-101'));
// split-run placeholder fallback
const split='<w:p><w:r><w:t>{{اسم </w:t></w:r><w:r><w:t>المشروع}}</w:t></w:r></w:p>';
const sf=L.detectFields(split);
t('split placeholder detected',sf.length===1&&sf[0].key==='name');
t('split placeholder filled',L.fillDocumentXml(split,sf,{[sf[0].id]:'برج س'}).includes('برج س'));
// xml escaping
const escXml='<w:p><w:r><w:t>{{الشركة}}</w:t></w:r></w:p>';
const ef=L.detectFields(escXml);
t('escaping',L.fillDocumentXml(escXml,ef,{[ef[0].id]:'A&B <x>'}).includes('A&amp;B &lt;x&gt;'));
// demo protection
t('demo template limit',L.canAddTemplate(0,false)&&!L.canAddTemplate(1,false)&&L.canAddTemplate(9,true));
t('basic form limit 5, pro/consultant unlimited',L.BASIC_TEMPLATES===5&&L.canAddTemplate(4,'basic')&&!L.canAddTemplate(5,'basic')&&!L.canAddTemplate(9,'basic')&&L.canAddTemplate(99,'pro')&&L.canAddTemplate(99,'consultant')&&L.templateLimit('basic')===5&&L.templateLimit('pro')===null);
t('demo fill limit; basic/pro fills clean unlimited',L.canFill(2,false)&&!L.canFill(3,false)&&L.canFill(99,true)&&L.canFill(99,'basic')&&L.canFill(99,'consultant'));
t('demo stamp in report',L.reportText('نموذج',filled,{demo:true}).includes(L.DEMO_STAMP));
t('paid no stamp',!L.reportText('نموذج',filled,{}).includes(L.DEMO_STAMP));

// demo stamp inside exported document
const stamped=L.stampDocumentXml('<w:document><w:body><w:p><w:r><w:t>X</w:t></w:r></w:p><w:sectPr/></w:body></w:document>');
t('stamp before sectPr',stamped.includes(L.DEMO_STAMP)&&stamped.indexOf(L.DEMO_STAMP)<stamped.indexOf('<w:sectPr'));
t('stamp custom text',L.stampDocumentXml('<w:body></w:body>','Demo version — HSEye Demo').includes('Demo version'));
// integration wiring
const read=f=>fs.readFileSync(new URL('./'+f,import.meta.url),'utf8');
const idx=read('index.html'),mods=read('modules.js'),sw=read('sw.js'),sales=read('sales/features/index.html')+read('sales/en/features/index.html'),ui=read('own-form.js');
t('index loads logic+ui',idx.includes('own-form-logic.js')&&idx.includes('own-form.js'));
t('modules mounts own form',mods.includes('HSEyeOwnFormUI'));
t('sw precaches own form v14',sw.includes('v58-1-intl-forms-dashboard-camera')&&sw.includes('./own-form.js')&&sw.includes('./own-form-logic.js'));
t('sales own-form ar+en',sales.includes('مستندات قابلة للملء')&&sales.includes('Fillable documents'));
t('prices unchanged',read('sales/pricing/index.html').includes('1,499')&&read('sales/pricing/index.html').includes('249')&&read('sales/pricing/index.html').includes('69'));
t('ui demo caps wired',ui.includes('canAddTemplate')&&ui.includes('canFill')&&ui.includes('stampDocumentXml'));
t('ui file stays on device',ui.includes('indexedDB')&&!ui.includes('fetch('));

t('intl completeness report wired',ui.includes('completenessSpec')&&ui.includes('ofIntlShow')&&
 ui.includes('HSEyeIntlForms')&&ui.includes('printDesigned')&&ui.includes('wordBytes')&&ui.includes('excelBytes'));
t('intl completeness from visible fields, empty never invented',
 ui.includes('collectValues()')&&ui.includes('F.completeness(fields)'));
console.log(`own-form: ${pass}/${pass+fail} passed`);
process.exit(fail?1:0);
