import fs from 'node:fs';let p=0,f=0;const ok=(c,n)=>{c?p++:f++;console.log((c?'PASS ':'FAIL ')+n)};
const app=fs.readFileSync('pre-camera.js','utf8'),idx=fs.readFileSync('index.html','utf8'),cam=fs.readFileSync('camera-model.js','utf8'),sw=fs.readFileSync('sw.js','utf8');
for(const x of ['الفلترة حسب الحالة','الفلترة حسب المكان والمسؤول','البحث السريع: اكتب كلمة من الملاحظة أو رقمها','المخاطر المتكررة','الأماكن المحتاجة اهتمامًا','الإجراءات السريعة','ملاحظة جديدة بالكاميرا','بدء تفتيش','فتح التقرير'])ok(app.includes(x),'pre-camera '+x);
ok(idx.includes('pre-camera.js')&&sw.includes('pre-camera.js')&&sw.includes('v76-documents-country-patterns'),'loaded+precached v74');
ok(idx.includes('r.id,r.description')&&idx.includes('رقم الملاحظة'),'search by number + shown');
for(const x of ['cmHazardType','cmPlace','rec.place','rec.hazardType','مكان الخطر','نوع الخطر'])ok(cam.includes(x),'camera '+x);
console.log(`pre-camera ${p}/${p+f}`);process.exit(f?1:0);
