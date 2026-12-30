import { createRequire } from 'node:module';
import { readFileSync } from 'node:fs';
const require = createRequire(import.meta.url);
const L = require('./inspection-logic.js');
let fails = 0;
const check = (n, c) => { console.log((c ? 'PASS' : 'FAIL') + ' — ' + n); if (!c) fails++; };

/* Owner 2026-12-30: inspection shows only the chosen sections
   (scaffolding only / lifting only), not the other 120+ items. */
const a = {};
for (let i = 0; i < 15; i++) a['scaffolding:' + i] = 'ok';
a['lifting:0'] = 'no';

const scaf = L.computeScore(a, ['scaffolding']);
check('scaffolding only: 15/15 complete 100%, lifting no excluded',
  scaf.total === 15 && scaf.answered === 15 && scaf.complete && scaf.percent === 100 && scaf.nonCompliant === 0);
const lift = L.computeScore(a, ['lifting']);
check('lifting only: total 15, 1 answered, incomplete (14 left, not 179)',
  lift.total === 15 && lift.answered === 1 && !lift.complete && lift.total - lift.answered === 14);
check('no scope = all 180 (backward compatible)', L.computeScore(a).total === 180 && L.computeScore({}).total === 180);
check('two sections = 30 items', L.computeScore(a, ['scaffolding', 'lifting']).total === 30);
check('empty scope = 0 items, not complete', (() => { const r = L.computeScore(a, []); return r.total === 0 && !r.complete && r.percent === null; })());
check('normalizeScope: all/null/garbage -> null, subset kept in list order',
  L.normalizeScope(null) === null && L.normalizeScope(undefined) === null &&
  L.normalizeScope(L.CATEGORIES.map(c => c.id)) === null &&
  JSON.stringify(L.normalizeScope(['lifting', 'scaffolding', 'junk'])) === '["scaffolding","lifting"]');
check('category scores/completion scoped to 1 section',
  L.computeCategoryScores(a, ['scaffolding']).length === 1 &&
  L.categoryCompletion(a, ['lifting'])[0].unanswered === 14);
check('missingActions scoped: lifting no hidden under scaffolding scope',
  L.missingActions(a, {}, ['scaffolding']).length === 0 &&
  L.missingActions(a, {}, ['lifting']).length === 1);

const rep = L.buildReport({ site: 'x', date: '', inspector: '' }, a, '', {}, null, null, 'ar', { scope: ['scaffolding'] });
check('AR report: scope line + scaffolding only, no lifting, no incomplete',
  rep.includes('نطاق التفتيش: السقالات (15 بندًا)') && rep.includes('بنود مقيمة: 15 من 15') &&
  !rep.includes('أعمال الرفع') && !rep.includes('تفتيش غير مكتمل'));
const repEn = L.buildReport({ site: 'x' }, a, '', {}, null, null, 'en', { scope: ['lifting'] });
check('EN report: lifting scope only', repEn.includes('Inspection scope: Lifting Operations (15 items)') && !repEn.includes('Scaffolding'));
const htmlRep = L.buildReportHtml({ site: 'x' }, a, '', {}, null, null, 'ar', { scope: ['scaffolding'] });
check('designed report scoped + complete status',
  htmlRep.includes('نطاق التفتيش') && htmlRep.includes('تفتيش مكتمل') && !htmlRep.includes('أعمال الرفع'));
check('answers outside scope preserved (zero deletion)', a['lifting:0'] === 'no' && L.computeScore(a).nonCompliant === 1);
check('I18N scope keys both languages, EN clean of Arabic',
  !!L.I18N.ar.scope_title && !!L.I18N.en.scope_title && !/[\u0600-\u06FF]/.test(L.I18N.en.scope_note + L.I18N.en.scope_summary));

const html = readFileSync(new URL('./index.html', import.meta.url), 'utf8');
const sp = readFileSync(new URL('./short-pages.js', import.meta.url), 'utf8');
check('UI: scope card + presets + persisted scopeCats + scoped score/report',
  html.includes('scope-card') && html.includes('scopePresets') && html.includes('scopeCats') &&
  html.includes('L.computeScore(answers,scopeCats)') && html.includes('scope:scopeCats'));
check('short pages: scope first page, out-of-scope sections skipped',
  sp.includes("t('scope')") && sp.includes("c.style.display === 'none'"));

console.log(fails ? fails + ' FAIL' : 'ALL PASS');
process.exit(fails ? 1 : 0);
