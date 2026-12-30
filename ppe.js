/* PPE selector & checker UI — local only 2026-12-23, NOT published. */
(function(){'use strict';const P=window.HSEyePPE;if(!P)return;
const LS='hseye-ppe-v1';let lang=localStorage.getItem('safety-inspection-lang')==='en'?'en':'ar';
let store={list:null};try{store=Object.assign(store,JSON.parse(localStorage.getItem(LS)||'{}'));}catch(e){}
const $=id=>document.getElementById(id),esc=s=>String(s==null?'':s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
const t=(a,e)=>lang==='en'?e:a;
function save(){try{localStorage.setItem(LS,JSON.stringify(store));}catch(e){}}
function isDemo(){try{return['basic','pro','consultant'].indexOf(window.HSEyeCurrentTier?window.HSEyeCurrentTier():'demo')<0;}catch(e){return true;}}
if(!store.list){store.list=P.SAMPLE.map((a,i)=>Object.assign({uid:'PPE-S'+i},a));save();}
const own=()=>store.list.filter(a=>!a.sample);let editPpe=null;
const demoNote=()=>isDemo()?'<p class="note">'+t('نسخة تجريبية: التقارير مختومة والحفظ حتى 10 فحوص خاصة.','Demo: stamped reports, up to 10 own checks.')+'</p>':'';
function report(){return P.reportText(store.list,{demo:isDemo(),lang:lang});}
function share(txt){if(window.HSEyeIntlForms)window.HSEyeIntlForms.shareTextAsFile(txt,lang,'ppe');}
function printReport(txt){const F=window.HSEyeIntlForms;
 if(F&&F.printDesigned&&F.textToSpec){try{
  let brand={name:'',logo:''};if(!isDemo()){try{const b=JSON.parse(localStorage.getItem('hseye-brand')||'null');if(b)brand={name:b.name||'',logo:b.logo||''};}catch(e){}}
  if(F.printDesigned(F.textToSpec(txt,{lang:lang,id:'ppe',
   meta:{company:brand.name,logoUrl:brand.logo||undefined,demo:isDemo(),
    dateISO:new Date().toISOString().slice(0,10)}})))return;
 }catch(e){}}
 const w=window.open('','_blank');if(w){w.document.write('<pre style="font-family:sans-serif;white-space:pre-wrap;direction:'+(lang==='en'?'ltr':'rtl')+'">'+esc(txt)+'</pre>');w.document.close();w.focus();w.print();}}
function render(){lang=localStorage.getItem('safety-inspection-lang')==='en'?'en':'ar';
 $('modulesRoot').innerHTML='<div class="card"><div class="row"><button type="button" class="small alt" id="ppeBack">← '+t('رجوع','Back')+'</button></div>'+
 '<h2>🦺 '+t('اختار وافحص قبل ما تلبس','Choose & check before you wear')+'</h2>'+
 '<p class="tagline">'+t('مهمات الوقاية آخر وسيلة بعد الضوابط الأعلى، وتُختار بتقييم مخاطر. هنا نفسر كود الحذاء أو القفاز خانة خانة، ونفحص قبل اللبس، والقرار للمهندس.','PPE is the last resort after higher controls, chosen by risk assessment. Here we explain shoe/glove codes slot by slot, check before wearing, and the engineer decides.')+'</p>'+demoNote()+
 '<h3>'+t('فسّر كود حذاء EN ISO 20345','Explain a shoe code EN ISO 20345')+'</h3>'+
 '<label>'+t('الكود (مثال S3 أو S1P)','Code (e.g. S3 or S1P)')+'</label><input id="ppeShoeCode" type="text" placeholder="S3">'+
 P.SHOE_NEEDS.map(n=>'<label><input type="checkbox" id="ppeNeed_'+n.id+'"> '+esc(lang==='en'?n.en:n.ar)+'</label>').join('')+
 '<div class="row"><button type="button" id="ppeShoeBtn">'+t('فسّر واحكم على المناسبة','Explain & judge fit')+'</button></div><p class="note" id="ppeShoeOut"></p>'+
 '<h3>'+t('فسّر كود قفاز EN 388','Explain a glove code EN 388')+'</h3>'+
 '<label>'+t('الكود (مثال 4543C)','Code (e.g. 4543C)')+'</label><input id="ppeGloveCode" type="text" placeholder="4543C">'+
 '<div class="row"><button type="button" id="ppeGloveBtn">'+t('فسّر خانة خانة','Explain slot by slot')+'</button></div><div id="ppeGloveOut"></div>'+
 '<h3>'+t('الفحوص المحفوظة','Saved checks')+' ('+store.list.length+')</h3>'+
 store.list.map(r=>{const v=P.checkVerdict(r.answers);
  return '<div class="rec-card"><p><strong>'+(v.level==='green'?'🟢':v.level==='amber'?'🟠':'🔴')+' '+
  esc(r.sample?t('شخص افتراضي','Sample person'):r.person)+'</strong> <span class="meta">'+
  esc((r.kind==='shoe'?t('حذاء ','Shoe '):t('قفاز ','Glove '))+r.code)+'</span></p>'+
  '<p class="meta">'+(v.verdict==='pass'?t('يصلح للبس','PASS to wear'):v.verdict==='reject'?t('مرفوض — استبدل قبل العمل','REJECT — replace before work'):t('فحص غير مكتمل','Incomplete check'))+
  ' · '+t('قرر: ','Decided by ')+esc(r.sample?t('مهندس افتراضي','Sample engineer'):r.decider)+(r.replaceBy?' · '+t('استبدال قبل ','Replace by ')+esc(r.replaceBy):'')+'</p>'+
  (r.sample?'':'<div class="row"><button type="button" class="small alt" data-editppe="'+esc(r.uid)+'">'+t('تعديل','Edit')+'</button><button type="button" class="small danger2" data-delppe="'+esc(r.uid)+'">'+t('حذف','Delete')+'</button></div>')+'</div>';}).join('')+
 '<div class="row"><button type="button" id="ppeShare">'+t('مشاركة ملف Word — التقرير','Share Word file — report')+'</button>'+
 '<button type="button" class="alt" id="ppeXlsx">'+t('تنزيل Excel ‏(.xlsx)','Download Excel (.xlsx)')+'</button>'+
 '<button type="button" class="alt" id="ppePrint">'+t('طباعة / حفظ PDF','Print / save PDF')+'</button></div>'+
 '<h3>'+t(editPpe?'تعديل فحص محفوظ':'فحص قبل اللبس جديد',editPpe?'Edit saved check':'New pre-wear check')+'</h3>'+
 '<label>'+t('اسم الشخص','Person name')+'</label><input id="ppe_person" type="text">'+
 '<label>'+t('النوع','Type')+'</label><select id="ppe_kind"><option value="shoe">'+t('حذاء','Shoe')+'</option><option value="glove">'+t('قفاز','Glove')+'</option></select>'+
 '<label>'+t('الكود على العلامة','Code on the marking')+'</label><input id="ppe_code" type="text">'+
 P.CHECKS.map(c=>'<label>'+esc(lang==='en'?c.en:c.ar)+'</label><select id="ppe_chk_'+c.id+'">'+
  '<option value="">'+t('لسه ما اتفحصش','Not checked yet')+'</option><option value="1">'+t('سليم','OK')+'</option><option value="0">'+t('فيه مشكلة','Problem')+'</option></select>').join('')+
 '<label>'+t('اسم المهندس المقرر','Deciding engineer')+'</label><input id="ppe_decider" type="text">'+
 '<label>'+t('استبدال قبل (إن لزم)','Replace by (if needed)')+'</label><input id="ppe_replace" type="date">'+
 '<div class="row"><button type="button" id="ppeAdd">'+t(editPpe?'حفظ التعديل':'احفظ الفحص',editPpe?'Save edit':'Save check')+'</button>'+(editPpe?'<button type="button" class="alt" id="ppeCancelEdit">'+t('إلغاء التعديل','Cancel edit')+'</button>':'')+'</div><p class="note" id="ppeMsg"></p></div>';
 $('ppeBack').onclick=()=>window.HSEyeModulesUI&&window.HSEyeModulesUI.renderHome();
 $('ppeShoeBtn').onclick=()=>{const code=$('ppeShoeCode').value;const e=P.explainShoe(code);
  if(!e.ok){$('ppeShoeOut').textContent=t('كود غير معروف — راجع العلامة وتعليمات المصنع.','Unknown code — check marking and manufacturer instructions.');return;}
  const needs=P.SHOE_NEEDS.filter(n=>$('ppeNeed_'+n.id).checked).map(n=>n.id);
  const f=P.shoeFit(code,needs);
  $('ppeShoeOut').textContent=e.code+': '+(lang==='en'?e.en:e.ar)+' — '+
   (f.ok?t('مناسب للاحتياجات المختارة، والقرار النهائي للمهندس.','Fits the selected needs; final decision is the engineer’s.')
        :t('ناقص: ','Missing: ')+f.missing.map(id=>{const n=P.SHOE_NEEDS.find(x=>x.id===id);return lang==='en'?n.en:n.ar;}).join('، '));};
 $('ppeGloveBtn').onclick=()=>{const g=P.explainGlove($('ppeGloveCode').value);
  $('ppeGloveOut').innerHTML=g.ok?g.rows.map(r=>'<p class="meta">'+r.pos+'. '+esc(lang==='en'?r.en:r.ar)+': <strong>'+esc(r.value)+'</strong> — '+esc(lang==='en'?r.note:r.noteAr)+'</p>').join('')+
   '<p class="note">'+esc(lang==='en'?g.warnEn:g.warnAr)+'</p>'
   :'<p class="note">'+t('شكل الكود غير صحيح — مثال 4543C، وX تعني غير مختبر.','Invalid code format — e.g. 4543C; X means not tested.')+'</p>';};
 $('ppeShare').onclick=()=>share(report());
 if(window.HSEyeIntlForms&&window.HSEyeIntlForms.mountActions)window.HSEyeIntlForms.mountActions($('ppeShare'),()=>report(),lang,'ppe');
 $('ppeXlsx').onclick=()=>{const a=document.createElement('a');
  a.href=URL.createObjectURL(new Blob([window.HSEyeExcel.workbookFromDelimited(P.tableText(store.list,lang),lang==='en'?'PPE checks':'فحص مهمات الوقاية',lang!=='en')],{type:'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet'}));
  a.download='hseye-ppe-checks.xlsx';a.click();};
 $('ppePrint').onclick=()=>printReport(report());
 $('ppeAdd').onclick=()=>{if(!editPpe&&!P.canSave(own().length,!isDemo())){$('ppeMsg').textContent=t('وصلت لحد النسخة التجريبية (10 فحوص).','Demo limit reached (10 checks).');return;}
  const answers={};P.CHECKS.forEach(c=>{const v=$('ppe_chk_'+c.id).value;
   if(v==='1')answers[c.id]=true;else if(v==='0')answers[c.id]=false;});
  const o={person:$('ppe_person').value.trim(),kind:$('ppe_kind').value,
   code:$('ppe_code').value.trim().toUpperCase(),answers:answers,
   decider:$('ppe_decider').value.trim(),replaceBy:$('ppe_replace').value||''};
  const v=P.validate(o);if(!v.ok){$('ppeMsg').textContent=lang==='en'?'Check: person, type, a valid shoe/glove code, and deciding engineer.':v.errors.join(' — ');return;}
  if(editPpe){const old=store.list.find(a=>a.uid===editPpe);if(!old){editPpe=null;render();return;}
   store.list=store.list.map(a=>a.uid===editPpe?Object.assign({},a,o,{uid:a.uid}):a);editPpe=null;}
  else{o.uid='PPE-'+Date.now().toString(36).toUpperCase();store.list.unshift(o);}
  save();render();};
 const ppeCancel=$('ppeCancelEdit');if(ppeCancel)ppeCancel.onclick=()=>{editPpe=null;render();};
 document.querySelectorAll('[data-editppe]').forEach(b=>b.onclick=()=>{const r=store.list.find(a=>a.uid===b.dataset.editppe);
  if(!r||r.sample)return;editPpe=r.uid;render();
  $('ppe_person').value=r.person||'';$('ppe_kind').value=r.kind;$('ppe_code').value=r.code||'';
  P.CHECKS.forEach(c=>{const v=(r.answers||{})[c.id];$('ppe_chk_'+c.id).value=v===true?'1':v===false?'0':'';});
  $('ppe_decider').value=r.decider||'';$('ppe_replace').value=r.replaceBy||'';
  const f=$('ppe_person');if(f.scrollIntoView)f.scrollIntoView({behavior:'smooth',block:'center'});if(f.focus)f.focus();});
 document.querySelectorAll('[data-delppe]').forEach(b=>b.onclick=()=>{if(editPpe===b.dataset.delppe)editPpe=null;
  store.list=store.list.filter(a=>a.uid!==b.dataset.delppe);save();render();});
 window.scrollTo({top:0});}
function mountHome(el){if(!el)return;lang=localStorage.getItem('safety-inspection-lang')==='en'?'en':'ar';
 const bad=store.list.filter(r=>P.checkVerdict(r.answers).verdict==='reject').length;
 const div=document.createElement('div');div.className='card';
 div.innerHTML='<h2>'+t('مهمات الوقاية PPE','PPE')+'</h2>'+
 (bad?'<p class="note">⛔ '+bad+' '+t('فحص مرفوض — استبدال قبل العمل.','rejected check(s) — replace before work.')+'</p>':'')+
 '<div class="mod-grid"><button type="button" class="mod-tile" id="ppeTile"><strong>🦺 '+t('اختار وافحص قبل ما تلبس','Choose & check before you wear')+'</strong><span>'+
 t('تفسير كود الحذاء والقفاز خانة خانة وفحص قبل اللبس بقرار مهندس.','Shoe/glove code explained slot by slot and a pre-wear check with engineer decision.')+
 '</span></button></div>'+demoNote();el.appendChild(div);
 div.querySelector('#ppeTile').onclick=render;}
window.HSEyePPEUI={mountHome,render};})();
