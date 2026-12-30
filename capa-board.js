/* Unified CAPA + TRIR board UI — local prototype 2026-12-26, unpublished.
   Device-local register; effectiveness check separate from closure. */
(function(){'use strict';const C=window.HSEyeCapaBoard;if(!C)return;
const LS='hseye-capa-board-local-v1';
function detectLang(){try{const saved=localStorage.getItem('safety-inspection-lang');if(saved==='en'||saved==='ar')return saved;const q=new URLSearchParams(location.search).get('lang');if(q==='en'||q==='ar')return q;}catch(e){}return document.documentElement.lang==='en'?'en':'ar';}
let lang=detectLang();let editingUid=null;/* edit-in-place: same uid, no duplicate; closed records blocked (reopen via effectiveness) */
let store={items:null,rates:{manHours:'',recordable:'',lti:'',restricted:'',lostDays:''}};
try{store=Object.assign(store,JSON.parse(localStorage.getItem(LS)||'{}'));}catch(e){}
const $=id=>document.getElementById(id),esc=s=>String(s==null?'':s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
const t=(a,e)=>lang==='en'?e:a;
const clean=v=>lang==='en'?String(v==null?'':v).replace(/[\u0600-\u06FF]/g,'').trim()||'—':v;
function save(){try{localStorage.setItem(LS,JSON.stringify(store));}catch(e){}}
function isDemo(){try{return['basic','pro','consultant'].indexOf(window.HSEyeCurrentTier?window.HSEyeCurrentTier():'demo')<0;}catch(e){return true;}}
if(!store.items)store.items=C.SAMPLE.map(a=>JSON.parse(JSON.stringify(a)));
save();
const own=()=>store.items.filter(a=>!a.sample);
const demoNote=()=>isDemo()?'<p class="note">'+t('نسخة تجريبية: التقارير مختومة والحفظ حتى 10 إجراءات خاصة.','Demo: stamped reports, up to 10 own actions.')+'</p>':'';
const opts=(list,sel)=>list.map(o=>'<option value="'+o.id+'"'+(o.id===sel?' selected':'')+'>'+esc(lang==='en'?o.en:o.ar)+'</option>').join('');
function share(txt){if(window.HSEyeIntlForms)window.HSEyeIntlForms.shareTextAsFile(txt,lang,'capa-board');}
const lbl=(list,id)=>{const o=(list||[]).find(x=>x.id===id);return o?(lang==='en'?o.en:o.ar):(id||'');};
function card(a){const overdue=a.status!=='closed'&&a.due<new Date().toISOString().slice(0,10);
 return '<div class="rec-card" style="word-break:break-word;overflow-wrap:anywhere"><p><strong>'+
  esc(lang==='en'?(a.titleEn||a.title):a.title)+'</strong>'+(a.sample?' <span class="meta">'+t('(عينة افتراضية)','(sample)')+'</span>':'')+
  '<br><span class="meta">'+esc(a.uid)+' · '+esc(lbl(C.SOURCES,a.source))+' · '+esc(lbl(C.TYPES,a.type))+' · '+esc(lbl(C.PRIORITIES,a.priority))+'</span>'+
  '<br>'+t('السبب الجذري: ','Root cause: ')+esc(clean(lang==='en'?(a.rootCauseEn||a.rootCause):a.rootCause))+'<br>'+t('الإجراء: ','Action: ')+esc(clean(lang==='en'?(a.actionEn||a.action):a.action))+
  '<br>'+t('المسؤول: ','Owner: ')+esc(clean(lang==='en'?(a.ownerEn||a.owner):a.owner))+' · '+t('الموعد: ','Due: ')+esc(a.due)+
  (overdue?' <strong style="color:#b00020">'+t('متأخر','Overdue')+'</strong>':'')+
  '<br>'+t('الحالة: ','Status: ')+esc(lbl([{id:'open',ar:'مفتوح',en:'Open'},{id:'closed',ar:'مغلق',en:'Closed'}],a.status))+(a.closedAt?' · '+esc(a.closedAt):'')+
  '<br>'+t('الفعالية: ','Effectiveness: ')+esc(lbl([{id:'pending',ar:'بانتظار التحقق',en:'Pending'},{id:'effective',ar:'فعالة',en:'Effective'},{id:'not-effective',ar:'غير فعالة',en:'Not effective'}],a.effectiveness))+(a.effChecker?' · '+esc(clean(lang==='en'?(a.effCheckerEn||a.effChecker):a.effChecker))+' '+esc(a.effDate):'')+'</p>'+
  (a.sample?'':'<div class="row"><button type="button" class="small alt" data-edit="'+esc(a.uid)+'">✎ '+t('تعديل','Edit')+'</button></div>')+
  (a.status!=='closed'
   ?'<label>'+t('دليل الإغلاق','Closure evidence')+'</label><input id="ev_'+esc(a.uid)+'">'+
    '<div class="row"><button type="button" data-close="'+esc(a.uid)+'">✓ '+t('إغلاق بالدليل','Close with evidence')+'</button></div>'
   :(a.effectiveness!=='effective'
     ?'<label>'+t('اسم المتحقق من الفعالية','Effectiveness checker')+'</label><input id="ck_'+esc(a.uid)+'">'+
      '<div class="row"><button type="button" data-eff="'+esc(a.uid)+'|effective">✓ '+t('فعال','Effective')+'</button>'+
      '<button type="button" class="alt" data-eff="'+esc(a.uid)+'|not-effective">↩ '+t('غير فعال — إعادة فتح','Not effective — reopen')+'</button></div>'
     :'<p class="note">✅ '+t('مغلق وفعاليته متحقق منها.','Closed and effectiveness verified.')+'</p>'))+'</div>';}
function render(){lang=detectLang();
 const root=$('modulesRoot');if(!root)return;
 const b=C.board(store.items),r=C.rates(store.rates);
 const ed=editingUid?store.items.find(a=>a.uid===editingUid):null;if(editingUid&&!ed)editingUid=null;
 root.innerHTML='<div class="card"><div class="row" style="margin:0 0 8px"><button type="button" class="small alt" id="cbBack">← '+
  t('رجوع','Back')+'</button></div><h2>🧭 '+t('سجل CAPA الموحد ولوحة TRIR','Unified CAPA register & TRIR board')+'</h2>'+
  '<p class="tagline">'+t('كل إجراء تصحيحي أو وقائي من التفتيش والحادث والالتزام والتدقيق في سجل واحد على جهازك: سبب جذري ومسؤول وموعد ودليل إغلاق، ثم تحقق فعالية منفصل لا يوقعه منفذ الإجراء، وغير الفعال يرجع مفتوحًا. بلا خادم وبلا وعد مؤسسي.',
   'Every corrective or preventive action from inspections, incidents, obligations and audits in one on-device register: root cause, owner, due date, closure evidence, then a separate effectiveness check never signed by the action owner; not-effective reopens it. No server, no enterprise promise.')+'</p>'+
  '<p class="note">'+(b.alert==='red'?'⛔ ':b.alert==='amber'?'⚠ ':'✅ ')+
  t('الإجمالي ','Total ')+b.total+' · '+t('مفتوح ','Open ')+b.open+' · '+t('متأخر ','Overdue ')+b.overdue+
  ' · '+t('يستحق خلال أسبوع ','Due in 7 days ')+b.due7+' · '+t('إغلاق ','Closure ')+(b.closurePct==null?'—':b.closurePct+'%')+
  ' · '+t('في الموعد ','On time ')+(b.onTimePct==null?'—':b.onTimePct+'%')+
  ' · '+t('فعالية متحقق منها ','Effectiveness verified ')+(b.effectivenessPct==null?'—':b.effectivenessPct+'%')+'</p>'+demoNote()+
  '<h3>'+(ed?t('تعديل الإجراء ','Edit action ')+esc(ed.uid):t('إجراء جديد','New action'))+'</h3>'+
  (ed?'<p class="note">✎ '+t('أنت تعدّل سجلًا محفوظًا — الحفظ يحدّث نفس السجل بلا نسخة مكررة.','You are editing a saved record — saving updates the same record, no duplicate.')+'</p>':'')+
  '<label>'+t('المصدر','Source')+'</label><select id="cbSource">'+opts(C.SOURCES,ed?ed.source:'inspection')+'</select>'+
  '<label>'+t('النوع','Type')+'</label><select id="cbType">'+opts(C.TYPES,ed?ed.type:'corrective')+'</select>'+
  '<label>'+t('العنوان','Title')+'</label><input id="cbTitle" value="'+esc(ed?ed.title:'')+'">'+
  '<label>'+t('السبب الجذري','Root cause')+'</label><input id="cbRoot" value="'+esc(ed?ed.rootCause:'')+'">'+
  '<label>'+t('الإجراء','Action')+'</label><input id="cbAction" value="'+esc(ed?ed.action:'')+'">'+
  '<label>'+t('المسؤول','Owner')+'</label><input id="cbOwner" value="'+esc(ed?ed.owner:'')+'">'+
  '<label>'+t('الموعد','Due date')+'</label><input id="cbDue" type="date" value="'+esc(ed?ed.due:'')+'">'+
  '<label>'+t('الأولوية','Priority')+'</label><select id="cbPri">'+opts(C.PRIORITIES,ed?ed.priority:'medium')+'</select>'+
  '<div class="row"><button type="button" id="cbAdd">'+(ed?'✎ '+t('حفظ التعديل','Save edit'):'➕ '+t('حفظ الإجراء','Save action'))+'</button>'+
  (ed?'<button type="button" class="alt" id="cbCancelEdit">'+t('إلغاء التعديل — إجراء جديد','Cancel edit — new action')+'</button>':'')+
  '</div><p class="note" id="cbMsg"></p>'+
  '<h3>'+t('السجل','Register')+'</h3>'+store.items.map(card).join('')+
  '<h3>'+t('لوحة TRIR من أرقامك','TRIR board from your numbers')+'</h3>'+
  [['manHours',t('ساعات عمل فعلية','Actual man-hours')],['recordable',t('حالات مسجلة','Recordable cases')],
   ['lti',t('حوادث وقت ضائع','Lost-time injuries')],['restricted',t('حالات عمل مقيد','Restricted-duty cases')],
   ['lostDays',t('أيام ضائعة','Lost days')]].map(f=>'<label>'+f[1]+'</label><input id="rt_'+f[0]+'" type="number" min="0" value="'+esc(store.rates[f[0]])+'">').join('')+
  '<div class="row"><button type="button" id="cbRates">🧮 '+t('احسب','Calculate')+'</button></div>'+
  (r.ok?'<p class="note">TRIR '+r.trir+' · DART '+r.dart+' · LTIFR '+r.ltifr+' · '+t('شدة ','Severity ')+r.severity+
    (r.smallHoursWarning?'<br>⚠ '+t('ساعات أقل من 200 ألف: المعدل متقلب، اقرأه مع عدد الحالات نفسه.','Under 200,000 hours: the rate is volatile — read it beside the case count itself.'):'')+'</p>'
   :'<p class="note">'+t('ادخل أرقام الفترة لحساب TRIR لكل 200 ألف ساعة وLTIFR لكل مليون.','Enter period numbers for TRIR per 200,000 hours and LTIFR per million.')+'</p>')+
  '<div class="row"><button type="button" id="cbShare">📤 '+t('مشاركة ملف Word','Share Word file')+'</button>'+
  '<button type="button" class="alt" id="cbXlsx">⬇ Excel (.xlsx)</button></div></div>';
 $('cbBack').onclick=()=>{if(window.HSEyeModulesHome)window.HSEyeModulesHome();};
 if($('cbCancelEdit'))$('cbCancelEdit').onclick=()=>{editingUid=null;render();};
 document.querySelectorAll('[data-edit]').forEach(btn=>btn.onclick=()=>{
  const a=store.items.find(x=>x.uid===btn.dataset.edit);if(!a)return;
  if(a.status==='closed'){alert(t('هذا الإجراء مغلق بدليل — لا يُعدَّل صامتًا حتى لا يضيع دليل الإغلاق. لإعادة فتحه: سجّل الفعالية «غير فعال» فيرجع مفتوحًا ثم عدّله.','This action is closed with evidence — it is not edited silently, so closure evidence is never lost. To reopen it, record effectiveness as not effective, then edit it.'));return;}
  editingUid=a.uid;render();});
 $('cbAdd').onclick=()=>{const vals={source:$('cbSource').value,type:$('cbType').value,
   title:$('cbTitle').value,rootCause:$('cbRoot').value,action:$('cbAction').value,owner:$('cbOwner').value,
   due:$('cbDue').value,priority:$('cbPri').value};
  if(editingUid){const i=store.items.findIndex(x=>x.uid===editingUid);
   if(i<0||store.items[i].status==='closed'){editingUid=null;render();return;}
   const a=Object.assign({},store.items[i],vals);
   const v=C.validate(a);if(!v.ok){$('cbMsg').textContent=t('راجع: العنوان والسبب الجذري والإجراء والمسؤول والموعد إلزامية.','Check: title, root cause, action, owner and due date are required.');return;}
   ['titleEn','rootCauseEn','actionEn','ownerEn'].forEach(k=>delete a[k]);
   store.items[i]=a;editingUid=null;save();render();return;}
  if(!C.canSave(own().length,!isDemo())){$('cbMsg').textContent=t('وصلت حد النسخة التجريبية 10 إجراءات خاصة.','Demo limit of 10 own actions reached.');return;}
  const a=Object.assign(C.blank(),vals,{uid:'CAPA-'+Date.now().toString(36).toUpperCase()});
  const v=C.validate(a);if(!v.ok){$('cbMsg').textContent=t('راجع: العنوان والسبب الجذري والإجراء والمسؤول والموعد إلزامية.','Check: title, root cause, action, owner and due date are required.');return;}
  store.items.unshift(a);save();render();};
 document.querySelectorAll('[data-close]').forEach(btn=>btn.onclick=()=>{
  const i=store.items.findIndex(a=>a.uid===btn.dataset.close);
  const r2=C.close(store.items[i],new Date().toISOString().slice(0,10),$('ev_'+btn.dataset.close).value);
  if(!r2.ok){alert(t('الإغلاق يحتاج دليلًا مكتوبًا.','Closure needs written evidence.'));return;}
  store.items[i]=r2.item;save();render();});
 document.querySelectorAll('[data-eff]').forEach(btn=>btn.onclick=()=>{
  const[uid,result]=btn.dataset.eff.split('|');
  const i=store.items.findIndex(a=>a.uid===uid);
  const r2=C.effectiveness(store.items[i],result,$('ck_'+uid).value,new Date().toISOString().slice(0,10));
  if(!r2.ok){alert(t('التحقق بعد الإغلاق وباسم غير اسم منفذ الإجراء.','Check after closure, by someone other than the action owner.'));return;}
  store.items[i]=r2.item;save();render();});
 $('cbRates').onclick=()=>{['manHours','recordable','lti','restricted','lostDays'].forEach(k=>store.rates[k]=$('rt_'+k).value);save();render();};
 $('cbShare').onclick=()=>share(C.reportText(store.items,{demo:isDemo(),lang}));
 if(window.HSEyeIntlForms&&window.HSEyeIntlForms.mountActions)window.HSEyeIntlForms.mountActions($('cbShare'),()=>C.reportText(store.items,{demo:isDemo(),lang}),lang,'capa-board');
 $('cbXlsx').onclick=()=>{const blob=new Blob([window.HSEyeExcel.workbookFromDelimited(C.tableText(store.items,lang),lang==='en'?'CAPA':'إجراءات تصحيحية',lang!=='en')],{type:'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet'});
  const a=document.createElement('a');a.href=URL.createObjectURL(blob);a.download='hseye-capa.xlsx';a.click();};
 window.scrollTo({top:0});}
function mountHome(el){if(!el)return;lang=detectLang();
 const b=C.board(store.items);
 const div=document.createElement('div');div.className='card';
 div.innerHTML='<h2>'+t('سجل CAPA ولوحة TRIR','CAPA register & TRIR board')+'</h2>'+
 (b.overdue?'<p class="note">⛔ '+b.overdue+' '+t('إجراء متأخر يحتاج متابعة.','overdue action(s) need follow-up.')+'</p>':'')+
 '<div class="mod-grid"><button type="button" class="mod-tile" id="cbTile"><strong>🧭 '+
 t('سجل CAPA ولوحة TRIR — سجل موحد بتحقق فعالية','CAPA register & TRIR board — unified, effectiveness-checked')+'</strong><span>'+
 t('إجراءات كل المصادر في سجل واحد على جهازك، وإغلاق بالدليل ثم تحقق فعالية منفصل، وTRIR من أرقامك.','Actions from every source in one on-device register, evidence closure then separate effectiveness check, TRIR from your numbers.')+
 '</span></button></div>'+demoNote();el.appendChild(div);
 div.querySelector('#cbTile').onclick=render;}
window.HSEyeCapaBoardUI={mountHome,render};})();
