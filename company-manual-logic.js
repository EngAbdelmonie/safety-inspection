/* HSEye company manual + free tour — owner approved 2026-12-20, local build.
   Manual stays on device; clause cards cite only after engineer approval;
   no invented reference; free tour is a measurement gate, not a price.
   Demo: 1 manual, 10 own clause cards, stamped report. Paid: unlimited/clean. */
(function(root,factory){const api=factory();if(typeof module!=='undefined'&&module.exports)module.exports=api;else root.HSEyeCompanyManual=api;})(typeof self!=='undefined'?self:this,function(){
const DEMO_CLAUSE_LIMIT=10,DEMO_STAMP='نسخة تجريبية — HSEye Demo';
const FREE_TOUR=Object.freeze({manuals:1,evidenceUnits:30,voiceNotes:5,reports:1});
function evidenceCost(i){if(!i||typeof i!=='object')throw new TypeError('evidence required');
 if(i.type==='photo')return 1;
 if(i.type==='audio')return Math.max(1,Math.ceil(Number(i.seconds||0)/60));
 if(i.type==='video')return Math.max(1,Math.ceil(Number(i.seconds||0)/60))*3;
 throw new TypeError('unsupported evidence');}
function evaluateFreeTour(items){items=items||[];const voiceNotes=items.filter(i=>i.type==='audio').length;
 const units=items.reduce((s,i)=>s+evidenceCost(i),0),reasons=[];
 if(units>FREE_TOUR.evidenceUnits)reasons.push('evidence-units-exceeded');
 if(voiceNotes>FREE_TOUR.voiceNotes)reasons.push('voice-notes-exceeded');
 return{allowed:!reasons.length,units,remaining:Math.max(0,FREE_TOUR.evidenceUnits-units),voiceNotes,reasons};}
const STOP=new Set(['the','and','for','with','from','that','this','على','في','من','إلى','أن','ما','لا','يجب','عند','قبل','بعد']);
function tokens(t){return[...new Set(String(t||'').toLowerCase().replace(/[^\p{L}\p{N}\s-]/gu,' ').split(/\s+/).filter(w=>w.length>2&&!STOP.has(w)))];}
function splitClauses(text,source){const lines=String(text||'').split(/\r?\n/).map(s=>s.trim()).filter(Boolean);
 const out=[];let cur=null;
 for(const line of lines){const m=line.match(/^(\d+(?:\.\d+)*)[\s\-–:.]+(.{3,})$/);
  if(m){if(cur)out.push(cur);cur={id:m[1],title:m[2].slice(0,90),text:m[2],source:source||'دليل الشركة',approved:false};}
  else if(cur){cur.text+=' '+line;}
  else if(line.length>=12){cur={id:'بند '+(out.length+1),title:line.slice(0,90),text:line,source:source||'دليل الشركة',approved:false};}}
 if(cur)out.push(cur);return out.slice(0,200);}
function matchClause(obs,clauses){const words=new Set(tokens(obs));
 const ranked=(clauses||[]).filter(c=>c&&c.approved===true&&c.id&&c.text)
  .map(c=>{const cw=tokens((c.title||'')+' '+c.text);const hits=cw.filter(w=>words.has(w)).length;
   return{clause:c,hits,score:cw.length?hits/cw.length:0};})
  .filter(x=>x.hits>=2).sort((a,b)=>b.hits-a.hits||b.score-a.score);
 if(!ranked.length)return{status:'no-approved-clause',clause:null,citation:null};
 const b=ranked[0];return{status:b.hits>=3?'candidate':'needs-engineer-confirmation',clause:b.clause,
  citation:(b.clause.source||'دليل الشركة')+' — '+b.clause.id,hits:b.hits};}
function findingGate(o){o=o||{};const match=matchClause(o.observation,o.clauses);
 if(match.status==='no-approved-clause')return{canPublishToReport:o.engineerDecision==='manual-observation',
  reference:'لا يوجد بند معتمد مطابق — لا يُخترع مرجع',match};
 return{canPublishToReport:o.engineerDecision==='approved'||o.engineerDecision==='edited',reference:match.citation,match};}
function canSaveClause(ownCount,paid){return !!paid||ownCount<DEMO_CLAUSE_LIMIT;}
function reportText(state,opts){opts=opts||{};if(opts.lang==='en'){const tour2=evaluateFreeTour(state.evidence||[]);const L=['Your company manual governs the tour — HSEye — '+(opts.today||''),'Manual: '+(state.manualName||'Unnamed')+' | Approved clauses '+(state.clauses||[]).filter(c=>c.approved).length+'/'+(state.clauses||[]).length+' | Free-tour evidence units '+tour2.units+'/'+FREE_TOUR.evidenceUnits+' | Voice notes '+tour2.voiceNotes+'/'+FREE_TOUR.voiceNotes];(state.findings||[]).forEach((f,i)=>L.push((i+1)+'. '+f.observation+' — Reference: '+f.reference+' — Severity: '+({عالية:'High',متوسطة:'Medium',منخفضة:'Low'}[f.severity]||f.severity||'Medium')+' — Owner: '+(f.owner||'—')+' — Due: '+(f.due||'—')));L.push('Note: the manual stays on the engineer device in this phase; unapproved clauses are never cited, the engineer decision is mandatory, and no legal-compliance guarantee is made. Manual rights are the user responsibility.');if(opts.demo)L.push('Demo version — HSEye Demo');return L.join('\n');}const clauses=state.clauses||[],findings=state.findings||[];
 const tour=evaluateFreeTour(state.evidence||[]);
 const lines=['دليل شركتك يحكم الجولة — HSEye — '+(opts.today||''),
  'الدليل: '+(state.manualName||'غير مسمى')+' | بنود معتمدة '+clauses.filter(c=>c.approved).length+'/'+clauses.length+
  ' | وحدات أدلة الجولة المجانية '+tour.units+'/'+FREE_TOUR.evidenceUnits+' | ملاحظات صوتية '+tour.voiceNotes+'/'+FREE_TOUR.voiceNotes];
 findings.forEach((f,i)=>lines.push((i+1)+'. '+f.observation+' — المرجع: '+f.reference+' — الخطورة: '+(f.severity||'متوسطة')+
  ' — المسؤول: '+(f.owner||'—')+' — الإغلاق: '+(f.due||'—')));
 lines.push('تنبيه: الدليل يبقى على جهاز المهندس في هذه المرحلة؛ لا يُستشهد ببند غير معتمد، وقرار المهندس إلزامي، ولا ضمان امتثال قانوني. حقوق الدليل مسؤولية مستخدمه.');
 if(opts.demo)lines.push(DEMO_STAMP);return lines.join('\n');}
const SAMPLE_CLAUSES=[
 {id:'7.2',title:'العمل على ارتفاع',text:'يفحص حزام الأمان ونقطة التثبيت قبل العمل على ارتفاع',source:'دليل افتراضي',approved:true,sample:true},
 {id:'9.1',title:'المواد الكيميائية',text:'توضع الملصقات على عبوات المواد الكيميائية',source:'دليل افتراضي',approved:false,sample:true}];
return{DEMO_CLAUSE_LIMIT,DEMO_STAMP,FREE_TOUR,evidenceCost,evaluateFreeTour,tokens,splitClauses,matchClause,findingGate,canSaveClause,reportText,SAMPLE_CLAUSES};});
