/* Owner order 2026-12-29: every form offers two clear paths —
   fill directly inside HSEye, or upload the engineer's own Word form.
   Fix 2026-12-29 (owner phone, E8: options card but no fields):
   the card is added only where real fields exist, sits immediately
   above the form, and the fields under it are revealed at once —
   short-pages must never leave them hidden behind the card. */
(function(){
'use strict';
function lang(){return document.documentElement.lang==='en'?'en':'ar';}
function firstField(root){
 return root.querySelector('#modForm input:not([type=file]):not([type=hidden]),#modForm textarea,#modForm select,'+
  'input:not([type=file]):not([type=hidden]),textarea,select');
}
/* Reveal every field of this form now: strip the short-pages hiding
   class from the whole form screen, then let short-pages re-page it
   as the single form page it now is. Inline display:none (report
   previews etc.) is untouched. */
function reveal(root){
 root.classList.remove('sp-hide');
 root.querySelectorAll('.sp-hide').forEach(function(e){e.classList.remove('sp-hide');});
 var sp=window.HSEyeShortPages;
 if(sp&&sp.state&&sp.state.section==='modules'&&sp.render)sp.render(false);
}
function decorate(){
 var root=document.getElementById('modulesRoot');if(!root)return;
 if(root.querySelector('#ownFormHome'))return; /* modules home */
 if(root.querySelector('#ofFile'))return; /* own-form screen itself */
 if(root.querySelector('.form-options-card'))return;
 var heading=root.querySelector('h2');if(!heading)return;
 /* No fields on this screen (locked plan card, report-only view):
    an options card there promises a form that is not present. */
 if(!firstField(root))return;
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
 /* Immediately above the fields: inside the form card, right before
    #modForm, so the first field follows the card with nothing between.
    Other tool screens keep the card at the top of the screen. */
 var form=root.querySelector('#modForm');
 if(form&&form.parentNode)form.parentNode.insertBefore(card,form);
 else root.insertBefore(card,root.firstChild);
 reveal(root);
 card.querySelector('.form-opt-direct').onclick=function(){
  reveal(root);
  var first=firstField(root);
  if(first){first.scrollIntoView({behavior:'smooth',block:'center'});setTimeout(function(){first.focus({preventScroll:true});},350);}
 };
 card.querySelector('.form-opt-upload').onclick=function(){
  if(window.HSEyeOwnFormUI)window.HSEyeOwnFormUI.render();
 };
}
function start(){
 var root=document.getElementById('modulesRoot');if(!root)return;
 new MutationObserver(function(){setTimeout(decorate,60);}).observe(root,{childList:true,subtree:true});
 decorate();
}
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',start);else start();
window.HSEyeFormOptions={decorate:decorate,reveal:reveal};
})();
