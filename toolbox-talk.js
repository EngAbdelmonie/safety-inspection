/* HSEye Toolbox Talk UI — daily pack inside E7, above the existing form.
   No new menu/icon layout: uses the app card/row/button styles only. */
(function(){
'use strict';
const TB=window.HSEyeToolboxTalk;if(!TB)return;
const esc=s=>String(s==null?'':s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
function mount(el,ctx){
 if(!el||!ctx)return;
 const lang=ctx.lang,en=lang==='en';
 const t=(ar,en2)=>en?en2:ar;
 const cur=ctx.collect();
 const selId=cur.topicId||TB.TOPICS[0].id;
 el.innerHTML='<div class="card" style="background:#f0fdf4;border:2px solid #22c55e;margin:10px 0">'+
  '<h3 style="margin:4px 0">🗣 '+t('حزمة حديث اليوم — اختر موضوعًا جاهزًا','Today talk pack — pick a ready topic')+'</h3>'+
  '<p class="note">'+t('24 موضوعًا جاهزًا بنقاط خمس دقائق وسؤال للفريق ومرجع. اختيار الموضوع يملأ خانات الاجتماع تحت، وكلها قابلة للتعديل بكلماتك. المحتوى ملخص توعية عام لا يغني عن تقييم مخاطر المهمة وإجراء الموقع وتصريح العمل.',
   '24 ready topics with five-minute points, a team question and a reference. Picking a topic fills the meeting fields below; all stay editable in your words. This is general awareness and does not replace the task risk assessment, site procedure or work permit.')+'</p>'+
  '<label for="tbTopic">'+t('الموضوع','Topic')+'</label>'+
  '<select id="tbTopic">'+TB.TOPICS.map(x=>'<option value="'+x.id+'"'+(x.id===selId?' selected':'')+'>'+esc(x.title[en?'en':'ar'])+'</option>').join('')+'</select>'+
  '<div id="tbBrief" class="note" role="status" style="white-space:pre-wrap;margin:8px 0"></div>'+
  '<div class="row"><button type="button" id="tbApply">'+t('استخدم هذا الموضوع في الاجتماع','Use this topic in the talk')+'</button>'+
  '<button type="button" class="alt" id="tbSuggest">'+t('اقترح موضوع اليوم بدون تكرار آخر 7','Suggest today topic, no repeat of last 7')+'</button>'+
  '<button type="button" class="alt" id="tbComplete">'+t('إتمام الحديث','Complete the talk')+'</button></div>'+
  '<p id="tbGate" class="note" role="status"></p></div>';
 const $=id=>el.querySelector('#'+id);
 const showBrief=()=>{const topic=TB.byId($('tbTopic').value);
  $('tbBrief').textContent=topic?(topic.title[en?'en':'ar']+'\n'+TB.brief(topic,lang)):'';};
 const showGate=()=>{const g=TB.gate(ctx.collect());
  $('tbGate').textContent=g.ok?t('✅ جاهز للإتمام: المقدم والموقع والموضوع وحاضر موقّع مقر بالفهم.','Ready to complete: presenter, site, topic and a signed attendee who confirmed understanding.')
   :t('لا يمكن إتمام الحديث قبل: ','The talk cannot be completed before: ')+TB.missingText(g.missing,lang)+'.';};
 showBrief();showGate();
 $('tbTopic').addEventListener('change',showBrief);
 $('tbApply').onclick=()=>{
  const data=TB.applyTopic(ctx.collect(),$('tbTopic').value,lang);
  ctx.applyData(data);
  ctx.msg(t('اتملت خانات الاجتماع من حزمة الموضوع — راجع وعدّل بكلماتك، واكتب الحضور والتوقيعات تحت.','Meeting fields filled from the topic pack — review and edit in your words, then add attendees and signatures below.'));
 };
 $('tbSuggest').onclick=()=>{
  const recent=ctx.recentTopicIds?ctx.recentTopicIds():[];
  const seed=parseInt(new Date().toISOString().slice(0,10).replace(/-/g,''),10);
  const topic=TB.suggestTopic(recent,seed);
  $('tbTopic').value=topic.id;showBrief();
  ctx.msg(t('موضوع اليوم المقترح: ','Suggested topic for today: ')+topic.title[en?'en':'ar']);
 };
 $('tbComplete').onclick=()=>{
  const g=TB.gate(ctx.collect());
  if(!g.ok){showGate();
   ctx.msg(t('⛔ لا يمكن إتمام الحديث قبل: ','The talk cannot be completed before: ')+TB.missingText(g.missing,lang)+'.');
   return;}
  ctx.setField('completionStatus','completed');
  showGate();
  ctx.msg(t('✅ الحديث مكتمل — اضغط حفظ لتسجيله، أو نزّل Word أو Excel أو اطبع PDF.','Talk complete — press Save to record it, or download Word or Excel, or print PDF.'));
 };
 /* live gate refresh as engineer types in the form */
 const form=document.getElementById('modForm');
 if(form)form.addEventListener('input',showGate);
}
window.HSEyeToolboxTalkUI={mount};
})();
