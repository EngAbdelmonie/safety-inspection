/* HSEye Excel outputs UI: buttons in report + menu. Data stays on device. */
(function(){'use strict';const X=window.HSEyeExcel;if(!X)return;
const $=id=>document.getElementById(id);
const lang=()=>localStorage.getItem('safety-inspection-lang')==='en'?'en':'ar';
const t=(ar,en)=>lang()==='en'?en:ar;
function read(k){try{return JSON.parse(localStorage.getItem(k)||'null');}catch(e){return null;}}
function documents(){if(window.HSEyePhaseZero)return window.HSEyePhaseZero.inventoryRows(k=>read(k),lang());
 const out=[];const stores=[['modules','hseye-modules-v7'],['extras','hseye-extras-v8'],['consultant','hseye-consultant-v10'],['critical','hseye-critical-controls-v11'],['fitness','hseye-fitness-readiness-v12']];
 for(const[name,key]of stores){const s=read(key);if(!s)continue;
  const walk=(v,path)=>{if(Array.isArray(v)){v.forEach((x,i)=>{if(x&&typeof x==='object'&&(x.title||x.name||x.id))out.push({module:name,title:x.title||x.name||x.id,status:x.status||'',createdAt:x.createdAt||x.date||''});});}
   else if(v&&typeof v==='object')for(const[k,val]of Object.entries(v))if(Array.isArray(val))walk(val,k);};
  walk(s,'');}
 return out;}
function isDemo(){const b=$('licBadge');return !b||/demo|تجريبي/i.test(b.textContent||'');}
function download(blob,name){const a=document.createElement('a');a.href=URL.createObjectURL(blob);a.download=name;document.body.appendChild(a);a.click();setTimeout(()=>{URL.revokeObjectURL(a.href);a.remove();},500);}
function data(){const inv=documents();return{inspection:read('safety-inspection-v2')||{},documents:inv,inventory:inv};}
function exportXlsx(){const sheets=X.sheetsFromData(data(),lang(),isDemo());
 download(new Blob([X.workbook(sheets,lang()!=='en')],{type:'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet'}),'HSEye-data.xlsx');}
function exportCsv(){const sheets=X.sheetsFromData(data(),lang(),isDemo());
 download(new Blob([X.csv(sheets[1].rows)],{type:'text/csv;charset=utf-8'}),'HSEye-actions.csv');}
function addBtn(parent,id,label,fn){if(!parent)return;let b=$(id);if(!b){b=document.createElement('button');b.type='button';b.id=id;b.className='alt';b.onclick=fn;parent.appendChild(b);}b.textContent=label;}
function mount(){const row=document.querySelector('[data-panel="report"] .row');
 addBtn(row,'xlsxBtn',t('تنزيل Excel ‏(.xlsx)','Download Excel (.xlsx)'),exportXlsx);
 addBtn(row,'csvBtn',t('تنزيل CSV','Download CSV'),exportCsv);
 addBtn($('moreMenu'),'xlsxBtn2',t('تنزيل البيانات Excel','Download data Excel'),exportXlsx);}
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',mount);else mount();
['langAr','langEn','pinLangAr','pinLangEn'].forEach(id=>{const el=$(id);if(el)el.addEventListener('click',()=>setTimeout(mount,60));});
['langAr','langEn','pinLangAr','pinLangEn'].forEach(id=>{const el=$(id);if(el)el.addEventListener('click',()=>setTimeout(mount,60));});
window.HSEyeExcelUI={exportXlsx,exportCsv,mount};})();
