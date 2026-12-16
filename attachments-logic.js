/* HSEye v9 report attachments — pure logic.
   Site photos, video attachments/links, company logo, consultant logo and
   signature for printed reports. Everything stays on the user's device:
   photos/logos/signature are downscaled locally, videos are never stored
   or uploaded — only a poster thumbnail + file name/size/duration and an
   optional link the user pastes. Protection mirrors the modules: demo is
   stamped and capped, every paid tier is clean. */
(function(root,factory){const api=factory();if(typeof module!=='undefined'&&module.exports)module.exports=api;else root.HSEyeAttachmentsLogic=api;})(typeof self!=='undefined'?self:this,function(){
'use strict';
const PAID_TIERS=['basic','pro','consultant'];
/* Demo caps are the protection limit; paid caps only guard device storage. */
const LIMITS={demo:{photos:3,videos:1},paid:{photos:50,videos:20}};
const MAX_PHOTO_DIM=1280, MAX_MARK_DIM=600, MAX_CAPTION=140;
function isPaidTier(tier){return PAID_TIERS.indexOf(tier)>=0;}
function isDemoTier(tier){return !isPaidTier(tier);}
function limitsFor(tier){return isPaidTier(tier)?LIMITS.paid:LIMITS.demo;}
function canAdd(tier,counts,kind){
 const key=kind==='video'?'videos':'photos';
 const limit=limitsFor(tier)[key];
 const used=(counts&&counts[key])||0;
 if(used<limit)return{ok:true,limit,used};
 return{ok:false,limit,used,reason:isPaidTier(tier)?'device-cap':'demo-limit'};
}
const PHOTO_EXT=['jpg','jpeg','png','webp','gif','bmp','heic','heif','avif'];
const VIDEO_EXT=['mp4','mov','webm','mkv','avi','m4v','3gp','mpeg','mpg'];
function classifyFile(file){
 if(!file)return null;
 const type=String(file.type||'').toLowerCase();
 if(type.indexOf('image/')===0)return'photo';
 if(type.indexOf('video/')===0)return'video';
 const ext=String(file.name||'').toLowerCase().split('.').pop();
 if(PHOTO_EXT.indexOf(ext)>=0)return'photo';
 if(VIDEO_EXT.indexOf(ext)>=0)return'video';
 return null;
}
/* Only http(s) links the user pastes; anything else is refused so a printed
   report never carries a javascript:/data: payload. */
function validateLink(url){
 const s=String(url||'').trim();
 if(!s)return{ok:false,reason:'empty'};
 if(s.length>2048)return{ok:false,reason:'too-long'};
 let u;try{u=new URL(s);}catch(e){return{ok:false,reason:'invalid'};}
 if(u.protocol!=='http:'&&u.protocol!=='https:')return{ok:false,reason:'scheme'};
 return{ok:true,url:u.href};
}
function formatBytes(n,lang){
 const en=lang==='en';n=Number(n)||0;
 if(n<1024)return n+' '+(en?'B':'بايت');
 if(n<1024*1024)return (n/1024).toFixed(0)+' '+(en?'KB':'كيلوبايت');
 if(n<1024*1024*1024)return (n/(1024*1024)).toFixed(1)+' '+(en?'MB':'ميجابايت');
 return (n/(1024*1024*1024)).toFixed(2)+' '+(en?'GB':'جيجابايت');
}
function formatDuration(sec){
 sec=Math.round(Number(sec)||0);if(sec<=0)return'';
 const m=Math.floor(sec/60),s=sec%60;
 return m+':'+String(s).padStart(2,'0');
}
function sanitizeCaption(s){return String(s||'').replace(/\s+/g,' ').trim().slice(0,MAX_CAPTION);}
function scaleDims(w,h,maxDim){
 w=Number(w)||0;h=Number(h)||0;maxDim=Number(maxDim)||MAX_PHOTO_DIM;
 if(!w||!h)return{width:0,height:0};
 const scale=Math.min(1,maxDim/Math.max(w,h));
 return{width:Math.max(1,Math.round(w*scale)),height:Math.max(1,Math.round(h*scale))};
}
function emptyState(){return{photos:[],videos:[],companyLogo:'',consultantLogo:'',
 signature:'',signerName:'',signerTitle:''};}
function normalizeState(raw){
 const st=emptyState();if(!raw||typeof raw!=='object')return st;
 if(Array.isArray(raw.photos))st.photos=raw.photos.filter(p=>p&&p.img);
 if(Array.isArray(raw.videos))st.videos=raw.videos.filter(v=>v&&(v.name||v.link));
 ['companyLogo','consultantLogo','signature','signerName','signerTitle'].forEach(k=>{
  if(typeof raw[k]==='string')st[k]=raw[k];});
 return st;
}
function hasAnything(st){
 return !!(st&&(st.photos.length||st.videos.length||st.companyLogo||
  st.consultantLogo||st.signature));
}
/* Plain-text annex index appended to the .txt / shared report so attachment
   names, captions and video links travel with the text report too. */
function buildIndexText(st,lang,tier){
 st=normalizeState(st);
 if(!hasAnything(st))return'';
 const en=lang==='en',L=[];
 L.push('');L.push(en?'— Report attachments —':'— مرفقات التقرير —');
 if(st.companyLogo)L.push(en?'Company logo: shown on the printed report':'شعار الشركة: ظاهر على التقرير المطبوع');
 if(st.consultantLogo)L.push(en?'Consultant logo: shown on the printed report':'شعار المستشاري: ظاهر على التقرير المطبوع');
 st.photos.forEach((p,i)=>{
  L.push((en?'Photo ':'صورة ')+(i+1)+': '+(p.caption||p.name||'—'));});
 st.videos.forEach((v,i)=>{
  const bits=[v.name||(en?'video file':'ملف فيديو')];
  const dur=formatDuration(v.duration);if(dur)bits.push(dur);
  if(v.size)bits.push(formatBytes(v.size,lang));
  if(v.caption)bits.push(v.caption);
  L.push((en?'Video ':'فيديو ')+(i+1)+': '+bits.join(' · '));
  if(v.link)L.push('  '+(en?'Link: ':'الرابط: ')+v.link);});
 if(st.signature){
  const who=[st.signerName,st.signerTitle].filter(Boolean).join(' — ');
  L.push((en?'Signed by: ':'التوقيع: ')+(who||(en?'signature image on the printed report':'صورة التوقيع على التقرير المطبوع')));}
 if(isDemoTier(tier))L.push(en?'Demo version — HSEye Demo':'نسخة تجريبية — HSEye Demo');
 return '\n'+L.join('\n');
}
return{PAID_TIERS,LIMITS,MAX_PHOTO_DIM,MAX_MARK_DIM,MAX_CAPTION,isPaidTier,isDemoTier,
 limitsFor,canAdd,classifyFile,validateLink,formatBytes,formatDuration,
 sanitizeCaption,scaleDims,emptyState,normalizeState,hasAnything,buildIndexText};
});
