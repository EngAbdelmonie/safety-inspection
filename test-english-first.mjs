import fs from 'fs'; let p=0,f=0; const t=(n,c)=>{c?p++:(f++,console.log('FAIL',n))};
const sales=fs.readFileSync('sales/index.html','utf8'), app=fs.readFileSync('index.html','utf8');
t('sales ?lang',sales.includes("URLSearchParams")); t('sales hreflang en',sales.includes('hreflang="en"'));
t('sales english mirror linked',sales.includes('href="en/index.html"')); t('sales market persist',sales.includes('hseye-market'));
t('sales no forced ar',!sales.includes("applyLang('ar');\n</script>"));
t('app ?lang',app.includes("get('lang')")); t('app navigator',app.includes('navigator.language'));
t('sitemap en',fs.readFileSync('sales/sitemap.xml','utf8').includes('/sales/en/'));
t('llms en first',fs.readFileSync('sales/llms.txt','utf8').startsWith('# HSEye'));
console.log(`english-first ${p}/${p+f}`); process.exit(f?1:0);
