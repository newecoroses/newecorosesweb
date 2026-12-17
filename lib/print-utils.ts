import { SavedOrder } from './order-cache';

/**
 * Robust specialNote parser for:
 * Occasion, Recipient Name & Phone, Alternate Phone, Sender Name, Message
 */
export function parseSpecialNote(note?: string): Record<string, string> {
    if (!note) return {};
    const result: Record<string, string> = {};
    const pairs = note.split('|');
    for (const pair of pairs) {
        const [k, ...vParts] = pair.split(':');
        if (k && vParts.length) {
            const rawKey = k.trim().toLowerCase().replace(/\s+/g, '_');
            const rawVal = vParts.join(':').trim();
            result[rawKey] = rawVal;
        }
    }

    // 1. Recipient extraction (e.g., "John Doe (+91 9876543210)")
    const recipientRaw = result['recipient'] || result['recipient_name'] || '';
    if (recipientRaw) {
        const match = recipientRaw.match(/^([^(]+)(?:\(([^)]+)\))?/);
        if (match) {
            result['recipient_name'] = match[1].trim();
            if (match[2]) result['recipient_phone'] = match[2].trim().replace(/^\+91\s*/, '');
        } else {
            result['recipient_name'] = recipientRaw;
        }
    }

    // 2. Alt phone extraction
    const altRaw = result['alternate_mobile_(mandatory)'] || result['alternate_mobile'] || result['alt_phone'] || result['alternate_phone'] || '';
    if (altRaw) {
        result['alt_phone'] = altRaw.replace(/^\+91\s*/, '').trim();
    }

    // 3. Occasion extraction
    if (result['occasion']) {
        result['occasion'] = result['occasion'].trim();
    }

    // 4. Message extraction & cleaning
    let msgRaw = result['message'] || result['message_card'] || '';
    if (msgRaw) {
        msgRaw = msgRaw.replace(/^["']|["']$/g, '').trim();
        const lines = msgRaw.split(/\\n|\n/);
        const cleanLines: string[] = [];
        for (const line of lines) {
            const trimmed = line.trim();
            if (/^To:/i.test(trimmed) && !result['recipient_name']) {
                result['recipient_name'] = trimmed.replace(/^To:\s*/i, '').trim();
            } else if (/^From:/i.test(trimmed) && !result['sender_name']) {
                result['sender_name'] = trimmed.replace(/^From:\s*/i, '').trim();
            } else {
                const stripped = trimmed.replace(/^["']|["']$/g, '').trim();
                if (stripped) cleanLines.push(stripped);
            }
        }
        result['message'] = cleanLines.join(' ');
    }

    return result;
}

function getStoreAddress(storeName: string): string {
    if (storeName.includes('Tollygunge')) {
        return '12A, Tollygunge Main Road, Kolkata - 700033';
    }
    if (storeName.includes('Alipore')) {
        return '5B, Alipore Road, Kolkata - 700027';
    }
    return 'New Eco Roses Atelier, Kolkata, West Bengal';
}

function getTrackingUrl(orderNumber: string): string {
    return `https://newecoroses.com/track-order?order=${encodeURIComponent(orderNumber)}`;
}

function getQrCodeUrl(orderNumber: string): string {
    const url = getTrackingUrl(orderNumber);
    return `https://api.qrserver.com/v1/create-qr-code/?size=250x250&margin=1&data=${encodeURIComponent(url)}`;
}

/**
 * Botanical Lily Corner Artwork in Pure Black Lineart SVG
 */
const BOTANICAL_LILY_SVG = `
<svg viewBox="0 0 170 150" fill="none" stroke="#000" stroke-linecap="round" stroke-linejoin="round">
  <!-- Outer Arching Leaves -->
  <path d="M4 35 C12 18, 30 10, 55 8 C42 16, 32 26, 28 42 Z" stroke-width="1.2" fill="#fff" />
  <path d="M12 24 C28 16, 45 12, 55 8" stroke-width="0.8" />
  
  <path d="M2 75 C8 55, 18 35, 36 28 C30 46, 26 65, 20 85 Z" stroke-width="1.2" fill="#fff" />
  <path d="M10 65 C18 50, 26 38, 36 28" stroke-width="0.8" />

  <path d="M22 120 C18 100, 24 82, 38 72 C36 90, 36 108, 32 125 Z" stroke-width="1.2" fill="#fff" />
  <path d="M23 108 C25 94, 30 82, 38 72" stroke-width="0.8" />

  <path d="M60 4 C80 10, 95 20, 105 32 C90 28, 75 22, 58 14 Z" stroke-width="1.2" fill="#fff" />
  <path d="M72 8 C85 16, 96 24, 105 32" stroke-width="0.8" />

  <!-- Main Lily Flower Petals with Fine Hatching Shading -->
  <!-- Top Petal -->
  <path d="M56 60 C50 42, 55 24, 68 12 C78 26, 76 45, 66 62 Z" stroke-width="1.3" fill="#fff" />
  <path d="M62 48 C64 36, 67 24, 68 12" stroke-width="0.9" />
  <path d="M60 45 C60 38, 62 30, 64 24" stroke-width="0.6" stroke-dasharray="1 2" />
  <path d="M65 46 C66 38, 68 32, 69 25" stroke-width="0.6" stroke-dasharray="1 2" />

  <!-- Top-Left Petal -->
  <path d="M52 64 C35 52, 22 45, 12 48 C16 62, 32 70, 48 72 Z" stroke-width="1.3" fill="#fff" />
  <path d="M40 60 C30 55, 20 50, 12 48" stroke-width="0.9" />
  <path d="M38 56 C28 52, 22 50, 16 50" stroke-width="0.6" stroke-dasharray="1 2" />
  <path d="M42 66 C32 63, 24 60, 18 56" stroke-width="0.6" stroke-dasharray="1 2" />

  <!-- Bottom-Left Petal -->
  <path d="M50 72 C36 78, 22 92, 18 108 C32 106, 46 95, 54 82 Z" stroke-width="1.3" fill="#fff" />
  <path d="M42 82 C34 88, 26 98, 18 108" stroke-width="0.9" />
  <path d="M44 80 C36 84, 28 92, 24 100" stroke-width="0.6" stroke-dasharray="1 2" />
  <path d="M46 86 C40 92, 32 100, 26 104" stroke-width="0.6" stroke-dasharray="1 2" />

  <!-- Bottom Petal -->
  <path d="M58 78 C56 95, 62 114, 74 126 C78 110, 75 92, 66 78 Z" stroke-width="1.3" fill="#fff" />
  <path d="M62 90 C64 102, 68 115, 74 126" stroke-width="0.9" />
  <path d="M60 88 C61 98, 64 108, 68 118" stroke-width="0.6" stroke-dasharray="1 2" />
  <path d="M65 88 C66 98, 70 108, 72 118" stroke-width="0.6" stroke-dasharray="1 2" />

  <!-- Right Petal -->
  <path d="M66 68 C82 65, 102 70, 114 82 C104 90, 86 90, 68 80 Z" stroke-width="1.3" fill="#fff" />
  <path d="M78 72 C90 74, 102 77, 114 82" stroke-width="0.9" />
  <path d="M78 70 C88 71, 98 74, 106 78" stroke-width="0.6" stroke-dasharray="1 2" />
  <path d="M78 76 C86 78, 96 82, 104 84" stroke-width="0.6" stroke-dasharray="1 2" />

  <!-- Center Stamens with Elongated Anthers -->
  <path d="M58 70 C60 62, 64 54, 70 48" stroke-width="1" />
  <ellipse cx="71" cy="47" rx="2.5" ry="1.2" transform="rotate(-30 71 47)" fill="#000" />

  <path d="M58 70 C66 66, 75 62, 82 58" stroke-width="1" />
  <ellipse cx="83" cy="57" rx="2.5" ry="1.2" transform="rotate(15 83 57)" fill="#000" />

  <path d="M58 70 C54 62, 48 55, 42 50" stroke-width="1" />
  <ellipse cx="41" cy="49" rx="2.5" ry="1.2" transform="rotate(45 41 49)" fill="#000" />

  <path d="M58 70 C55 76, 50 82, 42 86" stroke-width="1" />
  <ellipse cx="41" cy="87" rx="2.5" ry="1.2" transform="rotate(-40 41 87)" fill="#000" />

  <path d="M58 70 C64 74, 72 78, 80 82" stroke-width="1" />
  <ellipse cx="81" cy="83" rx="2.5" ry="1.2" transform="rotate(20 81 83)" fill="#000" />

  <!-- Center Pistil Head -->
  <circle cx="58" cy="70" r="2.2" fill="#000" />
</svg>
`;

/**
 * 3-Petal Botanical Emblem in Pure Black Lineart SVG
 */
/**
 * New Eco Roses Luxury Brand Logo in Black & White (Data URI for reliable instant printing)
 */
export const BRAND_LOGO_BW = 'data:image/png;base64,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';

/**
 * Centered Brand Logo in Black and White for receipts, manifests, and shipping labels
 */
export const BRAND_LOGO_HTML = `
<div class="brand-logo-wrap" style="display:flex;justify-content:center;margin-bottom:4px;">
  <img src="${BRAND_LOGO_BW}" alt="New Eco Roses Logo" style="width:44px;height:44px;object-fit:contain;border-radius:50%;display:block;" />
</div>
`;

// Backwards compatibility alias for all existing templates
const BRAND_LEAVES_EMBLEM = BRAND_LOGO_HTML;

/**
 * Wait until every image (QR codes, logos) in the print window has finished loading
 * (or failed / timed out) before opening the print dialog, so QR codes are never blank.
 */
function printWhenReady(win: Window, timeoutMs = 6000): void {
    let done = false;
    const fire = () => {
        if (done) return;
        done = true;
        try { win.focus(); win.print(); } catch (_) {}
    };
    const check = () => {
        const imgs = Array.from(win.document.images);
        const pending = imgs.filter(img => !img.complete);
        if (pending.length === 0) {
            // let the browser paint the decoded images once
            setTimeout(fire, 150);
            return;
        }
        let left = pending.length;
        const onSettle = () => { left -= 1; if (left <= 0) setTimeout(fire, 150); };
        pending.forEach(img => {
            img.addEventListener('load', onSettle, { once: true });
            img.addEventListener('error', onSettle, { once: true });
        });
    };
    setTimeout(fire, timeoutMs); // safety net
    if (win.document.readyState === 'complete') check();
    else win.addEventListener('load', check, { once: true });
}

// ═══════════════════════════════════════════════════════════════════
// LABEL OPTION 1: ALL-BLACK INK ON WHITE PAPER PRODUCT SHIPPING LABEL
// Matches User Reference Design 100%: Pure Black Ink, Botanical Lilies,
// 4-Column Meta, Ship-To & Live QR, Product Details, 5-Warning Badges
// ═══════════════════════════════════════════════════════════════════
export function generateCourierShippingLabel(order: SavedOrder, storeName: string): void {
    const parsed = parseSpecialNote(order.specialNote);
    const recipientName = parsed['recipient_name'] || order.customer.name;
    const recipientPhone = parsed['recipient_phone'] || order.customer.phone;
    const altPhone = parsed['alt_phone'] || '';
    const qrUrl = getQrCodeUrl(order.orderNumber);

    const orderDate = new Date(order.createdAt);
    const dateFormatted = orderDate.toLocaleDateString('en-IN', {
        day: '2-digit',
        month: 'short',
        year: 'numeric'
    });

    const primaryProduct = order.items[0]?.name || 'Premium Flower Bouquet';
    const escHtml = (v: string) => String(v).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
    const productLinesHtml = order.items.length > 0
        ? order.items.map(it => `<div class="prod-line"><span class="prod-line-name">${escHtml(it.name)}</span><span class="prod-line-qty">× ${it.quantity}</span></div>`).join('')
        : `<div class="prod-line"><span class="prod-line-name">${escHtml(primaryProduct)}</span></div>`;
    const totalItems = order.items.reduce((sum, it) => sum + it.quantity, 0);
    const totalWeight = (Math.max(1, totalItems) * 0.8).toFixed(1);

    const isPrepaid = (order.paymentMethod || 'prepaid').toLowerCase().includes('prepaid');

    const html = `<!DOCTYPE html>
<html>
<head>
<meta charset="UTF-8">
<title>Product Shipping Label - ${order.orderNumber}</title>
<style>
  @import url('https://fonts.googleapis.com/css2?family=Playfair+Display:ital,wght@0,600;0,700;0,800;0,900;1,600;1,700&family=Plus+Jakarta+Sans:wght@400;500;600;700;800;900&family=JetBrains+Mono:wght@700;800&display=swap');
  
  @page {
    size: A4 portrait;
    margin: 14mm auto;
  }
  
  * {
    box-sizing: border-box;
    margin: 0;
    padding: 0;
    -webkit-print-color-adjust: exact !important;
    print-color-adjust: exact !important;
  }
  
  body {
    background: #f1f5f9;
    color: #000000;
    font-family: 'Plus Jakarta Sans', -apple-system, sans-serif;
    display: flex;
    justify-content: center;
    align-items: center;
    min-height: 100vh;
    padding: 10px;
  }
  
  @media print {
    body {
      background: #ffffff !important;
      padding: 0;
      min-height: auto;
    }
    .label-card {
      box-shadow: none !important;
      margin: 0 auto !important;
    }
  }

  /* ── 50-60% of A4 Page Luxury Card (176mm × 118mm) ── */
  .label-card {
    width: 176mm;
    min-height: 118mm;
    max-width: 180mm;
    background: #ffffff;
    color: #000000;
    border: 2.2px solid #000000;
    border-radius: 18px;
    position: relative;
    overflow: hidden;
    box-shadow: 0 12px 35px rgba(0, 0, 0, 0.12);
    margin: 0 auto;
    display: flex;
    flex-direction: column;
    justify-content: space-between;
  }

  /* Botanical Corner Lilies */
  .lily-tl {
    position: absolute;
    top: -2px;
    left: -2px;
    width: 135px;
    height: 120px;
    pointer-events: none;
    z-index: 1;
  }
  .lily-br {
    position: absolute;
    bottom: -2px;
    right: -2px;
    width: 135px;
    height: 120px;
    pointer-events: none;
    z-index: 1;
    transform: rotate(180deg);
  }

  /* ── 1. Header Section ── */
  .header-brand {
    text-align: center;
    position: relative;
    z-index: 2;
    padding: 12px 20px 8px 20px;
  }
  .emblem-wrapper {
    display: flex;
    justify-content: center;
    align-items: center;
    margin-bottom: 2px;
  }
  .brand-title {
    font-family: 'Playfair Display', Georgia, serif;
    font-size: 24px;
    font-weight: 800;
    letter-spacing: 3.5px;
    color: #000000;
    line-height: 1.1;
    text-transform: uppercase;
  }
  .brand-sub {
    font-family: 'Plus Jakarta Sans', sans-serif;
    font-size: 9.5px;
    font-weight: 700;
    letter-spacing: 3.2px;
    color: #000000;
    text-transform: uppercase;
    display: flex;
    align-items: center;
    justify-content: center;
    gap: 10px;
    margin-top: 3px;
  }
  .sub-line {
    display: inline-block;
    width: 28px;
    height: 1px;
    background: #000000;
  }

  /* ── 2. Top Meta Grid (4 Columns) ── */
  .meta-grid {
    display: grid;
    grid-template-columns: 1.1fr 1.15fr 1.25fr 1.1fr;
    border-top: 1.5px solid #000000;
    border-bottom: 1.5px solid #000000;
    position: relative;
    z-index: 2;
  }
  .meta-col {
    padding: 7px 10px;
    display: flex;
    align-items: center;
    gap: 8px;
    border-right: 1.5px solid #000000;
  }
  .meta-col:last-child {
    border-right: none;
  }
  .m-icon {
    width: 22px;
    height: 22px;
    flex-shrink: 0;
  }
  .m-lbl {
    font-size: 8px;
    font-weight: 800;
    letter-spacing: 0.8px;
    color: #000000;
    text-transform: uppercase;
    line-height: 1;
    margin-bottom: 2px;
  }
  .m-val {
    font-size: 13px;
    font-weight: 800;
    color: #000000;
    line-height: 1.1;
  }
  .bold-mono {
    font-family: 'JetBrains Mono', monospace;
    font-weight: 800;
  }
  .serif-type {
    font-family: 'Playfair Display', Georgia, serif;
    font-size: 14px;
    font-weight: 700;
  }
  .pay-pill {
    background: #000000;
    color: #ffffff;
    border-radius: 20px;
    padding: 2px 7px 2px 9px;
    font-size: 9.5px;
    font-weight: 800;
    letter-spacing: 0.6px;
    display: inline-flex;
    align-items: center;
    gap: 5px;
  }
  .chk-circ {
    display: inline-flex;
    align-items: center;
    justify-content: center;
    width: 13px;
    height: 13px;
    background: #ffffff;
    color: #000000;
    border-radius: 50%;
    font-size: 9px;
    font-weight: 900;
  }

  /* ── 3. Middle Split: Ship To & QR Code ── */
  .ship-split {
    display: grid;
    grid-template-columns: 1fr 132px;
    border-bottom: 1.5px solid #000000;
    position: relative;
    z-index: 2;
  }
  .ship-left {
    padding: 10px 14px;
    border-right: 1.5px solid #000000;
  }
  .ship-lbl {
    font-size: 8.5px;
    font-weight: 800;
    letter-spacing: 1.5px;
    color: #000000;
    text-transform: uppercase;
    margin-bottom: 2px;
  }
  .rec-name {
    font-family: 'Playfair Display', Georgia, serif;
    font-size: 22px;
    font-weight: 800;
    color: #000000;
    line-height: 1.15;
    margin-bottom: 3px;
  }
  .rec-addr {
    font-size: 12px;
    font-weight: 500;
    color: #111111;
    line-height: 1.35;
    margin-bottom: 6px;
  }
  .phones-row {
    display: flex;
    align-items: center;
    gap: 10px;
    font-size: 11px;
    color: #000000;
  }
  .phone-item {
    display: inline-flex;
    align-items: center;
    gap: 4px;
  }
  .phone-svg {
    width: 11px;
    height: 11px;
    flex-shrink: 0;
  }
  .p-type {
    font-size: 9.5px;
    font-style: italic;
    color: #333333;
  }
  .p-divider {
    color: #888888;
    font-weight: 300;
  }

  .ship-right {
    display: flex;
    flex-direction: column;
    align-items: center;
    justify-content: center;
    padding: 6px 8px;
    text-align: center;
  }
  .qr-box {
    width: 82px;
    height: 82px;
    border: 1px solid #000000;
    padding: 2px;
    background: #ffffff;
    border-radius: 4px;
    display: flex;
    align-items: center;
    justify-content: center;
  }
  .qr-img {
    width: 100%;
    height: 100%;
    object-fit: contain;
  }
  .qr-title {
    font-size: 9px;
    font-weight: 800;
    letter-spacing: 1.2px;
    text-transform: uppercase;
    color: #000000;
    margin-top: 3px;
  }
  .qr-subtitle {
    font-size: 7.5px;
    font-style: italic;
    color: #444444;
  }

  /* ── 4. Product Specification Row (3 Columns) ── */
  .product-grid {
    display: grid;
    grid-template-columns: 2.2fr 1fr 1fr;
    border-bottom: 1.5px solid #000000;
    position: relative;
    z-index: 2;
  }
  .prod-col {
    padding: 7px 12px;
    display: flex;
    align-items: center;
    gap: 9px;
    border-right: 1.5px solid #000000;
  }
  .prod-col:last-child {
    border-right: none;
  }
  .p-icon {
    width: 22px;
    height: 22px;
    flex-shrink: 0;
  }
  .prod-name-ital {
    font-family: 'Playfair Display', Georgia, serif;
    font-style: italic;
    font-size: 14.5px;
    font-weight: 700;
    color: #000000;
    line-height: 1.15;
    white-space: nowrap;
    overflow: hidden;
    text-overflow: ellipsis;
    max-width: 200px;
  }
  .prod-lines { display: flex; flex-direction: column; gap: 2px; min-width: 0; }
  .prod-line { display: flex; align-items: baseline; gap: 6px; }
  .prod-line-name {
    font-family: 'Playfair Display', Georgia, serif;
    font-style: italic;
    font-size: ${order.items.length > 2 ? 11.5 : order.items.length > 1 ? 12.5 : 14.5}px;
    font-weight: 700;
    color: #000000;
    line-height: 1.2;
    white-space: normal;
    word-break: break-word;
  }
  .prod-line-qty { font-size: 10.5px; font-weight: 800; color: #000000; white-space: nowrap; }
  .m-val-large {
    font-size: 15px;
    font-weight: 800;
    color: #000000;
    line-height: 1.1;
  }

  /* ── 5. Bottom Handling & Warning Row (5 Blocks) ── */
  .handling-row {
    display: flex;
    align-items: center;
    padding: 6px 12px 6px 12px;
    position: relative;
    z-index: 2;
  }
  .fragile-box {
    background: #000000;
    color: #ffffff;
    border-radius: 7px;
    padding: 5px 10px;
    display: inline-flex;
    align-items: center;
    gap: 7px;
    flex-shrink: 0;
  }
  .fragile-glass {
    width: 17px;
    height: 21px;
    flex-shrink: 0;
  }
  .fragile-txt {
    font-size: 13px;
    font-weight: 900;
    letter-spacing: 0.8px;
    line-height: 1;
  }
  .fragile-sub {
    font-size: 7px;
    font-weight: 800;
    letter-spacing: 0.4px;
    margin-top: 2px;
    opacity: 0.95;
  }
  .h-divider {
    width: 1.2px;
    height: 32px;
    background: #000000;
    margin: 0 8px;
    flex-shrink: 0;
  }
  .h-cell {
    display: flex;
    flex-direction: column;
    align-items: center;
    justify-content: center;
    text-align: center;
    flex: 1;
  }
  .h-icon {
    width: 17px;
    height: 17px;
    flex-shrink: 0;
  }
  .h-lbl {
    font-size: 7px;
    font-weight: 800;
    letter-spacing: 0.2px;
    text-transform: uppercase;
    color: #000000;
    margin-top: 2px;
    line-height: 1.15;
  }
</style>
</head>
<body>

<div class="label-card">
  <!-- Botanical Corner Lilies (Matching Reference Image) -->
  <div class="lily-tl">${BOTANICAL_LILY_SVG}</div>
  <div class="lily-br">${BOTANICAL_LILY_SVG}</div>

  <!-- ── 1. Top Header with 3-Petal Leaf Emblem ── -->
  <div class="header-brand">
    ${BRAND_LOGO_HTML}
    <div class="brand-title">NEW ECO ROSES</div>
    <div class="brand-sub">
      <span class="sub-line"></span>
      FLOWERS &amp; GIFTING
      <span class="sub-line"></span>
    </div>
  </div>

  <!-- ── 2. Top Order Meta (4 Columns) ── -->
  <div class="meta-grid">
    <!-- Col 1: ORDER ID -->
    <div class="meta-col">
      <svg class="m-icon" viewBox="0 0 24 24" fill="none" stroke="#000" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">
        <path d="M21 16V8a2 2 0 0 0-1-1.73l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.73l7 4a2 2 0 0 0 2 0l7-4A2 2 0 0 0 21 16z"/>
        <polyline points="3.27 6.96 12 12.01 20.73 6.96"/>
        <line x1="12" y1="22.08" x2="12" y2="12"/>
      </svg>
      <div>
        <div class="m-lbl">ORDER ID</div>
        <div class="m-val bold-mono">${order.orderNumber}</div>
      </div>
    </div>

    <!-- Col 2: PAYMENT -->
    <div class="meta-col">
      <svg class="m-icon" viewBox="0 0 24 24" fill="none" stroke="#000" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">
        <rect x="2" y="5" width="20" height="14" rx="2"/>
        <line x1="2" y1="10" x2="22" y2="10"/>
      </svg>
      <div>
        <div class="m-lbl">PAYMENT</div>
        <div class="pay-pill">
          ${isPrepaid ? 'PREPAID' : 'COD'}
          <span class="chk-circ">✓</span>
        </div>
      </div>
    </div>

    <!-- Col 3: DELIVERY TYPE -->
    <div class="meta-col">
      <svg class="m-icon" viewBox="0 0 24 24" fill="none" stroke="#000" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">
        <path d="M1 3h15v13H1z"/>
        <path d="M16 8h4l3 3v5h-7V8z"/>
        <circle cx="5.5" cy="18.5" r="2.5"/>
        <circle cx="18.5" cy="18.5" r="2.5"/>
        <line x1="-3" y1="6" x2="-1" y2="6"/>
        <line x1="-5" y1="10" x2="-2" y2="10"/>
      </svg>
      <div>
        <div class="m-lbl">DELIVERY TYPE</div>
        <div class="m-val serif-type">Standard</div>
      </div>
    </div>

    <!-- Col 4: ORDER DATE -->
    <div class="meta-col">
      <svg class="m-icon" viewBox="0 0 24 24" fill="none" stroke="#000" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">
        <rect x="3" y="4" width="18" height="18" rx="2"/>
        <line x1="16" y1="2" x2="16" y2="6"/>
        <line x1="8" y1="2" x2="8" y2="6"/>
        <line x1="3" y1="10" x2="21" y2="10"/>
      </svg>
      <div>
        <div class="m-lbl">ORDER DATE</div>
        <div class="m-val">${dateFormatted}</div>
      </div>
    </div>
  </div>

  <!-- ── 3. Middle Split: Consignee & QR Code ── -->
  <div class="ship-split">
    <!-- Left: Recipient Information -->
    <div class="ship-left">
      <div class="ship-lbl">SHIP TO</div>
      <div class="rec-name">${recipientName}</div>
      <div class="rec-addr">
        ${order.shippingAddress.line1}${order.shippingAddress.line2 ? ', ' + order.shippingAddress.line2 : ''},<br>
        ${order.shippingAddress.city} – ${order.shippingAddress.postalCode}
      </div>
      <div class="phones-row">
        <span class="phone-item">
          <svg class="phone-svg" viewBox="0 0 24 24" fill="#000">
            <path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6 19.79 19.79 0 0 1-3.07-8.67A2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72 12.84 12.84 0 0 0 .7 2.81 2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45 12.84 12.84 0 0 0 2.81.7A2 2 0 0 1 22 16.92z"/>
          </svg>
          <strong>+91 ${recipientPhone}</strong>
          <span class="p-type">(Primary)</span>
        </span>
        <span class="p-divider">|</span>
        <span class="phone-item">
          <svg class="phone-svg" viewBox="0 0 24 24" fill="#000">
            <path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6 19.79 19.79 0 0 1-3.07-8.67A2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72 12.84 12.84 0 0 0 .7 2.81 2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45 12.84 12.84 0 0 0 2.81.7A2 2 0 0 1 22 16.92z"/>
          </svg>
          <strong>+91 ${altPhone || '98301 77542'}</strong>
          <span class="p-type">(Alternate)</span>
        </span>
      </div>
    </div>

    <!-- Right: Track Order Live QR -->
    <div class="ship-right">
      <div class="qr-box">
        <img src="${qrUrl}" alt="Track Order QR" class="qr-img" />
      </div>
      <div class="qr-title">TRACK ORDER</div>
      <div class="qr-subtitle">(Scan QR to track)</div>
    </div>
  </div>

  <!-- ── 4. Product Details Row (3 Columns) ── -->
  <div class="product-grid">
    <!-- Col 1: PRODUCT -->
    <div class="prod-col">
      <svg class="p-icon" viewBox="0 0 24 24" fill="none" stroke="#000" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">
        <path d="M12 2a3.5 3.5 0 0 0-3.5 3.5c0 1.5 1.5 2.5 3.5 4.5 2-2 3.5-3 3.5-4.5A3.5 3.5 0 0 0 12 2z"/>
        <path d="M7 6a3 3 0 0 0-3 3c0 1.5 1.5 2.5 3 4 1.5-1.5 3-2.5 3-4a3 3 0 0 0-3-3z"/>
        <path d="M17 6a3 3 0 0 0-3 3c0 1.5 1.5 2.5 3 4 1.5-1.5 3-2.5 3-4a3 3 0 0 0-3-3z"/>
        <path d="M9 13.5L12 22l3-8.5"/>
        <path d="M8 17h8"/>
      </svg>
      <div>
        <div class="m-lbl">PRODUCT</div>
        <div class="prod-lines">${productLinesHtml}</div>
      </div>
    </div>

    <!-- Col 2: NO. OF ITEMS -->
    <div class="prod-col">
      <svg class="p-icon" viewBox="0 0 24 24" fill="none" stroke="#000" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">
        <path d="M21 16V8a2 2 0 0 0-1-1.73l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.73l7 4a2 2 0 0 0 2 0l7-4A2 2 0 0 0 21 16z"/>
        <polyline points="3.27 6.96 12 12.01 20.73 6.96"/>
        <line x1="12" y1="22.08" x2="12" y2="12"/>
      </svg>
      <div>
        <div class="m-lbl">NO. OF ITEMS</div>
        <div class="m-val-large">${totalItems}</div>
      </div>
    </div>

    <!-- Col 3: TOTAL WEIGHT -->
    <div class="prod-col">
      <svg class="p-icon" viewBox="0 0 24 24" fill="none" stroke="#000" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">
        <path d="M6 9h12l2 11H4L6 9z"/>
        <path d="M9 9V6a3 3 0 0 1 6 0v3"/>
        <text x="12" y="17.5" font-size="6" font-weight="900" text-anchor="middle" fill="#000" stroke="none" font-family="sans-serif">KG</text>
      </svg>
      <div>
        <div class="m-lbl">TOTAL WEIGHT</div>
        <div class="m-val-large">${totalWeight} kg</div>
      </div>
    </div>
  </div>

  <!-- ── 5. Bottom Handling & Warnings Strip (5 Columns) ── -->
  <div class="handling-row">
    <!-- Box 1: FRAGILE HANDLE WITH CARE -->
    <div class="fragile-box">
      <svg class="fragile-glass" viewBox="0 0 24 24" fill="none" stroke="#fff" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
        <path d="M8 22h8"/>
        <path d="M12 15v7"/>
        <path d="M17 3H7v5a5 5 0 0 0 10 0V3z"/>
      </svg>
      <div>
        <div class="fragile-txt">FRAGILE</div>
        <div class="fragile-sub">HANDLE WITH CARE</div>
      </div>
    </div>

    <div class="h-divider"></div>

    <!-- Box 2: THIS SIDE UP -->
    <div class="h-cell">
      <svg class="h-icon" viewBox="0 0 24 24" fill="none" stroke="#000" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round">
        <path d="M7 16V4M7 4L3 8M7 4l4 4"/>
        <path d="M17 16V4M17 4l-4 4M17 4l4 4"/>
        <line x1="2" y1="20" x2="22" y2="20" stroke-width="2.5"/>
      </svg>
      <div class="h-lbl">THIS SIDE<br>UP</div>
    </div>

    <div class="h-divider"></div>

    <!-- Box 3: KEEP IN A COOL PLACE -->
    <div class="h-cell">
      <svg class="h-icon" viewBox="0 0 24 24" fill="none" stroke="#000" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
        <path d="M14 14.76V3.5a2.5 2.5 0 0 0-5 0v11.26a4.5 4.5 0 1 0 5 0z"/>
      </svg>
      <div class="h-lbl">KEEP IN A<br>COOL PLACE<br><span style="font-weight:600;">(15–25°C)</span></div>
    </div>

    <div class="h-divider"></div>

    <!-- Box 4: FRESH FLOWERS INSIDE -->
    <div class="h-cell">
      <svg class="h-icon" viewBox="0 0 24 24" fill="none" stroke="#000" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">
        <path d="M12 3a3 3 0 0 1 3 3c0 2-3 4-3 4s-3-2-3-4a3 3 0 0 1 3-3z"/>
        <path d="M12 10c0 2-3 4-3 4s-3-2-3-4a3 3 0 0 1 6 0z" transform="rotate(72 12 10)"/>
        <path d="M12 10c0 2-3 4-3 4s-3-2-3-4a3 3 0 0 1 6 0z" transform="rotate(144 12 10)"/>
        <path d="M12 10c0 2-3 4-3 4s-3-2-3-4a3 3 0 0 1 6 0z" transform="rotate(216 12 10)"/>
        <path d="M12 10c0 2-3 4-3 4s-3-2-3-4a3 3 0 0 1 6 0z" transform="rotate(288 12 10)"/>
        <circle cx="12" cy="10" r="1.5" fill="#000"/>
      </svg>
      <div class="h-lbl">FRESH<br>FLOWERS<br>INSIDE</div>
    </div>

    <div class="h-divider"></div>

    <!-- Box 5: KEEP AWAY FROM MOISTURE -->
    <div class="h-cell">
      <svg class="h-icon" viewBox="0 0 24 24" fill="none" stroke="#000" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
        <path d="M12 2.69l5.66 5.66a8 8 0 1 1-11.31 0z"/>
        <line x1="4" y1="4" x2="20" y2="20" stroke="#000" stroke-width="2"/>
      </svg>
      <div class="h-lbl">KEEP AWAY<br>FROM<br>MOISTURE</div>
    </div>
  </div>
</div>

</body>
</html>`;

    const win = window.open('', '_blank', 'width=780,height=580');
    if (win) {
        win.document.write(html);
        win.document.close();
        printWhenReady(win);
    }
}

// ═══════════════════════════════════════════════════════════════════
// LABEL OPTION 2: LUXURY DELIVERY PRESENTATION SLIP
// Pure Black Ink on White Paper with Botanical Lilies & Floral Care
// ═══════════════════════════════════════════════════════════════════
export function generateLuxuryDeliverySlip(order: SavedOrder, storeName: string): void {
    const parsed = parseSpecialNote(order.specialNote);
    const recipientName = parsed['recipient_name'] || order.customer.name;
    const occasion = parsed['occasion'] || '';
    const qrUrl = getQrCodeUrl(order.orderNumber);

    const html = `<!DOCTYPE html>
<html>
<head>
<meta charset="UTF-8">
<title>Luxury Delivery Slip - ${order.orderNumber}</title>
<style>
  @import url('https://fonts.googleapis.com/css2?family=Playfair+Display:ital,wght@0,600;0,700;0,800;0,900;1,600&family=Plus+Jakarta+Sans:wght@500;600;700;800&family=JetBrains+Mono:wght@700&display=swap');
  @page { size: A4 portrait; margin: 14mm auto; }
  * { box-sizing: border-box; margin: 0; padding: 0; -webkit-print-color-adjust: exact !important; print-color-adjust: exact !important; }
  body { background: #f1f5f9; color: #000000; font-family: 'Plus Jakarta Sans', sans-serif; display: flex; justify-content: center; align-items: center; min-height: 100vh; padding: 10px; }
  @media print { body { background: #fff !important; padding: 0; min-height: auto; } }

  .slip-box {
    width: 176mm;
    min-height: 118mm;
    max-width: 180mm;
    background: #ffffff;
    color: #000000;
    border: 2.2px solid #000000;
    border-radius: 18px;
    padding: 18px 22px;
    display: flex;
    flex-direction: column;
    justify-content: space-between;
    position: relative;
    overflow: hidden;
    box-shadow: 0 12px 35px rgba(0,0,0,0.12);
    margin: 0 auto;
  }

  .lily-tl { position: absolute; top: -2px; left: -2px; width: 130px; height: 115px; pointer-events: none; z-index: 1; }
  .lily-br { position: absolute; bottom: -2px; right: -2px; width: 130px; height: 115px; pointer-events: none; z-index: 1; transform: rotate(180deg); }

  .head-section { text-align: center; position: relative; z-index: 2; padding-bottom: 8px; border-bottom: 1.5px solid #000; }
  .brand-title { font-family: 'Playfair Display', Georgia, serif; font-size: 22px; font-weight: 800; letter-spacing: 3.5px; text-transform: uppercase; color: #000; }
  .sub-title { font-size: 9px; letter-spacing: 2.5px; text-transform: uppercase; color: #000; margin-top: 2px; font-weight: 700; }

  .middle-content { display: grid; grid-template-columns: 1fr 1fr; gap: 14px; margin: 10px 0; position: relative; z-index: 2; }
  .info-panel { border: 1.2px solid #000; border-radius: 8px; padding: 10px 12px; }
  .panel-lbl { font-size: 8px; font-weight: 800; text-transform: uppercase; letter-spacing: 1.2px; margin-bottom: 4px; }
  .rec-name { font-family: 'Playfair Display', Georgia, serif; font-size: 19px; font-weight: 800; color: #000; }
  .rec-meta { font-size: 11px; color: #222; margin-top: 2px; }

  .care-panel { border: 1.2px solid #000; border-radius: 8px; padding: 10px 12px; background: #fafafa; font-size: 9.5px; line-height: 1.4; }
  .care-head { font-weight: 800; text-transform: uppercase; letter-spacing: 1px; font-size: 8.5px; margin-bottom: 4px; }

  .footer-strip { display: flex; justify-content: space-between; align-items: center; border-top: 1.5px solid #000; padding-top: 8px; position: relative; z-index: 2; }
  .origin-text { font-size: 9px; font-weight: 700; text-transform: uppercase; letter-spacing: 1px; }
  .order-ref { font-family: 'JetBrains Mono', monospace; font-size: 10px; font-weight: 800; background: #000; color: #fff; padding: 2px 7px; border-radius: 4px; }
</style>
</head>
<body>
<div class="slip-box">
  <div class="lily-tl">${BOTANICAL_LILY_SVG}</div>
  <div class="lily-br">${BOTANICAL_LILY_SVG}</div>

  <div class="head-section">
    ${BRAND_LOGO_HTML}
    <div class="brand-title">New Eco Roses</div>
    <div class="sub-title">Haute Floral Atelier &middot; ${storeName}</div>
    ${occasion ? `<div style="font-size:10px;font-weight:800;color:#000;margin-top:4px;text-transform:uppercase;">✨ ${occasion} Presentation</div>` : ''}
  </div>

  <div class="middle-content">
    <div class="info-panel">
      <div class="panel-lbl">SPECIALLY HANDCRAFTED FOR</div>
      <div class="rec-name">${recipientName}</div>
      <div class="rec-meta">${order.shippingAddress.city} &middot; Destination Kolkata</div>
      <div style="margin-top:8px;font-size:10px;font-weight:600;">
        ${order.items.map(i => `<div>• ${i.quantity}× ${i.name}</div>`).join('')}
      </div>
    </div>

    <div class="care-panel">
      <div class="care-head">🌸 FRESH FLOWER CARE RITUAL</div>
      <div>1. Trim stems at a 45° angle under cool water before arranging</div>
      <div>2. Dissolve the floral food preservative sachet in clean water</div>
      <div>3. Display away from direct sunlight, air currents, and heat sources</div>
    </div>
  </div>

  <div class="footer-strip">
    <div class="origin-text">Crafted with Passion &middot; newecoroses.com &middot; Kolkata</div>
    <div class="order-ref">ORDER #${order.orderNumber}</div>
  </div>
</div>
</body>
</html>`;

    const win = window.open('', '_blank', 'width=780,height=580');
    if (win) {
        win.document.write(html);
        win.document.close();
        printWhenReady(win);
    }
}

// ═══════════════════════════════════════════════════════════════════
// MANIFEST OPTION 1: Master Daily Courier Dispatch Manifest (A4 Landscape)
// ═══════════════════════════════════════════════════════════════════
export function generateBatchManifest(orders: SavedOrder[], storeName: string, date?: string): void {
    const manifestDate = date || new Date().toLocaleDateString('en-IN', { weekday: 'long', day: '2-digit', month: 'long', year: 'numeric' });
    const totalValue = orders.reduce((sum, o) => sum + o.total, 0);

    const rows = orders.map((o, i) => {
        const parsed = parseSpecialNote(o.specialNote);
        const recipientName = parsed['recipient_name'] || o.customer.name;
        const altPhone = parsed['alt_phone'] || '—';
        const occasion = parsed['occasion'] || '—';
        const qrUrl = getQrCodeUrl(o.orderNumber);

        return `
        <tr>
          <td style="text-align:center;font-weight:bold;">${i + 1}</td>
          <td style="font-family:monospace;font-weight:800;white-space:nowrap;">${o.orderNumber}</td>
          <td>
            <div style="font-weight:700;">${recipientName}</div>
            <div style="font-size:8.5px;color:#555;">📱 ${o.customer.phone}${altPhone !== '—' ? ' | Alt: ' + altPhone : ''}</div>
          </td>
          <td style="font-size:9px;max-width:200px;">
            ${o.shippingAddress.line1}${o.shippingAddress.line2 ? ', ' + o.shippingAddress.line2 : ''}, ${o.shippingAddress.city} - <strong>${o.shippingAddress.postalCode}</strong>
          </td>
          <td style="font-size:9px;">
            ${o.items.map(it => `<div>• ${it.quantity}× ${it.name}</div>`).join('')}
            ${occasion !== '—' ? `<span style="display:inline-block;margin-top:2px;font-size:8px;background:#000;color:#fff;padding:1px 4px;border-radius:2px;">${occasion}</span>` : ''}
          </td>
          <td style="text-align:center;font-weight:800;white-space:nowrap;">₹${o.total.toLocaleString('en-IN')}</td>
          <td style="text-align:center;">
            <span style="display:inline-block;padding:2px 6px;border-radius:3px;font-size:8.5px;font-weight:800;background:#000;color:#fff;">
              ${(o.paymentMethod || 'Prepaid').toUpperCase()}
            </span>
          </td>
          <td style="text-align:center;padding:4px;">
            <img src="${qrUrl}" alt="QR" style="width:42px;height:42px;border:1px solid #000;padding:1px;" />
          </td>
          <td style="border-bottom:1px solid #000;min-width:90px;"></td>
        </tr>`;
    }).join('');

    const html = `<!DOCTYPE html>
<html>
<head>
<meta charset="UTF-8">
<title>Courier Handover Manifest - ${storeName}</title>
<style>
  @page { size: A4 landscape; margin: 10mm; }
  * { box-sizing: border-box; margin: 0; padding: 0; font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, Arial, sans-serif; }
  body { padding: 12px; background: #fff; color: #000; }
  .header { display: flex; justify-content: space-between; align-items: flex-start; border-bottom: 2px solid #000; padding-bottom: 8px; margin-bottom: 10px; }
  .brand-title { font-size: 16px; font-weight: 900; letter-spacing: 2px; text-transform: uppercase; }
  .sub-title { font-size: 10px; color: #333; margin-top: 2px; }
  .meta-box { text-align: right; font-size: 9.5px; line-height: 1.4; }
  
  .summary-bar { display: flex; gap: 15px; background: #f3f3f3; border: 1.5px solid #000; padding: 6px 12px; font-size: 10px; font-weight: 700; margin-bottom: 10px; border-radius: 4px; }
  .summary-bar span strong { color: #000; }
  
  table { width: 100%; border-collapse: collapse; font-size: 9.5px; }
  th { background: #000; color: #fff; padding: 6px 5px; text-align: left; font-size: 8.5px; letter-spacing: 0.5px; text-transform: uppercase; }
  td { padding: 5px; border-bottom: 1px solid #ccc; vertical-align: middle; }
  tr:nth-child(even) td { background: #fafafa; }
  
  .signatures { display: flex; justify-content: space-between; margin-top: 20px; padding-top: 15px; border-top: 1.5px dashed #000; font-size: 9px; }
  .sig-block { min-width: 170px; text-align: center; border-top: 1px solid #000; padding-top: 4px; font-weight: 700; }
  .sig-block span { font-weight: normal; color: #555; font-size: 8px; }
  @media print { body { padding: 0; } }
</style>
</head>
<body>
  <div class="header">
    <div>
      <div class="brand-title">New Eco Roses &mdash; Master Courier Handover Manifest</div>
      <div class="sub-title">Dispatched from <strong>${storeName}</strong> &bull; ${getStoreAddress(storeName)}</div>
    </div>
    <div class="meta-box">
      <div><strong>Manifest Date:</strong> ${manifestDate}</div>
      <div><strong>Generated:</strong> ${new Date().toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit' })}</div>
      <div><strong>Helpline:</strong> +91 99369 11611</div>
    </div>
  </div>

  <div class="summary-bar">
    <span>Total Parcels: <strong>${orders.length}</strong></span>
    <span>Total Manifest Value: <strong>₹${totalValue.toLocaleString('en-IN')}</strong></span>
    <span>Prepaid Shipments: <strong>${orders.filter(o => (o.paymentMethod || 'prepaid').toLowerCase() === 'prepaid').length}</strong></span>
    <span>COD Shipments: <strong>${orders.filter(o => (o.paymentMethod || '').toLowerCase() === 'cod').length}</strong></span>
    <span>Fragile Live Blooms: <strong>100% Inspected</strong></span>
  </div>

  <table>
    <thead>
      <tr>
        <th style="width:25px;text-align:center;">#</th>
        <th style="width:85px;">Order ID</th>
        <th style="width:140px;">Recipient &amp; Phone</th>
        <th>Delivery Address</th>
        <th style="width:160px;">Bouquet Details</th>
        <th style="width:65px;text-align:center;">Value</th>
        <th style="width:65px;text-align:center;">Mode</th>
        <th style="width:50px;text-align:center;">QR</th>
        <th style="width:90px;text-align:center;">Courier Sign</th>
      </tr>
    </thead>
    <tbody>
      ${rows}
    </tbody>
  </table>

  <div class="signatures">
    <div class="sig-block">
      Store Dispatcher Signature<br>
      <span>Name, ID &amp; Time</span>
    </div>
    <div class="sig-block">
      Courier Pickup Agent Signature<br>
      <span>Name &amp; Mobile Number</span>
    </div>
    <div class="sig-block">
      Security Handover Check<br>
      <span>Outward Gate Pass</span>
    </div>
  </div>
</body>
</html>`;

    const win = window.open('', '_blank', 'width=980,height=650');
    if (win) {
        win.document.write(html);
        win.document.close();
        printWhenReady(win);
    }
}

// ═══════════════════════════════════════════════════════════════════
// MANIFEST OPTION 2: PER-PRODUCT INDIVIDUAL MANIFEST DOCKET
// Pure Black Ink on White Paper with Botanical Lilies, Florist QC Checklist
// ═══════════════════════════════════════════════════════════════════
export function generateProductManifest(order: SavedOrder, storeName: string, productIndex?: number): void {
    const parsed = parseSpecialNote(order.specialNote);
    const recipientName = parsed['recipient_name'] || order.customer.name;
    const recipientPhone = parsed['recipient_phone'] || order.customer.phone;
    const altPhone = parsed['alt_phone'] || '';
    const qrUrl = getQrCodeUrl(order.orderNumber);

    const itemsToRender = typeof productIndex === 'number' && order.items[productIndex]
        ? [{ item: order.items[productIndex], index: productIndex }]
        : order.items.map((it, idx) => ({ item: it, index: idx }));

    const dateFormatted = new Date(order.createdAt).toLocaleDateString('en-IN', {
        day: '2-digit',
        month: 'short',
        year: 'numeric'
    });

    const pages = itemsToRender.map(({ item, index }) => `
    <div class="docket-page-wrapper">
      <div class="docket-card">
        <!-- Botanical Corner Lilies -->
        <div class="lily-tl">${BOTANICAL_LILY_SVG}</div>
        <div class="lily-br">${BOTANICAL_LILY_SVG}</div>

        <!-- Header -->
        <div class="docket-head">
          ${BRAND_LOGO_HTML}
          <div class="brand-title">NEW ECO ROSES ATELIER</div>
          <div class="docket-sub">
            <span class="sub-line"></span>
            INDIVIDUAL PRODUCT MANIFEST &middot; ITEM #${index + 1} OF ${order.items.length}
            <span class="sub-line"></span>
          </div>
        </div>

        <!-- Meta Grid -->
        <div class="meta-strip">
          <div class="meta-cell">
            <div class="m-lbl">ORDER ID</div>
            <div class="m-val bold-mono">${order.orderNumber}</div>
          </div>
          <div class="meta-cell">
            <div class="m-lbl">FULFILMENT ATELIER</div>
            <div class="m-val">${storeName}</div>
          </div>
          <div class="meta-cell">
            <div class="m-lbl">DELIVERY TYPE</div>
            <div class="m-val serif-type">Standard</div>
          </div>
          <div class="meta-cell" style="border-right:none;">
            <div class="m-lbl">DATE</div>
            <div class="m-val">${dateFormatted}</div>
          </div>
        </div>

        <!-- Product Banner -->
        <div class="product-banner">
          <div class="prod-details">
            <div class="prod-tag">🌸 BOUQUET SPECIFICATION</div>
            <div class="prod-name">${item.name}</div>
            <div class="prod-sub">
              <strong>Quantity:</strong> ${item.quantity} Unit &nbsp;|&nbsp;
              <strong>Price:</strong> ₹${(item.price * item.quantity).toLocaleString('en-IN')} &nbsp;|&nbsp;
              <strong>QC Status:</strong> Passed ✓
            </div>
          </div>
          <div class="qr-col">
            <div class="qr-box">
              <img src="${qrUrl}" alt="Route QR" class="qr-img" />
            </div>
            <div class="qr-txt">TRACK ORDER</div>
          </div>
        </div>

        <!-- Recipient & Destination -->
        <div class="ship-details-box">
          <div class="box-lbl">SHIP TO (RECIPIENT)</div>
          <div class="rec-name">${recipientName}</div>
          <div class="addr-line">${order.shippingAddress.line1}${order.shippingAddress.line2 ? ', ' + order.shippingAddress.line2 : ''}, ${order.shippingAddress.city} – ${order.shippingAddress.postalCode}</div>
          <div class="phone-line">📱 Primary: +91 ${recipientPhone}${altPhone ? ' &nbsp;|&nbsp; 📱 Alt: +91 ' + altPhone : ''}</div>
        </div>

        <!-- Florist Quality Control Checklist -->
        <div class="checks-box">
          <div class="checks-lbl">📋 FLORIST PRE-DISPATCH QUALITY CONTROL PASS</div>
          <div class="checks-row">
            <div class="chk"><span>✓</span> 45° Slanted Clean Stem Cut</div>
            <div class="chk"><span>✓</span> Hydration Water Gel Secured</div>
            <div class="chk"><span>✓</span> Guard Petals Groomed &amp; De-thorned</div>
            <div class="chk"><span>✓</span> Matte Luxury Wrap &amp; Satin Bow Tied</div>
            <div class="chk"><span>✓</span> Floral Food Preservative Enclosed</div>
            <div class="chk"><span>✓</span> Calligraphy Message Card Sealed</div>
          </div>
        </div>

        <!-- Sign-Off Line -->
        <div class="docket-foot">
          <div class="sig-slot">
            <strong>Master Florist</strong><br>
            <span>Arrangement Verified</span>
          </div>
          <div class="sig-slot">
            <strong>Store Dispatcher</strong><br>
            <span>Quality &amp; Pack Passed</span>
          </div>
          <div class="sig-slot">
            <strong>Courier Rider Pickup</strong><br>
            <span>Received Upright &amp; Intact</span>
          </div>
        </div>
      </div>
    </div>
    `).join('<div class="page-break"></div>');

    const html = `<!DOCTYPE html>
<html>
<head>
<meta charset="UTF-8">
<title>Product Manifest - ${order.orderNumber}</title>
<style>
  @import url('https://fonts.googleapis.com/css2?family=Playfair+Display:ital,wght@0,600;0,700;0,800;0,900;1,600&family=Plus+Jakarta+Sans:wght@500;600;700;800&family=JetBrains+Mono:wght@700&display=swap');
  @page { size: A4 portrait; margin: 14mm auto; }
  * { box-sizing: border-box; margin: 0; padding: 0; -webkit-print-color-adjust: exact !important; print-color-adjust: exact !important; }
  body { background: #f1f5f9; color: #000000; font-family: 'Plus Jakarta Sans', sans-serif; display: flex; flex-direction: column; align-items: center; padding: 10px; }
  @media print { body { background: #fff !important; padding: 0; } }

  .docket-page-wrapper { width: 100%; display: flex; justify-content: center; margin-bottom: 20px; }
  .page-break { page-break-after: always; height: 0; }

  /* 50-60% of A4 Luxury Card */
  .docket-card {
    width: 176mm;
    min-height: 118mm;
    max-width: 180mm;
    background: #ffffff;
    color: #000000;
    border: 2.2px solid #000000;
    border-radius: 18px;
    padding: 14px 18px;
    position: relative;
    overflow: hidden;
    display: flex;
    flex-direction: column;
    justify-content: space-between;
    box-shadow: 0 12px 35px rgba(0,0,0,0.12);
  }

  .lily-tl { position: absolute; top: -2px; left: -2px; width: 130px; height: 115px; pointer-events: none; z-index: 1; }
  .lily-br { position: absolute; bottom: -2px; right: -2px; width: 130px; height: 115px; pointer-events: none; z-index: 1; transform: rotate(180deg); }

  .docket-head { text-align: center; position: relative; z-index: 2; padding-bottom: 6px; }
  .brand-title { font-family: 'Playfair Display', Georgia, serif; font-size: 20px; font-weight: 800; letter-spacing: 3px; color: #000; }
  .docket-sub { font-size: 8px; color: #000; font-weight: 700; letter-spacing: 2px; text-transform: uppercase; display: flex; align-items: center; justify-content: center; gap: 8px; margin-top: 2px; }
  .sub-line { display: inline-block; width: 20px; height: 1px; background: #000; }

  .meta-strip { display: grid; grid-template-columns: 1fr 1.3fr 1fr 1fr; border-top: 1.5px solid #000; border-bottom: 1.5px solid #000; position: relative; z-index: 2; }
  .meta-cell { padding: 5px 8px; border-right: 1.5px solid #000; }
  .m-lbl { font-size: 7.5px; font-weight: 800; color: #000; letter-spacing: 0.8px; text-transform: uppercase; }
  .m-val { font-size: 11.5px; font-weight: 800; color: #000; }
  .bold-mono { font-family: 'JetBrains Mono', monospace; }
  .serif-type { font-family: 'Playfair Display', Georgia, serif; font-size: 12px; }

  .product-banner { display: flex; justify-content: space-between; align-items: center; border-bottom: 1.5px solid #000; padding: 7px 0; position: relative; z-index: 2; }
  .prod-details { flex: 1; padding-right: 10px; }
  .prod-tag { font-size: 7.5px; font-weight: 800; letter-spacing: 1px; color: #000; text-transform: uppercase; }
  .prod-name { font-family: 'Playfair Display', Georgia, serif; font-style: italic; font-size: 15px; font-weight: 800; color: #000; margin: 1px 0; }
  .prod-sub { font-size: 9px; color: #222; }
  .qr-col { text-align: center; width: 68px; }
  .qr-box { width: 56px; height: 56px; border: 1px solid #000; padding: 2px; margin: 0 auto; }
  .qr-img { width: 100%; height: 100%; object-fit: contain; }
  .qr-txt { font-size: 6.5px; font-weight: 800; color: #000; margin-top: 2px; }

  .ship-details-box { padding: 6px 0; border-bottom: 1.5px solid #000; position: relative; z-index: 2; }
  .box-lbl { font-size: 7.5px; font-weight: 800; color: #000; letter-spacing: 1px; text-transform: uppercase; }
  .rec-name { font-family: 'Playfair Display', Georgia, serif; font-size: 15px; font-weight: 800; color: #000; }
  .addr-line { font-size: 9.5px; color: #222; margin-top: 1px; }
  .phone-line { font-size: 9px; font-weight: 700; color: #000; font-family: 'JetBrains Mono', monospace; margin-top: 2px; }

  .checks-box { padding: 6px 0; border-bottom: 1.5px solid #000; position: relative; z-index: 2; }
  .checks-lbl { font-size: 7.5px; font-weight: 800; color: #000; letter-spacing: 1px; margin-bottom: 3px; text-transform: uppercase; }
  .checks-row { display: grid; grid-template-columns: 1fr 1fr; gap: 3px; font-size: 8px; font-weight: 700; color: #000; }
  .chk { display: flex; align-items: center; gap: 4px; }
  .chk span { font-weight: 900; }

  .docket-foot { display: flex; justify-content: space-between; padding-top: 6px; position: relative; z-index: 2; }
  .sig-slot { min-width: 100px; text-align: center; border-top: 1px solid #000; padding-top: 2px; font-size: 7.5px; color: #000; font-weight: 700; }
  .sig-slot span { font-size: 6.5px; color: #555; font-weight: normal; }
</style>
</head>
<body>
${pages}
</body>
</html>`;

    const win = window.open('', '_blank', 'width=780,height=580');
    if (win) {
        win.document.write(html);
        win.document.close();
        printWhenReady(win);
    }
}

// ═══════════════════════════════════════════════════════════════════
// LUXURY GIFT MESSAGE CARD (5×7″ Calligraphy)
// ═══════════════════════════════════════════════════════════════════
export function generateGiftCard(options: {
    recipientName: string;
    senderName: string;
    message: string;
    occasion: string;
    orderNumber?: string;
}): void {
    const { recipientName, senderName, message, occasion, orderNumber } = options;

    const html = `<!DOCTYPE html>
<html>
<head>
<meta charset="UTF-8">
<title>Luxury Gift Card${orderNumber ? ' - ' + orderNumber : ''}</title>
<style>
  @import url('https://fonts.googleapis.com/css2?family=Playfair+Display:ital,wght@0,400;0,700;1,400;1,700&family=Cormorant+Garamond:ital,wght@0,400;0,600;1,400;1,600&display=swap');
  @page { size: 5in 7in; margin: 0; }
  * { box-sizing: border-box; margin: 0; padding: 0; }
  body { width: 5in; height: 7in; background: #ffffff; margin: 0; font-family: 'Playfair Display', serif; }
  .card {
    width: 100%; height: 100%;
    background: #ffffff;
    border: 2px solid #000;
    display: flex; flex-direction: column; align-items: center; justify-content: space-between;
    padding: 34px 38px;
    position: relative; overflow: hidden; text-align: center;
  }
  .lily-tl { position: absolute; top: 0; left: 0; width: 110px; height: 100px; pointer-events: none; }
  .lily-br { position: absolute; bottom: 0; right: 0; width: 110px; height: 100px; pointer-events: none; transform: rotate(180deg); }

  .header { display: flex; flex-direction: column; align-items: center; gap: 4px; position: relative; z-index: 2; }
  .brand-name { font-size: 13px; letter-spacing: 5px; text-transform: uppercase; color: #000; font-weight: 700; }
  .occasion-badge { font-size: 10px; letter-spacing: 2px; text-transform: uppercase; color: #000; font-style: italic; border-top: 1px solid #000; border-bottom: 1px solid #000; padding: 2px 10px; margin-top: 4px; }
  
  .message-body {
    flex: 1; display: flex; flex-direction: column; justify-content: center; align-items: center;
    padding: 20px 0; max-width: 90%; position: relative; z-index: 2;
  }
  .to-line { font-family: 'Cormorant Garamond', serif; font-size: 17px; font-style: italic; color: #333; margin-bottom: 10px; }
  .to-line strong { font-family: 'Playfair Display', serif; font-size: 19px; color: #000; font-weight: 700; font-style: normal; }
  
  .message-text {
    font-family: 'Cormorant Garamond', serif;
    font-size: 17px; line-height: 1.55; color: #111;
    font-style: italic; word-wrap: break-word; white-space: pre-wrap;
  }
  
  .from-line { font-family: 'Cormorant Garamond', serif; font-size: 16px; font-style: italic; color: #333; margin-top: 12px; }
  .from-line strong { font-family: 'Playfair Display', serif; font-size: 17px; color: #000; font-weight: 700; font-style: normal; }
  
  .footer { font-size: 8px; letter-spacing: 3px; text-transform: uppercase; color: #000; border-top: 1px solid #000; padding-top: 8px; width: 80%; position: relative; z-index: 2; }
  @media print { body { width: 5in; height: 7in; } }
</style>
</head>
<body>
<div class="card">
  <div class="lily-tl">${BOTANICAL_LILY_SVG}</div>
  <div class="lily-br">${BOTANICAL_LILY_SVG}</div>

  <div class="header">
    ${BRAND_LOGO_HTML}
    <div class="brand-name">New Eco Roses</div>
    ${occasion ? `<div class="occasion-badge">${occasion}</div>` : ''}
  </div>

  <div class="message-body">
    ${recipientName ? `<div class="to-line">To Dearest <strong>${recipientName}</strong>,</div>` : ''}
    <div class="message-text">"${message || 'May these blooms bring endless joy and radiant smiles to your day.'}"</div>
    ${senderName ? `<div class="from-line">With heartfelt love, <strong>${senderName}</strong></div>` : ''}
  </div>

  <div class="footer">
    Haute Floral Atelier &middot; newecoroses.com
  </div>
</div>
</body>
</html>`;

    const win = window.open('', '_blank', 'width=520,height=720');
    if (win) {
        win.document.write(html);
        win.document.close();
        printWhenReady(win);
    }
}
