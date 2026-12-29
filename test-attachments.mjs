import {createRequire} from 'module';
import {readFileSync} from 'fs';
const A=createRequire(import.meta.url)('./attachments-logic.js');
let pass=0,fail=0;const ok=(c,n)=>{c?pass++:(fail++,console.log('FAIL',n));};
// tier protection mirrors modules: demo capped+stamped, paid clean
ok(A.isDemoTier('demo')&&A.isDemoTier('')&&A.isDemoTier(undefined),'demo tiers');
ok(A.isPaidTier('basic')&&A.isPaidTier('pro')&&A.isPaidTier('consultant'),'paid tiers');
ok(A.canAdd('demo',{photos:2,videos:0},'photo').ok,'demo photo under cap');
ok(!A.canAdd('demo',{photos:3,videos:0},'photo').ok,'demo photo cap 3');
ok(A.canAdd('demo',{photos:3,videos:0},'photo').reason==='demo-limit','demo reason');
ok(!A.canAdd('demo',{photos:0,videos:1},'video').ok,'demo video cap 1');
ok(A.canAdd('basic',{photos:3,videos:1},'photo').ok,'paid beyond demo cap');
ok(A.canAdd('consultant',{photos:49,videos:19},'video').ok,'paid under device cap');
ok(!A.canAdd('pro',{photos:50,videos:0},'photo').ok,'paid device cap');
ok(A.canAdd('pro',{photos:50,videos:0},'photo').reason==='device-cap','paid cap reason');
// file classification: mime first, extension fallback (HEVC .mov included)
ok(A.classifyFile({name:'a.bin',type:'image/png'})==='photo','mime photo');
ok(A.classifyFile({name:'a.bin',type:'video/mp4'})==='video','mime video');
ok(A.classifyFile({name:'IMG_1.HEIC',type:''})==='photo','heic ext');
ok(A.classifyFile({name:'tour.MOV',type:''})==='video','mov ext');
ok(A.classifyFile({name:'notes.pdf',type:'application/pdf'})===null,'pdf refused');
ok(A.classifyFile(null)===null,'null file');
// links: http(s) only
ok(A.validateLink('https://example.com/v/1').ok,'https link ok');
ok(A.validateLink('http://example.com').ok,'http link ok');
ok(!A.validateLink('javascript:alert(1)').ok,'javascript refused');
ok(!A.validateLink('data:text/html,x').ok,'data refused');
ok(!A.validateLink('not a url').ok,'garbage refused');
ok(!A.validateLink('').ok,'empty refused');
// formatting + scaling + captions
ok(A.formatDuration(75)==='1:15'&&A.formatDuration(0)==='','duration');
ok(A.formatBytes(2048,'en')==='2 KB'&&/[؀-ۿ]/.test(A.formatBytes(2048,'ar')),'bytes ar/en');
ok(!/[؀-ۿ]/.test(A.formatBytes(5*1024*1024,'en')),'bytes en pure');
const d=A.scaleDims(4000,3000,1280);ok(d.width===1280&&d.height===960,'scale down');
const d2=A.scaleDims(300,200,600);ok(d2.width===300&&d2.height===200,'no upscale');
ok(A.sanitizeCaption('  a   b  ')==='a b','caption trim');
ok(A.sanitizeCaption('x'.repeat(300)).length===A.MAX_CAPTION,'caption cap');
// state normalization drops junk
const st=A.normalizeState({photos:[{img:'data:x'},{name:'no-img'}],videos:[{name:'v.mp4'},{}],
 companyLogo:'data:c',signature:42});
ok(st.photos.length===1&&st.videos.length===1&&st.companyLogo==='data:c'&&st.signature==='','normalize');
ok(!A.hasAnything(A.emptyState())&&A.hasAnything(st),'hasAnything');
ok(A.buildIndexText(A.emptyState(),'ar','demo')==='','empty index');
// index text: AR complete, EN zero Arabic, demo stamped, paid clean
const full={photos:[{img:'data:x',name:'site.jpg',caption:'Scaffold bay 3'}],
 videos:[{name:'tour.mp4',size:5*1024*1024,duration:75,poster:'data:p',link:'https://example.com/tour',caption:'Lifting zone'}],
 companyLogo:'data:c',consultantLogo:'data:k',signature:'data:s',
 signerName:'Eng. Test',signerTitle:'Safety Manager'};
const ar=A.buildIndexText(full,'ar','demo');
ok(ar.includes('مرفقات التقرير')&&ar.includes('شعار الشركة')&&ar.includes('شعار ثانٍ'),'ar logos (legacy consultantLogo field, second-logo label)');
ok(ar.includes('Scaffold bay 3')&&ar.includes('tour.mp4')&&ar.includes('https://example.com/tour'),'ar items+link');
ok(ar.includes('Eng. Test')&&ar.includes('نسخة تجريبية'),'ar signer+demo stamp');
const en=A.buildIndexText(full,'en','demo');
ok(en.includes('Report attachments')&&en.includes('Company logo')&&en.includes('Second logo'),'en logos');
ok(en.includes('Video 1: tour.mp4')&&en.includes('Link: https://example.com/tour'),'en video+link');
ok(en.includes('Signed by: Eng. Test')&&en.includes('Demo version'),'en signer+stamp');
ok(!/[؀-ۿ]/.test(en),'EN index zero Arabic');
const paid=A.buildIndexText(full,'en','consultant');
ok(!paid.includes('Demo')&&!/[؀-ۿ]/.test(paid),'paid clean no stamp');
const paidAr=A.buildIndexText(full,'ar','basic');
ok(!paidAr.includes('نسخة تجريبية'),'paid ar no stamp');
// UI wiring present in shipped files
const idx=readFileSync(new URL('./index.html',import.meta.url),'utf8');
const ui=readFileSync(new URL('./attachments.js',import.meta.url),'utf8');
const sw=readFileSync(new URL('./sw.js',import.meta.url),'utf8');
const mod=readFileSync(new URL('./modules.js',import.meta.url),'utf8');
ok(idx.includes('id="attachmentsRoot"')&&idx.includes('id="attLogos"'),'report mounts');
ok(idx.includes('attachments-logic.js')&&idx.includes('attachments.js'),'scripts loaded');
ok(idx.includes('HSEyeAttachments.indexText'),'main report index hook');
ok(mod.includes('HSEyeAttachments.indexText'),'modules report index hook');
ok(sw.includes('v58-2-intl-forms-dashboard-camera')&&sw.includes('attachments.js'),'sw cache+assets');
ok(!/fetch\(|XMLHttpRequest|sendBeacon/.test(ui),'no upload calls in attachments UI');
ok(ui.includes('accept="image/*"')&&ui.includes('accept="video/*"'),'file inputs');
console.log(`attachments: ${pass} PASS, ${fail} FAIL`);process.exit(fail?1:0);
