/* SwiftPOS site-config — Super Admin (Landing/Product Manager) se aayi setting
   site par lagata hai. Server band / config khaali ho to site jaisi hai waisi
   rehti hai (fail silently, static content hi dikhta hai). */
(function () {
  'use strict';
  var LICENCE_API = 'https://admin.swiftpos.cv';
  window.SwiftPOS = window.SwiftPOS || {};
  window.SwiftPOS.LICENCE_API = LICENCE_API;

  function txt(el, v) { if (el && v) el.textContent = v; }
  function inr(n) { return '₹' + Number(n).toLocaleString('en-IN'); }

  /* English guard — the public page is English-only. Admin-panel copy can
     be Hinglish (e.g. plan blurbs); anything that reads as Hinglish or
     Devanagari never reaches the page — the static English copy (or the
     English default below) shows instead, whatever the panel holds. */
  var HINGLISH = /[\u0900-\u097F]|\b(mahine|mahina|bachat|kabhi|nahi|nahin|zyada|dukaan|saal|wala|wali|wale|ke liye|aur|bhi|sirf|muft|chalu|karo|hai|hain|mein|bina|saath|roz|aaj|paisa|paise|rupaye|sasta|mehenga|badhiya|accha|theek|samajh|bhai|yaar|kya|kyun|kaise|kab|kahan|yeh|mera|meri|aapka|aapki|tumhara|hamara|chahiye|milega|milegi|hoga|hogi|rahega|jayega|aayega|karna|karne|bharosa|zaroor|bilkul|ekdam|poora|poori|sabhi|kuch|koi|jaisa|jaisi|tarah|baithey|baithe|ghar|khata wala|udhaar|grahak|becho|kharido)\b/i;
  function isHinglish(v) { return typeof v === 'string' && HINGLISH.test(v); }
  function englishOr(v, fallback) { return (v && !isHinglish(v)) ? v : (fallback || ''); }

  var PLAN_BLURB_EN = {
    trial: '3 devices, full access for 5 days. Once per account. When it ends, your data stays visible and exportable — upgrade and your remaining days are adjusted.',
    pro_month: '3 devices. Sync via your own database — your data never touches our servers.',
    pro_year: '3 devices. Save ₹1,989 a year — almost 4 months’ worth.',
    lifetime: '3 devices. Pay once, never renew again.'
  };
  /* False-claim guard: sync runs on the customer's own database and AI
     uses the customer's own key, so panel copy promising included
     "cloud sync" / "AI assistant" never reaches the page. */
  var MISLEADING = /cloud sync|ai assistant|sync included|ai included/i;
  function englishBlurb(plan) {
    if (!plan) return '';
    if (plan.blurb && !isHinglish(plan.blurb) && !promisesFree(plan.blurb) && !MISLEADING.test(plan.blurb)) return plan.blurb;
    if (PLAN_BLURB_EN[plan.id]) return PLAN_BLURB_EN[plan.id];
    var d = Number(plan.devices) || 0;
    return d ? d + (d === 1 ? ' device' : ' devices') + ' · full SwiftPOS for your shop'
             : 'Full SwiftPOS for your shop';
  }
  /* No-free-plan guard (owner decision, 20 Dec 2026): panel copy that
     promises a free plan / ₹0 start never reaches the page, whatever the
     panel holds — the static honest copy shows instead. */
  var FREE_PROMISE = /\b(start|get|claim|activate|join)\b[^.!?]{0,30}\bfree\b|\bfree\s+(plan|forever|trial|start|licence|license)\b|₹\s*0\b|\bno card needed\b/i;
  function promisesFree(v) { return typeof v === 'string' && FREE_PROMISE.test(v); }
  function honestOr(v, fallback) { return (v && !isHinglish(v) && !promisesFree(v)) ? v : (fallback || ''); }
  window.SwiftPOS.promisesFree = promisesFree;
  window.SwiftPOS.isHinglish = isHinglish;
  window.SwiftPOS.englishOr = englishOr;
  window.SwiftPOS.englishBlurb = englishBlurb;

  /* Owner WhatsApp — panel number wins when set, this is the standing one. */
  var DEFAULT_WHATSAPP = '917703933241';

  function apply(cfg) {
    if (!cfg || typeof cfg !== 'object') return;
    /* English guard on every panel-supplied string before anything renders
       (buy.js / account.js read the same sanitised plans). */
    cfg.announcement = honestOr(cfg.announcement);
    cfg.pricingNote = honestOr(cfg.pricingNote);
    if (cfg.hero) {
      cfg.hero.title = honestOr(cfg.hero.title);
      cfg.hero.subtitle = honestOr(cfg.hero.subtitle);
      cfg.hero.cta = honestOr(cfg.hero.cta);
    }
    /* The retired free plan never re-enters via panel config. */
    if (Array.isArray(cfg.plans)) cfg.plans = cfg.plans.filter(function (p) {
      return p && p.id !== 'free' && p.kind !== 'free';
    });
    if (Array.isArray(cfg.plans)) cfg.plans.forEach(function (p) {
      if (!p) return;
      p.blurb = englishBlurb(p);
      if (isHinglish(p.name)) p.name = '';
    });
    if (Array.isArray(cfg.faq)) cfg.faq = cfg.faq.filter(function (f) {
      return f && !isHinglish(f.q || f.question || '') && !isHinglish(f.a || f.answer || '')
        && !promisesFree(f.a || f.answer || '');
    });
    /* GST honesty: only claim a tax invoice when the server says the
       business is GST-registered. Flag missing/false = payment receipt. */
    cfg.gstRegistered = cfg.gstRegistered === true;
    window.SwiftPOS.gstRegistered = cfg.gstRegistered;
    document.querySelectorAll('[data-gst-doc]').forEach(function (el) {
      var off = el.getAttribute('data-gst-doc');
      el.textContent = cfg.gstRegistered
        ? off.replace(/payment receipt/i, function (m) {
            return m[0] === 'P' ? 'Tax invoice (GST included)' : 'tax invoice (GST included)';
          })
        : off;
    });
    /* Support email / legal profile / policy numbers — panel se live */
    if (cfg.supportEmail) {
      document.querySelectorAll('[data-cfg-support-email]').forEach(function (a) {
        a.href = 'mailto:' + cfg.supportEmail;
        if (/support@/i.test(a.textContent)) a.textContent = cfg.supportEmail;
      });
    }
    var legalEl = document.querySelector('[data-cfg-legal]');
    if (legalEl) {
      var bits = [];
      if (cfg.legalEntityName) bits.push(cfg.legalEntityName);
      if (cfg.companyAddress) bits.push(cfg.companyAddress);
      if (cfg.companyGstin) bits.push('GSTIN ' + cfg.companyGstin);
      if (cfg.grievance && cfg.grievance.name) bits.push('Grievance Officer: ' + cfg.grievance.name +
        (cfg.grievance.email ? ' · ' + cfg.grievance.email : '') +
        (cfg.grievance.phone ? ' · ' + cfg.grievance.phone : ''));
      if (bits.length) { legalEl.textContent = bits.join(' · '); legalEl.style.display = ''; }
    }
    if (cfg.refundWindowDays) document.querySelectorAll('[data-cfg-refund-days]').forEach(function (el) {
      el.textContent = cfg.refundWindowDays;
    });
    if (cfg.graceDays) document.querySelectorAll('[data-cfg-grace-days]').forEach(function (el) {
      el.textContent = cfg.graceDays;
    });
    /* Trial CTA har jagah trial plan se — price/din badle to sab badle */
    var trial = Array.isArray(cfg.plans) ? cfg.plans.find(function (p) { return p && p.id === 'trial'; }) : null;
    if (trial && trial.price != null && trial.durationDays) {
      var trialTxt = 'Test ' + trial.durationDays + ' days for ' + inr(trial.price);
      document.querySelectorAll('[data-cfg-trial-cta]').forEach(function (el) { el.textContent = trialTxt; });
      var sub = document.querySelector('[data-cfg-trial-sub]');
      if (sub) sub.textContent = 'Test the full app for ' + trial.durationDays + ' days for ' + inr(trial.price) +
        ', then pick a plan. Every plan covers ' + (trial.devices || 3) + ' devices.';
    }
    /* JSON-LD offers bhi panel prices se */
    try {
      var ld = document.querySelector('script[type="application/ld+json"]');
      if (ld && Array.isArray(cfg.plans)) {
        var data = JSON.parse(ld.textContent);
        (data['@graph'] || []).forEach(function (node) {
          if (Array.isArray(node.offers)) node.offers = cfg.plans.map(function (p) {
            return { '@type': 'Offer', name: p.name || p.id, price: String(p.price), priceCurrency: 'INR' };
          });
        });
        ld.textContent = JSON.stringify(data);
      }
    } catch (e) {}
    /* Stats linkage: panel may send cfg.stats {features, shopTypes, tests};
       until it does, the documented static numbers stay. */
    if (cfg.stats && typeof cfg.stats === 'object') {
      document.querySelectorAll('[data-stat]').forEach(function (el) {
        var v = cfg.stats[el.getAttribute('data-stat')];
        if (v != null && String(v).trim()) {
          el.textContent = v;
          if (el.hasAttribute('data-count')) el.setAttribute('data-count', String(v).replace(/[^0-9]/g, ''));
        }
      });
    }
    /* ROI + comparison maths recomputed from panel plan prices. */
    if (Array.isArray(cfg.plans)) {
      var byId = {};
      cfg.plans.forEach(function (p) { if (p && p.id) byId[p.id] = p; });
      var pm = byId.pro_month, py = byId.pro_year, tr = byId.trial, lt = byId.lifetime;
      if (py && py.price != null) window.SwiftPOS.yearlyPrice = Number(py.price);
      if (pm && py && pm.price != null && py.price != null) {
        var save = Number(pm.price) * 12 - Number(py.price);
        var perDay = Math.round(Number(py.price) / 365);
        var months = Number(pm.price) ? (save / Number(pm.price)) : 0;
        var badge = document.querySelector('[data-roi-badge]');
        if (badge && save > 0) badge.textContent = 'Save ' + inr(save) + '/yr · almost ' +
          Math.round(months) + ' months’ worth · ~' + inr(perDay) + '/day';
        var line = document.querySelector('[data-roi-line]');
        if (line && save > 0) line.innerHTML = 'Pro Yearly is ' + inr(py.price) + ' a year — about ' +
          '<b style="color:var(--text)">' + inr(perDay) + ' a day</b>. Monthly ' + inr(pm.price) +
          ' × 12 = ' + inr(Number(pm.price) * 12) + ', so Yearly saves exactly ' +
          '<b style="color:var(--text)">' + inr(save) + '</b> — almost ' + Math.round(months) +
          ' months’ worth of monthly payments.';
      }
      var cmp = {
        trial: tr && tr.price != null ? inr(tr.price) + ' / ' + (tr.durationDays || 5) + ' days' : '',
        pro_month: pm && pm.price != null ? inr(pm.price) + ' / month' : '',
        pro_year: py && py.price != null ? inr(py.price) + ' / year (about ' + inr(Math.round(Number(py.price) / 365)) + '/day)' : '',
        lifetime: lt && lt.price != null ? inr(lt.price) + ' one-time' : ''
      };
      document.querySelectorAll('[data-cmp-price]').forEach(function (el) {
        var v = cmp[el.getAttribute('data-cmp-price')];
        if (v) el.textContent = v;
      });
      var model = document.querySelector('[data-cmp-model]');
      if (model && tr && pm) model.textContent = inr(tr.price) + ' for a ' + (tr.durationDays || 5) +
        '-day test, then from ' + inr(pm.price) + '/month or pay once for Lifetime';
    }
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

    /* WhatsApp — panel number overrides the owner's standing number. */
    ensureWhatsApp(String(cfg.whatsapp || '').replace(/[^\d]/g, '') || DEFAULT_WHATSAPP);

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
            var suffix = plan.durationDays == null ? 'one-time'
              : plan.durationDays >= 300 ? '/year'
              : plan.durationDays >= 25 && plan.durationDays <= 40 ? '/month'
              : 'for ' + plan.durationDays + ' days';
            priceEl.innerHTML = inr(plan.price) + '<small>' + suffix + '</small>';
          }
          if (plan.blurb) txt(card.querySelector('p'), plan.blurb);
          /* Admin offer fields — shown only when really configured.
             Server still decides the charged price at checkout. */
          var now = Date.now();
          var dFrom = plan.discountFrom ? Date.parse(plan.discountFrom) : null;
          var dTo = plan.discountTo ? Date.parse(plan.discountTo) : null;
          var discountLive = plan.discountPrice != null && Number(plan.discountPrice) >= 0
            && Number(plan.discountPrice) > 0 && Number(plan.discountPrice) < Number(plan.price)
            && (dFrom == null || now >= dFrom) && (dTo == null || now <= dTo);
          if (discountLive && priceEl) {
            var suffix2 = plan.durationDays == null ? 'one-time'
              : plan.durationDays >= 300 ? '/year'
              : plan.durationDays >= 25 && plan.durationDays <= 40 ? '/month'
              : 'for ' + plan.durationDays + ' days';
            var pct = Math.round((1 - Number(plan.discountPrice) / Number(plan.price)) * 100);
            priceEl.innerHTML = '<s style="opacity:.55;font-size:.55em">' + inr(plan.price) + '</s> '
              + inr(plan.discountPrice) + '<small>' + suffix2 + ' · ' + pct + '% off</small>';
          }
          var meta = card.querySelector('.plan-meta');
          if (!meta) {
            meta = document.createElement('div');
            meta.className = 'plan-meta';
            meta.style.cssText = 'color:#ffcf8a;font-size:.82rem;font-weight:700';
            btn.parentNode.insertBefore(meta, btn);
          }
          var bits = [];
          if (plan.trialDays) bits.push(plan.trialDays + '-day trial included');
          if (plan.validTill) bits.push('Offer valid till ' + new Date(plan.validTill).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' }));
          var remaining = (plan.maxRedemptions != null)
            ? Number(plan.maxRedemptions) - Number(plan.redeemedCount || 0) : null;
          if (remaining != null && remaining > 0 && remaining <= 20) bits.push('Only ' + remaining + ' left at this price');
          meta.textContent = bits.join(' · ');
          if (plan.soldOut === true || (remaining != null && remaining <= 0)) {
            card.style.opacity = '.55';
            btn.textContent = 'Sold out';
            btn.setAttribute('aria-disabled', 'true');
            btn.style.pointerEvents = 'none';
          }
          if (plan.active === false) {
            card.style.opacity = '.45';
            btn.textContent = 'Currently unavailable';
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
          btn.type = 'button'; btn.className = 'faq-q'; btn.setAttribute('aria-expanded', i === 0 ? 'true' : 'false');
          var span = document.createElement('span'); span.textContent = q;
          btn.appendChild(span);
          btn.insertAdjacentHTML('beforeend', '<svg class="svg-ic" viewBox="0 0 24 24"><polyline points="6 9 12 15 18 9"/></svg>');
          var ans = document.createElement('div');
          ans.className = 'faq-a'; ans.textContent = a;
          btn.addEventListener('click', function () { var open = item.classList.toggle('open'); btn.setAttribute('aria-expanded', open ? 'true' : 'false'); });
          item.appendChild(btn); item.appendChild(ans);
          grid.appendChild(item);
        });
      }
    }

    /* Demo title + points */
    var demo = cfg.demo || {};
    txt(document.querySelector('[data-cfg="demo-title"]'), demo.title);
    if (Array.isArray(demo.points) && demo.points.length) {
      var caps = document.querySelectorAll('#demo .demo-points li');
      demo.points.forEach(function (p, i) {
        var label = englishOr(typeof p === 'string' ? p : (p.title || p.text || ''));
        var sub = englishOr(typeof p === 'string' ? '' : (p.description || p.desc || ''));
        if (caps[i]) {
          var b = caps[i].querySelector('b'), s = caps[i].querySelector('span');
          if (label) caps[i].innerHTML = '';
          if (label) { var bb = document.createElement('b'); bb.textContent = label; caps[i].appendChild(bb); }
          if (sub) { var ss = document.createElement('span'); ss.textContent = ' — ' + sub; caps[i].appendChild(ss); }
        }
      });
    }

    /* Features — container ho tabhi */
    var featBox = document.querySelector('[data-cfg="features"]');
    if (featBox && Array.isArray(cfg.features) && cfg.features.length) {
      featBox.innerHTML = '';
      featBox.style.cssText = 'display:grid;grid-template-columns:repeat(auto-fit,minmax(220px,1fr));gap:12px;margin-top:18px';
      cfg.features.forEach(function (f) {
        var title = englishOr(typeof f === 'string' ? f : (f.title || f.name || ''));
        var desc = englishOr(typeof f === 'string' ? '' : (f.description || f.desc || f.text || ''));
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
      var strip = document.getElementById('cfgShots');
      if (strip) {
        strip.innerHTML = '';
        cfg.screenshots.forEach(function (s) {
          if (!s || !(s.src || s.url)) return;
          var url = String(s.src || s.url);
          if (!/^(https:\/\/|\.\/)/.test(url)) return; /* safe URLs only */
          var fig = document.createElement('figure');
          fig.className = 'phone';
          var img = document.createElement('img');
          img.src = url; img.loading = 'lazy'; img.decoding = 'async';
          img.alt = englishOr(s.caption || s.title || 'SwiftPOS app screen');
          fig.appendChild(img);
          var capText = englishOr(s.caption || s.title || '');
          if (capText) { var cap = document.createElement('figcaption'); cap.textContent = capText; fig.appendChild(cap); }
          strip.appendChild(fig);
        });
        if (strip.children.length) strip.style.display = '';
      }
    }
  }

  /* WhatsApp float — always on, even if the config fetch fails. */
  function ensureWhatsApp(wa) {
    var waUrl = 'https://wa.me/' + wa + '?text=' + encodeURIComponent('Hello, I want to know more about SwiftPOS');
    document.querySelectorAll('[data-cfg-whatsapp]').forEach(function (a) {
      a.href = waUrl; a.target = '_blank'; a.rel = 'noopener'; a.style.display = '';
    });
    if (!document.querySelector('[data-cfg="whatsapp-float"]')) {
      var f = document.createElement('a');
      f.setAttribute('data-cfg', 'whatsapp-float');
      f.href = waUrl; f.target = '_blank'; f.rel = 'noopener';
      f.setAttribute('aria-label', 'Chat on WhatsApp');
      f.textContent = 'WhatsApp';
      f.style.cssText = 'position:fixed;right:16px;bottom:calc(16px + env(safe-area-inset-bottom));z-index:80;background:#25d366;color:#06351a;font-weight:800;font-size:14px;padding:13px 18px;border-radius:99px;text-decoration:none;box-shadow:0 12px 32px rgba(0,0,0,.45);font-family:system-ui';
      document.body.appendChild(f);
    }
  }

  function load() {
    ensureWhatsApp(DEFAULT_WHATSAPP);
    fetch(LICENCE_API + '/api/site-config', { headers: { 'Accept': 'application/json' } })
      .then(function (r) { return r.ok ? r.json() : null; })
      .then(function (d) { if (d) apply(d.config || d); })
      .catch(function () { /* chup-chaap: static site hi chalegi */ });
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', load);
  else load();
})();
