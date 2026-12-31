/* HSEye offline-resilience service worker — owner-approved 2026-12-19.
   Navigation network-first, versioned cache-first assets, update only
   when the engineer presses the update button. */
const CACHE = 'safety-inspection-v110-no-written-ai-label';
const ASSETS = ['./','./index.html','./inspection-logic.js','./activation-online-v95.js','./auto-complete-logic.js','./modules-logic.js','./toolbox-talk-logic.js','./modules.js','./toolbox-talk.js','./lessons-logic.js','./lessons-pack-v107.js','./lessons-v107.js','./gallery-v110.js','./short-pages-v108.js','./extras-logic.js','./extras.js','./attachments-logic.js','./attachments.js','./consultant-logic.js','./consultant.js','./critical-controls-logic.js','./critical-controls.js','./fitness-readiness-logic.js','./fitness-readiness.js','./own-form-logic.js','./own-form.js','./offline-readiness-logic.js','./offline.js','./excel-export-logic.js','./excel-export.js','./company-manual-logic.js','./company-manual.js','./saudi-obligations-logic.js','./saudi-obligations.js','./safe-hours-logic.js','./safe-hours.js','./competency-logic.js','./competency.js','./ppe-logic.js','./ppe.js','./wellness-logic.js','./wellness.js','./hazard-reference-logic.js','./egypt-obligations-logic.js','./hazard-reference.js','./helmet-ppe-logic.js','./helmet-ppe.js','./photo-draft-logic.js','./photo-draft.js','./capa-board-logic.js','./capa-board.js','./known-defect-logic.js','./known-defect.js','./outside-hoarding-logic.js','./outside-hoarding.js','./phase-zero-logic.js','./phase-zero.js','./change-gate-logic.js','./change-gate.js','./risk-assessment-logic.js','./risk-assessment.js','./short-pages.js','./desktop-sidebar.js','./brand-match.js','./form-options.js','./intl-forms.js','./dashboard.js','./account-home.js','./pre-camera.js','./entry-gate-v95.js','./camera-model.js','./editable-everywhere.js','./universal-service.js','./sales/referral.js','./manifest.json','./icon.svg','./logo-mark-2026.svg','./logo-full-2026.svg','./icon-192.svg','./icon-512.svg'];

self.addEventListener('install', (e) => {
  /* Precache the whole shell. Do NOT skipWaiting automatically: the page
     asks the engineer first, so an open inspection is never swapped
     mid-work to a mixed version. */
  e.waitUntil(caches.open(CACHE).then((c) => c.addAll(ASSETS)));
});

self.addEventListener('message', (e) => {
  if (e.data && e.data.type === 'SKIP_WAITING') self.skipWaiting();
});

self.addEventListener('activate', (e) => {
  e.waitUntil((async () => {
    const keys = await caches.keys();
    await Promise.all(keys.filter((k) => k !== CACHE).map((k) => caches.delete(k)));
    if (self.registration && self.registration.navigationPreload) {
      try { await self.registration.navigationPreload.enable(); } catch (_) {}
    }
    await self.clients.claim();
  })());
});

self.addEventListener('fetch', (e) => {
  const req = e.request;
  if (req.method !== 'GET') return;                       /* never touch POST (AI etc.) */
  const url = new URL(req.url);
  if (url.origin !== self.location.origin) return;        /* never cache cross-origin */

  if (req.mode === 'navigate') {
    /* Fresh HTML when online; cached shell when offline. */
    e.respondWith((async () => {
      try {
        const preload = e.preloadResponse ? await e.preloadResponse : null;
        const fresh = preload || await fetch(req);
        if (fresh && fresh.ok) {
          const copy = fresh.clone();
          caches.open(CACHE).then((c) => c.put('./index.html', copy)).catch(() => {});
        }
        return fresh;
      } catch (_) {
        const shell = await caches.match('./index.html', { ignoreSearch: true });
        if (shell) return shell;
        return new Response('HSEye: open the app once while online so it can work offline. افتح التطبيق مرة واحدة أثناء الاتصال ليعمل دون اتصال.',
          { status: 503, headers: { 'Content-Type': 'text/plain; charset=utf-8' } });
      }
    })());
    return;
  }

  /* Entry gate + activation: network-first when online so a stale
     cached gate can never keep asking the owner for a number after a
     fix is published; cached copy only as offline fallback. */
  if (/\/(entry-gate|activation-online|account-home|short-pages|pre-camera|lessons|lessons-pack|gallery|gallery-data-[a-z0-9]+)(-v\d+)?\.js$/.test(url.pathname)) {
    e.respondWith((async () => {
      try {
        const fresh = await fetch(req);
        if (fresh && fresh.ok) {
          const copy = fresh.clone();
          caches.open(CACHE).then((c) => c.put(req, copy)).catch(() => {});
        }
        return fresh;
      } catch (_) {
        const hit = await caches.match(req, { ignoreSearch: true });
        if (hit) return hit;
        throw _;
      }
    })());
    return;
  }

  /* Same-origin static assets: cache-first (versioned precache),
     runtime-cache a successful miss so a newly referenced file
     becomes available offline after one online open. */
  e.respondWith((async () => {
    const hit = await caches.match(req, { ignoreSearch: true });
    if (hit) return hit;
    const fresh = await fetch(req);
    if (fresh && fresh.ok) {
      const copy = fresh.clone();
      caches.open(CACHE).then((c) => c.put(req, copy)).catch(() => {});
    }
    return fresh;
  })());
});
