import { readFileSync, existsSync } from 'node:fs';
import vm from 'node:vm';
import { createRequire } from 'node:module';
const require = createRequire(import.meta.url);
const { assessOfflineReadiness } = require('./offline-readiness-logic.js');
let pass = 0, fail = 0;
const ok = (c, n) => { if (c) pass++; else { fail++; console.log('FAIL', n); } };

const swSrc = readFileSync(new URL('./sw.js', import.meta.url), 'utf8');
const appDir = new URL('./', import.meta.url);
const indexHtml = readFileSync(new URL('index.html', appDir), 'utf8');

/* 1) Every local script/manifest/icon referenced by index.html is precached */
const refs = [...indexHtml.matchAll(/(?:src|href)="([a-z0-9._-]+\.(?:js|json|svg))"/gi)].map(m => './' + m[1]);
ok(refs.length >= 14, 'index references >=14 local assets, got ' + refs.length);
for (const r of refs) ok(swSrc.includes("'" + r + "'"), 'precached: ' + r);
/* 2) Every precached asset exists in the app folder */
const assets = [...swSrc.matchAll(/'\.\/([^']+)'/g)].map(m => m[1]).filter(a => a);
for (const a of assets) ok(existsSync(new URL(a, appDir)), 'asset exists: ' + a);

/* 3) Simulate the worker */
const handlers = {};
const store = new Map(); // cacheName -> Map(url->response)
function resp(body, okFlag = true) {
  return { ok: okFlag, status: okFlag ? 200 : 404, body,
           clone() { return resp(body, okFlag); },
           async text() { return body; } };
}
let online = true;
const sandbox = {
  console, URL, Response,
  location: { origin: 'https://example.test' },
  registration: { navigationPreload: { enable: async () => {} } },
  clients: { claim: async () => { sandbox._claimed = true; } },
  skipWaiting: () => { sandbox._skipped = true; },
  addEventListener: (t, fn) => { handlers[t] = fn; },
  fetch: async (req) => {
    if (!online) throw new Error('offline');
    return resp('NET:' + (typeof req === 'string' ? req : req.url));
  },
  caches: {
    open: async (name) => {
      if (!store.has(name)) store.set(name, new Map());
      const m = store.get(name);
      return {
        addAll: async (list) => { for (const a of list) m.set(new URL(a, 'https://example.test/').href, resp('CACHED:' + a)); },
        put: async (req, r) => { m.set(typeof req === 'string' ? new URL(req, 'https://example.test/').href : req.url, r); },
        match: async (req) => m.get(typeof req === 'string' ? new URL(req, 'https://example.test/').href : req.url)
      };
    },
    keys: async () => [...store.keys()],
    delete: async (k) => store.delete(k),
    match: async (req) => {
      const url = typeof req === 'string' ? new URL(req, 'https://example.test/').href : req.url;
      for (const m of store.values()) if (m.has(url)) return m.get(url);
      return undefined;
    }
  }
};
sandbox.self = sandbox;
vm.createContext(sandbox);
vm.runInContext(swSrc, sandbox);
const evt = () => { let p; return { waitUntil(x) { p = x; }, get done() { return p; } }; };

store.set('old-cache-v1', new Map());
let e = evt(); handlers.install(e); await e.done;
ok(!sandbox._skipped, 'install does NOT skipWaiting automatically');
const cacheName = [...store.keys()].find(k => k.includes('v58-1-intl-forms-dashboard-camera'));
ok(!!cacheName && store.get(cacheName).size >= 20, 'precache populated >=20, got ' + (cacheName && store.get(cacheName).size));

e = evt(); handlers.activate(e); await e.done;
ok(!store.has('old-cache-v1'), 'activate deletes old caches');
ok(sandbox._claimed, 'activate claims clients');

handlers.message({ data: { type: 'SKIP_WAITING' } });
ok(sandbox._skipped, 'SKIP_WAITING only on explicit message');

async function doFetch(req) {
  let out; const ev = { request: req, preloadResponse: Promise.resolve(null),
                       respondWith(p) { out = p; } };
  handlers.fetch(ev);
  return out ? await out : null;
}
const nav = { method: 'GET', mode: 'navigate', url: 'https://example.test/index.html' };
online = true;
let r = await doFetch(nav);
ok(r && (await r.text()).startsWith('NET:'), 'navigation online = fresh network HTML');
online = false;
r = await doFetch(nav);
ok(r && (await r.text()).length > 0, 'navigation offline = cached shell served');
r = await doFetch({ method: 'GET', mode: 'cors', url: 'https://example.test/modules.js' });
ok(r && (await r.text()).startsWith('CACHED:'), 'static asset offline = cache-first hit');
r = await doFetch({ method: 'POST', mode: 'cors', url: 'https://example.test/x' });
ok(r === null, 'POST untouched (AI calls never intercepted)');
r = await doFetch({ method: 'GET', mode: 'cors', url: 'https://generativelanguage.googleapis.com/v1' });
ok(r === null, 'cross-origin untouched (never cached)');

/* 4) Readiness honesty logic */
const req3 = ['./index.html', './modules.js', './extras.js'];
let a = assessOfflineReadiness({ hasServiceWorker: true, controlled: true, requiredAssets: req3, cachedAssets: req3, online: false, persistentStorage: true });
ok(a.ready && a.status === 'ready' && a.labels.ar.includes('جاهز'), 'ready only when controlled + all cached');
a = assessOfflineReadiness({ hasServiceWorker: true, controlled: true, requiredAssets: req3, cachedAssets: req3.slice(0, 2) });
ok(!a.ready && a.status === 'incomplete' && a.missing.length === 1, 'missing asset => NOT ready (no false claim)');
a = assessOfflineReadiness({ hasServiceWorker: true, controlled: false, requiredAssets: req3, cachedAssets: req3 });
ok(!a.ready && a.status === 'first-open', 'uncontrolled first open => not claimed ready');
a = assessOfflineReadiness({ hasServiceWorker: false, requiredAssets: req3, cachedAssets: req3 });
ok(!a.ready && a.status === 'unsupported', 'no SW => unsupported, honest');
a = assessOfflineReadiness({ hasServiceWorker: true, controlled: true, requiredAssets: req3, cachedAssets: req3 });
ok(a.persistentStorage === null, 'persistence unknown stays null (never implied)');
ok(!/[؀-ۿ]/.test(a.labels.en), 'EN label zero Arabic');


/* 5) UI wiring in index.html + offline.js */
const offlineJs = readFileSync(new URL('offline.js', appDir), 'utf8');
ok(indexHtml.includes('id="offlineCard"') && indexHtml.includes('id="offlineUpdateBtn"'), 'offline card + update button in overview');
ok(indexHtml.includes('src="offline.js"') && indexHtml.includes('src="offline-readiness-logic.js"'), 'offline scripts loaded');
ok(indexHtml.includes('HSEyeOfflineUI.requestPersistOnce()'), 'persist requested after save');
ok(offlineJs.includes("postMessage({ type: 'SKIP_WAITING' })"), 'update only on button press');
ok(offlineJs.includes('navigator.storage.persist()'), 'storage.persist requested');
ok(!/[\u0600-\u06FF]/.test((offlineJs.match(/en: \{[^}]*\}/)||[''])[0]), 'EN UI strings zero Arabic');

console.log(`offline: ${pass} PASS, ${fail} FAIL`);
process.exit(fail ? 1 : 0);
