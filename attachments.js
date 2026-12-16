/* HSEye v9 report attachments UI — mounted in the Report panel.
   Photos, video attachments/links, company + consultant logos, signature.
   Nothing is uploaded: images are downscaled and kept on this device,
   videos keep only a poster thumbnail + name/size/duration (+ optional
   link). Demo mirrors the modules: stamped annex, capped attachments;
   every paid tier prints clean. */
(function(){
'use strict';
const A=window.HSEyeAttachmentsLogic; if(!A)return;
const LS='hseye-attachments-v9';
let lang=localStorage.getItem('safety-inspection-lang')==='en'?'en':'ar';
let state=A.emptyState();
try{state=A.normalizeState(JSON.parse(localStorage.getItem(LS)||'null'));}catch(e){}
const $=id=>document.getElementById(id);
const esc=s=>String(s==null?'':s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
const t=(ar,en)=>lang==='en'?en:ar;
function tier(){try{return window.HSEyeCurrentTier?window.HSEyeCurrentTier():'demo';}catch(e){return'demo';}}
function isDemo(){return A.isDemoTier(tier());}
let msg='',msgKind='';
function setMsg(m,kind){msg=m||'';msgKind=kind||'';const el=$('attMsg');
 if(el){el.textContent=msg;el.className='warn'+(msg?' show':'')+(kind==='err'?' err':kind==='ok'?' ok':'');}}
function save(){
 try{localStorage.setItem(LS,JSON.stringify(state));return true;}
 catch(e){setMsg(t('مساحة الحفظ على الجهاز امتلأت — احذف مرفقًا أو صغّر الصور ثم حاول مرة أخرى. المرفق ظاهر الآن لكنه قد لا يبقى بعد إغلاق البرنامج.',
  'Device storage is full — remove an attachment or use smaller photos, then try again. It shows now but may not survive closing the app.'),'err');return false;}}
function counts(){return{photos:state.photos.length,videos:state.videos.length};}
function limitMsg(kind){
 const lim=A.limitsFor(tier())[kind==='video'?'videos':'photos'];
 return isDemo()
  ?t('وصلت لحد النسخة التجريبية ('+lim+' '+(kind==='video'?'فيديو':'صور')+'). فعّل اشتراكك لمرفقات بلا حد تجريبي وبلا ختم.',
     'Demo limit reached ('+lim+' '+(kind==='video'?'video':'photos')+'). Activate a subscription for attachments with no demo cap and no stamp.')
  :t('وصلت لحد الحفظ على الجهاز ('+lim+'). احذف مرفقًا قديمًا لإضافة جديد.',
     'Device storage cap reached ('+lim+'). Remove an old attachment to add a new one.');}
/* ---------- image / video processing (local only) ---------- */
function loadBitmap(file){
 if(window.createImageBitmap)return createImageBitmap(file).catch(()=>loadViaImg(file));
 return loadViaImg(file);
}
function loadViaImg(file){return new Promise((res,rej)=>{
 const url=URL.createObjectURL(file),img=new Image();
 img.onload=()=>{URL.revokeObjectURL(url);res(img);};
 img.onerror=e=>{URL.revokeObjectURL(url);rej(e);};
 img.src=url;});}
async function downscale(file,maxDim,keepAlpha){
 const bmp=await loadBitmap(file);
 const w=bmp.width||bmp.naturalWidth,h=bmp.height||bmp.naturalHeight;
 const d=A.scaleDims(w,h,maxDim);
 const c=document.createElement('canvas');c.width=d.width;c.height=d.height;
 const ctx=c.getContext('2d');
 if(!keepAlpha){ctx.fillStyle='#fff';ctx.fillRect(0,0,d.width,d.height);}
 ctx.drawImage(bmp,0,0,d.width,d.height);
 if(bmp.close)bmp.close();
 return keepAlpha?c.toDataURL('image/png'):c.toDataURL('image/jpeg',0.82);
}
/* Poster frame only — the video file itself is never stored or sent.
   If the browser cannot decode it (e.g. HEVC), metadata still attaches. */
function videoPoster(file){return new Promise(resolve=>{
 const url=URL.createObjectURL(file),v=document.createElement('video');
 let done=false;
 const finish=poster=>{if(done)return;done=true;URL.revokeObjectURL(url);
  resolve({poster:poster||'',duration:isFinite(v.duration)?v.duration:0});};
 const timer=setTimeout(()=>finish(''),7000);
 v.muted=true;v.playsInline=true;v.preload='metadata';
 v.onloadedmetadata=()=>{try{v.currentTime=Math.min(0.5,(v.duration||1)/2);}catch(e){clearTimeout(timer);finish('');}};
 v.onseeked=()=>{clearTimeout(timer);
  try{const d=A.scaleDims(v.videoWidth,v.videoHeight,480);
   const c=document.createElement('canvas');c.width=d.width;c.height=d.height;
   c.getContext('2d').drawImage(v,0,0,d.width,d.height);
   finish(c.toDataURL('image/jpeg',0.75));}
  catch(e){finish('');}};
 v.onerror=()=>{clearTimeout(timer);finish('');};
 v.src=url;});}
/* ---------- printable parts ---------- */
function renderLogos(){
 const el=$('attLogos');if(!el)return;
 if(!state.companyLogo&&!state.consultantLogo){el.style.display='none';el.innerHTML='';return;}
 el.style.display='flex';
 el.innerHTML=
  (state.companyLogo?'<figure class="att-logo"><img src="'+state.companyLogo+'" alt=""><figcaption>'+t('شعار الشركة','Company logo')+'</figcaption></figure>':'<span></span>')+
  (state.consultantLogo?'<figure class="att-logo"><img src="'+state.consultantLogo+'" alt=""><figcaption>'+t('شعار المستشاري','Consultant logo')+'</figcaption></figure>':'<span></span>');
}
function annexHTML(){
 if(!A.hasAnything(state))return'';
 let h='<div class="att-annex" id="attAnnex"><h3>'+t('مرفقات التقرير','Report attachments')+'</h3>';
 if(isDemo())h+='<p class="att-stamp">'+t('نسخة تجريبية — HSEye Demo','Demo version — HSEye Demo')+'</p>';
 if(state.photos.length){
  h+='<h4>'+t('صور من الموقع','Site photos')+' ('+state.photos.length+')</h4><div class="att-grid">'+
   state.photos.map((p,i)=>'<figure class="att-item"><img src="'+p.img+'" alt="">'+
    '<figcaption>'+(i+1)+'. '+esc(p.caption||p.name||'')+'</figcaption></figure>').join('')+'</div>';}
 if(state.videos.length){
  h+='<h4>'+t('فيديوهات مرفقة','Attached videos')+' ('+state.videos.length+')</h4><div class="att-grid">'+
   state.videos.map((v,i)=>{
    const meta=[A.formatDuration(v.duration),v.size?A.formatBytes(v.size,lang):''].filter(Boolean).join(' · ');
    return'<figure class="att-item">'+
     (v.poster?'<span class="att-thumb"><img src="'+v.poster+'" alt=""><i class="att-play">▶</i></span>'
              :'<span class="att-thumb att-nothumb"><i class="att-play">▶</i></span>')+
     '<figcaption>'+(i+1)+'. '+esc(v.name||t('ملف فيديو','Video file'))+(meta?' · '+esc(meta):'')+
     (v.caption?'<br>'+esc(v.caption):'')+
     (v.link?'<br><span class="att-link">'+esc(v.link)+'</span>':'')+'</figcaption></figure>';}).join('')+'</div>'+
   '<p class="note">'+t('الفيديوهات ملفات مرفقة مع التقرير على جهازك — الصورة المصغرة والاسم والرابط (إن وُجد) هي ما يظهر في الطباعة، ولا يُرفع أي فيديو لأي خادم.',
    'Videos are files kept with the report on your device — the thumbnail, name and link (if any) are what print; no video is uploaded to any server.')+'</p>';}
 if(state.signature){
  h+='<div class="att-sign"><img src="'+state.signature+'" alt="">'+
   '<div class="att-sign-line"></div>'+
   '<p>'+esc([state.signerName,state.signerTitle].filter(Boolean).join(' — ')||t('التوقيع','Signature'))+'</p></div>';}
 return h+'</div>';
}
function renderAnnex(){const el=$('attAnnexWrap');if(el)el.innerHTML=annexHTML();renderLogos();}
/* ---------- editor ---------- */
function markRow(kind,label){
 const val=state[kind];
 return'<div class="att-mark"><label>'+label+'</label>'+
  (val?'<img class="att-mark-img" src="'+val+'" alt="">':'')+
  '<input type="file" accept="image/*" data-mark="'+kind+'">'+
  (val?'<div class="row"><button type="button" class="small danger2" data-mark-del="'+kind+'">'+t('إزالة','Remove')+'</button></div>':'')+
  '</div>';
}
function editorHTML(){
 const lim=A.limitsFor(tier());
 let h='<div class="card no-print" id="attEditor"><h2>'+t('مرفقات التقرير: صور وفيديو وشعارات وتوقيع','Report attachments: photos, video, logos and signature')+'</h2>'+
  '<p class="tagline">'+t('أضف صورًا من الموقع وفيديوهات وشعار شركتك وشعار المستشاري وتوقيعك، فتظهر في التقرير المطبوع. كل شيء يبقى على جهازك ولا يُرفع لأي خادم؛ الفيديو يظهر بصورة مصغرة واسمه ورابطه إن أضفته.',
   'Add site photos, videos, your company logo, the consultant logo and your signature — they appear on the printed report. Everything stays on your device and is never uploaded; a video shows as a thumbnail with its name and link if you add one.')+'</p>';
 if(isDemo())h+='<p class="note">'+t('نسخة تجريبية: المرفقات مختومة ومحدودة ('+lim.photos+' صور + '+lim.videos+' فيديو). المدفوع نظيف بلا ختم وبلا حد تجريبي.',
  'Demo: attachments are stamped and capped ('+lim.photos+' photos + '+lim.videos+' video). Paid plans print clean with no stamp and no demo cap.')+'</p>';
 h+='<h3>'+t('الشعارات والتوقيع','Logos and signature')+'</h3><div class="att-marks">'+
  markRow('companyLogo',t('شعار شركتك','Your company logo'))+
  markRow('consultantLogo',t('شعار المستشاري','Consultant logo'))+
  markRow('signature',t('توقيعك (صورة توقيع)','Your signature (signature image)'))+
  '</div>'+
  '<label>'+t('اسم الموقّع','Signer name')+'</label><input id="attSignerName" value="'+esc(state.signerName)+'">'+
  '<label>'+t('صفة الموقّع','Signer title')+'</label><input id="attSignerTitle" value="'+esc(state.signerTitle)+'">';
 h+='<h3>'+t('صور من الموقع','Site photos')+' ('+state.photos.length+'/'+lim.photos+')</h3>'+
  '<label>'+t('إضافة صور','Add photos')+'</label><input type="file" id="attPhotoInput" accept="image/*" multiple>';
 if(state.photos.length)h+='<div class="att-grid">'+state.photos.map((p,i)=>
  '<figure class="att-item"><img src="'+p.img+'" alt="">'+
  '<input data-cap-photo="'+i+'" value="'+esc(p.caption||'')+'" placeholder="'+t('شرح الصورة (اختياري)','Photo caption (optional)')+'">'+
  '<div class="row"><button type="button" class="small danger2" data-del-photo="'+i+'">'+t('حذف','Delete')+'</button></div></figure>').join('')+'</div>';
 h+='<h3>'+t('فيديوهات مرفقة أو روابط','Attached videos or links')+' ('+state.videos.length+'/'+lim.videos+')</h3>'+
  '<label>'+t('إضافة ملفات فيديو من جهازك','Add video files from your device')+'</label><input type="file" id="attVideoInput" accept="video/*" multiple>'+
  '<p class="note">'+t('لا يُحفظ ملف الفيديو ولا يُرفع — تُحفظ صورته المصغرة واسمه وحجمه ومدته فقط، وأرسل الملف نفسه مع التقرير من جهازك عند الحاجة.',
   'The video file is not stored or uploaded — only its thumbnail, name, size and duration are kept; send the file itself with the report from your device when needed.')+'</p>'+
  '<label>'+t('أو أضف رابط فيديو (اختياري)','Or add a video link (optional)')+'</label>'+
  '<input id="attLinkName" placeholder="'+t('اسم الفيديو','Video name')+'">'+
  '<input id="attLinkUrl" inputmode="url" placeholder="https://…">'+
  '<div class="row"><button type="button" class="small alt" id="attLinkAdd">'+t('إضافة الرابط','Add link')+'</button></div>';
 if(state.videos.length)h+='<div class="att-grid">'+state.videos.map((v,i)=>{
  const meta=[A.formatDuration(v.duration),v.size?A.formatBytes(v.size,lang):''].filter(Boolean).join(' · ');
  return'<figure class="att-item">'+
   (v.poster?'<span class="att-thumb"><img src="'+v.poster+'" alt=""><i class="att-play">▶</i></span>'
            :'<span class="att-thumb att-nothumb"><i class="att-play">▶</i></span>')+
   '<figcaption>'+esc(v.name||'')+(meta?' · '+esc(meta):'')+(v.link?'<br><span class="att-link">'+esc(v.link)+'</span>':'')+'</figcaption>'+
   '<input data-cap-video="'+i+'" value="'+esc(v.caption||'')+'" placeholder="'+t('شرح الفيديو (اختياري)','Video caption (optional)')+'">'+
   '<div class="row"><button type="button" class="small danger2" data-del-video="'+i+'">'+t('حذف','Delete')+'</button></div></figure>';}).join('')+'</div>';
 h+='<div class="warn" id="attMsg" role="status"></div></div>';
 return h;
}
function render(){
 const root=$('attachmentsRoot');if(!root)return;
 root.innerHTML='<div id="attAnnexWrap">'+annexHTML()+'</div>'+editorHTML();
 renderLogos();wire();if(msg)setMsg(msg,msgKind);
}
function wire(){
 const root=$('attachmentsRoot');if(!root)return;
 root.querySelectorAll('[data-mark]').forEach(inp=>inp.onchange=async()=>{
  const file=inp.files[0];if(!file)return;
  if(A.classifyFile(file)!=='photo'){setMsg(t('اختر صورة صالحة للشعار/التوقيع.','Choose a valid image for the logo/signature.'),'err');return;}
  try{state[inp.dataset.mark]=await downscale(file,A.MAX_MARK_DIM,true);
   save();setMsg(t('اتحفظ على جهازك ويظهر في التقرير المطبوع.','Saved on your device and shown on the printed report.'),'ok');render();}
  catch(e){setMsg(t('تعذرت قراءة الصورة — جرّب صورة أخرى.','Could not read that image — try another one.'),'err');}});
 root.querySelectorAll('[data-mark-del]').forEach(b=>b.onclick=()=>{
  state[b.dataset.markDel]='';save();render();});
 const sn=$('attSignerName'),st=$('attSignerTitle');
 if(sn)sn.onchange=()=>{state.signerName=sn.value.trim();save();renderAnnex();};
 if(st)st.onchange=()=>{state.signerTitle=st.value.trim();save();renderAnnex();};
 const pi=$('attPhotoInput');
 if(pi)pi.onchange=async()=>{
  let added=0,skipped=0;
  for(const file of pi.files){
   if(A.classifyFile(file)!=='photo'){skipped++;continue;}
   if(!A.canAdd(tier(),counts(),'photo').ok){setMsg(limitMsg('photo'),'err');break;}
   try{const img=await downscale(file,A.MAX_PHOTO_DIM,false);
    state.photos.push({img,name:file.name,caption:''});added++;}
   catch(e){skipped++;}}
  if(added){save();setMsg(t('اتضافت '+added+' صورة للتقرير.','Added '+added+' photo(s) to the report.'),'ok');}
  else if(skipped&&!msg)setMsg(t('تعذرت قراءة الصور المختارة.','Could not read the selected photos.'),'err');
  render();};
 const vi=$('attVideoInput');
 if(vi)vi.onchange=async()=>{
  let added=0;
  for(const file of vi.files){
   if(A.classifyFile(file)!=='video'){setMsg(t('اختر ملف فيديو صالحًا.','Choose a valid video file.'),'err');continue;}
   if(!A.canAdd(tier(),counts(),'video').ok){setMsg(limitMsg('video'),'err');break;}
   const p=await videoPoster(file);
   state.videos.push({name:file.name,size:file.size,duration:p.duration,poster:p.poster,link:'',caption:''});
   added++;}
  if(added){save();setMsg(t('اتضاف الفيديو كمرفق — صورته المصغرة واسمه في التقرير، والملف نفسه على جهازك بلا رفع لأي خادم.',
   'Video attached — its thumbnail and name are in the report; the file itself stays on your device, never uploaded.'),'ok');}
  render();};
 const la=$('attLinkAdd');
 if(la)la.onclick=()=>{
  const chk=A.validateLink($('attLinkUrl').value);
  if(!chk.ok){setMsg(t('الرابط غير صالح — الصق رابطًا يبدأ بـ https://','Invalid link — paste a link starting with https://'),'err');return;}
  if(!A.canAdd(tier(),counts(),'video').ok){setMsg(limitMsg('video'),'err');return;}
  state.videos.push({name:$('attLinkName').value.trim()||t('فيديو برابط','Linked video'),
   size:0,duration:0,poster:'',link:chk.url,caption:''});
  save();setMsg(t('اتضاف رابط الفيديو للتقرير المطبوع.','Video link added to the printed report.'),'ok');render();};
 root.querySelectorAll('[data-cap-photo]').forEach(inp=>inp.onchange=()=>{
  state.photos[+inp.dataset.capPhoto].caption=A.sanitizeCaption(inp.value);save();renderAnnex();});
 root.querySelectorAll('[data-cap-video]').forEach(inp=>inp.onchange=()=>{
  state.videos[+inp.dataset.capVideo].caption=A.sanitizeCaption(inp.value);save();renderAnnex();});
 root.querySelectorAll('[data-del-photo]').forEach(b=>b.onclick=()=>{
  state.photos.splice(+b.dataset.delPhoto,1);save();render();});
 root.querySelectorAll('[data-del-video]').forEach(b=>b.onclick=()=>{
  state.videos.splice(+b.dataset.delVideo,1);save();render();});
}
function refresh(){const nl=localStorage.getItem('safety-inspection-lang')==='en'?'en':'ar';
 if(nl!==lang){lang=nl;msg='';msgKind='';}render();}
function indexText(langArg){return A.buildIndexText(state,langArg||lang,tier());}
document.addEventListener('DOMContentLoaded',()=>{
 render();
 ['langAr','langEn'].forEach(id=>{const el=$(id);
  if(el)el.addEventListener('click',()=>setTimeout(refresh,60));});
});
window.HSEyeAttachments={refresh,indexText};
})();
