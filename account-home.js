/* HSEye account + phone dashboard + summary cards + alerts.
   Account (email/password) is identity on the free activation server;
   it never unlocks paid tiers — activation code stays separate.
   Dashboard/summary/alerts read this device's real records only. */
(function () {
  'use strict';
  var API = 'https://hseye-activation.abdelmoniemdarwish2020.workers.dev';
  var LS_SESSION = 'hseye-account-session-v1';
  function lang() { try { return localStorage.getItem('safety-inspection-lang') === 'en' ? 'en' : 'ar'; } catch (e) { return 'ar'; } }
  function t(ar, en) { return lang() === 'en' ? en : ar; }
  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
  function read(k) { try { return JSON.parse(localStorage.getItem(k) || 'null'); } catch (e) { return null; } }
  function records() { var d = read('safety-inspection-v2') || {}; return Array.isArray(d.records) ? d.records : []; }
  function dueMs(v) { if (!v) return null; var s = String(v); var ms = /^\d{4}-\d{2}-\d{2}$/.test(s) ? new Date(s + 'T23:59:59').getTime() : new Date(s).getTime(); return isNaN(ms) ? null : ms; }
  function stats() {
    var now = Date.now(), day = 86400000;
    var st = { total: 0, open: 0, overdue: 0, today: 0, tomorrow: 0, closed: 0, highOpen: 0, alerts: [] };
    records().forEach(function (r) {
      if (!r || typeof r !== 'object') return;
      st.total++;
      var closed = r.status === 'مغلقة' || r.status === 'closed';
      if (closed) { st.closed++; return; }
      st.open++;
      if (r.severity === 'عالية' || r.severity === 'high') st.highOpen++;
      var ms = dueMs(r.dueAt);
      var bucket = null;
      if (r.escalated || r.status === 'متأخرة' || (ms != null && ms < now)) { st.overdue++; bucket = 'overdue'; }
      else if (ms != null && ms < now + day) { st.today++; bucket = 'today'; }
      else if (ms != null && ms < now + 2 * day) { st.tomorrow++; bucket = 'tomorrow'; }
      if (bucket) st.alerts.push({ bucket: bucket, title: r.description || r.title || '', owner: r.owner || '', due: String(r.dueAt || '').slice(0, 10), ms: ms || 0 });
    });
    st.alerts.sort(function (a, b) { return a.ms - b.ms; });
    st.closurePct = st.total ? Math.round(1000 * st.closed / st.total) / 10 : null;
    return st;
  }
  function session() { return read(LS_SESSION); }
  /* Owner recognition for showing the issuer: permanent licence on
     this device OR a signed-in account whose linked licences include
     the permanent one (licence record may be restored after mount).
     Display only — the server re-checks owner identity on issue. */
  function isOwner() {
    var lic = read('hseye-licence'), sess = session();
    if (lic && lic.permanent && !lic.revoked) return true;
    var linked = (sess && sess.linkedLicences) || [];
    return linked.some(function (l) { return l && l.permanent; });
  }
  function ownerSig() { var lic = read('hseye-licence'), sess = session();
    return (isOwner() ? 'owner' : 'client') + '|' + ((sess && sess.email) || '') + '|' + ((lic && lic.serial) || ''); }
  var lastIssued = null, issuedList = null;
  async function post(path, payload) {
    var ctrl = ('AbortController' in window) ? new AbortController() : null;
    var timer = ctrl ? setTimeout(function () { ctrl.abort(); }, 12000) : null;
    try {
      var r = await fetch(API + path, { method: 'POST', headers: { 'content-type': 'application/json' },
        body: JSON.stringify(payload), signal: ctrl ? ctrl.signal : undefined });
      var data = await r.json().catch(function () { return {}; });
      return { status: r.status, data: data };
    } finally { if (timer) clearTimeout(timer); }
  }
  function errText(code) {
    var m = {
      invalid_email: t('اكتب بريدًا إلكترونيًا صحيحًا.', 'Enter a valid email.'),
      weak_password: t('كلمة السر 8 أحرف على الأقل.', 'Password must be at least 8 characters.'),
      email_exists: t('البريد مسجل قبل ذلك، سجّل دخولك.', 'Email already registered, sign in.'),
      invalid_credentials: t('البريد أو كلمة السر غير صحيحة.', 'Email or password is incorrect.')
    };
    return m[code] || t('تعذر الاتصال بالخادم، جرّب وأنت متصل بالإنترنت.', 'Could not reach the server, try while online.');
  }
  function goActions() { var b = document.querySelector('[data-panel="actions"].tabs button, .tabs [data-panel="actions"]'); if (b) b.click(); }
  function linkedText(s) {
    var list = (s && s.linkedLicences) || [];
    if (!list.length) return t('لا كود مربوط بحسابك بعد — أدخل كود التفعيل لفتح البرنامج الكامل.', 'No code linked to your account yet — enter the activation code to open the full program.');
    return list.map(function (l) {
      return t('كود مربوط: ', 'Linked code: ') + esc(l.serial) + ' — ' + esc(l.tier) + ' — ' +
        t('أجهزة ', 'devices ') + l.devicesUsed + '/' + l.deviceLimit + ' — ' + (l.permanent ? t('مفتوح دائمًا بلا انتهاء', 'permanently open, no expiry') : t('ينتهي ', 'expires ') + esc(String(l.expiresAt || '').slice(0, 10)));
    }).join('<br>');
  }
  function render() {
    var host = document.getElementById('accountHome');
    var dashboardHost = document.getElementById('dashboardHome');
    if (!host && !dashboardHost) return;
    var s = session(), st = stats();
    var lic = read('hseye-licence');
    var licActive = !!(lic && !lic.revoked && (lic.permanent || (lic.expiresAt && Date.now() < new Date(lic.expiresAt).getTime())));
    /* Already entered with an active/permanent licence: never show the
       email/password form again inside the app (owner complaint: entered
       normally, then password login appeared again). */
    var accountHtml = licActive && !(s && s.email)
      ? '<p><strong>' + t('داخل البرنامج بترخيصك المفعّل على هذا الجهاز', 'Inside the program with your licence active on this device') + '</strong></p>' +
        '<p class="note">' + (lic.permanent ? t('ترخيصك مفتوح دائمًا بلا انتهاء، ومش مطلوب منك كلمة سر ولا رقم تفعيل تاني على الجهاز ده.', 'Your licence is permanently open with no expiry; no password or activation number is asked again on this device.') : t('ترخيصك مفعّل على الجهاز ده.', 'Your licence is active on this device.')) + '</p>'
      : s && s.email
      ? '<p style="overflow-wrap:anywhere;word-break:break-word;max-width:100%"><strong>' + t('مسجل الدخول: ', 'Signed in: ') + '<span dir="ltr" style="overflow-wrap:anywhere;word-break:break-all">' + esc(s.email) + '</span></strong></p>' +
        '<p class="note">' + t('إنشاء الحساب وحده لا يفتح البرنامج الكامل. الدخول الكامل بكود التفعيل فقط، ويُربط الكود بحسابك وأجهزتك المسجلة.', 'An account alone does not open the full program. Full access is by activation code only, linked to your account and registered devices.') + '</p>' +
        '<p id="ahLinked" style="overflow-wrap:anywhere;word-break:break-word;max-width:100%">' + linkedText(s) + '</p>' +
        '<div class="row"><button type="button" id="ahGoCode">' + t('إدخال كود التفعيل وربطه', 'Enter and link activation code') + '</button>' +
        '<button type="button" class="small alt" id="ahLogout">' + t('تسجيل الخروج', 'Sign out') + '</button></div>'
      : '<label>' + t('البريد الإلكتروني', 'Email') + '</label><input id="ahEmail" type="email" autocomplete="email" dir="ltr">' +
        '<label>' + t('كلمة السر', 'Password') + '</label><input id="ahPass" type="password" autocomplete="current-password">' +
        '<div class="row"><button type="button" id="ahLogin">' + t('تسجيل الدخول', 'Sign in') + '</button>' +
        '<button type="button" class="alt" id="ahRegister">' + t('إنشاء حساب', 'Create account') + '</button></div>' +
        '<p class="note">' + t('الخطوات: 1) أنشئ حسابك أو سجّل دخولك. 2) أدخل كود التفعيل فيُربط بحسابك وهذا الجهاز. إنشاء الحساب وحده لا يفتح البرنامج الكامل.', 'Steps: 1) Create an account or sign in. 2) Enter the activation code to link it to your account and this device. An account alone does not open the full program.') + '</p>';
    var alertsHtml = st.alerts.length
      ? st.alerts.slice(0, 8).map(function (a) {
          var label = a.bucket === 'overdue' ? t('متأخر', 'Overdue') : a.bucket === 'today' ? t('اليوم', 'Today') : t('غدًا', 'Tomorrow');
          return '<p><strong>' + label + ':</strong> ' + esc(a.title) + (a.owner ? ' — ' + esc(a.owner) : '') + (a.due ? ' — ' + esc(a.due) : '') + '</p>';
        }).join('')
      : '<p class="note">' + t('لا تنبيهات متأخرة أو مستحقة اليوم أو غدًا.', 'No overdue, today or tomorrow alerts.') + '</p>';
    var dashboardHtml =
      '<div class="card" id="ahDashboardCard"><h2>' + t('لوحة المتابعة', 'Dashboard') + '</h2>' +
      '<p class="note">' + t('حالة الموقع من بيانات هذا الجهاز الحقيقية.', 'Site status from this device\u2019s real data.') + '</p>' +
      '<h3>' + t('كروت ملخص حالة الموقع', 'Site status summary cards') + '</h3>' +
      '<div class="counters">' +
      '<button type="button" class="counter" data-ah-go="actions"><div class="num">' + st.open + '</div><div class="lbl">' + t('مفتوحة', 'Open') + '</div></button>' +
      '<button type="button" class="counter" data-ah-go="actions"><div class="num">' + st.overdue + '</div><div class="lbl">' + t('متأخرة', 'Overdue') + '</div></button>' +
      '<button type="button" class="counter" data-ah-go="actions"><div class="num">' + st.closed + '</div><div class="lbl">' + t('مغلقة', 'Closed') + '</div></button>' +
      '<button type="button" class="counter" data-ah-go="actions"><div class="num">' + st.highOpen + '</div><div class="lbl">' + t('عالية ومفتوحة', 'High & open') + '</div></button>' +
      '<button type="button" class="counter" data-ah-go="actions"><div class="num">' + (st.closurePct == null ? '—' : st.closurePct + '%') + '</div><div class="lbl">' + t('نسبة الإغلاق', 'Closure rate') + '</div></button>' +
      '<button type="button" class="counter" data-ah-go="actions"><div class="num">' + st.total + '</div><div class="lbl">' + t('إجمالي السجلات', 'Total records') + '</div></button>' +
      '</div></div>';
    /* Owner-only internal issuer (owner order 2026-12-30): the button
       inside his own permanent account creates client activation codes.
       Shown only with a permanent licence; the server re-checks owner
       identity (session or signed permanent lease) on every issue. */
    /* Owner 2026-12-31: «اعمل لي بقى الزر الداخلي اللي بيولد به
       الاكواد» — the issuer card alone at the very bottom was too
       buried to find on his phone. Prominent owner-only button on
       the home page right after quick actions; one press scrolls
       straight to the issuer card. Clients never see either. */
    var ownerButtonHtml = isOwner()
      ? '<div class="card" id="ahOwnerIssuerEntry" style="border:2px solid #F97316;background:#FFF7ED">' +
        '<button type="button" id="ahGoIssuer" style="width:100%;min-height:56px;font-size:18px;font-weight:800;background:#F97316;color:#fff;border:0;border-radius:14px;cursor:pointer">' +
        t('🔑 إنشاء أكواد تفعيل للعملاء — للمالك فقط', '🔑 Create client activation codes — owner only') + '</button>' +
        '<p class="note" style="margin:8px 2px 0">' + t('اضغط هنا، اكتب اسم العميل واختار النوع، يطلع لك الكود تنسخه وتبعته له. الزر ده بيظهر لك انت بس.', 'Press here, write the client name and choose the type; the code appears ready to copy and send. This button shows only to you.') + '</p></div>'
      : '';
    var issuerHtml = isOwner()
      ? '<div class="card" id="ahIssuerCard"><h2>' + t('إنشاء أكواد تفعيل للعملاء — للمالك فقط', 'Create client activation codes — owner only') + '</h2>' +
        '<p class="note">' + t('اكتب اسم العميل واختار النوع واضغط الزر، يطلع لك رقم تفعيل خاص بيه تبعته له. المدة تبدأ من أول تفعيل عنده، وكل رقم لشخص واحد بس.', 'Write the client name, choose the type and press the button to get his personal activation code to send him. Duration starts at his first activation; each code is for one person only.') + '</p>' +
        '<label>' + t('اسم العميل أو المدرب', 'Client or trainer name') + '</label><input id="ahClientName" type="text" autocomplete="off">' +
        '<label>' + t('بريد العميل (اختياري — لو كتبته الرقم ما يشتغلش إلا بحسابه)', 'Client email (optional — if written, the code works only with his account)') + '</label><input id="ahClientEmail" type="email" autocomplete="off" dir="ltr">' +
        '<label>' + t('النوع', 'Type') + '</label><select id="ahClientKind">' +
        '<option value="trial">' + t('تجربة مدرب — احترافي شهر واحد، جهاز واحد', 'Trainer trial — Professional one month, one device') + '</option>' +
        '<option value="basic">' + t('أساسي — سنة، جهازان لنفس الشخص', 'Basic — one year, two devices, same person') + '</option>' +
        '<option value="pro">' + t('احترافي — سنة، 3 أجهزة لنفس الشخص', 'Professional — one year, 3 devices, same person') + '</option></select>' +
        '<div class="row"><button type="button" id="ahIssueCode">' + t('إنشاء رقم تفعيل للعميل', 'Create client activation code') + '</button>' +
        '<button type="button" class="small alt" id="ahListCodes">' + t('الأرقام اللي عملتها', 'Codes I created') + '</button></div>' +
        (lastIssued ? '<label>' + t('الرقم الجديد — انسخه وابعه للعميل', 'New code — copy and send it to the client') + '</label>' +
          '<textarea id="ahIssuedCode" readonly dir="ltr" rows="3" style="overflow-wrap:anywhere;word-break:break-all">' + esc(lastIssued.code) + '</textarea>' +
          '<div class="row"><button type="button" class="small" id="ahCopyCode">' + t('نسخ الرقم', 'Copy code') + '</button></div>' : '') +
        (issuedList ? '<div id="ahIssuedList">' + (issuedList.length ? issuedList.map(function (c) {
            return '<p style="overflow-wrap:anywhere;word-break:break-word"><strong>' + esc(c.clientName || c.serial) + '</strong> — ' +
              esc(c.kind) + ' — ' + c.durationDays + ' ' + t('يوم', 'days') + ' — ' +
              (c.revoked ? t('موقوف', 'revoked') : c.activated ? t('اتفعّل، ينتهي ', 'activated, expires ') + esc(String(c.expiresAt || '').slice(0, 10)) : t('لسه ما اتفعّلش', 'not activated yet')) +
              '<br><span dir="ltr" style="overflow-wrap:anywhere;word-break:break-all">' + esc(c.code) + '</span></p>';
          }).join('') : '<p class="note">' + t('ما عملتش أرقام بعد.', 'No codes created yet.') + '</p>') + '</div>' : '') +
        '<div class="warn" id="ahIssuerStatus" role="status"></div></div>'
      : '';
    var alertsAccountHtml =
'<div class="card" id="ahAlertsCard"><h2>' + t('تنبيهات الموقع والتطبيق', 'Site and app alerts') + '</h2>' + alertsHtml +
      '<div class="row"><button type="button" class="small" id="ahEnableAlerts">' + t('تفعيل تذكيرات الجهاز', 'Enable device reminders') + '</button>' +
      '<button type="button" class="small alt" id="ahCheckAlerts">' + t('مراجعة التنبيهات الآن', 'Check alerts now') + '</button></div>' +
      '<p class="note">' + t('التذكير داخل التطبيق عند فتحه، وإشعار الجهاز بموافقتك. لا إرسال تلقائي لغيرك.', 'In-app reminder on open, device notification with your consent. Nothing is sent to others automatically.') + '</p>' +
      '<div class="warn" id="ahAlertStatus" role="status"></div></div>' +
'<div class="card" id="ahAccountCard"><h2>' + t('حسابي — البريد وكلمة السر', 'My account — email and password') + '</h2>' + accountHtml +
      '<div class="warn" id="ahStatus" role="status"></div></div>';
    var ownerHost = document.getElementById('ownerIssuerHome');
    if (ownerHost) ownerHost.innerHTML = ownerButtonHtml + issuerHtml;
    if (dashboardHost) dashboardHost.innerHTML = (ownerHost ? '' : ownerButtonHtml + issuerHtml) + dashboardHtml;
    if (host) host.innerHTML = alertsAccountHtml;
    if (dashboardHost) dashboardHost.querySelectorAll('[data-ah-go]').forEach(function (b) { b.onclick = goActions; });
    var status = function (id, msg, ok) { var e = document.getElementById(id); if (e) { e.textContent = msg; e.className = 'warn show' + (ok ? ' ok' : ' err'); } };
    async function auth(path) {
      var emailEl = document.getElementById('ahEmail'), passEl = document.getElementById('ahPass');
      var email = (emailEl || {}).value || '';
      var pass = (passEl || {}).value || '';
      if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) { status('ahStatus', errText('invalid_email')); if (emailEl) emailEl.focus(); return; }
      if (pass.length < 8) { status('ahStatus', errText('weak_password')); if (passEl) passEl.focus(); return; }
      var btns = [document.getElementById('ahLogin'), document.getElementById('ahRegister')];
      btns.forEach(function (b) { if (b) b.disabled = true; });
      status('ahStatus', t('جارٍ التنفيذ…', 'Working…'), true);
      try {
        var deviceId = window.HSEyeActivation ? await window.HSEyeActivation.stableDeviceId() : '';
        var r = await post(path, { email: email.trim(), password: pass, deviceId: deviceId });
        if (r.data && r.data.ok) {
          localStorage.setItem(LS_SESSION, JSON.stringify({ email: r.data.email, token: r.data.token,
            linkedLicences: r.data.linkedLicences || [], at: new Date().toISOString() }));
          if (r.data.ownerAccess && r.data.ownerAccess.lease) {
            var o = r.data.ownerAccess;
            localStorage.setItem('hseye-licence', JSON.stringify({ tier: o.tier || 'pro', issuedTier: o.tier || 'pro',
              serial: o.serial, deviceFp: deviceId, durationDays: 0, permanent: true,
              deviceLimit: o.deviceLimit || 3, activatedAt: new Date().toISOString(), expiresAt: null,
              lease: o.lease, accountEmail: o.accountEmail }));
          }
          render();
          status('ahStatus', t('تم الدخول. الحساب وحده لا يفتح الكامل — أدخل كود التفعيل لربطه بحسابك وجهازك.', 'Signed in. The account alone does not open the full program — enter the activation code to link it to your account and device.'), true);
        } else {
          btns.forEach(function (b) { if (b) b.disabled = false; });
          status('ahStatus', errText(r.data && r.data.error));
        }
      } catch (e) {
        btns.forEach(function (b) { if (b) b.disabled = false; });
        status('ahStatus', errText('offline'));
      }
    }
    var login = document.getElementById('ahLogin'), reg = document.getElementById('ahRegister'), out = document.getElementById('ahLogout');
    if (login) login.onclick = function () { auth('/auth/login'); };
    if (reg) reg.onclick = function () { auth('/auth/register'); };
    if (out) out.onclick = function () { localStorage.removeItem(LS_SESSION); render(); };
    var goCode = document.getElementById('ahGoCode');
    if (goCode) goCode.onclick = function () {
      var b = document.getElementById('licBtn'); if (b) b.click();
      setTimeout(function () { var c = document.getElementById('licCode'); if (c) { c.scrollIntoView({ block: 'center' }); c.focus(); } }, 150);
    };
    async function ownerPayload() {
      var sess = session(), licNow = read('hseye-licence');
      var deviceId = window.HSEyeActivation ? await window.HSEyeActivation.stableDeviceId() : '';
      return { deviceId: deviceId, sessionToken: sess && sess.token ? sess.token : '',
        lease: licNow && licNow.lease ? licNow.lease : '' };
    }
    var goIssuer = document.getElementById('ahGoIssuer');
    if (goIssuer) goIssuer.onclick = function () {
      var card = document.getElementById('ahIssuerCard');
      if (card) card.scrollIntoView({ block: 'start', behavior: 'smooth' });
      setTimeout(function () { var n = document.getElementById('ahClientName'); if (n) n.focus({ preventScroll: true }); }, 450);
    };
    var issueBtn = document.getElementById('ahIssueCode');
    if (issueBtn) issueBtn.onclick = async function () {
      var name = (document.getElementById('ahClientName') || {}).value || '';
      var email = (document.getElementById('ahClientEmail') || {}).value || '';
      var kind = (document.getElementById('ahClientKind') || {}).value || 'trial';
      if (!name.trim()) { status('ahIssuerStatus', t('اكتب اسم العميل الأول عشان الرقم يتسجل باسمه.', 'Write the client name first so the code is recorded under his name.')); return; }
      issueBtn.disabled = true;
      status('ahIssuerStatus', t('جارٍ إنشاء الرقم…', 'Creating the code…'), true);
      try {
        var payload = await ownerPayload();
        payload.kind = kind; payload.clientName = name.trim(); payload.clientEmail = email.trim();
        var r = await post('/owner/issue-code', payload);
        if (r.data && r.data.ok) {
          lastIssued = r.data; issuedList = null; render();
          status('ahIssuerStatus', t('اتعمل الرقم وسجلناه باسم العميل. انسخه وابعه له، والمدة تبدأ من أول تفعيل عنده.', 'Code created and recorded under the client name. Copy and send it; duration starts at his first activation.'), true);
        } else {
          issueBtn.disabled = false;
          status('ahIssuerStatus', r.data && r.data.error === 'owner_required'
            ? t('الزر ده للمالك بس. سجّل دخولك بحسابك الدائم الأول وبعدين جرّب.', 'This button is owner-only. Sign in with your permanent account first, then try.')
            : errText(r.data && r.data.error));
        }
      } catch (e) { issueBtn.disabled = false; status('ahIssuerStatus', errText('offline')); }
    };
    var listBtn = document.getElementById('ahListCodes');
    if (listBtn) listBtn.onclick = async function () {
      listBtn.disabled = true;
      status('ahIssuerStatus', t('جارٍ جلب الأرقام…', 'Loading codes…'), true);
      try {
        var r = await post('/owner/codes', await ownerPayload());
        if (r.data && r.data.ok) { issuedList = r.data.codes || []; render(); }
        else { listBtn.disabled = false; status('ahIssuerStatus', errText(r.data && r.data.error)); }
      } catch (e) { listBtn.disabled = false; status('ahIssuerStatus', errText('offline')); }
    };
    var copyBtn = document.getElementById('ahCopyCode');
    if (copyBtn) copyBtn.onclick = async function () {
      var ta = document.getElementById('ahIssuedCode');
      try { await navigator.clipboard.writeText(ta.value); status('ahIssuerStatus', t('اتنسخ الرقم.', 'Code copied.'), true); }
      catch (e) { ta.select(); document.execCommand('copy'); status('ahIssuerStatus', t('اتنسخ الرقم.', 'Code copied.'), true); }
    };
    ['ahEmail', 'ahPass'].forEach(function (id) {
      var el = document.getElementById(id);
      if (el) el.addEventListener('keydown', function (e) { if (e.key === 'Enter') { e.preventDefault(); auth('/auth/login'); } });
    });
    var enable = document.getElementById('ahEnableAlerts'), check = document.getElementById('ahCheckAlerts');
    if (enable) enable.onclick = async function () {
      if (!('Notification' in window)) { status('ahAlertStatus', t('المتصفح لا يدعم إشعارات الجهاز؛ تنبيهات التطبيق ظاهرة هنا.', 'Browser has no device notifications; in-app alerts are shown here.')); return; }
      var perm = await Notification.requestPermission();
      if (perm === 'granted') { localStorage.setItem('hseye-local-reminders-v1', '1'); status('ahAlertStatus', t('اتفعّلت تذكيرات الجهاز.', 'Device reminders enabled.'), true); notify(); }
      else status('ahAlertStatus', t('الإشعارات غير مفعلة من إعدادات الجهاز.', 'Notifications are off in device settings.'));
    };
    if (check) check.onclick = function () { render(); notify(true); };
  }
  function notify(force) {
    var st = stats();
    if (!st.alerts.length) return;
    if (!force && localStorage.getItem('hseye-local-reminders-v1') !== '1') return;
    if ('Notification' in window && Notification.permission === 'granted') {
      var title = t('عين السلامة: تنبيهات موقع', 'HSEye: site alerts');
      var body = st.alerts.length + ' ' + t('بند متأخر أو مستحق اليوم/غدًا.', 'item(s) overdue or due today/tomorrow.');
      if (navigator.serviceWorker && navigator.serviceWorker.ready) {
        navigator.serviceWorker.ready.then(function (reg) { return reg.showNotification(title, { body: body, tag: 'hseye-due', icon: 'icon-192.svg' }); }).catch(function () { try { new Notification(title, { body: body }); } catch (e) {} });
      } else { try { new Notification(title, { body: body }); } catch (e) {} }
    }
  }
  function mount() {
    var overview = document.querySelector('section.panel[data-panel="overview"]');
    if (!overview || (document.getElementById('accountHome') && document.getElementById('dashboardHome'))) return;
    /* Owner 2026-12-30: dashboard stays on the main home page (after
       quick actions); alerts + account/password stay very last. */
    /* Owner 2026-12-31 «لا يظهر»: issuer entry goes FIRST on home,
       above quick actions/charts, so it is on the first phone screen
       with no scrolling. Owner-only; clients get an empty host. */
    if (!document.getElementById('ownerIssuerHome')) {
      var ownerHost = document.createElement('div');
      ownerHost.id = 'ownerIssuerHome';
      overview.insertBefore(ownerHost, overview.firstChild);
    }
    var dashboardHost = document.getElementById('dashboardHome');
    if (!dashboardHost) {
      dashboardHost = document.createElement('div');
      dashboardHost.id = 'dashboardHome';
      var quick = document.getElementById('preCameraHome');
      var ctx = document.getElementById('ctxLine');
      if (quick && quick.parentNode === overview) overview.insertBefore(dashboardHost, quick.nextSibling);
      else overview.insertBefore(dashboardHost, ctx || overview.firstChild);
    }
    var host = document.getElementById('accountHome');
    if (!host) {
      host = document.createElement('div');
      host.id = 'accountHome';
      overview.appendChild(host);
    }
    render();
    notify(false);
    document.addEventListener('click', function (e) {
      if (e.target && (e.target.id === 'langAr' || e.target.id === 'langEn')) setTimeout(render, 50);
    });
    window.addEventListener('storage', render);
    var lastSig = ownerSig();
    setInterval(function () {
      var sig = ownerSig();
      if (sig === lastSig) return;
      var a = document.activeElement;
      if (a && ['ahClientName', 'ahClientEmail', 'ahIssuedCode'].indexOf(a.id) >= 0) return;
      lastSig = sig; render();
    }, 1500);
    setInterval(function () {
      var a = document.activeElement;
      if (a && ['ahEmail', 'ahPass', 'ahClientName', 'ahClientEmail', 'ahClientKind', 'ahIssuedCode'].indexOf(a.id) >= 0) return;
      var e1 = document.getElementById('ahEmail'), e2 = document.getElementById('ahPass');
      var e3 = document.getElementById('ahClientName'), e4 = document.getElementById('ahClientEmail');
      if ((e1 && e1.value) || (e2 && e2.value) || (e3 && e3.value) || (e4 && e4.value) || lastIssued || issuedList) return;
      render();
    }, 60000);
  }
  if (typeof module !== 'undefined' && module.exports) module.exports = { stats: stats };
  else if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', mount);
  else mount();
})();
