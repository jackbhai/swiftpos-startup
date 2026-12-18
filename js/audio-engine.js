/* ==========================================================================
   SwiftPOS Synthetic Web Audio Engine (Zero-Asset Offline SoundFX)
   Matches SwiftPOS Pro's dual-tone barcode beep, register chime & clicks
   ========================================================================== */

(function (global) {
  'use strict';

  class SoundFXEngine {
    constructor() {
      this.ctx = null;
      this.enabled = false;
      this.toggleBtn = null;
    }

    init() {
      this.toggleBtn = document.getElementById('sfxToggle');
      if (this.toggleBtn) {
        this.toggleBtn.addEventListener('click', () => this.toggle());
      }
    }

    ensureContext() {
      if (!this.ctx) {
        const AudioCtx = global.AudioContext || global.webkitAudioContext;
        if (!AudioCtx) return null;
        this.ctx = new AudioCtx();
      }
      if (this.ctx.state === 'suspended') {
        this.ctx.resume().catch(() => {});
      }
      return this.ctx;
    }

    toggle() {
      this.enabled = !this.enabled;
      if (this.enabled) {
        this.ensureContext();
        this.playChime();
      }
      if (this.toggleBtn) {
        this.toggleBtn.classList.toggle('on', this.enabled);
        const label = this.toggleBtn.querySelector('.sfx-label');
        if (label) label.textContent = this.enabled ? 'SFX ON' : 'SFX OFF';
      }
      return this.enabled;
    }

    playTone(freq, duration, type = 'sine', gainPeak = 0.08, delay = 0) {
      if (!this.enabled) return;
      const ctx = this.ensureContext();
      if (!ctx) return;

      const now = ctx.currentTime + delay;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = type;
      osc.frequency.setValueAtTime(freq, now);

      gain.gain.setValueAtTime(0.0001, now);
      gain.gain.exponentialRampToValueAtTime(gainPeak, now + 0.012);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);

      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(now);
      osc.stop(now + duration + 0.02);
    }

    playScanBeep() {
      // Crisp dual-tone supermarket scanner beep
      this.playTone(1760, 0.075, 'triangle', 0.06, 0);
      this.playTone(2349, 0.085, 'triangle', 0.055, 0.065);
    }

    playClick() {
      this.playTone(540, 0.045, 'sine', 0.04, 0);
    }

    playVoicePulse() {
      this.playTone(392, 0.09, 'sine', 0.035, 0);
      this.playTone(523.25, 0.11, 'sine', 0.03, 0.07);
    }

    playRegisterSuccess() {
      // Cash register ascending arpeggio chime
      const notes = [523.25, 659.25, 783.99, 1046.5];
      notes.forEach((n, idx) => {
        this.playTone(n, 0.16, 'triangle', 0.065, idx * 0.055);
      });
    }

    playDrawerKick() {
      // Mechanical ESC/POS solenoid pulse thud + latch
      this.playTone(110, 0.12, 'sawtooth', 0.09, 0);
      this.playTone(880, 0.08, 'square', 0.04, 0.06);
    }

    playChime() {
      this.playTone(659.25, 0.11, 'sine', 0.05, 0);
      this.playTone(987.77, 0.18, 'sine', 0.045, 0.08);
    }
  }

  global.SwiftSFX = new SoundFXEngine();
})(window);
