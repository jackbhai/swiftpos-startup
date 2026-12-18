/* ==========================================================================
   SwiftPOS Flagship Motion & Theme Controller
   Instant Hero · 3-Mode Live Theme Switcher · Bento Spotlight · Lenis + GSAP
   ========================================================================== */

(function (global) {
  'use strict';

  const FLOW_STEPS = [
    [
      '01',
      'Install',
      'Open SwiftPOS on any phone you already own. Zero terminals, zero server setup, live offline PWA in seconds.',
      'Live counter in minutes'
    ],
    [
      '02',
      'Speak',
      'Add items via Hindi or Hinglish voice, barcode scanner, or fuzzy SKU/salt search — whichever is fastest.',
      'First bill under 6s'
    ],
    [
      '03',
      'Bill',
      'Split payment (UPI + Cash + Card + Khata + Gift Card), dynamic NPCI QR, 21 thermal/A4 designs, and WhatsApp bills.',
      'Paper optional'
    ],
    [
      '04',
      'Khata',
      'Customer credit balances adjust automatically on every new purchase — zero paper register disputes.',
      'Clean daily ledger'
    ],
    [
      '05',
      'Sync',
      'Every transaction commits locally to IndexedDB in 0.4ms and syncs cleanly to Firebase, Supabase, or REST online.',
      'Zero downtime ever'
    ],
    [
      '06',
      'Grow',
      'Dead-stock alerts, GSTR/Tally exports, profit analytics, and upcoming AI shopkeeper Q&A drive smart stocking.',
      'Real-data decisions'
    ]
  ];

  function buildStaticVisuals() {
    // 1. Marquee strip
    const words = [
      'Hindi Voice Billing',
      '0ms Offline IndexedDB',
      '11 Business Systems',
      '568+ Features Shipped',
      '21 Receipt Templates',
      'Dynamic NPCI UPI QR',
      'Khata & GST Ready',
      '700+ Automated Tests',
      '27,555+ SKU Import',
      'WhatsApp PNG Bills'
    ];
    const m1 = document.getElementById('mtrack1');
    if (m1) m1.innerHTML = [...words, ...words].map((w) => `<span>${w}</span>`).join('');

    // 2. Analytics bar chart
    const bars = document.getElementById('bars');
    if (bars) {
      const heights = [42, 68, 54, 92, 78, 108, 95, 112, 88, 106, 82, 114];
      bars.innerHTML = '';
      heights.forEach((h) => {
        const b = document.createElement('i');
        b.dataset.h = String(h);
        b.style.height = h + 'px';
        bars.appendChild(b);
      });
    }

    // 3. Horizontal Workflow Cards & Step Pills
    const track = document.getElementById('flowTrack');
    const pillsHost = document.getElementById('flowStepPills');
    if (track) {
      track.innerHTML = FLOW_STEPS.map(
        (f, i) => `
        <article class="fcard${i === 0 ? ' active' : ''}" data-step="${i}">
          <div class="fno">STEP ${f[0]}</div>
          <h3>${f[1]}</h3>
          <p>${f[2]}</p>
          <div class="get"><b>Outcome</b>${f[3]}</div>
        </article>`
      ).join('');
    }
    if (pillsHost) {
      pillsHost.innerHTML = FLOW_STEPS.map(
        (f, i) =>
          `<button type="button" class="flow-step-pill${i === 0 ? ' active' : ''}" data-step="${i}">${f[0]} · ${f[1]}</button>`
      ).join('');
    }
  }

  function initThemeSwitcher() {
    const root = document.documentElement;
    const pills = document.querySelectorAll('.theme-pill');
    const stored = (() => {
      try {
        return localStorage.getItem('swiftpos_theme') || 'hybrid';
      } catch (e) {
        return 'hybrid';
      }
    })();

    function setTheme(key) {
      const valid = ['hybrid', 'light', 'midnight'].includes(key) ? key : 'hybrid';
      root.dataset.theme = valid;
      pills.forEach((p) => p.classList.toggle('active', p.dataset.themeChoice === valid));
      try {
        localStorage.setItem('swiftpos_theme', valid);
      } catch (e) {}
      if (global.swiftWebGL && global.swiftWebGL.setTheme) {
        global.swiftWebGL.setTheme(valid);
      }
    }

    pills.forEach((p) => {
      p.addEventListener('click', () => {
        setTheme(p.dataset.themeChoice);
        if (global.SwiftSFX) global.SwiftSFX.playClick();
      });
    });

    setTheme(stored);
  }

  function initBentoSpotlight() {
    const canHover = global.matchMedia('(hover: hover)').matches;
    document.querySelectorAll('.bento-card').forEach((card) => {
      card.addEventListener(
        'pointermove',
        (e) => {
          const r = card.getBoundingClientRect();
          const px = e.clientX - r.left;
          const py = e.clientY - r.top;
          card.style.setProperty('--mx', px + 'px');
          card.style.setProperty('--my', py + 'px');
          if (canHover) {
            const nx = px / r.width - 0.5;
            const ny = py / r.height - 0.5;
            card.style.transform = `perspective(1000px) translateY(-3px) rotateY(${(nx * 4.5).toFixed(2)}deg) rotateX(${(-ny * 4.5).toFixed(2)}deg)`;
          }
        },
        { passive: true }
      );
      if (canHover) {
        card.addEventListener('pointerleave', () => {
          card.style.transform = '';
        });
      }
    });
  }

  function initCursor() {
    if (!global.matchMedia('(hover: hover)').matches) return;
    const dot = document.getElementById('cursorDot');
    const ring = document.getElementById('cursorRing');
    if (!dot || !ring) return;

    let mx = global.innerWidth / 2;
    let my = global.innerHeight / 2;
    let rx = mx;
    let ry = my;
    let visible = false;

    global.addEventListener(
      'pointermove',
      (e) => {
        mx = e.clientX;
        my = e.clientY;
        if (!visible) {
          visible = true;
          dot.style.opacity = '1';
          ring.style.opacity = '1';
        }
        dot.style.left = mx + 'px';
        dot.style.top = my + 'px';

        const interactive = e.target.closest('[data-cursor], a, button, .sys-btn, .phone');
        if (interactive) {
          ring.classList.add('active');
          ring.textContent = interactive.dataset.cursor || '';
        } else {
          ring.classList.remove('active');
          ring.textContent = '';
        }
      },
      { passive: true }
    );

    function renderRing() {
      rx += (mx - rx) * 0.18;
      ry += (my - ry) * 0.18;
      ring.style.left = rx + 'px';
      ring.style.top = ry + 'px';
      global.requestAnimationFrame(renderRing);
    }
    renderRing();
  }

  function initScrollAndMotion() {
    const progressEl = document.getElementById('progress');
    const hudPctEl = document.getElementById('hudScrollPct');
    const hudTopBtn = document.getElementById('hudTopBtn');

    const prefersReduced = global.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const hasGSAP = Boolean(global.gsap && global.ScrollTrigger);

    // Lenis Smooth Scroll
    let lenis = null;
    if (global.Lenis && !prefersReduced) {
      lenis = new global.Lenis({
        duration: 1.05,
        easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
        smoothWheel: true
      });
    }

    // Smooth anchor navigation
    document.querySelectorAll('a[href^="#"]').forEach((anchor) => {
      anchor.addEventListener('click', (e) => {
        const href = anchor.getAttribute('href');
        if (!href || href === '#') return;
        const target = document.querySelector(href);
        if (!target) return;
        e.preventDefault();
        if (lenis) lenis.scrollTo(target, { offset: -74 });
        else target.scrollIntoView({ behavior: 'smooth' });
      });
    });

    if (hudTopBtn) {
      hudTopBtn.addEventListener('click', () => {
        if (lenis) lenis.scrollTo(0);
        else global.scrollTo({ top: 0, behavior: 'smooth' });
      });
    }

    const updateProgress = () => {
      const doc = document.documentElement;
      const max = Math.max(1, doc.scrollHeight - doc.clientHeight);
      const pct = Math.min(100, Math.max(0, (doc.scrollTop / max) * 100));
      if (progressEl) progressEl.style.width = pct.toFixed(2) + '%';
      if (hudPctEl) hudPctEl.textContent = String(Math.round(pct)).padStart(2, '0') + '%';
    };
    global.addEventListener('scroll', updateProgress, { passive: true });
    updateProgress();

    if (hasGSAP && !prefersReduced) {
      const gsap = global.gsap;
      const ScrollTrigger = global.ScrollTrigger;
      gsap.registerPlugin(ScrollTrigger);

      if (lenis) {
        lenis.on('scroll', ScrollTrigger.update);
        gsap.ticker.add((time) => lenis.raf(time * 1000));
        gsap.ticker.lagSmoothing(0);
      }

      // Instant, non-blocking hero entrance (starts visible / subtly glides up)
      gsap.from('.hero-title, .hero-lead, .hero-pills-stat, .hero .cta-row', {
        y: 18,
        duration: 0.65,
        stagger: 0.07,
        ease: 'power3.out',
        clearProps: 'transform'
      });

      gsap.from('#phone', {
        y: 26,
        duration: 0.75,
        ease: 'power3.out',
        clearProps: 'transform'
      });

      // Safe subtle transform reveals (never traps opacity at 0!)
      gsap.utils.toArray('.bento-card, .compare-wrap, .faq-item').forEach((card, i) => {
        gsap.from(card, {
          y: 20,
          duration: 0.5,
          delay: (i % 3) * 0.04,
          ease: 'power2.out',
          clearProps: 'transform',
          scrollTrigger: { trigger: card, start: 'top 94%', once: true }
        });
      });

      // Bars grow animation on enter
      ScrollTrigger.create({
        trigger: '#bars',
        start: 'top 90%',
        once: true,
        onEnter: () => {
          document.querySelectorAll('#bars i').forEach((b, i) => {
            gsap.fromTo(
              b,
              { scaleY: 0.15 },
              { scaleY: 1, duration: 0.7, delay: i * 0.04, ease: 'back.out(1.4)', clearProps: 'transform' }
            );
          });
        }
      });

      // Odometer counters
      document.querySelectorAll('.count').forEach((c) => {
        ScrollTrigger.create({
          trigger: c,
          start: 'top 92%',
          once: true,
          onEnter: () => {
            const target = Number(c.dataset.to || 0);
            const state = { val: 0 };
            gsap.to(state, {
              val: target,
              duration: 1.2,
              ease: 'power3.out',
              onUpdate: () => {
                c.textContent = Math.round(state.val).toLocaleString('en-IN');
              }
            });
          }
        });
      });

      // Horizontal Workflow Track (Scrubbed + Clickable Pills)
      const track = document.getElementById('flowTrack');
      const wrap = document.querySelector('.flow-wrap');
      const progBar = document.getElementById('flowProg');
      const pills = document.querySelectorAll('.flow-step-pill');

      if (track && wrap) {
        const setStepActive = (idx) => {
          [...track.children].forEach((card, i) => card.classList.toggle('active', i === idx));
          pills.forEach((p, i) => p.classList.toggle('active', i === idx));
        };

        const getDistance = () => Math.max(0, track.scrollWidth - wrap.clientWidth + 16);

        gsap.to(track, {
          x: () => -getDistance(),
          ease: 'none',
          scrollTrigger: {
            trigger: '#flow',
            start: 'top 25%',
            end: () => '+=' + Math.max(400, getDistance() * 0.85),
            scrub: 0.8,
            invalidateOnRefresh: true,
            onUpdate: (self) => {
              if (progBar) progBar.style.width = (self.progress * 100).toFixed(1) + '%';
              const idx = Math.min(
                FLOW_STEPS.length - 1,
                Math.floor(self.progress * FLOW_STEPS.length)
              );
              setStepActive(idx);
            }
          }
        });

        pills.forEach((pill) => {
          pill.addEventListener('click', () => {
            const idx = Number(pill.dataset.step);
            const ratio = idx / Math.max(1, FLOW_STEPS.length - 1);
            const dist = getDistance();
            if (progBar) progBar.style.width = (ratio * 100).toFixed(1) + '%';
            setStepActive(idx);
            gsap.to(track, { x: -(dist * ratio), duration: 0.55, ease: 'power3.out', overwrite: 'auto' });
          });
        });

        // Horizontal pointer drag / touch swipe
        let dragging = false;
        let dragStartX = 0;
        let baseX = 0;
        wrap.addEventListener('pointerdown', (e) => {
          dragging = true;
          dragStartX = e.clientX;
          baseX = Number(gsap.getProperty(track, 'x')) || 0;
        });
        global.addEventListener('pointermove', (e) => {
          if (!dragging) return;
          const dist = getDistance();
          const next = Math.max(-dist, Math.min(0, baseX + (e.clientX - dragStartX)));
          gsap.set(track, { x: next });
          const p = dist > 0 ? Math.abs(next) / dist : 0;
          if (progBar) progBar.style.width = (p * 100).toFixed(1) + '%';
        });
        global.addEventListener('pointerup', () => { dragging = false; });
      }

      global.addEventListener('load', () => ScrollTrigger.refresh());
    } else {
      document.querySelectorAll('.count').forEach((c) => {
        c.textContent = Number(c.dataset.to || 0).toLocaleString('en-IN');
      });
    }
  }

  function boot() {
    buildStaticVisuals();
    initThemeSwitcher();
    initBentoSpotlight();
    initCursor();
    if (global.SwiftSFX) global.SwiftSFX.init();
    if (global.SwiftWebGL) global.swiftWebGL = global.SwiftWebGL.init();
    if (global.SwiftSimulators) global.SwiftSimulators.init();
    if (global.SwiftUltra) global.SwiftUltra.init();
    initScrollAndMotion();
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', boot);
  } else {
    boot();
  }
})(window);

/* MERGE motion: reveal + tilt for screenshots/plans */
(function(){var rm=matchMedia('(prefers-reduced-motion: reduce)').matches;
var els=document.querySelectorAll('.merge-shot,.merge-plan,.merge-steps li');
if(rm||!('IntersectionObserver' in window)){return;}
els.forEach(function(e,i){e.style.opacity='0';e.style.transform='translateY(36px) scale(.97)';e.style.transition='opacity .7s cubic-bezier(.2,.7,.2,1) '+(i%4*70)+'ms,transform .7s cubic-bezier(.2,.7,.2,1) '+(i%4*70)+'ms';});
var io=new IntersectionObserver(function(en){en.forEach(function(x){if(x.isIntersecting){x.target.style.opacity='1';x.target.style.transform='';io.unobserve(x.target);}});},{threshold:.12});
els.forEach(function(e){io.observe(e);});
if(matchMedia('(hover:hover)').matches){document.querySelectorAll('[data-tilt]').forEach(function(c){
c.addEventListener('mousemove',function(ev){var r=c.getBoundingClientRect(),x=(ev.clientX-r.left)/r.width-.5,y=(ev.clientY-r.top)/r.height-.5;
c.style.transform='perspective(900px) rotateY('+(x*10)+'deg) rotateX('+(-y*10)+'deg) translateY(-4px)';});
c.addEventListener('mouseleave',function(){c.style.transform='';});});}
})();
