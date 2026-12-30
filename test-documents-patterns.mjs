import { createRequire } from 'node:module';
const require = createRequire(import.meta.url);
const M = require('./modules-logic.js');
const F = require('./intl-forms.js');
let fails = 0;
const check = (n, c) => { console.log((c ? 'PASS' : 'FAIL') + ' — ' + n); if (!c) fails++; };
const proj = c => ({ name: 'مشروع اختبار', location: 'الموقع', safetyManager: 'مهندس السلامة', contractor: 'مقاول', country: c, type: 'construction' });

check('31 library documents, each own fields+columns+refs',
  M.DOCUMENTS.length === 31 && M.DOCUMENTS.every(d => d.fields.length >= 8 &&
    d.groups[0].fields.length >= 3 && d.refs.ar.includes('السعودية') &&
    d.refs.ar.includes('مصر') && d.refs.ar.includes('عالمي') &&
    !/[؀-ۿ]/.test(d.refs.en)));
const signatures = new Set(M.DOCUMENTS.map(d =>
  d.fields.map(f => f.id).join(',') + '|' + d.groups[0].fields.map(f => f.id).join(',')));
check('no generic identical document bodies (distinct schemas)', signatures.size >= 28);
check('permits are real permits (issuer/receiver/validity/closure)',
  ['B1','B2','B3','B4','B5','B6','B7'].every(id => {
    const ids = M.docById(id).fields.map(f => f.id);
    return ['work','validFrom','validTo','hazards','controls','ppe','issuer','receiver','areaOwner','status','closure']
      .every(x => ids.includes(x)); }));
check('confined/hot/excavation/loto/lifting have topic fields',
  M.docById('B3').fields.some(f => f.id === 'gasReadings') &&
  M.docById('B2').fields.some(f => f.id === 'fireWatch') &&
  M.docById('B5').fields.some(f => f.id === 'soil') &&
  M.docById('B6').fields.some(f => f.id === 'zeroTest') &&
  M.docById('B7').fields.some(f => f.id === 'radiusCapacity'));
for (const c of ['saudi','egypt','global','saudi_global','egypt_global','all']) {
  let ok = true;
  for (const d of M.DOCUMENTS) {
    const g = M.generateDocData(d.id, proj(c), {}, 'ar');
    const r = M.buildDocReport(d.id, g, 'ar', {});
    if (g.jurisdiction !== c || !g.authorityRef || r.length < 600 ||
        !r.includes('السعودية') || !r.includes('مصر')) ok = false;
    const h = F.render({ lang: 'ar', kind: 'doc', id: d.id, def: d, data: g, project: proj(c), meta: {} });
    if (!h.includes('ifx-title') || !h.includes('<table')) ok = false;
    const w = F.wordBytes({ lang: 'ar', kind: 'doc', id: d.id, def: d, data: g, project: proj(c), meta: {} });
    if (!w.bytes.length || !w.documentXml.includes(d.id)) ok = false;
  }
  check('all documents generate+report+designed+Word pattern ' + c, ok);
}
check('modules carry country pattern + authority + topic extras',
  M.MODULES.every(m => m.fields.some(f => f.id === 'jurisdiction') &&
    m.fields.some(f => f.id === 'authorityRef')) &&
  M.generateModuleData('ptw', proj('egypt'), {}, 'ar').jurisdiction === 'egypt');
check('English documents have zero Arabic in report',
  M.DOCUMENTS.every(d => !/[؀-ۿ]/.test(
    M.buildDocReport(d.id, M.generateDocData(d.id, {...proj('global'),name:'Test Project',location:'Site',safetyManager:'Safety Manager',contractor:'Contractor'}, {}, 'en'), 'en', {}))));
check('legacy generic rows stay visible (item/detail mapped)',
  (() => { const d = M.docById('B3');
    const n = M.normalizeDocData(d, { rows: [{ item: 'Legacy check', detail: 'Legacy detail', owner: 'Ali' }] });
    return n.rows[0].item === 'Legacy check' && n.rows[0].criterion === 'Legacy detail'; })());
check('checklist wording ينطبق / لا ينطبق',
  JSON.stringify(M.docById('C1').groups[0].fields).includes('ينطبق'));
console.log(fails ? ('FAILURES: ' + fails) : 'ALL DOCUMENT-PATTERN TESTS PASSED');
process.exit(fails ? 1 : 0);
