/* Workplace wellness readiness UI — local only 2026-12-23, NOT published.
   No name field anywhere; personal result shown only, anonymous pool optional. */
(function(){'use strict';const W=window.HSEyeWellness;if(!W)return;
const LS='hseye-wellness-v1';let lang=localStorage.getItem('safety-inspection-lang')==='en'?'en':'ar';
let store={pool:null,ready:{},baseline:null};
try{store=Object.assign(store,JSON.parse(localStorage.getItem(LS)||'{}'));}catch(e){}
const $=id=>document.getElementById(id),esc=s=>String(s==null?'':s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
const t=(a,e)=>lang==='en'?e:a;
function save(){try{localStorage.setItem(LS,JSON.stringify(store));}catch(e){}}
function isDemo(){try{return['basic','pro','consultant'].indexOf(window.HSEyeCurrentTier?window.HSEyeCurrentTier():'demo')<0;}catch(e){return true;}}
if(!store.pool){store.pool=W.SAMPLE_POOL.slice();save();}
const own=()=>store.pool.filter(e=>!e.sample);
const demoNote=()=>isDemo()?'<p class="note">'+t('نسخة تجريبية: التقارير مختومة وإضافة مجهّلة حتى 10 مشاركات خاصة. العينة الافتراضية 12 مشاركًا مجهّلًا للمراجعة.','Demo: stamped reports, up to 10 own anonymous entries. A 12-person anonymous sample is included for review.')+'</p>':'';
let lastScore=null;
function groupRep(){return W.groupReport(store.pool,W.readinessScore(store.ready),lang,{demo:isDemo()});}
function share(txt){if(navigator.share)navigator.share({text:txt}).catch(()=>{});
 else if(navigator.clipboard)navigator.clipboard.writeText(txt).then(()=>alert(t('اتنسخ التقرير.','Copied.'))).catch(()=>{});}
/* Designed A4 print via the intl-forms engine (textToSpec -> printDesigned);
   plain-text window fallback if the engine is absent or fails, so printing
   never breaks on a partial offline cache. Text/share paths unchanged. */
function printReport(txt){const F=window.HSEyeIntlForms;
 if(F&&F.printDesigned&&F.textToSpec){try{
  let brand={name:'',logo:''};
  if(!isDemo()){try{const b=JSON.parse(localStorage.getItem('hseye-brand')||'null');
   if(b)brand={name:b.name||'',logo:b.logo||''};}catch(e){}}
  if(F.printDesigned(F.textToSpec(txt,{lang:lang,id:'wellness',
   meta:{company:brand.name,logoUrl:brand.logo||undefined,demo:isDemo(),
    dateISO:new Date().toISOString().slice(0,10)}})))return;
 }catch(e){}}
 const w=window.open('','_blank');if(w){w.document.write('<pre style="font-family:sans-serif;white-space:pre-wrap;direction:'+(lang==='en'?'ltr':'rtl')+'">'+esc(txt)+'</pre>');w.document.close();w.focus();w.print();}}
function render(){lang=localStorage.getItem('safety-inspection-lang')==='en'?'en':'ar';
 const agg=W.aggregate(store.pool),ready=W.readinessScore(store.ready);
 const cmp=store.baseline?W.compare(store.baseline,agg):null;
 $('modulesRoot').innerHTML='<div class="card"><div class="row"><button type="button" class="small alt" id="welBack">← '+t('رجوع','Back')+'</button></div>'+
 '<h2>🌿 '+t('جاهزية مكان العمل المعزز للصحة','Health-promoting workplace readiness')+'</h2>'+
 '<p class="tagline">'+t('نتيجتك الفردية ليك وحدك، ومفيش خانة اسم أصلًا. الإدارة تشوف متوسطات مجهّلة بس بعد 10 مشاركين على الأقل. ده تأمل عادات ودعم جاهزية، مش تشخيص ولا اعتماد رسمي.','Your individual result is yours alone, and there is no name field at all. Management sees anonymized averages only from 10 participants. Habit reflection and readiness support, not diagnosis or official accreditation.')+'</p>'+demoNote()+
 '<h3>'+t('استبيانك الشخصي (12 سؤالًا)','Your personal survey (12 questions)')+'</h3>'+
 W.QUESTIONS.map((q,i)=>{const ax=W.AXES.find(x=>x.id===q.axis);
  return '<label>'+ax.icon+' '+esc(lang==='en'?q.en:q.ar)+'</label><select id="wel_q'+i+'">'+
  '<option value="">'+t('اختر','Choose')+'</option>'+
  W.SCALE.map(s=>'<option value="'+s.v+'">'+esc(lang==='en'?s.en:s.ar)+'</option>').join('')+'</select>';}).join('')+
 '<div class="row"><button type="button" id="welScore">'+t('شوف نتيجتي ليّ وحدي','See my result, only for me')+'</button></div>'+
 '<div id="welPersonal"></div>'+
 '<label><input type="checkbox" id="welConsent"> '+t('أوافق أضيف نتيجتي مجهّلة (نسب المحاور والتاريخ بس، بلا اسم) لمتوسطات المجموعة','I agree to add my result anonymously (axis percentages and date only, no name) to group averages')+'</label>'+
 '<div class="row"><button type="button" class="alt" id="welAddAnon">'+t('إضافة مجهّلة للمجموعة','Add anonymously to group')+'</button></div><p class="note" id="welMsg"></p>'+
 '<h3>'+t('لوحة الإدارة المجهّلة','Anonymized management view')+'</h3>'+
 (agg.ok?'<p><strong>'+(agg.level==='green'?'🟢':agg.level==='amber'?'🟠':'🔴')+' '+
   t('إجمالي المجموعة ','Group overall ')+agg.overall+'%</strong> <span class="meta">('+
   agg.count+' '+t('مشارك مجهّل','anonymous participants')+')</span></p>'+
   W.AXES.map(x=>'<p class="meta">'+x.icon+' '+esc(lang==='en'?x.en:x.ar)+': <strong>'+agg.axes[x.id]+'%</strong></p>').join('')+
   (cmp&&cmp.ok?'<p class="meta">'+t('التغير عن الأساس: ','Change vs baseline: ')+
     (cmp.overall>=0?'+':'')+cmp.overall+'%</p>':'')
  :'<p class="note">🔒 '+t('المتوسطات مخفية لحد 10 مشاركين مجهّلين، الآن ','Averages hidden until 10 anonymous participants, now ')+agg.count+'.</p>')+
 '<h3>'+t('جاهزية بيئة العمل','Workplace readiness')+' — '+ready.pct+'% ('+ready.done+'/'+ready.total+')</h3>'+
 W.READINESS.map(r=>'<label><input type="checkbox" id="wel_r_'+r.id+'"'+(store.ready[r.id]?' checked':'')+'> '+esc(lang==='en'?r.en:r.ar)+'</label>').join('')+
 '<div class="row"><button type="button" class="alt" id="welReadySave">'+t('احفظ الجاهزية','Save readiness')+'</button>'+
 '<button type="button" class="alt" id="welBaseline">'+t('ثبّت الأساس لإعادة القياس','Set baseline for re-measurement')+'</button></div>'+
 '<h3>'+t('خطة تحسين 30 يومًا','30-day improvement plan')+'</h3>'+
 W.plan30(agg,ready).map(x=>'<p class="meta">• '+esc(lang==='en'?x.en:x.ar)+' — '+esc(lang==='en'?x.ownerEn:x.ownerAr)+' · '+t('يوم ','day ')+x.dueDay+'</p>').join('')+
 '<div class="row"><button type="button" id="welShare">'+t('مشاركة / نسخ التقرير الجماعي','Share / copy group report')+'</button>'+
 '<button type="button" class="alt" id="welCsv">'+t('تنزيل Excel (CSV) جماعي','Download group Excel (CSV)')+'</button>'+
 '<button type="button" class="alt" id="welPrint">'+t('طباعة / حفظ PDF','Print / save PDF')+'</button></div></div>';
 $('welBack').onclick=()=>window.HSEyeModulesUI&&window.HSEyeModulesUI.renderHome();
 $('welScore').onclick=()=>{
  const ans=W.QUESTIONS.map((q,i)=>{const v=$('wel_q'+i).value;return v===''?null:+v;});
  lastScore=W.scoreAnswers(ans);
  $('welPersonal').innerHTML=lastScore.ok?
   '<div class="rec-card"><pre style="white-space:pre-wrap;font-family:inherit">'+esc(W.personalReport(lastScore,lang))+'</pre>'+
   '<div class="row"><button type="button" class="small alt" id="welShareMine">'+t('شارك نتيجتي بنفسي','Share my result myself')+'</button>'+
   '<button type="button" class="small danger2" id="welClearMine">'+t('امسح من الشاشة','Clear from screen')+'</button></div></div>'
   :'<p class="note">'+t('جاوب الأسئلة الـ12 كلها الأول.','Answer all 12 questions first.')+'</p>';
  const sm=$('welShareMine');if(sm)sm.onclick=()=>share(W.personalReport(lastScore,lang));
  const cm=$('welClearMine');if(cm)cm.onclick=()=>{lastScore=null;$('welPersonal').innerHTML='';};};
 $('welAddAnon').onclick=()=>{
  if(!lastScore||!lastScore.ok){$('welMsg').textContent=t('احسب نتيجتك الأول.','Score your survey first.');return;}
  if(!$('welConsent').checked){$('welMsg').textContent=t('لازم موافقتك الصريحة على الإضافة المجهّلة.','Your explicit consent is required for the anonymous entry.');return;}
  if(!W.canSave(own().length,!isDemo())){$('welMsg').textContent=t('وصلت لحد النسخة التجريبية (10 مشاركات).','Demo limit reached (10 entries).');return;}
  const e=W.anonymousEntry(lastScore,new Date().toISOString());
  store.pool.push(e);save();lastScore=null;render();};
 $('welReadySave').onclick=()=>{W.READINESS.forEach(r=>store.ready[r.id]=$('wel_r_'+r.id).checked);save();render();};
 $('welBaseline').onclick=()=>{const a=W.aggregate(store.pool);
  if(a.ok){store.baseline=a;save();render();}};
 $('welShare').onclick=()=>share(groupRep());
 $('welCsv').onclick=()=>{const a=document.createElement('a');
  a.href=URL.createObjectURL(new Blob([W.csv(store.pool,W.readinessScore(store.ready),lang)],{type:'text/csv;charset=utf-8'}));
  a.download='hseye-wellness-group.csv';a.click();};
 $('welPrint').onclick=()=>printReport(groupRep());
 window.scrollTo({top:0});}
function mountHome(el){if(!el)return;lang=localStorage.getItem('safety-inspection-lang')==='en'?'en':'ar';
 const agg=W.aggregate(store.pool);
 const div=document.createElement('div');div.className='card';
 div.innerHTML='<h2>'+t('عافية مكان العمل','Workplace wellness')+'</h2>'+
 '<div class="mod-grid"><button type="button" class="mod-tile" id="welTile"><strong>🌿 '+
 t('جاهزية مكان العمل المعزز للصحة','Health-promoting workplace readiness')+'</strong><span>'+
 t('نتيجة فردية للموظف وحده ومتوسطات إدارة مجهّلة وخطة 30 يومًا.','Individual result for the employee only, anonymized management averages, 30-day plan.')+
 '</span></button></div>'+
 (agg.ok?'<p class="note">'+t('متوسط المجموعة المجهّل ','Anonymized group average ')+agg.overall+'% · '+agg.count+' '+t('مشارك','participants')+'</p>':'')+
 demoNote();el.appendChild(div);
 div.querySelector('#welTile').onclick=render;}
window.HSEyeWellnessUI={mountHome,render};})();

