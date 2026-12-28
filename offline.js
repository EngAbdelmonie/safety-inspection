/* HSEye offline readiness UI + update prompt + storage persistence.
   Honesty: "ready offline" only when a service worker controls the page
   AND every shell asset is actually cached (see offline-readiness-logic.js).
   Updates never swap mid-work: the engineer presses the update button. */
(function () {
  'use strict';
  var REQUIRED = ['./index.html','./inspection-logic.js','./modules-logic.js','./modules.js','./extras-logic.js','./extras.js','./attachments-logic.js','./attachments.js','./consultant-logic.js','./consultant.js','./critical-controls-logic.js','./critical-controls.js','./fitness-readiness-logic.js','./fitness-readiness.js','./offline-readiness-logic.js','./offline.js','./company-manual-logic.js','./company-manual.js','./saudi-obligations-logic.js','./saudi-obligations.js','./safe-hours-logic.js','./safe-hours.js','./competency-logic.js','./competency.js','./ppe-logic.js','./ppe.js','./wellness-logic.js','./wellness.js','./hazard-reference-logic.js','./egypt-obligations-logic.js','./hazard-reference.js','./helmet-ppe-logic.js','./helmet-ppe.js','./photo-draft-logic.js','./photo-draft.js','./capa-board-logic.js','./capa-board.js','./known-defect-logic.js','./known-defect.js','./outside-hoarding-logic.js','./outside-hoarding.js','./phase-zero-logic.js','./phase-zero.js','./short-pages.js','./manifest.json','./icon.svg','./logo-mark-2026.svg','./logo-full-2026.svg','./icon-192.svg','./icon-512.svg'];
  var PERSIST_LS = 'safety-inspection-persist-asked';
  var registration = null, waitingWorker = null, reloading = false, persistState = null;

  function lang() { return document.documentElement.lang === 'en' ? 'en' : 'ar'; }
  function el(id) { return document.getElementById(id); }
  var TXT = {
    ar: { title: 'العمل دون اتصال', update: 'تحديث متاح — اضغط للتحديث الآن', updating: 'جارٍ التحديث…',
          persistYes: 'حماية تخزين البيانات: مفعّلة ✓', persistNo: 'حماية تخزين البيانات: غير مفعّلة — صدّر تقاريرك احتياطيًا',
          persistUnknown: 'حماية تخزين البيانات: تُطلب بعد أول حفظ' },
    en: { title: 'Offline work', update: 'Update available — tap to update now', updating: 'Updating…',
          persistYes: 'Data storage protection: on ✓', persistNo: 'Data storage protection: off — export reports as backup',
          persistUnknown: 'Data storage protection: requested after first save' }
  };

  function render(assessment) {
    var box = el('offlineCard'); if (!box) return;
    var t = TXT[lang()];
    var title = el('offlineTitle'); if (title) title.textContent = t.title;
    var status = el('offlineStatus');
    if (status && assessment) {
      status.textContent = assessment.labels[lang()];
      status.className = 'offline-status ' + (assessment.ready ? 'ok' : 'warn');
    }
    var per = el('offlinePersist');
    if (per) {
      var p = persistState !== null ? persistState : (assessment ? assessment.persistentStorage : null);
      per.textContent = p === true ? t.persistYes : (p === false ? t.persistNo : t.persistUnknown);
    }
    var btn = el('offlineUpdateBtn');
    if (btn) { btn.textContent = t.update; btn.style.display = waitingWorker ? '' : 'none'; }
  }

  function assess() {
    var hasSW = 'serviceWorker' in navigator;
    var controlled = hasSW && !!navigator.serviceWorker.controller;
    var cachedPromise = ('caches' in window)
      ? Promise.all(REQUIRED.map(function (a) {
          return caches.match(a, { ignoreSearch: true }).then(function (r) { return r ? a : null; }).catch(function () { return null; });
        })).then(function (r) { return r.filter(Boolean); })
      : Promise.resolve([]);
    var persistPromise = (navigator.storage && navigator.storage.persisted)
      ? navigator.storage.persisted().catch(function () { return null; })
      : Promise.resolve(null);
    return Promise.all([cachedPromise, persistPromise]).then(function (vals) {
      if (vals[1] === true || vals[1] === false) persistState = vals[1];
      var a = window.HSEyeOfflineReadiness.assessOfflineReadiness({
        hasServiceWorker: hasSW, controlled: controlled,
        requiredAssets: REQUIRED, cachedAssets: vals[0],
        online: navigator.onLine, persistentStorage: persistState
      });
      render(a);
      return a;
    }).catch(function () { render(null); });
  }

  function watchWorker(worker) {
    if (!worker) return;
    worker.addEventListener('statechange', function () {
      if (worker.state === 'installed' && navigator.serviceWorker.controller) {
        waitingWorker = worker; assess();
      }
    });
  }

  function init() {
    render(null);
    if (!('serviceWorker' in navigator)) { assess(); return; }
    navigator.serviceWorker.register('sw.js').then(function (reg) {
      registration = reg;
      if (reg.waiting && navigator.serviceWorker.controller) waitingWorker = reg.waiting;
      watchWorker(reg.installing);
      reg.addEventListener('updatefound', function () { watchWorker(reg.installing); });
      assess();
    }).catch(function () { assess(); });
    navigator.serviceWorker.addEventListener('controllerchange', function () {
      if (reloading) { window.location.reload(); }
      else assess();
    });
    window.addEventListener('online', assess);
    window.addEventListener('offline', assess);
    var btn = el('offlineUpdateBtn');
    if (btn) btn.addEventListener('click', function () {
      if (!waitingWorker) return;
      btn.textContent = TXT[lang()].updating; btn.disabled = true;
      reloading = true;
      waitingWorker.postMessage({ type: 'SKIP_WAITING' });
    });
  }

  /* Ask for persistent storage once, after the first real save — never on
     first open. Result shown honestly; a refusal is not retried silently. */
  function requestPersistOnce() {
    try { if (localStorage.getItem(PERSIST_LS)) return; } catch (e) { return; }
    if (!navigator.storage || !navigator.storage.persist) return;
    try { localStorage.setItem(PERSIST_LS, '1'); } catch (e) {}
    navigator.storage.persist().then(function (granted) {
      persistState = !!granted; assess();
    }).catch(function () { assess(); });
  }

  window.HSEyeOfflineUI = { render: function () { assess(); }, requestPersistOnce: requestPersistOnce };
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
  else init();
})();
