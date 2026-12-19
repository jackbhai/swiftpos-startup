/* SwiftPOS depth previews — chaos-to-calm drag slider, trade micro-cards,
   optional sound FX (off by default, Web Audio synth, no audio files).
   Only transform/opacity are animated. Lite mode on weak phones. */
(function () {
  'use strict';
  var reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var weak = (navigator.hardwareConcurrency || 8) <= 4 ||
    (navigator.deviceMemory || 8) <= 2 || reduced;
  if (weak) document.documentElement.classList.add('lite');

  /* Safety net: revealed content must never stay stuck invisible if the
     scroll observer misses (slow phone, restored scroll, JS hiccup). */
  setTimeout(function () {
    document.querySelectorAll('.ww:not(.in),.rise:not(.in)').forEach(function (el) {
      var r = el.getBoundingClientRect();
      if (r.top < window.innerHeight && r.bottom > 0) el.classList.add('in');
    });
  }, 2600);

  /* ---- sound FX: strictly off until the visitor turns it on ---- */
  var soundOn = false, actx = null;
  var soundBtn = document.getElementById('dSound');
  function tone(freq, dur, type, gain, when) {
    if (!soundOn || !actx) return;
    var t = actx.currentTime + (when || 0);
    var o = actx.createOscillator(), g = actx.createGain();
    o.type = type || 'sine'; o.frequency.value = freq;
    g.gain.setValueAtTime(gain || 0.05, t);
    g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    o.connect(g); g.connect(actx.destination);
    o.start(t); o.stop(t + dur + 0.02);
  }
  var fx = {
    tick: function () { tone(880, 0.05, 'triangle', 0.035); },
    beep: function () { tone(1320, 0.09, 'sine', 0.05); },
    chime: function () { tone(784, 0.16, 'sine', 0.05); tone(1175, 0.24, 'sine', 0.05, 0.1); }
  };
  if (soundBtn) soundBtn.addEventListener('click', function () {
    soundOn = !soundOn;
    soundBtn.setAttribute('aria-pressed', soundOn ? 'true' : 'false');
    document.getElementById('dSoundState').textContent = soundOn ? 'On' : 'Off';
    if (soundOn) {
      if (!actx) { try { actx = new (window.AudioContext || window.webkitAudioContext)(); } catch (e) { actx = null; } }
      if (actx && actx.state === 'suspended') actx.resume();
      fx.chime();
    }
  });

  /* ---- chaos -> calm drag slider (pointer + keyboard) ---- */
  var chaos = document.getElementById('dChaos'), handle = document.getElementById('dHandle');
  if (chaos && handle) {
    var dragging = false;
    function setP(p) {
      p = Math.max(4, Math.min(96, p));
      chaos.style.setProperty('--p', p);
      handle.setAttribute('aria-valuenow', String(Math.round(p)));
    }
    function fromEvent(e) {
      var r = chaos.getBoundingClientRect();
      setP(((e.clientX - r.left) / r.width) * 100);
    }
    chaos.addEventListener('pointerdown', function (e) {
      dragging = true; chaos.setPointerCapture(e.pointerId); fromEvent(e);
    });
    chaos.addEventListener('pointermove', function (e) { if (dragging) fromEvent(e); });
    ['pointerup', 'pointercancel'].forEach(function (ev) {
      chaos.addEventListener(ev, function () {
        if (dragging) { dragging = false; fx.tick(); }
      });
    });
    handle.addEventListener('keydown', function (e) {
      var p = Number(handle.getAttribute('aria-valuenow')) || 52;
      if (e.key === 'ArrowLeft') { setP(p - 4); e.preventDefault(); }
      if (e.key === 'ArrowRight') { setP(p + 4); e.preventDefault(); }
      if (e.key === 'Home') { setP(4); e.preventDefault(); }
      if (e.key === 'End') { setP(96); e.preventDefault(); }
    });
  }

  /* ---- step trackers (restaurant / delivery / job card) ---- */
  function buildSteps(box) {
    var names = (box.getAttribute('data-steps') || '').split(',');
    box.innerHTML = '';
    names.forEach(function (n, i) {
      var s = document.createElement('span');
      s.className = 'd-step' + (i === 0 ? ' on' : '');
      s.innerHTML = '<i aria-hidden="true"></i><small></small>';
      s.querySelector('small').textContent = n;
      box.appendChild(s);
    });
    return names;
  }
  document.querySelectorAll('[data-steps]').forEach(function (box) {
    var card = box.closest('.d-card');
    var btn = card ? card.querySelector('[data-advance]') : null;
    var names = buildSteps(box), at = 0;
    function paint() {
      Array.prototype.forEach.call(box.children, function (s, i) {
        s.classList.toggle('on', i === at);
        s.classList.toggle('done', i < at);
      });
      if (btn) btn.textContent = at >= names.length - 1
        ? 'Start again' : verbFor(box, names[at + 1]);
      if (box.id === 'dDelSteps') {
        var k = names.length > 1 ? at / (names.length - 1) : 0;
        var fill = document.getElementById('dDelFill');
        var parcel = document.getElementById('dParcel');
        if (fill) fill.style.transform = 'scaleX(' + k + ')';
        if (parcel) parcel.style.transform = 'translateX(' + (k * 100) + '%)';
      }
    }
    function verbFor(b, next) {
      if (b.id === 'dDelSteps') return next === 'Packed' ? 'Mark packed'
        : next === 'Out for delivery' ? 'Send out for delivery' : 'Mark delivered';
      return 'Move to ' + next;
    }
    if (btn) btn.addEventListener('click', function () {
      at = at >= names.length - 1 ? 0 : at + 1;
      paint();
      if (at === names.length - 1) fx.chime(); else fx.beep();
    });
    box._reset = function (newNames) {
      if (newNames) { box.setAttribute('data-steps', newNames); names = buildSteps(box); }
      at = 0; paint();
    };
    paint();
  });

  /* garage <-> electronics job card */
  var jobSwitch = document.getElementById('dJobSwitch');
  if (jobSwitch) {
    var garage = true;
    jobSwitch.addEventListener('click', function () {
      garage = !garage;
      document.getElementById('dJobTitle').textContent =
        garage ? 'Garage job tracker' : 'Electronics repair tracker';
      document.getElementById('dJobText').textContent = garage
        ? 'Job card #57 · Swift Dzire, brake pads + service. Tap to move the job.'
        : 'Job card #112 · Phone screen + battery, IMEI noted. Tap to move the job.';
      jobSwitch.textContent = garage ? 'See electronics' : 'See garage';
      var steps = document.getElementById('dJobSteps');
      if (steps && steps._reset) steps._reset();
      fx.tick();
    });
  }

  /* pharmacy same-salt swap */
  var swapBtn = document.getElementById('dSwapBtn');
  if (swapBtn) {
    var swapped = false;
    swapBtn.addEventListener('click', function () {
      swapped = !swapped;
      document.getElementById('dSwapName').textContent = swapped
        ? 'Brand B · Paracetamol 650mg (same salt)' : 'Brand A · Paracetamol 650mg';
      document.getElementById('dSwapPrice').textContent = swapped ? '₹22' : '₹34';
      swapBtn.textContent = swapped ? 'Back to Brand A' : 'Show same-salt substitute';
      fx.beep();
    });
  }

  /* data doctor mini-peek: 3 sample issues, health 68 -> 96 */
  var fixBtn = document.getElementById('dFix');
  if (fixBtn) {
    var fixed = false;
    fixBtn.addEventListener('click', function () {
      var issues = document.querySelectorAll('[data-issue]');
      var num = document.getElementById('dHealth');
      if (fixed) {
        fixed = false;
        issues.forEach(function (i) {
          i.classList.remove('fixed');
          i.querySelector('em').textContent = 'pending';
        });
        num.textContent = '68';
        fixBtn.textContent = 'Auto-fix sample issues';
        fx.tick();
        return;
      }
      fixed = true;
      fixBtn.disabled = true;
      issues.forEach(function (issue, i) {
        setTimeout(function () {
          issue.classList.add('fixed');
          issue.querySelector('em').textContent = 'fixed';
          fx.tick();
        }, reduced ? 0 : 260 * (i + 1));
      });
      var from = 68, to = 96, t0 = performance.now();
      (function step(t) {
        var k = reduced ? 1 : Math.min(1, (t - t0) / 900);
        num.textContent = String(Math.round(from + (to - from) * k));
        if (k < 1) requestAnimationFrame(step);
        else { fixBtn.disabled = false; fixBtn.textContent = 'Reset sample'; fx.chime(); }
      })(t0);
    });
  }
})();
