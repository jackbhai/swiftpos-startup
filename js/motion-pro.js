/* SwiftPOS Ultra Motion Pro — 60fps GPU-only visual enhancements.
   Pointer spotlights, gliding pill indicators, 14-trade morphing motifs,
   thermal printer feed + PAID stamp + micro spark burst, Data Doctor SVG ring,
   restaurant cooking micro-scene + waiter call sonar, motion toggle.
   Zero fake popups, zero scroll-jacking, zero autoplay sound. */
(function () {
  'use strict';

  var reduced = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var canHover = window.matchMedia && window.matchMedia('(hover: hover)').matches;

  /* ---------- Motion preference toggle (Full / Lite) ---------- */
  var motionBtn = document.getElementById('dMotion');
  var motionState = document.getElementById('dMotionState');
  function setLite(on) {
    document.documentElement.classList.toggle('lite', !!on);
    if (motionBtn) {
      motionBtn.setAttribute('aria-pressed', on ? 'false' : 'true');
      if (motionState) motionState.textContent = on ? 'Lite' : 'Full';
    }
  }
  try {
    var savedM = localStorage.getItem('swiftpos-motion');
    if (savedM === 'lite') setLite(true);
    else if (savedM === 'full' && !reduced) setLite(false);
    else setLite(document.documentElement.classList.contains('lite') || reduced);
  } catch (e) {
    setLite(document.documentElement.classList.contains('lite') || reduced);
  }
  if (motionBtn) {
    motionBtn.addEventListener('click', function () {
      var nextLite = !document.documentElement.classList.contains('lite');
      setLite(nextLite);
      try { localStorage.setItem('swiftpos-motion', nextLite ? 'lite' : 'full'); } catch (e) {}
    });
  }

  /* ---------- Header scroll glass morph + active nav tracking ---------- */
  var header = document.querySelector('header');
  var navLinks = Array.prototype.slice.call(document.querySelectorAll('.nav nav a[href^="#"]'));
  var trackedSections = navLinks.map(function (a) {
    return { a: a, el: document.querySelector(a.getAttribute('href')) };
  }).filter(function (x) { return !!x.el; });

  function updateHeader() {
    var y = window.scrollY || document.documentElement.scrollTop || 0;
    if (header) header.classList.toggle('scrolled', y > 28);
    var active = null;
    for (var i = 0; i < trackedSections.length; i++) {
      var r = trackedSections[i].el.getBoundingClientRect();
      if (r.top <= 160 && r.bottom > 140) { active = trackedSections[i].a; break; }
    }
    navLinks.forEach(function (a) { a.classList.toggle('active', a === active); });
  }
  window.addEventListener('scroll', updateHeader, { passive: true });
  updateHeader();

  /* ---------- Pointer-tracking specular spotlight & magnetic CTAs ---------- */
  if (canHover && !reduced) {
    var spotSel = '.card, .merge-plan, .d-card, .step, .demo-panel, .roi-panel';
    document.addEventListener('pointermove', function (e) {
      if (document.documentElement.classList.contains('lite')) return;
      var card = e.target.closest ? e.target.closest(spotSel) : null;
      if (!card) return;
      var r = card.getBoundingClientRect();
      card.style.setProperty('--mx', (e.clientX - r.left) + 'px');
      card.style.setProperty('--my', (e.clientY - r.top) + 'px');
    }, { passive: true });

    document.querySelectorAll('.btn-p').forEach(function (btn) {
      btn.addEventListener('pointermove', function (e) {
        if (document.documentElement.classList.contains('lite')) return;
        var r = btn.getBoundingClientRect();
        var dx = ((e.clientX - r.left) / r.width - 0.5) * 10;
        var dy = ((e.clientY - r.top) / r.height - 0.5) * 7;
        btn.style.transform = 'translate3d(' + dx.toFixed(1) + 'px,' + dy.toFixed(1) + 'px,0)';
      });
      btn.addEventListener('pointerleave', function () { btn.style.transform = ''; });
    });
  }

  /* ---------- Helper: hex accent -> RGB triplet ---------- */
  function hexToRgb(hex) {
    var h = String(hex || '').replace('#', '').trim();
    if (h.length === 3) h = h[0] + h[0] + h[1] + h[1] + h[2] + h[2];
    var n = parseInt(h, 16);
    if (isNaN(n)) return '0,230,140';
    return ((n >> 16) & 255) + ',' + ((n >> 8) & 255) + ',' + (n & 255);
  }

  /* ---------- 14-Trade Morphing SVG Ambient Motifs ---------- */
  var MOTIF_SVG = {
    grocery: '<svg viewBox="0 0 64 64" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M12 24h40l-4 28H16L12 24z"/><path d="M22 24l6-12m14 12l-6-12"/><path d="M24 34v10m8-10v10m8-10v10"/></svg>',
    pharmacy: '<svg viewBox="0 0 64 64" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"><rect x="10" y="22" width="44" height="20" rx="10" transform="rotate(-35 32 32)"/><line x1="25" y1="24" x2="39" y2="40"/><path d="M50 10v10M45 15h10"/></svg>',
    restaurant: '<svg viewBox="0 0 64 64" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M10 44h44M14 44a18 18 0 0 1 36 0"/><circle cx="32" cy="22" r="3"/><path d="M24 14c0-4 3-5 3-8M36 14c0-4 3-5 3-8"/></svg>',
    cafe: '<svg viewBox="0 0 64 64" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M16 26h26v14a13 13 0 0 1-26 0V26z"/><path d="M42 29h4a6 6 0 0 1 0 12h-4"/><path d="M12 52h34M24 18c0-3 2-4 2-7M34 18c0-3 2-4 2-7"/></svg>',
    bakery: '<svg viewBox="0 0 64 64" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><rect x="12" y="30" width="40" height="20" rx="4"/><path d="M12 38c6 5 10-5 16 0s10-5 16 0 8-2 8-2"/><path d="M32 30v-8m0-6a2 2 0 1 1 0 .01"/></svg>',
    sweets: '<svg viewBox="0 0 64 64" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><polygon points="32 10 54 32 32 54 10 32"/><polygon points="32 20 44 32 32 44 20 32"/><circle cx="14" cy="14" r="2"/><circle cx="50" cy="50" r="2"/></svg>',
    electronics: '<svg viewBox="0 0 64 64" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><rect x="18" y="18" width="28" height="28" rx="4"/><rect x="26" y="26" width="12" height="12" rx="2"/><path d="M26 10v8M38 10v8M26 46v8M38 46v8M10 26h8M10 38h8M46 26h8M46 38h8"/></svg>',
    fashion: '<svg viewBox="0 0 64 64" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M32 18a5 5 0 1 1 4-8c-2 2-4 3-4 8z"/><path d="M32 18L10 38h44L32 18z"/><path d="M16 38v12h32V38"/></svg>',
    salon: '<svg viewBox="0 0 64 64" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><circle cx="20" cy="44" r="6"/><circle cx="44" cy="44" r="6"/><path d="M24 39L42 12M40 39L22 12"/><circle cx="32" cy="8" r="1.8"/></svg>',
    hardware: '<svg viewBox="0 0 64 64" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M40 12a12 12 0 0 0-12 16L13 43l8 8 15-15a12 12 0 0 0 16-12l-8 5-6-6 5-8z"/></svg>',
    stationery: '<svg viewBox="0 0 64 64" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><rect x="14" y="10" width="36" height="44" rx="4"/><path d="M22 10v44M29 22h13M29 30h13M29 38h9"/></svg>',
    garage: '<svg viewBox="0 0 64 64" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><circle cx="32" cy="32" r="11"/><circle cx="32" cy="32" r="4"/><path d="M32 10v7M32 47v7M10 32h7M47 32h7M16.5 16.5l5 5M42.5 42.5l5 5M47.5 16.5l-5 5M21.5 42.5l-5 5"/></svg>',
    retail: '<svg viewBox="0 0 64 64" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M12 24h40v28H12z"/><path d="M8 24l4-10h40l4 10"/><path d="M24 38h16M32 30v16"/></svg>',
    general: '<svg viewBox="0 0 64 64" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><polygon points="32 8 54 20 54 44 32 56 10 44 10 20"/><path d="M10 20l22 12 22-12M32 32v24"/></svg>'
  };
  var motifWrap = document.getElementById('tradeMotifs');
  function syncMotifs(tradeId) {
    if (!motifWrap) return;
    var svg = MOTIF_SVG[tradeId] || MOTIF_SVG.general;
    motifWrap.querySelectorAll('.motif').forEach(function (m) { m.innerHTML = svg; });
  }
  function syncAccentRgb() {
    var acc = getComputedStyle(document.documentElement).getPropertyValue('--accent').trim();
    if (acc) document.documentElement.style.setProperty('--glow-rgb', hexToRgb(acc));
  }

  /* ---------- Sliding Shared-Element Pill Indicators ---------- */
  function attachSlider(container, selector) {
    if (!container) return null;
    var slider = document.createElement('span');
    slider.className = 'pill-slider';
    slider.setAttribute('aria-hidden', 'true');
    container.insertBefore(slider, container.firstChild);
    container.classList.add('has-slider');
    function move(instant) {
      var active = container.querySelector(selector + '.on');
      if (!active) return;
      if (instant) slider.style.transition = 'none';
      slider.style.width = active.offsetWidth + 'px';
      slider.style.transform = 'translate3d(' + active.offsetLeft + 'px,0,0)';
      if (instant) {
        slider.getBoundingClientRect();
        slider.style.transition = '';
      }
    }
    container.addEventListener('click', function (e) {
      if (e.target.closest && e.target.closest(selector)) setTimeout(function () { move(false); }, 10);
    });
    window.addEventListener('resize', function () { move(true); }, { passive: true });
    setTimeout(function () { move(true); }, 60);
    return move;
  }
  var moveTradeSlider = attachSlider(document.getElementById('tradePills'), '.pill');
  attachSlider(document.querySelector('.fmt-tabs'), 'button');

  /* Watch trade selection changes from existing inline script */
  var tradePrev = document.getElementById('tradePreview');
  var lastTrade = '';
  function checkTradeSync() {
    var t = 'grocery';
    try {
      var href = tradePrev && tradePrev.getAttribute('href') || '';
      var m = href.match(/trade=([a-z]+)/);
      if (m) t = m[1];
      else t = localStorage.getItem('swiftpos-trade') || 'grocery';
    } catch (e) {}
    if (t !== lastTrade) {
      lastTrade = t;
      syncMotifs(t);
      setTimeout(syncAccentRgb, 40);
      if (moveTradeSlider) setTimeout(function () { moveTradeSlider(false); }, 260);
    }
  }
  checkTradeSync();
  var tradePills = document.getElementById('tradePills');
  if (tradePills) {
    tradePills.addEventListener('click', function () { setTimeout(checkTradeSync, 280); setTimeout(checkTradeSync, 20); });
    tradePills.addEventListener('keydown', function () { setTimeout(checkTradeSync, 280); });
  }

  /* ---------- Demo Toast + Receipt Feed + PAID Stamp + Spark Burst ---------- */
  var toastEl = document.getElementById('demoToast'), toastTimer = null;
  function showToast(text) {
    if (!toastEl) return;
    toastEl.textContent = text;
    toastEl.classList.add('show');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(function () { toastEl.classList.remove('show'); }, 2200);
  }

  var receiptEl = document.getElementById('receipt');
  var scanEl = document.getElementById('receiptScan');
  var ledEl = document.getElementById('printerLed');
  var ledTx = document.getElementById('printerLedTx');
  function triggerFeed() {
    if (!receiptEl || document.documentElement.classList.contains('lite')) return;
    receiptEl.classList.remove('feeding');
    void receiptEl.offsetWidth;
    receiptEl.classList.add('feeding');
    if (scanEl) {
      scanEl.classList.remove('go');
      void scanEl.offsetWidth;
      scanEl.classList.add('go');
    }
  }

  /* Lightweight emerald spark burst (max 26 particles, <0.7s) */
  function fireSparks(originEl) {
    if (document.documentElement.classList.contains('lite') || reduced) return;
    var canvas = document.getElementById('sparkCanvas');
    if (!canvas) return;
    var ctx = canvas.getContext('2d');
    if (!ctx) return;
    var w = canvas.width = window.innerWidth;
    var h = canvas.height = window.innerHeight;
    var r = originEl ? originEl.getBoundingClientRect() : { left: w / 2, top: h / 2, width: 0, height: 0 };
    var ox = r.left + r.width / 2, oy = r.top + r.height / 2;
    var colors = ['#00e68c', '#00bfa6', '#38bdf8', '#b9f5dd', '#ffd166'];
    var parts = [];
    for (var i = 0; i < 26; i++) {
      var ang = (Math.PI * 2 * i) / 26 + (Math.random() - 0.5) * 0.35;
      var spd = 2.4 + Math.random() * 5.2;
      parts.push({
        x: ox, y: oy, vx: Math.cos(ang) * spd, vy: Math.sin(ang) * spd - 1.5,
        sz: 2.5 + Math.random() * 3.5, col: colors[i % colors.length], life: 1
      });
    }
    var t0 = performance.now();
    (function frame(now) {
      var dt = (now - t0) / 720;
      ctx.clearRect(0, 0, w, h);
      if (dt >= 1) return;
      parts.forEach(function (p) {
        p.x += p.vx; p.y += p.vy; p.vy += 0.16; p.life = 1 - dt;
        ctx.globalAlpha = Math.max(0, p.life);
        ctx.fillStyle = p.col;
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.sz, 0, Math.PI * 2);
        ctx.fill();
      });
      ctx.globalAlpha = 1;
      requestAnimationFrame(frame);
    })(t0);
  }

  /* Hook demo item taps for scan pop, toast & printer feed */
  var demoItems = document.getElementById('demoItems');
  if (demoItems) {
    demoItems.addEventListener('click', function (e) {
      var btn = e.target.closest ? e.target.closest('.demo-item') : null;
      if (!btn) return;
      var name = (btn.querySelector('b') && btn.querySelector('b').textContent || 'Item').split('×')[0].trim();
      setTimeout(function () {
        var off = document.getElementById('netKill') && document.getElementById('netKill').checked;
        showToast(off ? 'Saved offline: ' + name + ' (0 lost)' : '+1 ' + name + ' added to bill');
      }, 15);
      btn.classList.remove('pop');
      void btn.offsetWidth;
      btn.classList.add('pop');
      triggerFeed();
      /* Clear PAID stamp if bill changes */
      var stamp = receiptEl && receiptEl.querySelector('.paid-stamp');
      if (stamp) stamp.classList.remove('slam');
    });
  }
  var fmtTabs = document.querySelector('.fmt-tabs');
  if (fmtTabs) fmtTabs.addEventListener('click', function () { setTimeout(triggerFeed, 20); });

  var netKill = document.getElementById('netKill');
  if (netKill) netKill.addEventListener('change', function () {
    var off = netKill.checked;
    if (ledEl) ledEl.classList.toggle('off', off);
    if (ledTx) ledTx.textContent = off ? 'OFFLINE · 0 Mbps' : 'ONLINE · READY';
    showToast(off ? 'Internet cut — still billing at 0ms!' : 'Back online — queued bills synced');
    triggerFeed();
  });

  /* Mark Demo Bill Paid -> Slam PAID Stamp + Spark Burst */
  var payDemoBtn = document.getElementById('demoPaid');
  if (payDemoBtn && receiptEl) {
    payDemoBtn.addEventListener('click', function () {
      var hasRows = receiptEl.querySelectorAll('table tr').length > 0;
      if (!hasRows) { showToast('Tap 1–2 items first to build a bill'); return; }
      var stamp = receiptEl.querySelector('.paid-stamp');
      if (!stamp) {
        stamp = document.createElement('div');
        stamp.className = 'paid-stamp';
        stamp.textContent = 'PAID ✓';
        receiptEl.appendChild(stamp);
      }
      stamp.classList.remove('slam');
      void stamp.offsetWidth;
      stamp.classList.add('slam');
      fireSparks(receiptEl);
      showToast('Demo bill marked PAID · ready for WhatsApp!');
      /* Reuse Sound FX button state without forcing audio */
      var sndBtn = document.getElementById('dSound');
      if (sndBtn && sndBtn.getAttribute('aria-pressed') === 'true') {
        try {
          var AC = window.AudioContext || window.webkitAudioContext;
          var ac = new AC(), t = ac.currentTime;
          [784, 1046.5, 1318.5].forEach(function (f, i) {
            var o = ac.createOscillator(), g = ac.createGain();
            o.type = 'sine'; o.frequency.value = f;
            g.gain.setValueAtTime(0.045, t + i * 0.08);
            g.gain.exponentialRampToValueAtTime(0.0001, t + i * 0.08 + 0.25);
            o.connect(g); g.connect(ac.destination);
            o.start(t + i * 0.08); o.stop(t + i * 0.08 + 0.27);
          });
        } catch (err) {}
      }
    });
  }

  /* ---------- Restaurant Steaming Scene + Waiter Call Sonar ---------- */
  var restCard = document.querySelector('#dRestSteps') ? document.querySelector('#dRestSteps').closest('.d-card') : null;
  var STAGE_COPY = {
    'Received': ['Order received', 'Sent from table 6 QR menu'],
    'KOT sent': ['Kitchen ticket printed', 'Heading to Tandoor & Curry station'],
    'Cooking': ['Cooking right now', 'Steam rising — prep timer active'],
    'Ready': ['Ready to serve!', 'Ringing kitchen cloche alert'],
    'Served': ['Served at Table 6', 'Guest can split & view live bill'],
    'Billed': ['Bill completed ✓', 'Paid & synced to day-close report']
  };
  var sceneTitle = document.getElementById('dSceneTitle');
  var sceneSub = document.getElementById('dSceneSub');
  var potEl = document.getElementById('dPot');
  function syncRestScene() {
    var on = document.querySelector('#dRestSteps .d-step.on small');
    if (!on) return;
    var key = on.textContent.trim();
    var info = STAGE_COPY[key] || ['Live status', key];
    if (sceneTitle) sceneTitle.textContent = info[0];
    if (sceneSub) sceneSub.textContent = info[1];
    if (potEl) potEl.classList.toggle('hot', key === 'Cooking' || key === 'Ready');
  }
  if (restCard) {
    var advBtn = restCard.querySelector('[data-advance]');
    if (advBtn) advBtn.addEventListener('click', function () { setTimeout(syncRestScene, 20); });
    syncRestScene();
  }
  var waiterBtn = document.getElementById('dWaiterBtn');
  if (waiterBtn) {
    waiterBtn.addEventListener('click', function () {
      waiterBtn.classList.remove('ping');
      void waiterBtn.offsetWidth;
      waiterBtn.classList.add('ping');
      showToast('Waiter ping sent from Table 6 (demo)');
    });
  }

  /* ---------- Pharmacy Swap Visual Flip ---------- */
  var swapBtn = document.getElementById('dSwapBtn'), swapBox = document.getElementById('dSwap');
  if (swapBtn && swapBox) {
    swapBtn.addEventListener('click', function () {
      swapBox.classList.remove('flip');
      void swapBox.offsetWidth;
      swapBox.classList.add('flip');
    });
  }

  /* ---------- Data Doctor True SVG Ring Sync ---------- */
  var fixBtn = document.getElementById('dFix'), ringEl = document.getElementById('dRing');
  if (fixBtn && ringEl) {
    fixBtn.addEventListener('click', function () {
      setTimeout(function () {
        var isHealthy = /reset/i.test(fixBtn.textContent) || fixBtn.disabled;
        ringEl.classList.toggle('healthy', isHealthy);
      }, 60);
    });
  }

  /* ---------- ROI Filled Slider Track Progress ---------- */
  function paintRange(el) {
    var min = +el.min || 0, max = +el.max || 100, val = +el.value || 0;
    var pct = ((val - min) / Math.max(1, max - min)) * 100;
    el.style.setProperty('--val', pct + '%');
  }
  document.querySelectorAll('.roi-panel input[type=range]').forEach(function (r) {
    paintRange(r);
    r.addEventListener('input', function () { paintRange(r); });
  });

  /* ---------- Gallery arrows + Fullscreen Glass Lightbox ---------- */
  var galTrack = document.getElementById('galTrack');
  var galPrev = document.getElementById('galPrev');
  var galNext = document.getElementById('galNext');
  if (galTrack && galPrev) galPrev.addEventListener('click', function () { galTrack.scrollBy({ left: -270, behavior: 'smooth' }); });
  if (galTrack && galNext) galNext.addEventListener('click', function () { galTrack.scrollBy({ left: 270, behavior: 'smooth' }); });

  var lb = document.getElementById('spLb');
  var lbImg = document.getElementById('spLbImg');
  var lbTitle = document.getElementById('spLbTitle');
  var lbSub = document.getElementById('spLbSub');
  var lbItems = [], lbIdx = 0;

  function openLb(items, idx) {
    if (!lb || !lbImg || !items.length) return;
    lbItems = items;
    lbIdx = (idx + items.length) % items.length;
    var cur = lbItems[lbIdx];
    lbImg.src = cur.src;
    lbImg.alt = cur.title;
    if (lbTitle) lbTitle.textContent = cur.title;
    if (lbSub) lbSub.textContent = cur.sub || 'Actual SwiftPOS screen · tap outside or press Esc to close';
    lb.classList.add('on');
    lb.setAttribute('aria-hidden', 'false');
    document.body.style.overflow = 'hidden';
    var showNav = lbItems.length > 1 ? '' : 'none';
    var pBtn = document.getElementById('spLbPrev'), nBtn = document.getElementById('spLbNext');
    if (pBtn) pBtn.style.display = showNav;
    if (nBtn) nBtn.style.display = showNav;
  }
  function closeLb() {
    if (!lb || !lb.classList.contains('on')) return;
    lb.classList.remove('on');
    lb.setAttribute('aria-hidden', 'true');
    document.body.style.overflow = '';
  }
  if (lb) {
    var galCards = Array.prototype.slice.call(document.querySelectorAll('.gal-card'));
    var galData = galCards.map(function (c) {
      var im = c.querySelector('img');
      return {
        src: c.getAttribute('data-shot') || (im && im.src) || '',
        title: c.getAttribute('data-title') || (im && im.alt) || 'SwiftPOS screen',
        sub: c.getAttribute('data-sub') || 'Actual AMOLED screen from SwiftPOS Pro'
      };
    });
    galCards.forEach(function (c, i) {
      c.addEventListener('click', function () { openLb(galData, i); });
    });
    ['heroShot', 'shotBilling', 'shotMain'].forEach(function (id) {
      var im = document.getElementById(id);
      if (!im) return;
      im.classList.add('zoomable');
      im.addEventListener('click', function () {
        var b = document.getElementById('shotBilling'), m = document.getElementById('shotMain');
        var list = [];
        if (b) list.push({ src: b.currentSrc || b.src, title: b.alt || 'Billing screen', sub: 'Trade-specific billing screen' });
        if (m) list.push({ src: m.currentSrc || m.src, title: m.alt || 'Shop screen', sub: 'Trade-specific main screen' });
        openLb(list.length ? list : [{ src: im.currentSrc || im.src, title: im.alt }], id === 'shotMain' ? 1 : 0);
      });
    });
    document.getElementById('spLbClose').addEventListener('click', closeLb);
    document.getElementById('spLbPrev').addEventListener('click', function (e) { e.stopPropagation(); openLb(lbItems, lbIdx - 1); });
    document.getElementById('spLbNext').addEventListener('click', function (e) { e.stopPropagation(); openLb(lbItems, lbIdx + 1); });
    lb.addEventListener('click', function (e) { if (e.target === lb) closeLb(); });
    document.addEventListener('keydown', function (e) {
      if (!lb.classList.contains('on')) return;
      if (e.key === 'Escape') closeLb();
      if (e.key === 'ArrowLeft') openLb(lbItems, lbIdx - 1);
      if (e.key === 'ArrowRight') openLb(lbItems, lbIdx + 1);
    });
  }
})();
