/* ==========================================================================
   SwiftPOS Ultra Interactive Layer
   1. Command Palette (Ctrl+K / Cmd+K)
   2. Dual-Screen Customer Display Live Mirror + Dynamic Amount-Lock QR Matrix
   3. Real-Product Verified Feature Explorer (Filter + Instant Search)
   4. Live EN / Hinglish Language Toggle
   5. Printable Startup Pitch Sheet Modal
   6. Real-Time Hero Acoustic Canvas Visualizer
   7. Chapter Scroll Spy
   ========================================================================== */

(function (global) {
  'use strict';

  const sfx = () => global.SwiftSFX;

  function toast(msg) {
    const el = document.getElementById('toastBanner');
    if (!el) return;
    el.textContent = msg;
    el.classList.add('show');
    clearTimeout(toast._t);
    toast._t = setTimeout(() => el.classList.remove('show'), 2600);
  }

  /* ------------------------------------------------------------------------
     1. Live Hero Acoustic Canvas Visualizer
     ------------------------------------------------------------------------ */
  let canvasBoost = 0;

  function pulseVoiceCanvas(strength = 1) {
    canvasBoost = Math.min(1.6, Math.max(canvasBoost, strength));
  }

  function initVoiceCanvas() {
    const canvas = document.getElementById('voiceCanvas');
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const prefersReduced = global.matchMedia('(prefers-reduced-motion: reduce)').matches;
    let phase = 0;
    let active = true;

    function resize() {
      const rect = canvas.getBoundingClientRect();
      const dpr = Math.min(global.devicePixelRatio || 1, 2);
      canvas.width = Math.max(120, Math.round(rect.width * dpr));
      canvas.height = Math.max(30, Math.round(rect.height * dpr));
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    }

    resize();
    global.addEventListener('resize', resize, { passive: true });
    document.addEventListener('visibilitychange', () => {
      active = !document.hidden;
      if (active) draw();
    });

    function draw() {
      if (!active) return;
      const w = canvas.getBoundingClientRect().width || 220;
      const h = canvas.getBoundingClientRect().height || 30;
      ctx.clearRect(0, 0, w, h);

      const ampBase = 3.6 + canvasBoost * 8.5;
      canvasBoost *= 0.94;
      phase += prefersReduced ? 0 : 0.095 + canvasBoost * 0.08;

      const waves = [
        { color: 'rgba(79, 70, 229, 0.9)', freq: 0.042, mult: 1.0, offset: 0 },
        { color: 'rgba(6, 182, 212, 0.78)', freq: 0.064, mult: 0.72, offset: 1.8 },
        { color: 'rgba(16, 185, 129, 0.65)', freq: 0.032, mult: 0.55, offset: 3.1 }
      ];

      waves.forEach((wv) => {
        ctx.beginPath();
        ctx.lineWidth = 2;
        ctx.strokeStyle = wv.color;
        for (let x = 0; x <= w; x += 3) {
          const env = Math.sin((x / w) * Math.PI);
          const y =
            h / 2 +
            Math.sin(x * wv.freq + phase + wv.offset) * ampBase * wv.mult * env;
          if (x === 0) ctx.moveTo(x, y);
          else ctx.lineTo(x, y);
        }
        ctx.stroke();
      });

      if (!prefersReduced) global.requestAnimationFrame(draw);
    }

    draw();

    // Hook into voice buttons inside phone & bento
    ['micTriggerBtn', 'voiceManualAdd'].forEach((id) => {
      const btn = document.getElementById(id);
      if (btn) btn.addEventListener('click', () => pulseVoiceCanvas(1.2));
    });
    document.addEventListener('click', (e) => {
      if (e.target.closest('.vchip, .token-trigger, .trade-pill')) {
        pulseVoiceCanvas(1.1);
      }
    });
  }

  /* ------------------------------------------------------------------------
     2. Dual-Screen Customer Display Live Mirror + Dynamic QR Matrix
     ------------------------------------------------------------------------ */
  const MIRROR_CATALOG = [
    { id: 'atta', name: 'Chakki Atta 2 kg', cat: 'Kirana', price: 96, gst: 5 },
    { id: 'doodh', name: 'Full Cream Doodh 1 L', cat: 'Dairy', price: 66, gst: 0 },
    { id: 'dolo', name: 'Dolo 650mg Strip', cat: 'Pharma', price: 34, gst: 12 },
    { id: 'coffee', name: 'Cold Coffee (Large)', cat: 'Cafe', price: 120, gst: 5 },
    { id: 'katli', name: 'Kaju Katli 0.500 kg', cat: 'Mithai', price: 480, gst: 5 },
    { id: 'bread', name: 'Whole Wheat Bread', cat: 'Bakery', price: 45, gst: 0 }
  ];

  function buildDeterministicQRSvg(seedNum) {
    const size = 11;
    const cell = 6;
    const pad = 4;
    const total = size * cell + pad * 2;
    let rects = '';

    const isFinder = (r, c) =>
      (r < 3 && c < 3) || (r < 3 && c >= size - 3) || (r >= size - 3 && c < 3);

    for (let r = 0; r < size; r++) {
      for (let c = 0; c < size; c++) {
        let on = false;
        if (isFinder(r, c)) {
          const lr = r >= size - 3 ? r - (size - 3) : r;
          const lc = c >= size - 3 ? c - (size - 3) : c;
          on = lr === 0 || lr === 2 || lc === 0 || lc === 2 || (lr === 1 && lc === 1);
        } else {
          const hash = ((r * 37 + c * 17 + seedNum * 13 + r * c * 7) % 19);
          on = hash % 2 === 0;
        }
        if (on) {
          rects += `<rect x="${pad + c * cell}" y="${pad + r * cell}" width="${cell}" height="${cell}" rx="1.2" fill="#0f172a"/>`;
        }
      }
    }
    return `<svg viewBox="0 0 ${total} ${total}" width="78" height="78" role="img" aria-label="Dynamic UPI QR for exact bill amount"><rect width="${total}" height="${total}" rx="6" fill="#ffffff"/>${rects}</svg>`;
  }

  function initSecondScreenMirror() {
    const quickHost = document.getElementById('mirrorCatalogBtns');
    const lastEl = document.getElementById('mirrorLastItem');
    const listEl = document.getElementById('mirrorCartList');
    const countEl = document.getElementById('mirrorItemCount');
    const gstEl = document.getElementById('mirrorGstAmt');
    const totalEl = document.getElementById('mirrorTotalAmt');
    const qrHost = document.getElementById('mirrorQrBox');
    const clearBtn = document.getElementById('mirrorClearBtn');
    const payBtn = document.getElementById('mirrorPayBtn');
    const pulseBadge = document.getElementById('mirrorSyncTag');

    if (!quickHost || !listEl || !totalEl || !qrHost) return;

    let cart = [
      { ...MIRROR_CATALOG[0], qty: 1 },
      { ...MIRROR_CATALOG[1], qty: 1 }
    ];
    let lastLabel = 'Chakki Atta 2 kg — ₹96';

    quickHost.innerHTML = MIRROR_CATALOG.map(
      (item) =>
        `<button type="button" class="mirror-add-btn" data-id="${item.id}">
          <span><strong>${item.name}</strong><small>${item.cat} · ${item.gst}% GST</small></span>
          <b>+ ₹${item.price}</b>
        </button>`
    ).join('');

    function render() {
      let total = 0;
      let gst = 0;
      let count = 0;
      cart.forEach((c) => {
        total += c.price * c.qty;
        gst += (c.price * c.qty * c.gst) / (100 + c.gst);
        count += c.qty;
      });
      const roundedGst = Math.round(gst * 100) / 100;

      if (lastEl) lastEl.textContent = lastLabel;
      if (countEl) countEl.textContent = `${count} item${count === 1 ? '' : 's'}`;
      if (gstEl) gstEl.textContent = `₹${roundedGst.toFixed(2)}`;
      totalEl.textContent = `₹${total.toLocaleString('en-IN')}`;
      qrHost.innerHTML = buildDeterministicQRSvg(total + count * 11);

      if (!cart.length) {
        listEl.innerHTML = `<div class="mirror-empty">Waiting for cashier scan...</div>`;
      } else {
        listEl.innerHTML = cart
          .map(
            (c) => `
            <div class="mirror-row">
              <span>${c.name}</span>
              <div class="mirror-qty">
                <button type="button" data-op="dec" data-id="${c.id}" aria-label="Decrease quantity">-</button>
                <b>${c.qty}</b>
                <button type="button" data-op="inc" data-id="${c.id}" aria-label="Increase quantity">+</button>
              </div>
              <strong>₹${c.price * c.qty}</strong>
            </div>`
          )
          .join('');
      }

      if (pulseBadge) {
        pulseBadge.textContent = 'SYNCED 0ms';
        pulseBadge.classList.add('flash');
        setTimeout(() => pulseBadge.classList.remove('flash'), 300);
      }
    }

    quickHost.addEventListener('click', (e) => {
      const btn = e.target.closest('.mirror-add-btn');
      if (!btn) return;
      const item = MIRROR_CATALOG.find((x) => x.id === btn.dataset.id);
      if (!item) return;
      const existing = cart.find((x) => x.id === item.id);
      if (existing) existing.qty++;
      else cart.push({ ...item, qty: 1 });
      lastLabel = `${item.name} — ₹${item.price}`;
      if (sfx()) sfx().playScanBeep();
      pulseVoiceCanvas(0.9);
      render();
    });

    listEl.addEventListener('click', (e) => {
      const b = e.target.closest('button[data-op]');
      if (!b) return;
      const idx = cart.findIndex((x) => x.id === b.dataset.id);
      if (idx === -1) return;
      if (b.dataset.op === 'inc') cart[idx].qty++;
      else {
        cart[idx].qty--;
        if (cart[idx].qty <= 0) cart.splice(idx, 1);
      }
      if (sfx()) sfx().playClick();
      render();
    });

    if (clearBtn) {
      clearBtn.addEventListener('click', () => {
        cart = [];
        lastLabel = 'Cart cleared — ready for next customer';
        if (sfx()) sfx().playClick();
        render();
      });
    }

    if (payBtn) {
      payBtn.addEventListener('click', () => {
        if (!cart.length) {
          toast('Add an item first to settle bill.');
          return;
        }
        const amt = totalEl.textContent;
        lastLabel = `Payment Verified (${amt}) — Thank you!`;
        if (sfx()) sfx().playRegisterSuccess();
        if (global.swiftWebGL) global.swiftWebGL.pulseBurst();
        toast(`Customer display confirmed ${amt} via Dynamic UPI QR!`);
        render();
      });
    }

    render();
  }

  /* ------------------------------------------------------------------------
     3. Real-Product Feature Explorer (Verified from FEATURES.md)
     ------------------------------------------------------------------------ */
  const VERIFIED_FEATURES = [
    { cat: 'Voice & Billing', title: 'Hindi & Hinglish Voice Billing', desc: 'Speak items, quantities and weights naturally straight into the live cart.' },
    { cat: 'Voice & Billing', title: 'Fuzzy SKU & Brand Search', desc: 'Tolerates local spellings across product name, barcode, SKU and brand.' },
    { cat: 'Voice & Billing', title: 'Weight Quick Keys & PLU', desc: 'Decimal quantities and weigh-barcode support for loose kirana & mithai items.' },
    { cat: 'Voice & Billing', title: 'Unlimited Parked / Held Bills', desc: 'Pause any customer bill mid-queue and recall it with one tap.' },
    { cat: 'Voice & Billing', title: 'Exchange & Buyback Netting', desc: 'Record old-device buyback or garment exchanges directly inside the invoice.' },
    { cat: 'Payments & UPI', title: 'Multi-Mode Split Payment', desc: 'Split any bill across Cash, UPI, Card, Wallet, Khata Credit and Gift Card.' },
    { cat: 'Payments & UPI', title: 'NPCI Dynamic Amount-Lock QR', desc: 'Generates exact-amount UPI QR codes plus GPay, PhonePe & Paytm deep links.' },
    { cat: 'Payments & UPI', title: 'Gift Card & Wallet Codes', desc: 'Validate gift card balances live and calculate remaining split leg.' },
    { cat: 'Payments & UPI', title: 'Loyalty Points Redemption', desc: 'Earn and redeem customer loyalty points directly at checkout.' },
    { cat: 'Receipts & HW', title: '21 Built-In Receipt Templates', desc: '58mm, 80mm, Mithai FSSAI, Pharmacy Rx, Token Slip, Gift Copy & A4 GST.' },
    { cat: 'Receipts & HW', title: 'Custom Mustache Template Editor', desc: '40+ documented invoice tokens with live HTML preview & test print.' },
    { cat: 'Receipts & HW', title: 'Bluetooth & USB ESC/POS Print', desc: 'Direct browser thermal printing + cash drawer solenoid kick pulse.' },
    { cat: 'Receipts & HW', title: 'Customer-Facing Second Screen', desc: 'Mirrors last scanned item, running total and live dynamic UPI QR.' },
    { cat: 'Receipts & HW', title: 'WhatsApp PNG & Text Share', desc: 'Send styled receipt images or formatted text bills with zero SMS fees.' },
    { cat: 'Khata & GST', title: 'Auto-Adjusting Khata Ledger', desc: 'Credit sales post automatically and adjust balances on future bills.' },
    { cat: 'Khata & GST', title: 'GSTR Reports & Tally Export', desc: 'Tax-slab summaries, e-invoice JSON, day-close Z-report and Indian words total.' },
    { cat: 'Khata & GST', title: 'Dead-Stock & Margin Analytics', desc: 'Spots slow-moving inventory before working capital gets trapped on shelves.' },
    { cat: 'Khata & GST', title: 'What-If Pricing & Targets Lab', desc: 'Simulate margin shifts and track monthly shop or staff sales targets.' },
    { cat: 'Inventory', title: '27,555+ SKU Universal Import', desc: 'Chunked CSV/JSON schema auto-detection with 40+ field alias mappings.' },
    { cat: 'Inventory', title: 'Pharmacy FEFO Batch & Expiry', desc: 'Automatically surfaces nearest-expiry batches during medical billing.' },
    { cat: 'Inventory', title: 'Smart Auto-Reorder POs', desc: 'Generates purchase orders from low-stock thresholds & vendor records.' },
    { cat: 'Security & Sync', title: 'BYO Firebase / Supabase / REST', desc: 'Multi-device cloud sync with zero vendor proxy — keys stay on device.' },
    { cat: 'Security & Sync', title: 'Staff PINs & Cashier Isolation', desc: 'Prevents cashiers from viewing cost margins or issuing unauthorized refunds.' },
    { cat: 'Security & Sync', title: 'Self-Repair Diagnostics Doctor', desc: 'Checks IndexedDB persistence, schema health and repairs sync drift locally.' }
  ];

  function initFeatureExplorer() {
    const filterHost = document.getElementById('explorerFilters');
    const searchEl = document.getElementById('explorerSearch');
    const gridHost = document.getElementById('explorerGrid');
    const countEl = document.getElementById('explorerCount');
    if (!filterHost || !gridHost) return;

    const cats = ['All', ...new Set(VERIFIED_FEATURES.map((f) => f.cat))];
    let activeCat = 'All';

    filterHost.innerHTML = cats
      .map(
        (c, i) =>
          `<button type="button" class="exp-pill${i === 0 ? ' active' : ''}" data-cat="${c}">${c}</button>`
      )
      .join('');

    function render() {
      const q = (searchEl?.value || '').trim().toLowerCase();
      const filtered = VERIFIED_FEATURES.filter((f) => {
        const catOk = activeCat === 'All' || f.cat === activeCat;
        const qOk =
          !q ||
          f.title.toLowerCase().includes(q) ||
          f.desc.toLowerCase().includes(q) ||
          f.cat.toLowerCase().includes(q);
        return catOk && qOk;
      });

      if (countEl) {
        countEl.textContent = `Showing ${filtered.length} highlighted modules of 568+ documented features`;
      }

      if (!filtered.length) {
        gridHost.innerHTML = `<div class="exp-empty">No matching module found. Try searching "UPI", "Khata", "FEFO", or "Print".</div>`;
        return;
      }

      gridHost.innerHTML = filtered
        .map(
          (f) => `
          <article class="exp-card">
            <span class="exp-cat">${f.cat}</span>
            <h4>${f.title}</h4>
            <p>${f.desc}</p>
          </article>`
        )
        .join('');
    }

    filterHost.addEventListener('click', (e) => {
      const b = e.target.closest('.exp-pill');
      if (!b) return;
      activeCat = b.dataset.cat;
      filterHost.querySelectorAll('.exp-pill').forEach((p) => p.classList.toggle('active', p === b));
      if (sfx()) sfx().playClick();
      render();
    });

    if (searchEl) searchEl.addEventListener('input', render);
    render();
  }

  /* ------------------------------------------------------------------------
     4. Command Palette (Ctrl+K / Cmd+K)
     ------------------------------------------------------------------------ */
  function initCommandPalette() {
    const backdrop = document.getElementById('cmdBackdrop');
    const input = document.getElementById('cmdInput');
    const list = document.getElementById('cmdList');
    const openBtns = document.querySelectorAll('[data-open-cmd]');
    if (!backdrop || !input || !list) return;

    const actions = [
      { group: 'Navigate', label: 'Hero & Voice Counter', hint: '#top', run: () => go('#top') },
      { group: 'Navigate', label: 'Interactive Bento Mini-Apps', hint: '#capabilities', run: () => go('#capabilities') },
      { group: 'Navigate', label: '11 Business Systems Explorer', hint: '#systems', run: () => go('#systems') },
      { group: 'Navigate', label: 'Dual-Screen Customer Mirror', hint: '#second-screen', run: () => go('#second-screen') },
      { group: 'Navigate', label: 'Feature Explorer (568+)', hint: '#explorer', run: () => go('#explorer') },
      { group: 'Navigate', label: 'Thermal & 6-Template Studio', hint: '#modules', run: () => go('#modules') },
      { group: 'Navigate', label: 'Offline Stress Lab', hint: '#offline-lab', run: () => go('#offline-lab') },
      { group: 'Navigate', label: 'Comparison & Savings Calculator', hint: '#compare', run: () => go('#compare') },
      { group: 'Navigate', label: 'Startup Program Pack', hint: '#startup', run: () => go('#startup') },
      { group: 'Navigate', label: 'Founder & Inquiry Brief', hint: '#founder', run: () => go('#founder') },
      { group: 'Systems', label: 'Inspect Restaurant (RMS) Mode', hint: 'Table / KOT', run: () => pickSys('restaurant') },
      { group: 'Systems', label: 'Inspect Pharmacy & Medical Mode', hint: 'FEFO / Rx', run: () => pickSys('pharmacy') },
      { group: 'Systems', label: 'Inspect Bakery & Mithai Mode', hint: '3-Dec Kg', run: () => pickSys('bakery') },
      { group: 'Systems', label: 'Inspect Electronics & Mobile Mode', hint: 'IMEI / EMI', run: () => pickSys('electronics') },
      { group: 'Systems', label: 'Inspect Auto Garage Mode', hint: 'Job Card', run: () => pickSys('garage') },
      { group: 'Templates', label: 'Load Kitchen KOT Slip', hint: 'No prices', run: () => pickTpl('kot') },
      { group: 'Templates', label: 'Load UPI Pay-First QR Slip', hint: 'Dynamic QR', run: () => pickTpl('upiqr') },
      { group: 'Templates', label: 'Load Pharmacy Rx Template', hint: 'Batch / Exp', run: () => pickTpl('pharmacy') },
      { group: 'Actions', label: 'Open Printable Startup Pitch Sheet', hint: 'PDF / Copy', run: () => openPitchModal() },
      { group: 'Theme', label: 'Switch Theme: Hybrid Luxury', hint: 'Light + Dark', run: () => pickTheme('hybrid') },
      { group: 'Theme', label: 'Switch Theme: Pure Light', hint: 'Daylight', run: () => pickTheme('light') },
      { group: 'Theme', label: 'Switch Theme: Midnight Aurora', hint: 'Full Dark', run: () => pickTheme('midnight') },
      { group: 'Actions', label: 'Toggle Web Audio POS Sound FX', hint: 'SFX', run: () => document.getElementById('sfxToggle')?.click() },
      { group: 'External', label: 'Launch Live SwiftPOS Pro', hint: 'GitHub Pages', run: () => window.open('https://jackbhai.github.io/swiftpos-pro/', '_blank', 'noopener') }
    ];

    function go(selector) {
      const target = document.querySelector(selector);
      if (target) target.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
    function pickSys(id) {
      go('#systems');
      setTimeout(() => document.querySelector(`.sys-btn[data-sys="${id}"]`)?.click(), 180);
    }
    function pickTpl(id) {
      go('#modules');
      setTimeout(() => document.querySelector(`.tpl-pill[data-tpl="${id}"]`)?.click(), 180);
    }
    function pickTheme(t) {
      document.querySelector(`.theme-pill[data-theme-choice="${t}"]`)?.click();
    }

    let selectedIdx = 0;
    let visibleActions = actions;

    function renderList() {
      const q = input.value.trim().toLowerCase();
      visibleActions = actions.filter(
        (a) =>
          !q ||
          a.label.toLowerCase().includes(q) ||
          a.group.toLowerCase().includes(q) ||
          a.hint.toLowerCase().includes(q)
      );
      selectedIdx = Math.min(selectedIdx, Math.max(0, visibleActions.length - 1));

      if (!visibleActions.length) {
        list.innerHTML = `<div class="cmd-empty">No matching command or module.</div>`;
        return;
      }

      list.innerHTML = visibleActions
        .map(
          (a, i) => `
          <button type="button" class="cmd-item${i === selectedIdx ? ' active' : ''}" data-idx="${i}">
            <span><small class="cmd-group">${a.group}</small>${a.label}</span>
            <kbd>${a.hint}</kbd>
          </button>`
        )
        .join('');
    }

    function open() {
      backdrop.classList.add('open');
      input.value = '';
      selectedIdx = 0;
      renderList();
      setTimeout(() => input.focus(), 40);
      if (sfx()) sfx().playClick();
    }

    function close() {
      backdrop.classList.remove('open');
    }

    openBtns.forEach((b) => b.addEventListener('click', open));
    backdrop.addEventListener('click', (e) => {
      if (e.target === backdrop) close();
    });
    document.getElementById('cmdCloseBtn')?.addEventListener('click', close);

    input.addEventListener('input', () => {
      selectedIdx = 0;
      renderList();
    });

    input.addEventListener('keydown', (e) => {
      if (e.key === 'ArrowDown') {
        e.preventDefault();
        selectedIdx = Math.min(visibleActions.length - 1, selectedIdx + 1);
        renderList();
      } else if (e.key === 'ArrowUp') {
        e.preventDefault();
        selectedIdx = Math.max(0, selectedIdx - 1);
        renderList();
      } else if (e.key === 'Enter' && visibleActions[selectedIdx]) {
        e.preventDefault();
        const act = visibleActions[selectedIdx];
        close();
        act.run();
      }
    });

    list.addEventListener('click', (e) => {
      const btn = e.target.closest('.cmd-item');
      if (!btn) return;
      const act = visibleActions[Number(btn.dataset.idx)];
      if (act) {
        close();
        act.run();
      }
    });

    global.addEventListener('keydown', (e) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        if (backdrop.classList.contains('open')) close();
        else open();
      } else if (e.key === 'Escape' && backdrop.classList.contains('open')) {
        close();
      }
    });
  }

  /* ------------------------------------------------------------------------
     5. Live EN / Hinglish Language Toggle
     ------------------------------------------------------------------------ */
  const I18N = {
    en: {
      heroBadge: 'Voice-First · Offline-First Indian POS',
      heroLead:
        'Built for India\'s kirana stores, pharmacies, cafes, and counters. Bill in <b>Hindi or Hinglish voice</b>, track khata &amp; GST, print 80mm receipts, and run at <b>0 Mbps internet</b>.',
      capTitle: 'Every card below works live. Test it yourself.',
      sysTitle: 'One app. Eleven tailored shop personalities.',
      mirrorTitle: 'Cashier & customer, perfectly in sync.',
      offTitle: 'Cut the internet. Keep billing.',
      faqTitle: 'Frequently Asked Questions'
    },
    hi: {
      heroBadge: 'Bol Kar Bill Banayein · Bina Internet POS',
      heroLead:
        'Bharat ki kirana, medical, cafe aur retail dukaano ke liye banaya gaya. <b>Hindi ya Hinglish awaaz</b> me bill banayein, khata aur GST sambhalein, aur <b>0 Mbps internet</b> par bhi tez chalayein.',
      capTitle: 'Neeche har card live kaam karta hai. Khud test karein.',
      sysTitle: 'Ek hi app. Gyarah alag dukaano ka roop.',
      mirrorTitle: 'Cashier aur grahak ki screen — dono turant sync.',
      offTitle: 'Internet band ho jaye, billing kabhi nahi rukti.',
      faqTitle: 'Aam Sawaal aur Jawab'
    }
  };

  function initLangToggle() {
    const btns = document.querySelectorAll('.lang-pill');
    if (!btns.length) return;

    function apply(lang) {
      const d = I18N[lang] || I18N.en;
      btns.forEach((b) => b.classList.toggle('active', b.dataset.lang === lang));
      document.querySelectorAll('[data-i18n]').forEach((el) => {
        const key = el.dataset.i18n;
        if (d[key]) el.innerHTML = d[key];
      });
      if (sfx()) sfx().playClick();
      toast(lang === 'hi' ? 'Hinglish mode active!' : 'Global English mode active!');
    }

    btns.forEach((b) => {
      b.addEventListener('click', () => apply(b.dataset.lang));
    });
  }

  /* ------------------------------------------------------------------------
     6. Startup Printable Fact Sheet / Pitch Modal
     ------------------------------------------------------------------------ */
  const PITCH_TEXT = `SwiftPOS — Startup Fact Sheet (Verified, 2026)
Founder: Pranshu Rakheja (Uttam Nagar, Delhi, India)
Status: Early-stage, bootstrapped, live product (planning to raise)
Live Product: https://jackbhai.github.io/swiftpos-pro/
Scale: 11 business systems, 568+ documented features, 700+ automated tests per release, 27,555+ SKU import benchmark, 21 receipt templates
Model: Free Starter offline tier (INR 0, 1 device) + Optional Pro cloud/AI (INR 499/mo per shop) / One-time licence option

Live Today: Hindi/Hinglish voice billing, offline-first IndexedDB POS, GST/GSTR & Khata, UPI QR, WhatsApp bills, Bluetooth/USB ESC-POS print, BYO Firebase/Supabase/REST sync.
In Development: Natural-language AI shopkeeper assistant & voice-first onboarding.

Cloud/AI Use:
- Google Cloud / Vertex AI (Gemini): Hindi voice understanding & in-development assistant
- Microsoft Azure OpenAI: Regional voice billing & analytics
- AWS Bedrock / Sync: Voice intelligence & managed multi-device sync
- ElevenLabs: Hindi voice responses for shopkeepers
- Cloudflare Workers / Pages / R2: Low-latency sync & backups`;

  function openPitchModal() {
    const modal = document.getElementById('pitchModal');
    if (modal) modal.classList.add('open');
    if (sfx()) sfx().playClick();
  }

  function initPitchModal() {
    const modal = document.getElementById('pitchModal');
    if (!modal) return;
    document.querySelectorAll('[data-open-pitch]').forEach((b) => {
      b.addEventListener('click', openPitchModal);
    });
    document.getElementById('closePitchModal')?.addEventListener('click', () => modal.classList.remove('open'));
    modal.addEventListener('click', (e) => {
      if (e.target === modal) modal.classList.remove('open');
    });
    document.getElementById('copyPitchBtn')?.addEventListener('click', () => {
      if (navigator.clipboard) {
        navigator.clipboard.writeText(PITCH_TEXT).then(() => toast('Verified pitch sheet copied!'));
      } else {
        toast('Select text inside modal to copy.');
      }
    });
    document.getElementById('printPitchBtn')?.addEventListener('click', () => {
      global.print();
    });
  }

  /* ------------------------------------------------------------------------
     7. Scroll Chapter Dock Spy
     ------------------------------------------------------------------------ */
  function initChapterDock() {
    const links = document.querySelectorAll('.chapter-dock a');
    if (!links.length || !('IntersectionObserver' in global)) return;

    const map = new Map();
    links.forEach((a) => {
      const id = a.getAttribute('href')?.slice(1);
      if (id) map.set(id, a);
    });

    const io = new IntersectionObserver(
      (entries) => {
        entries.forEach((en) => {
          if (en.isIntersecting) {
            links.forEach((l) => l.classList.remove('active'));
            const match = map.get(en.target.id);
            if (match) match.classList.add('active');
          }
        });
      },
      { rootMargin: '-35% 0px -55% 0px', threshold: 0 }
    );

    map.forEach((_, id) => {
      const el = document.getElementById(id);
      if (el) io.observe(el);
    });
  }

  global.SwiftUltra = {
    pulseVoiceCanvas,
    init() {
      initVoiceCanvas();
      initSecondScreenMirror();
      initFeatureExplorer();
      initCommandPalette();
      initLangToggle();
      initPitchModal();
      initChapterDock();
    }
  };
})(window);
