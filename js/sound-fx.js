/* SwiftPOS landing sound FX — premium Web Audio synth, zero audio files.
   OFF by default on every visit (browser autoplay rules + visitor choice).
   The AudioContext is created/resumed only after the visitor taps a
   Sound FX toggle. Checkout logic is untouched: plan picks, the consent
   tick, sheet opening and step/success moments are heard through event
   delegation + a MutationObserver, never by editing the buy flow.
   Reduced-motion / lite mode: softer volume, no whoosh, no shimmer. */
(function () {
  'use strict';

  var reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var on = false;
  var ctx = null, master = null, noiseBuf = null;
  var lastPlayed = {};

  function lite() {
    return reduced || document.documentElement.classList.contains('lite');
  }
  function scale() { return lite() ? 0.55 : 1; }

  function ensureCtx() {
    if (!ctx) {
      var AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) return false;
      try { ctx = new AC(); } catch (e) { ctx = null; return false; }
      /* Gentle chain: master gain -> soft compressor -> lowpass -> out.
         Keeps every tone smooth and incapable of a harsh spike. */
      master = ctx.createGain();
      master.gain.value = 0.9;
      var comp = ctx.createDynamicsCompressor();
      comp.threshold.value = -24; comp.knee.value = 18;
      comp.ratio.value = 4; comp.attack.value = 0.004; comp.release.value = 0.18;
      var lp = ctx.createBiquadFilter();
      lp.type = 'lowpass'; lp.frequency.value = 7200; lp.Q.value = 0.4;
      master.connect(comp); comp.connect(lp); lp.connect(ctx.destination);
    }
    if (ctx.state === 'suspended') ctx.resume();
    return true;
  }

  /* One soft note: fundamental + quiet octave harmonic, fast gentle
     attack, exponential decay. Optional pitch glide for whoosh-like tones. */
  function note(freq, opts) {
    opts = opts || {};
    var t = ctx.currentTime + (opts.delay || 0);
    var dur = opts.dur || 0.25;
    var peak = (opts.gain || 0.04) * scale();
    var g = ctx.createGain();
    g.gain.setValueAtTime(0.0001, t);
    g.gain.exponentialRampToValueAtTime(Math.max(peak, 0.0002), t + 0.012);
    g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    g.connect(master);
    [1, 2].forEach(function (mult, i) {
      if (i === 1 && lite()) return; /* no shimmer harmonic in lite mode */
      var o = ctx.createOscillator();
      o.type = opts.type || 'sine';
      o.frequency.setValueAtTime(freq * mult, t);
      if (opts.glide) {
        o.frequency.exponentialRampToValueAtTime(opts.glide * mult, t + dur);
      }
      var og = ctx.createGain();
      og.gain.value = i === 0 ? 1 : 0.32;
      o.connect(og); og.connect(g);
      o.start(t); o.stop(t + dur + 0.05);
    });
  }

  /* Filtered-noise whoosh for the checkout sheet opening. */
  function whoosh(up) {
    if (lite()) { note(880, { type: 'triangle', gain: 0.022, dur: 0.09 }); return; }
    if (!noiseBuf) {
      var len = Math.floor(ctx.sampleRate * 0.45);
      noiseBuf = ctx.createBuffer(1, len, ctx.sampleRate);
      var data = noiseBuf.getChannelData(0);
      for (var i = 0; i < len; i++) data[i] = Math.random() * 2 - 1;
    }
    var t = ctx.currentTime, dur = 0.38;
    var src = ctx.createBufferSource(); src.buffer = noiseBuf;
    var bp = ctx.createBiquadFilter();
    bp.type = 'bandpass'; bp.Q.value = 1.1;
    bp.frequency.setValueAtTime(up ? 480 : 1900, t);
    bp.frequency.exponentialRampToValueAtTime(up ? 2300 : 520, t + dur);
    var g = ctx.createGain();
    g.gain.setValueAtTime(0.0001, t);
    g.gain.exponentialRampToValueAtTime(0.055 * scale(), t + dur * 0.45);
    g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    src.connect(bp); bp.connect(g); g.connect(master);
    src.start(t); src.stop(t + dur + 0.05);
  }

  var sounds = {
    /* consent / switch tick */
    tick: function () { note(1567.98, { type: 'triangle', gain: 0.028, dur: 0.07 }); },
    untick: function () { note(1046.5, { type: 'triangle', gain: 0.02, dur: 0.07 }); },
    /* demo beep */
    beep: function () { note(1174.66, { gain: 0.035, dur: 0.14 }); },
    /* plan select: soft two-note chime */
    chime: function () {
      note(1318.51, { gain: 0.04, dur: 0.32 });
      note(1975.53, { gain: 0.03, dur: 0.42, delay: 0.07 });
    },
    /* checkout step completed: warm rising confirm */
    step: function () {
      note(880, { gain: 0.038, dur: 0.22 });
      note(1174.66, { gain: 0.04, dur: 0.34, delay: 0.09 });
    },
    /* payment / licence success: gentle major arpeggio */
    success: function () {
      [523.25, 659.25, 783.99, 1046.5].forEach(function (f, i) {
        note(f, { gain: 0.042, dur: i === 3 ? 0.85 : 0.4, delay: i * 0.095 });
      });
      if (!lite()) note(2093, { gain: 0.012, dur: 0.7, delay: 0.38 });
    },
    whoosh: function () { whoosh(true); },
    close: function () { whoosh(false); },
    toggleOn: function () {
      note(987.77, { gain: 0.036, dur: 0.26 });
      note(1479.98, { gain: 0.032, dur: 0.4, delay: 0.07 });
    },
    toggleOff: function () {
      note(659.25, { gain: 0.026, dur: 0.2 });
      note(493.88, { gain: 0.022, dur: 0.3, delay: 0.07 });
    }
  };

  function play(name) {
    if (!on || !sounds[name]) return;
    var now = Date.now();
    if (lastPlayed[name] && now - lastPlayed[name] < 140) return; /* no stutter */
    lastPlayed[name] = now;
    if (!ensureCtx()) return;
    try { sounds[name](); } catch (e) { /* audio must never break the page */ }
  }

  /* ---- toggles: header pill, mobile quick-jump chip, preview section ---- */
  var toggles = Array.prototype.slice.call(
    document.querySelectorAll('[data-sound-toggle]'));
  function paint() {
    toggles.forEach(function (btn) {
      btn.setAttribute('aria-pressed', on ? 'true' : 'false');
      btn.setAttribute('aria-label',
        'Sound FX ' + (on ? 'on. Tap to turn sound off.' : 'off. Tap to turn sound on.'));
      var state = btn.querySelector('[data-sound-state]');
      if (state) state.textContent = on ? 'On' : 'Off';
    });
  }
  function setOn(next) {
    if (next === on) { paint(); return; }
    if (next) {
      on = true;
      if (!ensureCtx()) { on = false; paint(); return; }
      paint();
      play('toggleOn');
    } else {
      play('toggleOff'); /* one soft goodbye, then silence */
      on = false;
      paint();
    }
  }
  toggles.forEach(function (btn) {
    btn.addEventListener('click', function () { setOn(!on); });
  });
  paint(); /* default OFF, every visit */

  document.addEventListener('visibilitychange', function () {
    if (!ctx) return;
    if (document.hidden) ctx.suspend();
    else if (on) ctx.resume();
  });

  /* ---- moments (delegation + observer; buy flow code untouched) ---- */

  /* Plan select anywhere on the landing, and plan cards in the chooser. */
  document.addEventListener('click', function (e) {
    if (!on || !e.target.closest) return;
    if (e.target.closest('[data-buy-plan],[data-buy-chooser]')) {
      play('chime');
      return;
    }
    var card = e.target.closest('.sp-sheet-box button');
    if (card && /₹/.test(card.textContent) &&
        !/continue|pay|apply|copy|done|close|back|change/i.test(card.textContent)) {
      play('chime');
    }
  }, true);

  /* Consent tick box (and any switch) ticked / unticked. */
  document.addEventListener('change', function (e) {
    var el = e.target;
    if (el && el.type === 'checkbox') play(el.checked ? 'tick' : 'untick');
  }, true);

  /* Checkout sheet: whoosh on open, step confirm as headings advance,
     success arpeggio on the payment-complete screen, chime on coupon. */
  var sheetState = new WeakMap();
  function sheetMoment(sheet) {
    var st = sheetState.get(sheet);
    if (!st) { st = { heading: '', coupon: false }; sheetState.set(sheet, st); }
    var h = sheet.querySelector('h3');
    var heading = h ? h.textContent.trim() : '';
    if (heading && heading !== st.heading) {
      var first = st.heading === '';
      st.heading = heading;
      if (/payment successful|licence created|payment complete/i.test(heading)) {
        play('success');
      } else if (!first &&
          /your plan|shop details|payment|confirm and activate/i.test(heading)) {
        play('step');
      }
    }
    if (!st.coupon && /Coupon applied/.test(sheet.textContent)) {
      st.coupon = true;
      play('chime');
    }
  }
  if (window.MutationObserver) {
    new MutationObserver(function (records) {
      records.forEach(function (r) {
        Array.prototype.forEach.call(r.addedNodes, function (n) {
          if (n.nodeType !== 1) return;
          var sheet = n.classList && n.classList.contains('sp-sheet-back')
            ? n : (n.querySelector ? n.querySelector('.sp-sheet-back') : null);
          if (sheet) { play('whoosh'); sheetMoment(sheet); }
        });
        Array.prototype.forEach.call(r.removedNodes, function (n) {
          if (n.nodeType === 1 && n.classList &&
              n.classList.contains('sp-sheet-back')) play('close');
        });
        var host = r.target && r.target.closest
          ? r.target.closest('.sp-sheet-back') : null;
        if (host) sheetMoment(host);
      });
    }).observe(document.body, { childList: true, subtree: true });
  }

  window.SwiftSound = {
    play: play,
    isOn: function () { return on; },
    setOn: setOn
  };
})();
