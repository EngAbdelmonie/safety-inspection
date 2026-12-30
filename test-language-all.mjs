/* Language purity regression (owner order 2026-12-29: whole program,
   Arabic full / English full, zero mixing — not home page only).
   Browser audit of all 84 menu items lives in
   ~/workspace/safety_tool_dev/lang-all-2026-12-29/audit2.mjs;
   this file locks the root causes it found. */
import {readFileSync} from 'node:fs';
import {createRequire} from 'node:module';
const require=createRequire(import.meta.url);
let pass=0,fail=0;
const ok=(c,m)=>{if(c){pass++;console.log('PASS',m);}else{fail++;console.log('FAIL',m);}};
const read=f=>readFileSync(new URL('./'+f,import.meta.url),'utf8');

/* 1) Saved language choice beats ?lang= link param in every unit that
      detects language, so pressing عربي/EN switches the whole program. */
for(const f of ['capa-board.js','change-gate.js','known-defect.js','outside-hoarding.js','risk-assessment.js','phase-zero.js','modules.js']){
  const s=read(f);
  ok(s.includes("const saved=localStorage.getItem('safety-inspection-lang')"),f+' saved lang first');
  ok(!/get\('lang'\);if\(q==='en'\|\|q==='ar'\)return q;\}catch\(e\)\{\}\s*return localStorage/.test(s),f+' query no longer wins');
}
/* 2) Excel buttons relabel on switch; aria labels follow language. */
ok(read('excel-export.js').includes("addEventListener('click',()=>setTimeout(mount,60))"),'excel buttons relabel on lang switch');
const idx=read('index.html');
ok(idx.includes("aria-label',lang==='ar'?'اللغة':'Language'"),'lang toggle aria localized');
ok(idx.includes("aria-label',lang==='ar'?'المزيد':'More'"),'more button aria localized');
ok(read('dashboard.js').includes("lang()==='en'?'Dashboard':'لوحة المتابعة'"),'dashboard aria localized');
/* 3) CAPA enum values + country codes display in UI language. */
const capa=read('capa-board.js');
ok(capa.includes('lbl(C.SOURCES,a.source)')&&capa.includes("ar:'مغلق'")&&capa.includes("ar:'بانتظار التحقق'"),'capa enums localized');
ok(read('extras.js').includes("WORLD:'العالم'"),'country codes localized');
/* 4) Sample data follows UI language (photo draft + helmet + risk current). */
const PD=require('./photo-draft-logic.js');
const arDraft=PD.sampleFor('ar')[0],enDraft=PD.sampleFor('en')[0];
const vals=d=>d.fields.filter(f=>f.key!=='severity').map(f=>f.value).join(' '); /* severity enum displays localized */
ok(!/[A-Za-z]{3,}/.test(vals(arDraft).replace(/https?:\/\/\S+/g,'')),'photo sample Arabic has no English sentences');
ok(!/[\u0600-\u06FF]/.test(vals(enDraft)),'photo sample English has no Arabic');
const HP=require('./helmet-ppe-logic.js');
ok(HP.sampleFor('ar').list.every(s=>!/Sample/.test(s.location+s.owner+s.decider)),'helmet sample Arabic localized');
ok(HP.sampleFor('ar').codes[0].name==='عامل افتراضي','helmet sample code name Arabic');
ok(read('risk-assessment.js').includes('store.current.sample)store.current='),'risk sample current swaps on lang change');
/* 5) Arabic titles carry no English sentences. */
ok(!read('extras-logic.js').includes("title:'Hazard Communication"),'refs Arabic title localized');
ok(!read('modules-logic.js').includes('اجتماع سلامة قصير Toolbox Talk'),'E7 Arabic title localized');
ok(read('sw.js').includes('safety-inspection-v76-documents-country-patterns'),'cache v76-documents-country-patterns');
console.log(`\n${pass} PASS, ${fail} FAIL`);
process.exit(fail?1:0);
