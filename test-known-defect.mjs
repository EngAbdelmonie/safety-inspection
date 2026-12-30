import {createRequire} from 'module';
const require=createRequire(import.meta.url);
const D=require('./known-defect-logic.js');
let pass=0,fail=0;const ok=(c,n)=>{c?pass++:(fail++,console.log('FAIL',n));};
const base={title:'Grate clips missing',location:'Tank walkway',severity:'high',
 isolationType:'barrier',isolationRef:'iso.jpg',owner:'Maintenance',
 discoveredAt:'2026-12-01',repairDate:'2026-12-05'};
ok(D.createDefect(base).ok,'valid defect saves');
for(const k of['title','location','isolationRef','owner','repairDate','discoveredAt']){
 const o={...base};delete o[k];ok(!D.createDefect(o).ok,'missing '+k+' blocked');}
ok(!D.createDefect({...base,severity:'x'}).ok,'bad severity blocked');
ok(!D.createDefect({...base,isolationType:'x'}).ok,'bad isolation blocked');
ok(!D.createDefect({...base,repairDate:'2026-11-01'}).ok,'repair before discovery blocked');
const d=D.createDefect(base).defect;
ok(D.ageDays(d,'2026-12-13')===12,'age clock 12d');
ok(D.overdueDays(d,'2026-12-13')===8,'overdue 8d');
ok(D.escalation(d,'2026-12-01')==='owner','day0 owner');
ok(D.escalation({...d,severity:'medium',repairDate:'2026-12-20'},'2026-12-05')==='supervisor','medium age>3 supervisor');
ok(D.escalation(d,'2026-12-13')==='pm','old high overdue pm');
ok(D.escalation({...d,severity:'low',repairDate:'2026-12-20'},'2026-12-05')==='owner','low young owner');
ok(D.escalation({...d,severity:'low',repairDate:'2026-12-03'},'2026-12-05')==='supervisor','overdue bumps supervisor');
let r=D.closeDefect(d,{repairer:'Ali',verifier:'Sara',verification:'pass'});
ok(!r.ok,'close without after evidence blocked');
r=D.closeDefect(d,{afterRef:'after.jpg',repairer:'Ali',verifier:'ali',verification:'pass'});
ok(!r.ok&&r.error==='verifier-must-differ-from-repairer','verifier=repairer blocked');
r=D.closeDefect(d,{afterRef:'after.jpg',repairer:'Ali',verifier:'Sara',verification:'fail',at:'2026-12-13'});
ok(r.ok&&r.reopened&&r.defect.status==='open'&&r.defect.reopenCount===1,'failed verification reopens');
ok(D.escalation(r.defect,'2026-12-13')==='pm','reopened stays escalated');
r=D.closeDefect(r.defect,{afterRef:'after2.jpg',repairer:'Ali',verifier:'Sara',verification:'pass',at:'2026-12-14'});
ok(r.ok&&r.defect.status==='closed'&&r.defect.verifier==='Sara','verified closure');
ok(!D.closeDefect(r.defect,{afterRef:'x',repairer:'A',verifier:'B',verification:'pass'}).ok,'double close blocked');
const s=D.sample('2026-12-26T00:00:00Z');
ok(s.length===2&&s.every(x=>x.sample),'samples marked');
const b=D.dashboard(s,'2026-12-26');
ok(b.unisolated===0,'unisolated zero by construction');
ok(b.oldestAge===12&&b.byLevel.pm===1,'dashboard oldest/pm');
ok(b.oldest5.length===2&&b.oldest5[0].age===12,'oldest5 sorted');
ok(D.canSave(9,false)&&!D.canSave(10,false)&&D.canSave(50,true),'demo limit 10');
const ar=D.weeklyText(s,{demo:true,lang:'ar',now:'2026-12-26'});
ok(ar.includes('بلا عزل: 0')&&ar.includes('أقدم 5')&&ar.includes('HSEye Demo'),'arabic weekly stamped');
const en=D.weeklyText(D.sample('2026-12-26T00:00:00Z','en'),{demo:true,lang:'en',now:'2026-12-26'});
/* sample titles are user data; check template lines carry no Arabic beyond data */
ok(!/[\u0600-\u06FF]/.test(en),'english weekly zero arabic incl samples');
const tableEn=D.tableText(D.sample('2026-12-26T00:00:00Z','en'),{demo:true,lang:'en',now:'2026-12-26'});
ok(tableEn.includes('"Title"')&&tableEn.includes('HSEye Demo'),'english table stamped');
const tableAr=D.tableText(s,{lang:'ar',now:'2026-12-26'});
ok(tableAr.includes('العيب'),'arabic table');
console.log(`known-defect: ${pass} pass, ${fail} fail`);
process.exit(fail?1:0);
