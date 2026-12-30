/* HSEye interactive lessons — framework + lesson 1 hazard vs risk.
   Owner approval 2026-12-31: lessons INSIDE HSEye in this look.
   Original content; catalogue is extensible: add a LESSONS entry and a
   renderer keyed by its id in lessons.js. No deletion of existing tools. */
(function(root,factory){const api=factory();if(typeof module!=='undefined'&&module.exports)module.exports=api;else root.HSEyeLessons=api;})(typeof self!=='undefined'?self:this,function(){
'use strict';
const LESSONS=[
 {id:'hazard-risk',icon:'⚠️',minutes:5,
  title:{ar:'الخطر والمخاطرة',en:'Hazard vs Risk'},
  desc:{ar:'الفرق في جملة، سيناريو حفرة مفتوحة، قيّم الاحتمال والشدة، طبّق التحكم وشاهد المتبقية، واختبر نفسك.',
        en:'The difference in one line, an open-excavation scenario, rate likelihood and severity, apply controls and watch residual risk, then test yourself.'},
  services:['camera','risk','actions']}
];
function clamp15(n){n=Math.round(Number(n)||1);return Math.min(5,Math.max(1,n));}
function score(l,s){l=clamp15(l);s=clamp15(s);const v=l*s;return{likelihood:l,severity:s,value:v,percent:Math.round(v/25*100),band:v>=15?'high':v>=8?'medium':'low'};}
const CONTROLS={barrier:{dl:-2,ds:0},shoring:{dl:-1,ds:-2},spoil:{dl:-1,ds:0},access:{dl:-1,ds:-1},inspect:{dl:-1,ds:0},ppe:{dl:0,ds:-1}};
function residual(l,s,chosen){let dl=0,ds=0;(chosen||[]).forEach(c=>{if(CONTROLS[c]){dl+=CONTROLS[c].dl;ds+=CONTROLS[c].ds;}});return score(clamp15(l)+dl,clamp15(s)+ds);}
const HAZARDS=[
 {id:'collapse',right:true,text:{ar:'انهيار جوانب الحفرة على من في القاع',en:'Excavation walls collapsing onto people at the bottom'}},
 {id:'fallin',right:true,text:{ar:'سقوط شخص أو معدة داخل الحفرة',en:'A person or equipment falling into the excavation'}},
 {id:'spoil',right:true,text:{ar:'انزلاق التراب المكدّس عند الحافة إلى الداخل',en:'Piled soil at the edge sliding back in'}},
 {id:'noise',right:false,text:{ar:'ضوضاء المكاتب البعيدة عن الموقع',en:'Office noise far from the site'}}
];
function hazardsPicked(picked){const right=HAZARDS.filter(h=>h.right).map(h=>h.id);const p=picked||[];
 return{found:right.filter(r=>p.includes(r)).length,total:right.length,
  wrong:p.some(x=>!right.includes(x)),complete:right.every(r=>p.includes(r))&&!p.some(x=>!right.includes(x))};}
const CONTROL_ITEMS=[
 {id:'barrier',text:{ar:'حاجز صلب حول الحفرة مع لافتات',en:'Solid barrier around the excavation with signs'}},
 {id:'shoring',text:{ar:'تدعيم أو ميل جوانب الحفرة بتصميم مختص',en:'Shoring or sloping the walls to a competent design'}},
 {id:'spoil',text:{ar:'إبعاد التراب المحفور عن الحافة',en:'Moving dug soil away from the edge'}},
 {id:'access',text:{ar:'سلم أو منحدر آمن للنزول والصعود',en:'Safe ladder or ramp in and out'}},
 {id:'inspect',text:{ar:'فحص مختص قبل كل وردية وبعد المطر',en:'Competent inspection each shift and after rain'}},
 {id:'ppe',text:{ar:'خوذة وحذاء سلامة فقط',en:'Helmet and safety boots only'}}
];
const QUIZ=[
 {id:'q1',correct:'b',q:{ar:'ما الخطر في السيناريو؟',en:'What is the hazard in the scenario?'},
  options:[{id:'a',text:{ar:'احتمال الإصابة',en:'The chance of injury'}},{id:'b',text:{ar:'الحفرة المفتوحة وجوانبها غير المدعومة',en:'The open excavation and its unsupported walls'}},{id:'c',text:{ar:'تقرير التفتيش',en:'The inspection report'}}]},
 {id:'q2',correct:'a',q:{ar:'المخاطرة تُحسب من…',en:'Risk is worked out from…'},
  options:[{id:'a',text:{ar:'الاحتمال × الشدة',en:'Likelihood × severity'}},{id:'b',text:{ar:'عدد العمال فقط',en:'Headcount only'}},{id:'c',text:{ar:'سعر المعدة',en:'Equipment price'}}]},
 {id:'q3',correct:'c',q:{ar:'أقوى تحكم قبل النزول للحفرة؟',en:'The strongest control before entering?'},
  options:[{id:'a',text:{ar:'خوذة فقط',en:'Helmet only'}},{id:'b',text:{ar:'لافتة صغيرة',en:'A small sign'}},{id:'c',text:{ar:'تدعيم أو ميل الجوانب وحاجز حولها',en:'Shoring or sloping plus a barrier'}}]},
 {id:'q4',correct:'b',q:{ar:'بعد تطبيق التحكم، المخاطرة المتبقية…',en:'After controls, residual risk…'},
  options:[{id:'a',text:{ar:'تختفي دائمًا تمامًا',en:'Always vanishes completely'}},{id:'b',text:{ar:'تنخفض لكنها تُراجع وتُتابع حتى الإغلاق',en:'Falls but is reviewed and followed to closure'}},{id:'c',text:{ar:'لا تُسجل',en:'Is never recorded'}}]},
 {id:'q5',correct:'a',q:{ar:'أول خطوة عملية في عين السلامة؟',en:'First practical step in HSEye?'},
  options:[{id:'a',text:{ar:'تصوير الخطر وتوثيقه بالمسؤول والموعد',en:'Photograph and document the hazard with owner and due date'}},{id:'b',text:{ar:'حذف الملاحظة',en:'Delete the observation'}},{id:'c',text:{ar:'انتظار حادث',en:'Wait for an accident'}}]}
];
function grade(answers){let ok=0;const detail=QUIZ.map(q=>{const good=(answers||{})[q.id]===q.correct;if(good)ok++;return{id:q.id,correct:good};});
 return{score:ok,total:QUIZ.length,pass:ok>=4,detail};}
return{LESSONS,clamp15,score,residual,hazardsPicked,grade,CONTROLS,HAZARDS,CONTROL_ITEMS,QUIZ};
});
