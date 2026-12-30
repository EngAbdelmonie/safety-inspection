/* Edit-in-place tests (owner order 2026-12-30): engineer edits saved data,
   same id, no duplicate, cancel back to new mode, approved records never
   silently bypass approval. Runs 3 representative UIs in a mini DOM
   harness (capa-board, known-defect, change-gate) + static wiring checks
   for all 8 scoped files. */
import fs from 'fs';import vm from 'vm';import {createRequire} from 'module';
const require=createRequire(import.meta.url);
let pass=0,fail=0;const ok=(n,c)=>{if(c)pass++;else{fail++;console.log('FAIL',n);}};
const read=f=>fs.readFileSync(new URL('./'+f,import.meta.url),'utf8');

/* ---- mini DOM harness ---- */
function harness(seed,logicGlobal,logicFile,uiFile){
 const ls=new Map(Object.entries(seed));
 const localStorage={getItem:k=>ls.has(k)?ls.get(k):null,setItem:(k,v)=>ls.set(k,String(v))};
 let cache=new Map();
 const root={id:'modulesRoot',_html:'',set innerHTML(v){this._html=v;cache=new Map();},
  get innerHTML(){return this._html;}};
 function parseValue(id){const h=root._html;
  const sel=h.match(new RegExp('<select id="'+id+'">([\\s\\S]*?)</select>'));
  if(sel){const o=sel[1].match(/<option value="([^"]*)" selected/)||sel[1].match(/<option value="([^"]*)"/);
   return o?o[1]:'';}
  const m=h.match(new RegExp('id="'+id+'"[^>]*value="([^"]*)"'));
  return m?m[1]:'';}
 function el(id){if(id==='modulesRoot')return root;
  if(!cache.has(id)){const h=root._html;
   cache.set(id,{id,value:parseValue(id),textContent:'',files:[],
    checked:new RegExp('id="'+id+'"[^>]*checked').test(h),dataset:{},onclick:null,
    className:'',appendChild(){},querySelector:()=>el('__q')});}
  return cache.get(id);}
 const document={getElementById:el,documentElement:{lang:'ar'},
  createElement:()=>({style:{},click(){},set href(v){},set download(v){}}),
  querySelectorAll(sel){const attr=sel.replace(/^\[|\]$/g,'');
   const key=attr.replace(/^data-/,'').replace(/-([a-z])/g,(m,c)=>c.toUpperCase());
   const out=[];const re=new RegExp(attr+'="([^"]*)"','g');let m;
   while((m=re.exec(root._html))){const ck=sel+'|'+m[1];
    if(!cache.has(ck))cache.set(ck,{dataset:{[key]:m[1]},onclick:null});
    out.push(cache.get(ck));}
   return out;}};
 const alerts=[];
 const window={localStorage,document,location:{search:''},navigator:{},
  HSEyeCurrentTier:()=>'pro',scrollTo(){},open:()=>null};
 window[logicGlobal]=require('./'+logicFile);
 const ctx=vm.createContext({window,document,localStorage,location:window.location,
  navigator:{},alert:m=>alerts.push(m),console,URLSearchParams,URL,Blob:class{},
  setTimeout,Date,JSON,Math});
 vm.runInContext(read(uiFile),ctx);
 return{window,root,el,alerts,ls,
  btn:(attr,val)=>document.querySelectorAll('['+attr+']').find(b=>Object.values(b.dataset)[0]===val),
  stored:k=>JSON.parse(ls.get(k))};
}

/* ---- 1) CAPA: edit open in place; closed blocked with explanation ---- */
{
 const item={uid:'CAPA-T9',source:'inspection',type:'corrective',title:'Old title',
  rootCause:'rc',action:'act',owner:'Owner A',due:'2027-01-10',priority:'high',
  status:'open',closedAt:'',evidence:'',effectiveness:'pending',effChecker:'',effDate:''};
 const closed=Object.assign({},item,{uid:'CAPA-T8',title:'Closed one',status:'closed',
  closedAt:'2026-12-20',evidence:'photo'});
 const h=harness({'hseye-capa-board-local-v1':JSON.stringify({items:[item,closed],
  rates:{manHours:'',recordable:'',lti:'',restricted:'',lostDays:''}}),
  'safety-inspection-lang':'ar'},'HSEyeCapaBoard','capa-board-logic.js','capa-board.js');
 h.window.HSEyeCapaBoardUI.render();
 ok('capa edit button shown',!!h.btn('data-edit','CAPA-T9'));
 h.btn('data-edit','CAPA-T8').onclick();
 ok('capa closed edit blocked w/ explanation',h.alerts.length===1&&/مغلق/.test(h.alerts[0]));
 ok('capa closed not in edit mode',h.root.innerHTML.includes('إجراء جديد'));
 h.btn('data-edit','CAPA-T9').onclick();
 ok('capa form loaded with saved values',h.root.innerHTML.includes('value="Old title"'));
 ok('capa save-edit + cancel shown',h.root.innerHTML.includes('حفظ التعديل')&&
  h.root.innerHTML.includes('إلغاء التعديل'));
 h.el('cbCancelEdit').onclick();
 ok('capa cancel back to new mode',h.root.innerHTML.includes('إجراء جديد'));
 h.btn('data-edit','CAPA-T9').onclick();
 h.el('cbTitle').value='New title';h.el('cbAdd').onclick();
 const st=h.stored('hseye-capa-board-local-v1');
 ok('capa same id, no duplicate',st.items.length===2&&st.items[0].uid==='CAPA-T9');
 ok('capa edit saved in place',st.items[0].title==='New title'&&st.items[0].owner==='Owner A');
}

/* ---- 2) Known defect: edit in place, age/reopen data preserved ---- */
{
 const d={uid:'KD-T9',title:'Broken guard',location:'Bay 1',severity:'high',
  isolationType:'barrier',isolationRef:'photo-1',owner:'Owner A',supervisor:'Sup',
  discoveredAt:'2026-12-28',repairDate:'2027-01-05',status:'open',reopenCount:2};
 const h=harness({'hseye-known-defect-local-v1':JSON.stringify({defects:[d],sampleLang:'ar'}),
  'safety-inspection-lang':'ar'},'HSEyeKnownDefect','known-defect-logic.js','known-defect.js');
 h.window.HSEyeKnownDefectUI.render();
 ok('kd edit button shown',!!h.btn('data-kedit','KD-T9'));
 h.btn('data-kedit','KD-T9').onclick();
 ok('kd form loaded',h.root.innerHTML.includes('value="Broken guard"')&&
  h.root.innerHTML.includes('value="photo-1"'));
 h.el('kdOwner').value='Owner B';h.el('kdAdd').onclick();
 const st=h.stored('hseye-known-defect-local-v1');
 ok('kd same id, no duplicate',st.defects.length===1&&st.defects[0].uid==='KD-T9');
 ok('kd edit saved, reopenCount kept',st.defects[0].owner==='Owner B'&&
  st.defects[0].reopenCount===2&&st.defects[0].discoveredAt==='2026-12-28');
}

/* ---- 3) Change gate: editing approved = revised draft, re-approval ---- */
{
 const c={uid:'CG-T9',title:'Move route',site:'Plant',type:'route',requestedBy:'Req',
  isTemporary:false,isEmergency:false,createdAt:'2026-12-28',status:'approved',
  whatChanged:'route',whoAffected:'crew',impactZone:'bay',worstCase:'hit',
  alternativeControl:'barrier',controlVerifier:'Ver',controlPhotoRef:'p1',
  temporaryExpiry:'',approverName:'Mgr',approverSignature:'Mgr',approvedAt:'2026-12-29'};
 const h=harness({'hseye-change-gate-local-v1':JSON.stringify({changes:[c],sampleLang:'ar'}),
  'safety-inspection-lang':'ar'},'HSEyeChangeGate','change-gate-logic.js','change-gate.js');
 h.window.HSEyeChangeGateUI.render();
 ok('cg edit button shown',!!h.btn('data-cgedit','CG-T9'));
 h.btn('data-cgedit','CG-T9').onclick();
 ok('cg form loaded + revised warning',h.root.innerHTML.includes('value="Move route"')&&
  h.root.innerHTML.includes('مسودة معدّلة'));
 h.el('cgTitle').value='Move route v2';h.el('cgAdd').onclick();
 const st=h.stored('hseye-change-gate-local-v1');
 ok('cg same id, no duplicate',st.changes.length===1&&st.changes[0].uid==='CG-T9');
 ok('cg approved edit -> assessed revised draft',st.changes[0].status==='assessed'&&
  st.changes[0].approverName===''&&!!st.changes[0].revisedAt);
 ok('cg assessment kept for re-approval',st.changes[0].whatChanged==='route');
 ok('cg revised banner shown',h.root.innerHTML.includes('تحتاج اعتمادًا جديدًا'));
}

/* ---- static wiring: all 8 scoped files ---- */
const files=['capa-board.js','known-defect.js','change-gate.js','outside-hoarding.js',
 'risk-assessment.js','helmet-ppe.js','photo-draft.js','company-manual.js'];
for(const f of files){const s=read(f);
 ok(f+' AR edit label',s.includes('تعديل'));
 ok(f+' EN Edit label',/Edit/.test(s));
 ok(f+' cancel-to-new path',s.includes('إلغاء التعديل'));
 ok(f+' save-edit label',s.includes('حفظ التعديل')||s.includes('حفظ تعديل'));
 ok(f+' syntax parses',(()=>{try{new vm.Script(s);return true;}catch(e){return false;}})());
}
const gate={ 'capa-board.js':'مغلق بدليل','known-defect.js':'مغلق ومتحقق',
 'change-gate.js':'مسودة معدّلة','outside-hoarding.js':'الموقعة مقفولة',
 'risk-assessment.js':'مسودة معدّلة','helmet-ppe.js':'بانتظار قرار المهندس من جديد',
 'photo-draft.js':'مسودة معدّلة','company-manual.js':'يرجع غير معتمد'};
for(const[f,txt]of Object.entries(gate))ok(f+' approval gate documented',read(f).includes(txt));

console.log(`edit-advanced ${pass}/${pass+fail}`);process.exit(fail?1:0);
