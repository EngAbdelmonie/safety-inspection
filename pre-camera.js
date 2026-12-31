/* Pre-camera daily follow-up: explicit status/place/owner filters,
   quick search by word or record number, repeated-hazard/place charts,
   and one-tap quick actions. Real device records only. */
(function(){
'use strict';
function lang(){try{return localStorage.getItem('safety-inspection-lang')==='en'?'en':'ar'}catch(e){return'ar'}}
function t(ar,en){return lang()==='en'?en:ar}
function esc(s){return String(s==null?'':s).replace(/[&<>"']/g,function(c){return{'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]})}
function records(){try{var d=JSON.parse(localStorage.getItem('safety-inspection-v2')||'{}');return Array.isArray(d.records)?d.records:[]}catch(e){return[]}}
function statusKey(r){if(r.status==='مغلقة'||r.status==='closed')return'closed';if(r.escalated||r.status==='متأخرة'||r.status==='overdue'||(r.dueAt&&new Date(r.dueAt).getTime()<Date.now()))return'overdue';return'open'}
function placeOf(r){return String(r.place||r.location||r.area||r.site||'').trim()}
function hazardOf(r){return String(lang()==='en'?(r.hazardTypeEn||r.categoryEn||r.hazardType||r.category||''):(r.hazardType||r.category||r.hazardTypeEn||r.categoryEn||'')).trim()}
function topCounts(fn){var m={};records().forEach(function(r){var k=fn(r);if(k)m[k]=(m[k]||0)+1});return Object.keys(m).map(function(k){return[k,m[k]]}).sort(function(a,b){return b[1]-a[1]}).slice(0,5)}
function bars(rows,empty){if(!rows.length)return'<p class="note">'+esc(empty)+'</p>';var max=rows[0][1];return rows.map(function(x){return'<div style="display:grid;grid-template-columns:minmax(90px,1fr) 2fr 28px;gap:8px;align-items:center;margin:7px 0"><span>'+esc(x[0])+'</span><span style="height:16px;background:#e8f7ee;border-radius:99px;overflow:hidden"><i style="display:block;height:100%;width:'+Math.round(100*x[1]/max)+'%;background:#22c55e"></i></span><strong>'+x[1]+'</strong></div>'}).join('')}
function go(panel){var b=document.querySelector('.tabs [data-panel="'+panel+'"]');if(b)b.click();else if(window.showPanel)window.showPanel(panel)}
function renderHome(){
 var host=document.getElementById('preCameraHome');if(!host)return;
 host.innerHTML='<div class="card" id="pcQuickCard"><h2>'+t('الإجراءات السريعة','Quick actions')+'</h2><div class="row">'+
 '<button type="button" data-pc-go="camera">'+t('ملاحظة جديدة بالكاميرا','New camera observation')+'</button>'+
 '<button type="button" class="alt" data-pc-go="inspect">'+t('بدء تفتيش','Start inspection')+'</button>'+
 '<button type="button" class="alt" data-pc-go="report">'+t('فتح التقرير','Open report')+'</button></div></div>'+
 '<div class="card" id="pcChartsCard"><h2>'+t('الرسوم البيانية','Charts')+'</h2>'+
 '<h3>'+t('المخاطر المتكررة','Repeated hazards')+'</h3>'+bars(topCounts(hazardOf),t('لا مخاطر مسجلة بعد — صوّر أول ملاحظة وحدد نوع الخطر.','No hazards recorded yet — capture an observation and set its hazard type.'))+
 '<h3>'+t('الأماكن المحتاجة اهتمامًا','Places needing attention')+'</h3>'+bars(topCounts(placeOf),t('لا أماكن مسجلة بعد — اكتب مكان الخطر عند الحفظ.','No places recorded yet — enter the hazard place when saving.'))+'</div>';
 host.querySelectorAll('[data-pc-go]').forEach(function(b){b.onclick=function(){go(b.getAttribute('data-pc-go'))}});
}
var filter={status:'all',place:'',owner:''};
function uniq(fn){var s={};records().forEach(function(r){var v=fn(r);if(v)s[v]=1});return Object.keys(s).sort()}
function options(vals,all,cur){return'<option value="">'+esc(all)+'</option>'+vals.map(function(v){return'<option value="'+esc(v)+'"'+(v===cur?' selected':'')+'>'+esc(v)+'</option>'}).join('')}
function applyFilter(){
 var byId={};records().forEach(function(r){byId[r.id]=r});var shown=0;
 document.querySelectorAll('#actList .rec-card,#actList .corr-item').forEach(function(card){
  var id=(card.id||'').replace(/^rec-/,'');var r=byId[id];var ok=true;
  if(r){if(filter.status!=='all'&&statusKey(r)!==filter.status)ok=false;if(filter.place&&placeOf(r)!==filter.place)ok=false;if(filter.owner&&String(r.owner||'').trim()!==filter.owner)ok=false}
  else if(filter.status==='closed'||filter.status==='overdue'||filter.place||filter.owner)ok=false;
  card.style.display=ok?'':'none';if(ok)shown++;
 });
 document.querySelectorAll('#actList .grp-head').forEach(function(h){var n=h.nextElementSibling,any=false;while(n&&!n.classList.contains('grp-head')){if(n.style.display!=='none')any=true;n=n.nextElementSibling}h.style.display=any?'':'none'});
 var no=document.getElementById('actNoMatch');if(no&&records().length)no.style.display=shown?'none':'';
 var st=document.getElementById('pcFilterStatus');if(st)st.textContent=t('المعروض بعد الفلترة: ','Shown after filtering: ')+shown;
}
function renderFilters(){
 var host=document.getElementById('preCameraFilters');if(!host)return;
 var places=uniq(placeOf),owners=uniq(function(r){return String(r.owner||'').trim()});
 host.innerHTML='<h3>'+t('الفلترة حسب الحالة','Filter by status')+'</h3><div class="row" role="group" aria-label="'+t('الفلترة حسب الحالة','Filter by status')+'">'+
 [['all','الكل','All'],['open','مفتوحة','Open'],['overdue','متأخرة','Overdue'],['closed','مغلقة','Closed']].map(function(x){return'<button type="button" class="small'+(filter.status===x[0]?'':' alt')+'" data-pc-status="'+x[0]+'" aria-pressed="'+(filter.status===x[0])+'">'+t(x[1],x[2])+'</button>'}).join('')+'</div>'+
 '<h3>'+t('الفلترة حسب المكان والمسؤول','Filter by place and owner')+'</h3>'+
 '<label>'+t('المكان','Place')+'</label><select id="pcPlace">'+options(places,t('كل الأماكن','All places'),filter.place)+'</select>'+
 '<label>'+t('المسؤول','Owner')+'</label><select id="pcOwner">'+options(owners,t('كل المسؤولين','All owners'),filter.owner)+'</select>'+
 '<p class="note">'+t('البحث السريع: اكتب كلمة من الملاحظة أو رقمها في خانة البحث فوق.','Quick search: type a word from the observation or its number in the search box above.')+'</p>'+
 '<div class="row"><button type="button" class="small alt" id="pcClear">'+t('مسح الفلاتر','Clear filters')+'</button></div><p class="note" id="pcFilterStatus" role="status"></p>';
 host.querySelectorAll('[data-pc-status]').forEach(function(b){b.onclick=function(){filter.status=b.getAttribute('data-pc-status');renderFilters();applyFilter()}});
 var p=document.getElementById('pcPlace'),o=document.getElementById('pcOwner');
 if(p)p.onchange=function(){filter.place=p.value;applyFilter()};
 if(o)o.onchange=function(){filter.owner=o.value;applyFilter()};
 var c=document.getElementById('pcClear');if(c)c.onclick=function(){filter={status:'all',place:'',owner:''};var s=document.getElementById('actSearch');if(s){s.value='';s.dispatchEvent(new Event('input',{bubbles:true}))}renderFilters();setTimeout(applyFilter,30)};
 applyFilter();
}
function mount(){
 var overview=document.querySelector('section.panel[data-panel="overview"]');
 if(overview&&!document.getElementById('preCameraHome')){var h=document.createElement('div');h.id='preCameraHome';var oh=document.getElementById('ownerIssuerHome');if(oh&&oh.parentNode===overview)overview.insertBefore(h,oh.nextSibling);else overview.insertBefore(h,overview.firstChild)}
 var search=document.getElementById('actSearch');
 if(search&&!document.getElementById('preCameraFilters')){search.placeholder=t('بحث سريع: كلمة الملاحظة أو رقمها…','Quick search: observation word or number…');var f=document.createElement('div');f.id='preCameraFilters';search.parentNode.insertBefore(f,search.nextSibling)}
 renderHome();renderFilters();
 document.addEventListener('click',function(e){if(e.target&&(e.target.id==='langAr'||e.target.id==='langEn'))setTimeout(function(){var s=document.getElementById('actSearch');if(s)s.placeholder=t('بحث سريع: كلمة الملاحظة أو رقمها…','Quick search: observation word or number…');renderHome();renderFilters()},60)});
 var list=document.getElementById('actList');
 if(list&&window.MutationObserver){var busy=false;new MutationObserver(function(){if(busy)return;busy=true;setTimeout(function(){busy=false;renderHome();renderFilters()},80)}).observe(list,{childList:true})}
}
if(typeof module!=='undefined'&&module.exports)module.exports={statusKey:statusKey,placeOf:placeOf,hazardOf:hazardOf};
else if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',mount);else mount();
})();
