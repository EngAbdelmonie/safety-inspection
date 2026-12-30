import assert from 'node:assert';import fs from 'node:fs';import path from 'node:path';
/* Owner rule 2026-12-30: file outputs are Excel (.xlsx), PDF (print) and
   Word (.docx) only. No delimited-text downloads anywhere in app or sales. */
let n=0;const ok=(c,m)=>{assert(c,m);n++;console.log('PASS',m);};
const root=new URL('.',import.meta.url).pathname;
const banned=new RegExp('\\b'+['c','s','v'].join('')+'\\b','i');
const files=[];
for(const name of fs.readdirSync(root))if(/\.(js|html)$/.test(name))files.push(name);
const walk=d=>{for(const e of fs.readdirSync(path.join(root,d),{withFileTypes:true})){
 if(e.isDirectory())walk(path.join(d,e.name));
 else if(e.name.endsWith('.html'))files.push(path.join(d,e.name));}};
walk('sales');
let hits=[];
for(const f of files){
 const s=fs.readFileSync(path.join(root,f),'utf8')
  .replace(/[A-Za-z0-9+/=]{200,}/g,''); /* embedded images are not text */
 if(banned.test(s))hits.push(f);
 if(/\.xls['"]|ms-excel/.test(s))hits.push(f+':xls');
 const downloads=[...s.matchAll(/\.download\s*=\s*'([^']+)'|download\('([^']+)'|a\.download=name/g)]
  .map(m=>m[1]||m[2]).filter(Boolean);
 for(const d of downloads)if(!/\.(xlsx|docx|pdf|hseye-backup)$/.test(d))hits.push(f+':'+d);
}
ok(hits.length===0,'zero banned format in app+sales: '+hits.join(','));
const pz=fs.readFileSync(path.join(root,'phase-zero.js'),'utf8');
ok(pz.includes("accept=\".xlsx,")&&pz.includes('HSEye-actions-template.xlsx'),'Excel import accepts and templates .xlsx');
const risk=fs.readFileSync(path.join(root,'risk-assessment.js'),'utf8');
ok(risk.includes("download('hseye-risk-assessment.xlsx'"),'risk assessment exports .xlsx');
console.log('ALL PASS',n);
