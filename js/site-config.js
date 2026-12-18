/* SwiftPOS site-config — Super Admin (Landing/Product Manager) se aayi setting
   site par lagata hai. Server band / config khaali ho to site jaisi hai waisi
   rehti hai (fail silently, static content hi dikhta hai). */
(function () {
  'use strict';
  var LICENCE_API = 'https://swiftpos-api.omni-jackbhai.workers.dev';
  window.SwiftPOS = window.SwiftPOS || {};
  window.SwiftPOS.LICENCE_API = LICENCE_API;

  function txt(el, v) { if (el && v) el.textContent = v; }
  function inr(n) { return '₹' + Number(n).toLocaleString('en-IN'); }

  function apply(cfg) {
    if (!cfg || typeof cfg !== 'object') return;
    window.SwiftPOS.config = cfg;
    window.SwiftPOS.plans = Array.isArray(cfg.plans) ? cfg.plans : null;
    try { document.dispatchEvent(new CustomEvent('swiftpos:config', { detail: cfg })); } catch (e) {}

    /* Announcement patti */
    if (cfg.announcement) {
      var bar = document.querySelector('[data-cfg="announcement"]');
      if (!bar) {
        bar = document.createElement('div');
        bar.setAttribute('data-cfg', 'announcement');
        bar.style.cssText = 'position:relative;z-index:60;background:linear-gradient(90deg,#0ea47e,#22d3a5);color:#03231a;text-align:center;font-weight:750;font-size:14px;padding:10px 16px;font-family:system-ui';
        document.body.insertBefore(bar, document.body.firstChild);
      }
      bar.textContent = cfg.announcement;
      bar.style.display = '';
    }

    /* Hero */
    var hero = cfg.hero || {};
    txt(document.querySelector('[data-cfg="hero-title"]'), hero.title);
    txt(document.querySelector('[data-cfg="hero-subtitle"]'), hero.subtitle);
    txt(document.querySelector('[data-cfg="hero-cta"]'), hero.cta);

    /* WhatsApp */
    var wa = String(cfg.whatsapp || '').replace(/[^\d]/g, '');
    if (wa) {
      var waUrl = 'https://wa.me/' + wa + '?text=' + encodeURIComponent('Namaste, mujhe SwiftPOS ke baare me jaanna hai');
      document.querySelectorAll('[data-cfg-whatsapp]').forEach(function (a) {
        a.href = waUrl; a.target = '_blank'; a.rel = 'noopener'; a.style.display = '';
      });
      if (!document.querySelector('[data-cfg="whatsapp-float"]')) {
        var f = document.createElement('a');
        f.setAttribute('data-cfg', 'whatsapp-float');
        f.href = waUrl; f.target = '_blank'; f.rel = 'noopener';
        f.setAttribute('aria-label', 'WhatsApp par baat karo');
        f.textContent = 'WhatsApp';
        f.style.cssText = 'position:fixed;right:16px;bottom:calc(16px + env(safe-area-inset-bottom));z-index:80;background:#25d366;color:#06351a;font-weight:800;font-size:14px;padding:13px 18px;border-radius:99px;text-decoration:none;box-shadow:0 12px 32px rgba(0,0,0,.45);font-family:system-ui';
        document.body.appendChild(f);
      }
    }

    /* Sections on/off — sections: { sectionId: true/false | {enabled} } */
    if (cfg.sections && typeof cfg.sections === 'object') {
      Object.keys(cfg.sections).forEach(function (id) {
        var v = cfg.sections[id];
        var on = (v && typeof v === 'object') ? (v.enabled !== false && v.on !== false) : !!v;
        var sec = document.getElementById(id) ||
          (id === 'hero' ? document.querySelector('section.hero') : null);
        if (sec) sec.style.display = on ? '' : 'none';
      });
    }

    /* Pricing cards — plan id se naam / keemat / blurb */
    if (Array.isArray(cfg.plans)) {
      cfg.plans.forEach(function (plan) {
        if (!plan || !plan.id) return;
        document.querySelectorAll('[data-buy-plan="' + plan.id + '"]').forEach(function (btn) {
          var card = btn.closest('.merge-plan') || btn.parentElement;
          if (!card) return;
          if (plan.name) txt(card.querySelector('h3'), plan.name);
          var priceEl = card.querySelector('.merge-price');
          if (priceEl && plan.price != null) {
            var suffix = plan.durationDays == null ? 'ek baar'
              : plan.durationDays >= 300 ? '/saal'
              : plan.durationDays >= 25 && plan.durationDays <= 40 ? '/mahina'
              : plan.durationDays + ' din';
            priceEl.innerHTML = inr(plan.price) + '<small>' + suffix + '</small>';
          }
          if (plan.blurb) txt(card.querySelector('p'), plan.blurb);
          if (plan.active === false) {
            card.style.opacity = '.45';
            btn.textContent = 'Abhi band hai';
            btn.setAttribute('aria-disabled', 'true');
            btn.style.pointerEvents = 'none';
          }
        });
      });
    }
    txt(document.querySelector('[data-cfg="pricing-note"]'), cfg.pricingNote);

    /* FAQ — config me sawaal hon to poora FAQ badal do */
    if (Array.isArray(cfg.faq) && cfg.faq.length) {
      var grid = document.querySelector('.faq-grid');
      if (grid) {
        grid.innerHTML = '';
        cfg.faq.forEach(function (f, i) {
          var q = f.q || f.question || '', a = f.a || f.answer || '';
          if (!q) return;
          var item = document.createElement('div');
          item.className = 'faq-item' + (i === 0 ? ' open' : '');
          var btn = document.createElement('button');
          btn.type = 'button'; btn.className = 'faq-q';
          var span = document.createElement('span'); span.textContent = q;
          btn.appendChild(span);
          btn.insertAdjacentHTML('beforeend', '<svg class="svg-ic" viewBox="0 0 24 24"><polyline points="6 9 12 15 18 9"/></svg>');
          var ans = document.createElement('div');
          ans.className = 'faq-a'; ans.textContent = a;
          btn.addEventListener('click', function () { item.classList.toggle('open'); });
          item.appendChild(btn); item.appendChild(ans);
          grid.appendChild(item);
        });
      }
    }

    /* Demo title + points */
    var demo = cfg.demo || {};
    txt(document.querySelector('[data-cfg="demo-title"]'), demo.title);
    if (Array.isArray(demo.points) && demo.points.length) {
      var caps = document.querySelectorAll('#demo .demo-card figcaption');
      demo.points.forEach(function (p, i) {
        var label = typeof p === 'string' ? p : (p.title || p.text || '');
        var sub = typeof p === 'string' ? '' : (p.description || p.desc || '');
        if (caps[i]) {
          var b = caps[i].querySelector('b'), s = caps[i].querySelector('span');
          if (b && label) b.textContent = (i + 1) + '. ' + label;
          if (s && sub) s.textContent = sub;
        }
      });
    }

    /* Features — container ho tabhi */
    var featBox = document.querySelector('[data-cfg="features"]');
    if (featBox && Array.isArray(cfg.features) && cfg.features.length) {
      featBox.innerHTML = '';
      featBox.style.cssText = 'display:grid;grid-template-columns:repeat(auto-fit,minmax(220px,1fr));gap:12px;margin-top:18px';
      cfg.features.forEach(function (f) {
        var title = typeof f === 'string' ? f : (f.title || f.name || '');
        var desc = typeof f === 'string' ? '' : (f.description || f.desc || f.text || '');
        if (!title) return;
        var card = document.createElement('div');
        card.style.cssText = 'border:1px solid rgba(127,160,150,.28);border-radius:14px;padding:16px';
        var h = document.createElement('b'); h.textContent = title;
        card.appendChild(h);
        if (desc) {
          var p = document.createElement('p');
          p.style.cssText = 'margin:6px 0 0;opacity:.75;font-size:14px';
          p.textContent = desc;
          card.appendChild(p);
        }
        featBox.appendChild(card);
      });
    }

    /* Screenshots — app-screens wali photos badlo */
    if (Array.isArray(cfg.screenshots) && cfg.screenshots.length) {
      var figs = document.querySelectorAll('#app-screens .merge-shot');
      cfg.screenshots.forEach(function (s, i) {
        if (!figs[i] || !s) return;
        var img = figs[i].querySelector('img');
        var cap = figs[i].querySelector('figcaption');
        if (img && (s.src || s.url)) { img.src = s.src || s.url; if (s.caption || s.title) img.alt = s.caption || s.title; }
        if (cap && (s.caption || s.title)) {
          var b = cap.querySelector('b');
          if (b) b.textContent = s.caption || s.title; else cap.textContent = s.caption || s.title;
        }
      });
    }
  }

  function load() {
    fetch(LICENCE_API + '/api/site-config', { headers: { 'Accept': 'application/json' } })
      .then(function (r) { return r.ok ? r.json() : null; })
      .then(function (d) { if (d) apply(d.config || d); })
      .catch(function () { /* chup-chaap: static site hi chalegi */ });
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', load);
  else load();
})();
