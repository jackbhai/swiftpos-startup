/* SwiftPOS buy flow — signup-first checkout against the licence server
   (admin.swiftpos.cv). Amount is ALWAYS decided by the server; the browser
   never sends a price. Buying requires a customer account (account.js);
   the licence key + tax invoice go to the account email. */
(function () {
  'use strict';
  var API = 'https://admin.swiftpos.cv';
  var SUPPORT_EMAIL = 'support@swiftpos.cv';

  var FALLBACK_PLANS = [
    { id: 'pro_month', name: 'Pro — Monthly', price: 499, durationDays: 30, devices: 3, active: true, blurb: '3 devices · cloud sync + AI assistant' },
    { id: 'pro_year', name: 'Pro — Yearly', price: 3999, durationDays: 365, devices: 3, active: true, blurb: '3 devices · save more than 2 months' },
    { id: 'lifetime', name: 'Lifetime', price: 14999, durationDays: null, devices: 3, active: true, blurb: '3 devices · never renew again' }
  ];
  var STORES = [
    ['kirana', 'Kirana / General Store'], ['rms', 'Restaurant / Dhaba'], ['pharmacy', 'Medical / Pharmacy'],
    ['fashion', 'Clothing / Fashion'], ['electronics', 'Electronics'], ['salon', 'Salon'],
    ['hardware', 'Hardware'], ['bakery', 'Bakery'], ['sweets', 'Sweets'],
    ['cafe', 'Cafe'], ['garage', 'Garage / Auto'], ['other', 'Other']
  ];
  var STATES = ['Andhra Pradesh', 'Arunachal Pradesh', 'Assam', 'Bihar', 'Chhattisgarh', 'Delhi', 'Goa',
    'Gujarat', 'Haryana', 'Himachal Pradesh', 'Jammu and Kashmir', 'Jharkhand', 'Karnataka', 'Kerala',
    'Madhya Pradesh', 'Maharashtra', 'Manipur', 'Meghalaya', 'Mizoram', 'Nagaland', 'Odisha', 'Punjab',
    'Rajasthan', 'Sikkim', 'Tamil Nadu', 'Telangana', 'Tripura', 'Uttar Pradesh', 'Uttarakhand',
    'West Bengal', 'Andaman and Nicobar Islands', 'Chandigarh', 'Dadra and Nagar Haveli and Daman and Diu',
    'Ladakh', 'Lakshadweep', 'Puducherry'];

  function plans() {
    var p = window.SwiftPOS && window.SwiftPOS.plans;
    var list = (Array.isArray(p) && p.length) ? p : FALLBACK_PLANS;
    return list.filter(function (x) { return x && x.id && x.active !== false && Number(x.price) > 0; });
  }
  function planById(id) {
    var list = plans();
    for (var i = 0; i < list.length; i++) if (list[i].id === id) return list[i];
    return null;
  }
  function inr(n) { return '₹' + Number(n).toLocaleString('en-IN'); }
  function planSuffix(p) {
    if (!p || p.durationDays == null) return 'one-time · Lifetime';
    if (p.durationDays >= 300) return '/year';
    if (p.durationDays >= 25 && p.durationDays <= 40) return '/month';
    return 'for ' + p.durationDays + ' days';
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
    msg: 'color:#ffb4a2;font-size:13.5px;min-height:18px;margin:10px 0 0;line-height:1.5',
    summary: 'background:#101613;border:1px solid #22302b;border-radius:13px;padding:14px 15px;display:flex;justify-content:space-between;align-items:center;gap:12px'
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
  function helpText() {
    return el('p', 'color:#7e948c;font-size:12.5px;text-align:center;margin:13px 0 0;line-height:1.55',
      'Need help? Write to ' + SUPPORT_EMAIL + ' and we will reply.');
  }
  function testBadge(text) {
    return el('div', 'display:inline-block;background:rgba(255,180,84,.16);border:1px solid #ffb454;color:#ffcf8a;font-weight:850;font-size:12.5px;letter-spacing:.06em;padding:5px 12px;border-radius:99px;margin-bottom:13px', text);
  }

  /* Signup-first gate: resolves with the customer, rejects if cancelled. */
  function requireLogin() {
    var acc = account();
    if (!acc) return Promise.reject(new Error('Account system could not load. Refresh the page and try again.'));
    return acc.me().catch(function () {
      return acc.openAuth({
        mode: 'signup',
        title: 'Create your free account first',
        subtitle: 'Buying needs a SwiftPOS account so your licence key, tax invoice and subscription stay safe and recoverable. It takes under a minute.'
      });
    });
  }

  function openChooser() {
    var sheet = openSheet(), box = sheet.box;
    box.appendChild(el('h3', CSS.h, 'Choose your plan'));
    box.appendChild(el('p', CSS.sub, 'Pick a plan, create your free account, and your licence key arrives instantly after payment. The tax invoice is emailed and saved in your account.'));
    plans().forEach(function (p) {
      var card = el('button', 'width:100%;text-align:left;background:#101613;color:#eef3f0;border:1px solid #26332f;border-radius:14px;padding:15px;margin:0 0 10px;cursor:pointer;font-family:inherit');
      var top = el('div', 'display:flex;justify-content:space-between;align-items:baseline;gap:10px');
      top.appendChild(el('b', 'font-size:16px', p.name || p.id));
      var price = el('span', 'font-size:17px;font-weight:850;color:#2fe6b8', inr(p.price));
      price.appendChild(el('small', 'font-size:12px;color:#9fb3ad;font-weight:600', ' ' + planSuffix(p)));
      top.appendChild(price); card.appendChild(top);
      if (p.blurb) card.appendChild(el('div', 'color:#9fb3ad;font-size:13px;margin-top:4px', p.blurb));
      card.onclick = function () { sheet.close(); openForm(p.id); };
      box.appendChild(card);
    });
    var cancel = el('button', CSS.ghost, 'Close');
    cancel.onclick = sheet.close;
    box.appendChild(cancel); box.appendChild(helpText());
  }

  function openForm(planId) {
    var plan = planById(planId);
    if (!plan) { openChooser(); return; }
    requireLogin().then(function (customer) { renderForm(plan, customer || {}); })
      .catch(function () { /* user cancelled login — nothing charged */ });
  }

  function renderForm(plan, customer) {
    var sheet = openSheet(), box = sheet.box;
    box.appendChild(el('h3', CSS.h, 'Almost done — confirm your shop details'));
    box.appendChild(el('p', CSS.sub, 'Signed in as ' + (customer.email || 'your account') +
      '. Your licence key and tax invoice will go to this email and stay in your account.'));

    var summary = el('div', CSS.summary);
    var sLeft = el('div');
    sLeft.appendChild(el('b', 'font-size:15.5px', plan.name || plan.id));
    if (plan.blurb) sLeft.appendChild(el('div', 'color:#9fb3ad;font-size:12.5px;margin-top:2px', plan.blurb));
    summary.appendChild(sLeft);
    var sRight = el('div', 'text-align:right');
    var priceEl = el('div', 'font-size:19px;font-weight:850;color:#2fe6b8', inr(plan.price));
    sRight.appendChild(priceEl);
    sRight.appendChild(el('div', 'color:#9fb3ad;font-size:12px', planSuffix(plan) + ' · GST included'));
    summary.appendChild(sRight);
    box.appendChild(summary);

    function field(labelText, input) {
      box.appendChild(el('label', CSS.label, labelText));
      box.appendChild(input);
      return input;
    }
    var shop = field('Shop name *', el('input', CSS.input));
    shop.placeholder = 'e.g. Sharma Kirana Store'; shop.autocomplete = 'organization';
    shop.value = customer.shop || '';
    var owner = field('Owner name *', el('input', CSS.input));
    owner.placeholder = 'Shop owner name'; owner.autocomplete = 'name';
    owner.value = customer.name || '';
    var phone = field('Mobile number *', el('input', CSS.input));
    phone.placeholder = '10-digit mobile'; phone.inputMode = 'tel'; phone.autocomplete = 'tel';
    phone.value = customer.phone || '';
    var store = field('Shop type', el('select', CSS.input));
    STORES.forEach(function (s) { var o = el('option', '', s[1]); o.value = s[0]; store.appendChild(o); });
    if (customer.store) store.value = customer.store;
    var state = field('State (for GST invoice)', el('select', CSS.input));
    var blank = el('option', '', 'Select state'); blank.value = ''; state.appendChild(blank);
    STATES.forEach(function (s) { var o = el('option', '', s); o.value = s; state.appendChild(o); });
    if (customer.state) state.value = customer.state;
    var gstin = field('GSTIN (optional, for tax invoice)', el('input', CSS.input));
    gstin.placeholder = 'e.g. 07ABCDE1234F1Z5'; gstin.autocomplete = 'off';
    gstin.value = customer.customerGstin || '';

    box.appendChild(el('label', CSS.label, 'Coupon code (optional)'));
    var couponRow = el('div', 'display:flex;gap:8px');
    var coupon = el('input', CSS.input); coupon.placeholder = 'Enter coupon code'; coupon.style.flex = '1';
    var couponBtn = el('button', 'background:#101613;color:#2fe6b8;border:1px solid #26332f;border-radius:11px;padding:0 18px;font-size:14.5px;font-weight:750;cursor:pointer;font-family:inherit', 'Apply');
    couponRow.appendChild(coupon); couponRow.appendChild(couponBtn);
    box.appendChild(couponRow);
    var couponMsg = el('p', 'color:#9fb3ad;font-size:13px;margin:7px 0 0;min-height:16px');
    box.appendChild(couponMsg);
    var appliedCoupon = '';

    var msg = el('p', CSS.msg);
    var payBtn = el('button', CSS.btn, 'Pay ' + inr(plan.price) + ' securely');
    couponBtn.onclick = function () {
      var code = coupon.value.trim();
      if (!code) { couponMsg.textContent = 'Enter a coupon code first.'; return; }
      couponBtn.disabled = true; couponMsg.textContent = 'Checking coupon...';
      api('/api/payment/coupon/validate', { code: code, plan: plan.id }).then(function (d) {
        appliedCoupon = d.code || code;
        couponMsg.style.color = '#2fe6b8';
        couponMsg.textContent = 'Coupon applied — you save ' + inr(d.discount) + '.';
        if (d.finalPrice != null) priceEl.textContent = inr(d.finalPrice);
        payBtn.textContent = 'Pay ' + inr(d.finalPrice != null ? d.finalPrice : plan.price) + ' securely';
      }).catch(function (e) {
        appliedCoupon = '';
        couponMsg.style.color = '#ffb4a2';
        couponMsg.textContent = e.message;
        priceEl.textContent = inr(plan.price);
      }).then(function () { couponBtn.disabled = false; });
    };

    var cancel = el('button', CSS.ghost, 'Close');
    var legal = el('p', 'color:#7e948c;font-size:12px;text-align:center;margin:12px 0 0;line-height:1.6');
    legal.innerHTML = 'By paying you agree to our <a href="https://admin.swiftpos.cv/terms" style="color:#9fb3ad">Terms</a>, ' +
      '<a href="https://admin.swiftpos.cv/privacy" style="color:#9fb3ad">Privacy Policy</a> and ' +
      '<a href="https://admin.swiftpos.cv/refund" style="color:#9fb3ad">Refund Policy</a>.';
    box.appendChild(msg); box.appendChild(payBtn); box.appendChild(cancel);
    box.appendChild(legal); box.appendChild(helpText());
    cancel.onclick = sheet.close;
    setTimeout(function () { (shop.value ? phone : shop).focus(); }, 80);

    payBtn.onclick = function () {
      var digits = phone.value.replace(/\D/g, '').replace(/^91(?=\d{10}$)/, '');
      if (!shop.value.trim()) { msg.textContent = 'Enter your shop name.'; shop.focus(); return; }
      if (!owner.value.trim()) { msg.textContent = 'Enter the owner name.'; owner.focus(); return; }
      if (digits.length !== 10) { msg.textContent = 'Enter a valid 10-digit mobile number.'; phone.focus(); return; }
      var details = {
        plan: plan.id, shop: shop.value.trim(), owner: owner.value.trim(),
        phone: digits, store: store.value, email: customer.email || ''
      };
      if (state.value) details.state = state.value;
      if (gstin.value.trim()) details.customerGstin = gstin.value.trim().toUpperCase();
      var code = appliedCoupon || coupon.value.trim();
      if (code) details.couponCode = code;
      payBtn.disabled = true; payBtn.textContent = 'Creating order...'; msg.textContent = '';
      api('/api/payment/order', details).then(function (order) {
        return payOrderInSheet(sheet, order, details);
      }).catch(function (e) {
        if (e.message === 'cancelled') {
          payBtn.disabled = false; payBtn.textContent = 'Pay ' + inr(plan.price) + ' securely';
          msg.textContent = 'Payment closed — nothing was charged.';
          return;
        }
        payBtn.disabled = false;
        payBtn.textContent = 'Try again — ' + inr(plan.price);
        msg.textContent = e.reason === 'login_required'
          ? 'Please log in first — then payment can continue.'
          : 'Order could not be created: ' + e.message + ' Nothing was charged.';
        if (e.reason === 'login_required') {
          sheet.close();
          requireLogin().then(function (c) { renderForm(plan, c || {}); }).catch(function () {});
        }
      });
    };
  }

  /* Payment: free / test / Razorpay. Resolves with the result. */
  function payOrder(order, ctx) {
    var sheet = openSheet();
    return payOrderInSheet(sheet, order, ctx || {});
  }
  function payOrderInSheet(sheet, order, details) {
    if (order.mode === 'free') { showSuccess(sheet, order, details); return Promise.resolve(order); }
    if (order.mode === 'test') return showTestCheckout(sheet, order, details);
    return loadCheckout().then(function () { return openRazorpay(sheet, order, details); });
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
    var box = sheet.box;
    box.innerHTML = '';
    if (res.mode === 'test') box.appendChild(testBadge('TEST MODE — no real money charged'));
    box.appendChild(el('h3', CSS.h, res.mode === 'test' ? 'Test licence created' : 'Payment successful — thank you'));
    box.appendChild(el('p', CSS.sub, res.activationLink
      ? 'Open the activation link on your shop device and the licence activates automatically — no setup screen. Your key is also below and saved in your account.'
      : 'This is your licence key. Keep it safe — enter it in the app to open your shop. It is also saved in your account.'));
    if (res.key) {
      box.appendChild(el('div', 'background:#101613;border:1.5px dashed #22d3a5;border-radius:13px;padding:17px 13px;text-align:center;font-size:19px;font-weight:850;letter-spacing:1px;word-break:break-all', res.key));
    }
    var rows = [];
    if (res.planLabel) rows.push(['Plan', res.planLabel]);
    if (res.invoiceNo) rows.push(['Invoice number', res.invoiceNo]);
    if (res.expiresAt) {
      var d = new Date(res.expiresAt);
      rows.push(['Valid till', isNaN(d) ? String(res.expiresAt)
        : d.toLocaleDateString('en-IN', { day: 'numeric', month: 'long', year: 'numeric' })]);
    } else if (res.key) rows.push(['Valid till', 'Lifetime — never expires']);
    if (rows.length) {
      var info = el('div', 'margin-top:15px;border:1px solid #22302b;border-radius:13px;padding:6px 15px');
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
      ? 'Invoice and licence key have been emailed to ' + (details.email || 'your account email') + ' — check your inbox (and spam folder).'
      : (mail === 'pending' || mail === 'queued')
        ? 'Invoice and licence key are queued for email to ' + (details.email || 'your account email') + ' and will arrive shortly. The key above works right away.'
        : 'The invoice email has not gone out yet — your key and invoice number above are saved in your account. Write to ' + SUPPORT_EMAIL + ' if you need the invoice resent.';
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
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', bind);
  else bind();
  window.SwiftPOS = window.SwiftPOS || {};
  window.SwiftPOS.buy = { openChooser: openChooser, openForm: openForm, payOrder: payOrder, API: API };
})();
