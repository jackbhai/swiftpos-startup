/* Landing pass 6 — collapsible sections, unique plan picker, poster motion.
   Progressive enhancement only: checkout/payment logic is never touched;
   plan CTAs keep their original data-buy-plan handlers. */
(function () {
  'use strict';
  var reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var lite = reduceMotion || (navigator.hardwareConcurrency || 8) <= 4 ||
    (navigator.deviceMemory && navigator.deviceMemory <= 2);
  if (lite) document.body.classList.add('lite');
  var inr = function (n) { return '₹' + Number(n).toLocaleString('en-IN'); };
  var CHEV = '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round"><polyline points="6 9 12 15 18 9"/></svg>';

  /* ---------------- Collapsible sections ---------------- */
  var FOLDS = {
    capabilities: '12 deep capabilities — imports, templates, trade systems',
    depth: 'Interactive previews — order tracker, FEFO, delivery, job cards',
    roi: 'Move the sliders and see what a faster counter is worth',
    compare: 'Offline, data ownership, pricing model — side by side',
    'data-setup': 'We enter your items, prices and stock for you'
  };
  function makeFold(section, summary) {
    var wrap = section.querySelector('.wrap');
    if (!wrap || section.dataset.folded) return;
    var eyebrow = wrap.querySelector('.eyebrow');
    var title = wrap.querySelector('h2.title');
    if (!title) return;
    section.dataset.folded = '1';
    section.classList.add('fold');
    var head = document.createElement('button');
    head.type = 'button';
    head.className = 'fold-head';
    head.setAttribute('aria-expanded', 'false');
    head.innerHTML = '<span class="fh-txt">' +
      (eyebrow ? '<span class="fh-eye"></span>' : '') +
      '<span class="fh-title"></span>' +
      (summary ? '<span class="fh-sum"></span>' : '') +
      '</span><span class="fh-chip"><span class="fh-chip-tx">Tap to open</span>' +
      '<span class="fh-chev">' + CHEV + '</span></span>';
    if (eyebrow) head.querySelector('.fh-eye').textContent = eyebrow.textContent.trim();
    head.querySelector('.fh-title').textContent = title.textContent.trim();
    if (summary) head.querySelector('.fh-sum').textContent = summary;
    var body = document.createElement('div');
    body.className = 'fold-body';
    var inner = document.createElement('div');
    inner.className = 'fold-inner';
    body.appendChild(inner);
    var kids = Array.prototype.slice.call(wrap.childNodes);
    kids.forEach(function (node) {
      if (node === eyebrow || node === title) {
        if (node.classList) node.classList.add('fold-orig-head');
        return;
      }
      inner.appendChild(node);
    });
    wrap.appendChild(head);
    wrap.appendChild(body);
    head.addEventListener('click', function () {
      var open = section.classList.toggle('open');
      head.setAttribute('aria-expanded', open ? 'true' : 'false');
      head.querySelector('.fh-chip-tx').textContent = open ? 'Tap to close' : 'Tap to open';
      if (open) {
        inner.querySelectorAll('.rise:not(.in), .ww:not(.in)').forEach(function (el) {
          el.classList.add('in');
        });
      }
    });
  }
  Object.keys(FOLDS).forEach(function (id) {
    var sec = document.getElementById(id);
    if (sec) makeFold(sec, FOLDS[id]);
  });

  /* Pricing detail (comparison table + risk box) folds inside pricing,
     so the picker itself stays open and first. */
  (function foldPricingDetail() {
    var pricing = document.getElementById('pricing');
    if (!pricing) return;
    var wrap = pricing.querySelector('.wrap');
    var table = wrap && wrap.querySelector('.table-wrap');
    var risk = wrap && wrap.querySelector('.risk-box');
    if (!table) return;
    var holder = document.createElement('div');
    holder.className = 'fold';
    holder.style.paddingTop = '18px';
    var head = document.createElement('button');
    head.type = 'button';
    head.className = 'fold-head';
    head.setAttribute('aria-expanded', 'false');
    head.innerHTML = '<span class="fh-txt"><span class="fh-eye">Plan details</span>' +
      '<span class="fh-title">Compare every plan in detail</span>' +
      '<span class="fh-sum">Devices, sync, renewal, refund and grace — the full table</span></span>' +
      '<span class="fh-chip"><span class="fh-chip-tx">Tap to open</span>' +
      '<span class="fh-chev">' + CHEV + '</span></span>';
    var body = document.createElement('div');
    body.className = 'fold-body';
    var inner = document.createElement('div');
    inner.className = 'fold-inner';
    body.appendChild(inner);
    table.parentNode.insertBefore(holder, table);
    inner.appendChild(table);
    if (risk) inner.appendChild(risk);
    holder.appendChild(head);
    holder.appendChild(body);
    head.addEventListener('click', function () {
      var open = holder.classList.toggle('open');
      head.setAttribute('aria-expanded', open ? 'true' : 'false');
      head.querySelector('.fh-chip-tx').textContent = open ? 'Tap to close' : 'Tap to open';
      if (open) inner.querySelectorAll('.rise:not(.in)').forEach(function (el) { el.classList.add('in'); });
    });
  })();

  /* Anchor jumps into a folded section open it first. */
  document.querySelectorAll('a[href^="#"]').forEach(function (a) {
    a.addEventListener('click', function () {
      var id = a.getAttribute('href').slice(1);
      var sec = id && document.getElementById(id);
      if (sec && sec.classList.contains('fold') && !sec.classList.contains('open')) {
        var head = sec.querySelector('.fold-head');
        if (head) head.click();
      }
    });
  });

  /* ---------------- Unique plan picker ---------------- */
  var grid = document.querySelector('.merge-plans');
  var pricingSec = document.getElementById('pricing');
  if (grid && pricingSec) {
    var TOGGLE = [
      { id: 'trial', label: 'Trial', sub: '₹10 · 5 days' },
      { id: 'pro_month', label: 'Monthly', sub: 'flexible' },
      { id: 'pro_year', label: 'Yearly', sub: 'save 33%' },
      { id: 'lifetime', label: 'Lifetime', sub: 'pay once' }
    ];
    var toggle = document.createElement('div');
    toggle.className = 'plan-toggle';
    toggle.setAttribute('role', 'tablist');
    toggle.setAttribute('aria-label', 'Choose plan duration');
    toggle.innerHTML = '<span class="pt-glide" aria-hidden="true"></span>' + TOGGLE.map(function (t) {
      return '<button type="button" role="tab" data-plan-tab="' + t.id + '" aria-selected="false">' +
        t.label + '<small>' + t.sub + '</small></button>';
    }).join('');
    grid.setAttribute('role', 'radiogroup');
    grid.setAttribute('aria-label', 'SwiftPOS plans');
    grid.parentNode.insertBefore(toggle, grid);
    var glide = toggle.querySelector('.pt-glide');

    var summary = document.createElement('div');
    summary.className = 'plan-summary';
    summary.innerHTML = '<div class="ps-txt"><div class="ps-name"></div><div class="ps-sub"></div></div>' +
      '<div class="ps-price"></div>' +
      '<button type="button" class="btn btn-p ps-cta"></button>';
    grid.parentNode.insertBefore(summary, grid.nextSibling);

    var meter = document.createElement('div');
    meter.className = 'save-meter glass rise';
    meter.innerHTML = '<h3>Yearly vs paying monthly — the honest maths</h3>' +
      '<div class="save-row"><span class="sr-label">Monthly × 12</span>' +
      '<span class="save-bar"><i class="sb-m"></i></span><span class="sr-val sr-m"></span></div>' +
      '<div class="save-row"><span class="sr-label">Yearly plan</span>' +
      '<span class="save-bar"><i class="sb-y"></i></span><span class="sr-val sr-y"></span></div>' +
      '<p class="save-note"></p>';
    summary.parentNode.insertBefore(meter, summary.nextSibling);

    function cardFor(id) {
      var cta = grid.querySelector('[data-buy-plan="' + id + '"]');
      return cta ? cta.closest('.merge-plan') : null;
    }
    function priceOf(card) {
      if (!card) return null;
      var el = card.querySelector('.merge-price');
      if (!el) return null;
      var m = el.textContent.replace(/,/g, '').match(/₹\s*(\d+)/g);
      if (!m) return null;
      /* Discount markup shows struck list price first, sale price second. */
      var nums = m.map(function (s) { return Number(s.replace(/[₹\s]/g, '')); });
      return nums[nums.length - 1];
    }
    function suffixOf(card) {
      var s = card && card.querySelector('.merge-price small');
      return s ? s.textContent.trim() : '';
    }
    function perDay(id, price) {
      if (price == null) return '';
      if (price === 0) return ''; /* targeted special card: no public price claim */
      if (id === 'trial') return 'full access · once per account';
      if (id === 'pro_month') return 'about ' + inr(Math.round(price / 30)) + ' a day';
      if (id === 'pro_year') return 'about ' + inr(Math.round(price / 365)) + ' a day';
      if (id === 'lifetime') return 'pay once — never renew again';
      return '';
    }

    var pickedId = 'pro_year';
    function decorate(card, id) {
      if (!card || card.dataset.pickerReady) return;
      card.dataset.pickerReady = '1';
      card.setAttribute('tabindex', '0');
      card.setAttribute('role', 'radio');
      card.setAttribute('aria-checked', 'false');
      var check = document.createElement('span');
      check.className = 'plan-check';
      check.setAttribute('aria-hidden', 'true');
      check.innerHTML = '<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3.2" stroke-linecap="round"><polyline points="20 6 9 17 4 12"/></svg>';
      card.appendChild(check);
      var pd = document.createElement('div');
      pd.className = 'plan-perday';
      var priceEl = card.querySelector('.merge-price');
      if (priceEl && priceEl.nextSibling) card.insertBefore(pd, priceEl.nextSibling);
      else if (priceEl) card.appendChild(pd);
      card.addEventListener('click', function (e) {
        if (e.target.closest('a,button')) return;
        pick(id, true);
      });
      card.addEventListener('keydown', function (e) {
        if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); pick(id, true); }
        if (e.key === 'ArrowRight' || e.key === 'ArrowLeft') {
          e.preventDefault();
          var ids = TOGGLE.map(function (t) { return t.id; });
          var i = ids.indexOf(id);
          var next = ids[(i + (e.key === 'ArrowRight' ? 1 : ids.length - 1)) % ids.length];
          pick(next, true);
          var nc = cardFor(next);
          if (nc) nc.focus();
        }
      });
    }
    function refreshPerDay() {
      TOGGLE.forEach(function (t) {
        var card = cardFor(t.id);
        if (!card) return;
        var pd = card.querySelector('.plan-perday');
        if (pd) { var v = perDay(t.id, priceOf(card)); if (pd.textContent !== v) pd.textContent = v; }
      });
    }
    function countUp(card) {
      var el = card && card.querySelector('.merge-price');
      if (!el || el.querySelector('s')) return; /* discount markup: leave exact */
      var target = priceOf(card);
      if (target == null || target === 0) return;
      var suffix = suffixOf(card);
      if (lite) { el.innerHTML = inr(target) + (suffix ? '<small>' + suffix + '</small>' : ''); return; }
      var start = null, dur = 750;
      function frame(ts) {
        if (!start) start = ts;
        var p = Math.min(1, (ts - start) / dur);
        var eased = 1 - Math.pow(1 - p, 3);
        el.innerHTML = inr(Math.round(target * eased)) + (suffix ? '<small>' + suffix + '</small>' : '');
        if (p < 1) requestAnimationFrame(frame);
      }
      requestAnimationFrame(frame);
    }
    function moveGlide(id) {
      var btn = toggle.querySelector('[data-plan-tab="' + id + '"]');
      if (!btn) return;
      glide.style.width = btn.offsetWidth + 'px';
      glide.style.transform = 'translateX(' + (btn.offsetLeft - 5) + 'px)';
      toggle.querySelectorAll('button').forEach(function (b) {
        var on = b === btn;
        b.classList.toggle('on', on);
        b.setAttribute('aria-selected', on ? 'true' : 'false');
      });
    }
    function renderSummary() {
      var card = cardFor(pickedId);
      if (!card) return;
      var name = card.querySelector('h3');
      var cta = card.querySelector('[data-buy-plan]');
      var price = priceOf(card);
      summary.querySelector('.ps-name').textContent = name ? name.textContent.trim() : pickedId;
      var sub = perDay(pickedId, price);
      var meta = card.querySelector('.plan-meta');
      if (meta && meta.textContent.trim()) sub += (sub ? ' · ' : '') + meta.textContent.trim();
      summary.querySelector('.ps-sub').textContent = sub;
      summary.querySelector('.ps-price').innerHTML =
        (price == null ? '' : inr(price)) +
        (suffixOf(card) ? '<small> ' + suffixOf(card) + '</small>' : '');
      var sCta = summary.querySelector('.ps-cta');
      sCta.textContent = cta ? cta.textContent.trim() : 'Continue';
      if (cta && cta.getAttribute('aria-disabled') === 'true') sCta.setAttribute('aria-disabled', 'true');
      else sCta.removeAttribute('aria-disabled');
    }
    function pick(id, animate) {
      if (!cardFor(id)) return;
      pickedId = id;
      grid.classList.add('has-pick');
      grid.querySelectorAll('.merge-plan').forEach(function (c) {
        var cta = c.querySelector('[data-buy-plan]');
        var mine = cta && cta.getAttribute('data-buy-plan') === id;
        c.classList.toggle('picked', !!mine);
        c.setAttribute('aria-checked', mine ? 'true' : 'false');
      });
      moveGlide(id);
      refreshPerDay();
      renderSummary();
      if (animate) countUp(cardFor(id));
    }
    toggle.querySelectorAll('button').forEach(function (b) {
      b.addEventListener('click', function () { pick(b.getAttribute('data-plan-tab'), true); });
    });
    summary.querySelector('.ps-cta').addEventListener('click', function () {
      var card = cardFor(pickedId);
      var cta = card && card.querySelector('[data-buy-plan]');
      if (cta && cta.getAttribute('aria-disabled') === 'true') return;
      if (window.SwiftPOS && SwiftPOS.buy && SwiftPOS.buy.openForm) SwiftPOS.buy.openForm(pickedId);
      else if (cta) cta.click();
    });

    function renderMeter() {
      var m = priceOf(cardFor('pro_month'));
      var y = priceOf(cardFor('pro_year'));
      /* Toggle 'save %' recomputed from live card prices, never fixed. */
      var yTab = toggle.querySelector('[data-plan-tab="pro_year"] small');
      if (yTab && m && y && y < m * 12)
        yTab.textContent = 'save ' + Math.round(((m * 12 - y) / (m * 12)) * 100) + '%';
      var tTab = toggle.querySelector('[data-plan-tab="trial"] small');
      var tPrice = priceOf(cardFor('trial'));
      if (tTab && tPrice != null) tTab.textContent = inr(tPrice) + ' · 5 days';
      if (!m || !y || y >= m * 12) { meter.style.display = 'none'; return; }
      meter.style.display = '';
      var save = m * 12 - y;
      var pct = Math.round((save / (m * 12)) * 100);
      meter.querySelector('.sr-m').textContent = inr(m * 12);
      meter.querySelector('.sr-y').textContent = inr(y);
      meter.querySelector('.save-note').innerHTML =
        'Yearly saves you <b>' + inr(save) + ' every year (' + pct + '% less)</b> — almost 4 months’ worth, about ' +
        inr(Math.round(y / 365)) + ' a day.';
      requestAnimationFrame(function () {
        meter.querySelector('.sb-m').style.width = '100%';
        meter.querySelector('.sb-y').style.width = Math.round((y / (m * 12)) * 100) + '%';
      });
    }

    TOGGLE.forEach(function (t) { decorate(cardFor(t.id), t.id); });
    pick(pickedId, false);
    renderMeter();

    /* Admin config / targeted cards can change prices after load:
       re-read, never invent. */
    var moBusy = false;
    var mo = new MutationObserver(function () {
      if (moBusy) return;
      moBusy = true;
      mo.disconnect();
      TOGGLE.forEach(function (t) { decorate(cardFor(t.id), t.id); });
      refreshPerDay();
      renderSummary();
      renderMeter();
      moveGlide(pickedId);
      mo.observe(grid, { childList: true, subtree: true, characterData: true });
      moBusy = false;
    });
    mo.observe(grid, { childList: true, subtree: true, characterData: true });
    window.addEventListener('resize', function () { moveGlide(pickedId); });

    /* Count-up the picked price once when pricing first scrolls in. */
    if ('IntersectionObserver' in window) {
      var io = new IntersectionObserver(function (entries) {
        entries.forEach(function (en) {
          if (en.isIntersecting) { countUp(cardFor(pickedId)); renderMeter(); io.disconnect(); }
        });
      }, { threshold: 0.25 });
      io.observe(grid);
    }
  }

  /* ---------------- Poster parallax + trade ghost name ---------------- */
  var poster = document.querySelector('.poster');
  if (poster && !lite) {
    var phones = poster.querySelectorAll('.poster-phones figure');
    var ticking = false;
    function parallax() {
      ticking = false;
      var r = poster.getBoundingClientRect();
      if (r.bottom < 0 || r.top > window.innerHeight) return;
      var p = (window.innerHeight - r.top) / (window.innerHeight + r.height);
      phones.forEach(function (f, i) {
        var depth = [16, -22, 12][i] || 10;
        var rot = [-6, 0, 6][i] || 0;
        f.style.transform = 'translateY(' + ((p - 0.5) * depth).toFixed(1) + 'px) rotate(' + rot + 'deg)';
      });
    }
    window.addEventListener('scroll', function () {
      if (!ticking) { ticking = true; requestAnimationFrame(parallax); }
    }, { passive: true });
    parallax();
  }
  var tradePanel = document.querySelector('#shops .trade-panel');
  var tradeName = document.getElementById('tradeName');
  if (tradePanel && tradeName) {
    var ghost = document.createElement('div');
    ghost.className = 'trade-ghost';
    ghost.setAttribute('aria-hidden', 'true');
    tradePanel.insertBefore(ghost, tradePanel.firstChild);
    var syncGhost = function () {
      ghost.textContent = tradeName.textContent.trim().split('/')[0].trim().toUpperCase();
    };
    syncGhost();
    new MutationObserver(syncGhost).observe(tradeName, { childList: true, characterData: true, subtree: true });
  }
})();
