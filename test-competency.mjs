import {createRequire} from 'module';const require=createRequire(import.meta.url);
const C=require('./competency-logic.js');let pass=0,fail=0;
const eq=(n,a,b)=>{if(JSON.stringify(a)===JSON.stringify(b)){pass++;console.log('✓',n)}else{fail++;console.log('✗',n,a,'≠',b)}};
const T='2026-12-22';
const mk=(date,extra={})=>({person:'أحمد',task:'height',date,evidence:'H-1',supervisor:'مشرف',...extra});
let list=[mk('2026-03-10'),mk('2026-06-15'),mk('2026-09-20'),mk('2026-12-01')];
let s=C.status(list,'أحمد','height',4,T);
eq('4 counted',s.count,4);eq('qualified',s.qualified,true);eq('missing 0',s.missing,0);
eq('last',s.last,'2026-12-01');eq('next expiry oldest+365',s.nextExpiry,'2027-03-10');
eq('level green (expiry>60d)',s.level,'green');
s=C.status(list.slice(0,3),'أحمد','height',4,T);
eq('3/4 not qualified',s.qualified,false);eq('missing 1 amber',s.level,'amber');
s=C.status(list.slice(0,1),'أحمد','height',4,T);
eq('1/4 red',s.level,'red');
// rolling window: exactly 365 days old drops out, 364 stays
eq('365d old excluded',C.status([mk('2025-12-22')],'أحمد','height',1,T).count,0);
eq('364d old counted',C.status([mk('2025-12-23')],'أحمد','height',1,T).count,1);
// qualified but expiry within 60 days -> amber
s=C.status([mk('2026-01-15'),mk('2026-12-01')],'أحمد','height',2,T);
eq('expiry soon amber',s.level,'amber');eq('still qualified',s.qualified,true);
// validation gates
eq('future rejected',C.validate(mk('2026-12-23'),T).ok,false);
eq('no evidence rejected',C.validate(mk('2026-12-01',{evidence:' '}),T).ok,false);
eq('no supervisor rejected',C.validate(mk('2026-12-01',{supervisor:''}),T).ok,false);
eq('self-sign rejected',C.validate(mk('2026-12-01',{supervisor:'أحمد'}),T).ok,false);
eq('bad task rejected',C.validate(mk('2026-12-01',{task:'x'}),T).ok,false);
eq('bad date rejected',C.validate(mk('01/12/2026'),T).ok,false);
// invalid rows never counted
eq('invalid not counted',C.status([mk('2026-12-01',{evidence:''})],'أحمد','height',1,T).count,0);
// other person/task isolation
eq('isolation',C.status([...list,mk('2026-12-05',{person:'سارة'})],'أحمد','height',4,T).count,4);
// summary sorting red first + company-set required
const rows=C.summary([...list,{person:'سارة',task:'loto',date:'2026-11-05',evidence:'L-1',supervisor:'مشرف'}],{height:4,loto:4},T);
eq('summary 2 rows',rows.length,2);eq('red first',rows[0].person,'سارة');
// demo protection
eq('demo limit',C.canSave(10,false),false);eq('paid unlimited',C.canSave(99,true),true);
const rep=C.reportText(list,{demo:true,today:T,requiredByTask:{height:4}});
eq('report demo stamp',rep.includes(C.DEMO_STAMP),true);
eq('report honesty no regulatory claim',rep.includes('لا ندّعي رقمًا تنظيميًا'),true);
eq('report qualified',rep.includes('مؤهل'),true);
eq('table BOM+header',C.tableText(list,{height:4},'ar',T).startsWith('\ufeff"الشخص"'),true);
const en=C.reportText(C.SAMPLE,{demo:true,lang:'en',today:T});
eq('EN report no Arabic',/[\u0600-\u06FF]/.test(en),false);
eq('EN table header',C.tableText(list,{height:4},'en',T).startsWith('\ufeff"Person"'),true);
eq('EN demo stamp',en.includes('HSEye Demo'),true);
eq('5 critical tasks',C.TASKS.length,5);
console.log(`\n${pass}/${pass+fail}`);process.exit(fail?1:0);
