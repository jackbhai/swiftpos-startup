/* SwiftPOS buy flow — signup-first checkout against the licence server
   (admin.swiftpos.cv). Amount is ALWAYS decided by the server; the browser
   never sends a price. Buying requires a customer account (account.js);
   the licence key + tax invoice go to the account email.
   Pass 2: 3-step checkout (Plan -> Shop details -> Payment) collecting full
   setup details sent as `setup:{...}`; targeted private/custom plans
   from GET /api/customer/plans (public: GET /api/plans) with a clear badge.
   No free plan (owner decision, 20 Dec 2026): the retired public free plan
   is filtered out even if the server still lists it; a ₹0 price is only
   reachable on a targeted private/custom plan made for that customer.
   Trial (owner decision, 20 Dec 2026): ₹10 for 5 days, full access,
   3 devices, once per account — a normal paid checkout, never free. */
(function () {
  'use strict';
  var API = 'https://admin.swiftpos.cv';
  var SUPPORT_EMAIL = 'support@swiftpos.cv';
  function supportEmail() { var c = window.SwiftPOS && window.SwiftPOS.config; return (c && c.supportEmail) || SUPPORT_EMAIL; }

  var FALLBACK_PLANS = [
    { id: 'trial', name: 'Trial — ₹10 · 5 days', price: 10, durationDays: 5, devices: 3, active: true, kind: 'trial', blurb: '3 devices, full access for 5 days. Once per account. When it ends, your data stays visible and exportable — upgrade and your remaining days are adjusted.' },
    { id: 'pro_month', name: 'Pro — Monthly', price: 499, durationDays: 30, devices: 3, active: true, blurb: '3 devices · sync via your own database, data stays yours' },
    { id: 'pro_year', name: 'Pro — Yearly', price: 3999, durationDays: 365, devices: 3, active: true, blurb: '3 devices · save ₹1,989 a year (almost 4 months’ worth)' },
    { id: 'lifetime', name: 'Lifetime', price: 14999, durationDays: null, devices: 3, active: true, blurb: '3 devices · pay once, never renew again' }
  ];
  /* Trade ids are the POS app ShopTypeIds (pass-2 contract). */
  var TRADES = [
    ['grocery', 'Grocery / Kirana'], ['pharmacy', 'Pharmacy / Medical'],
    ['restaurant', 'Restaurant / Dhaba'], ['cafe', 'Cafe'], ['bakery', 'Bakery'],
    ['sweets', 'Sweets'], ['retail', 'Retail / General Store'],
    ['electronics', 'Electronics'], ['fashion', 'Fashion / Clothing'],
    ['salon', 'Salon'], ['hardware', 'Hardware'], ['stationery', 'Stationery'],
    ['garage', 'Garage / Auto workshop'],
    ['general', 'General / Other']
  ];
  var LEGACY_STORE = { kirana: 'grocery', rms: 'restaurant', other: 'general', garage: 'garage' };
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
  function normTrade(v) {
    if (!v) return '';
    v = String(v).toLowerCase();
    if (LEGACY_STORE[v]) return LEGACY_STORE[v];
    for (var i = 0; i < TRADES.length; i++) if (TRADES[i][0] === v) return v;
    return '';
  }
  function account() { return window.SwiftPOS && window.SwiftPOS.account; }
  function api(path, body) {
    if (account()) return account().api(path, { body: body });
    return fetch(API + path, {
      method: 'POST', headers: { 'Content-Type': 'application/json' },
      credentials: 'include', body: JSON.stringify(body)
    }).then(function (r) {
      return r.json().catch(function () { return {}; }).then(function (d) {
        if (!r.ok) throw new Error(d.error || ('Server error (' + r.status + ')'));
        return d;
      });
    });
  }
  function apiGet(path) {
    if (account()) return account().api(path);
    return fetch(API + path, { headers: { 'Accept': 'application/json' }, credentials: 'include' })
      .then(function (r) {
        return r.json().catch(function () { return {}; }).then(function (d) {
          if (!r.ok) throw new Error(d.error || ('Server error (' + r.status + ')'));
          return d;
        });
      });
  }

  /* ---------- T&C: version, read modal, consent box ----------
     Tick lazmi hai; bina padhe bhi tick ho sakta hai, par har naam par
     tap karke poora text yahi modal me padh sakte hain — band karke
     checkout waisa ka waisa milta hai. Server bhi bina tick rokta hai. */
  var TERMS_VERSION_FALLBACK = '2026-12-20-v1';
  var termsVersionCache = '';
  function termsVersion() {
    if (termsVersionCache) return Promise.resolve(termsVersionCache);
    return apiGet('/api/legal/terms').then(function (d) {
      termsVersionCache = (d && d.version) || TERMS_VERSION_FALLBACK;
      return termsVersionCache;
    }).catch(function () { return TERMS_VERSION_FALLBACK; });
  }
  var legalCache = {};
  function openLegal(kind, onAgree) {
    var overlay = el('div', 'position:fixed;inset:0;z-index:99999;background:rgba(3,10,16,.72);' +
      'backdrop-filter:blur(6px);display:flex;align-items:flex-end;justify-content:center;padding:0');
    var card = el('div', 'background:linear-gradient(180deg,#10202f,#0b1726);color:#e8f0ec;width:100%;' +
      'max-width:680px;max-height:92dvh;border-radius:22px 22px 0 0;border:1px solid rgba(47,230,184,.25);' +
      'display:flex;flex-direction:column;overflow:hidden;box-shadow:0 -18px 60px rgba(0,0,0,.55)');
    var head = el('div', 'display:flex;align-items:center;justify-content:space-between;gap:12px;' +
      'padding:16px 20px;border-bottom:1px solid rgba(255,255,255,.09)');
    var title = el('b', 'font-size:17px;letter-spacing:.2px', 'Loading…');
    var close = el('button', 'background:rgba(255,255,255,.07);color:#e8f0ec;border:1px solid rgba(255,255,255,.16);' +
      'border-radius:999px;min-width:44px;height:44px;font-size:19px;cursor:pointer;font-family:inherit', '×');
    close.setAttribute('aria-label', 'Close');
    head.appendChild(title); head.appendChild(close);
    var bodyEl = el('div', 'overflow-y:auto;-webkit-overflow-scrolling:touch;padding:6px 22px 22px;' +
      'font-size:15px;line-height:1.7;color:#cfe0d8');
    bodyEl.innerHTML = '<p style="color:#9fb3ad">Loading the full text…</p>';
    var foot = el('div', 'padding:14px 20px calc(14px + env(safe-area-inset-bottom));' +
      'border-top:1px solid rgba(255,255,255,.09);display:flex;gap:10px;flex-wrap:wrap');
    var agreeBtn = el('button', 'flex:1;min-height:52px;border:0;border-radius:14px;cursor:pointer;' +
      'background:linear-gradient(135deg,#00e68c,#00bfa6);color:#04231a;font-size:15.5px;font-weight:800;font-family:inherit',
      'I agree — tick the box');
    var backBtn = el('button', 'min-height:52px;padding:0 20px;border-radius:14px;cursor:pointer;' +
      'background:rgba(255,255,255,.06);color:#e8f0ec;border:1px solid rgba(255,255,255,.16);' +
      'font-size:15px;font-weight:700;font-family:inherit', 'Back to checkout');
    if (onAgree) foot.appendChild(agreeBtn);
    foot.appendChild(backBtn);
    card.appendChild(head); card.appendChild(bodyEl); card.appendChild(foot);
    overlay.appendChild(card);
    document.body.appendChild(overlay);
    var prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    function shut() {
      overlay.remove();
      document.body.style.overflow = prevOverflow;
      document.removeEventListener('keydown', onKey);
    }
    function onKey(e) { if (e.key === 'Escape') shut(); }
    document.addEventListener('keydown', onKey);
    close.onclick = shut; backBtn.onclick = shut;
    overlay.addEventListener('click', function (e) { if (e.target === overlay) shut(); });
    agreeBtn.onclick = function () { shut(); if (onAgree) onAgree(); };
    function render(d) {
      title.textContent = d.title + ' · ' + d.version;
      bodyEl.innerHTML = d.html;
      bodyEl.querySelectorAll('h1').forEach(function (h) { h.style.cssText = 'font-size:23px;color:#fff;margin:14px 0 8px'; });
      bodyEl.querySelectorAll('h2').forEach(function (h) { h.style.cssText = 'font-size:16.5px;color:#2fe6b8;margin:24px 0 4px'; });
      bodyEl.querySelectorAll('a').forEach(function (a) { a.style.color = '#2fe6b8'; });
      bodyEl.scrollTop = 0;
    }
    if (legalCache[kind]) render(legalCache[kind]);
    else apiGet('/api/legal/' + kind).then(function (d) {
      legalCache[kind] = d;
      if (d && d.version) termsVersionCache = d.version;
      render(d);
    }).catch(function () {
      title.textContent = 'Could not load here';
      bodyEl.innerHTML = '<p>Please read it at <a href="https://admin.swiftpos.cv/' + kind +
        '" target="_blank" rel="noopener" style="color:#2fe6b8">admin.swiftpos.cv/' + kind +
        '</a> — then come back and tick the box.</p>';
    });
    return overlay;
  }
  /* Consent box banata hai; onChange(ticked) har badlav par. Return
     {node, ticked(), setTicked(v)} — account page bhi yahi use karta hai. */
  function consentBox(onChange) {
    var wrap = el('div', 'margin:16px 0 0;border:1px solid rgba(47,230,184,.35);border-radius:16px;' +
      'background:linear-gradient(180deg,rgba(0,230,140,.09),rgba(255,255,255,.035));padding:6px 14px');
    var label = el('label', 'display:flex;gap:13px;align-items:flex-start;cursor:pointer;' +
      'padding:12px 2px;min-height:56px;-webkit-tap-highlight-color:transparent');
    var box = document.createElement('input');
    box.type = 'checkbox';
    box.style.cssText = 'width:26px;height:26px;flex:0 0 26px;margin-top:1px;accent-color:#00c98a;cursor:pointer';
    box.setAttribute('aria-label', 'I agree to the Terms and Conditions, Privacy Policy and Refund and Cancellation Policy');
    var text = el('span', 'font-size:14.5px;line-height:1.6;color:#dcebe3');
    text.innerHTML = 'I agree to the ' +
      '<button type="button" data-legal="terms" style="background:none;border:0;padding:0;color:#2fe6b8;' +
      'font:inherit;font-weight:750;text-decoration:underline;text-underline-offset:3px;cursor:pointer">Terms &amp; Conditions</button>, ' +
      '<button type="button" data-legal="privacy" style="background:none;border:0;padding:0;color:#2fe6b8;' +
      'font:inherit;font-weight:750;text-decoration:underline;text-underline-offset:3px;cursor:pointer">Privacy Policy</button> and ' +
      '<button type="button" data-legal="refund" style="background:none;border:0;padding:0;color:#2fe6b8;' +
      'font:inherit;font-weight:750;text-decoration:underline;text-underline-offset:3px;cursor:pointer">Refund / Cancellation Policy</button>. ' +
      '<span style="color:#9fb3ad">Tap a name to read it in full (Read T&amp;C). Payment needs this tick.</span>';
    label.appendChild(box); label.appendChild(text);
    wrap.appendChild(label);
    var api2 = {
      node: wrap,
      ticked: function () { return box.checked; },
      setTicked: function (v) {
        box.checked = !!v;
        wrap.style.borderColor = v ? 'rgba(47,230,184,.75)' : 'rgba(47,230,184,.35)';
        if (onChange) onChange(box.checked);
      }
    };
    box.addEventListener('change', function () { api2.setTicked(box.checked); });
    text.querySelectorAll('[data-legal]').forEach(function (b) {
      b.addEventListener('click', function (e) {
        e.preventDefault(); e.stopPropagation();
        openLegal(b.getAttribute('data-legal'), function () { api2.setTicked(true); });
      });
    });
    return api2;
  }

  /* ---------- plans: public + targeted ---------- */
  var loadedPlans = null;      /* from /api/plans or /api/customer/plans */
  var loadedForCustomer = false;
  var plansPromise = null;

  function usablePlan(p) {
    if (!p || !p.id || p.active === false || p.archived === true) return false;
    var price = Number(p.price);
    if (isNaN(price) || price < 0) return false;
    /* Retired free plan: never buyable again, even if still listed. */
    if (p.id === 'free' || p.kind === 'free') return false;
    /* ₹0 only on a targeted plan made for this customer. */
    return price > 0 || p.visibility === 'private' || p.kind === 'custom';
  }
  function plans() {
    var list = loadedPlans;
    if (!list || !list.length) {
      var p = window.SwiftPOS && window.SwiftPOS.plans;
      list = (Array.isArray(p) && p.length) ? p : FALLBACK_PLANS;
    }
    var usable = list.filter(usablePlan);
    /* Trial stays buyable even if the server list has not caught up yet;
       if the server lists it as inactive/archived, that decision stands.
       The server still decides the charged price at checkout. */
    var trialListed = list.some(function (p) { return p && p.id === 'trial'; });
    if (!trialListed) usable.unshift(FALLBACK_PLANS[0]);
    return usable;
  }
  function planById(id) {
    var list = plans();
    for (var i = 0; i < list.length; i++) if (list[i].id === id) return list[i];
    return null;
  }
  function isTargeted(p) { return !!p && (p.visibility === 'private' || p.kind === 'custom'); }
  function planBadge(p) {
    if (isTargeted(p)) return 'Special plan for you';
    if (p && p.id === 'trial') return '5-day test · once per account';
    return '';
  }
  /* Logged in -> customer plans (public + targeted for this customer only).
     Logged out -> public plans only. Any failure keeps the static fallback;
     a targeted plan is never invented client-side. */
  function loadPlans(force) {
    var acc = account();
    var loggedIn = !!(acc && acc.isLoggedIn());
    if (!force && loadedPlans && loadedForCustomer === loggedIn) return Promise.resolve(plans());
    if (!force && plansPromise) return plansPromise;
    var path = loggedIn ? '/api/customer/plans' : '/api/plans';
    plansPromise = apiGet(path).then(function (d) {
      var list = Array.isArray(d) ? d : (d && d.plans);
      if (Array.isArray(list) && list.length) {
        /* English guard: panel blurbs can be Hinglish — never show them. */
        if (window.SwiftPOS && SwiftPOS.englishBlurb) list.forEach(function (pl) { if (pl) pl.blurb = SwiftPOS.englishBlurb(pl); });
        loadedPlans = list;
        loadedForCustomer = loggedIn;
        window.SwiftPOS.customerPlans = list.filter(usablePlan);
      }
      plansPromise = null;
      return plans();
    }).catch(function () {
      plansPromise = null;
      return plans(); /* server route not live yet / offline: static plans */
    });
    return plansPromise;
  }

  function inr(n) { return '₹' + Number(n || 0).toLocaleString('en-IN'); }
  function planSuffix(p) {
    if (!p || p.durationDays == null) return 'one-time · Lifetime';
    if (p.durationDays >= 300) return '/year';
    if (p.durationDays >= 25 && p.durationDays <= 40) return '/month';
    return 'for ' + p.durationDays + ' days';
  }
  function fmtDate(v) {
    if (!v) return '';
    var d = new Date(v);
    return isNaN(d) ? String(v) : d.toLocaleDateString('en-IN', { day: 'numeric', month: 'long', year: 'numeric' });
  }

  function el(tag, css, text) {
    var e = document.createElement(tag);
    if (css) e.style.cssText = css;
    if (text) e.textContent = text;
    return e;
  }
  var CSS = {
    back: 'position:fixed;inset:0;background:rgba(3,9,18,.74);z-index:9999;display:flex;align-items:flex-end;justify-content:center;padding:0;overflow-y:auto',
    box: 'background:linear-gradient(165deg,rgba(14,30,52,.92),rgba(6,16,28,.96));color:#f2f8f6;border:1px solid rgba(255,255,255,.18);border-radius:24px 24px 0 0;max-width:480px;width:100%;padding:24px 22px calc(22px + env(safe-area-inset-bottom));font-family:"Plus Jakarta Sans",system-ui,sans-serif;max-height:94dvh;overflow-y:auto;margin:auto 0 0',
    h: 'margin:0 0 4px;font-size:21px;font-family:"Space Grotesk",system-ui,sans-serif;letter-spacing:-.01em',
    sub: 'margin:0 0 15px;color:#9cb4ae;font-size:13.5px;line-height:1.55',
    label: 'display:block;font-size:12.5px;color:#9cb4ae;font-weight:650;margin:12px 0 5px',
    input: 'width:100%;box-sizing:border-box;background:rgba(4,12,24,.72);color:#f2f8f6;border:1px solid rgba(255,255,255,.16);border-radius:12px;padding:12px 13px;font-size:15px;font-family:inherit;outline-color:#00e68c',
    btn: 'width:100%;background:linear-gradient(105deg,#00e68c,#00bfa6);color:#022118;border:0;border-radius:13px;padding:14px;font-size:16px;font-weight:800;cursor:pointer;margin-top:16px;font-family:inherit;box-shadow:0 14px 34px -10px rgba(0,230,140,.55)',
    ghost: 'width:100%;background:rgba(255,255,255,.05);color:#cfe0d9;border:1px solid rgba(255,255,255,.16);border-radius:13px;padding:12px;font-size:14.5px;font-weight:650;cursor:pointer;margin-top:9px;font-family:inherit',
    msg: 'color:#ffb4a2;font-size:13.5px;min-height:18px;margin:10px 0 0;line-height:1.5',
    summary: 'background:rgba(255,255,255,.055);border:1px solid rgba(255,255,255,.14);border-radius:14px;padding:14px 15px;display:flex;justify-content:space-between;align-items:center;gap:12px',
    badge: 'display:inline-block;background:rgba(0,230,140,.14);border:1px solid rgba(0,230,140,.55);color:#2fe6b8;font-weight:800;font-size:11.5px;letter-spacing:.04em;padding:3px 10px;border-radius:99px;margin:0 0 8px',
    row2: 'display:flex;gap:10px',
    col: 'flex:1;min-width:0'
  };
  /* Tax-invoice wording only when the server flag says GST-registered;
     otherwise the honest document name is a payment receipt. */
  function gstRegistered() {
    return !!(window.SwiftPOS && window.SwiftPOS.gstRegistered === true);
  }
  function docName(cap) {
    var n = gstRegistered() ? 'tax invoice (GST included)' : 'payment receipt';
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
    var locked = false;
    function close() {
      if (locked) return; /* payment in flight: sheet cannot be dismissed */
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
    return { back: back, box: box, close: close, setLocked: function (v) { locked = !!v; } };
  }
  function helpText() {
    return el('p', 'color:#7e948c;font-size:12.5px;text-align:center;margin:13px 0 0;line-height:1.55',
      'Need help? Write to ' + supportEmail() + ' and we will reply.');
  }
  function testBadge(text) {
    return el('div', 'display:inline-block;background:rgba(255,180,84,.16);border:1px solid #ffb454;color:#ffcf8a;font-weight:850;font-size:12.5px;letter-spacing:.06em;padding:5px 12px;border-radius:99px;margin-bottom:13px', text);
  }
  function stepper(current) {
    var wrap = el('div', 'display:flex;gap:6px;margin:0 0 16px');
    ['1. Plan', '2. Shop details', '3. Payment'].forEach(function (label, i) {
      var on = i + 1 === current, done = i + 1 < current;
      wrap.appendChild(el('div',
        'flex:1;text-align:center;font-size:12px;font-weight:750;padding:8px 4px;border-radius:99px;border:1px solid ' +
        (on ? '#2fe6b8' : 'rgba(255,255,255,.16)') + ';color:' + (on ? '#2fe6b8' : done ? '#cfe8de' : '#7e948c') +
        ';background:' + (on ? 'rgba(47,230,184,.12)' : 'transparent'), label));
    });
    return wrap;
  }

  /* Signup-first gate: resolves with the customer, rejects if cancelled. */
  function requireLogin() {
    var acc = account();
    if (!acc) return Promise.reject(new Error('Account system could not load. Refresh the page and try again.'));
    return acc.me().catch(function () {
      return acc.openAuth({
        mode: 'signup',
        title: 'Create your account first',
        subtitle: 'Buying needs a SwiftPOS account so your licence key, ' + docName() + ' and subscription stay safe and recoverable. It takes under a minute.'
      });
    });
  }

  function planCard(p, onPick) {
    var card = el('button', 'width:100%;text-align:left;background:rgba(255,255,255,.05);color:#f2f8f6;border:1px solid ' +
      (isTargeted(p) ? '#00e68c' : 'rgba(255,255,255,.14)') + ';border-radius:14px;padding:15px;margin:0 0 10px;cursor:pointer;font-family:inherit');
    var badge = planBadge(p);
    if (badge) card.appendChild(el('span', CSS.badge, badge));
    var top = el('div', 'display:flex;justify-content:space-between;align-items:baseline;gap:10px');
    top.appendChild(el('b', 'font-size:16px', p.name || p.id));
    var price = el('span', 'font-size:17px;font-weight:850;color:#2fe6b8',
      Number(p.price) === 0 ? '₹0' : inr(p.price));
    if (Number(p.price) > 0) price.appendChild(el('small', 'font-size:12px;color:#9fb3ad;font-weight:600', ' ' + planSuffix(p)));
    top.appendChild(price); card.appendChild(top);
    if (p.blurb) card.appendChild(el('div', 'color:#9fb3ad;font-size:13px;margin-top:4px', p.blurb));
    if (p.validTill) card.appendChild(el('div', 'color:#ffcf8a;font-size:12.5px;margin-top:4px',
      'Offer valid till ' + fmtDate(p.validTill)));
    card.onclick = function () { onPick(p.id); };
    return card;
  }

  function openChooser() {
    loadPlans().then(function () {
      var sheet = openSheet(), box = sheet.box;
      box.appendChild(el('h3', CSS.h, 'Choose your plan'));
      box.appendChild(el('p', CSS.sub, 'New here? Test the full app for 5 days for ₹10. Pick a plan, create your account, and your licence key arrives instantly after payment. The ' + docName() + ' is emailed and saved in your account.'));
      plans().forEach(function (p) {
        box.appendChild(planCard(p, function (id) { sheet.close(); openForm(id); }));
      });
      var cancel = el('button', CSS.ghost, 'Close');
      cancel.onclick = sheet.close;
      box.appendChild(cancel); box.appendChild(helpText());
    });
  }

  function openForm(planId) {
    loadPlans().then(function () {
      var plan = planById(planId);
      if (!plan) { openChooser(); return; }
      requireLogin().then(function (customer) {
        /* After login the customer may have targeted plans / fresh prices. */
        return loadPlans(true).then(function () {
          var fresh = planById(planId) || plan;
          return apiGet('/api/customer/setup')
            .then(function (d) { return (d && (d.setup || d)) || {}; })
            .catch(function () { return {}; })
            .then(function (setup) {
              setup = setup || {};
              try {
                var demo = JSON.parse(sessionStorage.getItem('swiftpos-demo') || 'null');
                if (demo) {
                  if (!setup.shopName && demo.shopName) setup.shopName = demo.shopName;
                  if (!setup.trade && demo.trade) setup.trade = demo.trade;
                }
                if (!setup.trade) setup.trade = localStorage.getItem('swiftpos-trade') || '';
              } catch (e) { /* storage unavailable — form still works */ }
              renderForm(fresh, customer || {}, setup);
            });
        });
      }).catch(function () { /* user cancelled login — nothing charged */ });
    });
  }

  function renderForm(plan, customer, pre) {
    pre = pre || {};
    var sheet = openSheet(), box = sheet.box;
    var isFree = Number(plan.price) === 0; /* targeted ₹0 special plan only */
    var appliedCoupon = '';
    var finalPrice = Number(plan.price);
    var quotePrice = null; /* server quote (credit/discount) — coupon failure must not lose it */

    /* ---- fields (built once, values survive step changes) ---- */
    function mkInput(placeholder, autocomplete, inputMode) {
      var i = el('input', CSS.input);
      i.placeholder = placeholder || '';
      if (autocomplete) i.autocomplete = autocomplete;
      if (inputMode) i.inputMode = inputMode;
      return i;
    }
    function mkSelect(options, blankLabel) {
      var s = el('select', CSS.input);
      if (blankLabel) { var b = el('option', '', blankLabel); b.value = ''; s.appendChild(b); }
      options.forEach(function (o) {
        var opt = el('option', '', o[1]); opt.value = o[0]; s.appendChild(opt);
      });
      return s;
    }
    var shop = mkInput('e.g. Sharma Kirana Store', 'organization');
    shop.value = pre.shopName || customer.shop || '';
    var owner = mkInput('Shop owner name', 'name');
    owner.value = pre.ownerName || customer.name || '';
    var allowedTrades = (Array.isArray(plan.trades) && plan.trades.length)
      ? TRADES.filter(function (t) { return plan.trades.indexOf(t[0]) !== -1; })
      : TRADES;
    if (!allowedTrades.length) allowedTrades = TRADES;
    var trade = mkSelect(allowedTrades);
    trade.value = normTrade(pre.trade || customer.store) || allowedTrades[0][0];
    if (!trade.value) trade.value = allowedTrades[0][0];
    var phone = mkInput('10-digit mobile', 'tel', 'tel');
    phone.value = pre.phone || customer.phone || '';
    var whatsapp = mkInput('WhatsApp number (optional)', 'tel', 'tel');
    whatsapp.value = pre.whatsapp || '';
    var gstin = mkInput('e.g. 07ABCDE1234F1Z5', 'off');
    gstin.value = pre.gstin || customer.customerGstin || '';
    gstin.style.textTransform = 'uppercase';
    var address = mkInput('Shop address (optional)', 'street-address');
    address.value = pre.address || '';
    var city = mkInput('City', 'address-level2');
    city.value = pre.city || '';
    var state = mkSelect(STATES.map(function (s) { return [s, s]; }), 'Select state');
    state.value = pre.state || customer.state || '';
    var pin = mkInput('PIN code', 'postal-code', 'numeric');
    pin.value = pre.pin || '';
    var upi = mkInput('e.g. yourshop@okhdfcbank (optional)', 'off');
    upi.value = pre.upiId || '';
    var printer = mkSelect(PRINTERS);
    printer.value = pre.printerType || 'none';
    if (!printer.value) printer.value = 'none';

    var coupon = mkInput('Enter coupon code');
    coupon.style.flex = '1';

    function field(parent, labelText, input) {
      parent.appendChild(el('label', CSS.label, labelText));
      parent.appendChild(input);
      return input;
    }
    function pair(parent, aLabel, aInput, bLabel, bInput) {
      var row = el('div', CSS.row2);
      var ca = el('div', CSS.col), cb = el('div', CSS.col);
      field(ca, aLabel, aInput); field(cb, bLabel, bInput);
      row.appendChild(ca); row.appendChild(cb); parent.appendChild(row);
    }
    function digitsOf(v) { return String(v || '').replace(/\D/g, '').replace(/^91(?=\d{10}$)/, ''); }

    function validateShop() {
      if (!shop.value.trim()) return { msg: 'Enter your shop name.', focus: shop };
      if (!owner.value.trim()) return { msg: 'Enter the owner name.', focus: owner };
      if (!trade.value) return { msg: 'Choose your shop type (trade).', focus: trade };
      if (digitsOf(phone.value).length !== 10) return { msg: 'Enter a valid 10-digit mobile number.', focus: phone };
      if (whatsapp.value.trim() && digitsOf(whatsapp.value).length !== 10)
        return { msg: 'Enter a valid 10-digit WhatsApp number, or leave it blank.', focus: whatsapp };
      var g = gstin.value.trim().toUpperCase();
      if (g && !/^[0-9]{2}[A-Z]{5}[0-9]{4}[A-Z][1-9A-Z]Z[0-9A-Z]$/.test(g))
        return { msg: 'GSTIN format looks wrong. Check it, or leave it blank.', focus: gstin };
      if (!state.value) return { msg: 'Select your state — it is needed for your ' + docName() + '.', focus: state };
      if (pin.value.trim() && !/^[1-9][0-9]{5}$/.test(pin.value.trim()))
        return { msg: 'PIN code must be 6 digits.', focus: pin };
      var u = upi.value.trim();
      if (u && !/^[\w.\-]{2,}@[a-zA-Z][a-zA-Z0-9.\-]{1,}$/.test(u))
        return { msg: 'UPI ID format looks wrong (example: yourshop@okhdfcbank), or leave it blank.', focus: upi };
      return null;
    }
    function setupObject() {
      var s = {
        shopName: shop.value.trim(), ownerName: owner.value.trim(), trade: trade.value,
        state: state.value, printerType: printer.value,
        phone: digitsOf(phone.value)
      };
      if (gstin.value.trim()) s.gstin = gstin.value.trim().toUpperCase();
      if (address.value.trim()) s.address = address.value.trim();
      if (city.value.trim()) s.city = city.value.trim();
      if (pin.value.trim()) s.pin = pin.value.trim();
      if (upi.value.trim()) s.upiId = upi.value.trim();
      if (whatsapp.value.trim()) s.whatsapp = digitsOf(whatsapp.value);
      return s;
    }

    /* ---- step 1: plan ---- */
    function showPlan() {
      box.innerHTML = '';
      box.appendChild(stepper(1));
      var badge = planBadge(plan);
      if (badge) box.appendChild(el('span', CSS.badge, badge));
      box.appendChild(el('h3', CSS.h, 'Your plan'));
      box.appendChild(el('p', CSS.sub, 'Signed in as ' + (customer.email || 'your account') +
        '. Your licence key and ' + docName() + ' will go to this email and stay in your account.'));
      var summary = el('div', CSS.summary);
      var left = el('div');
      left.appendChild(el('b', 'font-size:16px', plan.name || plan.id));
      if (plan.blurb) left.appendChild(el('div', 'color:#9fb3ad;font-size:12.5px;margin-top:2px', plan.blurb));
      summary.appendChild(left);
      var right = el('div', 'text-align:right');
      right.appendChild(el('div', 'font-size:20px;font-weight:850;color:#2fe6b8', isFree ? '₹0' : inr(plan.price)));
      right.appendChild(el('div', 'color:#9fb3ad;font-size:12px', isFree ? 'special plan — no payment needed' : planSuffix(plan) + (gstRegistered() ? ' · GST included' : '')));
      summary.appendChild(right);
      box.appendChild(summary);
      var facts = [];
      if (plan.devices) facts.push(plan.devices + ' device' + (plan.devices > 1 ? 's' : '') + ' included');
      if (plan.id === 'trial') {
        facts.push('Full access for 5 days · once per account');
        facts.push('When it ends, your data stays visible and exportable');
        facts.push('Upgrade and your remaining days are adjusted');
      } else if (plan.trialDays) facts.push(plan.trialDays + '-day trial included');
      if (Array.isArray(plan.trades) && plan.trades.length)
        facts.push('Shop types included: ' + plan.trades.map(tradeLabel).join(', '));
      if (plan.validTill) facts.push('Offer valid till ' + fmtDate(plan.validTill));
      if (facts.length) {
        var ul = el('ul', 'margin:14px 0 0;padding-left:18px;color:#cfe0d9;font-size:13.5px;line-height:1.7');
        facts.forEach(function (f) { ul.appendChild(el('li', '', f)); });
        box.appendChild(ul);
      }
      box.appendChild(el('p', 'color:#9fb3ad;font-size:13px;line-height:1.55;margin:14px 0 0',
        'Next, tell us about your shop. We use these details to set up your billing, UPI QR and printer, so the app opens ready to use.'));
      var next = el('button', CSS.btn, 'Continue — shop details');
      next.onclick = showShop;
      var change = el('button', CSS.ghost, 'Change plan');
      change.onclick = function () { sheet.close(); openChooser(); };
      var close = el('button', CSS.ghost, 'Close');
      close.onclick = sheet.close;
      box.appendChild(next); box.appendChild(change); box.appendChild(close);
      box.appendChild(helpText());
      box.scrollTop = 0;
    }

    /* ---- step 2: shop details ---- */
    function showShop() {
      box.innerHTML = '';
      box.appendChild(stepper(2));
      box.appendChild(el('h3', CSS.h, 'Shop details'));
      box.appendChild(el('p', CSS.sub, 'These details set up your shop in the app — bill header, GST, UPI QR and printer. You can change them later from your account.'));
      field(box, 'Shop name *', shop);
      field(box, 'Owner name *', owner);
      field(box, 'Shop type (trade) *', trade);
      if (Array.isArray(plan.trades) && plan.trades.length)
        box.appendChild(el('p', 'color:#9fb3ad;font-size:12.5px;margin:6px 0 0',
          'This plan includes: ' + plan.trades.map(tradeLabel).join(', ') + '.'));
      field(box, 'Mobile number *', phone);
      field(box, 'State *', state);
      /* Targeted ₹0 special plan: only the 5 essentials above stay open;
         the rest is optional and collapsed so signup stays light. Paid
         plans keep everything open for the ready-made setup. */
      var optBox = box;
      if (isFree) {
        var det = document.createElement('details');
        det.style.cssText = 'margin-top:16px;border:1px solid rgba(255,255,255,.14);border-radius:13px;padding:12px 14px';
        var sum = document.createElement('summary');
        sum.textContent = 'Optional details (WhatsApp, address, GSTIN, UPI, printer)';
        sum.style.cssText = 'cursor:pointer;font-weight:750;font-size:14px;color:#cfe8de';
        det.appendChild(sum);
        box.appendChild(det);
        optBox = det;
      }
      field(optBox, 'WhatsApp number (optional)', whatsapp);
      field(optBox, 'Shop address', address);
      pair(optBox, 'City', city, 'PIN code', pin);
      field(optBox, 'GSTIN (optional)', gstin);
      field(optBox, 'UPI ID for payments (optional)', upi);
      field(optBox, 'Printer', printer);
      var msg = el('p', CSS.msg);
      var next = el('button', CSS.btn, 'Continue — payment');
      next.onclick = function () {
        var bad = validateShop();
        if (bad) { msg.textContent = bad.msg; bad.focus.focus(); return; }
        showPayment();
      };
      var back = el('button', CSS.ghost, 'Back to plan');
      back.onclick = showPlan;
      box.appendChild(msg); box.appendChild(next); box.appendChild(back);
      box.appendChild(helpText());
      box.scrollTop = 0;
      setTimeout(function () { (shop.value ? phone : shop).focus(); }, 80);
    }

    /* ---- step 3: payment ---- */
    function showPayment() {
      box.innerHTML = '';
      box.appendChild(stepper(3));
      box.appendChild(el('h3', CSS.h, isFree ? 'Confirm and activate' : 'Payment'));
      box.appendChild(el('p', CSS.sub, 'Check everything once. The final amount is confirmed by our server — nothing extra is charged.'));
      var rows = [
        ['Plan', (plan.name || plan.id) + (isFree ? '' : ' · ' + planSuffix(plan))],
        ['Shop', shop.value.trim() + ' (' + tradeLabel(trade.value) + ')'],
        ['Owner', owner.value.trim()],
        ['Mobile', digitsOf(phone.value)],
        ['Email', customer.email || '']
      ];
      var info = el('div', 'border:1px solid rgba(255,255,255,.14);border-radius:13px;padding:6px 15px;background:rgba(255,255,255,.055)');
      rows.forEach(function (r) {
        if (!r[1]) return;
        var row = el('div', 'display:flex;justify-content:space-between;gap:14px;padding:9px 0;border-bottom:1px solid rgba(255,255,255,.05);font-size:14px');
        row.appendChild(el('span', 'color:#9fb3ad', r[0]));
        row.appendChild(el('b', 'text-align:right;word-break:break-word', r[1]));
        info.appendChild(row);
      });
      var totalRow = el('div', 'display:flex;justify-content:space-between;gap:14px;padding:11px 0;font-size:15px');
      totalRow.appendChild(el('span', 'color:#9fb3ad', gstRegistered() ? 'Total (GST included)' : 'Total'));
      var totalEl = el('b', 'color:#2fe6b8;font-size:18px', isFree ? '₹0' : inr(finalPrice));
      totalRow.appendChild(totalEl);
      info.appendChild(totalRow);
      box.appendChild(info);
      var quoteMsg = el('p', 'color:#9fb3ad;font-size:13px;line-height:1.6;margin:12px 0 0');
      if (!isFree) {
        box.appendChild(quoteMsg);
        /* Exact server quote before payment: discount / credit / GST
           breakup (GST lines only when GST-registered). Failure is
           silent — the server still confirms the final amount. */
        api('/api/payment/quote', { plan: plan.id, state: state.value }).then(function (q) {
          var bits = [];
          if (q.discountAmount > 0) bits.push('Plan discount: ' + inr(q.discountAmount) + ' off');
          if (q.upgradeCredit > 0) bits.push('Unused-days credit: ' + inr(q.upgradeCredit));
          if (gstRegistered() && q.gstBreakdown && q.gstBreakdown.taxTotal > 0) {
            var g = q.gstBreakdown;
            bits.push('Taxable value ' + inr(g.taxable) + ' + ' +
              (g.igst > 0 ? 'IGST ' + inr(g.igst)
                : 'CGST ' + inr(g.cgst) + ' + SGST ' + inr(g.sgst)) +
              ' = ' + inr(g.total));
          }
          if (q.finalAmount != null) quotePrice = Number(q.finalAmount);
          if (q.finalAmount != null && !appliedCoupon) {
            finalPrice = Number(q.finalAmount);
            totalEl.textContent = inr(finalPrice);
            payBtn.textContent = payLabel();
          }
          quoteMsg.textContent = bits.join(' · ');
        }).catch(function () { quoteMsg.textContent = 'The final amount is confirmed by our server before payment — nothing extra is charged.'; });
      }

      var couponMsg = el('p', 'color:#9fb3ad;font-size:13px;margin:7px 0 0;min-height:16px');
      if (!isFree) {
        box.appendChild(el('label', CSS.label, 'Coupon code (optional)'));
        var couponRow = el('div', 'display:flex;gap:8px');
        var couponBtn = el('button', 'background:rgba(255,255,255,.055);color:#2fe6b8;border:1px solid rgba(255,255,255,.16);border-radius:11px;padding:0 18px;font-size:14.5px;font-weight:750;cursor:pointer;font-family:inherit', 'Apply');
        couponRow.appendChild(coupon); couponRow.appendChild(couponBtn);
        box.appendChild(couponRow);
        box.appendChild(couponMsg);
        coupon.addEventListener('input', function () {
          if (!appliedCoupon) return;
          appliedCoupon = '';
          finalPrice = quotePrice != null ? quotePrice : Number(plan.price);
          totalEl.textContent = inr(finalPrice);
          payBtn.textContent = payLabel();
          couponMsg.style.color = '#9fb3ad';
          couponMsg.textContent = 'Coupon changed — tap Apply to check the new code.';
        });
        couponBtn.onclick = function () {
          var code = coupon.value.trim();
          if (!code) { couponMsg.textContent = 'Enter a coupon code first.'; return; }
          couponBtn.disabled = true; couponMsg.textContent = 'Checking coupon...';
          api('/api/payment/coupon/validate', { code: code, plan: plan.id }).then(function (d) {
            appliedCoupon = d.code || code;
            couponMsg.style.color = '#2fe6b8';
            couponMsg.textContent = 'Coupon applied — you save ' + inr(d.discount) + '.';
            if (d.finalPrice != null) { finalPrice = Number(d.finalPrice); totalEl.textContent = inr(finalPrice); }
            payBtn.textContent = payLabel();
          }).catch(function (e) {
            appliedCoupon = ''; finalPrice = quotePrice != null ? quotePrice : Number(plan.price);
            couponMsg.style.color = '#ffb4a2';
            couponMsg.textContent = e.message;
            totalEl.textContent = inr(finalPrice);
            payBtn.textContent = payLabel();
          }).then(function () { couponBtn.disabled = false; });
        };
      }

      var msg = el('p', CSS.msg); msg.setAttribute('aria-live', 'polite');
      function payLabel() { return isFree ? 'Activate this plan' : 'Pay ' + inr(finalPrice) + ' securely'; }
      var payBtn = el('button', CSS.btn, payLabel());
      var back = el('button', CSS.ghost, 'Back to shop details');
      back.onclick = showShop;
      /* T&C tick: tick kiye bina payment button band, server bhi rokta hai. */
      var consent = consentBox(function (ticked) {
        payBtn.disabled = !ticked;
        payBtn.style.opacity = ticked ? '1' : '.45';
        payBtn.style.filter = ticked ? '' : 'grayscale(.4)';
        if (ticked) msg.textContent = '';
      });
      payBtn.disabled = true;
      payBtn.style.opacity = '.45';
      payBtn.style.filter = 'grayscale(.4)';
      termsVersion(); /* version pehle se la lo, payment par intezaar nahi */
      box.appendChild(consent.node);
      box.appendChild(msg); box.appendChild(payBtn); box.appendChild(back);
      box.appendChild(helpText());
      box.scrollTop = 0;

      payBtn.onclick = function () {
        if (!consent.ticked()) {
          msg.textContent = 'Please tick the Terms & Conditions box first — payment needs your agreement.';
          consent.node.scrollIntoView({ behavior: 'smooth', block: 'center' });
          return;
        }
        var bad = validateShop();
        if (bad) { showShop(); return; }
        var setup = setupObject();
        var details = {
          plan: plan.id, shop: setup.shopName, owner: setup.ownerName,
          phone: setup.phone, store: setup.trade, email: customer.email || '',
          setup: setup
        };
        if (setup.state) details.state = setup.state;
        if (setup.gstin) details.customerGstin = setup.gstin;
        var code = appliedCoupon; /* only a validated coupon is sent */
        if (code && !isFree) details.couponCode = code;
        payBtn.disabled = true; payBtn.textContent = 'Creating order...'; msg.textContent = '';
        termsVersion().then(function (ver) {
          details.termsAccepted = true;
          details.termsVersion = ver;
          return api('/api/payment/order', details);
        }).then(function (order) {
          return payOrderInSheet(sheet, order, details);
        }).catch(function (e) {
          payBtn.disabled = !consent.ticked();
          payBtn.textContent = payLabel();
          if (e.message === 'cancelled') {
            msg.textContent = 'Payment closed — nothing was charged.';
            return;
          }
          msg.textContent = e.reason === 'login_required'
            ? 'Please log in first — then payment can continue.'
            : 'Order could not be created: ' + e.message + ' Nothing was charged.';
          if (e.reason === 'login_required') {
            sheet.close();
            requireLogin().then(function (c) { renderForm(plan, c || {}, setup); }).catch(function () {});
          }
        });
      };
    }

    showPlan();
  }

  /* Payment: server-approved ₹0 targeted order (mode 'free') / test /
     Razorpay / Cashfree — the server order response
     names the gateway (gateway + mode fields); this opens that gateway's
     checkout only. Account renew/upgrade reuse this same path. */
  function payOrder(order, ctx) {
    var sheet = openSheet();
    return payOrderInSheet(sheet, order, ctx || {});
  }
  function payOrderInSheet(sheet, order, details) {
    if (order.mode === 'free') { showSuccess(sheet, order, details); return Promise.resolve(order); }
    if (order.mode === 'test') return showTestCheckout(sheet, order, details);
    /* Gateway window open = sheet locked, so a stray tap/Esc cannot
       strand a payment mid-flight. Success unlocks in showSuccess. */
    if (sheet.setLocked) sheet.setLocked(true);
    var run = (order.gateway === 'cashfree' || order.mode === 'cashfree')
      ? loadCashfree().then(function () { return openCashfree(sheet, order, details); })
      : loadCheckout().then(function () { return openRazorpay(sheet, order, details); });
    return run.catch(function (e) {
      if (sheet.setLocked) sheet.setLocked(false);
      throw e;
    });
  }

  function showTestCheckout(sheet, order, details) {
    return new Promise(function (resolve, reject) {
      var box = sheet.box;
      box.innerHTML = '';
      box.appendChild(testBadge('TEST MODE'));
      box.appendChild(el('h3', CSS.h, 'This is a test checkout'));
      box.appendChild(el('p', CSS.sub, 'Test mode is on — this is not a real payment and no money will be taken from your bank or UPI. Press the button to get a test licence key.'));
      var summary = el('div', CSS.summary);
      var left = el('div');
      left.appendChild(el('b', 'font-size:15.5px', order.planLabel || details.plan || 'SwiftPOS plan'));
      left.appendChild(el('div', 'color:#9fb3ad;font-size:12.5px;margin-top:2px', (details.shop || '') + (details.email ? ' · ' + details.email : '')));
      summary.appendChild(left);
      var right = el('div', 'text-align:right');
      right.appendChild(el('div', 'font-size:19px;font-weight:850;color:#ffcf8a', inr((order.amount || 0) / 100)));
      right.appendChild(el('div', 'color:#9fb3ad;font-size:12px', 'test amount — not charged'));
      summary.appendChild(right);
      box.appendChild(summary);
      var msg = el('p', CSS.msg);
      var payBtn = el('button', CSS.btn, 'Complete test payment (no charge)');
      var cancel = el('button', CSS.ghost, 'Cancel');
      box.appendChild(msg); box.appendChild(payBtn); box.appendChild(cancel); box.appendChild(helpText());
      cancel.onclick = function () { sheet.close(); reject(new Error('cancelled')); };
      payBtn.onclick = function () {
        payBtn.disabled = true; payBtn.textContent = 'Processing test payment...'; msg.textContent = '';
        api('/api/payment/test-pay', { orderId: order.orderId }).then(function (res) {
          showSuccess(sheet, res, details); resolve(res);
        }).catch(function (e) {
          payBtn.disabled = false; payBtn.textContent = 'Try test payment again';
          msg.textContent = 'Test payment failed: ' + e.message;
        });
      };
    });
  }

  var checkoutPromise = null;
  function loadCheckout() {
    if (window.Razorpay) return Promise.resolve();
    if (!checkoutPromise) checkoutPromise = new Promise(function (resolve, reject) {
      var s = document.createElement('script');
      s.src = 'https://checkout.razorpay.com/v1/checkout.js';
      s.onload = resolve;
      s.onerror = function () { checkoutPromise = null; reject(new Error('Payment window could not load. Check your internet and try again.')); };
      document.head.appendChild(s);
    });
    return checkoutPromise;
  }
  /* Cashfree JS SDK loads only when a Cashfree order actually arrives —
     Razorpay / ₹0-targeted / test shoppers never pay its page weight. */
  var cashfreePromise = null;
  function loadCashfree() {
    if (window.Cashfree) return Promise.resolve();
    if (!cashfreePromise) cashfreePromise = new Promise(function (resolve, reject) {
      var s = document.createElement('script');
      s.src = 'https://sdk.cashfree.com/js/v3/cashfree.js';
      s.onload = resolve;
      s.onerror = function () { cashfreePromise = null; reject(new Error('Payment window could not load. Check your internet and try again.')); };
      document.head.appendChild(s);
    });
    return cashfreePromise;
  }
  function openCashfree(sheet, order, details) {
    return new Promise(function (resolve, reject) {
      if (!order.paymentSessionId) {
        reject(new Error('Payment could not start — the server did not return a payment session. Nothing was charged.'));
        return;
      }
      var cashfree;
      try {
        cashfree = window.Cashfree({ mode: order.environment === 'test' ? 'sandbox' : 'production' });
      } catch (e) {
        reject(new Error('Payment window could not start. Nothing was charged — please try again.'));
        return;
      }
      cashfree.checkout({ paymentSessionId: order.paymentSessionId, redirectTarget: '_modal' })
        .then(function (result) {
          if (result && result.error) {
            var m = String(result.error.message || '');
            if (/closed|cancel/i.test(m)) { reject(new Error('cancelled')); return; }
            reject(new Error('Payment failed' + (m ? ': ' + m : '') + '. Nothing was charged — please try again.'));
            return;
          }
          /* Cashfree has no checkout signature: the server re-fetches the
             payment from Cashfree and only then trusts amount + status. */
          api('/api/payment/verify', { gateway: 'cashfree', orderId: order.orderId }).then(function (res) {
            showSuccess(sheet, res, details); resolve(res);
          }).catch(function (e) {
            reject(new Error('If money was deducted, do not pay again — your licence key will be emailed to ' +
              (details.email || 'your account email') + ' and saved in your account. Verification error: ' + e.message));
          });
        })
        .catch(function () {
          reject(new Error('Payment window closed or failed. Nothing was charged — please try again.'));
        });
    });
  }
  function openRazorpay(sheet, order, details) {
    return new Promise(function (resolve, reject) {
      var rzp = new window.Razorpay({
        key: order.keyId, amount: order.amount, currency: order.currency || 'INR',
        order_id: order.orderId, name: 'SwiftPOS',
        description: order.planLabel || 'SwiftPOS licence',
        prefill: { name: details.owner || '', contact: details.phone || '', email: details.email || '' },
        theme: { color: '#12b98a' },
        handler: function (resp) {
          api('/api/payment/verify', resp).then(function (res) {
            showSuccess(sheet, res, details); resolve(res);
          }).catch(function (e) {
            reject(new Error('If money was deducted, do not pay again — your licence key will be emailed to ' +
              (details.email || 'your account email') + ' and saved in your account. Verification error: ' + e.message));
          });
        },
        modal: { ondismiss: function () { reject(new Error('cancelled')); } }
      });
      rzp.on('payment.failed', function (resp) {
        reject(new Error('Payment failed' +
          (resp && resp.error && resp.error.description ? ': ' + resp.error.description : '') +
          '. Nothing was charged — please try again.'));
      });
      rzp.open();
    });
  }

  function showSuccess(sheet, res, details) {
    if (sheet.setLocked) sheet.setLocked(false);
    var box = sheet.box;
    box.innerHTML = '';
    if (res.mode === 'test') box.appendChild(testBadge('TEST MODE — no real money charged'));
    box.appendChild(el('h3', CSS.h, res.mode === 'test'
      ? (res.key ? 'Test licence created' : 'Test payment complete')
      : res.mode === 'free' ? 'Plan activated — thank you'
      : 'Payment successful — thank you'));
    box.appendChild(el('p', CSS.sub, res.activationLink
      ? 'Open the activation link on your shop device and the licence activates automatically — no setup screen. Your key is also below and saved in your account.'
      : res.key
        ? 'This is your licence key. Keep it safe — enter it in the app to open your shop. It is also saved in your account.'
        : 'Your payment is confirmed. The details and ' + docName() + ' are saved in your account.'));
    if (res.key) {
      box.appendChild(el('div', 'background:rgba(4,12,24,.78);border:1.5px dashed #00e68c;border-radius:14px;padding:17px 13px;text-align:center;font-family:"JetBrains Mono",ui-monospace,monospace;font-size:19px;font-weight:850;letter-spacing:1.2px;word-break:break-all', res.key));
    }
    var rows = [];
    if (res.planLabel) rows.push(['Plan', res.planLabel]);
    if (res.invoiceNo) rows.push([docName(true) + ' number', res.invoiceNo]);
    if (res.expiresAt) {
      var d = new Date(res.expiresAt);
      rows.push(['Valid till', isNaN(d) ? String(res.expiresAt)
        : d.toLocaleDateString('en-IN', { day: 'numeric', month: 'long', year: 'numeric' })]);
    } else if (res.key) rows.push(['Valid till', 'Lifetime — never expires']);
    if (rows.length) {
      var info = el('div', 'margin-top:15px;border:1px solid rgba(255,255,255,.14);border-radius:13px;padding:6px 15px');
      rows.forEach(function (r) {
        var row = el('div', 'display:flex;justify-content:space-between;gap:14px;padding:9px 0;border-bottom:1px solid rgba(255,255,255,.05);font-size:14px');
        row.appendChild(el('span', 'color:#9fb3ad', r[0]));
        row.appendChild(el('b', 'text-align:right', r[1]));
        info.appendChild(row);
      });
      info.lastChild.style.borderBottom = '0';
      box.appendChild(info);
    }
    var mail = String(res.mailStatus || '').toLowerCase();
    var mailLine = mail === 'sent'
      ? docName(true) + ' and licence key have been emailed to ' + (details.email || 'your account email') + ' — check your inbox (and spam folder).'
      : (mail === 'pending' || mail === 'queued')
        ? docName(true) + ' and licence key are queued for email to ' + (details.email || 'your account email') + ' and will arrive shortly. The key above works right away.'
        : 'The ' + docName() + ' email has not gone out yet — your key and document number above are saved in your account. Write to ' + supportEmail() + ' if you need it resent.';
    box.appendChild(el('p', 'color:#9fb3ad;font-size:13.5px;line-height:1.6;margin:15px 0 0', mailLine));

    if (res.activationLink) {
      var actBtn = el('a', CSS.btn + ';display:block;text-align:center;text-decoration:none;box-sizing:border-box', 'Activate on this device');
      actBtn.href = res.activationLink;
      box.appendChild(actBtn);
    }
    if (res.key) {
      var copyBtn = el('button', CSS.ghost, 'Copy licence key');
      copyBtn.onclick = function () {
        if (navigator.clipboard) navigator.clipboard.writeText(res.key).then(function () {
          copyBtn.textContent = 'Copied';
        }, function () { copyBtn.textContent = 'Copy failed — note the key down'; });
      };
      box.appendChild(copyBtn);
    }
    var accountBtn = el('a', CSS.ghost + ';display:block;text-align:center;text-decoration:none;box-sizing:border-box', 'Go to my account');
    accountBtn.href = './account.html';
    box.appendChild(accountBtn);
    var done = el('button', CSS.ghost, 'Close');
    done.onclick = sheet.close;
    box.appendChild(done);
  }

  /* Landing pricing: after login, targeted plans appear as extra cards with
     a clear badge. Logged out, only the public cards in the HTML show, and
     another customer's private plan never appears here. */
  function injectTargetedCards() {
    var grid = document.querySelector('.merge-plans');
    if (!grid || !account()) return;
    /* Cookie-only sessions (Google login) have no stored token: probe once. */
    var ready = account().isLoggedIn() ? Promise.resolve()
      : account().me().then(function () { account().updateNav(); }).catch(function () { /* logged out or offline — public cards only */ });
    ready.then(function () { return loadPlans(true); }).then(function () {
      plans().forEach(function (p) {
        if (!isTargeted(p)) return;
        if (grid.querySelector('[data-buy-plan="' + p.id + '"]')) return;
        var card = el('div', 'border-color:#2fe6b8');
        card.className = 'merge-plan';
        var tag = el('span', '', planBadge(p) || 'Special plan for you');
        tag.className = 'merge-plan-tag';
        tag.style.background = '#0ea47e';
        card.appendChild(tag);
        card.appendChild(el('h3', '', p.name || p.id));
        var price = el('div', '', Number(p.price) === 0 ? '₹0' : inr(p.price));
        price.className = 'merge-price';
        if (Number(p.price) > 0) price.appendChild(el('small', '', planSuffix(p)));
        card.appendChild(price);
        card.appendChild(el('p', '', p.blurb ||
          (p.validTill ? 'Offer valid till ' + fmtDate(p.validTill) : 'A plan made for your shop.')));
        var cta = el('a', '', Number(p.price) === 0 ? 'Activate this plan' : 'Buy this plan');
        cta.className = 'merge-cta';
        cta.href = '#pricing';
        cta.setAttribute('data-buy-plan', p.id);
        card.appendChild(cta);
        grid.appendChild(card);
      });
      bind();
    });
  }

  function bind() {
    document.querySelectorAll('[data-buy-plan]').forEach(function (a) {
      if (a.dataset.buyBound) return;
      a.dataset.buyBound = '1';
      a.addEventListener('click', function (e) { e.preventDefault(); openForm(a.getAttribute('data-buy-plan')); });
    });
    document.querySelectorAll('[data-buy-chooser]').forEach(function (a) {
      if (a.dataset.buyBound) return;
      a.dataset.buyBound = '1';
      a.addEventListener('click', function (e) { e.preventDefault(); openChooser(); });
    });
  }
  function init() { bind(); injectTargetedCards(); }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
  else init();
  window.SwiftPOS = window.SwiftPOS || {};
  window.SwiftPOS.buy = {
    openChooser: openChooser, openForm: openForm, payOrder: payOrder, API: API,
    openLegal: openLegal, consentBox: consentBox, termsVersion: termsVersion,
    loadPlans: loadPlans, plans: plans, isTargeted: isTargeted, planBadge: planBadge,
    TRADES: TRADES, PRINTERS: PRINTERS, STATES: STATES, tradeLabel: tradeLabel
  };
})();
