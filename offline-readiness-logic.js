/* Pure offline-readiness assessment — live in HSEye (owner-approved 2026-12-19).
   Honesty rule: "ready offline" is claimed ONLY when a service worker
   controls the page AND every required shell asset is actually cached.
   Storage persistence is reported separately and never implied. */
(function (root) {
  'use strict';
  function assessOfflineReadiness(input) {
    const i = input || {};
    const required = Array.isArray(i.requiredAssets) ? i.requiredAssets : [];
    const cached = new Set(Array.isArray(i.cachedAssets) ? i.cachedAssets : []);
    const missing = required.filter((a) => !cached.has(a));
    const hasWorker = !!i.hasServiceWorker;
    const controlled = !!i.controlled;
    const ready = hasWorker && controlled && required.length > 0 && missing.length === 0;
    let status;
    if (!hasWorker) status = 'unsupported';
    else if (!controlled) status = 'first-open';
    else if (missing.length) status = 'incomplete';
    else status = 'ready';
    return {
      ready,
      status, /* unsupported | first-open | incomplete | ready */
      missing,
      online: !!i.online,
      /* null = unknown/not asked; true/false only when actually read */
      persistentStorage: (i.persistentStorage === true || i.persistentStorage === false)
        ? i.persistentStorage : null,
      labels: {
        ar: {
          unsupported: 'هذا المتصفح لا يدعم العمل دون اتصال',
          'first-open': 'افتح التطبيق مرة أثناء الاتصال لتجهيزه دون اتصال',
          incomplete: 'التجهيز دون اتصال غير مكتمل — أعد الفتح أثناء الاتصال',
          ready: 'جاهز للعمل دون اتصال ✓'
        }[status],
        en: {
          unsupported: 'This browser does not support offline work',
          'first-open': 'Open the app once while online to prepare it for offline work',
          incomplete: 'Offline preparation is incomplete — reopen while online',
          ready: 'Ready to work offline ✓'
        }[status]
      }
    };
  }
  const api = { assessOfflineReadiness };
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  root.HSEyeOfflineReadiness = api;
})(typeof self !== 'undefined' ? self : this);
