/* HSEye entry gate (owner order 2026-12-29): activation number before
   the app opens at all. No personal code = no entry. Account alone
   never opens it; code is bound to account + registered devices.
   Returning device with a valid signed lease + session opens directly.
   Registration fix 2026-12-30: creating/signing into the account works
   on its own first (it still does not open the app); the activation
   number is then required to enter. Email/password fields always stay
   visible so an old/expired session can never trap the engineer.
   Owner order 2026-12-30 (night): the owner enters with NO activation
   number on his computer. His permanent licence is already bound to
   his account, so sign-in alone restores it on this device, and a
   remembered permanent device opens directly even after the 30-day
   account session ends. Customers are unchanged. */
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
      if (!rec.permanent && rec.expiresAt && Date.now() > new Date(rec.expiresAt).getTime()) return false;
      return true;
    } catch (e) { return false; }
  }
  function sessionValid(s) {
    if (!s || !s.token || !s.email) return false;
    try {
      var body = JSON.parse(atob(String(s.token).split('.')[0].replace(/-/g, '+').replace(/_/g, '/')));
      return !!body.exp && Date.now() <= body.exp * 1000;
    } catch (e) { return false; }
  }
  function entered() {
    var sess = read('hseye-account-session-v1'), rec = read('hseye-licence');
    if (!leaseValid(rec)) return false;
    /* Owner permanent device: the signed device-bound lease alone is
       enough. An ended/removed 30-day account session must NEVER bring
       the password gate back after he already entered (owner complaint
       2026-12-30: entered normally, then password login appeared again). */
    if (rec.permanent) return true;
    var sameAccount = !rec.accountEmail || (sess && sess.email &&
      String(rec.accountEmail).toLowerCase() === String(sess.email).toLowerCase());
    if (!sameAccount) return false;
    return sessionValid(sess);
  }
  function saveOwnerRecord(o, deviceFp) {
    var rec = { tier: o.tier || 'pro', issuedTier: o.tier || 'pro', serial: o.serial,
      deviceFp: deviceFp, durationDays: 0, permanent: true,
      deviceLimit: o.deviceLimit || 3, activatedAt: new Date().toISOString(),
      expiresAt: null, lease: o.lease, accountEmail: o.accountEmail };
    try { localStorage.setItem('hseye-licence', JSON.stringify(rec)); } catch (e) {}
    return rec;
  }
  async function tryRestoreOwner() {
    if (!window.HSEyeActivation || !window.HSEyeActivation.restoreOwner) return false;
    var sess = read('hseye-account-session-v1');
    if (!sessionValid(sess)) return false;
    var fp = await window.HSEyeActivation.stableDeviceId();
    var rec = read('hseye-licence');
    if (rec && rec.permanent && rec.deviceFp === fp && leaseValid(rec)) return true;
    var r = await window.HSEyeActivation.restoreOwner(fp);
    if (!r.ok) return false;
    saveOwnerRecord(r, fp);
    return true;
  }
  var leaseVerified = false;
  async function verifyEnteredLease() {
    if (!entered()) return false;
    var rec = read('hseye-licence');
    if (!window.HSEyeActivation || !rec.deviceFp) return false;
    /* Verify against THIS device's current id, not only the stored one:
       a copied record must not open, and a changed salt is repaired
       silently from the signed-in owner session instead of password. */
    var fp = await window.HSEyeActivation.stableDeviceId();
    if (fp !== rec.deviceFp) return false;
    var v = await window.HSEyeActivation.verifyLease(rec.lease, fp);
    if (!v.valid) return false;
    var tier = rec.tier === 'consultant' ? 'pro' : rec.tier;
    if (rec.permanent && !v.body.permanent) return false;
    return v.body.serial === rec.serial && v.body.tier === tier;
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
      email_exists: t('البريد مسجل قبل ذلك وكلمة السر غير صحيحة. اكتب كلمة سر الحساب نفسه واضغط دخول.', 'Email is already registered and the password is incorrect. Enter that account password and press Sign in.'),
      invalid_credentials: t('البريد أو كلمة السر غير صحيحة. لو ده أول مرة اضغط إنشاء حساب جديد.', 'Email or password is incorrect. If this is your first time, press Create new account.'),
      account_required: t('انتهت جلسة الحساب. سجّل دخولك بالإيميل وكلمة السر من جديد.', 'Your account session ended. Sign in again with email and password.'),
      invalid_session: t('انتهت جلسة الحساب. سجّل دخولك بالإيميل وكلمة السر من جديد.', 'Your account session ended. Sign in again with email and password.'),
      account_mismatch: t('رقم التفعيل مربوط بحساب آخر. سجّل دخولك بالحساب المربوط به الرقم.', 'This activation number is linked to another account. Sign in with the linked account.'),
      device_limit: t('رقم التفعيل مفعّل على الحد الأقصى من الأجهزة.', 'This activation number is active on its maximum devices.'),
      revoked: t('رقم التفعيل موقوف. تواصل معنا.', 'This activation number is revoked. Contact us.'),
      expired: t('انتهت مدة رقم التفعيل. تواصل معنا للتجديد.', 'This activation number has expired. Contact us to renew.'),
      invalid_code: t('رقم التفعيل غير صحيح. انسخه كاملًا كما وصلك.', 'Activation number is incorrect. Copy it in full exactly as received.'),
      server: t('خادم التسجيل رد بخطأ. حاول مرة أخرى بعد لحظات.', 'The registration server returned an error. Try again in a moment.'),
      offline: t('التسجيل والدخول أول مرة يحتاجان إنترنت مرة واحدة لربط حسابك وجهازك.', 'Registration and first entry need internet once to link your account and device.')
    };
    return m[code] || m.server;
  }
  function mount(force) {
    if ((!force && entered()) || document.getElementById('entryGate')) return;
    var s = read('hseye-account-session-v1');
    var signed = sessionValid(s) ? s : null;
    var gate = document.createElement('div');
    gate.id = 'entryGate';
    gate.setAttribute('role', 'dialog');
    gate.setAttribute('aria-modal', 'true');
    gate.style.cssText = 'position:fixed;inset:0;z-index:2147483000;background:#0f2d5b;display:flex;align-items:center;justify-content:center;padding:16px;overflow:auto';
    gate.innerHTML =
      '<div style="background:#fff;color:#10233f;border-radius:18px;max-width:440px;width:100%;padding:22px;box-shadow:0 18px 50px rgba(0,0,0,.35)">' +
      '<h1 style="margin:0 0 6px;font-size:24px">' + t('عين السلامة', 'HSEye') + '</h1>' +
      '<h2 style="margin:0 0 10px;font-size:19px">' + t('تسجيل الدخول', 'Sign in') + '</h2>' +
      '<p>' + t('ادخل بالإيميل وكلمة السر واضغط دخول. حساب المالك الدائم يفتح على طول من غير رقم تفعيل. العميل أول مرة بس يفتح خانة رقم التفعيل تحت ويحط رقمه الشخصي.', 'Sign in with email and password and press Sign in. The permanent owner account opens directly with no activation number. A customer, first time only, opens the activation-number section below and enters the personal number.') + '</p>' +
      (signed ? '<p><strong>' + t('مسجل الدخول: ', 'Signed in: ') + esc(signed.email) + '</strong><br>' +
        t('لو عايز حسابًا آخر اكتب بريده وكلمة سره هنا.', 'To use another account, enter its email and password here.') + '</p>' : '') +
      '<label>' + t('البريد الإلكتروني', 'Email') + '</label>' +
      '<input id="gateEmail" type="email" autocomplete="email" dir="ltr" value="' + esc(signed ? signed.email : '') + '" style="width:100%;min-height:48px;margin:4px 0 10px">' +
      '<label>' + t('كلمة السر (8 أحرف على الأقل)', 'Password (at least 8 characters)') + '</label>' +
      '<input id="gatePass" type="password" autocomplete="current-password" style="width:100%;min-height:48px;margin:4px 0 10px">' +
      '<div style="display:flex;gap:10px;flex-wrap:wrap">' +
      '<button type="button" id="gateLogin" style="flex:1;min-height:52px">' + t('دخول', 'Sign in') + '</button>' +
      '<button type="button" class="alt" id="gateRegister" style="flex:1;min-height:52px">' + t('إنشاء حساب جديد', 'Create new account') + '</button>' +
      '</div>' +
      '<button type="button" class="alt" id="gateCodeToggle" aria-expanded="false" style="width:100%;min-height:48px;margin-top:10px">' + t('عندي رقم تفعيل — للعميل أول مرة', 'I have an activation number — customer first time') + '</button>' +
      '<div id="gateCodeWrap" hidden style="margin-top:10px">' +
      '<label>' + t('رقم التفعيل الخاص بك', 'Your personal activation number') + '</label>' +
      '<input id="gateCode" type="text" autocomplete="off" dir="ltr" placeholder="HSEYE-..." style="width:100%;min-height:48px;margin:4px 0 4px">' +
      '<p class="note">' + t('بعد ما تحط الرقم اضغط دخول فوق.', 'After entering the number, press Sign in above.') + '</p>' +
      '</div>' +
      '<div class="warn" id="gateStatus" role="status" style="margin-top:12px"></div>' +
      '<p class="note"><a href="sales/">' + t('ليس لديك رقم تفعيل؟ اطلب باقتك', 'No activation number? Request your plan') + '</a></p>' +
      '</div>';
    document.body.appendChild(gate);
    document.body.style.overflow = 'hidden';
    function showCode() {
      var w = document.getElementById('gateCodeWrap'), tg = document.getElementById('gateCodeToggle');
      if (w) w.hidden = false;
      if (tg) tg.setAttribute('aria-expanded', 'true');
    }
    var status = function (msg, ok) {
      var e = document.getElementById('gateStatus');
      if (e) { e.textContent = msg; e.className = 'warn show' + (ok ? ' ok' : ' err'); }
    };
    function saveSession(data) {
      var sess = { email: data.email, token: data.token, linkedLicences: data.linkedLicences || [], at: new Date().toISOString() };
      localStorage.setItem('hseye-account-session-v1', JSON.stringify(sess));
      return sess;
    }
    async function authenticate(authPath, email, pass) {
      var deviceId = window.HSEyeActivation ? await window.HSEyeActivation.stableDeviceId() : '';
      var r = await post(authPath, { email: email, password: pass, deviceId: deviceId });
      if (r.data && r.data.ok) return { sess: saveSession(r.data), created: authPath === '/auth/register',
        ownerAccess: r.data.ownerAccess || null, deviceId: deviceId };
      var code = (r.data && r.data.error) || 'server';
      /* The common trap: the engineer already registered, then presses
         create again. If the password he typed is that account's, sign
         him in instead of leaving registration looking closed. */
      if (authPath === '/auth/register' && code === 'email_exists') {
        var login = await post('/auth/login', { email: email, password: pass, deviceId: deviceId });
        if (login.data && login.data.ok) return { sess: saveSession(login.data), created: false, existed: true,
          ownerAccess: login.data.ownerAccess || null, deviceId: deviceId };
        throw { code: 'email_exists' };
      }
      throw { code: code };
    }
    async function enter(authPath) {
      var code = ((document.getElementById('gateCode') || {}).value || '').trim();
      var email = ((document.getElementById('gateEmail') || {}).value || '').trim().toLowerCase();
      var pass = (document.getElementById('gatePass') || {}).value || '';
      var sess = read('hseye-account-session-v1');
      var canReuse = sessionValid(sess) && (!email || email === String(sess.email).toLowerCase()) && !pass;
      var btns = [document.getElementById('gateLogin'), document.getElementById('gateRegister')];
      btns.forEach(function (b) { if (b) b.disabled = true; });
      try {
        var created = false, existed = false, ownerAccess = null, ownerDeviceId = '';
        if (!canReuse) {
          if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) throw { code: 'invalid_email' };
          if (pass.length < 8) throw { code: 'weak_password' };
          status(authPath === '/auth/register'
            ? t('جارٍ إنشاء حسابك…', 'Creating your account…')
            : t('جارٍ تسجيل دخولك…', 'Signing you in…'), true);
          var auth = await authenticate(authPath, email, pass);
          sess = auth.sess; created = auth.created; existed = !!auth.existed;
          ownerAccess = auth.ownerAccess; ownerDeviceId = auth.deviceId;
        }
        if (!code) {
          /* Owner permanent account: sign-in alone opens, no number. */
          if (ownerAccess && ownerAccess.lease) {
            saveOwnerRecord(ownerAccess, ownerDeviceId);
            status(t('أهلًا بيك يا عبدالمنعم. جارٍ فتح التطبيق من غير رقم تفعيل…', 'Welcome. Opening the app with no activation number…'), true);
            setTimeout(function () { location.reload(); }, 400);
            return;
          }
          if (canReuse && await tryRestoreOwner()) {
            status(t('أهلًا بيك يا عبدالمنعم. جارٍ فتح التطبيق من غير رقم تفعيل…', 'Welcome. Opening the app with no activation number…'), true);
            setTimeout(function () { location.reload(); }, 400);
            return;
          }
          btns.forEach(function (b) { if (b) b.disabled = false; });
          showCode();
          status(created
            ? t('تم إنشاء حسابك. لو انت عميل أول مرة حط رقم التفعيل الخاص بك واضغط دخول عشان التطبيق يفتح.', 'Your account was created. If you are a customer signing in first time, enter your personal activation number and press Sign in to open the app.')
            : existed
              ? t('الحساب موجود أصلًا وتم تسجيل دخولك. لو انت عميل أول مرة حط رقم التفعيل واضغط دخول.', 'The account already existed and you are signed in. If you are a customer signing in first time, enter the activation number and press Sign in.')
              : t('تم تسجيل دخولك. الحساب ده مش مربوط بترخيص دائم، فلو انت عميل أول مرة حط رقم التفعيل واضغط دخول. ولو انت المالك اتأكد إن ده نفس إيميل حسابك على الموبايل.', 'You are signed in. This account has no permanent licence linked, so a customer signing in first time enters the activation number and presses Sign in. The owner should use the same email as on his phone.'), true);
          var codeEl = document.getElementById('gateCode');
          if (codeEl) codeEl.focus();
          return;
        }
        status(t('جارٍ التحقق وربط حسابك وجهازك…', 'Verifying and linking your account and device…'), true);
        if (!window.HSEyeActivateWithCode) throw { code: 'server' };
        var res = await window.HSEyeActivateWithCode(code);
        if (!res.ok) throw { code: res.error || 'invalid_code' };
        status(t('تم التفعيل والربط. جارٍ فتح التطبيق…', 'Activated and linked. Opening the app…'), true);
        setTimeout(function () { location.reload(); }, 500);
      } catch (e) {
        btns.forEach(function (b) { if (b) b.disabled = false; });
        var errCode = e && e.code;
        if (!errCode) errCode = 'offline';
        if (errCode === 'account_required' || errCode === 'invalid_session') {
          try { localStorage.removeItem('hseye-account-session-v1'); } catch (x) {}
        }
        status(errText(errCode));
      }
    }
    document.getElementById('gateCodeToggle').onclick = function () {
      var w = document.getElementById('gateCodeWrap');
      if (w && w.hidden) { showCode(); var c = document.getElementById('gateCode'); if (c) c.focus(); }
      else if (w) { w.hidden = true; this.setAttribute('aria-expanded', 'false'); }
    };
    document.getElementById('gateLogin').onclick = function () { enter('/auth/login'); };
    document.getElementById('gateRegister').onclick = function () { enter('/auth/register'); };
    ['gateEmail', 'gatePass', 'gateCode'].forEach(function (id) {
      var el = document.getElementById(id);
      if (el) el.addEventListener('keydown', function (e) { if (e.key === 'Enter') { e.preventDefault(); enter('/auth/login'); } });
    });
    var first = document.getElementById(signed ? 'gateLogin' : 'gateEmail');
    if (first) setTimeout(function () { first.focus(); }, 100);
  }
  window.HSEyeEntryGate = { entered: entered, mount: mount, verifyEnteredLease: verifyEnteredLease, tryRestoreOwner: tryRestoreOwner };
  function checkingOverlay() {
    if (document.getElementById('entryGateChecking') || !document.body) return;
    var d = document.createElement('div');
    d.id = 'entryGateChecking';
    d.style.cssText = 'position:fixed;inset:0;z-index:2147482999;background:#0f2d5b;color:#fff;display:flex;align-items:center;justify-content:center;font:700 18px Tahoma,Arial,sans-serif';
    d.textContent = t('جارٍ فتح عين السلامة…', 'Opening HSEye…');
    document.body.appendChild(d);
  }
  function clearChecking() {
    var d = document.getElementById('entryGateChecking');
    if (d) d.remove();
  }
  function boot() {
    if (entered()) {
      verifyEnteredLease().then(function (ok) {
        leaseVerified = !!ok;
        if (ok) return;
        /* Fingerprint changed / lease stale: owner session restores it
           silently online; only then fall back to the gate. Cover the
           app while deciding so it never opens then password appears. */
        checkingOverlay();
        tryRestoreOwner().then(function (restored) {
          if (restored) location.reload();
          else { clearChecking(); mount(true); }
        }).catch(function () { clearChecking(); mount(true); });
      }).catch(function () { mount(true); });
      return;
    }
    /* Signed-in owner on a new/cleared computer browser: restore the
       permanent licence from his account before asking anything, and
       cover the app meanwhile (no enter-then-password flash). */
    checkingOverlay();
    tryRestoreOwner().then(function (restored) {
      if (restored) location.reload();
      else { clearChecking(); mount(); }
    }).catch(function () { clearChecking(); mount(); });
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot);
  else boot();
})();
