/* Owner order 2026-12-29: every form offers two clear paths —
   fill directly inside HSEye, or upload the engineer's own Word form. */
(function(){
'use strict';
function lang(){return document.documentElement.lang==='en'?'en':'ar';}
function decorate(){
 var root=document.getElementById('modulesRoot');if(!root)return;
 if(root.querySelector('#ownFormHome'))return; /* modules home */
 if(root.querySelector('#ofFile'))return; /* own-form screen itself */
 if(root.querySelector('.form-options-card'))return;
 var heading=root.querySelector('h2');if(!heading)return;
 var en=lang()==='en';
 var card=document.createElement('div');card.className='card form-options-card no-print';
 card.style.cssText='border:2px solid #22c55e;background:#f0fdf4;padding:14px;margin:0 0 12px';
 card.innerHTML='<strong style="display:block;font-size:17px;color:#0f2d5b;margin-bottom:10px">'+
  (en?'Choose how to fill this form':'اختر طريقة تعبئة هذا النموذج')+'</strong>'+
  '<div style="display:grid;grid-template-columns:1fr;gap:9px">'+
  '<button type="button" class="form-opt-direct" style="min-height:52px;border-radius:12px;border:0;background:#15803d;color:#fff;font:inherit;font-weight:900;font-size:16px;cursor:pointer">✍️ '+
  (en?'Fill directly inside HSEye':'تعبئة مباشرة داخل عين السلامة')+'</button>'+
  '<button type="button" class="form-opt-upload" style="min-height:52px;border-radius:12px;border:2px solid #0f2d5b;background:#fff;color:#0f2d5b;font:inherit;font-weight:900;font-size:16px;cursor:pointer">📄 '+
  (en?'Upload my own Word form (.docx)':'ارفع فورم المهندس Word ‏(.docx)')+'</button></div>'+
  '<p style="margin:9px 0 0;color:#475569;font-size:13.5px;line-height:1.6">'+
  (en?'Your uploaded form stays on your device; fields are detected, you review, then export it filled.':'فورمك المرفوع يبقى على جهازك؛ تُكتشف حقوله وتراجعها ثم تصدّره ممتلئًا.')+'</p>';
 root.insertBefore(card,root.firstChild);
 card.querySelector('.form-opt-direct').onclick=function(){
  var first=root.querySelector('input:not([type=file]):not([type=hidden]),textarea,select');
  if(first){first.scrollIntoView({behavior:'smooth',block:'center'});setTimeout(function(){first.focus({preventScroll:true});},350);}
 };
 card.querySelector('.form-opt-upload').onclick=function(){
  if(window.HSEyeOwnFormUI)window.HSEyeOwnFormUI.render();
 };
}
function start(){
 var root=document.getElementById('modulesRoot');if(!root)return;
 new MutationObserver(function(){setTimeout(decorate,60);}).observe(root,{childList:true,subtree:false});
 decorate();
}
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',start);else start();
window.HSEyeFormOptions={decorate:decorate};
})();
