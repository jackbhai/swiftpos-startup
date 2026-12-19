/* SwiftPOS 14-Trade Detailed Floating Props Engine
   140 custom multi-layered shaded SVG props (10 unique per shop type).
   Pure GPU transform/opacity drift · pointer-events:none · zero external files.
   Respects html.lite & prefers-reduced-motion. */
(function () {
  'use strict';

  function wrapSvg(body, vb) {
    return '<svg viewBox="0 0 ' + (vb || '48 48') + '" xmlns="http://www.w3.org/2000/svg" fill="none">' + body + '</svg>';
  }

  /* Glossy mini-highlight helper for crisp glass/3D feel */
  var PROPS = {
    grocery: [
      /* Milk bottle */
      wrapSvg('<rect x="16" y="18" width="16" height="24" rx="5" fill="#e8f7ff" stroke="#7fd8ff" stroke-width="1.5"/><path d="M19 18v-5l2-4h6l2 4v5" fill="#d3f0ff" stroke="#7fd8ff" stroke-width="1.4"/><rect x="19" y="5" width="10" height="4" rx="2" fill="#00bfa6"/><rect x="18" y="25" width="12" height="10" rx="2" fill="#38bdf8" opacity=".85"/><circle cx="24" cy="30" r="2.6" fill="#fff"/><path d="M19 20h2v18h-2z" fill="#fff" opacity=".65"/>'),
      /* Bread loaf */
      wrapSvg('<path d="M8 22c0-7 6-11 16-11s16 4 16 11c0 3-1 5-3 6v10a4 4 0 0 1-4 4H15a4 4 0 0 1-4-4V28c-2-1-3-3-3-6z" fill="#d9914a" stroke="#f6c78a" stroke-width="1.4"/><path d="M13 24h22v14a2 2 0 0 1-2 2H15a2 2 0 0 1-2-2V24z" fill="#f7e1bc"/><path d="M18 16c2 2 2 4 0 6M25 15c2 2 2 4 0 6M31 17c2 2 2 3 0 5" stroke="#a86228" stroke-width="1.8" stroke-linecap="round"/><ellipse cx="18" cy="14" rx="4" ry="1.8" fill="#fff" opacity=".3"/>'),
      /* Wrapped candy */
      wrapSvg('<path d="M5 24l9-5v10l-9-5zM43 24l-9-5v10l9-5z" fill="#ff7ab6"/><rect x="14" y="15" width="20" height="18" rx="9" fill="#ff4f9a" stroke="#ffc1dc" stroke-width="1.4"/><path d="M18 20c3-3 9-3 12 0" stroke="#fff" stroke-width="2" stroke-linecap="round" opacity=".7"/><circle cx="21" cy="26" r="2" fill="#ffe066"/><circle cx="27" cy="25" r="1.6" fill="#00e68c"/>'),
      /* Red apple */
      wrapSvg('<path d="M24 14c-6-4-14 0-14 10 0 10 7 18 14 18s14-8 14-18c0-10-8-14-14-10z" fill="#ff4d63" stroke="#ff9aa8" stroke-width="1.3"/><path d="M24 14c0-4 2-7 5-8" stroke="#8b5a2b" stroke-width="2.2" stroke-linecap="round"/><path d="M26 10c4-4 9-3 9 2-4 2-7 1-9-2z" fill="#00e68c"/><ellipse cx="18" cy="22" rx="2.6" ry="5" transform="rotate(-18 18 22)" fill="#fff" opacity=".42"/>'),
      /* Carrot */
      wrapSvg('<path d="M13 38L30 13c3-4 9 2 5 5L13 38z" fill="#ff7f2a" stroke="#ffc18a" stroke-width="1.3"/><path d="M20 27l5 4M25 20l4 3" stroke="#d9570c" stroke-width="1.6" stroke-linecap="round"/><path d="M31 12c-1-4 2-7 5-6M34 15c4-2 8 1 6 5M33 13c3-5 6-5 7-2" stroke="#00e68c" stroke-width="2.4" stroke-linecap="round"/>'),
      /* Oil bottle */
      wrapSvg('<rect x="14" y="20" width="20" height="22" rx="6" fill="#ffb82e" stroke="#ffe18c" stroke-width="1.4"/><path d="M19 20v-7h10v7" fill="#ffd25a" stroke="#ffe18c" stroke-width="1.2"/><rect x="19" y="8" width="10" height="5" rx="2" fill="#e65100"/><path d="M34 24h3a3 3 0 0 1 3 3v6a3 3 0 0 1-3 3h-3" stroke="#ffe18c" stroke-width="2"/><ellipse cx="24" cy="31" rx="5" ry="4" fill="#00bfa6"/><path d="M17 24h2v12h-2z" fill="#fff" opacity=".5"/>'),
      /* Barcode tag */
      wrapSvg('<rect x="7" y="13" width="34" height="22" rx="4" fill="#f2f8f6" stroke="#00e68c" stroke-width="1.5"/><path d="M12 18v12M15 18v12M17 18v12M21 18v12M23 18v12M26 18v12M29 18v12M31 18v12M35 18v12" stroke="#0b1726" stroke-width="1.8"/><rect x="8" y="23" width="32" height="2" fill="#00e68c" opacity=".85"/>'),
      /* Biscuit / cookie */
      wrapSvg('<circle cx="24" cy="24" r="16" fill="#c98541" stroke="#f0c389" stroke-width="1.6"/><circle cx="18" cy="19" r="2.2" fill="#593112"/><circle cx="29" cy="17" r="2" fill="#593112"/><circle cx="24" cy="26" r="2.5" fill="#593112"/><circle cx="17" cy="30" r="2" fill="#593112"/><circle cx="31" cy="29" r="2.2" fill="#593112"/><path d="M14 18a11 11 0 0 1 10-8" stroke="#fff" stroke-width="1.6" stroke-linecap="round" opacity=".32"/>'),
      /* Weighing scale */
      wrapSvg('<path d="M10 38h28l-3-16H13l-3 16z" fill="#18324a" stroke="#00e68c" stroke-width="1.5"/><rect x="12" y="12" width="24" height="5" rx="2.5" fill="#00bfa6"/><circle cx="24" cy="30" r="5" fill="#eef6f3"/><path d="M24 30l2.5-3" stroke="#ff4d63" stroke-width="1.8" stroke-linecap="round"/>'),
      /* Shopping basket */
      wrapSvg('<path d="M8 21h32l-4 19H12L8 21z" fill="#00bfa6" stroke="#8fffe0" stroke-width="1.4"/><path d="M16 21l6-12m10 12l-6-12" stroke="#eef6f3" stroke-width="2.2" stroke-linecap="round"/><path d="M18 27v7m6-7v7m6-7v7" stroke="#03231a" stroke-width="2" stroke-linecap="round" opacity=".45"/>')
    ],
    pharmacy: [
      /* Injection / Syringe */
      wrapSvg('<path d="M10 38l8-8" stroke="#cbd5e1" stroke-width="2.2" stroke-linecap="round"/><path d="M17 25l12-12 6 6-12 12-6-6z" fill="#dff6ff" stroke="#38bdf8" stroke-width="1.5"/><path d="M19 23l6 6 5-5-6-6-5 5z" fill="#00e68c" opacity=".88"/><path d="M29 13l4-4M32 6l10 10M35 19l4-4" stroke="#94a3b8" stroke-width="2.2" stroke-linecap="round"/><path d="M22 20l2 2m1-5l2 2" stroke="#0b1726" stroke-width="1.2" opacity=".55"/><circle cx="9" cy="39" r="2.2" fill="#00e68c"/>'),
      /* Two-tone glossy capsule pill */
      wrapSvg('<g transform="rotate(-38 24 24)"><rect x="8" y="16" width="32" height="16" rx="8" fill="#ffffff" stroke="#a5f3fc" stroke-width="1.4"/><path d="M24 16h8a8 8 0 0 1 0 16h-8V16z" fill="#00e68c"/><rect x="12" y="19" width="22" height="3" rx="1.5" fill="#fff" opacity=".65"/></g>'),
      /* Red-white capsule */
      wrapSvg('<g transform="rotate(32 24 24)"><rect x="8" y="16" width="32" height="16" rx="8" fill="#f1f5f9" stroke="#fca5a5" stroke-width="1.4"/><path d="M8 24a8 8 0 0 1 8-8h8v16h-8a8 8 0 0 1-8-8z" fill="#ff4d63"/><rect x="12" y="19" width="22" height="3" rx="1.5" fill="#fff" opacity=".55"/></g>'),
      /* Blister tablet strip */
      wrapSvg('<rect x="10" y="7" width="28" height="34" rx="5" fill="#cbd5e1" stroke="#eef6f3" stroke-width="1.4"/><circle cx="19" cy="16" r="4.5" fill="#00e68c"/><circle cx="29" cy="16" r="4.5" fill="#fff"/><circle cx="19" cy="24" r="4.5" fill="#fff"/><circle cx="29" cy="24" r="4.5" fill="#38bdf8"/><circle cx="19" cy="32" r="4.5" fill="#38bdf8"/><circle cx="29" cy="32" r="4.5" fill="#00e68c"/>'),
      /* Medicine syrup bottle */
      wrapSvg('<rect x="14" y="18" width="20" height="24" rx="5" fill="#38bdf8" stroke="#bae6fd" stroke-width="1.4"/><rect x="18" y="9" width="12" height="9" rx="2" fill="#e2e8f0"/><rect x="17" y="7" width="14" height="4" rx="2" fill="#ff4d63"/><rect x="17" y="24" width="14" height="12" rx="2" fill="#eef6f3"/><path d="M24 26v8m-4-4h8" stroke="#ff4d63" stroke-width="2.4" stroke-linecap="round"/>'),
      /* First-aid box */
      wrapSvg('<rect x="7" y="14" width="34" height="26" rx="5" fill="#eef6f3" stroke="#7fd8ff" stroke-width="1.4"/><path d="M18 14v-4a2 2 0 0 1 2-2h8a2 2 0 0 1 2 2v4" stroke="#ff4d63" stroke-width="2.4"/><path d="M24 20v14m-7-7h14" stroke="#ff4d63" stroke-width="4" stroke-linecap="round"/>'),
      /* Stethoscope */
      wrapSvg('<path d="M14 10v10a8 8 0 0 0 16 0V10" stroke="#7fd8ff" stroke-width="2.6" stroke-linecap="round"/><path d="M22 28v4a8 8 0 0 0 16 0v-6" stroke="#00e68c" stroke-width="2.6" stroke-linecap="round"/><circle cx="38" cy="23" r="4.5" fill="#0b1726" stroke="#00e68c" stroke-width="2.2"/><circle cx="14" cy="9" r="2.2" fill="#eef6f3"/><circle cx="30" cy="9" r="2.2" fill="#eef6f3"/>'),
      /* Digital thermometer */
      wrapSvg('<g transform="rotate(42 24 24)"><rect x="19" y="5" width="10" height="35" rx="5" fill="#eef6f3" stroke="#7fd8ff" stroke-width="1.4"/><rect x="21.5" y="12" width="5" height="14" rx="1.5" fill="#0b1726"/><rect x="22" y="29" width="4" height="7" rx="2" fill="#ff4d63"/><circle cx="24" cy="36" r="3" fill="#ff4d63"/></g>'),
      /* Band-aid plaster */
      wrapSvg('<g transform="rotate(-28 24 24)"><rect x="6" y="16" width="36" height="16" rx="8" fill="#f3c69f" stroke="#ffe1c4" stroke-width="1.4"/><rect x="17" y="17" width="14" height="14" rx="2" fill="#fff2e2"/><circle cx="12" cy="21" r="1.2" fill="#b77b4c"/><circle cx="12" cy="27" r="1.2" fill="#b77b4c"/><circle cx="36" cy="21" r="1.2" fill="#b77b4c"/><circle cx="36" cy="27" r="1.2" fill="#b77b4c"/></g>'),
      /* Rx vial / dropper */
      wrapSvg('<rect x="15" y="19" width="18" height="22" rx="4" fill="#00bfa6" opacity=".88" stroke="#9efae8" stroke-width="1.4"/><path d="M21 19v-5h6v5" fill="#cbd5e1"/><path d="M24 14V7" stroke="#ff7ab6" stroke-width="4" stroke-linecap="round"/><rect x="18" y="26" width="12" height="9" rx="2" fill="#fff"/><path d="M20 30h8" stroke="#00bfa6" stroke-width="1.6"/>')
    ],
    restaurant: [
      /* Cloche dome */
      wrapSvg('<path d="M8 34h32a2 2 0 0 1 0 4H8a2 2 0 0 1 0-4z" fill="#cbd5e1"/><path d="M10 34a14 14 0 0 1 28 0H10z" fill="#ffb020" stroke="#ffe29a" stroke-width="1.4"/><circle cx="24" cy="17" r="3" fill="#eef6f3"/><path d="M16 26a9 9 0 0 1 6-6" stroke="#fff" stroke-width="2" stroke-linecap="round" opacity=".55"/>'),
      /* Steaming ramen/curry bowl */
      wrapSvg('<path d="M8 24h32c0 10-7 17-16 17S8 34 8 24z" fill="#ff7a45" stroke="#ffc3a6" stroke-width="1.4"/><ellipse cx="24" cy="24" rx="16" ry="4" fill="#ffd166"/><path d="M18 16c0-4 2-4 2-7M24 15c0-4 2-4 2-7M30 16c0-4 2-4 2-7" stroke="#eef6f3" stroke-width="2" stroke-linecap="round" opacity=".75"/>'),
      /* Red chili */
      wrapSvg('<path d="M12 34c9 5 22-4 26-20-6 2-12 7-16 12-4 4-7 6-10 8z" fill="#ff4d63" stroke="#ff9aa8" stroke-width="1.3"/><path d="M38 14c1-4 3-6 5-6" stroke="#00e68c" stroke-width="2.4" stroke-linecap="round"/>'),
      /* Chef hat */
      wrapSvg('<path d="M15 27a8 8 0 0 1-1-15 8 8 0 0 1 20 0 8 8 0 0 1-1 15v10H15V27z" fill="#f8fafc" stroke="#cbd5e1" stroke-width="1.4"/><rect x="15" y="33" width="18" height="6" rx="2" fill="#ffb020"/>'),
      /* Fork & knife */
      wrapSvg('<path d="M15 8v12m4-12v12m4-12v12M15 20a4 4 0 0 0 8 0M19 24v17" stroke="#e2e8f0" stroke-width="2.2" stroke-linecap="round"/><path d="M33 8c4 4 4 12 0 16v17" stroke="#ffb020" stroke-width="2.6" stroke-linecap="round"/>'),
      /* Pizza / naan slice */
      wrapSvg('<path d="M24 8l16 32H8L24 8z" fill="#ffd166" stroke="#ffb020" stroke-width="1.5"/><path d="M9 36c9 4 21 4 30 0" stroke="#c96f1f" stroke-width="4" stroke-linecap="round"/><circle cx="24" cy="24" r="3" fill="#ff4d63"/><circle cx="19" cy="31" r="2.6" fill="#ff4d63"/><circle cx="29" cy="30" r="2.4" fill="#00e68c"/>'),
      /* KOT ticket */
      wrapSvg('<rect x="12" y="7" width="24" height="34" rx="3" fill="#fef9c3" stroke="#ffb020" stroke-width="1.4"/><path d="M17 15h14M17 21h10M17 27h14M17 33h8" stroke="#78350f" stroke-width="2" stroke-linecap="round"/>'),
      /* Masala chai / kulhad */
      wrapSvg('<path d="M14 18h20l-3 22H17l-3-22z" fill="#b86b35" stroke="#e6a972" stroke-width="1.4"/><ellipse cx="24" cy="18" rx="10" ry="3" fill="#6f3811"/><path d="M20 12c0-3 2-3 2-5M27 12c0-3 2-3 2-5" stroke="#fff" stroke-width="1.8" stroke-linecap="round" opacity=".7"/>'),
      /* QR table tent */
      wrapSvg('<path d="M11 40l6-28h14l6 28H11z" fill="#0e2238" stroke="#ffb020" stroke-width="1.5"/><rect x="18" y="20" width="12" height="12" rx="2" fill="#eef6f3"/><rect x="20" y="22" width="4" height="4" fill="#0b1726"/><rect x="25" y="27" width="3" height="3" fill="#0b1726"/>'),
      /* Plate with veg dot */
      wrapSvg('<circle cx="24" cy="24" r="16" fill="#eef6f3" stroke="#00e68c" stroke-width="2"/><circle cx="24" cy="24" r="10" fill="#ffedd5"/><circle cx="24" cy="24" r="4" fill="#00e68c"/>')
    ],
    cafe: [
      /* Iced coffee cup */
      wrapSvg('<path d="M15 16h18l-2.5 24h-13L15 16z" fill="#c08457" stroke="#f5d0a9" stroke-width="1.4"/><path d="M13 16h22c0-5-5-8-11-8s-11 3-11 8z" fill="#fef3c7"/><path d="M28 12l5-8" stroke="#00e68c" stroke-width="2.6" stroke-linecap="round"/><rect x="19" y="24" width="10" height="8" rx="2" fill="#fff" opacity=".55"/>'),
      /* Hot coffee mug */
      wrapSvg('<path d="M12 20h21v12a9 9 0 0 1-9 9h-3a9 9 0 0 1-9-9V20z" fill="#ffb020" stroke="#ffe599" stroke-width="1.4"/><path d="M33 23h4a4.5 4.5 0 0 1 0 9h-4" stroke="#ffe599" stroke-width="2.4"/><path d="M19 14c0-3 2-3 2-6M26 14c0-3 2-3 2-6" stroke="#fff" stroke-width="2" stroke-linecap="round" opacity=".7"/>'),
      /* Donut */
      wrapSvg('<circle cx="24" cy="24" r="15" fill="#d98b4a" stroke="#f7cf9c" stroke-width="1.4"/><path d="M10 22c3-8 10-12 14-12s11 4 14 12c-3 3-6 1-9 3s-5-2-9 0-7 0-10-3z" fill="#ff7ab6"/><circle cx="24" cy="24" r="5" fill="#0b1726"/><path d="M17 16l2 2M30 17l-2 2M24 13v2" stroke="#ffe066" stroke-width="2" stroke-linecap="round"/>'),
      /* Croissant */
      wrapSvg('<path d="M8 29c2-11 10-17 16-17s14 6 16 17c-4 3-8 1-10-3h-12c-2 4-6 6-10 3z" fill="#e69a45" stroke="#ffd89c" stroke-width="1.4"/><path d="M19 14l2 12M29 14l-2 12" stroke="#9e5917" stroke-width="1.8" stroke-linecap="round"/>'),
      /* Coffee bean */
      wrapSvg('<ellipse cx="24" cy="24" rx="11" ry="15" transform="rotate(-24 24 24)" fill="#6f3811" stroke="#b87333" stroke-width="1.5"/><path d="M20 11c5 7 3 19 8 26" stroke="#2c1205" stroke-width="2.4" stroke-linecap="round"/>'),
      /* Juice glass */
      wrapSvg('<path d="M15 14h18l-2 26H17l-2-26z" fill="#ff8a2e" stroke="#ffd09b" stroke-width="1.4"/><path d="M28 14l5-8" stroke="#ff4f9a" stroke-width="2.4" stroke-linecap="round"/><circle cx="15" cy="14" r="5" fill="#ffe066" stroke="#ff9f1c" stroke-width="1.4"/>'),
      /* Sandwich */
      wrapSvg('<polygon points="8 34 24 10 40 34" fill="#f7d7a3" stroke="#d9914a" stroke-width="1.5"/><path d="M12 28h24" stroke="#00e68c" stroke-width="3" stroke-linecap="round"/><path d="M14 31h20" stroke="#ff4d63" stroke-width="2.4" stroke-linecap="round"/>'),
      /* Muffin */
      wrapSvg('<path d="M14 25h20l-3 15H17l-3-15z" fill="#a78bfa"/><path d="M11 25a13 11 0 0 1 26 0H11z" fill="#8b4d2b" stroke="#d69c75" stroke-width="1.3"/><circle cx="24" cy="13" r="2.6" fill="#ff4d63"/>'),
      /* Milkshake swirl */
      wrapSvg('<path d="M16 18h16l-2 22H18l-2-22z" fill="#ff7ab6" stroke="#ffc2df" stroke-width="1.4"/><path d="M14 18c2-6 18-6 20 0" fill="#fff"/><path d="M24 14l4-8" stroke="#38bdf8" stroke-width="2.4" stroke-linecap="round"/>'),
      /* Cookie */
      wrapSvg('<circle cx="24" cy="24" r="14" fill="#c98541" stroke="#f0c389" stroke-width="1.5"/><circle cx="19" cy="20" r="2" fill="#4b260b"/><circle cx="28" cy="19" r="2" fill="#4b260b"/><circle cx="23" cy="29" r="2.3" fill="#4b260b"/>')
    ],
    bakery: [
      /* Tiered birthday cake */
      wrapSvg('<rect x="10" y="26" width="28" height="14" rx="4" fill="#ff7ab6" stroke="#ffc9e2" stroke-width="1.3"/><rect x="15" y="16" width="18" height="11" rx="3" fill="#fef3c7"/><path d="M10 31c4 3 8-2 12 1s8-2 16 1" stroke="#fff" stroke-width="2.2" stroke-linecap="round"/><path d="M24 16v-6" stroke="#ffb020" stroke-width="2.4"/><path d="M24 6c2 2 2 4 0 5-2-1-2-3 0-5z" fill="#ff4d63"/>'),
      /* Cupcake */
      wrapSvg('<path d="M14 26h20l-3 14H17l-3-14z" fill="#38bdf8" stroke="#bae6fd" stroke-width="1.2"/><path d="M12 26c0-6 6-11 12-11s12 5 12 11H12z" fill="#ff9ac8" stroke="#ffe0ee" stroke-width="1.3"/><circle cx="24" cy="12" r="3" fill="#ff4d63"/>'),
      /* Croissant */
      wrapSvg('<path d="M8 29c2-11 10-17 16-17s14 6 16 17c-4 3-8 1-10-3h-12c-2 4-6 6-10 3z" fill="#e69a45" stroke="#ffd89c" stroke-width="1.4"/><path d="M19 14l2 12M29 14l-2 12" stroke="#9e5917" stroke-width="1.8" stroke-linecap="round"/>'),
      /* Donut */
      wrapSvg('<circle cx="24" cy="24" r="15" fill="#d98b4a"/><path d="M10 22c3-8 10-12 14-12s11 4 14 12c-3 3-6 1-9 3s-5-2-9 0-7 0-10-3z" fill="#ffb020"/><circle cx="24" cy="24" r="5" fill="#0b1726"/>'),
      /* Bread slice */
      wrapSvg('<path d="M12 18c0-6 5-9 12-9s12 3 12 9c0 2-1 4-2 5v15a3 3 0 0 1-3 3H17a3 3 0 0 1-3-3V23c-1-1-2-3-2-5z" fill="#d9914a"/><rect x="16" y="16" width="16" height="22" rx="2" fill="#f7e1bc"/>'),
      /* Chocolate cookie */
      wrapSvg('<circle cx="24" cy="24" r="15" fill="#b87333" stroke="#f0c389" stroke-width="1.5"/><circle cx="18" cy="19" r="2.2" fill="#4b260b"/><circle cx="29" cy="18" r="2" fill="#4b260b"/><circle cx="24" cy="27" r="2.5" fill="#4b260b"/><circle cx="30" cy="30" r="1.8" fill="#4b260b"/>'),
      /* Pastry wedge */
      wrapSvg('<path d="M9 36l28-14v14H9z" fill="#ffedd5" stroke="#ff7ab6" stroke-width="1.4"/><path d="M9 28l28-14v8L9 36v-8z" fill="#78350f"/><circle cx="30" cy="12" r="3" fill="#ff4d63"/>'),
      /* Whisk */
      wrapSvg('<ellipse cx="24" cy="16" rx="8" ry="11" stroke="#cbd5e1" stroke-width="2"/><path d="M24 5v22M18 9c4 4 8 4 12 0" stroke="#cbd5e1" stroke-width="1.6"/><path d="M24 27v14" stroke="#ff7ab6" stroke-width="4" stroke-linecap="round"/>'),
      /* Gift box */
      wrapSvg('<rect x="10" y="20" width="28" height="20" rx="3" fill="#ff7ab6" stroke="#ffc9e2" stroke-width="1.3"/><rect x="8" y="14" width="32" height="7" rx="2" fill="#ff4f9a"/><path d="M24 14v26" stroke="#ffe066" stroke-width="3.2"/>'),
      /* Candle */
      wrapSvg('<rect x="20" y="18" width="8" height="22" rx="2" fill="#ffe066" stroke="#fff3b0" stroke-width="1.2"/><path d="M20 26l8-4M20 33l8-4" stroke="#ff7ab6" stroke-width="2"/><path d="M24 7c3 4 3 8 0 10-3-2-3-6 0-10z" fill="#ff7a45"/>')
    ],
    sweets: [
      /* Kaju Katli diamond with silver varq */
      wrapSvg('<polygon points="24 6 42 24 24 42 6 24" fill="#eef6f3" stroke="#cbd5e1" stroke-width="1.5"/><polygon points="24 13 35 24 24 35 13 24" fill="#e2e8f0"/><path d="M16 18l10-6M18 28l12-12" stroke="#fff" stroke-width="2" stroke-linecap="round" opacity=".8"/>'),
      /* Motichoor Laddu */
      wrapSvg('<circle cx="24" cy="24" r="14" fill="#ff9f1c" stroke="#ffd885" stroke-width="1.4"/><circle cx="19" cy="19" r="2.2" fill="#ff6b00"/><circle cx="27" cy="17" r="2.2" fill="#ffcb47"/><circle cx="22" cy="27" r="2.4" fill="#ff6b00"/><circle cx="30" cy="26" r="2" fill="#ffcb47"/><circle cx="17" cy="26" r="1.8" fill="#ffe89c"/>'),
      /* Jalebi spiral */
      wrapSvg('<path d="M24 24c0-3 3-4 5-2 3 3 2 9-3 11-7 3-13-2-14-9-1-9 7-16 16-14 8 2 13 10 10 18" stroke="#ff9f1c" stroke-width="4.2" stroke-linecap="round"/><path d="M24 24c0-3 3-4 5-2 3 3 2 9-3 11" stroke="#ffe066" stroke-width="1.5" stroke-linecap="round"/>'),
      /* Mithai gift box */
      wrapSvg('<rect x="8" y="18" width="32" height="22" rx="4" fill="#ff4f9a" stroke="#ffc1dc" stroke-width="1.4"/><rect x="6" y="13" width="36" height="7" rx="2" fill="#ffb020"/><path d="M24 13v27" stroke="#ffe066" stroke-width="3.2"/><path d="M24 13c-4-5-10-4-8 0M24 13c4-5 10-4 8 0" stroke="#ffe066" stroke-width="2.2" stroke-linecap="round"/>'),
      /* Gulab Jamun bowl */
      wrapSvg('<path d="M9 26h30c0 9-7 15-15 15S9 35 9 26z" fill="#ff7ab6" stroke="#ffc9e2" stroke-width="1.3"/><circle cx="19" cy="22" r="5" fill="#7c2d12"/><circle cx="29" cy="22" r="5" fill="#9a3412"/><circle cx="24" cy="17" r="5" fill="#7c2d12"/><circle cx="22" cy="15" r="1.4" fill="#fff" opacity=".45"/>'),
      /* Samosa triangle */
      wrapSvg('<polygon points="24 9 40 36 8 36" fill="#d98b38" stroke="#f6c78a" stroke-width="1.6"/><path d="M16 32c5-3 11-3 16 0" stroke="#9e5917" stroke-width="2" stroke-linecap="round"/>'),
      /* Festive diya */
      wrapSvg('<path d="M9 27h30c-2 9-8 12-15 12S11 36 9 27z" fill="#d97706" stroke="#fcd34d" stroke-width="1.4"/><path d="M24 9c5 7 5 13 0 16-5-3-5-9 0-16z" fill="#ffb020"/><path d="M24 14c2.4 3.5 2.4 6.5 0 8-2.4-1.5-2.4-4.5 0-8z" fill="#fef08a"/>'),
      /* Sparkle star */
      wrapSvg('<path d="M24 6l4 14 14 4-14 4-4 14-4-14-14-4 14-4 4-14z" fill="#ffe066" stroke="#fff7c2" stroke-width="1.2"/>'),
      /* Weight barfi */
      wrapSvg('<rect x="10" y="18" width="28" height="16" rx="3" fill="#fef3c7" stroke="#ffb020" stroke-width="1.4"/><path d="M10 24h28" stroke="#00e68c" stroke-width="3"/><circle cx="20" cy="20" r="1.4" fill="#00e68c"/><circle cx="28" cy="20" r="1.4" fill="#ff4f9a"/>'),
      /* Rasmalai cup */
      wrapSvg('<rect x="12" y="19" width="24" height="20" rx="5" fill="#fff7ed" stroke="#fed7aa" stroke-width="1.4"/><ellipse cx="24" cy="21" rx="9" ry="3.5" fill="#fde68a"/><circle cx="24" cy="21" r="1.6" fill="#00e68c"/>')
    ],
    electronics: [
      /* Smartphone */
      wrapSvg('<rect x="14" y="6" width="20" height="36" rx="4" fill="#0f253f" stroke="#38bdf8" stroke-width="1.6"/><rect x="17" y="11" width="14" height="24" rx="2" fill="#00e68c" opacity=".28"/><circle cx="24" cy="38.5" r="1.5" fill="#38bdf8"/>'),
      /* Microchip CPU */
      wrapSvg('<rect x="14" y="14" width="20" height="20" rx="4" fill="#132c4a" stroke="#38bdf8" stroke-width="1.6"/><rect x="20" y="20" width="8" height="8" rx="1.5" fill="#00e68c"/><path d="M19 8v6M24 8v6M29 8v6M19 34v6M24 34v6M29 34v6M8 19h6M8 24h6M8 29h6M34 19h6M34 24h6M34 29h6" stroke="#38bdf8" stroke-width="1.8" stroke-linecap="round"/>'),
      /* Wireless earbuds */
      wrapSvg('<rect x="10" y="18" width="28" height="22" rx="10" fill="#e2e8f0" stroke="#7fd8ff" stroke-width="1.4"/><path d="M10 26h28" stroke="#94a3b8" stroke-width="1.6"/><circle cx="24" cy="32" r="2" fill="#00e68c"/>'),
      /* Fast charger bolt */
      wrapSvg('<rect x="15" y="14" width="18" height="22" rx="4" fill="#0f253f" stroke="#00e68c" stroke-width="1.5"/><path d="M19 8v6M29 8v6" stroke="#cbd5e1" stroke-width="2.4" stroke-linecap="round"/><path d="M25 18l-5 8h4l-1 6 5-8h-4l1-6z" fill="#00e68c"/>'),
      /* Laptop */
      wrapSvg('<rect x="9" y="12" width="30" height="20" rx="3" fill="#0f253f" stroke="#38bdf8" stroke-width="1.5"/><path d="M5 35h38l-3 4H8l-3-4z" fill="#94a3b8"/><path d="M14 25l5-5 4 4 6-6" stroke="#00e68c" stroke-width="2" stroke-linecap="round"/>'),
      /* Smartwatch */
      wrapSvg('<rect x="18" y="6" width="12" height="8" rx="2" fill="#38bdf8"/><rect x="18" y="34" width="12" height="8" rx="2" fill="#38bdf8"/><rect x="13" y="13" width="22" height="22" rx="6" fill="#0f253f" stroke="#00e68c" stroke-width="1.6"/><path d="M24 19v6l4 2" stroke="#00e68c" stroke-width="2.2" stroke-linecap="round"/>'),
      /* Headphones */
      wrapSvg('<path d="M10 28a14 14 0 0 1 28 0" stroke="#38bdf8" stroke-width="3" stroke-linecap="round"/><rect x="8" y="25" width="7" height="13" rx="3.5" fill="#00e68c"/><rect x="33" y="25" width="7" height="13" rx="3.5" fill="#00e68c"/>'),
      /* Battery */
      wrapSvg('<rect x="8" y="16" width="28" height="16" rx="3" fill="#0f253f" stroke="#00e68c" stroke-width="1.5"/><rect x="36" y="20" width="4" height="8" rx="1" fill="#00e68c"/><rect x="12" y="20" width="18" height="8" rx="1.5" fill="#00e68c"/>'),
      /* Camera */
      wrapSvg('<rect x="8" y="15" width="32" height="22" rx="4" fill="#132c4a" stroke="#7fd8ff" stroke-width="1.5"/><path d="M17 15l3-4h8l3 4" fill="#132c4a" stroke="#7fd8ff" stroke-width="1.5"/><circle cx="24" cy="26" r="7" fill="#06101c" stroke="#00e68c" stroke-width="2"/><circle cx="24" cy="26" r="3" fill="#38bdf8"/>'),
      /* Warranty shield */
      wrapSvg('<path d="M24 6l14 6v12c0 9-6 15-14 18-8-3-14-9-14-18V12l14-6z" fill="#0f253f" stroke="#00e68c" stroke-width="1.6"/><path d="M18 24l4 4 8-8" stroke="#00e68c" stroke-width="2.6" stroke-linecap="round"/>')
    ],
    fashion: [
      /* T-Shirt */
      wrapSvg('<path d="M15 10l9 4 9-4 8 7-5 6-4-3v19H16V20l-4 3-5-6 8-7z" fill="#e879f9" stroke="#f5d0fe" stroke-width="1.4"/>'),
      /* Dress / Kurti */
      wrapSvg('<path d="M19 8h10l-2 10 9 22H12l9-22-2-10z" fill="#a855f7" stroke="#e9d5ff" stroke-width="1.4"/><path d="M19 18h10" stroke="#ffe066" stroke-width="2"/>'),
      /* Wooden hanger */
      wrapSvg('<path d="M24 16a4 4 0 1 1 3-6.5c-1.5 1-3 2.5-3 6.5z" stroke="#cbd5e1" stroke-width="2.2"/><path d="M24 16L6 32h36L24 16z" stroke="#fbbf24" stroke-width="2.4" stroke-linejoin="round"/>'),
      /* Sneaker */
      wrapSvg('<path d="M8 29h32a4 4 0 0 1 0 6H8a3 3 0 0 1 0-6z" fill="#eef6f3"/><path d="M10 29l4-12 10 7 12 1 4 4H10z" fill="#818cf8" stroke="#c7d2fe" stroke-width="1.3"/><path d="M18 22l4 2m-1 2l3 2" stroke="#fff" stroke-width="1.6" stroke-linecap="round"/>'),
      /* Price hang-tag */
      wrapSvg('<path d="M10 10h14l16 16-14 14L10 24V10z" fill="#f472b6" stroke="#fbcfe8" stroke-width="1.4"/><circle cx="17" cy="17" r="2.6" fill="#0b1726"/><path d="M22 25l6 6" stroke="#fff" stroke-width="2" stroke-linecap="round"/>'),
      /* Sunglasses */
      wrapSvg('<rect x="7" y="19" width="14" height="10" rx="5" fill="#0b1726" stroke="#e879f9" stroke-width="2"/><rect x="27" y="19" width="14" height="10" rx="5" fill="#0b1726" stroke="#e879f9" stroke-width="2"/><path d="M21 23h6" stroke="#e879f9" stroke-width="2.2"/>'),
      /* Shopping tote */
      wrapSvg('<path d="M11 18h26l-2 23H13l-2-23z" fill="#818cf8" stroke="#c7d2fe" stroke-width="1.4"/><path d="M18 18v-5a6 6 0 0 1 12 0v5" stroke="#f5d0fe" stroke-width="2.2"/>'),
      /* Cap */
      wrapSvg('<path d="M10 28a12 12 0 0 1 24 0H10z" fill="#38bdf8"/><path d="M30 28h12a3 3 0 0 1-3 3H10v-3h20z" fill="#0284c7"/>'),
      /* Folded denim */
      wrapSvg('<rect x="10" y="15" width="28" height="9" rx="3" fill="#3b82f6" stroke="#93c5fd" stroke-width="1.2"/><rect x="10" y="26" width="28" height="9" rx="3" fill="#1d4ed8" stroke="#93c5fd" stroke-width="1.2"/>'),
      /* Star sparkle */
      wrapSvg('<path d="M24 7l3.5 13.5L41 24l-13.5 3.5L24 41l-3.5-13.5L7 24l13.5-3.5L24 7z" fill="#e879f9" opacity=".9"/>')
    ],
    salon: [
      /* Scissors */
      wrapSvg('<circle cx="14" cy="34" r="5" stroke="#ff7ab6" stroke-width="2.4"/><circle cx="34" cy="34" r="5" stroke="#ff7ab6" stroke-width="2.4"/><path d="M17 30L32 9M31 30L16 9" stroke="#e2e8f0" stroke-width="2.4" stroke-linecap="round"/>'),
      /* Hair dryer */
      wrapSvg('<path d="M10 15h18a8 8 0 0 1 0 16H10l4-16z" fill="#a78bfa" stroke="#ddd6fe" stroke-width="1.4"/><rect x="20" y="29" width="7" height="12" rx="3" fill="#7c3aed"/><path d="M4 18h4M4 23h4M4 28h4" stroke="#ff7ab6" stroke-width="2" stroke-linecap="round"/>'),
      /* Comb */
      wrapSvg('<g transform="rotate(-35 24 24)"><rect x="7" y="16" width="34" height="6" rx="3" fill="#ff7ab6"/><path d="M10 22v10M15 22v10M20 22v10M25 22v10M30 22v10M35 22v10" stroke="#ffc9e2" stroke-width="2.2" stroke-linecap="round"/></g>'),
      /* Serum / shampoo bottle */
      wrapSvg('<rect x="16" y="18" width="16" height="23" rx="5" fill="#c084fc" stroke="#f3e8ff" stroke-width="1.4"/><path d="M21 18v-6h6v6" fill="#e2e8f0"/><path d="M18 10h12" stroke="#ff7ab6" stroke-width="3" stroke-linecap="round"/>'),
      /* Lipstick */
      wrapSvg('<rect x="18" y="25" width="12" height="16" rx="2" fill="#0f253f" stroke="#a78bfa" stroke-width="1.4"/><path d="M20 25V12c3-4 6-4 8-2v15h-8z" fill="#ff4f9a"/>'),
      /* Mirror */
      wrapSvg('<ellipse cx="24" cy="18" rx="10" ry="12" fill="#bae6fd" stroke="#a78bfa" stroke-width="2.2"/><path d="M24 30v12" stroke="#a78bfa" stroke-width="4" stroke-linecap="round"/><path d="M19 13l5-5" stroke="#fff" stroke-width="2" stroke-linecap="round" opacity=".7"/>'),
      /* Sparkle cluster */
      wrapSvg('<path d="M22 8l3 10 10 3-10 3-3 10-3-10-10-3 10-3 3-10z" fill="#ff7ab6"/><path d="M36 28l1.6 4.4L42 34l-4.4 1.6L36 40l-1.6-4.4L30 34l4.4-1.6L36 28z" fill="#ffe066"/>'),
      /* Towel stack */
      wrapSvg('<rect x="9" y="18" width="30" height="9" rx="4.5" fill="#f5d0fe" stroke="#c084fc" stroke-width="1.3"/><rect x="9" y="28" width="30" height="9" rx="4.5" fill="#e9d5ff" stroke="#a78bfa" stroke-width="1.3"/>'),
      /* Crown */
      wrapSvg('<path d="M8 34l4-18 8 8 4-12 4 12 8-8 4 18H8z" fill="#fbbf24" stroke="#fef08a" stroke-width="1.4"/>'),
      /* Calendar booking slot */
      wrapSvg('<rect x="9" y="11" width="30" height="29" rx="4" fill="#1e1b4b" stroke="#a78bfa" stroke-width="1.5"/><path d="M9 19h30" stroke="#a78bfa" stroke-width="1.6"/><circle cx="24" cy="29" r="4" fill="#00e68c"/>')
    ],
    hardware: [
      /* Hammer */
      wrapSvg('<g transform="rotate(-35 24 24)"><rect x="21" y="16" width="6" height="25" rx="2.5" fill="#d97706" stroke="#fcd34d" stroke-width="1.2"/><path d="M12 10h20l4 5-4 4H12V10z" fill="#94a3b8" stroke="#e2e8f0" stroke-width="1.3"/></g>'),
      /* Wrench */
      wrapSvg('<path d="M31 10a9 9 0 0 0-8 12L10 35l5 5 13-13a9 9 0 0 0 12-8l-6 4-5-5 4-6z" fill="#cbd5e1" stroke="#38bdf8" stroke-width="1.4"/>'),
      /* Hex nut & bolt */
      wrapSvg('<polygon points="24 7 39 15.5 39 32.5 24 41 9 32.5 9 15.5" fill="#64748b" stroke="#fbbf24" stroke-width="1.8"/><circle cx="24" cy="24" r="7" fill="#0b1726" stroke="#cbd5e1" stroke-width="1.6"/>'),
      /* Paint roller */
      wrapSvg('<rect x="10" y="9" width="24" height="11" rx="4" fill="#38bdf8" stroke="#bae6fd" stroke-width="1.3"/><path d="M34 14h4v10H24v6" stroke="#cbd5e1" stroke-width="2.4" stroke-linecap="round"/><rect x="21" y="29" width="6" height="12" rx="3" fill="#f59e0b"/>'),
      /* Measuring tape */
      wrapSvg('<rect x="9" y="13" width="24" height="24" rx="8" fill="#fbbf24" stroke="#fef08a" stroke-width="1.4"/><circle cx="21" cy="25" r="5" fill="#0b1726"/><path d="M33 32h9v5H33" fill="#e2e8f0"/>'),
      /* Screwdriver */
      wrapSvg('<g transform="rotate(42 24 24)"><rect x="20" y="24" width="8" height="16" rx="4" fill="#ff4d63"/><path d="M24 24V9" stroke="#cbd5e1" stroke-width="3" stroke-linecap="round"/><path d="M21 9h6" stroke="#e2e8f0" stroke-width="2.6" stroke-linecap="round"/></g>'),
      /* Safety helmet */
      wrapSvg('<path d="M9 30a15 15 0 0 1 30 0H9z" fill="#f59e0b" stroke="#fde68a" stroke-width="1.4"/><rect x="6" y="30" width="36" height="5" rx="2.5" fill="#d97706"/>'),
      /* Cement bag */
      wrapSvg('<rect x="10" y="10" width="28" height="28" rx="4" fill="#64748b" stroke="#cbd5e1" stroke-width="1.4"/><rect x="14" y="20" width="20" height="8" rx="2" fill="#f59e0b"/>'),
      /* Padlock */
      wrapSvg('<path d="M16 20v-5a8 8 0 0 1 16 0v5" stroke="#cbd5e1" stroke-width="3"/><rect x="11" y="20" width="26" height="20" rx="5" fill="#fbbf24"/><circle cx="24" cy="30" r="3" fill="#0b1726"/>'),
      /* Brick wall */
      wrapSvg('<rect x="8" y="14" width="15" height="9" rx="2" fill="#d95f3a"/><rect x="25" y="14" width="15" height="9" rx="2" fill="#c2410c"/><rect x="8" y="25" width="9" height="9" rx="2" fill="#c2410c"/><rect x="19" y="25" width="21" height="9" rx="2" fill="#d95f3a"/>')
    ],
    stationery: [
      /* Notebook */
      wrapSvg('<rect x="11" y="7" width="26" height="34" rx="4" fill="#2dd4bf" stroke="#99f6e4" stroke-width="1.4"/><path d="M18 7v34" stroke="#0f766e" stroke-width="2"/><path d="M23 17h9M23 23h9M23 29h6" stroke="#042f2e" stroke-width="2" stroke-linecap="round"/>'),
      /* Yellow pencil */
      wrapSvg('<g transform="rotate(42 24 24)"><rect x="20" y="10" width="8" height="24" fill="#fbbf24"/><polygon points="20 34 28 34 24 42" fill="#fde68a"/><polygon points="22.5 39 25.5 39 24 42" fill="#0b1726"/><rect x="20" y="6" width="8" height="5" rx="2" fill="#ff7ab6"/></g>'),
      /* Hardcover book */
      wrapSvg('<path d="M10 10h22a5 5 0 0 1 5 5v25H15a5 5 0 0 1-5-5V10z" fill="#818cf8" stroke="#c7d2fe" stroke-width="1.4"/><path d="M12 34h25" stroke="#fff" stroke-width="4" stroke-linecap="round"/>'),
      /* Triangle set-square ruler */
      wrapSvg('<polygon points="8 38 8 10 38 38" fill="#38bdf8" opacity=".82" stroke="#bae6fd" stroke-width="1.5"/><polygon points="15 32 15 22 25 32" fill="#06101c"/>'),
      /* Fountain / gel pen */
      wrapSvg('<g transform="rotate(-40 24 24)"><rect x="20" y="8" width="8" height="26" rx="3" fill="#0ea5e9"/><polygon points="20 34 28 34 24 42" fill="#e2e8f0"/></g>'),
      /* Highlighter */
      wrapSvg('<g transform="rotate(30 24 24)"><rect x="17" y="10" width="14" height="24" rx="3" fill="#a3e635" stroke="#d9f99d" stroke-width="1.3"/><rect x="17" y="34" width="14" height="5" rx="1" fill="#4d7c0f"/></g>'),
      /* Paperclip */
      wrapSvg('<path d="M29 14v18a7 7 0 0 1-14 0V13a5 5 0 0 1 10 0v17a2.5 2.5 0 0 1-5 0V16" stroke="#99f6e4" stroke-width="2.6" stroke-linecap="round"/>'),
      /* Scissors */
      wrapSvg('<circle cx="15" cy="34" r="4.5" stroke="#38bdf8" stroke-width="2.4"/><circle cx="33" cy="34" r="4.5" stroke="#38bdf8" stroke-width="2.4"/><path d="M18 30L31 10M30 30L17 10" stroke="#e2e8f0" stroke-width="2.2" stroke-linecap="round"/>'),
      /* Eraser */
      wrapSvg('<g transform="rotate(-25 24 24)"><rect x="11" y="17" width="26" height="14" rx="3" fill="#ff7ab6"/><rect x="11" y="17" width="11" height="14" rx="3" fill="#38bdf8"/></g>'),
      /* Graduation / school star */
      wrapSvg('<polygon points="24 9 42 18 24 27 6 18" fill="#818cf8" stroke="#c7d2fe" stroke-width="1.3"/><path d="M14 23v9c5 4 15 4 20 0v-9" stroke="#2dd4bf" stroke-width="2.2"/>')
    ],
    garage: [
      /* Gear / Cog */
      wrapSvg('<circle cx="24" cy="24" r="10" fill="#1e293b" stroke="#f59e0b" stroke-width="3"/><circle cx="24" cy="24" r="4" fill="#38bdf8"/><path d="M24 7v5M24 36v5M7 24h5M36 24h5M12 12l3.5 3.5M32.5 32.5L36 36M36 12l-3.5 3.5M15.5 32.5L12 36" stroke="#f59e0b" stroke-width="3.6" stroke-linecap="round"/>'),
      /* Wrench */
      wrapSvg('<path d="M31 10a9 9 0 0 0-8 12L10 35l5 5 13-13a9 9 0 0 0 12-8l-6 4-5-5 4-6z" fill="#cbd5e1" stroke="#38bdf8" stroke-width="1.4"/>'),
      /* Tire / wheel */
      wrapSvg('<circle cx="24" cy="24" r="16" fill="#0f172a" stroke="#94a3b8" stroke-width="2.4"/><circle cx="24" cy="24" r="9" fill="#334155" stroke="#38bdf8" stroke-width="2"/><circle cx="24" cy="24" r="3" fill="#f59e0b"/><path d="M24 15v6M24 27v6M15 24h6M27 24h6" stroke="#cbd5e1" stroke-width="1.8"/>'),
      /* Engine oil can */
      wrapSvg('<path d="M9 22h20l6 6v10H9V22z" fill="#f59e0b" stroke="#fde68a" stroke-width="1.4"/><path d="M35 28l7-5" stroke="#cbd5e1" stroke-width="2.8" stroke-linecap="round"/><path d="M13 22v-5h8v5" stroke="#fde68a" stroke-width="2.4"/><circle cx="42" cy="30" r="2.2" fill="#f59e0b"/>'),
      /* Car front silhouette */
      wrapSvg('<path d="M10 28l4-10h20l4 10v8h-5v-3H15v3h-5v-8z" fill="#38bdf8" stroke="#bae6fd" stroke-width="1.4"/><rect x="15" y="21" width="18" height="5" rx="2" fill="#06101c"/><circle cx="15" cy="30" r="2.2" fill="#fef08a"/><circle cx="33" cy="30" r="2.2" fill="#fef08a"/>'),
      /* Spark plug */
      wrapSvg('<rect x="19" y="13" width="10" height="16" rx="2" fill="#eef6f3" stroke="#38bdf8" stroke-width="1.3"/><rect x="17" y="24" width="14" height="5" rx="1" fill="#f59e0b"/><path d="M24 6v7M24 29v10M21 41h6" stroke="#cbd5e1" stroke-width="2.4" stroke-linecap="round"/>'),
      /* Brake disc */
      wrapSvg('<circle cx="24" cy="24" r="15" fill="#94a3b8" stroke="#e2e8f0" stroke-width="1.5"/><circle cx="24" cy="24" r="6" fill="#0b1726"/><path d="M32 14a13 13 0 0 1 6 12h-8" fill="#ff4d63"/>'),
      /* Car battery */
      wrapSvg('<rect x="8" y="15" width="32" height="23" rx="4" fill="#1e293b" stroke="#f59e0b" stroke-width="1.6"/><rect x="13" y="10" width="6" height="5" rx="1" fill="#ff4d63"/><rect x="29" y="10" width="6" height="5" rx="1" fill="#00e68c"/><path d="M25 20l-4 7h4l-1 5 4-7h-4l1-5z" fill="#fbbf24"/>'),
      /* Speedometer gauge */
      wrapSvg('<path d="M9 32a15 15 0 0 1 30 0" stroke="#38bdf8" stroke-width="4" stroke-linecap="round"/><path d="M24 32l8-9" stroke="#f59e0b" stroke-width="2.6" stroke-linecap="round"/><circle cx="24" cy="32" r="3" fill="#eef6f3"/>'),
      /* Job card */
      wrapSvg('<rect x="11" y="7" width="26" height="34" rx="4" fill="#0e2238" stroke="#f59e0b" stroke-width="1.5"/><path d="M17 16h14M17 22h10M17 28h14" stroke="#cbd5e1" stroke-width="2" stroke-linecap="round"/><circle cx="29" cy="33" r="3" fill="#00e68c"/>')
    ],
    retail: [
      wrapSvg('<path d="M10 17h28l-3 24H13l-3-24z" fill="#00bfa6" stroke="#a7f3d0" stroke-width="1.4"/><path d="M18 17v-5a6 6 0 0 1 12 0v5" stroke="#fff" stroke-width="2.2"/>'),
      wrapSvg('<path d="M10 10h14l16 16-14 14L10 24V10z" fill="#fbbf24" stroke="#fef08a" stroke-width="1.4"/><circle cx="17" cy="17" r="2.6" fill="#0b1726"/>'),
      wrapSvg('<rect x="7" y="13" width="34" height="22" rx="4" fill="#eef6f3" stroke="#00e68c" stroke-width="1.4"/><path d="M12 18v12M16 18v12M20 18v12M24 18v12M28 18v12M34 18v12" stroke="#0b1726" stroke-width="1.9"/>'),
      wrapSvg('<rect x="9" y="20" width="30" height="20" rx="4" fill="#ff7ab6"/><rect x="7" y="14" width="34" height="7" rx="2" fill="#ff4f9a"/><path d="M24 14v26" stroke="#ffe066" stroke-width="3.2"/>'),
      wrapSvg('<circle cx="24" cy="24" r="14" fill="#fbbf24" stroke="#fef08a" stroke-width="1.5"/><text x="24" y="29" text-anchor="middle" fill="#422006" font-size="16" font-weight="800">₹</text>'),
      wrapSvg('<rect x="11" y="7" width="26" height="34" rx="3" fill="#f8fafc" stroke="#00e68c" stroke-width="1.4"/><path d="M16 15h16M16 21h12M16 27h16M16 33h10" stroke="#0f172a" stroke-width="2" stroke-linecap="round"/>'),
      wrapSvg('<rect x="10" y="10" width="28" height="28" rx="5" fill="#fff" stroke="#00bfa6" stroke-width="1.5"/><rect x="14" y="14" width="8" height="8" fill="#0b1726"/><rect x="26" y="14" width="8" height="8" fill="#0b1726"/><rect x="14" y="26" width="8" height="8" fill="#0b1726"/><rect x="27" y="27" width="6" height="6" fill="#00e68c"/>'),
      wrapSvg('<circle cx="24" cy="24" r="14" fill="#ff4d63"/><text x="24" y="29" text-anchor="middle" fill="#fff" font-size="15" font-weight="800">%</text>'),
      wrapSvg('<path d="M24 8l4.5 9.5L39 19l-7.5 7 2 10.5L24 31.5l-9.5 5 2-10.5L9 19l10.5-1.5L24 8z" fill="#00e68c"/>'),
      wrapSvg('<path d="M10 18l4-8h20l4 8H10z" fill="#00e68c"/><rect x="12" y="18" width="24" height="20" rx="2" fill="#0e2238" stroke="#00e68c" stroke-width="1.4"/>')
    ]
  };
  PROPS.general = PROPS.retail;

  /* Slot blueprints: upper (near hero text / top edges), lower (near mid/bottom),
     panel (around the trade switcher frame). Sizes stay tasteful so text is always crisp. */
  var HERO_SLOTS = [
    { top: '4%',  left: '2%',  sz: 42, dur: '6.8s', del: '-0.5s', rot: -14, cls: 'tp-soft' },
    { top: '12%', right: '3%', sz: 46, dur: '7.6s', del: '-1.8s', rot: 12,  cls: 'tp-edge' },
    { top: '34%', left: '-1%', sz: 34, dur: '8.2s', del: '-2.6s', rot: -10, cls: 'tp-hide-sm' },
    { top: '52%', right: '1%', sz: 38, dur: '6.4s', del: '-0.9s', rot: 16,  cls: 'tp-edge' },
    { top: '76%', left: '5%',  sz: 40, dur: '7.2s', del: '-3.1s', rot: -8,  cls: 'tp-soft' },
    { top: '86%', right: '8%', sz: 34, dur: '6.9s', del: '-1.4s', rot: 9,   cls: 'tp-hide-sm' }
  ];
  var HERO_INLINE_SLOTS = [
    /* Tiny peeking sticker-props hugging badge & headline corners (above text!) */
    { top: '-18px', right: '-26px', sz: 30, dur: '5.6s', del: '-0.3s', rot: 14 },
    { top: '-22px', left: '-22px',  sz: 26, dur: '6.2s', del: '-2.0s', rot: -16 }
  ];
  var PAGE_SLOTS = [
    { top: '18%', left: '1.2%',  sz: 36, dur: '9.2s',  del: '-1.2s', rot: -12 },
    { top: '28%', right: '1.4%', sz: 40, dur: '8.4s',  del: '-3.4s', rot: 11  },
    { top: '42%', left: '1.6%',  sz: 34, dur: '10.0s', del: '-2.1s', rot: 8   },
    { top: '54%', right: '1.2%', sz: 38, dur: '8.8s',  del: '-0.8s', rot: -14 },
    { top: '67%', left: '1.4%',  sz: 38, dur: '9.6s',  del: '-4.0s', rot: 12  },
    { top: '77%', right: '1.6%', sz: 34, dur: '8.6s',  del: '-2.8s', rot: -9  },
    { top: '88%', left: '2.2%',  sz: 42, dur: '9.0s',  del: '-1.6s', rot: 10  },
    { top: '92%', right: '2.2%', sz: 36, dur: '9.4s',  del: '-3.2s', rot: -12 }
  ];
  var PANEL_SLOTS = [
    { top: '-16px',    left: '6%',   sz: 34, dur: '6.2s', del: '-0.4s', rot: -12 },
    { top: '-18px',    right: '8%',  sz: 38, dur: '7.0s', del: '-2.1s', rot: 14  },
    { bottom: '-14px', left: '12%',  sz: 36, dur: '6.6s', del: '-1.2s', rot: 9   },
    { bottom: '-16px', right: '10%', sz: 34, dur: '7.4s', del: '-3.0s', rot: -11 }
  ];

  function createLayer(id, cls, parent) {
    var el = document.getElementById(id);
    if (!el && parent) {
      el = document.createElement('div');
      el.id = id;
      el.className = cls;
      el.setAttribute('aria-hidden', 'true');
      parent.appendChild(el);
    }
    return el;
  }

  var heroSection = document.querySelector('section.hero');
  var heroBadge = document.querySelector('section.hero .badge');
  var tradePanel = document.querySelector('.trade-panel');

  var heroLayer = createLayer('heroProps', 'tp-layer tp-hero-layer', heroSection);
  var badgeLayer = heroBadge ? createLayer('badgeProps', 'tp-badge-layer', heroBadge) : null;
  var panelLayer = tradePanel ? createLayer('panelProps', 'tp-panel-layer', tradePanel) : null;
  var pageLayer = createLayer('pageProps', 'tp-layer tp-page-layer', document.body);

  function fillLayer(layer, slots, list, offset) {
    if (!layer || !list.length) return;
    layer.innerHTML = '';
    slots.forEach(function (s, idx) {
      var item = document.createElement('span');
      item.className = 'tp-prop' + (s.cls ? ' ' + s.cls : '');
      var css = 'width:' + s.sz + 'px;height:' + s.sz + 'px;' +
        '--rot:' + s.rot + 'deg;--dur:' + s.dur + ';--del:' + s.del + ';';
      if (s.top) css += 'top:' + s.top + ';';
      if (s.bottom) css += 'bottom:' + s.bottom + ';';
      if (s.left) css += 'left:' + s.left + ';';
      if (s.right) css += 'right:' + s.right + ';';
      item.style.cssText = css;
      item.innerHTML = list[(idx + (offset || 0)) % list.length];
      layer.appendChild(item);
    });
  }

  var lastTrade = '';
  function renderProps(tradeId) {
    if (!tradeId || tradeId === lastTrade) return;
    lastTrade = tradeId;
    var list = PROPS[tradeId] || PROPS.grocery;
    fillLayer(heroLayer, HERO_SLOTS, list, 0);
    fillLayer(badgeLayer, HERO_INLINE_SLOTS, list, 1);
    fillLayer(panelLayer, PANEL_SLOTS, list, 3);
    fillLayer(pageLayer, PAGE_SLOTS, list, 2);
  }

  function currentTrade() {
    var prev = document.getElementById('tradePreview');
    if (prev) {
      var m = (prev.getAttribute('href') || '').match(/trade=([a-z]+)/);
      if (m && PROPS[m[1]]) return m[1];
    }
    try {
      var s = localStorage.getItem('swiftpos-trade');
      if (s && PROPS[s]) return s;
    } catch (e) {}
    return 'grocery';
  }

  renderProps(currentTrade());

  var pills = document.getElementById('tradePills');
  if (pills) {
    pills.addEventListener('click', function () {
      setTimeout(function () { renderProps(currentTrade()); }, 20);
      setTimeout(function () { renderProps(currentTrade()); }, 270);
    });
    pills.addEventListener('keydown', function () {
      setTimeout(function () { renderProps(currentTrade()); }, 270);
    });
  }
})();
