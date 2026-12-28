import {createRequire} from 'module';const require=createRequire(import.meta.url);
const D=require('./photo-draft-logic.js');const HR=require('./hazard-reference-logic.js');
let pass=0,fail=0;const ok=(c,n)=>{if(c){pass++;}else{fail++;console.log('FAIL',n);}};
ok(D.SOURCES.length===5,'five source badges');
ok(!D.buildDraft({capturedAt:'2026-12-25T10:00'}).ok,'hazard type required');
ok(!D.buildDraft({hazardType:'missing-ppe'}).ok,'captured at required');
const row=HR.suggest('missing-ppe','SA').row;
const r=D.buildDraft({hazardType:'missing-ppe',country:'SA',capturedAt:'2026-12-25T10:00',
 location:'Zone A',locationSource:'photo',evidence:'f.jpg',
 dictation:'Worker without helmet near the mixer.',due:'2026-12-26',refRow:row,
 previous:[{hazardType:'missing-ppe',title:'Prev title',location:'Zone A',severity:'high',
  owner:'Prev supervisor',correctiveAction:'Stop work, issue helmet, brief crew.'}],lang:'en'});
ok(r.ok&&r.draft.status==='draft'&&r.draft.fields.length===10,'draft built 10 fields');
const f=k=>r.draft.fields.find(x=>x.key===k);
ok(f('capturedAt').source==='photo-meta'&&f('location').source==='photo-meta','photo meta badges');
ok(f('title').source==='hazard-reference'&&f('reference').value.includes('Article'),'hazard reference badges');
ok(f('description').source==='dictation','dictation badge');
ok(f('correctiveAction').source==='previous'&&f('owner').source==='previous'&&f('severity').source==='previous','previous badges');
ok(f('due').source==='engineer'&&f('engineerNote').source==='engineer','engineer badges');
ok(r.draft.fields.every(x=>x.status==='pending'),'all pending at birth');
ok(!D.canApprove(r.draft).ok,'cannot approve with pending fields');
let d=r.draft;
ok(!D.decideField(d,'engineerNote','confirm',{}).ok,'empty field cannot confirm');
ok(!D.decideField(d,'title','reject',{}).ok,'reject needs reason');
ok(!D.decideField(d,'title','reject',{reason:'other'}).ok,'other needs note');
ok(!D.decideField(d,'title','edit',{value:'  '}).ok,'edit needs value');
d=D.decideField(d,'description','edit',{value:'Worker without helmet by mixer 2.'}).draft;
const df=d.fields.find(x=>x.key==='description');
ok(df.status==='edited'&&df.source==='engineer'&&df.originalSource==='dictation','edit keeps original source');
d=D.decideField(d,'engineerNote','reject',{reason:'not-applicable'}).draft;
d.fields.filter(x=>x.status==='pending').forEach(x=>{d=D.decideField(d,x.key,'confirm',{}).draft;});
ok(D.progress(d).pending===0&&D.canApprove(d).ok,'all decided can approve');
ok(!D.approve(d,'').ok,'signature required');
const ap=D.approve(d,'Eng. Sample','2026-12-25T10:20');
ok(ap.ok&&ap.draft.status==='approved'&&ap.draft.signedBy==='Eng. Sample','approved signed');
ok(!D.decideField(ap.draft,'title','confirm',{}).ok,'approved draft locked');
/* required field rejected blocks approval */
let d2=D.buildDraft({hazardType:'missing-ppe',capturedAt:'2026-12-25T11:00',location:'Zone B',
 dictation:'No vest.',due:'2026-12-27',refRow:row,previous:[],lang:'en'}).draft;
d2.fields.forEach(x=>{const dec=x.key==='title'
 ?D.decideField(d2,x.key,'reject',{reason:'not-accurate'})
 :x.value?D.decideField(d2,x.key,'confirm',{})
 :D.decideField(d2,x.key,'reject',{reason:'not-applicable'});
 if(dec.ok)d2=dec.draft;});
ok(!D.canApprove(d2).ok&&D.canApprove(d2).key==='title','required rejected blocks');
/* no reference: honest, still draftable */
const nr=D.buildDraft({hazardType:'unknown-type',capturedAt:'2026-12-25T12:00',
 location:'Zone C',dictation:'Something odd.',due:'2026-12-28',refRow:null,previous:[],lang:'en'});
ok(nr.ok&&nr.draft.fields.find(x=>x.key==='reference').value.includes('No verified reference'),'no reference honest');
ok(nr.draft.fields.find(x=>x.key==='title').source==='engineer','no ref title is engineer');
/* similarity ranking */
const sim=D.similar([{hazardType:'missing-ppe',location:'Zone A'},
 {hazardType:'noise-vibration',location:'Zone A'},{hazardType:'missing-ppe',location:'Elsewhere'}],
 'missing-ppe','Zone A');
ok(sim.length===3&&sim[0].location==='Zone A'&&sim[0].hazardType==='missing-ppe','similar ranked');
/* accuracy register */
const a=D.accuracy([ap.draft,d2]);
ok(a.confirmed>0&&a.edited===1&&a.rejected>=2&&a.acceptRate!=null,'accuracy counts');
ok(a.bySource['dictation'].edited===1&&a.bySource['hazard-reference'].rejected===1,'accuracy by source');
ok(D.canSave(9,false)&&!D.canSave(10,false)&&D.canSave(99,true),'demo limit');
ok(D.SAMPLE[0].status==='approved'&&D.SAMPLE[0].sample,'sample approved');
const ar=D.reportText([ap.draft],{demo:true,lang:'ar'});
ok(ar.includes('موسومة بمصدرها')&&ar.includes('نسخة تجريبية')&&ar.includes('ليست ذكاء اصطناعيًا'),'ar report honest stamped');
const en=D.reportText(D.SAMPLE,{demo:true,lang:'en'});
ok(en.includes('every field tagged')&&en.includes('HSEye Demo')&&en.includes('not artificial intelligence'),'en report honest');
ok(!/[؀-ۿ]/.test(en),'en report zero Arabic');
console.log(`PHOTO-DRAFT ${pass}/${pass+fail}`);process.exit(fail?1:0);
