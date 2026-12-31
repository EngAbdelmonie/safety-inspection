import fs from 'node:fs';
let pass = 0, fail = 0;
const ok = (c, n) => { if (c) pass++; else { fail++; console.log('FAIL', n); } };
const idx = fs.readFileSync(new URL('./index.html', import.meta.url), 'utf8');
const sb = fs.readFileSync(new URL('./desktop-sidebar.js', import.meta.url), 'utf8');
const sw = fs.readFileSync(new URL('./sw.js', import.meta.url), 'utf8');
ok(idx.includes('desktop-sidebar.js'), 'app loads sidebar');
ok(sb.includes('@media(min-width:1024px)'), 'desktop only breakpoint');
ok(sb.includes('position:relative') && sb.includes('ds-scroll{display:block;overflow-x:hidden;overflow-y:auto') && sb.includes("className = 'no-print collapsed'"), 'phone clear button opens vertical dropdown, no horizontal menu');
ok(sb.includes("sales/en/") && sb.includes("sales/"), 'app links visibly to sales prices both languages');
ok(sb.includes('padding-right:284px') && sb.includes('right:0;left:auto') && sb.includes('direction:rtl'), 'approved desktop menu/icons stay on the right in latest release');
ok(sb.includes('mod-tile') && sb.includes('dataset.doc') && sb.includes('dataset.insp'), 'harvests services fields documents');
ok(sb.includes('history.back()') && sb.includes('history.forward()'), 'back forward');
ok(sb.includes('function closeMenu()') && sb.includes("closest('#moreMenu button, nav.tabs button"), 'any choice closes blue menu (more-menu AI settings, tabs)');
ok(sb.includes('closeMenu();\n        onClick(it);') && sb.includes('function revealTarget()'), 'blue menu choice closes first and reveals chosen screen in front');
ok(!/face|biometric/i.test(sb), 'no face recognition');
ok(sw.includes('v113-single-logo-gallery') && sw.includes('./desktop-sidebar.js'), 'sw cache and asset');
for (const rel of ['sales/index.html', 'sales/tour/index.html', 'sales/pricing/index.html',
  'sales/en/index.html', 'sales/en/tour/index.html', 'sales/en/pricing/index.html']) {
  const s = fs.readFileSync(new URL('./' + rel, import.meta.url), 'utf8');
  ok(s.includes('desktop-sidebar.css') && s.includes('desktop-sidebar.js'), rel + ' wired');
}
const css = fs.readFileSync(new URL('./sales/desktop-sidebar.css', import.meta.url), 'utf8');
ok(css.includes('@media(min-width:1024px)') && css.includes('position:fixed'), 'sales desktop sidebar');
ok(css.includes('@media(max-width:1023px)') && css.includes('header.menu-open nav{display:flex}') && css.includes('overflow-x:hidden;overflow-y:auto') && !css.includes('overflow-x:auto'), 'sales phone vertical dropdown, no horizontal menu');
const pricing = fs.readFileSync(new URL('./sales/pricing/index.html', import.meta.url), 'utf8');
for (const price of ['1,499', '3,900', '249', '899']) ok(pricing.includes(price), 'price ' + price);
console.log('desktop-sidebar ' + pass + '/' + (pass + fail));
if (fail) process.exit(1);
