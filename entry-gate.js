/* HSEye entry gate (owner order 2026-12-29): activation number before
   the app opens at all. No personal code = no entry. Account alone
   never opens it; code is bound to account + registered devices.
   Returning device with a valid signed lease + session opens directly. */
(function () {
  'use strict';
  var API = 'https://hseye-activation.abdelmoniemdarwish2020.workers.dev';
  function lang() { try { return localStorage.getItem('safety-inspection-lang') === 'en' ? 'en' : 'ar'; } catch (e) { return 'ar'; } }
  function t(ar, en) { return lang() === 'en' ? en : ar; }
  function read(k) { try { return JSON.parse(localStorage.getItem(k) || 'null'); } catch (e) { return null; } }
  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
  function leaseValid(rec) {
    if (!rec || !rec.lease || rec.revoked) return false;
    try {
      var body = JSON.parse(atob(rec.lease.split('.')[0].replace(/-/g, '+').replace(/_/g, '/')));
      if (Date.now() > body.exp * 1000) return false;
      if (rec.expiresAt && Date.now() > new Date(rec.expiresAt).getTime()) return false;
      return true;
    } catch (e) { return false; }
  }
  function entered() {
    var s = read('hseye-account-session-v1');
    return !!(s && s.token && leaseValid(read('hseye-licence')));
  }
  async function post(path, payload) {
    var ctrl = ('AbortController' in window) ? new AbortController() : null;
    var timer = ctrl ? setTimeout(function () { ctrl.abort(); }, 12000) : null;
    try {
      var r = await fetch(API + path, { method: 'POST', headers: { 'content-type': 'application/json' },
        body: JSON.stringify(payload), signal: ctrl ? ctrl.signal : undefined });
      return { status: r.status, data: await r.json().catch(function () { return {}; }) };
    } finally { if (timer) clearTimeout(timer); }
  }
  function errText(code) {
    var m = {
      invalid_email: t('اكتب بريدًا إلكترونيًا صحيحًا.', 'Enter a valid email.'),
      weak_password: t('كلمة السر 8 أحرف على الأقل.', 'Password must be at least 8 characters.'),
      email_exists: t('البريد مسجل قبل ذلك، اضغط دخول برقم التفعيل.', 'Email already registered; use sign-in with activation number.'),
      invalid_credentials: t('البريد أو كلمة السر غير صحيحة.', 'Email or password is incorrect.'),
      account_required: t('سجّل دخولك أولًا ثم أدخل رقم التفعيل.', 'Sign in first, then enter the activation number.'),
      account_mismatch: t('رقم التفعيل مربوط بحساب آخر.', 'This activation number is linked to another account.'),
      device_limit: t('رقم التفعيل مفعّل على الحد الأقصى من الأجهزة.', 'This activation number is active on its maximum devices.'),
      revoked: t('رقم التفعيل موقوف. تواصل معنا.', 'This activation number is revoked. Contact us.'),
      expired: t('انتهت مدة رقم التفعيل. تواصل معنا للتجديد.', 'This activation number has expired. Contact us to renew.'),
      invalid_code: t('رقم التفعيل غير صحيح.', 'Activation number is incorrect.'),
      offline: t('الدخول أول مرة يحتاج إنترنت مرة واحدة لربط حسابك وجهازك.', 'First entry needs internet once to link your account and device.')
    };
    return m[code] || m.offline;
  }
  function mount() {
    if (entered() || document.getElementById('entryGate')) return;
    var s = read('hseye-account-session-v1');
    var gate = document.createElement('div');
    gate.id = 'entryGate';
    gate.setAttribute('role', 'dialog');
    gate.setAttribute('aria-modal', 'true');
    gate.style.cssText = 'position:fixed;inset:0;z-index:2147483000;background:#0f2d5b;display:flex;align-items:center;justify-content:center;padding:16px;overflow:auto';
    gate.innerHTML =
      '<div style="background:#fff;color:#10233f;border-radius:18px;max-width:440px;width:100%;padding:22px;box-shadow:0 18px 50px rgba(0,0,0,.35)">' +
      '<h1 style="margin:0 0 6px;font-size:24px">' + t('عين السلامة', 'HSEye') + '</h1>' +
      '<h2 style="margin:0 0 10px;font-size:19px">' + t('بوابة رقم التفعيل', 'Activation number gate') + '</h2>' +
      '<p>' + t('بلا رقم تفعيل خاص بك لا يفتح التطبيق. إنشاء الحساب وحده لا يكفي؛ يُربط رقمك بحسابك وأجهزتك المسجلة.', 'Without your personal activation number the app does not open. An account alone is not enough; your number is linked to your account and registered devices.') + '</p>' +
      (s && s.email
        ? '<p><strong>' + t('مسجل الدخول: ', 'Signed in: ') + esc(s.email) + '</strong></p>'
        : '<label>' + t('البريد الإلكتروني', 'Email') + '</label><input id="gateEmail" type="email" autocomplete="email" dir="ltr" style="width:100%;min-height:48px;margin:4px 0 10px">' +
          '<label>' + t('كلمة السر', 'Password') + '</label><input id="gatePass" type="password" autocomplete="current-password" style="width:100%;min-height:48px;margin:4px 0 10px">') +
      '<label>' + t('رقم التفعيل الخاص بك', 'Your personal activation number') + '</label>' +
      '<input id="gateCode" type="text" autocomplete="off" dir="ltr" placeholder="HSEYE-..." style="width:100%;min-height:48px;margin:4px 0 12px">' +
      '<div style="display:flex;gap:10px;flex-wrap:wrap">' +
      '<button type="button" id="gateLogin" style="flex:1;min-height:52px">' + t('دخول برقم التفعيل', 'Enter with activation number') + '</button>' +
      (s && s.email ? '' : '<button type="button" class="alt" id="gateRegister" style="flex:1;min-height:52px">' + t('إنشاء حساب وتفعيل', 'Create account and activate') + '</button>') +
      '</div>' +
      '<div class="warn" id="gateStatus" role="status" style="margin-top:12px"></div>' +
      '<p class="note"><a href="sales/">' + t('ليس لديك رقم تفعيل؟ اطلب باقتك', 'No activation number? Request your plan') + '</a></p>' +
      '</div>';
    document.body.appendChild(gate);
    document.body.style.overflow = 'hidden';
    var status = function (msg, ok) {
      var e = document.getElementById('gateStatus');
      if (e) { e.textContent = msg; e.className = 'warn show' + (ok ? ' ok' : ' err'); }
    };
    async function enter(authPath) {
      var code = (document.getElementById('gateCode') || {}).value || '';
      if (!code.trim()) { status(t('أدخل رقم التفعيل الخاص بك أولًا؛ بلا رقم لا دخول.', 'Enter your personal activation number first; no number, no entry.')); return; }
      var sess = read('hseye-account-session-v1');
      var btns = [document.getElementById('gateLogin'), document.getElementById('gateRegister')];
      btns.forEach(function (b) { if (b) b.disabled = true; });
      status(t('جارٍ التحقق وربط حسابك وجهازك…', 'Verifying and linking your account and device…'), true);
      try {
        if (!sess || !sess.token) {
          var email = ((document.getElementById('gateEmail') || {}).value || '').trim();
          var pass = (document.getElementById('gatePass') || {}).value || '';
          if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) throw { code: 'invalid_email' };
          if (pass.length < 8) throw { code: 'weak_password' };
          var r = await post(authPath, { email: email, password: pass });
          if (!r.data || !r.data.ok) throw { code: (r.data && r.data.error) || 'offline' };
          sess = { email: r.data.email, token: r.data.token, linkedLicences: r.data.linkedLicences || [], at: new Date().toISOString() };
          localStorage.setItem('hseye-account-session-v1', JSON.stringify(sess));
        }
        if (!window.HSEyeActivateWithCode) throw { code: 'offline' };
        var res = await window.HSEyeActivateWithCode(code);
        if (!res.ok) throw { code: res.error || 'invalid_code' };
        status(t('تم التفعيل والربط. جارٍ فتح التطبيق…', 'Activated and linked. Opening the app…'), true);
        setTimeout(function () { location.reload(); }, 500);
      } catch (e) {
        btns.forEach(function (b) { if (b) b.disabled = false; });
        status(errText(e && e.code));
      }
    }
    document.getElementById('gateLogin').onclick = function () { enter('/auth/login'); };
    var reg = document.getElementById('gateRegister');
    if (reg) reg.onclick = function () { enter('/auth/register'); };
    ['gateEmail', 'gatePass', 'gateCode'].forEach(function (id) {
      var el = document.getElementById(id);
      if (el) el.addEventListener('keydown', function (e) { if (e.key === 'Enter') { e.preventDefault(); enter('/auth/login'); } });
    });
    var first = document.getElementById(s && s.email ? 'gateCode' : 'gateEmail');
    if (first) setTimeout(function () { first.focus(); }, 100);
  }
  window.HSEyeEntryGate = { entered: entered, mount: mount };
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', mount);
  else mount();
})();
