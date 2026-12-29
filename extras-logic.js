/* HSEye v8 extras — safety passport + hard permit gate, chemical register,
   QR reader, smart-camera label matching, reference search, incidents/news.
   Hard limits: no invented SDS/classification/legal text; unknown = unknown;
   permit gate has NO override; every reference/news item carries official
   source + true date + link. */
(function(root,factory){const api=factory();if(typeof module!=='undefined'&&module.exports)module.exports=api;else root.HSEyeExtrasLogic=api;})(typeof self!=='undefined'?self:this,function(){
'use strict';
const L=(ar,en)=>({ar,en});
const ALERT_DAYS=[60,30,7];
const CERT_LABELS={
 'induction':L('التعريف بالموقع','Site induction'),'fire-watch':L('مراقبة الحريق','Fire watch'),
 'confined-space':L('الأماكن المحصورة','Confined space'),'gas-testing':L('اختبار الغازات','Gas testing'),
 'work-at-height':L('العمل على ارتفاع','Work at height'),'electrical-safety':L('السلامة الكهربائية','Electrical safety'),
 'loto':L('العزل والقفل','LOTO isolation'),'rigging':L('الربط والتحميل','Rigging'),
 'excavation-safety':L('سلامة الحفر','Excavation safety'),'first-aid':L('الإسعافات الأولية','First aid'),
 'forklift':L('تشغيل الرافعة الشوكية','Forklift operation'),'crane-operator':L('تشغيل الرافعة البرجية','Tower crane operation')};
const PERMIT_REQUIREMENTS={
 general:{label:L('تصريح عام','General permit'),certs:['induction']},
 hot:{label:L('أعمال ساخنة','Hot work'),certs:['induction','fire-watch']},
 confined:{label:L('أماكن محصورة','Confined space'),certs:['induction','confined-space','gas-testing']},
 height:{label:L('عمل على ارتفاع','Work at height'),certs:['induction','work-at-height']},
 electrical:{label:L('أعمال كهربائية','Electrical work'),certs:['induction','electrical-safety','loto']},
 lifting:{label:L('عمليات رفع','Lifting operations'),certs:['induction','rigging']},
 excavation:{label:L('حفر','Excavation'),certs:['induction','excavation-safety']}};
const DAY=86400000;
const daysUntil=(d,today)=>Math.round((Date.parse(d)-Date.parse(today))/DAY);
function docStatus(doc,today){if(!doc||!doc.expiry)return{state:'missing',days:null};
 const days=daysUntil(doc.expiry,today);
 if(days<0)return{state:'expired',days}; if(days<=30)return{state:'expiring',days}; return{state:'valid',days};}
function checkWorkerForPermit(worker,permitType,today,lang){
 const en=lang==='en',req=PERMIT_REQUIREMENTS[permitType];
 if(!req)return{allowed:false,reasons:[en?'Unknown permit type':'نوع تصريح غير معروف'],warnings:[]};
 const reasons=[],warnings=[],med=docStatus(worker.medical,today);
 if(med.state==='missing')reasons.push(en?'No medical fitness on record':'لا توجد لياقة طبية مسجلة');
 else if(med.state==='expired')reasons.push(en?('Medical fitness expired '+(-med.days)+' days ago'):('اللياقة الطبية منتهية منذ '+(-med.days)+' يوم'));
 else if(med.state==='expiring')warnings.push(en?('Medical fitness expires in '+med.days+' days'):('اللياقة الطبية تنتهي خلال '+med.days+' يوم'));
 if(worker.medical&&worker.medical.fitness==='unfit')reasons.push(en?'Worker is medically unfit for this work':'العامل غير لائق طبيًا لهذا العمل');
 for(const code of req.certs){const cert=(worker.certs||[]).find(c=>c.code===code),st=docStatus(cert,today);
  const label=(CERT_LABELS[code]||L(code,code))[en?'en':'ar'];
  if(st.state==='missing')reasons.push(en?('Missing certificate: '+label):('شهادة مفقودة: '+label));
  else if(st.state==='expired')reasons.push(en?('Expired certificate: '+label+' ('+(-st.days)+' days ago)'):('شهادة منتهية: '+label+' (منذ '+(-st.days)+' يوم)'));
  else if(st.state==='expiring')warnings.push(en?(label+' certificate expires in '+st.days+' days'):('شهادة '+label+' تنتهي خلال '+st.days+' يوم'));}
 return{allowed:reasons.length===0,reasons,warnings};}
function checkPermit(workers,permitType,today,lang){
 const results=workers.map(w=>({worker:(lang==='en'?(w.nameEn||w.name):w.name),id:w.id,...checkWorkerForPermit(w,permitType,today,lang)}));
 const blocked=results.filter(r=>!r.allowed),en=lang==='en';
 return{permitType,issuable:workers.length>0&&blocked.length===0,results,blockedCount:blocked.length,
  decision:workers.length===0?(en?'Select at least one worker':'اختر عاملًا واحدًا على الأقل')
   :blocked.length===0?(en?'Permit may be issued':'يُصدر التصريح')
   :(en?'BLOCKED — permit must not be issued':'⛔ محظور — لا يُصدر التصريح')};}
function expiryAlerts(workers,today,lang){const en=lang==='en',alerts=[];
 for(const w of workers){const docs=[...(w.certs||[]).map(c=>({kind:(CERT_LABELS[c.code]||L(c.code,c.code))[en?'en':'ar'],expiry:c.expiry})),
   ...(w.medical&&w.medical.expiry?[{kind:en?'Medical fitness':'اللياقة الطبية',expiry:w.medical.expiry}]:[])];
  for(const d of docs){const days=daysUntil(d.expiry,today);
   if(days<0)alerts.push({worker:(en?(w.nameEn||w.name):w.name),doc:d.kind,days,level:en?'Expired':'منتهٍ'});
   else if(days<=7)alerts.push({worker:(en?(w.nameEn||w.name):w.name),doc:d.kind,days,level:en?'Within 7 days':'خلال 7 أيام'});
   else if(days<=30)alerts.push({worker:(en?(w.nameEn||w.name):w.name),doc:d.kind,days,level:en?'Within 30 days':'خلال 30 يومًا'});
   else if(days<=60)alerts.push({worker:(en?(w.nameEn||w.name):w.name),doc:d.kind,days,level:en?'Within 60 days':'خلال 60 يومًا'});}}
 return alerts.sort((a,b)=>a.days-b.days);}
/* Chemicals */
function chemicalStatus(item,today,lang){const en=lang==='en';
 if(!item.sdsRef)return{code:'missing',label:en?'Missing SDS — do not use until the supplier sheet arrives':'ناقصة — لا استخدام حتى تصل صحيفة المورد'};
 const d=daysUntil(item.sdsReviewDate,today);
 if(d<0)return{code:'overdue',days:d,label:en?'SDS review overdue':'مراجعة الصحيفة متأخرة'};
 if(d<=30)return{code:'due-soon',days:d,label:en?'SDS review due soon':'مراجعة الصحيفة قريبة'};
 return{code:'ok',days:d,label:en?'Complete':'مكتملة'};}
/* QR */
function parseQr(payload,lang){const s=String(payload||'').trim(),en=lang==='en';
 if(!s)return{type:'unknown',id:null,raw:s,msg:en?'Empty code — unknown':'رمز فارغ — غير معروف'};
 let m=s.match(/(?:hseye:\/\/?|#\/?)(chemical|equipment|card|reference|worker)\/([A-Za-z0-9\-_]+)/i)
      ||s.match(/\/(chem|equipment|card|reference|worker)\/([A-Za-z0-9\-_]+)/i);
 if(m){const t=m[1].toLowerCase()==='chem'?'chemical':m[1].toLowerCase();return{type:t,id:m[2].toUpperCase(),raw:s};}
 if(/^https?:\/\//i.test(s))return{type:'external-url',id:null,raw:s,msg:en?'External link — opens only after your confirmation; never trusted automatically':'رابط خارجي — يفتح بعد تأكيدك، لا يُوثق به تلقائيًا'};
 if(/^[A-Za-z]{1,}-[0-9]+$/.test(s))return{type:'code',id:s.toUpperCase(),raw:s};
 return{type:'unknown',id:null,raw:s,msg:en?'Unknown — no confirmed details for this code':'غير معروف — لا توجد تفاصيل مؤكدة لهذا الرمز'};}
function resolveQr(payload,db,lang){const p=parseQr(payload,lang),en=lang==='en';
 const pools={chemical:db.chemicals||[],equipment:db.equipment||[],card:db.cards||[],reference:db.references||[],worker:db.workers||[]};
 if(pools[p.type]){const item=pools[p.type].find(x=>String(x.id).toUpperCase()===p.id);
  return item?{found:true,...p,item}:{found:false,...p,msg:en?'Code read, but no record with this number — unknown; we do not invent details':'الرمز مقروء لكن لا يوجد سجل بهذا الرقم — غير معروف، لا نخترع تفاصيل'};}
 if(p.type==='code'){for(const[t,pool]of Object.entries(pools)){const item=pool.find(x=>String(x.id).toUpperCase()===p.id);
   if(item)return{found:true,type:t,id:p.id,item};}
  return{found:false,...p,msg:en?'No record with this number — unknown':'لا يوجد سجل بهذا الرقم — غير معروف'};}
 return{found:false,...p};}
function matchChemicalFromLabel(labelText,chemicals,lang){const en=lang==='en';
 const t=String(labelText||'').toLowerCase().trim();
 if(!t)return{found:false,confidence:0,msg:en?'No text read from the container — substance unknown; do not use until identified and its supplier sheet arrives':'لم يُقرأ نص من العبوة — المادة غير معروفة، لا استخدام حتى تُعرّف وتصل صحيفة موردها'};
 let best=null;
 for(const c of chemicals){let score=0;const names=[c.name,c.nameEn].filter(Boolean);
  if(t.includes(String(c.id).toLowerCase()))score=100;
  else if(names.some(n=>t.includes(n.toLowerCase())))score=90;
  else{const words=(c.keywords||[]).filter(k=>t.includes(k.toLowerCase()));score=words.length?40+words.length*15:0;}
  if(score&&(!best||score>best.confidence))best={found:true,confidence:Math.min(score,100),item:c};}
 if(!best||best.confidence<55)return{found:false,confidence:best?best.confidence:0,
  msg:en?'Unknown — the photo does not match a registered substance with enough confidence; we invent no details or classification':'غير معروف — الصورة لا تطابق مادة مسجلة بثقة كافية، لا نخترع تفاصيل ولا تصنيفًا'};
 const c=best.item;
 return{...best,needsEngineerConfirm:best.confidence<90,
  sds:c.sdsRef?{ref:c.sdsRef,reviewDate:c.sdsReviewDate||null}
   :{ref:null,msg:en?'No supplier sheet — missing; do not use until it arrives':'لا توجد صحيفة مورد — ناقصة، لا استخدام حتى تصل'},
  msg:best.confidence<90?(en?'Possible match — the engineer confirms before any action':'مطابقة محتملة — المهندس يؤكد قبل أي إجراء')
   :(en?'Matched from the chemical register — details come from the register and supplier sheet only':'مطابقة من سجل الكيماويات — التفاصيل من السجل وصحيفة المورد فقط')};}
const norm=s=>String(s||'').toLowerCase().replace(/[ً-ٰٟـ]/g,'')
 .replace(/[إأآ]/g,'ا').replace(/ة/g,'ه').replace(/ى/g,'ي').replace(/ؤ/g,'و').replace(/ئ/g,'ي').trim();
function searchReferences(query,references){const q=norm(query);if(!q)return references.slice();
 return references.map(r=>{let score=0;
  if(norm(r.id)===q||norm(r.code)===q||norm(r.codeEn)===q)score+=100;
  const fields=[r.title,r.titleEn,r.code,r.codeEn,r.source,r.sourceEn,r.country,r.lesson,r.lessonEn,...(r.keywords||[])];
  for(const k of fields)if(k&&norm(k).includes(q))score+=40;
  const hay=norm(fields.filter(Boolean).join(' '));
  q.split(/\s+/).forEach(w=>{if(w.length>2&&hay.includes(w))score+=15;});
  return{score,...r};}).filter(r=>r.score>0).sort((a,b)=>b.score-a.score);}
function filterFeed(items,opts){opts=opts||{};
 return items.filter(i=>(!opts.country||i.country===opts.country)&&(!opts.category||i.category===opts.category))
  .sort((a,b)=>new Date(b.date)-new Date(a.date));}
function feedFreshness(items,today,lang){const latest=items.map(i=>i.date).sort().pop();
 const age=Math.round((new Date(today)-new Date(latest))/DAY),en=lang==='en';
 return{latest,ageDays:age,stale:age>45,
  msg:age>45?(en?'This section needs updating from its official sources':'القسم يحتاج تحديثًا من مصادره الرسمية')
            :(en?'Section updated':'القسم محدث')};}
/* Seed data: samples are labelled; references/feed from official sources,
   links checked 2026-12-16, true dates from their pages. */
const SAMPLE_CHEMICALS=[
 {id:'CHEM-001',name:'دهان أكريليك مائي',nameEn:'Water-based acrylic paint (sample)',keywords:['دهان','أكريليك','acrylic','paint'],location:'ورشة الدهانات',locationEn:'Paint workshop',qty:'20',unit:'لتر',unitEn:'L',container:'عبوة معدنية',containerEn:'Metal can',supplier:'مورد نموذجي',sdsRef:'SDS-SAMPLE-001',sdsReviewDate:'2027-03-01',sample:true},
 {id:'CHEM-002',name:'تنر تخفيف دهانات',nameEn:'Paint thinner (sample)',keywords:['تنر','thinner'],location:'مخزن المواد القابلة للاشتعال',locationEn:'Flammables store',qty:'5',unit:'لتر',unitEn:'L',container:'عبوة معدنية',containerEn:'Metal can',supplier:'مورد نموذجي',sdsRef:'SDS-SAMPLE-002',sdsReviewDate:'2026-12-28',sample:true},
 {id:'CHEM-003',name:'مذيب تنظيف فرش',nameEn:'Brush-cleaning solvent (sample)',keywords:['مذيب','تنظيف فرش','solvent'],location:'ورشة الدهانات',locationEn:'Paint workshop',qty:'2',unit:'لتر',unitEn:'L',container:'عبوة منقولة بلا ملصق',containerEn:'Decanted unlabelled container',supplier:'',sdsRef:null,sdsReviewDate:null,sample:true}];
const SAMPLE_EQUIPMENT=[
 {id:'EQ-101',name:'سقالة متحركة — برج 6م (عينة)',nameEn:'Mobile scaffold tower 6 m (sample)',location:'المبنى أ',locationEn:'Building A',lastInspection:'2026-12-10',nextInspection:'2026-12-24',reference:'REF-OSHA-1926',sample:true},
 {id:'EQ-102',name:'رافعة شوكية 3 طن (عينة)',nameEn:'Forklift 3 t (sample)',location:'المخزن',locationEn:'Warehouse',lastInspection:'2026-12-01',nextInspection:'2027-01-01',reference:'REF-SA-OHS',sample:true}];
const SAMPLE_WORKERS=[
 {id:'W-001',name:'عامل نموذجي 1 — لحّام',nameEn:'Sample worker 1 — welder',job:'لحّام',jobEn:'Welder',employer:'مقاول نموذجي أ',medical:{expiry:'2027-06-01',fitness:'fit',restrictions:[]},certs:[{code:'induction',expiry:'2027-03-01'},{code:'fire-watch',expiry:'2026-11-20'}],sample:true},
 {id:'W-002',name:'عامل نموذجي 2 — مراقب حريق',nameEn:'Sample worker 2 — fire watch',job:'مراقب حريق',jobEn:'Fire watch',employer:'مقاول نموذجي أ',medical:{expiry:'2027-02-01',fitness:'fit',restrictions:[]},certs:[{code:'induction',expiry:'2027-03-01'},{code:'fire-watch',expiry:'2027-05-01'}],sample:true},
 {id:'W-003',name:'عامل نموذجي 3 — فني أماكن محصورة',nameEn:'Sample worker 3 — confined-space technician',job:'فني صيانة',jobEn:'Maintenance technician',employer:'الشركة نموذجيًا',medical:{expiry:'2027-08-01',fitness:'fit',restrictions:[]},certs:[{code:'induction',expiry:'2027-03-01'},{code:'confined-space',expiry:'2027-04-01'},{code:'gas-testing',expiry:'2026-12-28'}],sample:true},
 {id:'W-004',name:'عامل نموذجي 4 — عامل ارتفاعات',nameEn:'Sample worker 4 — height worker',job:'عامل تركيبات',jobEn:'Installer',employer:'مقاول نموذجي ب',medical:{expiry:'2026-12-01',fitness:'fit',restrictions:[]},certs:[{code:'induction',expiry:'2027-03-01'},{code:'work-at-height',expiry:'2027-06-01'}],sample:true}];
const REFERENCES=[
 {id:'REF-SA-OHS',code:'نظام العمل السعودي — الباب الثامن',codeEn:'Saudi Labour Law — Chapter Eight',
  title:'الصحة والسلامة في بيئة العمل — وزارة الموارد البشرية والتنمية الاجتماعية',titleEn:'Occupational health and safety — Ministry of Human Resources and Social Development',
  country:'SA',source:'hrsd.gov.sa',url:'https://www.hrsd.gov.sa/768532',date:'2026-12-16',
  keywords:['سعودية','سلامة','نظام العمل','saudi','labour','osh'],
  lesson:'المرجع الرسمي السعودي لالتزامات السلامة ولائحة إدارتها — النص من المصدر مباشرة.',
  lessonEn:'The official Saudi reference for safety duties and their regulation — text comes from the source itself.'},
 {id:'REF-SA-AMEND',code:'تعديلات نظام العمل 2024',codeEn:'Labour Law amendments 2024',
  title:'موافقة مجلس الوزراء على تعديل عدد من مواد نظام العمل',titleEn:'Cabinet approval of amendments to Labour Law articles',
  country:'SA',source:'hrsd.gov.sa',url:'https://www.hrsd.gov.sa/media-center/news/060720242',date:'2024-08-06',
  keywords:['سعودية','تعديلات','نظام العمل','amendments'],
  lesson:'تعديل 38 مادة وحذف 7 وإضافة مادتين — تابع النص الرسمي قبل التطبيق.',
  lessonEn:'38 articles amended, 7 deleted, 2 added — follow the official text before applying.'},
 {id:'REF-EG-LABOUR',code:'قانون العمل المصري 14 لسنة 2025',codeEn:'Egypt Labour Law 14 of 2025',
  title:'قانون رقم 14 لسنة 2025 بإصدار قانون العمل — الجريدة الرسمية 3 مايو 2025، مواد السلامة 246-258 ومنها 249 للمخاطر الكيميائية',
  titleEn:'Law 14 of 2025 issuing the Labour Law — Official Gazette 3 May 2025, safety arts. 246-258 incl. 249 on chemical hazards',
  country:'EG',source:'الجريدة الرسمية المصرية (نقل ثانوي — يُتحقق من الأصل)',sourceEn:'Egyptian Official Gazette (secondary transcription — verify against the original)',
  url:'https://ar.wikisource.org/wiki/%D9%82%D8%A7%D9%86%D9%88%D9%86_%D8%A7%D9%84%D8%B9%D9%85%D9%84_14_%D9%84%D8%B3%D9%86%D8%A9_2025_-_%D9%85%D8%B5%D8%B1',date:'2025-05-03',
  keywords:['مصر','قانون العمل','249','كيميائية','egypt','chemical'],
  lesson:'المادة 249 تلزم بوقاية العمال من المخاطر الكيميائية وبطاقات تعريف للمواد.',
  lessonEn:'Article 249 requires protection from chemical hazards and substance identification labels.'},
 {id:'REF-OSHA-HAZCOM',code:'OSHA 1910.1200',codeEn:'OSHA 1910.1200',
  title:'التواصل بشأن المخاطر — ملصقات وصحائف سلامة وتدريب',titleEn:'Hazard Communication — labels, safety data sheets and training',
  country:'WORLD',source:'osha.gov',url:'https://www.osha.gov/laws-regs/regulations/standardnumber/1910/1910.1200',date:'2024-05-20',
  keywords:['hazcom','sds','صحيفة سلامة','ملصق','1910.1200','ghs'],
  lesson:'الصحيفة من المصنّع/المورد ومتاحة للعامل كل وردية — أساس قاعدة: لا تأليف SDS عندنا.',
  lessonEn:'The sheet comes from the manufacturer/supplier and is available every shift — the basis of our no-invented-SDS rule.'},
 {id:'REF-NCOSH-NEWS',code:'أخبار NCOSH',codeEn:'NCOSH news',
  title:'الأخبار — المجلس الوطني للسلامة والصحة المهنية السعودي',titleEn:'News — Saudi National Council for Occupational Safety and Health',
  country:'SA',source:'ncosh.gov.sa',url:'https://www.ncosh.gov.sa/ar/media-center/news/',date:'2026-11-29',
  keywords:['سعودية','مجلس','أخبار','ncosh','news'],
  lesson:'مصدر التحديث الدوري السعودي لقسم الأخبار — يُراجع أسبوعيًا ولا يُنقل خبر بلا تاريخه.',
  lessonEn:'The Saudi periodic update source for the news section — reviewed weekly; no item without its date.'},
 /* Added 2026-12-29 from primary/official sources (links checked that day;
    date = source publication/edition where the title states it, otherwise
    the link-check date). Summaries are ours; legal text stays at source. */
 {id:'REF-SA-BOE',code:'نظام العمل السعودي — هيئة الخبراء',codeEn:'Saudi Labour Law — Bureau of Experts',
  title:'نظام العمل السعودي كاملًا من هيئة الخبراء بمجلس الوزراء (الباب الثامن: السلامة والصحة المهنية)',
  titleEn:'Full Saudi Labour Law from the Bureau of Experts (Chapter Eight: occupational safety and health)',
  country:'SA',source:'laws.boe.gov.sa',url:'https://laws.boe.gov.sa/BoeLaws/Laws/LawDetails/08381293638848e28ad2a9a700f2aa94/1',date:'2026-12-29',
  keywords:['سعودية','نظام العمل','هيئة الخبراء','مواد 121','122','123','saudi','labour law','boe'],
  lesson:'النص الرسمي الكامل لمواد السلامة السعودية 121-126 — ارجع إليه قبل أي التزام أو إجراء.',
  lessonEn:'The full official text of Saudi safety articles 121-126 — consult it before any commitment or action.'},
 {id:'REF-EG-MOF',code:'قانون العمل المصري 14 لسنة 2025 — نص رسمي',codeEn:'Egypt Labour Law 14 of 2025 — official text',
  title:'النص الرسمي لقانون العمل 14 لسنة 2025 (وزارة المالية) — مواد السلامة 246-258',
  titleEn:'Official text of Labour Law 14 of 2025 (Ministry of Finance) — safety articles 246-258',
  country:'EG',source:'media.mof.gov.eg',sourceEn:'media.mof.gov.eg',
  url:'https://media.mof.gov.eg/mof-prd/qanwn_aleml_2025_14_f8e36d8b4f.pdf',date:'2025-05-03',
  keywords:['مصر','قانون العمل','246','247','248','253','egypt','labour law','official'],
  lesson:'المصدر الرسمي الأول لمواد السلامة المصرية بدل النقول الثانوية — فيزيائية 246 وهندسية 247 وبيولوجية 248 وكيميائية 249.',
  lessonEn:'The primary official source for Egyptian safety articles instead of secondary transcriptions — physical 246, engineering 247, biological 248, chemical 249.'},
 {id:'REF-ISO-45001',code:'ISO 45001:2018',codeEn:'ISO 45001:2018',
  title:'أنظمة إدارة السلامة والصحة المهنية — متطلبات وإرشادات الاستخدام (إصدار 2018-03، أكدته ISO في 2024)',
  titleEn:'Occupational health and safety management systems — Requirements with guidance for use (2018-03 edition, confirmed by ISO in 2024)',
  country:'WORLD',source:'iso.org',url:'https://www.iso.org/cms/live/live/en/sites/isoorg/contents/data/standard/06/37/63787.html',date:'2018-03',
  keywords:['iso','45001','نظام إدارة','سياسة سلامة','أهداف','ohsms','management system'],
  lesson:'إطار نظام الإدارة: سياسة 5.2 وتحديد مخاطر 6.1.2 وضبط تشغيل 8.1 وطوارئ 8.2 وتحقيق حوادث 10.2 — مرجع تنظيمي لا قانون محلي.',
  lessonEn:'The management-system frame: policy 5.2, hazard identification 6.1.2, operational control 8.1, emergencies 8.2, incident investigation 10.2 — an organisational reference, not local law.'},
 {id:'REF-ILO-C155',code:'اتفاقية منظمة العمل الدولية C155',codeEn:'ILO Convention C155',
  title:'اتفاقية السلامة والصحة المهنيتين 1981 (رقم 155) — اعتمدت 22 يونيو 1981',
  titleEn:'Occupational Safety and Health Convention, 1981 (No. 155) — adopted 22 June 1981',
  country:'WORLD',source:'normlex.ilo.org',url:'https://normlex.ilo.org/dyn/nrmlx_en/f?p=NORMLEXPUB:12100:0::NO::P12100_ILO_CODE:C155',date:'1981-06-22',
  keywords:['ilo','c155','منظمة العمل الدولية','اتفاقية','سياسة وطنية','convention'],
  lesson:'الأساس الدولي لسياسة السلامة الوطنية ومسؤوليات صاحب العمل والعامل — يُقرأ مع قانون بلدك لا بديلًا عنه.',
  lessonEn:'The international basis for national safety policy and employer/worker duties — read it with your country law, not instead of it.'},
 {id:'REF-OSHA-SCAFFOLD',code:'OSHA 1926.451',codeEn:'OSHA 1926.451',
  title:'السقالات — المتطلبات العامة (تصميم بشخص مؤهل، منصات كاملة، حماية سقوط)',
  titleEn:'Scaffolds — general requirements (qualified-person design, full platforms, fall protection)',
  country:'WORLD',source:'osha.gov',url:'https://www.osha.gov/laws-regs/regulations/standardnumber/1926/1926.451',date:'2026-12-29',
  keywords:['سقالة','سقالات','scaffold','1926.451','منصة','platform'],
  lesson:'مرجع فحص السقالة: تصميم مؤهل ومنصة مغطاة بالكامل ووسيلة صعود آمنة وحماية من السقوط فوق 3.1م.',
  lessonEn:'Scaffold inspection reference: qualified design, fully planked platform, safe access and fall protection above 3.1 m.'},
 {id:'REF-OSHA-FALL',code:'OSHA 1926.501',codeEn:'OSHA 1926.501',
  title:'واجب توفير الحماية من السقوط في الإنشاءات (حواجز/شباك/أحزمة)',
  titleEn:'Duty to have fall protection in construction (guardrails, nets, personal arrest)',
  country:'WORLD',source:'ecfr.gov',url:'https://www.ecfr.gov/current/title-29/subtitle-B/chapter-XVII/part-1926/subpart-M',date:'2026-12-29',
  keywords:['سقوط','ارتفاعات','fall protection','1926.501','حزام','guardrail','harness'],
  lesson:'عند أي حافة أو فتحة: حاجز أو شبكة أو نظام إيقاف سقوط شخصي — والقرار من النص الرسمي حسب الحالة.',
  lessonEn:'At any edge or opening: guardrail, net or personal fall arrest — the choice comes from the official text for the case.'},
 {id:'REF-OSHA-EXCAVATION',code:'OSHA 1926.652',codeEn:'OSHA 1926.652',
  title:'الحفر والخنادق — أنظمة الحماية من الانهيار (ميل/تدعيم/دروع) وفحص يومي بشخص مختص',
  titleEn:'Excavations — cave-in protective systems (sloping, shoring, shields) and daily competent-person inspection',
  country:'WORLD',source:'govinfo.gov (CFR)',url:'https://www.govinfo.gov/content/pkg/CFR-2019-title29-vol8/pdf/CFR-2019-title29-vol8-sec1926-652.pdf',date:'2019-07-01',
  keywords:['حفر','خندق','انهيار','excavation','trench','1926.652','cave-in','shoring'],
  lesson:'لا دخول لحفرة بلا نظام حماية من الانهيار وفحص يومي موثق من شخص مختص، خاصة بعد مطر أو اهتزاز.',
  lessonEn:'No entry into an excavation without a cave-in protective system and documented daily competent-person inspection, especially after rain or vibration.'},
 {id:'REF-OSHA-CONFINED',code:'OSHA 1910.146',codeEn:'OSHA 1910.146',
  title:'الأماكن المحصورة الخاضعة لتصريح — برنامج مكتوب وتصريح دخول وقياس غازات وإنقاذ',
  titleEn:'Permit-required confined spaces — written programme, entry permit, gas testing and rescue',
  country:'WORLD',source:'govinfo.gov (CFR)',url:'https://www.govinfo.gov/content/pkg/CFR-2024-title29-vol5/xhtml/CFR-2024-title29-vol5-sec1910-146.html',date:'2024-07-01',
  keywords:['أماكن محصورة','مغلقة','confined space','1910.146','تصريح دخول','gas testing','مراقب'],
  lesson:'الدخول بتصريح ومراقب خارجي وخطة إنقاذ مجربة — للصناعات العامة؛ الإنشاءات لها بابها الخاص 1926 AA.',
  lessonEn:'Entry by permit with an outside attendant and a practised rescue plan — general industry; construction has its own Subpart AA.'},
 {id:'REF-OSHA-LOTO',code:'OSHA 1910.147',codeEn:'OSHA 1910.147',
  title:'التحكم في الطاقة الخطرة — العزل والقفل والوسم LOTO أثناء الصيانة',
  titleEn:'The control of hazardous energy (lockout/tagout) during servicing and maintenance',
  country:'WORLD',source:'govinfo.gov (CFR)',url:'https://www.govinfo.gov/content/pkg/CFR-2025-title29-vol5/xhtml/CFR-2025-title29-vol5-sec1910-147.html',date:'2025-07-01',
  keywords:['عزل','قفل','وسم','loto','lockout','tagout','1910.147','طاقة خطرة','صيانة'],
  lesson:'إجراء عزل مكتوب لكل معدة وتدريب وفحص دوري — لا تشغيل مفاجئ ولا طاقة مخزنة أثناء الصيانة.',
  lessonEn:'A written energy-control procedure per machine, training and periodic inspection — no unexpected start-up or stored energy during maintenance.'},
 {id:'REF-OSHA-CRANE-LINES',code:'OSHA 1926.1408',codeEn:'OSHA 1926.1408',
  title:'سلامة الرافعات قرب خطوط الكهرباء — تقييم منطقة العمل ومسافات الاقتراب',
  titleEn:'Crane power-line safety — work-zone hazard assessment and approach distances',
  country:'WORLD',source:'govinfo.gov (CFR)',url:'https://www.govinfo.gov/content/pkg/CFR-2025-title29-vol8/pdf/CFR-2025-title29-vol8-sec1926-1408.pdf',date:'2025-07-01',
  keywords:['رافعة','خطوط كهرباء','رفع','crane','power line','1926.1408','مسافة أمان'],
  lesson:'قبل أي رفع قرب خط: حدد منطقة العمل وافترض الخط مكهربًا حتى يؤكد مالك الشبكة الفصل والتأريض.',
  lessonEn:'Before any lift near a line: define the work zone and assume the line is energised until the utility confirms de-energising and grounding.'},
 {id:'REF-OSHA-PPE',code:'OSHA 1910.132',codeEn:'OSHA 1910.132',
  title:'مهمات الوقاية الشخصية — تقييم مخاطر واختيار وتدريب ومنع استخدام التالف',
  titleEn:'Personal protective equipment — hazard assessment, selection, training, no defective PPE',
  country:'WORLD',source:'osha.gov',url:'https://www.osha.gov/laws-regs/regulations/standardnumber/1910/1910.132',date:'2026-12-29',
  keywords:['مهمات وقاية','خوذة','نظارة','قفاز','ppe','1910.132','personal protective'],
  lesson:'الوقاية تُختار من تقييم مخاطر موثق ويُدرب عليها، والتالف يُسحب من الخدمة فورًا.',
  lessonEn:'PPE is selected from a documented hazard assessment, trained on, and defective items are withdrawn at once.'},
 {id:'REF-OSHA-HOTWORK',code:'OSHA 1926.352',codeEn:'OSHA 1926.352',
  title:'الوقاية من الحريق في اللحام والقطع والتسخين — إبعاد القابلة للاشتعال ومراقب حريق',
  titleEn:'Fire prevention in welding, cutting and heating — remove combustibles, fire watch',
  country:'WORLD',source:'osha.gov',url:'https://www.osha.gov/laws-regs/regulations/standardnumber/1926/1926.352',date:'2026-12-29',
  keywords:['لحام','أعمال ساخنة','حريق','مراقب حريق','hot work','welding','1926.352','fire watch'],
  lesson:'انقل العمل أو المواد القابلة للاشتعال، جهز الإطفاء بجانبك، ومراقب حريق أثناء العمل وبعده بمدة كافية.',
  lessonEn:'Move the work or the combustibles, keep extinguishing ready beside you, and post a fire watch during and long enough after the work.'},
 {id:'REF-UN-GHS',code:'UN GHS Rev.10',codeEn:'UN GHS Rev.10',
  title:'النظام العالمي المنسق لتصنيف المواد الكيميائية ووسمها GHS — المراجعة العاشرة 2023',
  titleEn:'Globally Harmonized System of Classification and Labelling of Chemicals — 10th revised edition, 2023',
  country:'WORLD',source:'digitallibrary.un.org',url:'https://digitallibrary.un.org/record/4030607?ln=en&v=pdf',date:'2023',
  keywords:['ghs','تصنيف كيميائي','ملصق','pictogram','وسم','labelling','sds'],
  lesson:'مرجع التصنيف والصور التحذيرية وكلمات التنبيه — التصنيف الفعلي لمادتك يأتي من موردها وصحيفتها لا من عندنا.',
  lessonEn:'The classification, pictogram and signal-word reference — your substance classification comes from its supplier and sheet, not from us.'},
 {id:'REF-HSE-HEIGHT',code:'HSE — العمل على ارتفاع',codeEn:'HSE — Work at height',
  title:'إرشاد هيئة الصحة والسلامة البريطانية للعمل على ارتفاع (لوائح 2005): تجنب، امنع السقوط، قلل العواقب',
  titleEn:'UK HSE work-at-height guidance (2005 Regulations): avoid, prevent falls, minimise consequences',
  country:'WORLD',source:'hse.gov.uk',url:'https://www.hse.gov.uk/Construction/faq-height.htm',date:'2026-12-29',
  keywords:['ارتفاعات','سلم','سقالة برج','work at height','hse','ladder','rescue plan'],
  lesson:'هرم عملي: نفذ من الأرض إن أمكن، وإلا امنع السقوط جماعيًا، وخطط للإنقاذ قبل الصعود لا بعده.',
  lessonEn:'A practical hierarchy: work from the ground if possible, otherwise prevent falls collectively, and plan rescue before going up.'}];
const FEED=[
 {id:'NEWS-SA-1',category:'law',country:'SA',date:'2026-11-29',
  title:'العدد الثاني من نشرة «مسبار»: الصحة النفسية في بيئة العمل',titleEn:'Second issue of the Misbar bulletin: mental health at work',
  source:'المجلس الوطني للسلامة والصحة المهنية ncosh.gov.sa',sourceEn:'National Council for OSH, ncosh.gov.sa',
  url:'https://www.ncosh.gov.sa/ar/media-center/news/',
  lesson:'الصحة النفسية جزء من السلامة — أضفها لبند اجتماع السلامة وحديث الصباح، وراجع النشرة من مصدرها.',
  lessonEn:'Mental health is part of safety — add it to the safety meeting and toolbox talk; read the bulletin at its source.'},
 {id:'NEWS-SA-2',category:'law',country:'SA',date:'2026-11-27',
  title:'انتخاب السعودية لرئاسة شبكة السلامة والصحة المهنية بمركز عمل منظمة التعاون الإسلامي',titleEn:'Saudi Arabia elected to chair the OIC OSH network',
  source:'المجلس الوطني للسلامة والصحة المهنية ncosh.gov.sa',sourceEn:'National Council for OSH, ncosh.gov.sa',
  url:'https://www.ncosh.gov.sa/ar/media-center/news/saudi-chair-oic-oshnet-2026/',
  lesson:'المرجعية السعودية الإقليمية تتوسع — تابع مخرجات الشبكة كمصدر ممارسات للخليج.',
  lessonEn:'Saudi regional OSH leadership is expanding — follow the network outputs as Gulf practice sources.'},
 {id:'NEWS-EG-1',category:'law',country:'EG',date:'2025-05-03',
  title:'قانون العمل المصري الجديد 14 لسنة 2025 نُشر بالجريدة الرسمية',titleEn:'New Egypt Labour Law 14 of 2025 published in the Official Gazette',
  source:'الجريدة الرسمية — نقل ثانوي يُتحقق من أصله',sourceEn:'Official Gazette — secondary transcription, verify the original',
  url:'https://ar.wikisource.org/wiki/%D9%82%D8%A7%D9%86%D9%88%D9%86_%D8%A7%D9%84%D8%B9%D9%85%D9%84_14_%D9%84%D8%B3%D9%86%D8%A9_2025_-_%D9%85%D8%B5%D8%B1',
  lesson:'راجع مواد السلامة 246-258 في خططك المصرية، خاصة الكيميائية 249 وبطاقات التعريف.',
  lessonEn:'Review safety arts. 246-258 in your Egyptian plans, especially chemical art. 249 and identification labels.'},
 {id:'INC-WORLD-1',category:'incident',country:'WORLD',date:'2026-09-16',
  title:'انفجار وحريق منشأة شيل بوليمرز موناكا 2025 — التقرير النهائي للمجلس',titleEn:'Shell Polymers Monaca 2025 explosion and fire — final CSB report',
  source:'مجلس السلامة الكيميائية الأمريكي csb.gov',sourceEn:'U.S. Chemical Safety Board, csb.gov',
  url:'https://www.csb.gov/us-chemical-safety-board-releases-final-investigation-report-on-2025-explosion-and-fire-at-shell-polymers-monaca-facility-in-pennsylvania/',
  lesson:'لا تعتمد على الإجراءات الورقية وحدها في العزل: ضوابط هندسية تمنع الرجوع العكسي، وواجهة تميّز الصمامات بوضوح، ومهمة حرجة لا تُسند لمن لم ينفذها قبلًا.',
  lessonEn:'Do not rely on paper procedures alone for isolation: engineered backflow prevention, clearly distinguished valves, and never assign a critical task to someone who has not done it before.'},
 {id:'INC-WORLD-2',category:'incident',country:'WORLD',date:'2026-02-26',
  title:'انفجار وتسرب أكسيد الإيثيلين في بلاكمين 2023 — تقرير المجلس',titleEn:'Dow Plaquemine 2023 ethylene oxide explosion and release — CSB report',
  source:'مجلس السلامة الكيميائية الأمريكي csb.gov',sourceEn:'U.S. Chemical Safety Board, csb.gov',
  url:'https://www.csb.gov/us-chemical-safety-board-releases-investigation-report-on-the-2023-explosion-and-toxic-ethylene-oxide-release-at-dow-plant-in-plaquemine-louisiana/',
  lesson:'تأكد إيجابيًا أن الوعاء نظيف وخالٍ من أجسام غريبة قبل الإغلاق والتشغيل، وراقب أنظمة الخمول باستمرار لا بالافتراض.',
  lessonEn:'Positively confirm the vessel is clean and free of foreign objects before closing and start-up, and monitor inerting continuously, not by assumption.'}];
return{ALERT_DAYS,CERT_LABELS,PERMIT_REQUIREMENTS,daysUntil,docStatus,checkWorkerForPermit,checkPermit,
 expiryAlerts,chemicalStatus,parseQr,resolveQr,matchChemicalFromLabel,searchReferences,filterFeed,feedFreshness,
 SAMPLE_CHEMICALS,SAMPLE_EQUIPMENT,SAMPLE_WORKERS,REFERENCES,FEED};
});
