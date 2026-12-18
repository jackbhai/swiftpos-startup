/* SwiftPOS buy flow — licence server payment (Razorpay).
   LICENCE_API khaali hai to buy buttons mailto fallback par rehte hain (koi toot-phoot nahi).
   Server live hone par yahan uska URL dalo, jaise 'https://swiftpos-licence.onrender.com'.
   Amount HAMESHA server decide karta hai — browser se price kabhi nahi jati. */
(function () {
  'use strict';
  var LICENCE_API = ''; // <-- licence server live hote hi URL yahan
  if (!LICENCE_API) return; // fallback: mailto links jaise hain waise chalenge

  var STORES = [
    ['kirana', 'Kirana / General Store'], ['rms', 'Restaurant / Dhaba'], ['pharmacy', 'Medical / Pharmacy'],
    ['fashion', 'Kapde / Fashion'], ['electronics', 'Electronics'], ['salon', 'Salon'],
    ['hardware', 'Hardware'], ['bakery', 'Bakery'], ['sweets', 'Mithaas / Sweets'],
    ['cafe', 'Cafe'], ['garage', 'Garage / Auto'],
  ];

  function el(tag, css, text) {
    var e = document.createElement(tag);
    if (css) e.style.cssText = css;
    if (text) e.textContent = text;
    return e;
  }

  function openModal(planId) {
    var back = el('div', 'position:fixed;inset:0;background:rgba(0,0,0,.72);z-index:9999;display:flex;align-items:center;justify-content:center;padding:16px');
    var box = el('div', 'background:#0b0f0e;color:#eee;border:1px solid #1f2a27;border-radius:16px;max-width:420px;width:100%;padding:22px;font-family:system-ui');
    var title = el('h3', 'margin:0 0 4px;font-size:19px', 'Plan lo — licence key turant milegi');
    var sub = el('p', 'margin:0 0 14px;color:#9fb3ad;font-size:13px', 'Payment Razorpay se surakshit hoga. Key yahin dikhegi aur email par bhi jayegi.');
    box.appendChild(title); box.appendChild(sub);

    var inputCss = 'width:100%;box-sizing:border-box;background:#111816;color:#eee;border:1px solid #26332f;border-radius:10px;padding:11px 12px;margin:0 0 10px;font-size:15px';
    var shop = el('input', inputCss); shop.placeholder = 'Dukaan ka naam *';
    var store = el('select', inputCss);
    STORES.forEach(function (s) { var o = el('option', '', s[1]); o.value = s[0]; store.appendChild(o); });
    var phone = el('input', inputCss); phone.placeholder = 'Mobile number *'; phone.inputMode = 'tel';
    var email = el('input', inputCss); email.placeholder = 'Email (key yahan bhi jayegi)'; email.inputMode = 'email';
    var msg = el('p', 'color:#ffb4a2;font-size:13px;min-height:16px;margin:2px 0 8px');
    var payBtn = el('button', 'width:100%;background:#22d3a5;color:#04241b;border:0;border-radius:10px;padding:13px;font-size:16px;font-weight:700;cursor:pointer', 'Payment karo');
    var cancel = el('button', 'width:100%;background:none;color:#9fb3ad;border:0;padding:10px;font-size:14px;cursor:pointer', 'Band karo');
    [shop, store, phone, email, msg, payBtn, cancel].forEach(function (n) { box.appendChild(n); });
    back.appendChild(box); document.body.appendChild(back);
    cancel.onclick = function () { back.remove(); };
    back.onclick = function (e) { if (e.target === back) back.remove(); };

    payBtn.onclick = function () {
      if (!shop.value.trim() || phone.value.replace(/\D/g, '').length < 10) {
        msg.textContent = 'Dukaan ka naam aur sahi mobile number dalo.'; return;
      }
      payBtn.disabled = true; payBtn.textContent = 'Order ban raha hai…'; msg.textContent = '';
      fetch(LICENCE_API + '/api/payment/order', {
        method: 'POST', headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ plan: planId, store: store.value, shop: shop.value.trim(), phone: phone.value.trim(), email: email.value.trim() }),
      }).then(function (r) { return r.json().then(function (d) { return { ok: r.ok, d: d }; }); })
        .then(function (res) {
          if (!res.ok) throw new Error(res.d.error || 'order nahi bana');
          return loadCheckout().then(function () { return res.d; });
        })
        .then(function (order) {
          var rzp = new window.Razorpay({
            key: order.keyId, amount: order.amount, currency: 'INR', order_id: order.orderId,
            name: 'SwiftPOS', description: order.planLabel || 'SwiftPOS licence',
            prefill: { name: shop.value.trim(), contact: phone.value.trim(), email: email.value.trim() },
            theme: { color: '#22d3a5' },
            handler: function (resp) { verify(resp, box, msg, payBtn); },
            modal: { ondismiss: function () { payBtn.disabled = false; payBtn.textContent = 'Payment karo'; } },
          });
          rzp.open();
        })
        .catch(function (e) {
          payBtn.disabled = false; payBtn.textContent = 'Payment karo';
          msg.textContent = ' dikkat: ' + e.message + ' — hello@swiftpos.cv par mail kar do, hum madad karenge.';
        });
    };
  }

  function verify(resp, box, msg, payBtn) {
    payBtn.textContent = 'Payment check ho raha hai…';
    fetch(LICENCE_API + '/api/payment/verify', {
      method: 'POST', headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(resp),
    }).then(function (r) { return r.json().then(function (d) { return { ok: r.ok, d: d }; }); })
      .then(function (res) {
        if (!res.ok || !res.d.key) throw new Error(res.d.error || 'verify nahi hua');
        box.innerHTML = '';
        box.appendChild(el('h3', 'margin:0 0 8px;font-size:19px', '🎉 Payment ho gaya!'));
        box.appendChild(el('p', 'color:#9fb3ad;font-size:14px;margin:0 0 10px', 'Ye tumhari licence key hai — screenshot le lo, email par bhi bhej di hai:'));
        var keyBox = el('div', 'background:#111816;border:1px dashed #22d3a5;border-radius:10px;padding:14px;text-align:center;font-size:20px;font-weight:800;letter-spacing:1px;word-break:break-all', res.d.key);
        box.appendChild(keyBox);
        var done = el('button', 'width:100%;background:#22d3a5;color:#04241b;border:0;border-radius:10px;padding:13px;font-size:16px;font-weight:700;cursor:pointer;margin-top:14px', 'Key copy karke band karo');
        done.onclick = function () {
          if (navigator.clipboard) navigator.clipboard.writeText(res.d.key);
          box.parentElement.remove();
        };
        box.appendChild(done);
      })
      .catch(function (e) {
        payBtn.disabled = false; payBtn.textContent = 'Payment karo';
        msg.textContent = 'Payment ho gaya ho to ghabrao mat — hello@swiftpos.cv par payment id bhejo, key hum bhej denge. (' + e.message + ')';
      });
  }

  var checkoutPromise = null;
  function loadCheckout() {
    if (window.Razorpay) return Promise.resolve();
    if (!checkoutPromise) checkoutPromise = new Promise(function (resolve, reject) {
      var s = document.createElement('script');
      s.src = 'https://checkout.razorpay.com/v1/checkout.js';
      s.onload = resolve; s.onerror = reject;
      document.head.appendChild(s);
    });
    return checkoutPromise;
  }

  document.querySelectorAll('[data-buy-plan]').forEach(function (a) {
    a.addEventListener('click', function (e) { e.preventDefault(); openModal(a.getAttribute('data-buy-plan')); });
  });
})();
