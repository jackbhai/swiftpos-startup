/* ==========================================================================
   SwiftPOS Interactive Simulators & Real-Product Telemetry
   1. Multi-Trade Hindi/Hinglish Voice Billing Counter + Speech API + Receipt/WhatsApp
   2. 11 Business Systems Explorer
   3. Thermal 80mm / ESC-POS Hardware Studio
   4. AI Shop Assistant Playground (In-Development Roadmap)
   5. Offline-First & Cloud Sync Stress Lab
   6. Ownership Savings Calculator + Startup Readiness Tabs + Inquiry Builder
   ========================================================================== */

(function (global) {
  'use strict';

  const sfx = () => global.SwiftSFX;

  function showToast(msg) {
    const el = document.getElementById('toastBanner');
    if (!el) return;
    el.textContent = msg;
    el.classList.add('show');
    clearTimeout(showToast._timer);
    showToast._timer = setTimeout(() => el.classList.remove('show'), 2800);
  }

  /* ------------------------------------------------------------------------
     1. Live IST Clock
     ------------------------------------------------------------------------ */
  function initClocks() {
    const update = () => {
      const t = new Date().toLocaleTimeString('en-IN', {
        timeZone: 'Asia/Kolkata',
        hour12: false
      });
      const c1 = document.getElementById('clock');
      const c2 = document.getElementById('clock2');
      if (c1) c1.textContent = t + ' IST';
      if (c2) c2.textContent = t + ' IST';
    };
    update();
    setInterval(update, 1000);
  }

  /* ------------------------------------------------------------------------
     2. Hero Interactive Voice Billing Simulator
     ------------------------------------------------------------------------ */
  const TRADES = {
    kirana: {
      title: 'Sharma Kirana Store',
      sub: 'Uttam Nagar · Delhi · Offline',
      demoSteps: [
        {
          say: '"Do kilo atta, ek litre doodh…"',
          items: [
            { name: 'Chakki Atta 2 kg', note: 'Voice parsed · 2 kg', price: 96 },
            { name: 'Full Cream Doodh 1 L', note: 'Voice parsed · 1 L', price: 66 }
          ]
        },
        {
          say: '"Barah ande aur ek bread bhi"',
          items: [
            { name: 'Farm Eggs × 12', note: 'Voice parsed · 12 pcs', price: 84 },
            { name: 'Brown Bread 400g', note: 'Voice parsed · 1 pack', price: 45 }
          ]
        }
      ],
      chips: [
        '3 kilo chawal, 1 litre sarso tel',
        '2 packet maggi aur 1 kilo cheeni',
        'Aadha kilo paneer, 4 amul butter'
      ]
    },
    cafe: {
      title: 'Chai & Roast QSR',
      sub: 'Hauz Khas · Token #042',
      demoSteps: [
        {
          say: '"Do cold coffee, ek masala chai…"',
          items: [
            { name: 'Cold Coffee (Large) × 2', note: 'Token #042 · Less ice', price: 240 },
            { name: 'Kulhad Masala Chai', note: 'Token #042 · Regular', price: 40 }
          ]
        },
        {
          say: '"Ek paneer sandwich aur brownie"',
          items: [
            { name: 'Grilled Paneer Sandwich', note: 'KOT sent to kitchen', price: 145 },
            { name: 'Warm Choco Brownie', note: 'Add-on · Ice cream', price: 110 }
          ]
        }
      ],
      chips: [
        '3 masala chai aur 2 bun maska',
        '1 cappuccino, 1 veg burger',
        '2 iced tea aur 1 peri fries'
      ]
    },
    pharmacy: {
      title: 'Arogya MedCare Rx',
      sub: 'Janakpuri · FEFO Batch Active',
      demoSteps: [
        {
          say: '"Do strip paracetamol, ek ORS…"',
          items: [
            { name: 'Paracetamol 650mg × 2', note: 'Batch B229 · Exp 04/27', price: 64 },
            { name: 'Electral ORS Powder', note: 'Batch E104 · 12% GST', price: 22 }
          ]
        },
        {
          say: '"Ek cough syrup aur thermometer"',
          items: [
            { name: 'Herbal Cough Syrup 100ml', note: 'Rx optional · Shelf R2', price: 118 },
            { name: 'Digital Thermometer', note: '1 yr warranty', price: 185 }
          ]
        }
      ],
      chips: [
        '1 strip dolo 650 aur 2 vitamin c',
        '1 crepe bandage, 1 dettol 100ml',
        '2 pantoprazole aur 1 digene'
      ]
    },
    bakery: {
      title: 'Bikaner Mithai & Bake',
      sub: 'Rajouri Garden · FSSAI Ready',
      demoSteps: [
        {
          say: '"Aadha kilo kaju katli, ek rasmalai…"',
          items: [
            { name: 'Kaju Katli 0.500 kg', note: '3-dec weight · 5% GST', price: 480 },
            { name: 'Kesar Rasmalai (2 pcs)', note: 'Fresh tray · Packed', price: 110 }
          ]
        },
        {
          say: '"Ek truffle cake aur candle"',
          items: [
            { name: 'Belgian Truffle 500g', note: 'Msg: Happy Birthday', price: 540 },
            { name: 'Sparkle Candle', note: 'Counter add-on', price: 35 }
          ]
        }
      ],
      chips: [
        '1 kilo motichoor laddoo, 2 samosa',
        'Aadha kilo gulab jamun',
        '1 pineapple pastry aur 2 pattice'
      ]
    }
  };

  const HINDI_NUMBERS = {
    ek: 1, aek: 1, one: 1,
    do: 2, two: 2,
    teen: 3, three: 3,
    chaar: 4, char: 4, four: 4,
    paanch: 5, panch: 5, five: 5,
    chhe: 6, che: 6, six: 6,
    saat: 7, sat: 7, seven: 7,
    aath: 8, ath: 8, eight: 8,
    nau: 9, nine: 9,
    das: 10, ten: 10,
    barah: 12, twelve: 12,
    aadha: 0.5, adha: 0.5, half: 0.5,
    pao: 0.25
  };

  const CATALOG_PRICES = {
    atta: 48, aata: 48, chawal: 72, rice: 72, cheeni: 46, sugar: 46,
    doodh: 66, milk: 66, tel: 165, oil: 165, maggi: 14, paneer: 380,
    butter: 56, ande: 7, egg: 7, eggs: 7, bread: 45, chai: 25,
    coffee: 120, samosa: 20, burger: 95, sandwich: 140, brownie: 110,
    fries: 90, bun: 35, maska: 35, tea: 70, paracetamol: 32, dolo: 34,
    ors: 22, syrup: 118, dettol: 68, bandage: 45, vitamin: 48,
    pantoprazole: 85, digene: 28, kaju: 960, katli: 960, laddoo: 420,
    jamun: 360, rasmalai: 55, cake: 540, pastry: 75, pattice: 35,
    cappuccino: 135, biscuit: 25, dal: 140, namkeen: 40
  };

  function parseVoiceOrder(rawText) {
    const cleaned = rawText
      .replace(/[""]/g, '')
      .replace(/\s+(aur|and|bhi|plus)\s+/gi, ',')
      .split(/[,+]+/)
      .map((s) => s.trim())
      .filter(Boolean);

    const parsed = [];
    for (const segment of cleaned) {
      const words = segment.toLowerCase().split(/\s+/);
      let qty = 1;
      let unit = '';
      const nameWords = [];

      for (const w of words) {
        if (/^\d+(\.\d+)?$/.test(w) && nameWords.length === 0) {
          qty = parseFloat(w);
        } else if (HINDI_NUMBERS[w] !== undefined && nameWords.length === 0) {
          qty = HINDI_NUMBERS[w];
        } else if (
          ['kg', 'kilo', 'litre', 'liter', 'ltr', 'l', 'strip', 'packet', 'pack', 'pcs', 'piece'].includes(w) &&
          nameWords.length === 0
        ) {
          unit = w;
        } else {
          nameWords.push(w);
        }
      }

      const itemLabel = nameWords.join(' ').trim() || 'Counter Item';
      let unitPrice = 55;
      for (const w of nameWords) {
        if (CATALOG_PRICES[w]) {
          unitPrice = CATALOG_PRICES[w];
          break;
        }
      }

      const lineTotal = Math.max(10, Math.round(qty * unitPrice));
      const prettyName = itemLabel.replace(/\b\w/g, (c) => c.toUpperCase());
      const qtyTag = unit ? `${qty} ${unit}` : qty !== 1 ? `× ${qty}` : '1 unit';

      parsed.push({
        name: `${prettyName} (${qtyTag})`,
        note: 'Hinglish voice parsed',
        price: lineTotal
      });
    }
    return parsed;
  }

  function initHeroPhone() {
    const wave = document.getElementById('wave');
    const spokenEl = document.getElementById('spoken');
    const cartEl = document.getElementById('cart');
    const totalEl = document.getElementById('total');
    const payBtn = document.getElementById('pay');
    const phoneEl = document.getElementById('phone');
    const shopNameEl = document.getElementById('posShopName');
    const shopSubEl = document.getElementById('posShopSub');
    const chipsHost = document.getElementById('voiceQuickChips');
    const inputEl = document.getElementById('voiceManualInput');
    const addBtn = document.getElementById('voiceManualAdd');
    const micBtn = document.getElementById('micTriggerBtn');
    const receiptBtn = document.getElementById('openReceiptModalBtn');
    const whatsappBtn = document.getElementById('openWhatsappModalBtn');

    if (!wave || !cartEl || !phoneEl) return;

    // Build 24 waveform bars
    wave.innerHTML = '';
    for (let i = 0; i < 24; i++) {
      const b = document.createElement('i');
      b.style.animationDelay = (i * 0.06).toFixed(2) + 's';
      b.style.animationDuration = (0.62 + (i % 5) * 0.14).toFixed(2) + 's';
      wave.appendChild(b);
    }

    let currentTrade = 'kirana';
    let currentCart = [];
    let loopGeneration = 0;
    let manualMode = false;

    const wait = (ms) => new Promise((r) => setTimeout(r, ms));

    function renderCartState() {
      const total = currentCart.reduce((sum, it) => sum + it.price, 0);
      if (totalEl) totalEl.textContent = '₹' + total.toLocaleString('en-IN');
    }

    function addCartRow(item, playBeep = false) {
      currentCart.push(item);
      const d = document.createElement('div');
      d.className = 'item';
      d.innerHTML = `<div>${item.name}<small>${item.note}</small></div><b>₹${item.price}</b>`;
      cartEl.appendChild(d);
      requestAnimationFrame(() => d.classList.add('show'));
      cartEl.scrollTop = cartEl.scrollHeight;
      renderCartState();
      if (playBeep && sfx()) sfx().playScanBeep();
    }

    function burstConfetti() {
      const colors = ['#f5b301', '#ff6a00', '#2dd4bf', '#ff4d6d', '#38bdf8'];
      for (let i = 0; i < 30; i++) {
        const c = document.createElement('div');
        c.className = 'confetti';
        c.style.background = colors[i % colors.length];
        c.style.left = '50%';
        c.style.top = '78%';
        phoneEl.appendChild(c);
        const angle = Math.random() * Math.PI * 2;
        const dist = 70 + Math.random() * 140;
        const anim = c.animate(
          [
            { transform: 'translate(0,0) rotate(0deg)', opacity: 1 },
            {
              transform: `translate(${Math.cos(angle) * dist}px, ${Math.sin(angle) * dist - 65}px) rotate(${Math.random() * 540 - 270}deg)`,
              opacity: 0
            }
          ],
          { duration: 980 + Math.random() * 480, easing: 'cubic-bezier(.2,.8,.3,1)' }
        );
        anim.onfinish = () => c.remove();
      }
    }

    function completePayment(silent = false) {
      if (!currentCart.length) return;
      payBtn.textContent = 'Paid · WhatsApp & Receipt Ready ✓';
      payBtn.classList.add('done');
      burstConfetti();
      if (!silent && sfx()) sfx().playRegisterSuccess();
      if (global.swiftWebGL) global.swiftWebGL.pulseBurst();
    }

    async function typePhrase(text, gen) {
      spokenEl.textContent = '';
      for (const ch of text) {
        if (gen !== loopGeneration) return false;
        spokenEl.textContent += ch;
        await wait(28);
      }
      return gen === loopGeneration;
    }

    async function runAutoDemo(gen) {
      while (gen === loopGeneration && !manualMode) {
        const trade = TRADES[currentTrade];
        currentCart = [];
        cartEl.innerHTML = '';
        renderCartState();
        payBtn.textContent = 'Collect payment';
        payBtn.classList.remove('done');

        for (const step of trade.demoSteps) {
          if (gen !== loopGeneration || manualMode) return;
          const ok = await typePhrase(step.say, gen);
          if (!ok) return;
          await wait(260);
          for (const item of step.items) {
            if (gen !== loopGeneration || manualMode) return;
            addCartRow(item, false);
            await wait(440);
          }
          await wait(520);
        }

        if (gen !== loopGeneration || manualMode) return;
        completePayment(true);
        await wait(3200);
      }
    }

    function renderChips() {
      if (!chipsHost) return;
      const trade = TRADES[currentTrade];
      chipsHost.innerHTML = trade.chips
        .map((c) => `<button type="button" class="vchip" data-phrase="${c}">"${c}"</button>`)
        .join('');
    }

    function switchTrade(key) {
      if (!TRADES[key]) return;
      currentTrade = key;
      manualMode = false;
      loopGeneration++;
      const t = TRADES[key];
      if (shopNameEl) shopNameEl.textContent = t.title;
      if (shopSubEl) shopSubEl.textContent = t.sub;
      document.querySelectorAll('.trade-pill').forEach((b) => {
        b.classList.toggle('active', b.dataset.trade === key);
      });
      renderChips();
      if (sfx()) sfx().playClick();
      runAutoDemo(loopGeneration);
    }

    function processCustomOrder(phrase) {
      if (!phrase.trim()) return;
      manualMode = true;
      loopGeneration++;
      if (spokenEl) spokenEl.textContent = `"${phrase.trim()}"`;
      if (sfx()) sfx().playVoicePulse();

      if (payBtn.classList.contains('done')) {
        currentCart = [];
        cartEl.innerHTML = '';
        payBtn.textContent = 'Collect payment';
        payBtn.classList.remove('done');
      }

      const items = parseVoiceOrder(phrase);
      items.forEach((it, idx) => {
        setTimeout(() => addCartRow(it, idx === 0), idx * 140);
      });
      showToast(`${items.length} item${items.length > 1 ? 's' : ''} voice-bill me add ho gaye!`);
    }

    // Trade switch clicks
    document.querySelectorAll('.trade-pill').forEach((btn) => {
      btn.addEventListener('click', () => switchTrade(btn.dataset.trade));
    });

    // Quick voice chips
    if (chipsHost) {
      chipsHost.addEventListener('click', (e) => {
        const chip = e.target.closest('.vchip');
        if (!chip) return;
        processCustomOrder(chip.dataset.phrase);
      });
    }

    // Manual text input
    if (addBtn && inputEl) {
      const submit = () => {
        const val = inputEl.value.trim();
        if (!val) return;
        processCustomOrder(val);
        inputEl.value = '';
      };
      addBtn.addEventListener('click', submit);
      inputEl.addEventListener('keydown', (e) => {
        if (e.key === 'Enter') {
          e.preventDefault();
          submit();
        }
      });
    }

    // Pay mode pill selector inside phone
    let selectedPayMode = 'UPI QR';
    document.querySelectorAll('.pmode').forEach((btn) => {
      btn.addEventListener('click', () => {
        selectedPayMode = btn.dataset.mode || 'UPI QR';
        document.querySelectorAll('.pmode').forEach((b) => b.classList.toggle('active', b === btn));
        if (sfx()) sfx().playClick();
      });
    });

    // Collect Payment click
    payBtn.addEventListener('click', () => {
      if (!currentCart.length) {
        processCustomOrder(TRADES[currentTrade].chips[0]);
        return;
      }
      completePayment(false);
      payBtn.textContent = `Paid (${selectedPayMode}) · Ready ✓`;
      showToast(`${selectedPayMode} recorded! Receipt & WhatsApp bill ready.`);
    });

    // Web Speech API Microphone button (graceful fallback if unsupported)
    if (micBtn) {
      micBtn.addEventListener('click', () => {
        const Rec = global.SpeechRecognition || global.webkitSpeechRecognition;
        if (!Rec) {
          const sample = TRADES[currentTrade].chips[Math.floor(Math.random() * TRADES[currentTrade].chips.length)];
          processCustomOrder(sample);
          showToast('Browser mic unavailable — sample Hindi command run kiya gaya!');
          return;
        }
        try {
          const rec = new Rec();
          rec.lang = 'hi-IN';
          rec.interimResults = false;
          micBtn.classList.add('listening');
          spokenEl.textContent = 'Listening in Hindi / Hinglish…';
          rec.onresult = (ev) => {
            const transcript = ev.results[0][0].transcript;
            processCustomOrder(transcript);
          };
          rec.onerror = () => {
            micBtn.classList.remove('listening');
            const sample = TRADES[currentTrade].chips[0];
            processCustomOrder(sample);
            showToast('Mic permission off — demo Hinglish command chala diya!');
          };
          rec.onend = () => micBtn.classList.remove('listening');
          rec.start();
        } catch (err) {
          micBtn.classList.remove('listening');
          processCustomOrder(TRADES[currentTrade].chips[0]);
        }
      });
    }

    // Thermal & WhatsApp Preview Modal
    const modal = document.getElementById('billModal');
    const modalBody = document.getElementById('billModalBody');
    const modalTitle = document.getElementById('billModalTitle');
    const closeModal = document.getElementById('closeBillModal');

    function openBillModal(mode) {
      if (!modal || !modalBody) return;
      const trade = TRADES[currentTrade];
      const items = currentCart.length
        ? currentCart
        : trade.demoSteps.flatMap((s) => s.items);
      const total = items.reduce((s, x) => s + x.price, 0);
      const gst = Math.round(total * 0.05);
      const net = total - gst;

      if (mode === 'thermal') {
        modalTitle.textContent = '80mm Thermal Receipt Preview (Live POS)';
        modalBody.innerHTML = `
          <div class="thermal-paper" style="font-size:0.78rem">
            <div style="text-align:center;font-weight:900;border-bottom:1px dashed #333;padding-bottom:8px;margin-bottom:8px">
              ${trade.title.toUpperCase()}<br>
              ${trade.sub}<br>
              GSTIN: 07AABCS1429B1Z5
            </div>
            <pre style="margin:0;white-space:pre-wrap;font-family:inherit">${items
              .map((it) => `${it.name.slice(0, 24).padEnd(25, ' ')} ₹${String(it.price).padStart(4, ' ')}`)
              .join('\n')}</pre>
            <div style="border-top:1px dashed #333;margin-top:8px;padding-top:8px">
              <div style="display:flex;justify-content:space-between"><span>Taxable Value</span><span>₹${net}</span></div>
              <div style="display:flex;justify-content:space-between"><span>CGST + SGST (5%)</span><span>₹${gst}</span></div>
              <div style="display:flex;justify-content:space-between;font-weight:900;font-size:1.05rem;margin-top:4px"><span>TOTAL PAID</span><span>₹${total}</span></div>
            </div>
            <div style="text-align:center;margin-top:10px;border-top:1px dashed #333;padding-top:8px">
              UPI Verified · Thank You! Visit Again<br>Powered by SwiftPOS Offline Engine
            </div>
          </div>`;
      } else {
        modalTitle.textContent = 'WhatsApp Digital Bill Preview';
        modalBody.innerHTML = `
          <div style="background:#0b141a;border:1px solid #1f2c34;border-radius:16px;padding:16px;font-size:0.86rem;line-height:1.55">
            <div style="background:#005c4b;color:#fff;padding:12px 14px;border-radius:12px;white-space:pre-line">
              <strong>*${trade.title}* — Digital Bill</strong>
              Invoice: #SW-${Math.floor(1000 + Math.random() * 8999)}
              ${items.map((it) => `• ${it.name} — ₹${it.price}`).join('\n')}
              ----------------------
              *Total Paid: ₹${total}* (Incl. ₹${gst} GST)
              Khata Balance: ₹0 (Settled via ${selectedPayMode})
              _Thank you for shopping local!_ — Powered by SwiftPOS
            </div>
            <p style="color:var(--muted);font-size:0.76rem;margin-top:10px">SwiftPOS Pro natively shares bills as formatted text OR rendered PNG image straight into WhatsApp — zero SMS cost.</p>
          </div>`;
      }
      modal.classList.add('open');
      if (sfx()) sfx().playClick();
    }

    if (receiptBtn) receiptBtn.addEventListener('click', () => openBillModal('thermal'));
    if (whatsappBtn) whatsappBtn.addEventListener('click', () => openBillModal('whatsapp'));
    if (closeModal && modal) {
      closeModal.addEventListener('click', () => modal.classList.remove('open'));
      modal.addEventListener('click', (e) => {
        if (e.target === modal) modal.classList.remove('open');
      });
    }

    // 3D pointer tilt on desktop
    if (global.matchMedia('(hover: hover)').matches) {
      phoneEl.addEventListener('pointermove', (e) => {
        const r = phoneEl.getBoundingClientRect();
        const x = (e.clientX - r.left) / r.width - 0.5;
        const y = (e.clientY - r.top) / r.height - 0.5;
        phoneEl.style.transform = `perspective(1000px) rotateY(${x * 12}deg) rotateX(${-y * 10}deg)`;
      });
      phoneEl.addEventListener('pointerleave', () => {
        phoneEl.style.transform = '';
      });
    }

    renderChips();
    runAutoDemo(loopGeneration);
  }

  /* ------------------------------------------------------------------------
     3. 11 Business Systems Explorer
     ------------------------------------------------------------------------ */
  const SYSTEMS_DATA = [
    {
      id: 'kirana',
      name: 'Kirana & Supermarket',
      short: 'Loose weights, PLU, Khata',
      accent: '#6366f1',
      vocab: 'Product · Customer',
      gst: '0% / 5% / 12% Multi-slab',
      receipt: 'Compact 58mm / UPI Pay-First',
      fields: ['Loose Weight PLU (kg/g)', 'Home Delivery Area', 'Voice Hinglish Search', 'Monthly Khata Sync'],
      workflow: 'Speak items or scan EAN barcode → weigh loose grains via quick keys → post partial/full Khata credit → send WhatsApp slip.'
    },
    {
      id: 'restaurant',
      name: 'Restaurant (RMS)',
      short: 'Tables, KOT, Pax, Stewards',
      accent: '#ff6a00',
      vocab: 'Dish · Guest',
      gst: '5% Restaurant GST',
      receipt: 'Kitchen KOT + Table Bill',
      fields: ['Floor Plan Table Assign', 'Guest Count (Pax)', 'Steward Attribution', 'Chef KOT Instructions'],
      workflow: 'Assign dine-in table → fire instant Kitchen KOT (no prices) → merge/split tables → settle with service charge & tip.'
    },
    {
      id: 'pharmacy',
      name: 'Pharmacy & Medical',
      short: 'Batch, FEFO Expiry, Rx',
      accent: '#2dd4bf',
      vocab: 'Medicine · Patient',
      gst: '12% Pharma / HSN 3004',
      receipt: 'Pharmacy Rx + Drug Licence',
      fields: ['Doctor Name & Rx No.', 'FEFO Batch & Expiry', 'Schedule-H Compliance', 'Salt Search'],
      workflow: 'Search by molecule salt or brand → auto-pick nearest expiry batch (FEFO) → capture Doctor & Patient → print Rx invoice.'
    },
    {
      id: 'cafe',
      name: 'Cafe & QSR',
      short: 'Giant Tokens, Add-ons, Speed',
      accent: '#38bdf8',
      vocab: 'Beverage · Token Guest',
      gst: '5% Composite',
      receipt: 'Giant Token Queue Slip',
      fields: ['Auto Token Number', 'Cup Size Variants', 'Paid Modifiers / Add-ons', 'Counter Display Mirror'],
      workflow: '1-tap size + milk/topping modifier → print giant token slip → second-screen customer display shows live total & UPI QR.'
    },
    {
      id: 'bakery',
      name: 'Bakery & Mithai',
      short: '3-Dec Kg, FSSAI, Cake Slots',
      accent: '#f472b6',
      vocab: 'Mithai / Cake · Patron',
      gst: '5% Halwai Rate-Wise',
      receipt: 'Mithai 80mm FSSAI Template',
      fields: ['3-Decimal Kg (0.250)', 'Order-For Date & Slot', 'Custom Cake Message', 'Advance Paid Tracking'],
      workflow: 'Weigh mithai boxes in 3-decimal precision OR book custom birthday cake with advance payment & pickup time slot.'
    },
    {
      id: 'fashion',
      name: 'Retail & Fashion',
      short: 'Size/Colour Matrix, Exchange',
      accent: '#a78bfa',
      vocab: 'Apparel · Client',
      gst: '5% / 12% Slab',
      receipt: 'Gift Receipt + A4 Modern',
      fields: ['Size & Colour Variants', 'Salesman Commission', 'Gift Receipt (No Price)', 'Net Exchange Line'],
      workflow: 'Scan barcode to resolve Size/Colour variant → tag floor salesman → handle size exchange cleanly on same bill.'
    },
    {
      id: 'electronics',
      name: 'Electronics & Mobile',
      short: 'IMEI, Warranty, EMI Plans',
      accent: '#fbbf24',
      vocab: 'Device · Buyer',
      gst: '18% B2B/B2C GST',
      receipt: 'A4 GST Tax + Serial Print',
      fields: ['IMEI / Serial Capture', 'Warranty Months', 'EMI Payment Plan', 'Buyback Trade-In'],
      workflow: 'Scan IMEI/Serial barcode → apply old-phone buyback credit directly on bill → print A4 GST invoice with warranty terms.'
    },
    {
      id: 'salon',
      name: 'Salon, Spa & Clinic',
      short: 'Stylists, Packages, Zero Stock',
      accent: '#fb7185',
      vocab: 'Service · Client',
      gst: '18% Service SAC',
      receipt: 'Loyalty Focus Thermal',
      fields: ['Stylist Per-Line Pick', 'Service Duration', 'Prepaid Visit Packages', 'No Stock Decrement'],
      workflow: 'Book client service → assign stylist for commission → deduct visit from prepaid membership package → send loyalty points update.'
    },
    {
      id: 'hardware',
      name: 'Hardware & Building',
      short: 'Site Challans, Vehicle No.',
      accent: '#f97316',
      vocab: 'Material · Contractor',
      gst: '18% / 28% HSN Ready',
      receipt: 'A4 Delivery Challan + Estimate',
      fields: ['Site / Project Name', 'Transport Vehicle No.', 'Contractor Khata', 'Quotation to Bill'],
      workflow: 'Convert A4 quotation into challan → record project site & truck number → manage contractor credit settlements.'
    },
    {
      id: 'garage',
      name: 'Auto Garage',
      short: 'Job Cards, Odometer, Labour',
      accent: '#34d399',
      vocab: 'Part / Labour · Vehicle',
      gst: '18% Parts & Labour',
      receipt: 'A4 Service Invoice',
      fields: ['Vehicle No. Required', 'Odometer Reading', 'Make & Model History', 'Spare + Labour Split'],
      workflow: 'Open job card with registration & odometer → mix tracked spare parts + untracked mechanic labour → schedule next service reminder.'
    },
    {
      id: 'general',
      name: 'General Retail',
      short: '30 Toggleable Modules',
      accent: '#f5b301',
      vocab: 'SKU · Customer',
      gst: 'Configurable Default',
      receipt: '21 Built-in Templates',
      fields: ['Custom HTML Templates', '40+ Mustache Tokens', 'Multi-Mode Split Pay', '27k+ Catalogue Ready'],
      workflow: 'Toggle any of 30 capability modules independently — tailors SwiftPOS to bookshops, gift boutiques, pet stores, or wholesalers.'
    }
  ];

  function initSystemsExplorer() {
    const listHost = document.getElementById('systemsList');
    const stageHost = document.getElementById('systemStage');
    if (!listHost || !stageHost) return;

    function selectSystem(id) {
      const sys = SYSTEMS_DATA.find((s) => s.id === id) || SYSTEMS_DATA[0];
      document.documentElement.style.setProperty('--sys-accent', sys.accent);

      listHost.querySelectorAll('.sys-btn').forEach((b) => {
        b.classList.toggle('active', b.dataset.sys === sys.id);
      });

      document.getElementById('sysTitle').textContent = sys.name;
      document.getElementById('sysVocab').textContent = sys.vocab;
      document.getElementById('sysGst').textContent = sys.gst;
      document.getElementById('sysReceipt').textContent = sys.receipt;
      document.getElementById('sysWorkflow').textContent = sys.workflow;
      document.getElementById('sysFields').innerHTML = sys.fields
        .map((f) => `<span>${f}</span>`)
        .join('');
    }

    listHost.innerHTML = SYSTEMS_DATA.map(
      (s, idx) => `
      <button type="button" class="sys-btn${idx === 0 ? ' active' : ''}" data-sys="${s.id}">
        <div>
          <strong>${s.name}</strong>
          <small>${s.short}</small>
        </div>
        <span class="sys-num">${String(idx + 1).padStart(2, '0')}</span>
      </button>`
    ).join('');

    listHost.addEventListener('click', (e) => {
      const btn = e.target.closest('.sys-btn');
      if (!btn) return;
      selectSystem(btn.dataset.sys);
      if (sfx()) sfx().playClick();
    });

    selectSystem('kirana');
  }

  /* ------------------------------------------------------------------------
     4. Thermal 80mm Hardware Studio & 6-Template Switcher
     ------------------------------------------------------------------------ */
  const RECEIPT_TEMPLATES = {
    gst80: {
      width: '100%',
      html: `
        <div style="text-align:center;font-weight:800;border-bottom:1px dashed #94a3b8;padding-bottom:6px;margin-bottom:6px">
          SHARMA KIRANA · 80MM GST THERMAL<br>GSTIN: 07AABCS1429B1Z5 · #SW-089
        </div>
        <div style="display:flex;justify-content:space-between"><span>Chakki Atta 2.0kg (5%)</span><b>₹96.00</b></div>
        <div style="display:flex;justify-content:space-between"><span>Full Cream Doodh 1L (0%)</span><b>₹66.00</b></div>
        <div style="display:flex;justify-content:space-between;border-top:1px dashed #94a3b8;margin-top:6px;padding-top:6px">
          <span>CGST+SGST: ₹4.57</span><b>PAID ₹162.00</b>
        </div>`
    },
    compact58: {
      width: '235px',
      html: `
        <div style="text-align:center;font-weight:800;border-bottom:1px dashed #94a3b8;padding-bottom:5px;margin-bottom:5px">
          58MM COMPACT ROLL · #SW-089
        </div>
        <div style="display:flex;justify-content:space-between"><span>Atta 2kg</span><b>₹96</b></div>
        <div style="display:flex;justify-content:space-between"><span>Doodh 1L</span><b>₹66</b></div>
        <div style="display:flex;justify-content:space-between;border-top:1px dashed #94a3b8;margin-top:5px;padding-top:5px">
          <b>NET PAID</b><b>₹162</b>
        </div>`
    },
    mithai: {
      width: '100%',
      html: `
        <div style="text-align:center;font-weight:800;border-bottom:1px dashed #94a3b8;padding-bottom:6px;margin-bottom:6px">
          BIKANER MITHAI &amp; HALWAI · FSSAI 1332601<br>80MM RATE-WISE GST SLIP
        </div>
        <div style="display:flex;justify-content:space-between"><span>Kaju Katli (0.500 kg)</span><b>₹480.00</b></div>
        <div style="display:flex;justify-content:space-between"><span>Kesar Rasmalai × 2</span><b>₹110.00</b></div>
        <div style="display:flex;justify-content:space-between;border-top:1px dashed #94a3b8;margin-top:6px;padding-top:6px">
          <span>Pickup Slot: 6:30 PM</span><b>₹590.00</b>
        </div>`
    },
    pharmacy: {
      width: '100%',
      html: `
        <div style="text-align:center;font-weight:800;border-bottom:1px dashed #94a3b8;padding-bottom:6px;margin-bottom:6px">
          AROGYA MEDCARE RX · DL-20/DL-21<br>Dr. Mehta · Rx #4491 · Patient: R. Verma
        </div>
        <div style="display:flex;justify-content:space-between"><span>Dolo 650 [B229 · Exp 04/27]</span><b>₹34.00</b></div>
        <div style="display:flex;justify-content:space-between"><span>Electral ORS [E104 · Exp 11/26]</span><b>₹22.00</b></div>
        <div style="display:flex;justify-content:space-between;border-top:1px dashed #94a3b8;margin-top:6px;padding-top:6px">
          <span>FEFO Verified</span><b>₹56.00</b>
        </div>`
    },
    kot: {
      width: '245px',
      html: `
        <div style="text-align:center;font-weight:900;font-size:0.95rem;border-bottom:2px solid #0f172a;padding-bottom:5px;margin-bottom:6px">
          KITCHEN KOT · TOKEN #042<br><span style="font-size:0.68rem">TABLE 04 · 3 PAX · NO PRICES</span>
        </div>
        <div style="font-weight:800;font-size:0.86rem">2x COLD COFFEE (LESS ICE)</div>
        <div style="font-weight:800;font-size:0.86rem;margin-top:4px">1x PANEER SANDWICH (EXTRA SPICY)</div>`
    },
    upiqr: {
      width: '100%',
      html: `
        <div style="display:flex;align-items:center;justify-content:space-between;gap:10px">
          <div>
            <b style="display:block;font-size:0.82rem">UPI PAY-FIRST SLIP</b>
            <span style="font-size:0.7rem;color:#475569">Dynamic NPCI Amount Lock</span>
            <div style="font-weight:900;font-size:1.15rem;margin-top:4px;color:#059669">₹162.00</div>
          </div>
          <svg width="56" height="56" viewBox="0 0 28 28" fill="#0f172a" aria-label="Dynamic UPI QR">
            <path d="M1 1h8v8H1V1zm2 2v4h4V3H3zm16-2h8v8h-8V1zm2 2v4h4V3h-4zM1 19h8v8H1v-8zm2 2v4h4v-4H3zm8-18h2v4h-2V3zm4 0h2v2h-2V3zm-2 4h4v2h-4V7zM1 11h4v2H1v-2zm6 0h4v4H7v-4zm6 2h4v2h-4v-2zm6-2h4v4h-4v-4zm-8 6h2v4h-2v-4zm4 0h4v2h-4v-2zm-2 4h6v2h-6v-2zm8-2h2v6h-2v-6zm-4 4h2v2h-2v-2z"/>
          </svg>
        </div>`
    }
  };

  function initHardwareStudio() {
    const paper = document.getElementById('hwPaper');
    const logEl = document.getElementById('hwStatusLog');
    const printBtn = document.getElementById('hwPrintTestBtn');
    const drawerBtn = document.getElementById('hwDrawerKickBtn');
    const tplTabs = document.getElementById('tplTabs');
    if (!paper || !printBtn || !drawerBtn) return;

    let activeTpl = 'gst80';

    if (tplTabs) {
      tplTabs.addEventListener('click', (e) => {
        const pill = e.target.closest('.tpl-pill');
        if (!pill) return;
        const tpl = RECEIPT_TEMPLATES[pill.dataset.tpl];
        if (!tpl) return;
        activeTpl = pill.dataset.tpl;
        tplTabs.querySelectorAll('.tpl-pill').forEach((b) => b.classList.toggle('active', b === pill));
        paper.innerHTML = tpl.html;
        paper.style.maxWidth = tpl.width;
        paper.style.margin = tpl.width === '100%' ? '0' : '0 auto';
        if (logEl) logEl.textContent = `Loaded Template → ${pill.textContent} (21 templates ready in app)`;
        if (sfx()) sfx().playClick();
      });
    }

    printBtn.addEventListener('click', () => {
      paper.classList.add('printing');
      if (sfx()) sfx().playScanBeep();
      if (logEl) logEl.textContent = `ESC/POS Stream → Printed [${activeTpl.toUpperCase()}] + Code128 Barcode`;
      setTimeout(() => paper.classList.remove('printing'), 420);
      showToast(`Test print triggered (${activeTpl.toUpperCase()})!`);
    });

    drawerBtn.addEventListener('click', () => {
      if (sfx()) sfx().playDrawerKick();
      if (logEl) logEl.textContent = 'Pulse Sent → \\x1B\\x70\\x00\\x19\\xFA (Cash Drawer Solenoid Triggered)';
      showToast('Cash drawer kick pulse sent (\\x1B\\x70\\x00)!');
    });
  }

  /* ------------------------------------------------------------------------
     5. AI Shop Assistant Playground (Marked In-Development)
     ------------------------------------------------------------------------ */
  const AI_ANSWERS = {
    'Kal kitni sale hui?':
      'Kal ki total sale <b>₹18,420</b> rahi (64 invoices) — pichhle din se <b>+12%</b> zyada. Top movers: Full Cream Doodh (38L) aur Chakki Atta (24kg).',
    'Dead stock kya hai?':
      '<b>3 items</b> pichhle 30 dino se ek baar bhi nahi bike (₹4,250 capital blocked): Organic Oats 500g, Herbal Tea Pack, Brass Diya Set. 10% combo offer lagayein?',
    'Kis customer ka khata baaki hai?':
      '<b>5 khata accounts</b> par total <b>₹6,840</b> due hai. Sabse purana: Verma Ji (₹2,150 · 14 din se pending). 1-tap WhatsApp reminder bhejein?',
    'Aaj ka GST aur munafa?':
      'Aaj ka gross revenue <b>₹14,190</b>, net profit margin <b>₹2,680 (18.8%)</b>, aur GST liability split: <b>CGST ₹312 + SGST ₹312</b> (GSTR-1 export ready).'
  };

  function initAIAssistantLab() {
    const stream = document.getElementById('aiChatStream');
    const promptHost = document.getElementById('aiPromptPills');
    const input = document.getElementById('aiCustomInput');
    const send = document.getElementById('aiCustomSend');
    if (!stream || !promptHost) return;

    function askAI(question) {
      const q = question.trim();
      if (!q) return;
      if (sfx()) sfx().playVoicePulse();

      const userBubble = document.createElement('div');
      userBubble.className = 'bubble me';
      userBubble.textContent = q;
      stream.appendChild(userBubble);

      const answerText =
        AI_ANSWERS[q] ||
        `Simulated preview: <b>"${q}"</b> ko shop ke local IndexedDB sales ledger se query kiya jayega (Vertex AI / Azure OpenAI / Claude roadmap — currently <b>in development</b>).`;

      const aiBubble = document.createElement('div');
      aiBubble.className = 'bubble ai';
      aiBubble.innerHTML = '<span style="color:var(--muted)">Analyzing shop ledger…</span>';
      stream.appendChild(aiBubble);
      stream.scrollTop = stream.scrollHeight;

      setTimeout(() => {
        aiBubble.innerHTML = answerText;
        stream.scrollTop = stream.scrollHeight;
      }, 420);
    }

    promptHost.addEventListener('click', (e) => {
      const btn = e.target.closest('.ai-prompt-pill');
      if (!btn) return;
      promptHost.querySelectorAll('.ai-prompt-pill').forEach((b) => b.classList.remove('active'));
      btn.classList.add('active');
      askAI(btn.dataset.q);
    });

    if (send && input) {
      const go = () => {
        if (!input.value.trim()) return;
        askAI(input.value);
        input.value = '';
      };
      send.addEventListener('click', go);
      input.addEventListener('keydown', (e) => {
        if (e.key === 'Enter') {
          e.preventDefault();
          go();
        }
      });
    }
  }

  /* ------------------------------------------------------------------------
     6. Offline-First & Cloud Sync Stress Lab
     ------------------------------------------------------------------------ */
  function initOfflineLab() {
    const offBtn = document.getElementById('netOfflineBtn');
    const onBtn = document.getElementById('netOnlineBtn');
    const billBtn = document.getElementById('labCreateBillBtn');
    const repairBtn = document.getElementById('labRepairBtn');
    const queueCountEl = document.getElementById('syncQueueCount');
    const syncedCountEl = document.getElementById('syncedTotalCount');
    const meterEl = document.getElementById('syncMeterBar');
    const logEl = document.getElementById('syncLabLog');
    const statusBadge = document.getElementById('netStatusBadge');
    if (!offBtn || !onBtn || !billBtn) return;

    let isOnline = false;
    let queued = 2;
    let synced = 48;
    let flushing = false;

    function pushLog(msg) {
      if (!logEl) return;
      const line = document.createElement('div');
      const ts = new Date().toLocaleTimeString('en-IN', { hour12: false });
      line.textContent = `[${ts}] ${msg}`;
      logEl.prepend(line);
      while (logEl.children.length > 8) logEl.removeChild(logEl.lastChild);
    }

    function updateUI() {
      if (queueCountEl) queueCountEl.textContent = String(queued);
      if (syncedCountEl) syncedCountEl.textContent = String(synced);
      offBtn.classList.toggle('active', !isOnline);
      onBtn.classList.toggle('active', isOnline);
      if (statusBadge) {
        statusBadge.textContent = isOnline ? 'CLOUD CONNECTED (BYO DB)' : 'ZERO INTERNET · INDEXEDDB ACTIVE';
        statusBadge.style.color = isOnline ? 'var(--theatre-emerald)' : 'var(--theatre-amber)';
      }
      document.querySelectorAll('.pipe-flow').forEach((p) => {
        p.classList.toggle('paused', !isOnline);
      });
      if (meterEl) {
        const pct = queued === 0 ? 100 : Math.max(12, Math.round((synced / (synced + queued)) * 100));
        meterEl.style.width = pct + '%';
      }
    }

    async function flushQueue() {
      if (flushing || !isOnline || queued === 0) return;
      flushing = true;
      while (isOnline && queued > 0) {
        await new Promise((r) => setTimeout(r, 420));
        queued--;
        synced++;
        pushLog(`Cloud Sync → Flushed invoice to Firebase/Supabase/REST (${queued} left)`);
        updateUI();
      }
      if (queued === 0) pushLog('Auto-Repair Doctor → 0 drift, checksums verified!');
      flushing = false;
    }

    offBtn.addEventListener('click', () => {
      isOnline = false;
      pushLog('Network disconnected (0 Mbps) — Counter unaffected, writing to IndexedDB.');
      updateUI();
      if (sfx()) sfx().playClick();
    });

    onBtn.addEventListener('click', () => {
      isOnline = true;
      pushLog('Internet restored — Sync worker waking up…');
      updateUI();
      if (sfx()) sfx().playChime();
      flushQueue();
    });

    billBtn.addEventListener('click', () => {
      const amt = Math.floor(85 + Math.random() * 720);
      if (isOnline) {
        synced++;
        pushLog(`Instant Bill ₹${amt} saved locally (0.4ms) + synced to cloud.`);
      } else {
        queued++;
        pushLog(`Offline Bill ₹${amt} committed to IndexedDB (0.4ms) — queued for sync.`);
      }
      updateUI();
      if (sfx()) sfx().playScanBeep();
    });

    if (repairBtn) {
      repairBtn.addEventListener('click', () => {
        pushLog('Diagnostics Doctor → Verified IndexedDB schema, storage persistence & queue integrity.');
        showToast('Self-Repair Doctor: All local records & sync queue healthy!');
        if (sfx()) sfx().playChime();
      });
    }

    updateUI();
  }

  /* ------------------------------------------------------------------------
     7. Pricing Ownership Calculator + Startup Program Tabs + Inquiry Form
     ------------------------------------------------------------------------ */
  function initPricingAndStartup() {
    const countersSlider = document.getElementById('calcCounters');
    const yearsSlider = document.getElementById('calcYears');
    const countersVal = document.getElementById('calcCountersVal');
    const yearsVal = document.getElementById('calcYearsVal');
    const rentTotalEl = document.getElementById('rentTotalCost');
    const swiftTotalEl = document.getElementById('swiftTotalCost');
    const savingsEl = document.getElementById('calcSavingsAmount');
    const rentBar = document.getElementById('rentBarFill');
    const swiftBar = document.getElementById('swiftBarFill');
    const cloudOptCheck = document.getElementById('calcIncludeCloud');

    function recompute() {
      if (!countersSlider || !yearsSlider) return;
      const counters = Number(countersSlider.value);
      const years = Number(yearsSlider.value);
      const includeCloud = cloudOptCheck ? cloudOptCheck.checked : true;

      if (countersVal) countersVal.textContent = `${counters} counter${counters > 1 ? 's' : ''}`;
      if (yearsVal) yearsVal.textContent = `${years} year${years > 1 ? 's' : ''}`;

      // Typical legacy SaaS POS rent ~₹1,500/mo per counter
      const rentCost = counters * 1500 * 12 * years;
      // SwiftPOS: Starter ₹0 core offline, or ₹499/mo per shop for unlimited devices Cloud/AI
      const swiftCost = includeCloud ? 499 * 12 * years : 0;
      const saved = Math.max(0, rentCost - swiftCost);

      if (rentTotalEl) rentTotalEl.textContent = '₹' + rentCost.toLocaleString('en-IN');
      if (swiftTotalEl) swiftTotalEl.textContent = swiftCost === 0 ? '₹0 (Starter Offline)' : '₹' + swiftCost.toLocaleString('en-IN');
      if (savingsEl) savingsEl.textContent = '₹' + saved.toLocaleString('en-IN');
      if (rentBar) rentBar.style.width = '100%';
      if (swiftBar) {
        const pct = rentCost > 0 ? Math.max(4, Math.round((swiftCost / rentCost) * 100)) : 0;
        swiftBar.style.width = pct + '%';
      }
    }

    [countersSlider, yearsSlider, cloudOptCheck].forEach((el) => {
      if (el) el.addEventListener('input', recompute);
    });
    recompute();

    // Startup Program Readiness Tabs
    const PROGRAMS = {
      google: {
        title: 'Google for Startups (Cloud / Vertex AI / Gemini)',
        ask: 'Using Google Cloud & Vertex AI (Gemini) for Hindi/regional voice understanding and the in-development AI shopkeeper assistant.',
        fit: [
          'Under 2 years old (Founded 2026 in Delhi)',
          'Live working offline-first MVP deployed at jackbhai.github.io/swiftpos-pro/',
          'Bootstrapped, early-stage, planning to raise'
        ]
      },
      microsoft: {
        title: 'Microsoft for Startups (Azure OpenAI)',
        ask: 'Azure OpenAI models to scale multilingual Hindi/Hinglish voice billing accuracy and automated shopkeeper analytics.',
        fit: [
          '11 integrated retail systems already live across Indian small business verticals',
          '568+ documented features & 700+ automated tests per release',
          'Ready for Azure OpenAI inference & multi-language retail pilot'
        ]
      },
      aws: {
        title: 'AWS Activate Founders (Bedrock & Cloud Sync)',
        ask: 'Amazon Bedrock for voice-billing intelligence and AWS edge storage for multi-device retail sync.',
        fit: [
          'BYO cloud sync architecture already live (Firebase/Supabase/REST)',
          'Seamless migration path to managed AWS sync for Pro shops',
          'Zero hardware lock-in: runs on shopkeepers’ existing phones'
        ]
      },
      elevenlabs: {
        title: 'ElevenLabs Startup Grant (Voice AI)',
        ask: 'Voice is core to our product — Hindi voice billing and spoken confirmations for shopkeepers who cannot type.',
        fit: [
          'Voice-first counter billing is already live in production',
          'Spoken feedback loop enables accessibility for first-time smartphone shopkeepers',
          'Dual-tier monetization: free offline Starter + ₹499/mo Pro cloud/AI'
        ]
      },
      cloudflare: {
        title: 'Cloudflare for Startups (Workers / Pages / R2)',
        ask: 'Edge Workers, Pages and R2 object storage for ultra-low-latency Indian retail sync and backup snapshots.',
        fit: [
          'Static PWA architecture already optimized for global edge delivery',
          'Tested with 27,555+ product catalogues smoothly in browser IndexedDB',
          'Sub-second offline recovery + lightweight delta sync over weak 3G/4G'
        ]
      }
    };

    const progTabs = document.getElementById('programTabs');
    const progTitle = document.getElementById('progTitle');
    const progAsk = document.getElementById('progAsk');
    const progFit = document.getElementById('progFitList');

    if (progTabs && progTitle && progAsk && progFit) {
      progTabs.addEventListener('click', (e) => {
        const btn = e.target.closest('.prog-tab');
        if (!btn) return;
        const p = PROGRAMS[btn.dataset.prog];
        if (!p) return;
        progTabs.querySelectorAll('.prog-tab').forEach((b) => b.classList.remove('active'));
        btn.classList.add('active');
        progTitle.textContent = p.title;
        progAsk.textContent = p.ask;
        progFit.innerHTML = p.fit.map((item) => `<li>${item}</li>`).join('');
        if (sfx()) sfx().playClick();
      });
    }

    // Inquiry Builder Form
    const form = document.getElementById('inquiryForm');
    const copyBtn = document.getElementById('copyInquiryBtn');
    const statusBox = document.getElementById('inquiryResultBox');

    function buildPitchSummary() {
      const name = document.getElementById('inqName')?.value.trim() || 'Partner';
      const role = document.getElementById('inqType')?.value || 'Pilot Shop';
      const org = document.getElementById('inqOrg')?.value.trim() || 'Independent';
      const msg = document.getElementById('inqMsg')?.value.trim() || 'Interested in SwiftPOS demo & partnership.';
      return `SwiftPOS Inquiry [${role}]\nFrom: ${name} (${org})\nMessage: ${msg}`;
    }

    if (form) {
      form.addEventListener('submit', (e) => {
        e.preventDefault();
        const summary = buildPitchSummary();
        if (statusBox) {
          statusBox.style.display = 'block';
          statusBox.innerHTML = `
            <strong style="color:var(--teal);display:block;margin-bottom:6px">Inquiry Brief Prepared!</strong>
            <pre style="white-space:pre-wrap;font-family:var(--font-mono);font-size:0.78rem;color:var(--ink-dim)">${summary}</pre>
            <p style="margin-top:8px;font-size:0.82rem;color:var(--muted)">Reach Pranshu directly via GitHub (<a href="https://github.com/jackbhai" target="_blank" rel="noopener" style="color:var(--gold);text-decoration:underline">@jackbhai</a>) or Instagram (<a href="https://www.instagram.com/jackbhaii" target="_blank" rel="noopener" style="color:var(--gold);text-decoration:underline">@jackbhaii</a>). Custom business email is rolling out with our custom domain.</p>
          `;
        }
        if (navigator.clipboard) {
          navigator.clipboard.writeText(summary).catch(() => {});
        }
        showToast('Inquiry summary prepared & copied to clipboard!');
        if (sfx()) sfx().playChime();
      });
    }

    if (copyBtn) {
      copyBtn.addEventListener('click', () => {
        const summary = buildPitchSummary();
        if (navigator.clipboard) {
          navigator.clipboard.writeText(summary).then(() => {
            showToast('Inquiry message clipboard par copy ho gaya!');
          });
        } else {
          showToast('Message ready — submit form to preview!');
        }
      });
    }
  }

  /* ------------------------------------------------------------------------
     8. Bento Card Live Mini-Apps + Hero Ticker + FAQ Accordion
     ------------------------------------------------------------------------ */
  function initBentoMiniApps() {
    // Hero Live Phrase Rotator
    const tickerEl = document.getElementById('heroPhraseTicker');
    if (tickerEl) {
      const phrases = [
        'Parsing: "Do kilo atta, ek litre doodh" -> ₹162',
        'Parsing: "1 strip Dolo 650, 1 ORS" -> ₹56',
        'Parsing: "2 cold coffee, 1 brownie" -> ₹350',
        'Parsing: "Aadha kilo kaju katli" -> ₹480'
      ];
      let pIdx = 0;
      setInterval(() => {
        pIdx = (pIdx + 1) % phrases.length;
        tickerEl.textContent = phrases[pIdx];
      }, 2800);
    }

    // Card 1: Voice Token Breakdown Tester
    const tokenBtns = document.querySelectorAll('.token-trigger');
    const tQty = document.getElementById('tokenQty');
    const tUnit = document.getElementById('tokenUnit');
    const tSku = document.getElementById('tokenSku');
    const tPrice = document.getElementById('tokenPrice');
    if (tokenBtns.length && tQty && tUnit && tSku && tPrice) {
      const TOKENS = {
        paneer: ['0.500', 'kg', 'Fresh Paneer', '₹190'],
        atta: ['2.000', 'kg', 'Chakki Atta', '₹96'],
        dolo: ['1', 'strip', 'Dolo 650mg', '₹34']
      };
      tokenBtns.forEach((btn) => {
        btn.addEventListener('click', () => {
          const data = TOKENS[btn.dataset.tok];
          if (!data) return;
          tokenBtns.forEach((b) => b.classList.toggle('active', b === btn));
          [tQty.textContent, tUnit.textContent, tSku.textContent, tPrice.textContent] = data;
          if (sfx()) sfx().playVoicePulse();
        });
      });
    }

    // Card 2: Speed Benchmark Race
    const speedBtn = document.getElementById('speedTestBtn');
    const barFast = document.getElementById('speedBarFast');
    const barSlow = document.getElementById('speedBarSlow');
    const lblFast = document.getElementById('speedLabelFast');
    const lblSlow = document.getElementById('speedLabelSlow');
    if (speedBtn && barFast && barSlow) {
      speedBtn.addEventListener('click', () => {
        barFast.style.width = '0%';
        barSlow.style.width = '0%';
        if (lblFast) lblFast.textContent = '0.0ms';
        if (lblSlow) lblSlow.textContent = '...';
        if (sfx()) sfx().playScanBeep();
        setTimeout(() => {
          barFast.style.width = '100%';
          if (lblFast) lblFast.textContent = '0.4ms';
        }, 60);
        setTimeout(() => {
          barSlow.style.width = '100%';
          if (lblSlow) lblSlow.textContent = '1,420ms';
        }, 120);
      });
    }

    // Card 3: Interactive Mini Khata Ledger
    const balEl = document.getElementById('khataCustomerBal');
    const addUdhaar = document.getElementById('khataAddBtn');
    const settleUdhaar = document.getElementById('khataSettleBtn');
    if (balEl && addUdhaar && settleUdhaar) {
      let bal = 1250;
      const updateBal = () => {
        balEl.textContent = '₹' + bal.toLocaleString('en-IN');
      };
      addUdhaar.addEventListener('click', () => {
        bal += 250;
        updateBal();
        if (sfx()) sfx().playClick();
      });
      settleUdhaar.addEventListener('click', () => {
        bal = Math.max(0, bal - 500);
        updateBal();
        if (sfx()) sfx().playChime();
      });
    }

    // Card 4: Owner vs Cashier Margin Guard Toggle
    const ownerBtn = document.getElementById('secOwnerBtn');
    const cashierBtn = document.getElementById('secCashierBtn');
    const costVal = document.getElementById('secCostVal');
    const marginVal = document.getElementById('secMarginVal');
    const secNote = document.getElementById('secStatusNote');
    if (ownerBtn && cashierBtn && costVal && marginVal) {
      ownerBtn.addEventListener('click', () => {
        ownerBtn.classList.add('active');
        cashierBtn.classList.remove('active');
        costVal.classList.remove('blurred');
        marginVal.classList.remove('blurred');
        if (secNote) secNote.textContent = 'Owner PIN Verified · Cost & Margin visible';
        if (sfx()) sfx().playClick();
      });
      cashierBtn.addEventListener('click', () => {
        cashierBtn.classList.add('active');
        ownerBtn.classList.remove('active');
        costVal.classList.add('blurred');
        marginVal.classList.add('blurred');
        if (secNote) secNote.textContent = 'Cashier Role Active · Cost & Refunds locked';
        if (sfx()) sfx().playClick();
      });
    }

    // Card 5: 27,555+ SKU Importer Simulator
    const skuBtn = document.getElementById('skuImportBtn');
    const skuCount = document.getElementById('skuCountDisplay');
    const skuFill = document.getElementById('skuProgFill');
    if (skuBtn && skuCount && skuFill) {
      let importing = false;
      skuBtn.addEventListener('click', () => {
        if (importing) return;
        importing = true;
        let current = 0;
        const target = 27555;
        skuFill.style.width = '0%';
        if (sfx()) sfx().playChime();
        const iv = setInterval(() => {
          current = Math.min(target, current + 2250);
          skuCount.textContent = current.toLocaleString('en-IN') + ' SKUs';
          skuFill.style.width = Math.round((current / target) * 100) + '%';
          if (current >= target) {
            clearInterval(iv);
            importing = false;
            showToast('27,555 SKUs imported cleanly with 40+ field aliases!');
          }
        }, 45);
      });
    }
  }

  function initFAQ() {
    document.querySelectorAll('.faq-q').forEach((btn) => {
      btn.addEventListener('click', () => {
        const item = btn.closest('.faq-item');
        if (!item) return;
        const wasOpen = item.classList.contains('open');
        document.querySelectorAll('.faq-item.open').forEach((el) => el.classList.remove('open'));
        if (!wasOpen) item.classList.add('open');
        if (sfx()) sfx().playClick();
      });
    });
  }

  /* ------------------------------------------------------------------------
     9. Mobile Drawer & Global Init
     ------------------------------------------------------------------------ */
  function initNavigation() {
    const burger = document.getElementById('hamburgerBtn');
    const drawer = document.getElementById('mobileDrawer');
    const navBar = document.getElementById('navBar');

    if (burger && drawer) {
      const toggle = (forceClose = false) => {
        const open = forceClose ? false : !drawer.classList.contains('open');
        drawer.classList.toggle('open', open);
        burger.classList.toggle('open', open);
        document.body.classList.toggle('nav-open', open);
      };

      burger.addEventListener('click', () => toggle());
      drawer.querySelectorAll('a').forEach((a) => {
        a.addEventListener('click', () => toggle(true));
      });
    }

    global.addEventListener(
      'scroll',
      () => {
        if (navBar) navBar.classList.toggle('scrolled', global.scrollY > 40);
      },
      { passive: true }
    );
  }

  global.SwiftSimulators = {
    init() {
      initClocks();
      initNavigation();
      initHeroPhone();
      initBentoMiniApps();
      initSystemsExplorer();
      initHardwareStudio();
      initAIAssistantLab();
      initOfflineLab();
      initPricingAndStartup();
      initFAQ();
    }
  };
})(window);
