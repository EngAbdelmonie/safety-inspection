/* HSEye interactive lessons UI — catalogue framework + hazard vs risk.
   Uses app card/button styles only; v101 video-look menu untouched. */
(function(){
'use strict';
const LZ=window.HSEyeLessons;if(!LZ)return;
const esc=s=>String(s==null?'':s).replace(/[&<>\"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
let openId=null;
const state={hazards:[],like:4,sev:5,controls:[],answers:{},quizMsg:'',hazMsg:''};
function lang(){return (document.documentElement.lang||'ar').indexOf('en')===0?'en':'ar';}
function goService(key){
  if(key==='camera'||key==='actions'){ if(window.HSEyeShortPages)window.HSEyeShortPages.go(key,0); else if(window.showPanel)window.showPanel(key); return; }
  if(key==='risk'){ if(window.HSEyeShortPages)window.HSEyeShortPages.go('modules',0); else if(window.showPanel)window.showPanel('modules');
    let tries=0;const iv=setInterval(()=>{tries++;const tile=document.querySelector('#modulesRoot [data-mod="risk"]');
      if(tile){clearInterval(iv);tile.click();} else if(tries>20)clearInterval(iv);},150); }
}
function bandText(r,label,en){const bands=en?{high:'High',medium:'Medium',low:'Low'}:{high:'عالية',medium:'متوسطة',low:'منخفضة'};
 return label+': '+r.likelihood+' × '+r.severity+' = '+r.value+'/25 ('+r.percent+'%) — '+bands[r.band];}
function render(){
 const root=document.getElementById('lessonsRoot');if(!root)return;
 const en=lang()==='en',t=(ar,en2)=>en?en2:ar;
 let h='<div class="card"><h2>🎓 '+t('دروس تفاعلية قصيرة','Short interactive lessons')+'</h2>'+
  '<p class="note">'+t('دروس خمس دقائق جوه البرنامج: افهم، جرّب بنفسك، اختبر نفسك، وبعدين طبّق على شغل حقيقي بالكاميرا وتقييم المخاطر والمتابعة حتى الإغلاق. المحتوى تدريبي أصلي عام، ومهندس الموقع يراجعه قبل الاعتماد التشغيلي.',
   'Five-minute lessons inside the app: understand, try it yourself, test yourself, then apply it on real work with the camera, risk assessment and follow-up to closure. Original general training content; the site engineer reviews it before operational reliance.')+'</p>'+
  '<div class="mod-grid">'+LZ.LESSONS.map(l=>'<button type="button" class="mod-tile" data-lesson="'+l.id+'"><strong>'+l.icon+' '+esc(l.title[en?'en':'ar'])+'</strong><span>'+esc(l.desc[en?'en':'ar'])+' · '+l.minutes+' '+t('دقائق','min')+'</span></button>').join('')+'</div></div>';
 if(openId==='hazard-risk'){
  const before=LZ.score(state.like,state.sev),after=LZ.residual(state.like,state.sev,state.controls);
  const bandCls=b=>b==='high'?'background:#fde3e3':b==='medium'?'background:#fff1d6':'background:#dcf7e5';
  h+='<div class="card" id="lessonHazardRisk"><h2>⚠️ '+t('الخطر والمخاطرة — درس قصير تفاعلي','Hazard vs Risk — a short interactive lesson')+'</h2>'+
  '<h3>'+t('١) الفرق في جملة واحدة','1) The difference in one line')+'</h3>'+
  '<div class="mod-grid"><div class="card" style="border:2px solid #f97316;margin:0"><strong>⚠️ '+t('الخطر Hazard','Hazard')+'</strong><p>'+t('مصدر الضرر نفسه: حفرة مفتوحة، كهرباء، ارتفاع، مادة كيميائية. الخطر موجود حتى لو لم يُصب أحد بعد.','The source of harm itself: an open excavation, electricity, height, a chemical. It exists even if nobody is hurt yet.')+'</p></div>'+
  '<div class="card" style="border:2px solid #22c55e;margin:0"><strong>🎯 '+t('المخاطرة Risk','Risk')+'</strong><p>'+t('احتمال أن يصيبك الخطر فعلًا × شدة الإصابة إن حدثت. المخاطرة تتغير بالتحكم: حاجز، تدعيم، إبعاد الناس.','How likely the hazard is to hurt someone × how severe that harm would be. Risk changes with controls: barriers, support, keeping people away.')+'</p></div></div>'+
  '<p><strong>'+t('القاعدة:','Rule:')+'</strong> '+t('لا تستطيع دائمًا إلغاء الخطر، لكنك تستطيع دائمًا خفض المخاطرة. هذا هو عملك.','You cannot always remove the hazard, but you can always reduce the risk. That is the job.')+'</p>'+
  '<h3>'+t('٢) سيناريو: حفرة مفتوحة بجوار ممر','2) Scenario: an open excavation beside a walkway')+'</h3>'+
  '<p class="note" style="background:linear-gradient(#dff1ff 55%,#e8d9b8 55%);border-radius:12px;padding:12px;color:#16283f">'+t('🚧 حفرة عميقة مفتوحة بجوار ممر يمشي فيه العمال، بلا حاجز حولها، والتراب المحفور مكدّس عند حافتها، ولا يوجد سلم أو منحدر آمن للنزول والصعود، والعمل مستمر في قاعها.','🚧 A deep open excavation beside a walkway workers use, with no barrier around it, dug soil piled at its edge, no safe ladder or ramp in or out, and work continuing at the bottom.')+'</p>'+
  '<p><strong>'+t('اختر كل الأخطار الحقيقية في المشهد:','Pick every real hazard in the scene:')+'</strong></p>'+
  LZ.HAZARDS.map(x=>'<label style="display:block;margin:8px 0"><input type="checkbox" class="lz-hz" value="'+x.id+'"'+(state.hazards.includes(x.id)?' checked':'')+'> '+esc(x.text[en?'en':'ar'])+'</label>').join('')+
  '<p class="note" id="lzHazFb" role="status">'+esc(state.hazMsg)+'</p>'+
  '<h3>'+t('٣) قيّم المخاطرة بنفسك','3) Rate the risk yourself')+'</h3>'+
  '<label style="display:block;margin:8px 0">'+t('احتمال الحدوث','Likelihood')+': <b id="lzLVal">'+state.like+'</b>/5 <input type="range" id="lzLike" min="1" max="5" value="'+state.like+'" style="width:100%"></label>'+
  '<label style="display:block;margin:8px 0">'+t('شدة الإصابة','Severity')+': <b id="lzSVal">'+state.sev+'</b>/5 <input type="range" id="lzSev" min="1" max="5" value="'+state.sev+'" style="width:100%"></label>'+
  '<p class="note" id="lzBefore" style="padding:10px;border-radius:12px;font-weight:700;'+bandCls(before.band)+'">'+esc(bandText(before,t('قبل التحكم','Before controls'),en))+'</p>'+
  '<p><strong>'+t('طبّق وسائل التحكم وشاهد المخاطرة المتبقية:','Apply controls and watch the residual risk:')+'</strong></p>'+
  LZ.CONTROL_ITEMS.map(x=>'<label style="display:block;margin:8px 0"><input type="checkbox" class="lz-ct" value="'+x.id+'"'+(state.controls.includes(x.id)?' checked':'')+'> '+esc(x.text[en?'en':'ar'])+'</label>').join('')+
  '<p class="note" id="lzAfter" style="padding:10px;border-radius:12px;font-weight:700;'+bandCls(after.band)+'">'+esc(bandText(after,t('المتبقية بعد التحكم','Residual after controls'),en))+'</p>'+
  '<p class="note">'+t('لاحظ: الحاجز والتدعيم يخفضان الاحتمال والشدة معًا، بينما مهمات الوقاية وحدها أضعف وسيلة ولا تمنع الانهيار أو السقوط. أوزان الخفض تعليمية تقريبية، لا حساب هندسي ولا بديل عن تصميم تدعيم مختص.','Notice: barriers and support cut likelihood and severity together, while PPE alone is the weakest control and does not stop a collapse or a fall. Reduction weights are teaching approximations, not an engineering calculation or a substitute for a competent shoring design.')+'</p>'+
  '<h3>'+t('٤) اختبار سريع — النجاح 4 من 5','4) Quick quiz — pass is 4 of 5')+'</h3>'+
  LZ.QUIZ.map(q=>'<fieldset style="border:1px solid #dbe5f0;border-radius:12px;margin:10px 0"><legend><b>'+esc(q.q[en?'en':'ar'])+'</b></legend>'+
    q.options.map(o=>'<label style="display:block;margin:8px 0"><input type="radio" name="lz-'+q.id+'" value="'+o.id+'"'+(state.answers[q.id]===o.id?' checked':'')+'> '+esc(o.text[en?'en':'ar'])+'</label>').join('')+'</fieldset>').join('')+
  '<div class="row"><button type="button" id="lzCheck">'+t('صحّح إجاباتي','Check my answers')+'</button></div>'+
  '<p class="note" id="lzQuizFb" role="status" style="font-weight:700">'+esc(state.quizMsg)+'</p>'+
  '<h3>'+t('٥) طبّقها داخل عين السلامة','5) Do it inside HSEye')+'</h3><ol>'+
  '<li>'+t('صوّر الخطر بالكاميرا: صورة موثقة بالوقت والمكان، واكتب نوع الخطر ومكانه والمسؤول والموعد.','Photograph the hazard: a time-and-place stamped photo, with hazard type, location, owner and due date.')+'</li>'+
  '<li>'+t('افتح تقييم المخاطر: اكتب كلمات قليلة عن العمل، ودع البرنامج يكمل الاحتمال والشدة والنسبة، ثم راجع وعدّل بنفسك.','Open Risk Assessment: type a few words about the task, let the app complete likelihood, severity and percentage, then review and edit it yourself.')+'</li>'+
  '<li>'+t('سجّل وسائل التحكم بالترتيب: إزالة، استبدال، تحكم هندسي، تحكم إداري، ثم مهمات الوقاية أخيرًا.','Record controls in order: elimination, substitution, engineering, administrative, then PPE last.')+'</li>'+
  '<li>'+t('تابع حتى الإغلاق بصورة بعد التنفيذ، ولا تُغلق الإجراء بلا دليل.','Follow up to closure with an after-photo; never close an action without evidence.')+'</li></ol>'+
  '<div class="row"><button type="button" data-lz-go="camera">📷 '+t('صوّر الخطر الآن','Photograph the hazard now')+'</button>'+
  '<button type="button" data-lz-go="risk">⚠ '+t('افتح تقييم المخاطر','Open Risk Assessment')+'</button>'+
  '<button type="button" class="alt" data-lz-go="actions">✅ '+t('الإجراءات والإغلاق','Actions and closure')+'</button></div>'+
  '<p class="note">'+t('مراجع عامة: ISO 45001 لإدارة مخاطر السلامة، وإرشادات OSHA للحفريات، ونظام العمل السعودي وقانون العمل المصري 14/2025 — تأكد دائمًا من النص الرسمي الحالي وإجراء موقعك قبل الاعتماد.','General references: ISO 45001 for OH&S risk management, OSHA excavation guidance, Saudi Labour Law and Egyptian Labour Law 14/2025 — always confirm the current official text and your site procedure before relying on this.')+'</p></div>';
 }
 root.innerHTML=h;
 root.querySelectorAll('[data-lesson]').forEach(b=>b.onclick=()=>{openId=b.dataset.lesson;render();
   const el=document.getElementById('lessonHazardRisk');if(el)el.scrollIntoView({behavior:'smooth',block:'start'});});
 root.querySelectorAll('.lz-hz').forEach(c=>c.onchange=()=>{state.hazards=[...root.querySelectorAll('.lz-hz:checked')].map(x=>x.value);
   const r=LZ.hazardsPicked(state.hazards);
   state.hazMsg=r.wrong?t('فيه اختيار مش خطر في المشهد ده، راجعه.','One pick is not a hazard in this scene, review it.')
     :r.complete?t('✅ أحسنت، حددت الأخطار الثلاثة الحقيقية.','✅ Well done, you found all three real hazards.')
     :t('وجدت '+r.found+' من '+r.total+'، كمّل البحث في المشهد.','Found '+r.found+' of '+r.total+', keep looking at the scene.');
   const fb=document.getElementById('lzHazFb');if(fb)fb.textContent=state.hazMsg;});
 const upd=()=>{const l=document.getElementById('lzLike'),s=document.getElementById('lzSev');if(!l||!s)return;
   state.like=+l.value;state.sev=+s.value;state.controls=[...root.querySelectorAll('.lz-ct:checked')].map(x=>x.value);
   document.getElementById('lzLVal').textContent=state.like;document.getElementById('lzSVal').textContent=state.sev;
   const b=LZ.score(state.like,state.sev),a=LZ.residual(state.like,state.sev,state.controls);
   const be=document.getElementById('lzBefore'),ae=document.getElementById('lzAfter');
   be.textContent=bandText(b,t('قبل التحكم','Before controls'),en);
   ae.textContent=bandText(a,t('المتبقية بعد التحكم','Residual after controls'),en);
   const cls=x=>x==='high'?'#fde3e3':x==='medium'?'#fff1d6':'#dcf7e5';be.style.background=cls(b.band);ae.style.background=cls(a.band);};
 ['lzLike','lzSev'].forEach(id=>{const el=document.getElementById(id);if(el)el.addEventListener('input',upd);});
 root.querySelectorAll('.lz-ct').forEach(c=>c.onchange=upd);
 const chk=document.getElementById('lzCheck');
 if(chk)chk.onclick=()=>{state.answers={};LZ.QUIZ.forEach(q=>{const sel=root.querySelector('input[name="lz-'+q.id+'"]:checked');if(sel)state.answers[q.id]=sel.value;});
   const g=LZ.grade(state.answers);
   state.quizMsg=t('نتيجتك '+g.score+' من '+g.total+'. ','You scored '+g.score+' of '+g.total+'. ')+
     (g.pass?t('✅ ممتاز، طبّق الخطوات داخل عين السلامة.','✅ Excellent, now do the steps inside HSEye.')
            :t('راجع الفرق بين الخطر والمخاطرة وحاول مرة أخرى.','Review hazard vs risk and try again.'));
   document.getElementById('lzQuizFb').textContent=state.quizMsg;};
 root.querySelectorAll('[data-lz-go]').forEach(b=>b.onclick=()=>goService(b.dataset.lzGo));
 /* prominent home entry card text follows language */
 const homeBtn=document.getElementById('lessonsHomeBtn');
 if(homeBtn)homeBtn.textContent='🎓 '+t('افتح الدروس التفاعلية','Open interactive lessons');
 const homeTitle=document.getElementById('lessonsHomeTitle');
 if(homeTitle)homeTitle.textContent=t('دروس تفاعلية قصيرة','Short interactive lessons');
 const homeNote=document.getElementById('lessonsHomeNote');
 if(homeNote)homeNote.textContent=t('درس الخطر والمخاطرة: افهم وجرّب واختبر نفسك في خمس دقائق، وبعدين طبّق بالكاميرا وتقييم المخاطر.','Hazard vs Risk lesson: understand, try and test yourself in five minutes, then apply it with the camera and risk assessment.');
 const moreBtn=document.getElementById('mLessonsBtn');
 if(moreBtn)moreBtn.textContent='🎓 '+t('دروس تفاعلية','Interactive lessons');
}
function open(){openId=openId||'hazard-risk';render();
 if(window.HSEyeShortPages)window.HSEyeShortPages.go('lessons',0);else if(window.showPanel)window.showPanel('lessons');}
document.addEventListener('DOMContentLoaded',render);
new MutationObserver(()=>render()).observe(document.documentElement,{attributes:true,attributeFilter:['lang']});
window.HSEyeLessonsUI={render,open,goService};
render();
})();
