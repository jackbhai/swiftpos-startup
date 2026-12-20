/* SwiftPOS landing contact form — POST /api/contact on the licence server.
   Includes a hidden honeypot field (bots fill it, people never see it).
   Honest states only: success is shown only after the server accepts. */
(function () {
  'use strict';
  var API = 'https://admin.swiftpos.cv';
  var SUPPORT_EMAIL = 'support@swiftpos.cv';
  function supportEmail() { var c = window.SwiftPOS && window.SwiftPOS.config; return (c && c.supportEmail) || SUPPORT_EMAIL; }

  function init() {
    var form = document.getElementById('contactForm');
    if (!form) return;
    var msg = document.getElementById('ctMsg');
    var btn = document.getElementById('ctSend');
    function val(id) { return document.getElementById(id).value.trim(); }
    function fail(text, id) {
      msg.style.color = '#ffb4a2';
      msg.textContent = text;
      if (id) document.getElementById(id).focus();
    }
    form.addEventListener('submit', function (e) {
      e.preventDefault();
      var name = val('ctName'), email = val('ctEmail'), phone = val('ctPhone');
      var shop = val('ctShop'), subject = val('ctSubject'), message = val('ctMessage');
      if (!name) return fail('Enter your name.', 'ctName');
      if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email)) return fail('Enter a valid email address.', 'ctEmail');
      var digits = phone.replace(/\D/g, '').replace(/^91(?=\d{10}$)/, '');
      if (phone && digits.length !== 10) return fail('Enter a valid 10-digit mobile number, or leave it blank.', 'ctPhone');
      if (!subject) return fail('Write a short subject.', 'ctSubject');
      if (!message) return fail('Write your message.', 'ctMessage');

      var body = {
        name: name, email: email, subject: subject, message: message,
        website: val('ctWebsite'), honeypot: val('ctWebsite')
      };
      if (digits.length === 10) body.phone = digits;
      if (shop) body.shop = shop;

      btn.disabled = true;
      btn.textContent = 'Sending...';
      msg.style.color = '';
      msg.textContent = '';
      fetch(API + '/api/contact', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', 'Accept': 'application/json' },
        body: JSON.stringify(body)
      }).then(function (r) {
        return r.json().catch(function () { return {}; }).then(function (d) {
          if (!r.ok) throw new Error(d.error || ('Server error (' + r.status + ')'));
          return d;
        });
      }).then(function () {
        form.reset();
        msg.style.color = '#2fe6b8';
        msg.textContent = 'Message sent. We will reply to ' + email + ' shortly.';
        btn.disabled = false;
        btn.textContent = 'Send message';
      }).catch(function (err) {
        btn.disabled = false;
        btn.textContent = 'Send message';
        fail('Message could not be sent: ' + err.message +
          ' You can also email us at ' + supportEmail() + '.');
      });
    });
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
  else init();
})();
