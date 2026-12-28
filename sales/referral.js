/* HSEye registered-trainer referral guard.
   Only a code in REGISTERED_REFERRALS discounts 10%. The list stays empty
   until a trainer is actually issued a code; keep it identical to
   REGISTERED_REFERRALS in phase-zero-logic.js. */
(function(){
'use strict';
var REGISTERED_REFERRALS=[];
function cleanReferral(v){v=String(v||'').trim().toUpperCase();return /^[A-Z0-9][A-Z0-9-]{2,23}$/.test(v)?v:'';}
function referralState(v,registered){
  var code=cleanReferral(v);
  var list=(registered||REGISTERED_REFERRALS).map(cleanReferral);
  if(!code)return{code:'',registered:false,discount:false,pendingVerification:false};
  var ok=list.indexOf(code)>=0;
  return{code:code,registered:ok,discount:ok,pendingVerification:!ok};
}
function discountedPrice(value){return Math.round(Number(value)*0.9*100)/100;}
var api={REGISTERED_REFERRALS:REGISTERED_REFERRALS,cleanReferral:cleanReferral,referralState:referralState,discountedPrice:discountedPrice};
if(typeof window!=='undefined')window.HSEyeSalesReferral=api;
if(typeof module!=='undefined'&&module.exports)module.exports=api;
if(typeof document==='undefined')return;

var en=(document.documentElement.lang||'').toLowerCase().indexOf('en')===0;
var T=en?{
  ok:function(code){return 'Code '+code+' is registered — 10% off is shown in the prices and sent with your WhatsApp order.';},
  pending:function(code){return 'Code '+code+' is not registered with us yet — original prices stay unchanged, and the code is sent for verification before any discount.';},
  bad:'The code may contain letters, numbers and dashes only, from 3 to 24 characters.',
  waOk:function(code){return ' Registered referral code: '+code+' (10% discount applied)';},
  waPending:function(code){return ' Referral code to verify before discount: '+code;}
}:{
  ok:function(code){return 'الكود '+code+' مسجل — خصم 10% ظاهر في الأسعار وهيتبعت مع طلب واتساب.';},
  pending:function(code){return 'الكود '+code+' غير مسجل عندنا بعد — الأسعار الأصلية ثابتة، وهيتبعت الكود للتحقق قبل أي خصم.';},
  bad:'الكود لازم يكون حروف وأرقام وشرطة بس، من 3 إلى 24 حرفًا.',
  waOk:function(code){return ' كود الترشيح المسجل: '+code+' (خصم 10% مطبق)';},
  waPending:function(code){return ' كود ترشيح للتحقق قبل الخصم: '+code;}
};

var style=document.createElement('style');
style.textContent='.ref-box{width:100%;margin:0 0 28px;background:#fff;border:2px solid var(--green,#1B9475);border-radius:16px;padding:20px;text-align:center}.ref-box label{display:block;font-weight:900;color:var(--deep,#0E6B52);font-size:18px;line-height:1.7}.ref-row{display:flex;gap:10px;justify-content:center;flex-wrap:wrap;margin-top:12px}.ref-row input{min-height:48px;width:min(320px,100%);padding:10px 14px;border:2px solid var(--mint,#CDEBE3);border-radius:12px;font:inherit;font-size:16px;text-align:center;text-transform:uppercase}.ref-row button{min-height:48px}.ref-msg{margin:12px 0 0;font-weight:800;color:var(--deep,#0E6B52);line-height:1.8}.ref-msg:empty{display:none}.price s{opacity:.55;font-size:.62em}';
document.head.appendChild(style);

var qs=new URLSearchParams(location.search);
var rawParam=qs.get('ref');
var code=cleanReferral(rawParam)||cleanReferral(localStorage.getItem('hseye-ref'));
if(code)localStorage.setItem('hseye-ref',code);
else if(rawParam)localStorage.removeItem('hseye-ref');

function formatPrice(n){return n.toLocaleString('en-US',{maximumFractionDigits:2});}
function stripReferralSuffix(msg){
  return msg
    .replace(/ كود الترشيح المسجل: [A-Z0-9-]+ \(خصم 10% مطبق\)$/,'')
    .replace(/ كود ترشيح للتحقق قبل الخصم: [A-Z0-9-]+$/,'')
    .replace(/ Registered referral code: [A-Z0-9-]+ \(10% discount applied\)$/,'')
    .replace(/ Referral code to verify before discount: [A-Z0-9-]+$/,'');
}
function apply(messageOverride){
  var state=referralState(code);
  if(typeof MARKETS!=='undefined'&&typeof market!=='undefined'&&MARKETS[market]){
    document.querySelectorAll('[data-price]').forEach(function(el){
      var original=MARKETS[market].prices[+el.dataset.price];
      if(original==null)return; /* two plans only: data-price 0=Basic, 1=Professional */
      if(state.discount){
        var numeric=parseFloat(String(original).replace(/,/g,''));
        el.innerHTML='<s>'+original+'</s> '+formatPrice(discountedPrice(numeric));
      }else{
        el.textContent=original;
      }
    });
  }
  document.querySelectorAll('a[href*="wa.me/201156307605"]').forEach(function(a){
    try{
      var url=new URL(a.href);
      var msg=stripReferralSuffix(url.searchParams.get('text')||'');
      if(state.code)msg+=state.discount?T.waOk(state.code):T.waPending(state.code);
      url.searchParams.set('text',msg);
      a.href=url.toString();
    }catch(_){}
  });
  var input=document.getElementById('refInput');
  if(input&&document.activeElement!==input)input.value=code;
  var msgEl=document.getElementById('refMsg');
  if(msgEl){
    msgEl.textContent=messageOverride!=null?messageOverride:(state.code?(state.discount?T.ok(state.code):T.pending(state.code)):'');
  }
}
function submit(){
  var input=document.getElementById('refInput');
  if(!input)return;
  var raw=input.value.trim();
  if(!raw){
    code='';localStorage.removeItem('hseye-ref');apply('');return;
  }
  var clean=cleanReferral(raw);
  if(!clean){apply(T.bad);return;}
  code=clean;localStorage.setItem('hseye-ref',code);apply();
}
var button=document.getElementById('refApply');
if(button)button.addEventListener('click',submit);
var input=document.getElementById('refInput');
if(input)input.addEventListener('keydown',function(e){if(e.key==='Enter'){e.preventDefault();submit();}});
document.querySelectorAll('.markets button').forEach(function(b){
  b.addEventListener('click',function(){setTimeout(function(){apply();},0);});
});
apply(rawParam&&!cleanReferral(rawParam)?T.bad:null);
})();
