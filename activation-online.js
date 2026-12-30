/* HSEye online activation (free Cloudflare Worker + KV, 2026-12-29).
   A signed code alone no longer opens the full program on any clean
   device: first activation registers this device against the serial
   on the server (signed device limit enforced there, so a shared code
   stops at the limit). The server returns a 14-day signed lease for
   offline work; when online the app renews it, and revocation/expiry
   downgrade to the limited demo. Only the lease PUBLIC key ships here. */
(function () {
  'use strict';
  var API = 'https://hseye-activation.abdelmoniemdarwish2020.workers.dev';
  var LEASE_PUBLIC_JWK = { kty: 'EC', crv: 'P-256', x: 'z63rT1HyfaFY4sKQNfsptqZTNrojcgvRcGMk7_XEy8E', y: 'YlyMj9hrAwDtnYPOnhVCTdFid0rHQcoEze-7VJPaMfw' };
  function b64uDecode(str) {
    var s = str.replace(/-/g, '+').replace(/_/g, '/');
    var bin = atob(s + '='.repeat((4 - s.length % 4) % 4));
    var out = new Uint8Array(bin.length);
    for (var i = 0; i < bin.length; i++) out[i] = bin.charCodeAt(i);
    return out;
  }
  async function sha256hex(text) {
    var h = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(text));
    return Array.from(new Uint8Array(h)).map(function (b) { return b.toString(16).padStart(2, '0'); }).join('');
  }
  var _key = null;
  async function leaseKey() {
    if (!_key) _key = await crypto.subtle.importKey('jwk',
      { kty: LEASE_PUBLIC_JWK.kty, crv: LEASE_PUBLIC_JWK.crv, x: LEASE_PUBLIC_JWK.x, y: LEASE_PUBLIC_JWK.y, ext: true },
      { name: 'ECDSA', namedCurve: 'P-256' }, false, ['verify']);
    return _key;
  }
  /* Verify a server lease offline: signature, this device, not expired. */
  async function verifyLease(lease, deviceFp) {
    try {
      var parts = String(lease || '').split('.');
      if (parts.length !== 2) return { valid: false, reason: 'format' };
      var ok = await crypto.subtle.verify({ name: 'ECDSA', hash: 'SHA-256' },
        await leaseKey(), b64uDecode(parts[1]), new TextEncoder().encode(parts[0]));
      if (!ok) return { valid: false, reason: 'signature' };
      var body = JSON.parse(new TextDecoder().decode(b64uDecode(parts[0])));
      if (body.dev !== await sha256hex(deviceFp || '')) return { valid: false, reason: 'device' };
      if (Date.now() > body.exp * 1000) return { valid: false, reason: 'lease_expired', body: body };
      return { valid: true, body: body };
    } catch (e) { return { valid: false, reason: 'crypto' }; }
  }
  /* Stable device id: salt only. Screen size / browser version used to
     be mixed in, so the owner's computer looked like a new device after
     a resize or browser update and kept asking for the number again. */
  async function stableDeviceId() {
    try {
      var salt = localStorage.getItem('hseye-device-salt');
      if (!salt) { salt = 'dev' + Date.now().toString(36) + Math.random().toString(36).slice(2); localStorage.setItem('hseye-device-salt', salt); }
      return await sha256hex('hseye-device|' + salt);
    } catch (e) { return 'fp-unknown-device'; }
  }
  function sessionToken() {
    try { var s = JSON.parse(localStorage.getItem('hseye-account-session-v1') || 'null'); return s && s.token ? s.token : ''; }
    catch (e) { return ''; }
  }
  async function post(path, payload) {
    var ctrl = ('AbortController' in window) ? new AbortController() : null;
    var timer = ctrl ? setTimeout(function () { ctrl.abort(); }, 12000) : null;
    try {
      var r = await fetch(API + path, { method: 'POST',
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify(payload), signal: ctrl ? ctrl.signal : undefined });
      var data = await r.json().catch(function () { return {}; });
      return { status: r.status, data: data };
    } finally { if (timer) clearTimeout(timer); }
  }
  /* First activation / re-activation of a code on this device.
     Network failure returns {ok:false,error:'offline'} — the caller
     must NOT unlock locally, or sharing works again. */
  async function activateOnline(code, deviceFp) {
    try {
      /* Send only the HSEYE token: engineers paste the code with
         surrounding text and must not be rejected for it. */
      var m = String(code || '').toUpperCase().match(/HSEYE(?:-[0-9A-Z]{1,6})+/);
      var r = await post('/activate', { code: m ? m[0] : code, deviceId: deviceFp, sessionToken: sessionToken() });
      if (r.data && r.data.ok) {
        var v = await verifyLease(r.data.lease, deviceFp);
        if (!v.valid) return { ok: false, error: 'lease_invalid' };
        try {
          var sess = JSON.parse(localStorage.getItem('hseye-account-session-v1') || 'null');
          if (sess) { if (r.data.linkedLicences) sess.linkedLicences = r.data.linkedLicences; localStorage.setItem('hseye-account-session-v1', JSON.stringify(sess)); }
        } catch (e) {}
        return { ok: true, tier: r.data.tier, serial: r.data.serial, accountEmail: r.data.accountEmail,
          permanent: !!r.data.permanent, expiresAt: r.data.permanent ? null : r.data.expiresAt, lease: r.data.lease };
      }
      return { ok: false, error: (r.data && r.data.error) || 'server' };
    } catch (e) { return { ok: false, error: 'offline' }; }
  }
  /* Renew/check an existing lease when online. 'offline' keeps the
     current lease until its own expiry; revoked/expired downgrade. */
  async function checkOnline(record, deviceFp) {
    if (!record || !record.lease) return { ok: false, error: 'no_lease' };
    try {
      var r = await post('/check', { lease: record.lease, deviceId: deviceFp, sessionToken: sessionToken() });
      if (r.data && r.data.ok) {
        var v = await verifyLease(r.data.lease, deviceFp);
        if (!v.valid) return { ok: false, error: 'lease_invalid' };
        try {
          var sess = JSON.parse(localStorage.getItem('hseye-account-session-v1') || 'null');
          if (sess) { if (r.data.linkedLicences) sess.linkedLicences = r.data.linkedLicences; localStorage.setItem('hseye-account-session-v1', JSON.stringify(sess)); }
        } catch (e) {}
        return { ok: true, lease: r.data.lease, permanent: !!r.data.permanent, expiresAt: r.data.permanent ? null : r.data.expiresAt };
      }
      return { ok: false, error: (r.data && r.data.error) || 'server' };
    } catch (e) { return { ok: false, error: 'offline' }; }
  }
  /* Owner permanent licence already bound to his account: restore it on
     this computer from the signed-in session, no number typed again. */
  async function restoreOwner(deviceFp) {
    try {
      var r = await post('/auth/restore-owner', { deviceId: deviceFp, sessionToken: sessionToken() });
      if (!(r.data && r.data.ok && r.data.ownerAccess)) return { ok: false, error: (r.data && r.data.error) || 'server' };
      var o = r.data.ownerAccess;
      var v = await verifyLease(o.lease, deviceFp);
      if (!v.valid || !v.body.permanent) return { ok: false, error: 'lease_invalid' };
      try {
        var sess = JSON.parse(localStorage.getItem('hseye-account-session-v1') || 'null');
        if (sess && r.data.linkedLicences) { sess.linkedLicences = r.data.linkedLicences; localStorage.setItem('hseye-account-session-v1', JSON.stringify(sess)); }
      } catch (e) {}
      return { ok: true, tier: o.tier, serial: o.serial, permanent: true, expiresAt: null,
        deviceLimit: o.deviceLimit, accountEmail: o.accountEmail, lease: o.lease };
    } catch (e) { return { ok: false, error: 'offline' }; }
  }
  window.HSEyeActivation = { API: API, activateOnline: activateOnline,
    checkOnline: checkOnline, verifyLease: verifyLease,
    stableDeviceId: stableDeviceId, restoreOwner: restoreOwner };
})();
