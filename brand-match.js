/* Brand match 2026-12-28: visual layer matching owner reference images.
   White base, navy #0F2D5B text/nav, green #22C55E/#15803D, orange #F97316 CTA only.
   UI only: no logic, data, feature or price change. Old logo shape kept. */
(function(){
'use strict';
var css=[
"body{background:#f7faf8}",
"header{min-height:56px;padding:6px 14px;gap:8px}",
"header .logo{gap:8px}header h1{font-size:19px;font-weight:900}",
"header .logo img.brand-mark{height:38px;width:auto}",
".badge{font-size:13px;padding:3px 8px;border-radius:999px;flex:none}",
".lang-toggle button{min-height:48px;min-width:48px;padding:4px 10px;font-size:13px}",
".more-btn{width:48px;height:48px;border-radius:10px}",
"main{padding:14px 14px 96px;max-width:none}",
".card{border:1px solid #e2e8f0;border-radius:18px;box-shadow:0 1px 3px rgba(15,45,91,.05);padding:18px}",
".card h2{font-size:20px;font-weight:900}",
/* short-pages pager: compact, no oval chips */
".sp-bar{display:flex;align-items:center;gap:8px;background:#fff;border:1px solid #e2e8f0;border-radius:14px;padding:8px 10px;margin:0 0 10px}",
".sp-bar button{min-height:40px;border-radius:10px;border:1px solid #e2e8f0;background:#fff;color:#0f2d5b;font-weight:800;padding:6px 14px}",
".sp-title{font-weight:900;color:#0f2d5b;flex:1;text-align:center}",
".sp-index{display:grid!important;grid-template-columns:1fr!important;overflow-x:hidden!important;overflow-y:auto;max-height:248px;touch-action:pan-y;gap:6px;margin:0 0 12px;padding:5px 8px;-webkit-overflow-scrolling:touch}",
".sp-index button{white-space:normal;width:100%;display:flex;align-items:center;justify-content:center;border:1px solid #e2e8f0;background:#fff;color:#0f2d5b;border-radius:12px;min-height:56px;text-align:center;padding:6px 8px;font-weight:800;font-size:13.5px;line-height:1.3}",
".sp-index button.on{background:#15803d;border-color:#15803d;color:#fff}",
/* overview = reference home */
".bm-welcome{margin:4px 2px 12px}.bm-welcome h2{margin:0;font-size:28px;font-weight:900;color:#0f2d5b}.bm-welcome p{margin:2px 0 0;color:#64748b;font-size:16px}",
".ctx-line{width:100%;display:flex;justify-content:space-between;align-items:center;background:#e8f7ee;border:0;border-radius:16px;padding:16px;min-height:64px;font-size:16px;font-weight:800;color:#0f2d5b;text-align:start}",
".ctx-date{color:#64748b;font-weight:700;font-size:13.5px}",
"#journeyCard{border:0;box-shadow:none;padding:0;background:transparent}",
"#journeyCard>h2{display:none}",
".journey-grid{display:grid;grid-template-columns:1fr;gap:12px}",
".journey-grid button{display:flex;align-items:center;gap:14px;width:100%;min-height:78px;border:1px solid #e2e8f0;border-radius:18px;background:#fff;color:#0f2d5b;font-size:19px;font-weight:900;text-align:start;padding:14px 18px;box-shadow:0 1px 3px rgba(15,45,91,.05)}",
".journey-grid button .bm-ic{flex:0 0 52px;width:52px;height:52px;border-radius:50%;background:#e8f7ee;color:#15803d;display:flex;align-items:center;justify-content:center;font-size:25px}",
".journey-grid button .bm-sub{display:block;font-size:13.5px;font-weight:700;color:#64748b;margin-top:2px}",
".journey-grid button:first-child{background:linear-gradient(135deg,#fb923c,#f97316);border-color:#f97316;color:#fff;min-height:92px;font-size:24px}",
".journey-grid button:first-child .bm-ic{background:rgba(255,255,255,.25);color:#fff}",
".journey-grid button:first-child .bm-sub{color:#ffedd5}",
".journey-grid button .bm-badge{display:none!important}",
".attn-card{background:#fff}.attn-empty{color:#15803d;font-weight:800}",
".big-actions{display:grid;grid-template-columns:1fr;gap:12px}",
".big-actions button{min-height:64px;border-radius:16px;font-size:17px;font-weight:900}",
".ba-camera{background:#15803d;color:#fff;border:0}.ba-inspect{background:#fff;color:#0f2d5b;border:1.5px solid #15803d}",
".counters{display:grid;grid-template-columns:repeat(3,1fr);gap:10px}",
".counter{background:#fff;border:1px solid #e2e8f0;border-radius:16px;padding:14px 8px}",
".counter .num{font-size:30px;font-weight:900;color:#15803d}.counter .lbl{color:#64748b;font-weight:800}",
"#cntOverdue{color:#0f2d5b}",
".ring-wrap{width:120px;height:120px}.pct{font-size:34px;font-weight:900;color:#0f2d5b}",
/* inspect: category rows like reference */
"#catIndex,.cat-index{display:grid!important;grid-template-columns:1fr;overflow:visible;max-height:none;gap:8px;margin:0 0 14px}",
".cat-chip{display:flex!important;border-radius:16px!important;align-items:center;justify-content:space-between;gap:10px;width:100%;min-height:68px;border:1px solid #e2e8f0;border-radius:16px;background:#fff;color:#0f2d5b;font-size:16.5px;font-weight:900;padding:12px 16px;text-align:start}",
".cat-chip.on{border-color:#22c55e;background:#e8f7ee}",
/* camera */
"[data-panel=camera] .row button{min-height:60px;border-radius:16px;font-size:17px;font-weight:900}",
"#photoBtn{background:#f97316;color:#fff;border:0;flex:1 1 100%}",
".frames-empty,.empty-state{border:1.5px dashed #bbf7d0;background:#f0fdf4;border-radius:18px;padding:22px;text-align:center}",
/* modules tiles as clean rows/cards */
".mod-tile{display:block;width:100%;text-align:start;background:#fff;border:1px solid #e2e8f0;border-radius:16px;padding:16px;margin:0 0 10px;color:#0f2d5b;box-shadow:0 1px 3px rgba(15,45,91,.05)}",
".mod-tile strong{font-size:17px;font-weight:900;display:block}.mod-tile span{color:#64748b;font-size:14px;line-height:1.6}",
/* inputs/buttons */
"input,textarea,select{border:1.5px solid #e2e8f0;border-radius:12px;min-height:50px;padding:10px 14px;font-size:16px;background:#fff;color:#0f2d5b}",
"input:focus,textarea:focus,select:focus{border-color:#22c55e;outline:3px solid rgba(34,197,94,.18)}",
".row button,.small{border-radius:12px;min-height:50px;font-weight:900}",
"button.alt{background:#e8f7ee;color:#15803d;border:1px solid #bbf7d0}",
/* bottom nav reference */
"nav.tabs{background:#fff;border-top:1px solid #e2e8f0;box-shadow:0 -4px 18px rgba(15,45,91,.06)}",
"nav.tabs button{color:#64748b;font-weight:800;min-height:64px}",
"nav.tabs button.active{color:#15803d;background:#e8f7ee;border-top:3px solid #22c55e}",
"nav.tabs svg{width:26px;height:26px}",
/* sidebar desktop navy, active green (reference) */
"#deskSidebar{background:#0f2d5b!important;color:#fff}",
"#deskSidebar .ds-item{color:#e2e8f0;border-radius:10px}",
"#deskSidebar .ds-item.on,#deskSidebar .ds-item.active{background:#15803d!important;color:#fff!important}",
"#deskSidebar .ds-toggle{background:#fff!important;color:#0f2d5b!important;border:1.5px solid #cbd5e1!important;min-height:48px!important;border-radius:14px!important;font-weight:900}",
".sp-bar{flex-wrap:wrap}.sp-title{white-space:normal;overflow:visible;text-overflow:clip;font-size:15px;flex:1 1 130px;min-width:0;line-height:1.35}",
"@media(max-width:640px){#licBadge{display:inline-block}header{gap:4px;padding:6px 8px}header h1{white-space:nowrap;font-size:15px}header .logo img.brand-mark{height:28px}}",
"@media(min-width:1024px){main{padding:20px 26px 40px}.journey-grid{grid-template-columns:1fr}.cat-index{grid-template-columns:1fr!important;overflow-x:hidden!important}.counters .num{font-size:36px}}",
"@media(max-width:640px){header{min-height:52px;height:52px;padding:4px 6px}nav.tabs button{font-size:12px;padding-inline:1px;overflow:visible}nav.tabs .tab-label{overflow:visible;white-space:nowrap}nav.tabs .cnt{inset-inline-end:-4px;top:-7px}#deskSidebar.collapsed{padding:0}#deskSidebar .ds-head{padding:5px 8px}#deskSidebar .ds-toggle{min-height:44px!important}.bm-welcome h2{font-size:25px}.journey-grid button{font-size:17.5px;min-height:72px}.journey-grid button:first-child{font-size:21px;min-height:86px}header h1{font-size:14px;overflow:visible;text-overflow:clip}.badge{font-size:11px;padding:2px 6px}.lang-toggle button{padding:4px 6px;font-size:12px}header .logo img.brand-mark{height:24px}#deskSidebar .ds-scroll{padding-bottom:96px!important}}",
/* owner 2026-12-30: every icon/menu list stacked under each other, never right/left */
".sp-index,.sp-hub,#catIndex,.cat-index,.mod-grid,.journey-grid,.big-actions{display:grid!important;grid-template-columns:1fr!important;overflow-x:hidden!important;touch-action:pan-y}",
".sp-index button,.sp-hub a,.cat-chip,.mod-tile,.journey-grid button,.big-actions button{width:100%!important;max-width:100%}",
".scope-presets,.scope-chips{display:flex!important;flex-direction:column!important;align-items:stretch!important;overflow-x:hidden!important}",
".scope-presets button,.scope-chip{width:100%}",
".sp-bar{flex-direction:column!important;align-items:stretch!important;overflow-x:hidden!important}.sp-bar button{width:100%}",
"#deskSidebar .ds-navbtns{flex-direction:column!important}#deskSidebar .ds-item{width:100%!important}",
"html,body{overflow-x:hidden!important;overscroll-behavior-x:none}"
].join('\n');
var st=document.createElement('style');st.id='brandMatchCss';st.textContent=css;document.head.appendChild(st);
function lang(){return document.documentElement.lang==='en'?'en':'ar';}
function decorate(){
 var ar=lang()==='ar';
 var ov=document.querySelector('section.panel[data-panel="overview"]');
 if(ov){
  var w=ov.querySelector('.bm-welcome');
  if(!w){w=document.createElement('div');w.className='bm-welcome no-print';ov.insertBefore(w,ov.firstChild);}
  if(w.dataset.lang!==lang()){w.dataset.lang=lang();
   w.innerHTML='<h2>'+(ar?'مرحبًا بك':'Welcome')+'</h2><p>'+(ar?'في عين السلامة — بيئة أكثر أمانًا لليوم والغد':'to HSEye — a safer workplace, today and tomorrow')+'</p>';}
 }
 var icons={journeyCamera:['▶',ar?'ابدأ جولة تفتيش':'Start an inspection tour',ar?'ابدأ جولة تفتيش جديدة':'Begin a new inspection tour'],
  journeyInspect:['📷',ar?'صوّر ملاحظة':'Photograph a finding',ar?'التقط صورة وسجّل ملاحظة':'Capture a photo and record a finding'],
  journeyActions:['🕐',ar?'إجراءات اليوم':'Today actions',ar?'الملاحظات والإجراءات المستحقة':'Findings and actions due'],
  journeyReport:['📊',ar?'التقرير':'Report',ar?'عرض التقارير والملخصات':'View reports and summaries']};
 Object.keys(icons).forEach(function(id){
  var b=document.getElementById(id);if(!b||b.dataset.bm===lang())return;b.dataset.bm=lang();
  var d=icons[id];
  b.innerHTML='<span class="bm-ic" aria-hidden="true">'+d[0]+'</span><span>'+d[1]+'<span class="bm-sub">'+d[2]+'</span></span>';
 });
 /* overdue badge on actions row from real counter */
 /* owner 2026-12-30: no red overdue mark on Actions */
 var ja=document.getElementById('journeyActions');
 if(ja){var old=ja.querySelector('.bm-badge');if(old)old.remove();}
}
/* Reference home order: start tour -> inspection, photograph -> camera.
   Capture-phase remap of the two journey buttons only; logic untouched. */
document.addEventListener('click',function(e){
 var b=e.target.closest&&e.target.closest('#journeyCamera,#journeyInspect');if(!b)return;
 e.preventDefault();e.stopImmediatePropagation();
 var panel=b.id==='journeyCamera'?'inspect':'camera';
 var tab=document.querySelector('nav.tabs button[data-panel="'+panel+'"]');if(tab)tab.click();
},true);
function openParam(){try{var q=new URLSearchParams(location.search).get('open');if(!q)return;
 var idx=q==='change-gate'?35:(q==='risk-assessment'?36:-1);if(idx<0)return;
 var tries=0;var iv=setInterval(function(){tries++;var items=document.querySelectorAll('#deskSidebar .ds-item');
  if(items[idx]){clearInterval(iv);items[idx].click();}
  if(tries>20)clearInterval(iv);},400);}catch(e){}}
new MutationObserver(decorate).observe(document.documentElement,{attributes:true,attributeFilter:['lang','dir']});
document.addEventListener('click',function(e){if(e.target.closest&&e.target.closest('.lang-toggle')){setTimeout(decorate,0);setTimeout(decorate,150);}});
document.addEventListener('DOMContentLoaded',function(){decorate();setTimeout(decorate,600);setInterval(decorate,1000);openParam();});
if(document.readyState!=='loading'){decorate();setTimeout(decorate,600);}
})();
