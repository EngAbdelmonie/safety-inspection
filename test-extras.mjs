import {createRequire} from 'module';
import {readFileSync} from 'node:fs';
const X=createRequire(import.meta.url)('./extras-logic.js');
let pass=0,fail=0;const ok=(c,n)=>{c?pass++:(fail++,console.log('FAIL',n));};
const today='2026-12-16',W=X.SAMPLE_WORKERS;
// hard gate
ok(!X.checkPermit([W[0],W[1]],'hot',today,'ar').issuable,'hot blocked expired fire-watch');
ok(X.checkPermit([W[1]],'hot',today,'ar').issuable,'hot ok valid worker');
ok(!X.checkPermit([W[3]],'height',today,'en').issuable,'height blocked expired medical');
ok(X.checkPermit([W[2]],'confined',today,'ar').issuable,'confined issuable with warning');
ok(X.checkPermit([W[2]],'confined',today,'ar').results[0].warnings.length>0,'expiring warning');
ok(!X.checkPermit([],'general',today,'ar').issuable,'empty team not issuable');
ok(!X.checkWorkerForPermit({name:'x',medical:null,certs:[]},'general',today,'en').allowed,'no docs blocked');
ok(X.expiryAlerts(W,today,'ar').some(a=>a.days<0),'alerts include expired');
// chemicals
ok(X.chemicalStatus(X.SAMPLE_CHEMICALS[2],today,'ar').code==='missing','missing SDS');
ok(X.chemicalStatus(X.SAMPLE_CHEMICALS[1],today,'en').code==='due-soon','sds due soon');
ok(X.chemicalStatus(X.SAMPLE_CHEMICALS[0],today,'ar').code==='ok','sds ok');
// QR
const db={chemicals:X.SAMPLE_CHEMICALS,equipment:X.SAMPLE_EQUIPMENT,workers:W,references:X.REFERENCES,cards:[]};
ok(X.resolveQr('https://engabdelmonie.github.io/safety-inspection/#chemical/CHEM-001',db,'ar').found,'qr chem link');
ok(X.resolveQr('EQ-102',db,'en').type==='equipment','qr equipment code');
ok(X.resolveQr('W-001',db,'ar').type==='worker','qr worker');
ok(!X.resolveQr('CHEM-999',db,'ar').found,'unknown code not invented');
ok(X.parseQr('https://example.com/x','en').type==='external-url','external warned');
ok(!X.resolveQr('garbage!!',db,'ar').found,'garbage unknown');
// smart camera matching
ok(X.matchChemicalFromLabel('تنر تخفيف',X.SAMPLE_CHEMICALS,'ar').found,'label match ar');
ok(X.matchChemicalFromLabel('acrylic paint',X.SAMPLE_CHEMICALS,'en').found,'label match en');
ok(!X.matchChemicalFromLabel('مادة غريبة تماما',X.SAMPLE_CHEMICALS,'ar').found,'unknown substance');
ok(X.matchChemicalFromLabel('مذيب تنظيف فرش',X.SAMPLE_CHEMICALS,'ar').sds.ref===null,'no SDS flagged');
ok(!X.matchChemicalFromLabel('',X.SAMPLE_CHEMICALS,'en').found,'empty label unknown');
// references + feed integrity
ok(X.searchReferences('249',X.REFERENCES)[0].id==='REF-EG-LABOUR','search 249');
ok(X.searchReferences('sds',X.REFERENCES).length>0,'search sds');
for(const r of[...X.REFERENCES,...X.FEED]){
 ok(/^https:\/\//.test(r.url)&&!isNaN(Date.parse(r.date))&&r.titleEn&&r.lessonEn,'source+date+en '+r.id);}
ok(X.filterFeed(X.FEED,{category:'incident'}).length===2,'feed incidents');
ok(X.feedFreshness(X.FEED,today,'ar').stale===false,'feed fresh');
// EN purity of generated strings
const enStrings=[X.checkPermit([W[0]],'hot',today,'en').decision,
 ...X.checkPermit([W[0]],'hot',today,'en').results[0].reasons,
 X.chemicalStatus(X.SAMPLE_CHEMICALS[2],today,'en').label,
 X.matchChemicalFromLabel('',X.SAMPLE_CHEMICALS,'en').msg].join(' ');
ok(!/[\u0600-\u06FF]/.test(enStrings),'EN strings zero Arabic');

// expanded reference library (primary/official sources)
ok(X.REFERENCES.length>=19,'references expanded >=19, got '+X.REFERENCES.length);
ok(new Set(X.REFERENCES.map(r=>r.id)).size===X.REFERENCES.length,'reference ids unique');
ok(X.REFERENCES.every(r=>r.code&&r.codeEn&&r.source&&r.keywords&&r.keywords.length),'every reference code+source+keywords');
for(const [q,id] of [['45001','REF-ISO-45001'],['loto','REF-OSHA-LOTO'],['سقاله','REF-OSHA-SCAFFOLD'],
 ['ghs','REF-UN-GHS'],['هيئة الخبراء','REF-SA-BOE'],['1926.652','REF-OSHA-EXCAVATION']])
 ok(X.searchReferences(q,X.REFERENCES).some(r=>r.id===id),'search finds '+id+' via '+q);
// international-form button on every extras tool, from visible data
const xjs=readFileSync(new URL('./extras.js',import.meta.url),'utf8');
for(const pre of ['passport','chem','qr','refs','news'])
 ok(xjs.includes("intlRowHTML('"+pre+"')")&&xjs.includes("wireIntl('"+pre+"'"),'intl form wired: '+pre);
ok(xjs.includes('HSEyeIntlForms')&&xjs.includes('printDesigned')&&xjs.includes('wordBytes')&&xjs.includes('excelBytes'),
 'intl print/Word/Excel via HSEyeIntlForms');
ok(xjs.includes('lastGate')&&xjs.includes('currentRefs')&&xjs.includes('currentFeed')&&xjs.includes('lastQr'),
 'intl specs read visible state (gate/refs/feed/qr)');
console.log(`extras: ${pass} PASS, ${fail} FAIL`);process.exit(fail?1:0);
