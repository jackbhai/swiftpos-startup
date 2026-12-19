/* SwiftPOS customer account — login/signup (email+password, Google),
   subscription management (plan, expiry, devices, renew, upgrade,
   invoices, payments), password reset / email verify links.
   API: https://admin.swiftpos.cv (see swiftpos-saas-api-contract.md).
   Buying requires a customer session; buy.js uses openAuth() first. */
(function () {
  'use strict';
  var API = 'https://admin.swiftpos.cv';
  var SUPPORT_EMAIL = 'support@swiftpos.cv';
  var LS_TOKEN = 'sp_customer_token';
  window.SwiftPOS = window.SwiftPOS || {};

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
    back: 'position:fixed;inset:0;background:rgba(0,0,0,.76);z-index:9999;display:flex;align-items:flex-end;justify-content:center;padding:0;overflow-y:auto',
    box: 'background:#0b100e;color:#eef3f0;border:1px solid #22302b;border-radius:20px 20px 0 0;max-width:460px;width:100%;padding:24px 22px calc(22px + env(safe-area-inset-bottom));font-family:system-ui;max-height:94dvh;overflow-y:auto;margin:auto 0 0',
    h: 'margin:0 0 4px;font-size:20px;letter-spacing:-.01em',
    sub: 'margin:0 0 15px;color:#9fb3ad;font-size:13.5px;line-height:1.55',
    label: 'display:block;font-size:12.5px;color:#9fb3ad;font-weight:650;margin:12px 0 5px',
    input: 'width:100%;box-sizing:border-box;background:#101613;color:#eef3f0;border:1px solid #26332f;border-radius:11px;padding:12px 13px;font-size:15px;font-family:inherit',
    btn: 'width:100%;background:linear-gradient(135deg,#2fe6b8,#12b98a);color:#03231a;border:0;border-radius:12px;padding:14px;font-size:16px;font-weight:800;cursor:pointer;margin-top:16px;font-family:inherit',
    ghost: 'width:100%;background:none;color:#9fb3ad;border:1px solid #26332f;border-radius:12px;padding:12px;font-size:14.5px;font-weight:650;cursor:pointer;margin-top:9px;font-family:inherit',
    google: 'width:100%;background:#fff;color:#1f2937;border:0;border-radius:12px;padding:13px;font-size:15px;font-weight:750;cursor:pointer;margin-top:10px;font-family:inherit',
    msg: 'color:#ffb4a2;font-size:13.5px;min-height:18px;margin:10px 0 0;line-height:1.5',
    ok: 'color:#2fe6b8;font-size:13.5px;min-height:18px;margin:10px 0 0;line-height:1.5',
    tabs: 'display:flex;gap:8px;margin:0 0 6px',
    tab: 'flex:1;background:#101613;color:#9fb3ad;border:1px solid #26332f;border-radius:11px;padding:11px;font-size:14.5px;font-weight:750;cursor:pointer;font-family:inherit',
    tabOn: 'flex:1;background:rgba(47,230,184,.14);color:#2fe6b8;border:1px solid #2fe6b8;border-radius:11px;padding:11px;font-size:14.5px;font-weight:750;cursor:pointer;font-family:inherit'
  };
  function openSheet() {
    var back = el('div', CSS.back);
    var box = el('div', CSS.box);
    box.setAttribute('role', 'dialog'); box.setAttribute('aria-modal', 'true');
    back.appendChild(box); document.body.appendChild(back);
    document.body.style.overflow = 'hidden';
    function close() { back.remove(); document.body.style.overflow = ''; }
    back.addEventListener('click', function (e) { if (e.target === back) close(); });
    return { back: back, box: box, close: close };
  }
  function field(box, labelText, input) {
    box.appendChild(el('label', CSS.label, labelText));
    box.appendChild(input);
    return input;
  }
  function helpText() {
    return el('p', 'color:#7e948c;font-size:12.5px;text-align:center;margin:13px 0 0;line-height:1.55',
      'Need help? Write to ' + SUPPORT_EMAIL + ' and we will reply.');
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
        'Log in or create a free account. Your plan, licence key, invoices and devices stay safe in your account.'));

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

      var msg = el('p', CSS.msg);
      var submit = el('button', CSS.btn, 'Log in');
      var googleBtn = el('button', CSS.google, 'Continue with Google');
      googleBtn.style.display = 'none';
      var forgot = el('button', CSS.ghost, 'Forgot password?');
      var cancelBtn = el('button', CSS.ghost, 'Close');
      box.appendChild(msg); box.appendChild(submit); box.appendChild(googleBtn);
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
        submit.textContent = m === 'login' ? 'Log in' : m === 'signup' ? 'Create free account' : 'Send reset link';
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
          submit.textContent = mode === 'signup' ? 'Create free account' : 'Log in';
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
      '<label class="acc-label">New password</label>' +
      '<input class="acc-input" id="accResetPass" type="password" autocomplete="new-password" placeholder="At least 8 characters">' +
      '<p class="acc-msg" id="accResetMsg"></p>' +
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
      '<p class="acc-muted">Manage your subscription, licence key, devices and invoices from one place. ' +
      'New here? Create a free account first — buying a plan needs an account so your key and invoices stay safe.</p>' +
      (notice ? '<p class="acc-ok">' + esc(notice) + '</p>' : '') +
      '<button class="acc-btn" id="accLoginBtn">Log in</button>' +
      '<button class="acc-ghost" id="accSignupBtn">Create free account</button>' +
      '<p class="acc-muted acc-small">Need help? Write to ' + SUPPORT_EMAIL + '.</p></div>';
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
      var plans = (sub.plans || []).filter(function (p) { return p && p.id; });
      var html = '';
      html += '<div class="acc-head"><div><h2>Welcome, ' + esc(cust.name || cust.email) + '</h2>' +
        '<p class="acc-muted">' + esc(cust.email) +
        (cust.emailVerified ? ' · Email verified' : ' · Email not verified yet') +
        (cust.shop ? ' · ' + esc(cust.shop) : '') + '</p></div>' +
        '<button class="acc-ghost acc-inline" id="accLogout">Log out</button></div>';
      if (notice) html += '<p class="acc-ok">' + esc(notice) + '</p>';
      html += '<p class="acc-msg" id="accMsg"></p>';

      html += '<h3 class="acc-h3">Your subscription</h3>';
      if (!licences.length) {
        html += '<div class="acc-card"><p class="acc-muted">No plan yet. Choose a plan to get your licence key instantly — ' +
          'the key and tax invoice are saved here and emailed to you.</p>' +
          '<a class="acc-btn acc-link-btn" href="./index.html#pricing">See plans and buy</a></div>';
      }
      licences.forEach(function (lic, i) {
        html += '<div class="acc-card" data-lic="' + esc(lic.id) + '">' +
          '<div class="acc-row"><div><b class="acc-plan">' + esc(lic.planLabel || lic.planId) + '</b> ' + statusBadge(lic) +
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
          (lic.invoiceNo ? '<div><span class="acc-muted">Invoice</span><b>' + esc(lic.invoiceNo) + '</b></div>' : '') +
          '</div>';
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
          '<button class="acc-btn acc-inline" data-act="renew">Renew</button>' +
          '<button class="acc-ghost acc-inline" data-act="upgrade">Upgrade plan</button>' +
          '<button class="acc-ghost acc-inline" data-act="activate-link">Get activation link</button>' +
          '<button class="acc-ghost acc-inline" data-act="reveal">Show licence key</button>' +
          '<button class="acc-ghost acc-inline" data-act="device-reset">Reset all devices</button>' +
          '</div><div class="acc-panel" data-panel></div></div>';
      });

      html += '<h3 class="acc-h3">Invoices</h3><div class="acc-card">';
      if (!invoices.length) html += '<p class="acc-muted">No invoices yet.</p>';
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
      html += '<p class="acc-muted acc-small">Legal: <a href="https://admin.swiftpos.cv/terms">Terms of Service</a> · ' +
        '<a href="https://admin.swiftpos.cv/privacy">Privacy Policy</a> · ' +
        '<a href="https://admin.swiftpos.cv/refund">Refund Policy</a></p>';

      root.innerHTML = html;
      bindDashboard(root, cust, licences, plans);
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
      return act === 'renew' ? true : p.id !== lic.planId;
    });
    if (!choices.length) { panel.innerHTML = '<p class="acc-muted">No other plans available right now.</p>'; return; }
    var html = '<p class="acc-muted">' + (act === 'renew'
      ? 'Renewal extends the same licence and key. The new period starts from your current expiry date.'
      : 'Upgrade credit for your remaining days is adjusted automatically. The new term starts today.') + '</p>';
    choices.forEach(function (p) {
      html += '<div class="acc-row acc-line"><span><b>' + esc(p.name || p.id) + '</b>' +
        (p.blurb ? ' <span class="acc-muted">' + esc(p.blurb) + '</span>' : '') + '</span>' +
        '<span><b>' + inr(p.price) + '</b> ' +
        '<button class="acc-mini" data-plan="' + esc(p.id) + '">' + (act === 'renew' ? 'Renew' : 'Upgrade') + '</button></span></div>';
    });
    html += '<label class="acc-label">Coupon code (optional)</label>' +
      '<div class="acc-row"><input class="acc-input" data-coupon placeholder="Enter coupon code" style="flex:1">' +
      '<button class="acc-ghost acc-inline" data-coupon-apply>Apply</button></div>' +
      '<p class="acc-muted acc-small" data-coupon-msg></p>';
    panel.innerHTML = html;
    var couponInput = panel.querySelector('[data-coupon]');
    var couponMsg = panel.querySelector('[data-coupon-msg]');
    var appliedCoupon = '';
    panel.querySelector('[data-coupon-apply]').onclick = function () {
      var code = couponInput.value.trim();
      if (!code) { couponMsg.textContent = 'Enter a coupon code first.'; return; }
      api('/api/payment/coupon/validate', { body: { code: code, plan: choices[0].id } })
        .then(function (d) {
          appliedCoupon = d.code || code;
          couponMsg.textContent = 'Coupon applied: ' + inr(d.discount) + ' off. Final price is confirmed at payment.';
        })
        .catch(function (e) { appliedCoupon = ''; couponMsg.textContent = e.message; });
    };
    panel.querySelectorAll('[data-plan]').forEach(function (btn) {
      btn.onclick = function () {
        var planId = btn.getAttribute('data-plan');
        btn.disabled = true; btn.textContent = 'Please wait...';
        var body = { plan: planId };
        var code = appliedCoupon || couponInput.value.trim();
        if (code) body.couponCode = code;
        api('/api/customer/licences/' + encodeURIComponent(lic.id) + '/' + act, { body: body })
          .then(function (order) {
            if (window.SwiftPOS.buy && window.SwiftPOS.buy.payOrder) {
              return window.SwiftPOS.buy.payOrder(order, { email: lic.email || '' });
            }
            throw new Error('Payment window could not load. Refresh the page and try again.');
          })
          .then(function () { renderAccount(root); })
          .catch(function (e) {
            btn.disabled = false;
            btn.textContent = act === 'renew' ? 'Renew' : 'Upgrade';
            if (e.message !== 'cancelled') say(e.message);
          });
      };
    });
  }

  function downloadInvoice(no, say) {
    var headers = {};
    var t = token();
    if (t) headers.Authorization = 'Bearer ' + t;
    fetch(API + '/api/customer/invoices/' + encodeURIComponent(no), { headers: headers, credentials: 'include' })
      .then(function (r) {
        if (!r.ok) throw new Error('Invoice download failed (' + r.status + ').');
        return r.blob();
      })
      .then(function (blob) {
        var url = URL.createObjectURL(blob);
        var a = document.createElement('a');
        a.href = url; a.download = no + '.html';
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
