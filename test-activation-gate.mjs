/* Activation gate: link alone = limited demo; full = signed code with
   duration+devices inside signature. Uses generator (private key stays
   outside app) + app logic verification. */
import {makeCode} from '/home/hatch/workspace/safety_tool_dev/hseye-licence/generate-code.mjs';
import {createRequire} from 'node:module';
const require=createRequire(import.meta.url);
const L=require('./inspection-logic.js');
let pass=0,fail=0; const check=(n,c)=>{console.log(c?'PASS':'FAIL',n);c?pass++:fail++;};
// demo locked
const d=L.tierFeatures('demo');
check('demo: daily only, advanced/AI/analytics locked, stamp+10+1 project',
 d.dailyInspection&&!d.advancedModules&&!d.ai&&!d.analytics&&d.demoStamp&&d.recordLimit===10&&d.projectLimit===1&&!d.whiteLabel);
check('no code = demo status', L.licenceStatus(null,'fp1').tier==='demo'&&!L.licenceStatus(null,'fp1').active);
// trainer trial 30d/1 device full pro
const trial=makeCode('pro',Buffer.from('aabbccdd','hex'),{durationDays:30,deviceLimit:1});
const v=await L.verifyLicenceCode(trial);
check('trial code verifies pro 30d 1 device', v.valid&&v.effectiveTier==='pro'&&v.durationDays===30&&v.deviceLimit===1);
const act=await L.activateLicence(trial,'fp-trainer','2026-12-29T00:00:00.000Z',null);
check('trial activates, expiry +30d', act.ok&&act.record.expiresAt.startsWith('2027-01-28')&&act.record.deviceLimit===1);
check('trial active day 29, expired day 31',
 L.licenceStatus(act.record,'fp-trainer','2027-01-27T00:00:00Z').active&&
 L.licenceStatus(act.record,'fp-trainer','2027-01-30T00:00:00Z').tier==='demo');
check('trial record on other device = demo (device-bound record)',
 L.licenceStatus(act.record,'fp-other','2027-01-10T00:00:00Z').tier==='demo');
// buyer annual
const buyer=makeCode('pro',Buffer.from('11223344','hex'));
const vb=await L.verifyLicenceCode(buyer);
check('buyer pro 365d 3 devices', vb.valid&&vb.durationDays===365&&vb.deviceLimit===3);
const basic=makeCode('basic',Buffer.from('55667788','hex'));
const vbas=await L.verifyLicenceCode(basic);
check('buyer basic 365d 2 devices, advanced locked', vbas.valid&&vbas.deviceLimit===2&&!L.tierFeatures('basic').advancedModules);
// legacy v1 still valid
const legacy=makeCode('consultant',Buffer.from('99aabbcc','hex'),{legacyTest:true,legacyV1:true});
const vl=await L.verifyLicenceCode(legacy);
check('legacy v1 consultant = pro 365/3', vl.valid&&vl.effectiveTier==='pro'&&vl.durationDays===365&&vl.deviceLimit===3);
// tamper duration/device chars -> invalid
const tampered=trial.slice(0,-2)+(trial.endsWith('0')?'1':'0')+trial.slice(-1);
check('tampered code rejected', !(await L.verifyLicenceCode(tampered)).valid);
check('garbage code rejected', !(await L.verifyLicenceCode('HSEYE-AAAAAA')).valid);
// pasted with surrounding text (generator comment / WhatsApp line) still valid
const pasted='كودك يا باشمهندس: '+trial+'   # tier=pro durationDays=30 devices=1';
check('code pasted with surrounding text verifies', (await L.verifyLicenceCode(pasted)).valid);
// CSP must allow the activation server or browser activation can never connect
import {readFileSync} from 'node:fs';
const indexHtml=readFileSync(new URL('./index.html',import.meta.url),'utf8');
check('CSP connect-src allows activation server',
 /connect-src[^"]*hseye-activation\.abdelmoniemdarwish2020\.workers\.dev/.test(indexHtml));
// owner permanent code (durationDays 0) — customers stay annual/trial above
const owner=makeCode('pro',Buffer.from('0a0b0c0d','hex'),{durationDays:0,deviceLimit:3});
const vo=await L.verifyLicenceCode(owner);
check('owner code verifies permanent pro 3 devices', vo.valid&&vo.permanent&&vo.durationDays===0&&vo.deviceLimit===3);
const acto=await L.activateLicence(owner,'fp-owner','2026-12-30T00:00:00.000Z',null);
check('owner record permanent, no expiry, active in 2126',
 acto.ok&&acto.record.permanent&&acto.record.expiresAt===null&&
 L.licenceStatus(acto.record,'fp-owner','2126-12-30T00:00:00Z').active&&
 L.licenceStatus(acto.record,'fp-owner','2126-12-30T00:00:00Z').permanent);
check('permanent strings AR/EN present', !!L.I18N.ar.lic_ok_permanent&&!!L.I18N.en.lic_ok_permanent);
const gateSrc=readFileSync(new URL('./entry-gate.js',import.meta.url),'utf8');
const actSrc=readFileSync(new URL('./activation-online.js',import.meta.url),'utf8');
check('owner permanent: entered without session/code, restore wired', gateSrc.includes('if (rec.permanent) return true')&&gateSrc.includes('tryRestoreOwner')&&actSrc.includes('/auth/restore-owner'));
check('stable device id salt only, no screen/UA fingerprint', actSrc.includes("sha256hex('hseye-device|' + salt)")&&!indexHtml.includes('screen.width'));
check('gate v95: sign-in primary, code hidden for customers first time',
 gateSrc.includes("id=\"gateCodeWrap\" hidden")&&gateSrc.includes("t('دخول', 'Sign in')")&&!gateSrc.includes('دخول برقم التفعيل'));
check('gate v95: versioned gate files bypass stale SW cache + network-first',
 indexHtml.includes('entry-gate-v95.js')&&indexHtml.includes('activation-online-v95.js')&&
 readFileSync(new URL('./sw.js',import.meta.url),'utf8').includes('entry-gate|activation-online'));

check('v95: permanent entered without session, no repeat password', gateSrc.indexOf('if (rec.permanent) return true') < gateSrc.indexOf('var sameAccount'));
check('v95: checking overlay, no app-then-password flash', gateSrc.includes('entryGateChecking'));
check('v95: account card hides password when licence active', readFileSync(new URL('./account-home.js',import.meta.url),'utf8').includes('licActive'));
check('v95: permanent record not poisoned by device check', !indexHtml.includes("device_not_registered'){ licenceRecord.revoked=true"));
console.log(`\n${pass} PASS, ${fail} FAIL`); process.exit(fail?1:0);
