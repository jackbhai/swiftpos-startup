/* SwiftPOS customer account — login/signup (email+password, Google),
   subscription management (plan, expiry, devices, renew, upgrade,
   invoices, payments), password reset / email verify links.
   API: https://admin.swiftpos.cv (see swiftpos-saas-api-contract.md).
   Buying requires a customer session; buy.js uses openAuth() first. */
(function () {
  'use strict';
  var API = 'https://admin.swiftpos.cv';
  var SUPPORT_EMAIL = 'support@swiftpos.cv';
  function supportEmail() { var c = window.SwiftPOS && window.SwiftPOS.config; return (c && c.supportEmail) || SUPPORT_EMAIL; }
  var LS_TOKEN = 'sp_customer_token';
  window.SwiftPOS = window.SwiftPOS || {};
  /* English guard: panel plan blurbs can be Hinglish — show English only. */
  function englishPlans(list) {
    if (window.SwiftPOS && SwiftPOS.englishBlurb) (list || []).forEach(function (pl) { if (pl) pl.blurb = SwiftPOS.englishBlurb(pl); });
    return list;
  }

  function token() { try { return localStorage.getItem(LS_TOKEN) || ''; } catch (e) { return ''; } }
  function setToken(t) { try { t ? localStorage.setItem(LS_TOKEN, t) : localStorage.removeItem(LS_TOKEN); } catch (e) {} }

  function api(path, opts) {
    opts = opts || {};
    var headers = { 'Content-Type': 'application/json', 'Accept': 'application/json' };
    var t = token();
    if (t) headers.Authorization = 'Bearer ' + t;
    return fetch(API + path, {
      method: opts.method || (opts.body ? 'POST' : 'GET'),
      headers: headers, credentials: 'include',
      body: opts.body ? JSON.stringify(opts.body) : undefined
    }).then(function (r) {
      return r.json().catch(function () { return {}; }).then(function (d) {
        if (!r.ok) {
          var err = new Error(d.error || d.message || ('Server error (' + r.status + ')'));
          err.status = r.status; err.reason = d.reason || '';
          throw err;
        }
        return d;
      });
    }, function () { throw new Error('Could not connect to the server. Check your internet and try again.'); });
  }

  var meCache = null;
  function me(force) {
    if (meCache && !force) return Promise.resolve(meCache);
    return api('/api/customer/me').then(function (d) {
      meCache = d.customer || d;
      return meCache;
    }).catch(function (e) { meCache = null; throw e; });
  }
  function isLoggedIn() { return !!token() || !!meCache; }

  /* ---------- shared sheet UI (same style as buy.js) ---------- */
  function el(tag, css, text) {
    var e = document.createElement(tag);
    if (css) e.style.cssText = css;
    if (text) e.textContent = text;
    return e;
  }
  var CSS = {
    back: 'position:fixed;inset:0;background:rgba(3,9,18,.74);z-index:9999;display:flex;align-items:flex-end;justify-content:center;padding:0;overflow-y:auto',
    box: 'background:linear-gradient(165deg,rgba(14,30,52,.92),rgba(6,16,28,.96));color:#f2f8f6;border:1px solid rgba(255,255,255,.18);border-radius:24px 24px 0 0;max-width:460px;width:100%;padding:24px 22px calc(22px + env(safe-area-inset-bottom));font-family:"Plus Jakarta Sans",system-ui,sans-serif;max-height:94dvh;overflow-y:auto;margin:auto 0 0',
    h: 'margin:0 0 4px;font-size:21px;font-family:"Space Grotesk",system-ui,sans-serif;letter-spacing:-.01em',
    sub: 'margin:0 0 15px;color:#9cb4ae;font-size:13.5px;line-height:1.55',
    label: 'display:block;font-size:12.5px;color:#9cb4ae;font-weight:650;margin:12px 0 5px',
    input: 'width:100%;box-sizing:border-box;background:rgba(4,12,24,.72);color:#f2f8f6;border:1px solid rgba(255,255,255,.16);border-radius:12px;padding:12px 13px;font-size:15px;font-family:inherit;outline-color:#00e68c',
    btn: 'width:100%;background:linear-gradient(105deg,#00e68c,#00bfa6);color:#022118;border:0;border-radius:13px;padding:14px;font-size:16px;font-weight:800;cursor:pointer;margin-top:16px;font-family:inherit;box-shadow:0 14px 34px -10px rgba(0,230,140,.55)',
    ghost: 'width:100%;background:rgba(255,255,255,.05);color:#cfe0d9;border:1px solid rgba(255,255,255,.16);border-radius:13px;padding:12px;font-size:14.5px;font-weight:650;cursor:pointer;margin-top:9px;font-family:inherit',
    google: 'width:100%;background:#fff;color:#1f2937;border:0;border-radius:13px;padding:13px;font-size:15px;font-weight:750;cursor:pointer;margin-top:10px;font-family:inherit;box-shadow:0 10px 24px -10px rgba(0,0,0,.5)',
    msg: 'color:#ffb4a2;font-size:13.5px;min-height:18px;margin:10px 0 0;line-height:1.5',
    ok: 'color:#00e68c;font-size:13.5px;min-height:18px;margin:10px 0 0;line-height:1.5',
    tabs: 'display:flex;gap:8px;margin:0 0 6px',
    tab: 'flex:1;background:rgba(255,255,255,.05);color:#9cb4ae;border:1px solid rgba(255,255,255,.14);border-radius:12px;padding:11px;font-size:14.5px;font-weight:750;cursor:pointer;font-family:inherit',
    tabOn: 'flex:1;background:rgba(0,230,140,.14);color:#2fe6b8;border:1px solid #00e68c;border-radius:12px;padding:11px;font-size:14.5px;font-weight:750;cursor:pointer;font-family:inherit'
  };
  function gstRegistered() {
    return !!(window.SwiftPOS && window.SwiftPOS.gstRegistered === true);
  }
  function docName(cap) {
    var n = gstRegistered() ? 'tax invoice (GST included)' : 'payment receipt';
    return cap ? n[0].toUpperCase() + n.slice(1) : n;
  }
  function docNamePlural(cap) {
    var n = gstRegistered() ? 'tax invoices (GST included)' : 'payment receipts';
    return cap ? n[0].toUpperCase() + n.slice(1) : n;
  }
  function openSheet() {
    var back = el('div', CSS.back);
    back.className = 'sp-sheet-back';
    var box = el('div', CSS.box);
    box.className = 'sp-sheet-box';
    box.setAttribute('role', 'dialog'); box.setAttribute('aria-modal', 'true');
    back.appendChild(box); document.body.appendChild(back);
    document.body.style.overflow = 'hidden';
    function close() {
      document.removeEventListener('keydown', onKey, true);
      back.remove(); document.body.style.overflow = '';
    }
    function onKey(e) {
      if (e.key === 'Escape') { e.preventDefault(); close(); return; }
      if (e.key !== 'Tab') return;
      var f = box.querySelectorAll('button:not([disabled]),a[href],input,select,textarea,summary,[tabindex]:not([tabindex="-1"])');
      var vis = Array.prototype.filter.call(f, function (x) { return x.offsetParent !== null; });
      if (!vis.length) return;
      var first = vis[0], last = vis[vis.length - 1];
      if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
      else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
    }
    document.addEventListener('keydown', onKey, true);
    back.addEventListener('click', function (e) { if (e.target === back) close(); });
    return { back: back, box: box, close: close };
  }
  var fieldSeq = 0;
  function field(box, labelText, input) {
    var lab = el('label', CSS.label, labelText);
    if (!input.id) input.id = 'acc-auth-' + (++fieldSeq);
    lab.htmlFor = input.id;
    box.appendChild(lab);
    box.appendChild(input);
    return input;
  }
  function helpText() {
    return el('p', 'color:#7e948c;font-size:12.5px;text-align:center;margin:13px 0 0;line-height:1.55',
      'Need help? Write to ' + supportEmail() + ' and we will reply.');
  }

  /* ---------- auth sheet: login / signup / forgot ---------- */
  function openAuth(opts) {
    opts = opts || {};
    return new Promise(function (resolve, reject) {
      var sheet = openSheet(), box = sheet.box;
      var mode = opts.mode || 'login';
      var done = false;
      function finish(customer) { if (done) return; done = true; sheet.close(); resolve(customer); }
      function cancel() { if (done) return; done = true; sheet.close(); reject(new Error('cancelled')); }
      sheet.back.addEventListener('click', function (e) { if (e.target === sheet.back) cancel(); });

      box.appendChild(el('h3', CSS.h, opts.title || 'Your SwiftPOS account'));
      box.appendChild(el('p', CSS.sub, opts.subtitle ||
        'Log in or create an account. Your plan, licence key, payment receipts and devices stay safe in your account.'));

      var googleBtn = el('button', CSS.google, 'Continue with Google');
      googleBtn.style.display = 'none';
      googleBtn.style.marginTop = '0';
      box.appendChild(googleBtn);
      var tabs = el('div', CSS.tabs);
      var tabLogin = el('button', CSS.tab, 'Log in');
      var tabSignup = el('button', CSS.tab, 'Create account');
      tabs.appendChild(tabLogin); tabs.appendChild(tabSignup);
      box.appendChild(tabs);

      var nameWrap = el('div');
      var name = field(nameWrap, 'Your name *', el('input', CSS.input));
      name.placeholder = 'Full name'; name.autocomplete = 'name';
      var shop = field(nameWrap, 'Shop name', el('input', CSS.input));
      shop.placeholder = 'e.g. Sharma Kirana Store'; shop.autocomplete = 'organization';
      var phone = field(nameWrap, 'Mobile number', el('input', CSS.input));
      phone.placeholder = '10-digit mobile'; phone.inputMode = 'tel'; phone.autocomplete = 'tel';
      box.appendChild(nameWrap);

      var email = field(box, 'Email *', el('input', CSS.input));
      email.placeholder = 'you@example.com'; email.inputMode = 'email'; email.autocomplete = 'email';
      var passWrap = el('div');
      var pass = field(passWrap, 'Password *', el('input', CSS.input));
      pass.type = 'password'; pass.placeholder = 'At least 8 characters';
      box.appendChild(passWrap);

      var msg = el('p', CSS.msg); msg.setAttribute('aria-live', 'polite');
      var submit = el('button', CSS.btn, 'Log in');
      var forgot = el('button', CSS.ghost, 'Forgot password?');
      var cancelBtn = el('button', CSS.ghost, 'Close');
      box.appendChild(msg); box.appendChild(submit);
      box.appendChild(forgot); box.appendChild(cancelBtn); box.appendChild(helpText());
      cancelBtn.onclick = cancel;

      api('/api/customer/config').then(function (cfg) {
        if (cfg && cfg.googleEnabled) googleBtn.style.display = '';
      }).catch(function () {});
      googleBtn.onclick = function () { window.location.href = API + '/auth/google'; };

      function setMode(m) {
        mode = m;
        tabLogin.style.cssText = m === 'login' ? CSS.tabOn : CSS.tab;
        tabSignup.style.cssText = m === 'signup' ? CSS.tabOn : CSS.tab;
        nameWrap.style.display = m === 'signup' ? '' : 'none';
        passWrap.style.display = m === 'forgot' ? 'none' : '';
        forgot.style.display = m === 'login' ? '' : 'none';
        submit.textContent = m === 'login' ? 'Log in' : m === 'signup' ? 'Create account' : 'Send reset link';
        pass.autocomplete = m === 'signup' ? 'new-password' : 'current-password';
        msg.textContent = ''; msg.style.cssText = CSS.msg;
      }
      tabLogin.onclick = function () { setMode('login'); };
      tabSignup.onclick = function () { setMode('signup'); };
      forgot.onclick = function () { setMode('forgot'); };
      setMode(mode === 'signup' ? 'signup' : 'login');
      setTimeout(function () { (mode === 'signup' ? name : email).focus(); }, 80);

      function validEmail(v) { return /^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(v); }
      submit.onclick = function () {
        var em = email.value.trim();
        if (!validEmail(em)) { msg.textContent = 'Enter a valid email address.'; email.focus(); return; }
        if (mode === 'forgot') {
          submit.disabled = true; submit.textContent = 'Sending...';
          api('/api/customer/forgot-password', { body: { email: em } }).then(function (d) {
            msg.style.cssText = CSS.ok;
            msg.textContent = d.message || 'If an account exists for this email, a password reset link has been sent.';
            submit.disabled = false; submit.textContent = 'Send reset link';
          }).catch(function (e) {
            submit.disabled = false; submit.textContent = 'Send reset link';
            msg.textContent = e.message;
          });
          return;
        }
        if (pass.value.length < 8) { msg.textContent = 'Password must be at least 8 characters.'; pass.focus(); return; }
        var body, path;
        if (mode === 'signup') {
          if (!name.value.trim()) { msg.textContent = 'Enter your name.'; name.focus(); return; }
          var digits = phone.value.replace(/\D/g, '').replace(/^91(?=\d{10}$)/, '');
          if (phone.value.trim() && digits.length !== 10) { msg.textContent = 'Enter a valid 10-digit mobile number.'; phone.focus(); return; }
          body = { name: name.value.trim(), email: em, password: pass.value };
          if (shop.value.trim()) body.shop = shop.value.trim();
          if (digits.length === 10) body.phone = digits;
          path = '/api/customer/signup';
        } else {
          body = { email: em, password: pass.value };
          path = '/api/customer/login';
        }
        submit.disabled = true;
        submit.textContent = mode === 'signup' ? 'Creating account...' : 'Logging in...';
        msg.textContent = '';
        api(path, { body: body }).then(function (d) {
          if (d.token) setToken(d.token);
          meCache = d.customer || null;
          updateNav();
          finish(meCache);
        }).catch(function (e) {
          submit.disabled = false;
          submit.textContent = mode === 'signup' ? 'Create account' : 'Log in';
          msg.textContent = e.status === 409
            ? 'An account with this email already exists. Log in instead.'
            : e.message;
          if (e.status === 409) setMode('login');
        });
      };
      box.addEventListener('keydown', function (e) { if (e.key === 'Enter') submit.click(); });
    });
  }

  function logout() {
    return api('/api/customer/logout', { body: {} }).catch(function () {}).then(function () {
      setToken(''); meCache = null; updateNav();
    });
  }

  /* ---------- nav button (landing header / drawer) ---------- */
  function updateNav() {
    document.querySelectorAll('[data-account-nav]').forEach(function (a) {
      a.textContent = isLoggedIn() ? 'My Account' : 'Log in';
    });
  }
  function bindNav() {
    document.querySelectorAll('[data-account-nav]').forEach(function (a) {
      if (a.dataset.accountBound) return;
      a.dataset.accountBound = '1';
      a.addEventListener('click', function (e) {
        if (document.getElementById('accountRoot')) return; /* already on account page */
        e.preventDefault();
        window.location.href = './account.html';
      });
    });
    updateNav();
    if (token()) me().then(updateNav).catch(function () { setToken(''); updateNav(); });
  }

  /* ---------- account page (subscription management) ---------- */
  function inr(n) { return '₹' + Number(n || 0).toLocaleString('en-IN'); }
  function fmtDate(v) {
    if (!v) return 'Lifetime';
    var d = new Date(v);
    return isNaN(d) ? String(v) : d.toLocaleDateString('en-IN', { day: 'numeric', month: 'long', year: 'numeric' });
  }
  function esc(s) {
    return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
    });
  }

  function renderAccount(root) {
    var params = new URLSearchParams(window.location.search);
    root.innerHTML = '<p class="acc-muted">Loading your account...</p>';

    var pre = Promise.resolve();
    if (params.get('verify')) {
      pre = api('/api/customer/verify-email', { body: { token: params.get('verify') } })
        .then(function () { return 'Your email address is verified.'; })
        .catch(function (e) { return 'Email verification failed: ' + e.message; });
      history.replaceState(null, '', window.location.pathname);
    }
    if (params.get('reset')) {
      renderReset(root, params.get('reset'));
      return;
    }
    pre.then(function (notice) {
      return me(true).then(function (customer) {
        renderDashboard(root, customer, notice);
      }).catch(function () {
        renderSignedOut(root, notice);
      });
    });
  }

  function renderReset(root, resetToken) {
    history.replaceState(null, '', window.location.pathname);
    root.innerHTML =
      '<div class="acc-card acc-narrow"><h2>Set a new password</h2>' +
      '<p class="acc-muted">Choose a new password for your SwiftPOS account.</p>' +
      '<label class="acc-label" for="accResetPass">New password</label>' +
      '<input class="acc-input" id="accResetPass" type="password" autocomplete="new-password" placeholder="At least 8 characters">' +
      '<p class="acc-msg" id="accResetMsg" aria-live="polite"></p>' +
      '<button class="acc-btn" id="accResetBtn">Save new password</button></div>';
    document.getElementById('accResetBtn').onclick = function () {
      var pass = document.getElementById('accResetPass').value;
      var msg = document.getElementById('accResetMsg');
      if (pass.length < 8) { msg.textContent = 'Password must be at least 8 characters.'; return; }
      api('/api/customer/reset-password', { body: { token: resetToken, newPassword: pass } })
        .then(function () {
          setToken(''); meCache = null;
          renderSignedOut(root, 'Password updated. Log in with your new password.');
        })
        .catch(function (e) { msg.textContent = e.message + ' Request a fresh reset link from the login screen.'; });
    };
  }

  function renderSignedOut(root, notice) {
    root.innerHTML =
      '<div class="acc-card acc-narrow"><h2>Log in to SwiftPOS</h2>' +
      '<p class="acc-muted">Manage your subscription, licence key, devices and payment receipts from one place. ' +
      'New here? Create an account first — buying a plan needs an account so your key and receipts stay safe.</p>' +
      (notice ? '<p class="acc-ok">' + esc(notice) + '</p>' : '') +
      '<button class="acc-btn" id="accLoginBtn">Log in</button>' +
      '<button class="acc-ghost" id="accSignupBtn">Create account</button>' +
      '<p class="acc-muted acc-small">Need help? Write to ' + supportEmail() + '.</p></div>';
    document.getElementById('accLoginBtn').onclick = function () {
      openAuth({ mode: 'login' }).then(function () { renderAccount(root); }).catch(function () {});
    };
    document.getElementById('accSignupBtn').onclick = function () {
      openAuth({ mode: 'signup' }).then(function () { renderAccount(root); }).catch(function () {});
    };
  }

  function statusBadge(lic) {
    var map = { active: ['Active', 'acc-badge-ok'], grace: ['Grace period', 'acc-badge-warn'],
      expired: ['Expired', 'acc-badge-bad'], revoked: ['Revoked', 'acc-badge-bad'] };
    var s = map[lic.status] || [lic.status || 'Unknown', ''];
    return '<span class="acc-badge ' + s[1] + '">' + esc(s[0]) + '</span>';
  }

  /* ₹10 5-day trial (owner decision, 20 Dec 2026): once per account,
     full access; data stays visible/exportable after it ends. */
  var TRIAL_PLAN = { id: 'trial', name: 'Trial — ₹10 · 5 days', price: 10, durationDays: 5, devices: 3, kind: 'trial',
    blurb: '3 devices, full access for 5 days. Once per account. When it ends, your data stays visible and exportable — upgrade and your remaining days are adjusted.' };
  function isTrialLic(lic) {
    return !!lic && (lic.planId === 'trial' || lic.kind === 'trial' || /trial/i.test(lic.planLabel || ''));
  }
  function daysLeftOf(lic) {
    if (lic.daysLeft != null) return lic.daysLeft;
    if (!lic.expiresAt) return null;
    var ms = new Date(lic.expiresAt).getTime() - Date.now();
    return isNaN(ms) ? null : Math.max(0, Math.ceil(ms / 86400000));
  }
  function trialNote(lic) {
    var left = daysLeftOf(lic);
    if (lic.status === 'expired' || lic.status === 'revoked' || left === 0)
      return '<p class="acc-muted">Your 5-day test has ended. Your data stays visible and exportable — ' +
        'upgrade to a plan to keep billing. The trial is once per account, so it cannot be bought again.</p>';
    return '<p class="acc-muted">Trial active' + (left != null ? ' — <b>' + left + (left === 1 ? ' day' : ' days') + ' left</b>' : '') +
      '. Full access on ' + esc(lic.deviceLimit != null ? lic.deviceLimit : 3) + ' devices. Upgrade any time and your remaining trial days are adjusted; ' +
      'when the test ends, your data stays visible and exportable.</p>';
  }

  function renderDashboard(root, customer, notice) {
    root.innerHTML = '<p class="acc-muted">Loading your subscription...</p>';
    Promise.all([
      api('/api/customer/subscription'),
      api('/api/customer/invoices').catch(function () { return { invoices: [] }; }),
      api('/api/customer/payments').catch(function () { return { payments: [] }; })
    ]).then(function (res) {
      var sub = res[0], invoices = res[1].invoices || [], payments = res[2].payments || [];
      var cust = sub.customer || customer;
      var licences = sub.licences || [];
      var plans = englishPlans((sub.plans || []).filter(function (p) { return p && p.id; }));
      var html = '';
      html += '<div class="acc-head"><div><h2>Welcome, ' + esc(cust.name || cust.email) + '</h2>' +
        '<p class="acc-muted">' + esc(cust.email) +
        (cust.emailVerified ? ' · Email verified' : ' · Email not verified yet') +
        (cust.shop ? ' · ' + esc(cust.shop) : '') + '</p></div>' +
        '<span><a class="acc-btn acc-inline" href="https://app.swiftpos.cv" target="_blank" rel="noopener" style="text-decoration:none">Open the app</a> ' +
        '<button class="acc-ghost acc-inline" id="accLogout">Log out</button></span></div>';
      if (!cust.emailVerified) {
        html += '<div class="acc-card"><p class="acc-muted"><b>Your email is not verified yet.</b> ' +
          'Verification keeps your licence key and receipts recoverable. Check your inbox for the verification link, or send a fresh one.</p>' +
          '<button class="acc-ghost acc-inline" id="accResendVerify">Resend verification email</button></div>';
      }
      if (notice) html += '<p class="acc-ok">' + esc(notice) + '</p>';
      html += '<p class="acc-msg" id="accMsg" aria-live="polite"></p>';

      html += '<h3 class="acc-h3">Your subscription</h3>';
      if (!licences.length) {
        var trialPlan = plans.filter(function (x) { return x.id === 'trial'; })[0] || TRIAL_PLAN;
        var monthPlan = plans.filter(function (x) { return x.id === 'pro_month'; })[0];
        html += '<div class="acc-card"><p class="acc-muted">No plan yet. Test the full app for <b>' +
          (trialPlan.durationDays || 5) + ' days for ' + inr(trialPlan.price) + '</b> — ' +
          'full access on ' + (trialPlan.devices || 3) + ' devices, once per account. When the test ends, your data stays visible and exportable, ' +
          'and if you upgrade, your remaining days are adjusted.' +
          (monthPlan ? ' Plans then start at ' + inr(monthPlan.price) + ' a month,' : '') +
          ' every plan covers ' + (trialPlan.devices || 3) + ' devices, ' +
          'and your licence key and ' + docName() + ' are saved here and emailed to you.</p>' +
          '<button class="acc-btn acc-inline" id="accTrialBtn">Test ' + (trialPlan.durationDays || 5) +
          ' days for ' + inr(trialPlan.price) + '</button> ' +
          '<a class="acc-ghost acc-link-btn" href="./index.html#pricing">See plans and buy</a> ' +
          '<a class="acc-ghost acc-link-btn" href="./index.html#demo">Try the live demo</a></div>';
      }
      licences.forEach(function (lic, i) {
        html += '<div class="acc-card" data-lic="' + esc(lic.id) + '">' +
          '<div class="acc-row"><div><b class="acc-plan">' + esc(lic.planLabel || lic.planId) + '</b> ' + statusBadge(lic) +
          (isTrialLic(lic) ? ' <span class="acc-badge acc-badge-ok">5-day test</span>' : '') +
          (lic.test ? ' <span class="acc-badge acc-badge-warn">Test</span>' : '') +
          '<p class="acc-muted">' + esc(lic.shop || '') + (lic.store ? ' · ' + esc(lic.store) : '') + '</p></div>' +
          '<div class="acc-right"><span class="acc-muted">Valid till</span><b>' + esc(fmtDate(lic.expiresAt)) + '</b>' +
          (lic.expiresAt ? '<span class="acc-muted">' + (lic.daysLeft != null ? lic.daysLeft + ' days left' : '') +
            (lic.status === 'grace' ? ' · grace ' + (lic.graceDays || 0) + ' days' : '') + '</span>' : '') +
          '</div></div>' +
          '<div class="acc-grid">' +
          '<div><span class="acc-muted">Licence key</span><b>••••-••••-••••-' + esc(lic.keyLast4 || '----') + '</b></div>' +
          '<div><span class="acc-muted">Devices</span><b>' + (lic.devicesUsed != null ? lic.devicesUsed : (lic.devices || []).length) +
          ' / ' + esc(lic.deviceLimit != null ? lic.deviceLimit : '-') + '</b></div>' +
          (lic.invoiceNo ? '<div><span class="acc-muted">' + docName(true) + '</span><b>' + esc(lic.invoiceNo) + '</b></div>' : '') +
          '</div>' + (isTrialLic(lic) ? trialNote(lic) : '');
        if ((lic.devices || []).length) {
          html += '<div class="acc-devices"><span class="acc-muted">Active devices</span>';
          lic.devices.forEach(function (d) {
            html += '<div class="acc-row acc-device"><span>' + esc(d.name || d.id) +
              (d.at ? ' <span class="acc-muted">· since ' + esc(fmtDate(d.at)) + '</span>' : '') + '</span>' +
              '<button class="acc-mini" data-remove-device="' + esc(d.id) + '">Remove</button></div>';
          });
          html += '</div>';
        }
        html += '<div class="acc-actions">' +
          (isTrialLic(lic)
            ? '<button class="acc-btn acc-inline" data-act="upgrade">Upgrade to a plan</button>'
            : '<button class="acc-btn acc-inline" data-act="renew">Renew</button>' +
              '<button class="acc-ghost acc-inline" data-act="upgrade">Upgrade plan</button>') +
          '<button class="acc-ghost acc-inline" data-act="activate-link">Get activation link</button>' +
          '<button class="acc-ghost acc-inline" data-act="reveal">Show licence key</button>' +
          '<button class="acc-ghost acc-inline" data-act="device-reset">Reset all devices</button>' +
          '</div><div class="acc-panel" data-panel></div></div>';
      });

      html += '<h3 class="acc-h3">' + docNamePlural(true) + '</h3><div class="acc-card">';
      if (!invoices.length) html += '<p class="acc-muted">No ' + docNamePlural() + ' yet.</p>';
      invoices.forEach(function (inv) {
        html += '<div class="acc-row acc-line"><span><b>' + esc(inv.no) + '</b> · ' + esc(inv.planLabel || '') +
          ' <span class="acc-muted">' + esc(fmtDate(inv.createdAt)) + '</span></span>' +
          '<span><b>' + inr(inv.total != null ? inv.total : inv.amount) + '</b> ' +
          '<button class="acc-mini" data-invoice="' + esc(inv.no) + '">Download</button></span></div>';
      });
      html += '</div>';

      html += '<h3 class="acc-h3">Payment history</h3><div class="acc-card">';
      if (!payments.length) html += '<p class="acc-muted">No payments yet.</p>';
      payments.forEach(function (p) {
        var amt = p.amount != null ? p.amount : p.total;
        html += '<div class="acc-row acc-line"><span>' + esc(p.planLabel || p.purpose || 'Payment') +
          ' <span class="acc-muted">' + esc(fmtDate(p.createdAt || p.ts)) + ' · ' + esc(p.status || p.mode || '') +
          (p.invoiceNo ? ' · ' + esc(p.invoiceNo) : '') + '</span></span><b>' + inr(amt) + '</b></div>';
        (p.refunds || []).forEach(function (r) {
          html += '<div class="acc-row acc-line"><span>Refund <span class="acc-muted">' + esc(fmtDate(r.ts || r.createdAt)) +
            '</span></span><b>-' + inr(r.amount) + '</b></div>';
        });
      });
      html += '</div>';
      html += '<div id="accQrDues"></div>';
      html += '<div id="accPlans"></div>';
      html += '<div id="accSetup"></div>';
      html += '<div id="accDataSetup"></div>';
      html += '<div id="accSupport"></div>';
      html += '<div id="accSettings"></div>';
      html += '<p class="acc-muted acc-small">Legal: <a href="https://admin.swiftpos.cv/terms">Terms of Service</a> · ' +
        '<a href="https://admin.swiftpos.cv/privacy">Privacy Policy</a> · ' +
        '<a href="https://admin.swiftpos.cv/refund">Refund / Cancellation Policy</a>' +
        (cust && cust.termsAcceptedVersion
          ? '<br>You accepted Terms version ' + esc(cust.termsAcceptedVersion) +
            (cust.termsAcceptedAt ? ' on ' + esc(fmtDate(cust.termsAcceptedAt)) : '') + '.'
          : '') + '</p>';

      root.innerHTML = html;
      bindDashboard(root, cust, licences, plans);
      var trialBtn = document.getElementById('accTrialBtn');
      if (trialBtn) trialBtn.onclick = function () {
        if (window.SwiftPOS.buy) window.SwiftPOS.buy.openForm('trial');
        else location.href = './index.html#pricing';
      };
      var resendBtn = document.getElementById('accResendVerify');
      if (resendBtn) resendBtn.onclick = function () {
        resendBtn.disabled = true; resendBtn.textContent = 'Sending...';
        api('/api/customer/resend-verification', { body: {} }).then(function (d) {
          resendBtn.textContent = 'Verification email sent';
          var m = document.getElementById('accMsg');
          if (m) { m.className = 'acc-ok'; m.textContent = (d && d.message) || 'A fresh verification link has been sent to ' + cust.email + '.'; }
        }).catch(function (e) {
          resendBtn.disabled = false; resendBtn.textContent = 'Resend verification email';
          var m = document.getElementById('accMsg');
          if (m) { m.className = 'acc-msg'; m.textContent = e.status === 404
            ? 'Resend is not available yet — write to ' + supportEmail() + ' and we will verify your email.'
            : e.message; }
        });
      };
      loadQrDuesSection(cust);
      loadPlansSection(cust, licences);
      loadSetupSection(cust);
      loadDataSetupSection(cust, licences);
      loadSupportSection(cust);
      renderAccountSettings(cust, root);
    }).catch(function (e) {
      if (e.status === 401) { setToken(''); meCache = null; renderSignedOut(root); return; }
      root.innerHTML = '<div class="acc-card"><p class="acc-msg">' + esc(e.message) + '</p>' +
        '<button class="acc-btn" onclick="location.reload()">Try again</button></div>';
    });
  }

  function bindDashboard(root, cust, licences, plans) {
    var msg = document.getElementById('accMsg');
    function say(text, ok) {
      msg.textContent = text;
      msg.className = ok ? 'acc-ok' : 'acc-msg';
      msg.scrollIntoView({ behavior: 'smooth', block: 'center' });
    }
    document.getElementById('accLogout').onclick = function () {
      logout().then(function () { renderSignedOut(root, 'You have been logged out.'); });
    };
    root.querySelectorAll('[data-invoice]').forEach(function (btn) {
      btn.onclick = function () { downloadInvoice(btn.getAttribute('data-invoice'), say); };
    });
    root.querySelectorAll('[data-lic]').forEach(function (card) {
      var licId = card.getAttribute('data-lic');
      var lic = licences.filter(function (l) { return String(l.id) === String(licId); })[0];
      var panel = card.querySelector('[data-panel]');
      card.querySelectorAll('[data-remove-device]').forEach(function (btn) {
        btn.onclick = function () {
          if (!confirm('Remove this device? It will need the licence key or activation link to sign in again.')) return;
          api('/api/customer/licences/' + encodeURIComponent(licId) + '/devices/' +
            encodeURIComponent(btn.getAttribute('data-remove-device')), { method: 'DELETE' })
            .then(function () { renderAccount(root); })
            .catch(function (e) { say(e.message); });
        };
      });
      card.querySelectorAll('[data-act]').forEach(function (btn) {
        btn.onclick = function () {
          var act = btn.getAttribute('data-act');
          if (act === 'renew' || act === 'upgrade') renderPlanPicker(panel, lic, plans, act, root, say);
          else if (act === 'reveal') {
            api('/api/customer/licences/' + encodeURIComponent(licId) + '/reveal', { body: {} })
              .then(function (d) {
                panel.innerHTML = '<p class="acc-muted">Your licence key (keep it private):</p>' +
                  '<div class="acc-key">' + esc(d.key) + '</div>' +
                  '<button class="acc-ghost acc-inline" id="accCopyKey">Copy key</button>';
                document.getElementById('accCopyKey').onclick = function () {
                  if (navigator.clipboard) navigator.clipboard.writeText(d.key);
                  say('Licence key copied.', true);
                };
              }).catch(function (e) { say(e.message); });
          } else if (act === 'activate-link') {
            api('/api/customer/licences/' + encodeURIComponent(licId) + '/activation-link', { body: {} })
              .then(function (d) {
                panel.innerHTML = '<p class="acc-muted">Open this link on the shop device — the licence activates ' +
                  'automatically, no setup screen. Valid for ' + (d.expiresInDays || 7) + ' days, one successful use.</p>' +
                  '<div class="acc-key acc-key-small">' + esc(d.activationLink) + '</div>' +
                  '<button class="acc-ghost acc-inline" id="accCopyLink">Copy activation link</button>';
                document.getElementById('accCopyLink').onclick = function () {
                  if (navigator.clipboard) navigator.clipboard.writeText(d.activationLink);
                  say('Activation link copied.', true);
                };
              }).catch(function (e) { say(e.message); });
          } else if (act === 'device-reset') {
            if (!confirm('Reset all devices? Every device will need the licence key or a fresh activation link. This can be done once every 30 days.')) return;
            api('/api/customer/licences/' + encodeURIComponent(licId) + '/device-reset', { body: {} })
              .then(function () { renderAccount(root); })
              .catch(function (e) { say(e.message); });
          }
        };
      });
    });
  }

  function renderPlanPicker(panel, lic, plans, act, root, say) {
    var choices = plans.filter(function (p) {
      /* No free plan: the retired free plan is never a renew/upgrade
         choice; ₹0 stays only on a targeted plan made for you. */
      if (!p || p.id === 'free' || p.kind === 'free') return false;
      /* Trial is once per account and only for new customers: never a
         renew/upgrade target (a trial licence upgrades to a paid plan). */
      if (p.id === 'trial' || p.kind === 'trial') return false;
      if (!(Number(p.price) > 0 || p.visibility === 'private' || p.kind === 'custom')) return false;
      return act === 'renew' ? true : p.id !== lic.planId;
    });
    if (!choices.length) { panel.innerHTML = '<p class="acc-muted">No other plans available right now.</p>'; return; }
    var html = '<p class="acc-muted">' + (act === 'renew'
      ? 'Renewal extends the same licence and key. The new period starts from your current expiry date.'
      : isTrialLic(lic)
        ? 'Upgrade from your 5-day test: your remaining trial days are adjusted automatically, and your data and licence key carry over. The new term starts today.'
        : 'Upgrade credit for your remaining days is adjusted automatically. The new term starts today.') + '</p>';
    choices.forEach(function (p) {
      html += '<div class="acc-row acc-line"><span><b>' + esc(p.name || p.id) + '</b>' +
        (p.blurb ? ' <span class="acc-muted">' + esc(p.blurb) + '</span>' : '') + '</span>' +
        '<span><b>' + (Number(p.price) === 0 ? '₹0' : inr(p.price)) + '</b> ' +
        '<button class="acc-mini" data-plan="' + esc(p.id) + '">' + (act === 'renew' ? 'Renew' : 'Upgrade') + '</button></span></div>';
    });
    html += '<label class="acc-label">Coupon code (optional)</label>' +
      '<div class="acc-row"><input class="acc-input" data-coupon placeholder="Enter coupon code" style="flex:1">' +
      '<button class="acc-ghost acc-inline" data-coupon-apply>Apply</button></div>' +
      '<p class="acc-muted acc-small" data-coupon-msg></p>';
    panel.innerHTML = html;
    /* T&C tick renew/upgrade par bhi lazmi — bina tick button band. */
    var consent = null;
    if (window.SwiftPOS && window.SwiftPOS.buy && window.SwiftPOS.buy.consentBox) {
      consent = window.SwiftPOS.buy.consentBox(function (ticked) {
        panel.querySelectorAll('[data-plan]').forEach(function (b) {
          b.disabled = !ticked;
          b.style.opacity = ticked ? '1' : '.45';
        });
      });
      panel.appendChild(consent.node);
      panel.querySelectorAll('[data-plan]').forEach(function (b) {
        b.disabled = true; b.style.opacity = '.45';
      });
      window.SwiftPOS.buy.termsVersion();
    }
    var couponInput = panel.querySelector('[data-coupon]');
    var couponMsg = panel.querySelector('[data-coupon-msg]');
    var appliedCoupon = '';
    /* Coupon is validated against the plan actually chosen (below), not
       the first plan in the list. Apply only records the code. */
    panel.querySelector('[data-coupon-apply]').onclick = function () {
      var code = couponInput.value.trim();
      if (!code) { couponMsg.textContent = 'Enter a coupon code first.'; return; }
      appliedCoupon = code;
      couponMsg.textContent = 'Coupon noted — it will be checked against the plan you pick, before any payment.';
    };
    couponInput.addEventListener('input', function () {
      if (appliedCoupon && couponInput.value.trim() !== appliedCoupon) {
        appliedCoupon = '';
        couponMsg.textContent = 'Coupon changed — tap Apply, then pick your plan.';
      }
    });
    panel.querySelectorAll('[data-plan]').forEach(function (btn) {
      btn.onclick = function () {
        var planId = btn.getAttribute('data-plan');
        btn.disabled = true; btn.textContent = 'Please wait...';
        if (consent && !consent.ticked()) {
          say('Please tick the Terms & Conditions box first — payment needs your agreement.');
          consent.node.scrollIntoView({ behavior: 'smooth', block: 'center' });
          return;
        }
        var body = { plan: planId };
        var code = appliedCoupon;
        if (code) body.couponCode = code;
        var sendOrder = function () {
          var proceed = function () {
            return api('/api/customer/licences/' + encodeURIComponent(lic.id) + '/' + act, { body: body });
          };
          if (!code) return proceed();
          return api('/api/payment/coupon/validate', { body: { code: code, plan: planId } })
            .then(function (d) {
              body.couponCode = d.code || code;
              couponMsg.textContent = 'Coupon applied: ' + inr(d.discount) + ' off this plan.';
              return proceed();
            })
            .catch(function (e) {
              appliedCoupon = '';
              couponMsg.textContent = 'Coupon not valid for this plan: ' + e.message + ' Nothing was charged.';
              throw new Error('coupon_invalid');
            });
        };
        (window.SwiftPOS && window.SwiftPOS.buy && window.SwiftPOS.buy.termsVersion
          ? window.SwiftPOS.buy.termsVersion().then(function (ver) {
              body.termsAccepted = true; body.termsVersion = ver; return sendOrder();
            })
          : sendOrder())
          .then(function (order) {
            if (window.SwiftPOS.buy && window.SwiftPOS.buy.payOrder) {
              return window.SwiftPOS.buy.payOrder(order, { email: lic.email || '' });
            }
            throw new Error('Payment window could not load. Refresh the page and try again.');
          })
          .then(function () { renderAccount(root); })
          .catch(function (e) {
            btn.disabled = consent ? !consent.ticked() : false;
            btn.textContent = act === 'renew' ? 'Renew' : 'Upgrade';
            if (e.message !== 'cancelled' && e.message !== 'coupon_invalid') say(e.message);
          });
      };
    });
  }

  /* ---------- pass 2: plans for you / shop setup / data setup / support ---------- */
  var TRADES = [
    ['grocery', 'Grocery / Kirana'], ['pharmacy', 'Pharmacy / Medical'],
    ['restaurant', 'Restaurant / Dhaba'], ['cafe', 'Cafe'], ['bakery', 'Bakery'],
    ['sweets', 'Sweets'], ['retail', 'Retail / General Store'],
    ['electronics', 'Electronics'], ['fashion', 'Fashion / Clothing'],
    ['salon', 'Salon'], ['hardware', 'Hardware'], ['stationery', 'Stationery'],
    ['general', 'General / Other']
  ];
  var PRINTERS = [
    ['none', 'No printer yet'], ['thermal58', 'Thermal printer 58mm'],
    ['thermal80', 'Thermal printer 80mm'], ['a4', 'A4 printer']
  ];
  var STATES = ['Andhra Pradesh', 'Arunachal Pradesh', 'Assam', 'Bihar', 'Chhattisgarh', 'Delhi', 'Goa',
    'Gujarat', 'Haryana', 'Himachal Pradesh', 'Jammu and Kashmir', 'Jharkhand', 'Karnataka', 'Kerala',
    'Madhya Pradesh', 'Maharashtra', 'Manipur', 'Meghalaya', 'Mizoram', 'Nagaland', 'Odisha', 'Punjab',
    'Rajasthan', 'Sikkim', 'Tamil Nadu', 'Telangana', 'Tripura', 'Uttar Pradesh', 'Uttarakhand',
    'West Bengal', 'Andaman and Nicobar Islands', 'Chandigarh', 'Dadra and Nagar Haveli and Daman and Diu',
    'Ladakh', 'Lakshadweep', 'Puducherry'];
  function tradeLabel(id) {
    for (var i = 0; i < TRADES.length; i++) if (TRADES[i][0] === id) return TRADES[i][1];
    return id || '';
  }
  function optionsHtml(list, selected, blankLabel) {
    var h = blankLabel ? '<option value="">' + esc(blankLabel) + '</option>' : '';
    list.forEach(function (o) {
      h += '<option value="' + esc(o[0]) + '"' + (o[0] === selected ? ' selected' : '') + '>' + esc(o[1]) + '</option>';
    });
    return h;
  }
  function sectionError(box, title, e, retry) {
    box.innerHTML = '<h3 class="acc-h3">' + esc(title) + '</h3><div class="acc-card">' +
      '<p class="acc-msg">Could not load this section: ' + esc(e.message) + '</p>' +
      '<button class="acc-ghost acc-inline" data-retry>Try again</button></div>';
    box.querySelector('[data-retry]').onclick = retry;
  }
  function digitsOf(v) { return String(v || '').replace(/\D/g, '').replace(/^91(?=\d{10}$)/, ''); }
  var labelSeq = 0;
  function wireLabels(box) {
    if (!box) return;
    box.querySelectorAll('label.acc-label').forEach(function (lab) {
      if (lab.htmlFor) return;
      var input = lab.nextElementSibling;
      if (!input || !/INPUT|SELECT|TEXTAREA/.test(input.tagName))
        input = lab.parentElement ? lab.parentElement.querySelector('input,select,textarea') : null;
      if (!input) return;
      if (!input.id) input.id = 'acc-f-' + (++labelSeq);
      lab.htmlFor = input.id;
    });
    box.querySelectorAll('.acc-msg,.acc-ok').forEach(function (m) { m.setAttribute('aria-live', 'polite'); });
  }

  /* ---------- QR menu service dues ----------
     QR menu ordering runs through the SwiftPOS relay; a small service
     charge on QR sales is added up at the end of each day. Dues get a
     few days of grace; if they stay unpaid only the QR service pauses —
     POS billing is never affected. Payment reuses the buy/renew gateway
     path: POST /api/customer/qr-pay returns the same order shape and
     SwiftPOS.buy.payOrder opens Razorpay/Cashfree and verifies through
     /api/payment/verify. No QR usage (no shops) hides the section. */
  function inrExact(n) {
    return '₹' + Number(n || 0).toLocaleString('en-IN',
      { minimumFractionDigits: 2, maximumFractionDigits: 2 });
  }
  function fmtDay(v) {
    var m = /^(\d{4})-(\d{2})-(\d{2})/.exec(String(v || ''));
    if (!m) return fmtDate(v);
    var d = new Date(Number(m[1]), Number(m[2]) - 1, Number(m[3]));
    var opts = { day: 'numeric', month: 'short' };
    if (Number(m[1]) !== new Date().getFullYear()) opts.year = 'numeric';
    return d.toLocaleDateString('en-IN', opts);
  }
  function loadQrDuesSection(cust, notice) {
    var box = document.getElementById('accQrDues');
    if (!box) return;
    api('/api/customer/qr-dues').then(function (d) {
      renderQrDues(box, cust, d || {}, notice);
    }).catch(function (e) {
      /* Endpoint not live yet / no QR service on this account: stay hidden
         instead of showing every customer an error card. */
      if (e.status === 404) { box.innerHTML = ''; return; }
      sectionError(box, 'QR Menu Service', e, function () { loadQrDuesSection(cust); });
    });
  }
  function renderQrDues(box, cust, d, notice) {
    var shops = (d.shops || []).filter(function (s) { return s && (s.code || s.shop); });
    if (!shops.length) { box.innerHTML = ''; return; }
    var total = Number(d.totalPending);
    if (!(total >= 0)) total = shops.reduce(function (a, s) { return a + (Number(s.pending) || 0); }, 0);
    var due = total > 0.004;
    var pct = Number(d.servicePct);
    var pctText = pct > 0 ? String(Math.round(pct * 100) / 100) + '%' : '';

    var html = '<h3 class="acc-h3">QR Menu Service</h3><div class="acc-card">' +
      '<div class="acc-row"><div style="flex:1 1 300px;min-width:0"><b class="acc-plan">QR ordering dues</b> ' +
      (due ? '<span class="acc-badge acc-badge-bad">Payment due</span>'
           : '<span class="acc-badge acc-badge-ok">No dues</span>') +
      '<p class="acc-muted">' +
      (pctText ? 'A ' + esc(pctText) + ' service charge applies to orders placed through your QR menu. ' : '') +
      'Charges are added up at the end of each day, with a few days of grace to clear them. ' +
      'If dues stay unpaid, only the QR menu service pauses — your POS billing is never affected.</p></div>' +
      '<div class="acc-qr-total"><span class="acc-muted">Total pending</span>' +
      '<span class="acc-qr-amount' + (due ? ' acc-qr-amount-due' : '') + '">' + inrExact(total) + '</span></div></div>';
    if (notice) html += '<p class="acc-ok">' + esc(notice) + '</p>';

    shops.forEach(function (s) {
      var pending = Number(s.pending) || 0;
      var suspended = !!s.suspended;
      var grace = s.graceLeftDays == null ? null : Number(s.graceLeftDays);
      html += '<div class="acc-qr-shop"><div class="acc-row"><span><b>' + esc(s.shop || 'Shop') + '</b> ' +
        (s.code ? '<span class="acc-qr-code">' + esc(s.code) + '</span> ' : '') +
        (suspended ? '<span class="acc-badge acc-badge-bad">QR paused</span>'
          : pending > 0.004 ? '<span class="acc-badge acc-badge-warn">Dues pending</span>'
          : '<span class="acc-badge acc-badge-ok">All clear</span>') +
        '</span><span class="acc-muted">Pending <b style="color:var(--ink)">' + inrExact(pending) + '</b></span></div>';
      if (suspended) {
        html += '<p class="acc-qr-banner acc-qr-banner-bad"><b>QR service paused — pay dues to restart. ' +
          'Your POS billing is unaffected.</b></p>';
      } else if (pending > 0.004 && grace != null && grace >= 0) {
        html += '<p class="acc-qr-banner acc-qr-banner-warn"><b>' +
          (grace === 0 ? 'Grace period ends today.' :
            'Grace period: ' + grace + (grace === 1 ? ' day' : ' days') + ' left to clear these dues.') +
          '</b> After that, only the QR menu service will pause until the dues are paid — ' +
          'your POS billing keeps working as usual.</p>';
      }
      var days = (s.days || []).slice().sort(function (a, b) {
        return String(b.day || '').localeCompare(String(a.day || ''));
      });
      if (days.length) {
        html += '<div class="acc-qr-table-wrap"><table class="acc-qr-table"><thead><tr>' +
          '<th>Day</th><th>QR sales</th><th>Orders</th><th>Charge</th><th>Status</th>' +
          '</tr></thead><tbody>';
        days.forEach(function (day) {
          html += '<tr><td>' + esc(fmtDay(day.day)) + '</td>' +
            '<td>' + inrExact(day.sales) + '</td>' +
            '<td>' + esc(day.orders != null ? day.orders : '-') + '</td>' +
            '<td>' + inrExact(day.charge) + '</td>' +
            '<td>' + (day.paid ? '<span class="acc-badge acc-badge-ok">Paid</span>'
                                : '<span class="acc-badge acc-badge-warn">Pending</span>') + '</td></tr>';
        });
        html += '</tbody></table></div>';
      }
      html += '</div>';
    });

    if (due) {
      html += '<div class="acc-qr-pay-row">' +
        '<button class="acc-btn" data-qr-pay>Pay dues ' + inrExact(total) + '</button>' +
        '<span class="acc-muted acc-small">Secure payment by UPI, card or netbanking.' +
        (shops.length > 1 ? ' One payment clears the dues of all shops above.' : '') + '</span></div>';
    } else {
      html += '<p class="acc-muted" style="margin-top:14px">Nothing to pay. Your QR menu service is running normally.</p>';
    }
    html += '<p class="acc-msg" data-qr-msg></p></div>';
    box.innerHTML = html;

    var payBtn = box.querySelector('[data-qr-pay]');
    if (!payBtn) return;
    var msg = box.querySelector('[data-qr-msg]');
    msg.setAttribute('aria-live', 'polite');
    var qrConsent = null;
    if (window.SwiftPOS && window.SwiftPOS.buy && window.SwiftPOS.buy.consentBox) {
      qrConsent = window.SwiftPOS.buy.consentBox(function (ticked) {
        payBtn.disabled = !ticked;
        payBtn.style.opacity = ticked ? '1' : '.45';
      });
      payBtn.closest('.acc-card').appendChild(qrConsent.node);
      payBtn.disabled = true; payBtn.style.opacity = '.45';
      window.SwiftPOS.buy.termsVersion();
    }
    payBtn.onclick = function () {
      if (qrConsent && !qrConsent.ticked()) {
        msg.textContent = 'Please tick the Terms & Conditions box first — payment needs your agreement.';
        qrConsent.node.scrollIntoView({ behavior: 'smooth', block: 'center' });
        return;
      }
      payBtn.disabled = true;
      payBtn.textContent = 'Please wait...';
      msg.textContent = '';
      var qrSend = function (body) { return api('/api/customer/qr-pay', { body: body }); };
      (window.SwiftPOS && window.SwiftPOS.buy && window.SwiftPOS.buy.termsVersion
        ? window.SwiftPOS.buy.termsVersion().then(function (ver) {
            return qrSend({ termsAccepted: true, termsVersion: ver });
          })
        : qrSend({}))
        .then(function (order) {
          if (window.SwiftPOS.buy && window.SwiftPOS.buy.payOrder) {
            return window.SwiftPOS.buy.payOrder(order,
              { email: cust.email || '', owner: cust.name || '', phone: cust.phone || '' });
          }
          throw new Error('Payment window could not load. Refresh the page and try again.');
        })
        .then(function () {
          /* Verified by the gateway path — reload dues so the card shows
             the cleared balance and any pause lifted. */
          loadQrDuesSection(cust, 'Payment received — thank you. Your QR dues are updated below.');
        })
        .catch(function (e) {
          payBtn.disabled = qrConsent ? !qrConsent.ticked() : false;
          payBtn.textContent = 'Pay dues ' + inrExact(total);
          if (e.message !== 'cancelled') msg.textContent = e.message;
        });
    };
  }

  /* Plans available to this customer, including targeted private/custom
     plans (server-filtered; another customer's plan never appears). The
     retired free plan is filtered out even if the server still lists it. */
  function loadPlansSection(cust, licences) {
    var hasLicence = !!(licences && licences.length);
    var box = document.getElementById('accPlans');
    if (!box) return;
    box.innerHTML = '<h3 class="acc-h3">Plans available for you</h3><div class="acc-card"><p class="acc-muted">Loading plans...</p></div>';
    api('/api/customer/plans').then(function (d) {
      var raw = Array.isArray(d) ? d : (d.plans || []);
      var list = englishPlans(raw.filter(function (p) {
        if (!p || !p.id || p.active === false || p.archived === true) return false;
        if (p.id === 'free' || p.kind === 'free') return false;
        /* Trial: new customers only (no licence yet), once per account. */
        if ((p.id === 'trial' || p.kind === 'trial') && hasLicence) return false;
        return Number(p.price) > 0 || p.visibility === 'private' || p.kind === 'custom';
      }));
      /* Server list not caught up yet: trial still shows for a customer
         with no licence (server decides the price at checkout). If the
         server lists it inactive/archived, that decision stands. */
      if (!hasLicence && !raw.some(function (p) { return p && p.id === 'trial'; }))
        list.unshift(TRIAL_PLAN);
      if (!list.length) {
        box.innerHTML = '<h3 class="acc-h3">Plans available for you</h3><div class="acc-card">' +
          '<p class="acc-muted">No plans are available right now. Write to ' + supportEmail() + ' and we will help.</p></div>';
        return;
      }
      var html = '<h3 class="acc-h3">Plans available for you</h3><div class="acc-card">';
      list.forEach(function (p) {
        var targeted = p.visibility === 'private' || p.kind === 'custom';
        var zero = Number(p.price) === 0; /* targeted special plan only */
        var isTrial = p.id === 'trial' || p.kind === 'trial';
        html += '<div class="acc-row acc-line"><span><b>' + esc(p.name || p.id) + '</b> ' +
          (targeted ? '<span class="acc-badge acc-badge-ok">Special plan for you</span> ' : '') +
          (isTrial ? '<span class="acc-badge acc-badge-ok">5-day test · once per account</span> ' : '') +
          (p.blurb ? '<span class="acc-muted">' + esc(p.blurb) + '</span>' : '') +
          (p.validTill ? ' <span class="acc-muted">Offer valid till ' + esc(fmtDate(p.validTill)) + '</span>' : '') +
          '</span><span><b>' + (zero ? '₹0' : inr(p.price)) + '</b> ' +
          '<button class="acc-mini" data-buy-plan-id="' + esc(p.id) + '">' + (zero ? 'Activate' : isTrial ? 'Test for ₹10' : 'Buy') + '</button></span></div>';
      });
      html += '</div>';
      box.innerHTML = html;
      box.querySelectorAll('[data-buy-plan-id]').forEach(function (btn) {
        btn.onclick = function () {
          if (window.SwiftPOS.buy) window.SwiftPOS.buy.openForm(btn.getAttribute('data-buy-plan-id'));
        };
      });
    }).catch(function (e) {
      sectionError(box, 'Plans available for you', e, function () { loadPlansSection(cust, licences); });
    });
  }

  /* Shop setup details: view + edit (GET/PUT /api/customer/setup). */
  function loadSetupSection(cust) {
    var box = document.getElementById('accSetup');
    if (!box) return;
    box.innerHTML = '<h3 class="acc-h3">Shop setup details</h3><div class="acc-card"><p class="acc-muted">Loading your shop details...</p></div>';
    api('/api/customer/setup').then(function (d) {
      renderSetupForm(box, cust, (d && (d.setup || d)) || {});
    }).catch(function (e) {
      if (e.status === 404) { renderSetupForm(box, cust, {}); return; }
      sectionError(box, 'Shop setup details', e, function () { loadSetupSection(cust); });
    });
  }
  function renderSetupForm(box, cust, s) {
    function val(k, fallback) { return esc(s[k] || fallback || ''); }
    box.innerHTML =
      '<h3 class="acc-h3">Shop setup details</h3><div class="acc-card">' +
      '<p class="acc-muted">These details set up your shop in the app — bill header, GST, UPI QR and printer. ' +
      'Keep them updated so new devices open ready to use.</p>' +
      '<label class="acc-label">Shop name *</label><input class="acc-input" data-f="shopName" value="' + val('shopName', cust.shop) + '" placeholder="e.g. Sharma Kirana Store">' +
      '<label class="acc-label">Owner name *</label><input class="acc-input" data-f="ownerName" value="' + val('ownerName', cust.name) + '" placeholder="Shop owner name">' +
      '<label class="acc-label">Shop type (trade) *</label><select class="acc-input" data-f="trade">' +
        optionsHtml(TRADES, s.trade || cust.store || 'general') + '</select>' +
      '<div class="acc-grid2">' +
        '<div><label class="acc-label">Mobile number *</label><input class="acc-input" data-f="phone" inputmode="tel" value="' + val('phone', cust.phone) + '" placeholder="10-digit mobile"></div>' +
        '<div><label class="acc-label">WhatsApp number</label><input class="acc-input" data-f="whatsapp" inputmode="tel" value="' + val('whatsapp') + '" placeholder="Optional"></div>' +
      '</div>' +
      '<label class="acc-label">Shop address</label><input class="acc-input" data-f="address" value="' + val('address') + '" placeholder="Shop address">' +
      '<div class="acc-grid2">' +
        '<div><label class="acc-label">City</label><input class="acc-input" data-f="city" value="' + val('city') + '" placeholder="City"></div>' +
        '<div><label class="acc-label">PIN code</label><input class="acc-input" data-f="pin" inputmode="numeric" value="' + val('pin') + '" placeholder="6-digit PIN"></div>' +
      '</div>' +
      '<label class="acc-label">State *</label><select class="acc-input" data-f="state">' +
        optionsHtml(STATES.map(function (x) { return [x, x]; }), s.state || cust.state || '', 'Select state') + '</select>' +
      '<label class="acc-label">GSTIN (optional)</label><input class="acc-input" data-f="gstin" style="text-transform:uppercase" value="' + val('gstin', cust.customerGstin) + '" placeholder="e.g. 07ABCDE1234F1Z5">' +
      '<label class="acc-label">UPI ID for payments (optional)</label><input class="acc-input" data-f="upiId" value="' + val('upiId') + '" placeholder="e.g. yourshop@okhdfcbank">' +
      '<label class="acc-label">Printer</label><select class="acc-input" data-f="printerType">' +
        optionsHtml(PRINTERS, s.printerType || 'none') + '</select>' +
      '<p class="acc-msg" data-msg></p>' +
      '<button class="acc-btn" data-save>Save shop details</button></div>';
    wireLabels(box);
    var msg = box.querySelector('[data-msg]');
    box.querySelector('[data-save]').onclick = function () {
      var get = function (k) { return box.querySelector('[data-f="' + k + '"]').value.trim(); };
      var setup = {
        shopName: get('shopName'), ownerName: get('ownerName'), trade: get('trade'),
        phone: digitsOf(get('phone')), state: get('state'), printerType: get('printerType')
      };
      if (get('whatsapp')) setup.whatsapp = digitsOf(get('whatsapp'));
      if (get('address')) setup.address = get('address');
      if (get('city')) setup.city = get('city');
      if (get('pin')) setup.pin = get('pin');
      if (get('gstin')) setup.gstin = get('gstin').toUpperCase();
      if (get('upiId')) setup.upiId = get('upiId');
      function fail(t) { msg.className = 'acc-msg'; msg.textContent = t; }
      if (!setup.shopName) return fail('Enter your shop name.');
      if (!setup.ownerName) return fail('Enter the owner name.');
      if (setup.phone.length !== 10) return fail('Enter a valid 10-digit mobile number.');
      if (setup.whatsapp && setup.whatsapp.length !== 10) return fail('Enter a valid 10-digit WhatsApp number, or leave it blank.');
      if (!setup.state) return fail('Select your state — it is needed for your ' + docName() + '.');
      if (setup.pin && !/^[1-9][0-9]{5}$/.test(setup.pin)) return fail('PIN code must be 6 digits.');
      if (setup.gstin && !/^[0-9]{2}[A-Z]{5}[0-9]{4}[A-Z][1-9A-Z]Z[0-9A-Z]$/.test(setup.gstin))
        return fail('GSTIN format looks wrong. Check it, or leave it blank.');
      if (setup.upiId && !/^[\w.\-]{2,}@[a-zA-Z][a-zA-Z0-9.\-]{1,}$/.test(setup.upiId))
        return fail('UPI ID format looks wrong (example: yourshop@okhdfcbank), or leave it blank.');
      var btn = box.querySelector('[data-save]');
      btn.disabled = true; btn.textContent = 'Saving...'; msg.textContent = '';
      var body = { setup: setup };
      Object.keys(setup).forEach(function (k) { body[k] = setup[k]; });
      api('/api/customer/setup', { method: 'PUT', body: body }).then(function () {
        btn.disabled = false; btn.textContent = 'Save shop details';
        msg.className = 'acc-ok';
        msg.textContent = 'Shop details saved. New devices will open with these details.';
      }).catch(function (e) {
        btn.disabled = false; btn.textContent = 'Save shop details';
        fail('Could not save: ' + e.message);
      });
    };
  }

  /* Data-setup add-on: request, track status, approve quote and pay. */
  var DS_STATUS = {
    requested: ['Requested — waiting for quote', 'acc-badge-warn'],
    quoted: ['Quote ready — please approve', 'acc-badge-warn'],
    approved: ['Approved', 'acc-badge-ok'],
    paid: ['Paid — work will start', 'acc-badge-ok'],
    in_progress: ['In progress', 'acc-badge-ok'],
    delivered: ['Delivered', 'acc-badge-ok'],
    cancelled: ['Cancelled', 'acc-badge-bad']
  };
  var DS_SOURCE = [
    ['list', 'I will share a written list'], ['photos', 'Photos of my stock / rate list'],
    ['file', 'Excel / file'], ['call', 'Explain on a call']
  ];
  function dsSourceLabel(v) {
    for (var i = 0; i < DS_SOURCE.length; i++) if (DS_SOURCE[i][0] === v) return DS_SOURCE[i][1];
    return v || '';
  }
  function loadDataSetupSection(cust, licences) {
    var box = document.getElementById('accDataSetup');
    if (!box) return;
    box.innerHTML = '<h3 class="acc-h3">Data setup service</h3><div class="acc-card"><p class="acc-muted">Loading...</p></div>';
    api('/api/customer/data-setup').then(function (d) {
      var reqs = Array.isArray(d) ? d : (d.requests || d.dataSetup || d.items || []);
      renderDataSetup(box, cust, licences, reqs);
    }).catch(function (e) {
      sectionError(box, 'Data setup service', e, function () { loadDataSetupSection(cust, licences); });
    });
  }
  function renderDataSetup(box, cust, licences, reqs) {
    var html = '<h3 class="acc-h3">Data setup service</h3><div class="acc-card">' +
      '<p class="acc-muted">We enter your items, prices and stock into SwiftPOS for you, so your shop is ready to bill from day one. ' +
      'The price depends on how much data you have — send a request and we will email you a quote. You pay only after approving the quote.</p>';
    if (reqs.length) {
      html += '<div style="margin:6px 0 4px">';
      reqs.forEach(function (r) {
        var st = DS_STATUS[r.status] || [r.status || 'Unknown', ''];
        html += '<div class="acc-line"><div class="acc-row"><span><b>' + esc(tradeLabel(r.trade)) + '</b> ' +
          '<span class="acc-badge ' + st[1] + '">' + esc(st[0]) + '</span><br>' +
          '<span class="acc-muted">' +
          (r.itemCountApprox ? 'About ' + esc(r.itemCountApprox) + ' items · ' : '') +
          esc(dsSourceLabel(r.sourceType)) +
          (r.createdAt ? ' · ' + esc(fmtDate(r.createdAt)) : '') + '</span>' +
          (r.note ? '<br><span class="acc-muted">' + esc(r.note) + '</span>' : '') +
          (r.adminNote ? '<br><span class="acc-muted">From SwiftPOS: ' + esc(r.adminNote) + '</span>' : '') +
          '</span><span class="acc-right">' +
          (r.quoteAmount != null ? '<b>Quote: ' + inr(r.quoteAmount) + '</b>' : '') +
          (r.status === 'quoted'
            ? '<button class="acc-mini" data-ds-approve="' + esc(r.id) + '">Approve &amp; pay ' + inr(r.quoteAmount) + '</button>'
            : '') +
          '</span></div></div>';
      });
      html += '</div>';
    }
    html += '<label class="acc-label">Shop type (trade)</label><select class="acc-input" data-ds="trade">' +
      optionsHtml(TRADES, (licences[0] && licences[0].store) || 'general') + '</select>' +
      '<div class="acc-grid2">' +
        '<div><label class="acc-label">About how many items?</label>' +
        '<input class="acc-input" data-ds="itemCountApprox" inputmode="numeric" placeholder="e.g. 500"></div>' +
        '<div><label class="acc-label">How will you share your data?</label>' +
        '<select class="acc-input" data-ds="sourceType">' + optionsHtml(DS_SOURCE, 'list') + '</select></div>' +
      '</div>';
    if (licences.length > 1) {
      html += '<label class="acc-label">For which licence?</label><select class="acc-input" data-ds="licenceId">' +
        licences.map(function (l) {
          return '<option value="' + esc(l.id) + '">' + esc(l.shop || l.planLabel || l.id) + '</option>';
        }).join('') + '</select>';
    }
    html += '<label class="acc-label">Anything we should know? (optional)</label>' +
      '<textarea class="acc-input" data-ds="note" rows="3" placeholder="e.g. Prices are in my old register; some items have MRP only"></textarea>' +
      '<p class="acc-msg" data-ds-msg></p>' +
      '<button class="acc-btn" data-ds-send>Request data setup quote</button></div>';
    box.innerHTML = html;
    wireLabels(box);
    var msg = box.querySelector('[data-ds-msg]');
    box.querySelector('[data-ds-send]').onclick = function () {
      var get = function (k) { var n = box.querySelector('[data-ds="' + k + '"]'); return n ? n.value.trim() : ''; };
      var count = parseInt(get('itemCountApprox'), 10);
      if (!count || count < 1) {
        msg.className = 'acc-msg';
        msg.textContent = 'Tell us about how many items you have (a rough number is fine).';
        return;
      }
      var body = { trade: get('trade'), itemCountApprox: count, sourceType: get('sourceType') };
      if (get('note')) body.note = get('note');
      if (get('licenceId')) body.licenceId = get('licenceId');
      else if (licences.length === 1) body.licenceId = licences[0].id;
      var btn = box.querySelector('[data-ds-send]');
      btn.disabled = true; btn.textContent = 'Sending request...'; msg.textContent = '';
      api('/api/customer/data-setup', { body: body }).then(function () {
        loadDataSetupSection(cust, licences);
      }).catch(function (e) {
        btn.disabled = false; btn.textContent = 'Request data setup quote';
        msg.className = 'acc-msg';
        msg.textContent = 'Request could not be sent: ' + e.message;
      });
    };
    var dsConsent = null;
    var dsApproveBtns = box.querySelectorAll('[data-ds-approve]');
    if (dsApproveBtns.length && window.SwiftPOS && window.SwiftPOS.buy && window.SwiftPOS.buy.consentBox) {
      dsConsent = window.SwiftPOS.buy.consentBox(function (ticked) {
        dsApproveBtns.forEach(function (b) {
          b.disabled = !ticked;
          b.style.opacity = ticked ? '1' : '.45';
        });
      });
      dsApproveBtns[0].closest('.acc-card').appendChild(dsConsent.node);
      dsApproveBtns.forEach(function (b) { b.disabled = true; b.style.opacity = '.45'; });
      window.SwiftPOS.buy.termsVersion();
    }
    dsApproveBtns.forEach(function (btn) {
      btn.onclick = function () {
        if (dsConsent && !dsConsent.ticked()) {
          dsConsent.node.scrollIntoView({ behavior: 'smooth', block: 'center' });
          return;
        }
        btn.disabled = true; btn.textContent = 'Please wait...';
        var dsSend = function (body) {
          return api('/api/customer/data-setup/' + encodeURIComponent(btn.getAttribute('data-ds-approve')) + '/approve', { body: body });
        };
        (window.SwiftPOS && window.SwiftPOS.buy && window.SwiftPOS.buy.termsVersion
          ? window.SwiftPOS.buy.termsVersion().then(function (ver) {
              return dsSend({ termsAccepted: true, termsVersion: ver });
            })
          : dsSend({}))
          .then(function (order) {
            if (order && (order.mode || order.orderId)) {
              if (!(window.SwiftPOS.buy && window.SwiftPOS.buy.payOrder))
                throw new Error('Payment window could not load. Refresh the page and try again.');
              return window.SwiftPOS.buy.payOrder(order, { email: cust.email || '' });
            }
            return order; /* approved without payment (₹0 quote) */
          })
          .then(function () { loadDataSetupSection(cust, licences); })
          .catch(function (e) {
            btn.disabled = dsConsent ? !dsConsent.ticked() : false; btn.textContent = 'Approve & pay';
            if (e.message !== 'cancelled') {
              msg.className = 'acc-msg';
              msg.textContent = e.message;
            }
            loadDataSetupSection(cust, licences);
          });
      };
    });
  }

  /* Support: send a query and read replies. */
  function loadSupportSection(cust) {
    var box = document.getElementById('accSupport');
    if (!box) return;
    box.innerHTML = '<h3 class="acc-h3">Support</h3><div class="acc-card"><p class="acc-muted">Loading your support queries...</p></div>';
    api('/api/customer/support').then(function (d) {
      var qs = Array.isArray(d) ? d : (d.queries || d.support || d.threads || d.items || []);
      renderSupport(box, cust, qs);
    }).catch(function (e) {
      sectionError(box, 'Support', e, function () { loadSupportSection(cust); });
    });
  }
  function renderSupport(box, cust, qs) {
    var html = '<h3 class="acc-h3">Support</h3><div class="acc-card">' +
      '<p class="acc-muted">Ask us anything about your plan, licence or shop setup. Replies appear here and are emailed to ' +
      esc(cust.email || 'your account email') + '.</p>';
    if (qs.length) {
      qs.forEach(function (q) {
        var st = q.status || 'open';
        html += '<div class="acc-line"><b>' + esc(q.subject || 'Support query') + '</b> ' +
          '<span class="acc-badge ' + (st === 'resolved' || st === 'closed' ? 'acc-badge-ok' : 'acc-badge-warn') + '">' +
          esc(st === 'resolved' || st === 'closed' ? 'Resolved' : 'Open') + '</span>' +
          (q.createdAt ? ' <span class="acc-muted">' + esc(fmtDate(q.createdAt)) + '</span>' : '') +
          (q.message ? '<p class="acc-muted" style="margin:6px 0 0">' + esc(q.message) + '</p>' : '');
        var replies = q.replies || q.messages || [];
        if (q.reply) replies = replies.concat([{ body: q.reply, from: 'support' }]);
        if (q.answer) replies = replies.concat([{ body: q.answer, from: 'support' }]);
        replies.forEach(function (r) {
          var mine = r.from === 'customer' || r.author === 'customer' || r.sender === 'customer';
          html += '<p style="margin:8px 0 0;padding:10px 12px;border-radius:11px;background:var(--bg-alt);font-size:14px;line-height:1.55">' +
            '<b>' + (mine ? 'You' : 'SwiftPOS support') + ':</b> ' + esc(r.body || r.message || '') +
            (r.createdAt ? ' <span class="acc-muted">· ' + esc(fmtDate(r.createdAt)) + '</span>' : '') + '</p>';
        });
        html += '</div>';
      });
    } else {
      html += '<p class="acc-muted">No support queries yet.</p>';
    }
    html += '<label class="acc-label">Subject</label>' +
      '<input class="acc-input" data-sup="subject" placeholder="e.g. Printer is not connecting">' +
      '<label class="acc-label">Your message</label>' +
      '<textarea class="acc-input" data-sup="message" rows="4" placeholder="Describe your problem or question"></textarea>' +
      '<p class="acc-msg" data-sup-msg></p>' +
      '<button class="acc-btn" data-sup-send>Send support query</button></div>';
    box.innerHTML = html;
    wireLabels(box);
    var msg = box.querySelector('[data-sup-msg]');
    box.querySelector('[data-sup-send]').onclick = function () {
      var subject = box.querySelector('[data-sup="subject"]').value.trim();
      var message = box.querySelector('[data-sup="message"]').value.trim();
      if (!subject) { msg.className = 'acc-msg'; msg.textContent = 'Write a short subject.'; return; }
      if (!message) { msg.className = 'acc-msg'; msg.textContent = 'Write your message.'; return; }
      var btn = box.querySelector('[data-sup-send]');
      btn.disabled = true; btn.textContent = 'Sending...'; msg.textContent = '';
      api('/api/customer/support', { body: { subject: subject, message: message } })
        .then(function () { loadSupportSection(cust); })
        .catch(function (e) {
          btn.disabled = false; btn.textContent = 'Send support query';
          msg.className = 'acc-msg';
          msg.textContent = 'Query could not be sent: ' + e.message;
        });
    };
  }

  /* Account settings: password change, email change, account deletion.
     Server endpoints: POST /api/customer/change-password,
     POST /api/customer/change-email, DELETE /api/customer/account. */
  function renderAccountSettings(cust, root) {
    var box = document.getElementById('accSettings');
    if (!box) return;
    box.innerHTML =
      '<h3 class="acc-h3">Account settings</h3><div class="acc-card">' +
      '<p class="acc-muted">Signed in as <b>' + esc(cust.email || '') + '</b>' +
      (cust.emailVerified ? ' · Email verified' : ' · Email not verified yet') + '</p>' +
      '<label class="acc-label">Current password</label>' +
      '<input class="acc-input" data-set="curPass" type="password" autocomplete="current-password" placeholder="Your current password">' +
      '<div class="acc-grid2">' +
        '<div><label class="acc-label">New password</label>' +
        '<input class="acc-input" data-set="newPass" type="password" autocomplete="new-password" placeholder="At least 8 characters"></div>' +
        '<div><label class="acc-label">Repeat new password</label>' +
        '<input class="acc-input" data-set="newPass2" type="password" autocomplete="new-password" placeholder="Type it again"></div>' +
      '</div>' +
      '<button class="acc-ghost" data-set-pass>Change password</button>' +
      '<label class="acc-label">New email address</label>' +
      '<input class="acc-input" data-set="newEmail" type="email" inputmode="email" autocomplete="email" placeholder="you@example.com">' +
      '<p class="acc-muted acc-small">Changing email needs your current password above. A verification link goes to the new address; your licence and receipts move with the account.</p>' +
      '<button class="acc-ghost" data-set-email>Change email</button>' +
      '<p class="acc-msg" data-set-msg></p></div>' +
      '<div class="acc-card acc-danger"><b>Delete account</b>' +
      '<p class="acc-muted">This permanently deletes your SwiftPOS account and login. Keep your licence key and ' +
      docNamePlural() + ' safe first — after deletion you cannot recover them from here. ' +
      'Type <b>DELETE</b> and your current password (above) to confirm.</p>' +
      '<label class="acc-label">Type DELETE to confirm</label>' +
      '<input class="acc-input" data-set="delConfirm" autocomplete="off" placeholder="DELETE">' +
      '<button class="acc-danger-btn" data-set-delete>Delete my account permanently</button>' +
      '<p class="acc-msg" data-del-msg></p></div>';
    wireLabels(box);
    var msg = box.querySelector('[data-set-msg]');
    var delMsg = box.querySelector('[data-del-msg]');
    function get(k) { var n = box.querySelector('[data-set="' + k + '"]'); return n ? n.value : ''; }
    function fail(m, t) { m.className = 'acc-msg'; m.textContent = t; }
    function ok(m, t) { m.className = 'acc-ok'; m.textContent = t; }
    function notReady(m, e) {
      fail(m, e.status === 404
        ? 'This is not available yet — write to ' + supportEmail() + ' and we will do it for you.'
        : e.message);
    }
    box.querySelector('[data-set-pass]').onclick = function () {
      var cur = get('curPass'), nw = get('newPass'), nw2 = get('newPass2');
      if (!cur) return fail(msg, 'Enter your current password first.');
      if (nw.length < 8) return fail(msg, 'New password must be at least 8 characters.');
      if (nw !== nw2) return fail(msg, 'The two new passwords do not match.');
      var btn = this; btn.disabled = true; btn.textContent = 'Changing...';
      api('/api/customer/change-password', { body: { currentPassword: cur, newPassword: nw } })
        .then(function () {
          btn.disabled = false; btn.textContent = 'Change password';
          ok(msg, 'Password changed. Use the new password next time you log in.');
        })
        .catch(function (e) { btn.disabled = false; btn.textContent = 'Change password'; notReady(msg, e); });
    };
    box.querySelector('[data-set-email]').onclick = function () {
      var cur = get('curPass'), em = get('newEmail').trim();
      if (!cur) return fail(msg, 'Enter your current password first.');
      if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(em)) return fail(msg, 'Enter a valid new email address.');
      var btn = this; btn.disabled = true; btn.textContent = 'Changing...';
      api('/api/customer/change-email', { body: { currentPassword: cur, newEmail: em } })
        .then(function (d) {
          btn.disabled = false; btn.textContent = 'Change email';
          ok(msg, (d && d.message) || 'Email change started — check ' + em + ' for the verification link.');
        })
        .catch(function (e) { btn.disabled = false; btn.textContent = 'Change email'; notReady(msg, e); });
    };
    box.querySelector('[data-set-delete]').onclick = function () {
      if (get('delConfirm').trim() !== 'DELETE') return fail(delMsg, 'Type DELETE exactly to confirm.');
      if (!get('curPass')) return fail(delMsg, 'Enter your current password in the settings card above.');
      if (!confirm('Permanently delete your SwiftPOS account? This cannot be undone.')) return;
      var btn = this; btn.disabled = true; btn.textContent = 'Deleting...';
      api('/api/customer/account', { method: 'DELETE', body: { currentPassword: get('curPass') } })
        .then(function () {
          setToken(''); meCache = null; updateNav();
          renderSignedOut(root, 'Your account has been deleted. Thank you for trying SwiftPOS.');
        })
        .catch(function (e) {
          btn.disabled = false; btn.textContent = 'Delete my account permanently';
          notReady(delMsg, e);
        });
    };
  }

  function downloadInvoice(no, say) {
    var headers = {};
    var t = token();
    if (t) headers.Authorization = 'Bearer ' + t;
    fetch(API + '/api/customer/invoices/' + encodeURIComponent(no), { headers: headers, credentials: 'include' })
      .then(function (r) {
        if (!r.ok) throw new Error(docName(true) + ' download failed (' + r.status + ').');
        return r.blob();
      })
      .then(function (blob) {
        var url = URL.createObjectURL(blob);
        var a = document.createElement('a');
        a.href = url; a.download = 'SwiftPOS-' + (gstRegistered() ? 'Tax-Invoice-' : 'Payment-Receipt-') + no + '.pdf';
        document.body.appendChild(a); a.click(); a.remove();
        setTimeout(function () { URL.revokeObjectURL(url); }, 4000);
      })
      .catch(function (e) { say(e.message); });
  }

  function init() {
    bindNav();
    var root = document.getElementById('accountRoot');
    if (root) renderAccount(root);
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
  else init();

  window.SwiftPOS.account = {
    API: API, api: api, me: me, token: token, isLoggedIn: isLoggedIn,
    openAuth: openAuth, logout: logout, updateNav: updateNav
  };
})();
