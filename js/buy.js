/* SwiftPOS buy flow — licence server se payment (Razorpay ya TEST MODE).
   Amount HAMESHA server decide karta hai — browser se price kabhi nahi jati.
   Buy ka koi mail wala raasta nahi hai: dikkat aaye to retry, ya madad ke liye
   support email sirf padhne ke liye dikhta hai. */
(function () {
  'use strict';
  var LICENCE_API = 'https://swiftpos-api.omni-jackbhai.workers.dev';
  var SUPPORT_EMAIL = 'hello@swiftpos.cv';

  var FALLBACK_PLANS = [
    { id: 'pro_month', name: 'Pro — Monthly', price: 499, durationDays: 30, devices: 3, active: true, blurb: '3 devices · cloud sync + AI assistant' },
    { id: 'pro_year', name: 'Pro — Yearly', price: 3999, durationDays: 365, devices: 3, active: true, blurb: '3 devices · 2 mahine se zyada bachat' },
    { id: 'lifetime', name: 'Lifetime', price: 14999, durationDays: null, devices: 3, active: true, blurb: '3 devices · kabhi renewal nahi' }
  ];
  var STORES = [
    ['kirana', 'Kirana / General Store'], ['rms', 'Restaurant / Dhaba'], ['pharmacy', 'Medical / Pharmacy'],
    ['fashion', 'Kapde / Fashion'], ['electronics', 'Electronics'], ['salon', 'Salon'],
    ['hardware', 'Hardware'], ['bakery', 'Bakery'], ['sweets', 'Mithaas / Sweets'],
    ['cafe', 'Cafe'], ['garage', 'Garage / Auto'], ['other', 'Kuch aur']
  ];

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
    if (!p || p.durationDays == null) return 'ek baar · Lifetime';
    if (p.durationDays >= 300) return '/saal';
    if (p.durationDays >= 25 && p.durationDays <= 40) return '/mahina';
    return p.durationDays + ' din ke liye';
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
    box.setAttribute('role', 'dialog');
    box.setAttribute('aria-modal', 'true');
    back.appendChild(box);
    document.body.appendChild(back);
    document.body.style.overflow = 'hidden';
    function close() { back.remove(); document.body.style.overflow = ''; }
    back.addEventListener('click', function (e) { if (e.target === back) close(); });
    return { back: back, box: box, close: close };
  }
  function helpText() {
    return el('p', 'color:#7e948c;font-size:12.5px;text-align:center;margin:13px 0 0;line-height:1.55',
      'Madad chahiye to ' + SUPPORT_EMAIL + ' par likho — hum jawab denge.');
  }
  function api(path, body) {
    return fetch(LICENCE_API + path, {
      method: 'POST', headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(body)
    }).then(function (r) {
      return r.json().catch(function () { return {}; }).then(function (d) {
        if (!r.ok) throw new Error(d.error || d.message || ('Server error (' + r.status + ')'));
        return d;
      });
    }, function () { throw new Error('Server se connect nahi hua — internet check karke dobara try karo'); });
  }

  /* ---------- Plan chooser (upar wale Buy button ke liye) ---------- */
  function openChooser() {
    var sheet = openSheet(), box = sheet.box;
    box.appendChild(el('h3', CSS.h, 'Kaunsa plan lena hai?'));
    box.appendChild(el('p', CSS.sub, 'Plan chuno — licence key payment ke turant baad yahin milegi, bill email par jayega.'));
    plans().forEach(function (p) {
      var card = el('button', 'width:100%;text-align:left;background:#101613;color:#eef3f0;border:1px solid #26332f;border-radius:14px;padding:15px;margin:0 0 10px;cursor:pointer;font-family:inherit');
      var top = el('div', 'display:flex;justify-content:space-between;align-items:baseline;gap:10px');
      top.appendChild(el('b', 'font-size:16px', p.name || p.id));
      var price = el('span', 'font-size:17px;font-weight:850;color:#2fe6b8', inr(p.price));
      price.appendChild(el('small', 'font-size:12px;color:#9fb3ad;font-weight:600', ' ' + planSuffix(p)));
      top.appendChild(price);
      card.appendChild(top);
      if (p.blurb) card.appendChild(el('div', 'color:#9fb3ad;font-size:13px;margin-top:4px', p.blurb));
      card.onclick = function () { sheet.close(); openForm(p.id); };
      box.appendChild(card);
    });
    var cancel = el('button', CSS.ghost, 'Band karo');
    cancel.onclick = sheet.close;
    box.appendChild(cancel);
    box.appendChild(helpText());
  }

  /* ---------- Details form ---------- */
  function openForm(planId) {
    var plan = planById(planId);
    if (!plan) { openChooser(); return; }
    var sheet = openSheet(), box = sheet.box;
    box.appendChild(el('h3', CSS.h, 'Plan lo — licence key turant milegi'));
    box.appendChild(el('p', CSS.sub, 'Dukaan ki jaankari bharo. Payment surakshit hoga, key yahin dikhegi aur bill email par jayega.'));

    var summary = el('div', CSS.summary);
    var sLeft = el('div');
    sLeft.appendChild(el('b', 'font-size:15.5px', plan.name || plan.id));
    if (plan.blurb) sLeft.appendChild(el('div', 'color:#9fb3ad;font-size:12.5px;margin-top:2px', plan.blurb));
    summary.appendChild(sLeft);
    var sRight = el('div', 'text-align:right');
    sRight.appendChild(el('div', 'font-size:19px;font-weight:850;color:#2fe6b8', inr(plan.price)));
    sRight.appendChild(el('div', 'color:#9fb3ad;font-size:12px', planSuffix(plan)));
    summary.appendChild(sRight);
    box.appendChild(summary);

    function field(labelText, input) {
      box.appendChild(el('label', CSS.label, labelText));
      box.appendChild(input);
      return input;
    }
    var shop = field('Dukaan ka naam *', el('input', CSS.input));
    shop.placeholder = 'Jaise: Sharma Kirana Store'; shop.autocomplete = 'organization';
    var owner = field('Owner ka naam *', el('input', CSS.input));
    owner.placeholder = 'Dukaan malik ka naam'; owner.autocomplete = 'name';
    var phone = field('Mobile number *', el('input', CSS.input));
    phone.placeholder = '10 digit mobile'; phone.inputMode = 'tel'; phone.autocomplete = 'tel';
    var email = field('Email * (licence key + bill yahan jayega — apna Google wala email do, key bhool jao to Google login se wapas milegi)', el('input', CSS.input));
    email.placeholder = 'dukaan@email.com'; email.inputMode = 'email'; email.autocomplete = 'email';
    var store = field('Dukaan ki kism', el('select', CSS.input));
    STORES.forEach(function (s) { var o = el('option', '', s[1]); o.value = s[0]; store.appendChild(o); });

    var msg = el('p', CSS.msg);
    var payBtn = el('button', CSS.btn, 'Payment karo — ' + inr(plan.price));
    var cancel = el('button', CSS.ghost, 'Band karo');
    box.appendChild(msg); box.appendChild(payBtn); box.appendChild(cancel); box.appendChild(helpText());
    cancel.onclick = sheet.close;
    setTimeout(function () { shop.focus(); }, 80);

    payBtn.onclick = function () {
      var digits = phone.value.replace(/\D/g, '').replace(/^91(?=\d{10}$)/, '');
      if (!shop.value.trim()) { msg.textContent = 'Dukaan ka naam dalo.'; shop.focus(); return; }
      if (!owner.value.trim()) { msg.textContent = 'Owner ka naam dalo.'; owner.focus(); return; }
      if (digits.length !== 10) { msg.textContent = 'Sahi 10 digit ka mobile number dalo.'; phone.focus(); return; }
      if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email.value.trim())) {
        msg.textContent = 'Sahi email dalo — licence key aur bill isi par jayega.'; email.focus(); return;
      }
      var details = {
        plan: plan.id, shop: shop.value.trim(), owner: owner.value.trim(),
        phone: digits, email: email.value.trim(), store: store.value
      };
      payBtn.disabled = true; payBtn.textContent = 'Order ban raha hai…'; msg.textContent = '';
      api('/api/payment/order', details).then(function (order) {
        if (order.mode === 'test') { showTestCheckout(sheet, order, details); return; }
        return loadCheckout().then(function () { openRazorpay(sheet, order, details, payBtn, msg); });
      }).catch(function (e) {
        payBtn.disabled = false;
        payBtn.textContent = 'Dobara try karo — ' + inr(plan.price);
        msg.textContent = 'Order nahi bana: ' + e.message + ' — dobara try karo, paisa kata nahi hai.';
      });
    };
  }

  /* ---------- TEST MODE checkout ---------- */
  function showTestCheckout(sheet, order, details) {
    var box = sheet.box;
    box.innerHTML = '';
    var badge = el('div', 'display:inline-block;background:rgba(255,180,84,.16);border:1px solid #ffb454;color:#ffcf8a;font-weight:850;font-size:12.5px;letter-spacing:.06em;padding:5px 12px;border-radius:99px;margin-bottom:13px', '⚠ TEST MODE');
    box.appendChild(badge);
    box.appendChild(el('h3', CSS.h, 'Ye test checkout hai'));
    box.appendChild(el('p', CSS.sub, 'Abhi TEST MODE chalu hai — ye asal payment nahi hai, tumhare bank / UPI se koi paisa nahi katega. Test ke liye neeche wala button dabao, test licence key mil jayegi.'));
    var summary = el('div', CSS.summary);
    var left = el('div');
    left.appendChild(el('b', 'font-size:15.5px', order.planLabel || details.plan));
    left.appendChild(el('div', 'color:#9fb3ad;font-size:12.5px;margin-top:2px', details.shop + ' · ' + details.email));
    summary.appendChild(left);
    var right = el('div', 'text-align:right');
    right.appendChild(el('div', 'font-size:19px;font-weight:850;color:#ffcf8a', inr((order.amount || 0) / 100)));
    right.appendChild(el('div', 'color:#9fb3ad;font-size:12px', 'test amount — katega nahi'));
    summary.appendChild(right);
    box.appendChild(summary);
    var msg = el('p', CSS.msg);
    var payBtn = el('button', CSS.btn, 'Test payment karo (paisa nahi katega)');
    var cancel = el('button', CSS.ghost, 'Cancel karo');
    box.appendChild(msg); box.appendChild(payBtn); box.appendChild(cancel); box.appendChild(helpText());
    cancel.onclick = sheet.close;
    payBtn.onclick = function () {
      payBtn.disabled = true; payBtn.textContent = 'Test payment ho raha hai…'; msg.textContent = '';
      api('/api/payment/test-pay', { orderId: order.orderId }).then(function (res) {
        showSuccess(sheet, res, details);
      }).catch(function (e) {
        payBtn.disabled = false; payBtn.textContent = 'Dobara test payment karo';
        msg.textContent = 'Test payment nahi hua: ' + e.message + ' — dobara try karo.';
      });
    };
  }

  /* ---------- Razorpay checkout ---------- */
  var checkoutPromise = null;
  function loadCheckout() {
    if (window.Razorpay) return Promise.resolve();
    if (!checkoutPromise) checkoutPromise = new Promise(function (resolve, reject) {
      var s = document.createElement('script');
      s.src = 'https://checkout.razorpay.com/v1/checkout.js';
      s.onload = resolve;
      s.onerror = function () { checkoutPromise = null; reject(new Error('Payment window load nahi hui — internet check karo')); };
      document.head.appendChild(s);
    });
    return checkoutPromise;
  }
  function openRazorpay(sheet, order, details, payBtn, msg) {
    var rzp = new window.Razorpay({
      key: order.keyId, amount: order.amount, currency: order.currency || 'INR',
      order_id: order.orderId, name: 'SwiftPOS',
      description: order.planLabel || 'SwiftPOS licence',
      prefill: { name: details.owner, contact: details.phone, email: details.email },
      theme: { color: '#22d3a5' },
      handler: function (resp) {
        payBtn.textContent = 'Payment check ho raha hai…';
        api('/api/payment/verify', resp).then(function (res) {
          showSuccess(sheet, res, details);
        }).catch(function (e) {
          payBtn.disabled = false; payBtn.textContent = 'Dobara try karo';
          msg.textContent = 'Payment ho gaya ho to ghabrao mat — paisa kata hai to licence key ' +
            details.email + ' par jayegi. Check nahi ho paya: ' + e.message +
            ' — thodi der me dobara try karo, ya ' + SUPPORT_EMAIL + ' par payment ki jaankari bhejo.';
        });
      },
      modal: { ondismiss: function () {
        payBtn.disabled = false; payBtn.textContent = 'Payment karo';
        msg.textContent = 'Payment band kar diya — koi paisa nahi kata.';
      } }
    });
    rzp.on('payment.failed', function (resp) {
      payBtn.disabled = false; payBtn.textContent = 'Dobara payment karo';
      msg.textContent = 'Payment fail ho gaya' +
        (resp && resp.error && resp.error.description ? ': ' + resp.error.description : '') +
        ' — dobara try karo, paisa kata nahi hai.';
    });
    rzp.open();
  }

  /* ---------- Success ---------- */
  function showSuccess(sheet, res, details) {
    var box = sheet.box;
    box.innerHTML = '';
    if (res.mode === 'test') {
      box.appendChild(el('div', 'display:inline-block;background:rgba(255,180,84,.16);border:1px solid #ffb454;color:#ffcf8a;font-weight:850;font-size:12.5px;letter-spacing:.06em;padding:5px 12px;border-radius:99px;margin-bottom:13px', '⚠ TEST MODE — asal paisa nahi kata'));
    }
    box.appendChild(el('h3', CSS.h, res.mode === 'test' ? 'Test licence ban gaya' : 'Payment ho gaya — dhanyavaad!'));
    box.appendChild(el('p', CSS.sub, 'Ye tumhari licence key hai. Screenshot le lo aur surakshit rakho — app me ye key dalte hi dukaan shuru ho jayegi.'));
    var keyBox = el('div', 'background:#101613;border:1.5px dashed #22d3a5;border-radius:13px;padding:17px 13px;text-align:center;font-size:19px;font-weight:850;letter-spacing:1px;word-break:break-all', res.key || '—');
    box.appendChild(keyBox);

    var rows = [];
    if (res.planLabel) rows.push(['Plan', res.planLabel]);
    if (res.invoiceNo) rows.push(['Bill / Invoice No', res.invoiceNo]);
    if (res.expiresAt) {
      var d = new Date(res.expiresAt);
      rows.push(['Licence kab tak', isNaN(d) ? String(res.expiresAt)
        : d.toLocaleDateString('en-IN', { day: 'numeric', month: 'long', year: 'numeric' })]);
    } else if (res.key) rows.push(['Licence kab tak', 'Lifetime — kabhi expire nahi']);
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
      ? 'Bill aur licence key ' + details.email + ' par bhej diye gaye hain — inbox check karo (spam folder bhi).'
      : (mail === 'pending' || mail === 'queued')
        ? 'Bill aur licence key email par bhejne ke liye queue me hain — thodi der me ' + details.email + ' par aa jayenge. Tab tak upar wali key hi kaafi hai.'
        : 'Bill email par abhi nahi gaya — upar wali key aur bill number screenshot le lo. Bill chahiye to ' + SUPPORT_EMAIL + ' par likho, hum bhej denge.';
    box.appendChild(el('p', 'color:#9fb3ad;font-size:13.5px;line-height:1.6;margin:15px 0 0', mailLine));

    var copyBtn = el('button', CSS.btn, 'Licence key copy karo');
    copyBtn.onclick = function () {
      if (navigator.clipboard && res.key) {
        navigator.clipboard.writeText(res.key).then(function () {
          copyBtn.textContent = 'Copy ho gaya ✓';
        }, function () { copyBtn.textContent = 'Copy nahi hua — key haath se likh lo'; });
      }
    };
    var done = el('button', CSS.ghost, 'Band karo');
    done.onclick = sheet.close;
    box.appendChild(copyBtn); box.appendChild(done);
  }

  /* ---------- Buttons jodo ---------- */
  function bind() {
    document.querySelectorAll('[data-buy-plan]').forEach(function (a) {
      if (a.dataset.buyBound) return;
      a.dataset.buyBound = '1';
      a.addEventListener('click', function (e) {
        e.preventDefault();
        openForm(a.getAttribute('data-buy-plan'));
      });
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
  window.SwiftPOS.buy = { openChooser: openChooser, openForm: openForm, LICENCE_API: LICENCE_API };
})();
