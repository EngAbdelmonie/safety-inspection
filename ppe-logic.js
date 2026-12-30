/* HSEye PPE selector & checker — original local implementation 2026-12-23, NOT published.
   Shoes EN ISO 20345 categories + gloves EN 388/374/407 code reading.
   PPE is last resort after higher controls; selection by risk assessment.
   No claim replaces manufacturer instructions / engineer decision. Demo stamped. */
(function(root,factory){const api=factory();if(typeof module!=='undefined'&&module.exports)module.exports=api;else root.HSEyePPE=api;})(typeof self!=='undefined'?self:this,function(){
const DEMO_LIMIT=10,DEMO_STAMP='نسخة تجريبية — HSEye Demo';
const SHOE={
 SB:{ar:'مقدمة حماية أصابع أساسية فقط، بدون إضافات مضمونة',en:'Basic toe protection only, no guaranteed extras',props:[]},
 S1:{ar:'مقدمة حماية + منطقة كعب مغلقة + مضاد كهرباء ساكنة + امتصاص صدمة كعب',en:'Toe cap + closed heel + antistatic + heel energy absorption',props:['antistatic','heel']},
 S1P:{ar:'S1 + مقاومة اختراق نعل (معدنية)',en:'S1 + penetration-resistant sole (metallic)',props:['antistatic','heel','penetration']},
 S1PL:{ar:'S1 + مقاومة اختراق نعل غير معدنية',en:'S1 + non-metallic penetration resistance',props:['antistatic','heel','penetration']},
 S1PS:{ar:'S1 + مقاومة اختراق نعل غير معدنية (اختبار أشد)',en:'S1 + non-metallic penetration resistance (stricter test)',props:['antistatic','heel','penetration']},
 S2:{ar:'S1 + مقاومة اختراق ماء للجزء العلوي',en:'S1 + water-penetration-resistant upper',props:['antistatic','heel','waterUpper']},
 S3:{ar:'S2 + مقاومة اختراق نعل + نعل بنتوءات',en:'S2 + penetration resistance + cleated sole',props:['antistatic','heel','waterUpper','penetration','cleated']},
 S3L:{ar:'S3 بمقاومة اختراق غير معدنية',en:'S3 with non-metallic penetration resistance',props:['antistatic','heel','waterUpper','penetration','cleated']},
 S3S:{ar:'S3 بمقاومة اختراق غير معدنية أشد',en:'S3 with stricter non-metallic penetration resistance',props:['antistatic','heel','waterUpper','penetration','cleated']},
 S4:{ar:'حذاء مطاطي/بوليمر كامل + مضاد ساكنة + امتصاص كعب + مقاوم ماء',en:'All-rubber/polymeric + antistatic + heel absorption + waterproof',props:['antistatic','heel','waterproof']},
 S5:{ar:'S4 + مقاومة اختراق + نعل بنتوءات',en:'S4 + penetration resistance + cleated sole',props:['antistatic','heel','waterproof','penetration','cleated']},
 S5L:{ar:'S5 بمقاومة اختراق غير معدنية',en:'S5 with non-metallic penetration resistance',props:['antistatic','heel','waterproof','penetration','cleated']},
 S5S:{ar:'S5 بمقاومة اختراق غير معدنية أشد',en:'S5 with stricter non-metallic penetration resistance',props:['antistatic','heel','waterproof','penetration','cleated']},
 S6:{ar:'S2 + مقاومة ماء كاملة للجزء العلوي (غمر)',en:'S2 + fully water-resistant upper (immersion)',props:['antistatic','heel','waterUpper','waterproof']},
 S7:{ar:'S3 + مقاومة ماء كاملة للجزء العلوي (غمر)',en:'S3 + fully water-resistant upper (immersion)',props:['antistatic','heel','waterUpper','penetration','cleated','waterproof']},
 S7L:{ar:'S7 بمقاومة اختراق غير معدنية',en:'S7 with non-metallic penetration resistance',props:['antistatic','heel','waterUpper','penetration','cleated','waterproof']},
 S7S:{ar:'S7 بمقاومة اختراق غير معدنية أشد',en:'S7 with stricter non-metallic penetration resistance',props:['antistatic','heel','waterUpper','penetration','cleated','waterproof']}};
const SHOE_NEEDS=[
 {id:'penetration',ar:'مسامير/أجسام حادة على الأرض',en:'Nails/sharp objects on ground'},
 {id:'waterUpper',ar:'رطوبة/رذاذ ماء على الحذاء',en:'Wet/splash on upper'},
 {id:'waterproof',ar:'وقوف في ماء/غمر',en:'Standing in water/immersion'},
 {id:'antistatic',ar:'منطقة حساسة لكهرباء ساكنة',en:'Static-sensitive area'},
 {id:'cleated',ar:'أرض زلقة/طينية تحتاج نتوءات',en:'Slippery/muddy ground needing cleats'}];
function explainShoe(code){const c=String(code||'').trim().toUpperCase().replace(/\s+/g,'');
 const s=SHOE[c];if(!s)return{ok:false,code:c,error:'unknown'};
 return{ok:true,code:c,ar:s.ar,en:s.en,props:s.props.slice()};}
function shoeFit(code,needs){const e=explainShoe(code);if(!e.ok)return{ok:false,missing:['unknown'],level:'red'};
 const missing=(needs||[]).filter(n=>e.props.indexOf(n)<0);
 return{ok:!missing.length,missing,level:missing.length?'red':'green',code:e.code};}
const GLOVE_POS=[
 {ar:'مقاومة التآكل (0-4)',en:'Abrasion resistance (0-4)',max:4},
 {ar:'مقاومة القطع بالشفرة الدوارة (0-5)',en:'Circular-blade cut resistance (0-5)',max:5},
 {ar:'مقاومة التمزق (0-4)',en:'Tear resistance (0-4)',max:4},
 {ar:'مقاومة الثقب (0-4)',en:'Puncture resistance (0-4)',max:4},
 {ar:'مقاومة القطع المستقيم ISO حرف A-F',en:'ISO straight-blade cut letter A-F',letter:true},
 {ar:'حماية صدمة ظهر اليد P إن وُجدت',en:'Back-of-hand impact P if present',impact:true}];
function explainGlove(code){const c=String(code||'').trim().toUpperCase().replace(/\s+/g,'');
 if(!/^[0-9X]{4}([A-FX])?(P)?$/.test(c))return{ok:false,code:c,error:'format'};
 const rows=[];for(let i=0;i<4;i++){const v=c[i];
  rows.push({pos:i+1,ar:GLOVE_POS[i].ar,en:GLOVE_POS[i].en,value:v,
   note:v==='X'?'غير مختبر — لا تعتمد عليه':'tested level '+v,
   noteAr:v==='X'?'غير مختبر — لا تعتمد عليه':'مستوى مختبر '+v});}
 const letter=c[4]&&/[A-FX]/.test(c[4])?c[4]:null;
 if(letter)rows.push({pos:5,ar:GLOVE_POS[4].ar,en:GLOVE_POS[4].en,value:letter,
  noteAr:letter==='X'?'غير مختبر':'كلما تقدم الحرف زادت مقاومة القطع',note:letter==='X'?'Not tested':'Later letter = higher cut resistance'});
 const impact=c.endsWith('P');
 if(impact)rows.push({pos:6,ar:GLOVE_POS[5].ar,en:GLOVE_POS[5].en,value:'P',noteAr:'حماية صدمة مختبرة',note:'Tested impact protection'});
 return{ok:true,code:c,rows,impact,
  warnAr:'EN 388 ميكانيكي فقط: الكيميائي EN 374 والحرارة EN 407 مرتبطان بالمادة والزمن وتعليمات المصنع.',
  warnEn:'EN 388 is mechanical only: chemical EN 374 and heat EN 407 depend on substance, time and manufacturer instructions.'};}
const CHECKS=[
 {id:'label',ar:'العلامة/الكود مقروء ومطابق للمطلوب',en:'Marking/code readable and matches requirement'},
 {id:'damage',ar:'لا قطع/ثقب/تشقق/اهتراء ظاهر',en:'No visible cut/hole/crack/wear'},
 {id:'sole',ar:'النعل/الخامة سليمة ولا انفصال',en:'Sole/material intact, no separation'},
 {id:'fit',ar:'المقاس مناسب ولا يضغط ولا يفلت',en:'Fit correct, not tight or loose'},
 {id:'clean',ar:'نظيف وجاف من الداخل',en:'Clean and dry inside'},
 {id:'expiry',ar:'ضمن عمر الاستخدام وتعليمات المصنع',en:'Within service life and manufacturer instructions'}];
function checkVerdict(answers){const a=answers||{};
 const failed=CHECKS.filter(c=>a[c.id]===false).map(c=>c.id);
 const unanswered=CHECKS.filter(c=>a[c.id]!==true&&a[c.id]!==false).map(c=>c.id);
 if(failed.length)return{level:'red',verdict:'reject',failed,unanswered};
 if(unanswered.length)return{level:'amber',verdict:'incomplete',failed,unanswered};
 return{level:'green',verdict:'pass',failed,unanswered};}
function validate(r){const e=[];
 if(!r||!String(r.person||'').trim())e.push('اسم الشخص إلزامي');
 if(!r||['shoe','glove'].indexOf(r.kind)<0)e.push('النوع إلزامي');
 if(!r||!String(r.code||'').trim())e.push('الكود إلزامي');
 if(r&&r.kind==='shoe'&&!explainShoe(r.code).ok)e.push('كود حذاء غير معروف');
 if(r&&r.kind==='glove'&&!explainGlove(r.code).ok)e.push('كود قفاز EN 388 غير صحيح الشكل');
 if(!r||!String(r.decider||'').trim())e.push('اسم المهندس المقرر إلزامي');
 return{ok:!e.length,errors:e};}
function canSave(own,paid){return !!paid||own<DEMO_LIMIT;}
function reportText(list,opts){opts=opts||{};const en=opts.lang==='en';
 const L=[en?'PPE selector & checker — HSEye':'مختار وفاحص مهمات الوقاية — عين السلامة'];
 if(!list.length)L.push(en?'No checks yet.':'لا فحوص بعد.');
 for(const r of list){const v=checkVerdict(r.answers);
  const who=r.sample?(en?'Sample person':'شخص افتراضي'):r.person;const dec=r.sample?(en?'Sample engineer':r.decider):r.decider;
  L.push(en?('- '+who+' | '+(r.kind==='shoe'?'Shoe ':'Glove EN 388 ')+r.code+' | '+
    (v.verdict==='pass'?'PASS to wear':v.verdict==='reject'?'REJECT — replace before work':'INCOMPLETE check')+
    ' | decided by '+dec+(r.replaceBy?' | replace by '+r.replaceBy:''))
   :('— '+who+' | '+(r.kind==='shoe'?'حذاء ':'قفاز EN 388 ')+r.code+' | '+
    (v.verdict==='pass'?'يصلح للبس':v.verdict==='reject'?'مرفوض — استبدل قبل العمل':'فحص غير مكتمل')+
    ' | قرر: '+r.decider+(r.replaceBy?' | استبدال قبل '+r.replaceBy:'')));}
 L.push(en?'Honesty note: PPE is the last resort after higher controls and is chosen by risk assessment. Codes explain tested properties only; chemical/heat protection depends on substance, time and manufacturer instructions. This does not replace the engineer decision.'
  :'تنبيه صدق: مهمات الوقاية آخر وسيلة بعد الضوابط الأعلى وتُختار بتقييم مخاطر. الكود يشرح خصائص مختبرة فقط، والحماية الكيميائية/الحرارية مرتبطة بالمادة والزمن وتعليمات المصنع. هذا لا يغني عن قرار المهندس.');
 if(opts.demo)L.push(en?'HSEye Demo':DEMO_STAMP);return L.join('\n');}
function tableText(list,lang){const q=v=>'"'+String(v==null?'':v).replace(/"/g,'""').replace(/^([=+@-])/, "'$1")+'"';
 const head=lang==='en'?['Person','Type','Code','Verdict','Decided by','Replace by']:
  ['الشخص','النوع','الكود','النتيجة','قرر','استبدال قبل'];
 const rows=list.map(r=>{const v=checkVerdict(r.answers);
  return[r.sample?(lang==='en'?'Sample person':'شخص افتراضي'):r.person,
   lang==='en'?(r.kind==='shoe'?'Shoe':'Glove'):(r.kind==='shoe'?'حذاء':'قفاز'),
   r.code,v.verdict,r.sample?(lang==='en'?'Sample engineer':r.decider):r.decider,r.replaceBy||''].map(q).join(',');});
 return'\ufeff'+[head.map(q).join(',')].concat(rows).join('\r\n');}
const SAMPLE=[
 {person:'عامل افتراضي',kind:'shoe',code:'S3',decider:'مهندس افتراضي',sample:true,
  answers:{label:true,damage:true,sole:true,fit:true,clean:true,expiry:true}},
 {person:'عامل افتراضي',kind:'glove',code:'4543C',decider:'مهندس افتراضي',sample:true,replaceBy:'2026-12-30',
  answers:{label:true,damage:false,sole:true,fit:true,clean:true,expiry:true}}];
return{DEMO_LIMIT,DEMO_STAMP,SHOE,SHOE_NEEDS,explainShoe,shoeFit,GLOVE_POS,explainGlove,
 CHECKS,checkVerdict,validate,canSave,reportText,tableText,SAMPLE};});
