import { Resend } from 'resend';

const resend = new Resend(process.env.RESEND_API_KEY);

export interface OrderEmailData {
  customerName: string;
  customerEmail: string;
  customerPhone?: string;
  orderNumber: string;
  items: { name: string; price: number; quantity: number; image_url?: string }[];
  subtotal?: number;
  discountAmount?: number;
  discountCode?: string;
  shippingCost?: number;
  total: number;
  paymentId?: string;
  razorpayOrderId?: string;
  paymentMethod?: string;
  shippingAddress?: {
    line1?: string;
    line2?: string;
    city?: string;
    state?: string;
    postalCode?: string;
  };
  specialNote?: string;
  createdAt?: string;
}

export interface OtpEmailData {
  customerName: string;
  customerEmail: string;
  otp: string;
}

// ── Brand tokens ───────────────────────────────────────────────────────────
const GOLD   = '#bfa81f';
const GOLD2  = '#e6c845';
const DARK   = '#1c1917';
const BG     = '#faf7f2';
const WHITE  = '#ffffff';
const GREY   = '#6b7280';
const LIGHT  = '#f3f0eb';

// ── SVG Logo (inline, email-safe) ─────────────────────────────────────────
const LOGO_SVG = `
<svg width="48" height="48" viewBox="0 0 48 48" fill="none" xmlns="http://www.w3.org/2000/svg">
  <circle cx="24" cy="24" r="24" fill="${GOLD}"/>
  <!-- Rose petals -->
  <ellipse cx="24" cy="16" rx="4.5" ry="7" fill="${WHITE}" opacity="0.95"/>
  <ellipse cx="24" cy="16" rx="4.5" ry="7" fill="${WHITE}" opacity="0.95" transform="rotate(72 24 24)"/>
  <ellipse cx="24" cy="16" rx="4.5" ry="7" fill="${WHITE}" opacity="0.95" transform="rotate(144 24 24)"/>
  <ellipse cx="24" cy="16" rx="4.5" ry="7" fill="${WHITE}" opacity="0.95" transform="rotate(216 24 24)"/>
  <ellipse cx="24" cy="16" rx="4.5" ry="7" fill="${WHITE}" opacity="0.95" transform="rotate(288 24 24)"/>
  <!-- Centre -->
  <circle cx="24" cy="24" r="5" fill="${GOLD2}"/>
  <circle cx="24" cy="24" r="3" fill="${DARK}"/>
</svg>`.trim();

// ── SVG check icon ─────────────────────────────────────────────────────────
const CHECK_SVG = `<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="${GOLD}" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"><polyline points="20 6 9 17 4 12"/></svg>`;

// ── Gold gradient bar ──────────────────────────────────────────────────────
const GOLD_BAR = `<tr><td style="height:5px;background:linear-gradient(90deg,${DARK} 0%,${GOLD} 30%,${GOLD2} 50%,${GOLD} 70%,${DARK} 100%);font-size:0;line-height:0;">&nbsp;</td></tr>`;

// ── Email shell ───────────────────────────────────────────────────────────
function shell(headerHtml: string, bodyHtml: string): string {
  return `<!DOCTYPE html>
<html lang="en" xmlns="http://www.w3.org/1999/xhtml">
<head>
  <meta charset="UTF-8"/>
  <meta name="viewport" content="width=device-width,initial-scale=1.0"/>
  <meta http-equiv="X-UA-Compatible" content="IE=edge"/>
  <title>New Eco Roses</title>
  <!--[if mso]><noscript><xml><o:OfficeDocumentSettings><o:PixelsPerInch>96</o:PixelsPerInch></o:OfficeDocumentSettings></xml></noscript><![endif]-->
</head>
<body style="margin:0;padding:0;background:${BG};-webkit-text-size-adjust:100%;-ms-text-size-adjust:100%;">
  <table width="100%" cellpadding="0" cellspacing="0" role="presentation" style="background:${BG};min-height:100vh;">
    <tr><td align="center" style="padding:40px 16px 56px;">

      <!-- Outer card -->
      <table width="600" cellpadding="0" cellspacing="0" role="presentation"
             style="max-width:600px;width:100%;background:${WHITE};border-radius:28px;overflow:hidden;
                    box-shadow:0 12px 48px rgba(28,25,23,0.14),0 2px 8px rgba(28,25,23,0.06);">

        ${GOLD_BAR}

        <!-- Header -->
        <tr>
          <td style="background:${DARK};padding:44px 48px 40px;text-align:center;">
            <!-- SVG Logo circle -->
            <div style="display:inline-block;margin-bottom:20px;">
              ${LOGO_SVG}
            </div>
            <!-- Brand name -->
            <div style="color:${GOLD};font-size:10px;letter-spacing:0.3em;text-transform:uppercase;font-family:Arial,Helvetica,sans-serif;font-weight:700;margin-bottom:4px;">
              NEW ECO ROSES
            </div>
            <!-- Thin gold rule -->
            <div style="width:48px;height:1px;background:${GOLD};opacity:0.5;margin:10px auto 16px;"></div>
            ${headerHtml}
          </td>
        </tr>

        <!-- Body -->
        <tr>
          <td style="padding:44px 48px;">
            ${bodyHtml}
          </td>
        </tr>

        <!-- Footer -->
        <tr>
          <td style="background:${DARK};padding:32px 48px;text-align:center;">
            <p style="margin:0 0 6px;color:${GOLD};font-size:11px;letter-spacing:0.25em;text-transform:uppercase;font-family:Arial,sans-serif;font-weight:700;">
              New Eco Roses
            </p>
            <p style="margin:0 0 4px;color:#9ca3af;font-size:11px;font-family:Arial,sans-serif;">
              Premium Fresh Flowers &amp; Luxury Gifts · Kolkata, West Bengal
            </p>
            <p style="margin:16px 0 0;color:#4b5563;font-size:10px;font-family:Arial,sans-serif;">
              © ${new Date().getFullYear()} New Eco Roses. All rights reserved.
            </p>
          </td>
        </tr>

        ${GOLD_BAR}
      </table>

      <!-- Below-card tagline -->
      <p style="margin:20px 0 0;color:#9ca3af;font-size:11px;font-family:Arial,sans-serif;text-align:center;letter-spacing:0.05em;">
        Crafted with love · Delivered fresh 🌷
      </p>
    </td></tr>
  </table>
</body>
</html>`;
}

// ── Gold CTA button ────────────────────────────────────────────────────────
function goldButton(href: string, label: string): string {
  return `
<table cellpadding="0" cellspacing="0" role="presentation" style="margin:0 auto;">
  <tr>
    <td style="border-radius:50px;background:linear-gradient(135deg,${GOLD} 0%,${GOLD2} 50%,${GOLD} 100%);
               box-shadow:0 6px 24px rgba(191,168,31,0.45);">
      <a href="${href}"
         style="display:inline-block;padding:16px 44px;font-family:Arial,sans-serif;
                font-size:13px;font-weight:800;color:${DARK};text-decoration:none;
                letter-spacing:0.1em;text-transform:uppercase;white-space:nowrap;">
        ${label}
      </a>
    </td>
  </tr>
</table>`;
}

// ── Divider ────────────────────────────────────────────────────────────────
const DIVIDER = `<div style="height:1px;background:linear-gradient(90deg,transparent,${LIGHT},transparent);margin:28px 0;"></div>`;

// ── OTP Email ──────────────────────────────────────────────────────────────
export function buildOtpEmailHtml(data: OtpEmailData): string {
  const header = `
    <h1 style="margin:0;color:${WHITE};font-size:28px;font-weight:800;letter-spacing:-0.5px;font-family:Georgia,serif;">
      Verify Your Email
    </h1>
    <p style="margin:10px 0 0;color:#d1d5db;font-size:13px;font-family:Arial,sans-serif;font-weight:400;">
      One-time code for secure checkout
    </p>`;

  const body = `
    <!-- Greeting -->
    <p style="margin:0 0 6px;font-size:17px;color:${DARK};font-family:Georgia,serif;font-weight:700;">
      Hi ${data.customerName || 'there'} 👋
    </p>
    <p style="margin:0 0 32px;font-size:14px;color:#57534e;line-height:1.75;font-family:Arial,sans-serif;">
      You're one step away from completing your New Eco Roses order.
      Use the code below to verify your identity and proceed to checkout securely.
    </p>

    <!-- OTP card -->
    <table width="100%" cellpadding="0" cellspacing="0" role="presentation" style="margin:0 0 32px;">
      <tr>
        <td style="background:${BG};border:2px solid ${GOLD};border-radius:20px;padding:36px 24px;text-align:center;">
          <!-- Label -->
          <p style="margin:0 0 12px;font-size:10px;text-transform:uppercase;letter-spacing:0.25em;color:#78716c;
                    font-family:Arial,sans-serif;font-weight:700;">
            Your Verification Code
          </p>
          <!-- OTP digits with individual styling -->
          <div style="display:inline-block;margin:8px 0;">
            <table cellpadding="0" cellspacing="0" role="presentation">
              <tr>
                ${data.otp.split('').map(d => `
                  <td style="padding:0 4px;">
                    <div style="width:48px;height:64px;background:${WHITE};border:2px solid ${LIGHT};border-radius:14px;
                                font-size:32px;font-weight:900;color:${DARK};font-family:'Courier New',Courier,monospace;
                                text-align:center;line-height:64px;box-shadow:0 2px 8px rgba(0,0,0,0.06);">
                      ${d}
                    </div>
                  </td>`).join('')}
              </tr>
            </table>
          </div>
          <p style="margin:16px 0 0;font-size:12px;color:#9ca3af;font-family:Arial,sans-serif;">
            Valid for <strong style="color:${DARK};">10 minutes</strong> &nbsp;·&nbsp; Do not share this code
          </p>
        </td>
      </tr>
    </table>

    <!-- Security note -->
    <table width="100%" cellpadding="0" cellspacing="0" role="presentation" style="margin:0 0 28px;">
      <tr>
        <td style="background:#fef9ec;border-left:4px solid ${GOLD};border-radius:0 12px 12px 0;padding:16px 20px;">
          <p style="margin:0;font-size:12px;color:#78350f;font-family:Arial,sans-serif;line-height:1.6;">
            🔒 <strong>Security notice:</strong> New Eco Roses will <strong>never</strong> ask for this
            code over phone or email. If you did not request this, you may safely ignore it.
          </p>
        </td>
      </tr>
    </table>

    ${DIVIDER}

    <p style="margin:0;font-size:12px;color:#9ca3af;font-family:Arial,sans-serif;text-align:center;">
      Questions? <a href="mailto:support@newecoroses.com" style="color:${GOLD};text-decoration:none;font-weight:700;">Contact us</a>
    </p>`;

  return shell(header, body);
}

// ── Order Confirmation Email (Confirmed Page + Thermal Receipt Bill UI) ──
export function buildOrderConfirmationHtml(data: OrderEmailData, siteUrl = 'https://www.newecoroses.com'): string {
  const trackingUrl = `${siteUrl}/track-order?order=${encodeURIComponent(data.orderNumber)}`;
  const receiptUrl = `${siteUrl}/order-confirmation?order=${encodeURIComponent(data.orderNumber)}`;
  const firstName = (data.customerName || 'Valued Customer').trim().split(' ')[0] || 'there';

  const dateStr = data.createdAt
    ? new Date(data.createdAt).toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric' })
    : new Date().toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric' });

  const subtotal = data.subtotal ?? data.total ?? 0;
  const discount = data.discountAmount ?? 0;
  const shipping = data.shippingCost ?? 0;
  const total = data.total ?? Math.max(0, subtotal - discount + shipping);

  const addr = data.shippingAddress;
  const addressFormatted = addr
    ? [addr.line1, addr.line2, addr.city, addr.state, addr.postalCode].filter(Boolean).join(', ')
    : 'Kolkata, West Bengal';

  const receiptItemsHtml = (data.items || []).map((item) => {
    const price = Number(item.price) || 0;
    const qty = Number(item.quantity) || 1;
    const lineTotal = price * qty;
    return `
      <tr>
        <td style="padding:4px 8px 4px 0;font-family:Arial,Helvetica,sans-serif;font-size:12px;color:#18181b;line-height:1.35;vertical-align:top;">
          <strong style="font-weight:700;">${qty}&times;</strong> ${item.name}
        </td>
        <td align="right" style="padding:4px 0;font-family:'Courier New',Courier,monospace;font-size:12px;font-weight:700;color:#09090b;white-space:nowrap;vertical-align:top;">
          &#8377;${lineTotal.toLocaleString('en-IN')}
        </td>
      </tr>`;
  }).join('');

  const gatewayLabel = data.paymentMethod && data.paymentMethod.toLowerCase() !== 'razorpay' && !data.paymentId
    ? data.paymentMethod.toUpperCase()
    : 'RAZORPAY SECURE';

  return `<!DOCTYPE html>
<html lang="en" xmlns="http://www.w3.org/1999/xhtml">
<head>
  <meta charset="UTF-8"/>
  <meta name="viewport" content="width=device-width,initial-scale=1.0"/>
  <meta http-equiv="X-UA-Compatible" content="IE=edge"/>
  <title>Order Confirmed #${data.orderNumber} — New Eco Roses</title>
</head>
<body style="margin:0;padding:0;background:#f8fafc;-webkit-text-size-adjust:100%;-ms-text-size-adjust:100%;">
  <table width="100%" cellpadding="0" cellspacing="0" role="presentation" style="background:#f8fafc;">
    <tr>
      <td align="center" style="padding:28px 12px 48px;">
        <!-- Main White Container (matches /order-confirmation) -->
        <table width="600" cellpadding="0" cellspacing="0" role="presentation"
               style="max-width:600px;width:100%;background:#ffffff;border:1px solid #e5e7eb;border-radius:20px;overflow:hidden;
                      box-shadow:0 10px 36px rgba(17,17,17,0.07);">

          <!-- Top Minimal Bar (matches confirmed page header) -->
          <tr>
            <td style="padding:18px 28px;border-bottom:1px solid #f1f5f9;">
              <table width="100%" cellpadding="0" cellspacing="0" role="presentation">
                <tr>
                  <td align="left" style="font-family:Georgia,'Times New Roman',serif;font-size:18px;font-weight:700;letter-spacing:0.04em;color:#111111;">
                    NEW ECO ROSES
                  </td>
                  <td align="right">
                    <span style="display:inline-block;background:#ecfdf5;border:1px solid #a7f3d0;color:#047857;
                                 font-family:Arial,Helvetica,sans-serif;font-size:11px;font-weight:700;
                                 padding:5px 12px;border-radius:999px;">
                      &#10003; Order Confirmed
                    </span>
                  </td>
                </tr>
              </table>
            </td>
          </tr>

          <!-- Hero Section -->
          <tr>
            <td align="center" style="padding:36px 28px 20px;">
              <!-- Green Check Circle -->
              <div style="width:64px;height:64px;border-radius:50%;background:#dcfce7;color:#16a34a;
                          font-size:30px;line-height:64px;text-align:center;font-weight:700;margin:0 auto 16px;">
                &#10003;
              </div>
              <h1 style="margin:0 0 10px;font-family:Arial,Helvetica,sans-serif;font-size:26px;font-weight:800;color:#111111;letter-spacing:-0.02em;">
                Thank you, ${firstName}!
              </h1>
              <p style="margin:0 auto;max-width:440px;font-family:Arial,Helvetica,sans-serif;font-size:14px;color:#555555;line-height:1.6;">
                Hey ${firstName}, your order <strong style="color:#111111;">#${data.orderNumber}</strong> is confirmed!
                Payment has been verified. Your printed atelier bill is below:
              </p>
            </td>
          </tr>

          <!-- Thermal POS Printer + Printed Receipt Bill -->
          <tr>
            <td align="center" style="padding:8px 24px 28px;">
              <table width="380" cellpadding="0" cellspacing="0" role="presentation" style="max-width:380px;width:100%;">

                <!-- POS Machine Header & Screen -->
                <tr>
                  <td style="background:#18181b;border-radius:18px 18px 0 0;padding:14px 20px 18px;border:1px solid #27272a;border-bottom:none;">
                    <table width="100%" cellpadding="0" cellspacing="0" role="presentation" style="margin-bottom:10px;">
                      <tr>
                        <td style="font-family:'Courier New',Courier,monospace;font-size:10px;color:#a1a1aa;letter-spacing:0.08em;">
                          ATELIER POS TERMINAL
                        </td>
                        <td align="right" style="font-family:'Courier New',Courier,monospace;font-size:10px;color:#a1a1aa;">
                          <span style="color:#34d399;">&#9679;</span> POS VERIFIED
                        </td>
                      </tr>
                    </table>
                    <div style="background:#09090b;border:1px solid #27272a;border-radius:10px;padding:12px 14px;text-align:center;">
                      <p style="margin:0;font-family:'Courier New',Courier,monospace;font-size:10px;letter-spacing:0.1em;text-transform:uppercase;color:#34d399;font-weight:700;">
                        &#10003; 100% PAYMENT CAPTURED
                      </p>
                      <p style="margin:4px 0;font-family:Arial,Helvetica,sans-serif;font-size:24px;font-weight:900;color:#ffffff;letter-spacing:-0.02em;">
                        &#8377;${total.toLocaleString('en-IN')}
                      </p>
                      <p style="margin:0;font-family:'Courier New',Courier,monospace;font-size:11px;color:#a1a1aa;">
                        ORDER #${data.orderNumber}
                      </p>
                    </div>
                  </td>
                </tr>

                <!-- Paper Slot Line -->
                <tr>
                  <td style="background:#27272a;height:8px;font-size:0;line-height:0;padding:0 12px;">
                    <div style="height:3px;background:#09090b;border-radius:2px;margin-top:2px;"></div>
                  </td>
                </tr>

                <!-- Printed Thermal Paper Receipt -->
                <tr>
                  <td style="background:#ffffff;border:1px solid #e4e4e7;border-top:none;border-radius:0 0 12px 12px;
                             padding:20px 20px 22px;box-shadow:0 12px 28px rgba(0,0,0,0.12);">

                    <!-- Receipt Brand Header -->
                    <div style="text-align:center;padding-bottom:12px;border-bottom:1px dashed #a1a1aa;">
                      <p style="margin:0;font-family:Georgia,'Times New Roman',serif;font-size:15px;font-weight:800;letter-spacing:0.14em;text-transform:uppercase;color:#09090b;">
                        NEW ECO ROSES
                      </p>
                      <p style="margin:3px 0 0;font-family:Arial,Helvetica,sans-serif;font-size:10px;letter-spacing:0.08em;text-transform:uppercase;color:#52525b;font-weight:600;">
                        Luxury Botanical Atelier &bull; Kolkata
                      </p>
                      <p style="margin:3px 0 0;font-family:'Courier New',Courier,monospace;font-size:9.5px;color:#71717a;">
                        support@newecoroses.com &bull; GSTIN: 19AAECN1234F1Z5
                      </p>
                    </div>

                    <!-- Receipt Meta -->
                    <table width="100%" cellpadding="0" cellspacing="0" role="presentation"
                           style="padding:10px 0;border-bottom:1px dashed #a1a1aa;font-family:Arial,Helvetica,sans-serif;font-size:11px;">
                      <tr>
                        <td style="padding:2px 0;color:#71717a;">RECEIPT #:</td>
                        <td align="right" style="padding:2px 0;font-family:'Courier New',Courier,monospace;font-weight:700;color:#09090b;">${data.orderNumber}</td>
                      </tr>
                      <tr>
                        <td style="padding:2px 0;color:#71717a;">DATE:</td>
                        <td align="right" style="padding:2px 0;color:#27272a;">${dateStr}</td>
                      </tr>
                      <tr>
                        <td style="padding:2px 0;color:#71717a;">CLIENT:</td>
                        <td align="right" style="padding:2px 0;font-weight:700;color:#09090b;">${data.customerName}</td>
                      </tr>
                      ${data.customerPhone ? `
                      <tr>
                        <td style="padding:2px 0;color:#71717a;">PHONE:</td>
                        <td align="right" style="padding:2px 0;font-family:'Courier New',Courier,monospace;color:#27272a;">${data.customerPhone}</td>
                      </tr>` : ''}
                      <tr>
                        <td valign="top" style="padding:3px 8px 2px 0;color:#71717a;white-space:nowrap;">DELIVERY TO:</td>
                        <td align="right" style="padding:3px 0 2px;font-size:10.5px;line-height:1.35;color:#3f3f46;">${addressFormatted}</td>
                      </tr>
                    </table>

                    <!-- Receipt Items -->
                    <table width="100%" cellpadding="0" cellspacing="0" role="presentation"
                           style="padding:10px 0;border-bottom:1px dashed #a1a1aa;">
                      <tr>
                        <td style="padding-bottom:6px;font-family:Arial,Helvetica,sans-serif;font-size:10px;font-weight:700;letter-spacing:0.08em;text-transform:uppercase;color:#52525b;">
                          QTY &bull; ITEM
                        </td>
                        <td align="right" style="padding-bottom:6px;font-family:Arial,Helvetica,sans-serif;font-size:10px;font-weight:700;letter-spacing:0.08em;text-transform:uppercase;color:#52525b;">
                          AMOUNT
                        </td>
                      </tr>
                      ${receiptItemsHtml}
                    </table>

                    <!-- Receipt Totals -->
                    <table width="100%" cellpadding="0" cellspacing="0" role="presentation"
                           style="padding:10px 0;border-bottom:2px dashed #18181b;font-family:Arial,Helvetica,sans-serif;font-size:11px;">
                      <tr>
                        <td style="padding:2px 0;color:#52525b;">SUBTOTAL</td>
                        <td align="right" style="padding:2px 0;font-family:'Courier New',Courier,monospace;color:#52525b;">&#8377;${subtotal.toLocaleString('en-IN')}</td>
                      </tr>
                      ${discount > 0 ? `
                      <tr>
                        <td style="padding:2px 0;color:#047857;font-weight:600;">DISCOUNT (${data.discountCode || 'PROMO'})</td>
                        <td align="right" style="padding:2px 0;font-family:'Courier New',Courier,monospace;color:#047857;font-weight:600;">&minus;&#8377;${discount.toLocaleString('en-IN')}</td>
                      </tr>` : ''}
                      <tr>
                        <td style="padding:2px 0 6px;color:#52525b;">DELIVERY (KOLKATA)</td>
                        <td align="right" style="padding:2px 0 6px;color:#52525b;">${shipping === 0 ? 'FREE' : `&#8377;${shipping.toLocaleString('en-IN')}`}</td>
                      </tr>
                      <tr>
                        <td style="padding-top:8px;border-top:1px solid #d4d4d8;font-size:13px;font-weight:900;color:#09090b;">
                          TOTAL PAID
                        </td>
                        <td align="right" style="padding-top:8px;border-top:1px solid #d4d4d8;font-family:'Courier New',Courier,monospace;font-size:16px;font-weight:900;color:#09090b;">
                          &#8377;${total.toLocaleString('en-IN')}
                        </td>
                      </tr>
                    </table>

                    <!-- Payment Verification Proof -->
                    <table width="100%" cellpadding="0" cellspacing="0" role="presentation"
                           style="padding:10px 0;border-bottom:1px dashed #a1a1aa;font-family:Arial,Helvetica,sans-serif;font-size:10px;">
                      <tr>
                        <td style="padding:2px 0;color:#71717a;">GATEWAY:</td>
                        <td align="right" style="padding:2px 0;font-weight:700;color:#18181b;">${gatewayLabel}</td>
                      </tr>
                      <tr>
                        <td style="padding:2px 0;color:#71717a;">PAYMENT STATUS:</td>
                        <td align="right" style="padding:2px 0;font-weight:700;color:#047857;">100% CAPTURED &bull; VERIFIED</td>
                      </tr>
                      ${data.paymentId ? `
                      <tr>
                        <td style="padding:2px 0;color:#71717a;">TRANSACTION ID:</td>
                        <td align="right" style="padding:2px 0;font-family:'Courier New',Courier,monospace;font-weight:700;color:#18181b;">${data.paymentId}</td>
                      </tr>` : ''}
                      ${data.razorpayOrderId ? `
                      <tr>
                        <td style="padding:2px 0;color:#71717a;">RAZORPAY ORDER ID:</td>
                        <td align="right" style="padding:2px 0;font-family:'Courier New',Courier,monospace;color:#3f3f46;">${data.razorpayOrderId}</td>
                      </tr>` : ''}
                    </table>

                    <!-- Barcode & Floral Guarantee -->
                    <div style="padding-top:12px;text-align:center;">
                      <p style="margin:0 0 6px;font-family:'Courier New',Courier,monospace;font-size:14px;letter-spacing:0.22em;color:#27272a;font-weight:700;">
                        ||| | |||| || ||| | || |||| |||
                      </p>
                      <p style="margin:0 0 4px;font-family:Arial,Helvetica,sans-serif;font-size:9px;letter-spacing:0.08em;text-transform:uppercase;color:#71717a;">
                        Fresh Ecuadorian Blooms &bull; 5-Day Freshness Guarantee
                      </p>
                      <p style="margin:0;font-family:Georgia,'Times New Roman',serif;font-size:10.5px;font-style:italic;color:#52525b;">
                        &ldquo;Crafted with love, dispatched with care.&rdquo;
                      </p>
                    </div>

                  </td>
                </tr>

              </table>
            </td>
          </tr>

          ${data.specialNote ? `
          <!-- Special Note -->
          <tr>
            <td style="padding:0 28px 24px;">
              <div style="background:#fefce8;border-left:4px solid ${GOLD};border-radius:0 12px 12px 0;padding:14px 18px;">
                <p style="margin:0 0 4px;font-family:Arial,Helvetica,sans-serif;font-size:10px;text-transform:uppercase;letter-spacing:0.14em;color:#92400e;font-weight:700;">
                  Special Note / Card Message
                </p>
                <p style="margin:0;font-family:Arial,Helvetica,sans-serif;font-size:13px;color:#78350f;line-height:1.5;">
                  ${data.specialNote}
                </p>
              </div>
            </td>
          </tr>` : ''}

          <!-- What Happens Next (matches confirmed page) -->
          <tr>
            <td style="padding:4px 28px 28px;">
              <div style="background:#f9fafb;border:1px solid #f1f5f9;border-radius:14px;padding:20px 22px;">
                <p style="margin:0 0 14px;font-family:Arial,Helvetica,sans-serif;font-size:14px;font-weight:800;color:#111111;">
                  What happens next
                </p>
                <table width="100%" cellpadding="0" cellspacing="0" role="presentation" style="font-family:Arial,Helvetica,sans-serif;">
                  <tr>
                    <td width="28" valign="top" style="padding:0 10px 10px 0;">
                      <div style="width:22px;height:22px;border-radius:50%;background:#111111;color:#ffffff;font-size:11px;font-weight:700;line-height:22px;text-align:center;">1</div>
                    </td>
                    <td style="padding-bottom:10px;">
                      <p style="margin:0;font-size:13px;font-weight:700;color:#111111;">We check your order</p>
                      <p style="margin:2px 0 0;font-size:12px;color:#6b7280;">Your order details &amp; receipt are confirmed with our Kolkata atelier.</p>
                    </td>
                  </tr>
                  <tr>
                    <td width="28" valign="top" style="padding:0 10px 10px 0;">
                      <div style="width:22px;height:22px;border-radius:50%;background:#111111;color:#ffffff;font-size:11px;font-weight:700;line-height:22px;text-align:center;">2</div>
                    </td>
                    <td style="padding-bottom:10px;">
                      <p style="margin:0;font-size:13px;font-weight:700;color:#111111;">We handcraft with love</p>
                      <p style="margin:2px 0 0;font-size:12px;color:#6b7280;">Fresh luxury blooms are hand-selected &amp; wrapped by our master florists.</p>
                    </td>
                  </tr>
                  <tr>
                    <td width="28" valign="top" style="padding:0 10px 0 0;">
                      <div style="width:22px;height:22px;border-radius:50%;background:#111111;color:#ffffff;font-size:11px;font-weight:700;line-height:22px;text-align:center;">3</div>
                    </td>
                    <td>
                      <p style="margin:0;font-size:13px;font-weight:700;color:#111111;">It arrives fresh</p>
                      <p style="margin:2px 0 0;font-size:12px;color:#6b7280;">Fresh delivery arrives in Kolkata in your chosen slot (9 AM &ndash; 3 PM, 3 PM &ndash; 9 PM, or 9 AM &ndash; 9 PM).</p>
                    </td>
                  </tr>
                </table>
              </div>
            </td>
          </tr>

          <!-- Action Buttons (matches confirmed page) -->
          <tr>
            <td align="center" style="padding:0 28px 36px;">
              <table cellpadding="0" cellspacing="0" role="presentation" style="margin:0 auto;">
                <tr>
                  <td style="padding:4px;">
                    <a href="${receiptUrl}"
                       style="display:inline-block;padding:12px 22px;background:#111111;color:#ffffff;border-radius:12px;
                              font-family:Arial,Helvetica,sans-serif;font-size:13px;font-weight:700;text-decoration:none;">
                      View Full Receipt
                    </a>
                  </td>
                  <td style="padding:4px;">
                    <a href="${trackingUrl}"
                       style="display:inline-block;padding:12px 22px;background:#ffffff;color:#111111;border:1px solid #d4d4d8;border-radius:12px;
                              font-family:Arial,Helvetica,sans-serif;font-size:13px;font-weight:700;text-decoration:none;">
                      Track Your Order
                    </a>
                  </td>
                  <td style="padding:4px;">
                    <a href="https://wa.me/919936911611?text=${encodeURIComponent(`Hi New Eco Roses! I placed order #${data.orderNumber}. Could you please share delivery updates?`)}"
                       style="display:inline-block;padding:12px 20px;background:#ffffff;color:#128C7E;border:1px solid #25D366;border-radius:12px;
                              font-family:Arial,Helvetica,sans-serif;font-size:13px;font-weight:700;text-decoration:none;">
                      WhatsApp Updates
                    </a>
                  </td>
                </tr>
              </table>
            </td>
          </tr>

          <!-- Minimal Footer -->
          <tr>
            <td style="background:#fafafa;border-top:1px solid #f1f5f9;padding:20px 28px;text-align:center;">
              <p style="margin:0 0 4px;font-family:Georgia,'Times New Roman',serif;font-size:12px;font-weight:700;letter-spacing:0.15em;text-transform:uppercase;color:#111111;">
                NEW ECO ROSES
              </p>
              <p style="margin:0;font-family:Arial,Helvetica,sans-serif;font-size:11px;color:#6b7280;">
                Luxury Botanical Atelier &bull; Kolkata, West Bengal &bull; &copy; ${new Date().getFullYear()} New Eco Roses
              </p>
            </td>
          </tr>

        </table>
      </td>
    </tr>
  </table>
</body>
</html>`;
}

// ── Status Update Email ────────────────────────────────────────────────────
export function buildStatusUpdateHtml(data: OrderEmailData & { newStatus: string }, siteUrl = 'https://www.newecoroses.com'): string {
  const trackingUrl = `${siteUrl}/track-order?order=${data.orderNumber}`;

  const statusConfig: Record<string, { emoji: string; title: string; msg: string; colour: string; bg: string }> = {
    processing: { emoji: '🌸', title: 'Your Bouquet is Being Crafted!',    msg: 'Our expert florists are handcrafting your arrangement with the freshest blooms.',          colour: '#8b5cf6', bg: '#f5f3ff' },
    delivered:  { emoji: '🎉', title: 'Your Order Has Been Delivered!',     msg: 'Your gorgeous floral arrangement has been delivered. We hope it brings a big smile!',       colour: '#22c55e', bg: '#f0fdf4' },
    cancelled:  { emoji: '😔', title: 'Order Cancelled',                    msg: 'Your order has been cancelled. If this was unexpected, please contact us immediately.',     colour: '#ef4444', bg: '#fef2f2' },
    confirmed:  { emoji: '✅', title: 'Order Confirmed!',                   msg: 'Your order is confirmed and being prepared with love.',                                     colour: GOLD,      bg: '#fefce8' },
  };

  const cfg = statusConfig[data.newStatus] || statusConfig['confirmed'];

  const header = `
    <h1 style="margin:0;color:${WHITE};font-size:26px;font-weight:800;font-family:Georgia,serif;">
      ${cfg.emoji} Order Update
    </h1>
    <p style="margin:8px 0 0;color:#d1d5db;font-size:13px;font-family:Arial,sans-serif;">
      Order #${data.orderNumber}
    </p>`;

  const body = `
    <!-- Status hero -->
    <div style="text-align:center;padding:32px 0 24px;">
      <div style="display:inline-block;width:72px;height:72px;border-radius:50%;background:${cfg.bg};
                  border:2px solid ${cfg.colour};line-height:72px;font-size:34px;margin-bottom:20px;">
        ${cfg.emoji}
      </div>
      <h2 style="margin:0 0 12px;font-size:24px;font-weight:800;color:${DARK};font-family:Georgia,serif;">${cfg.title}</h2>
      <p style="margin:0 auto;font-size:14px;color:#57534e;font-family:Arial,sans-serif;line-height:1.7;max-width:380px;">${cfg.msg}</p>
    </div>

    ${DIVIDER}

    <!-- Order meta -->
    <table width="100%" cellpadding="0" cellspacing="0" role="presentation"
           style="background:${BG};border-radius:16px;margin:0 0 28px;">
      <tr>
        <td style="padding:22px 28px;">
          <table width="100%" cellpadding="0" cellspacing="0" role="presentation">
            <tr>
              <td>
                <p style="margin:0;font-size:10px;text-transform:uppercase;letter-spacing:0.2em;color:#9ca3af;font-family:Arial,sans-serif;font-weight:700;">Order No.</p>
                <p style="margin:5px 0 0;font-size:18px;font-weight:900;color:${DARK};font-family:Arial,sans-serif;">#${data.orderNumber}</p>
              </td>
              <td align="right">
                <p style="margin:0;font-size:10px;text-transform:uppercase;letter-spacing:0.2em;color:#9ca3af;font-family:Arial,sans-serif;font-weight:700;">Total</p>
                <p style="margin:5px 0 0;font-size:18px;font-weight:900;color:${DARK};font-family:Arial,sans-serif;">&#8377;${data.total.toLocaleString('en-IN')}</p>
              </td>
            </tr>
          </table>
        </td>
      </tr>
    </table>

    <!-- Track CTA -->
    <div style="text-align:center;margin:0 0 28px;">
      ${goldButton(trackingUrl, '📦 Track My Order')}
    </div>

    ${DIVIDER}

    <!-- WhatsApp -->
    <div style="text-align:center;">
      <table cellpadding="0" cellspacing="0" role="presentation" style="margin:0 auto;">
        <tr>
          <td style="border-radius:50px;background:#25D366;box-shadow:0 4px 16px rgba(37,211,102,0.3);">
            <a href="https://wa.me/919936911611"
               style="display:inline-block;padding:12px 32px;font-family:Arial,sans-serif;
                      font-size:13px;font-weight:800;color:${WHITE};text-decoration:none;
                      letter-spacing:0.06em;text-transform:uppercase;">
              💬 WhatsApp for Help
            </a>
          </td>
        </tr>
      </table>
    </div>`;

  return shell(header, body);
}

// ── Send Functions ─────────────────────────────────────────────────────────
const FROM = process.env.RESEND_FROM_EMAIL || 'New Eco Roses <noreply@newecoroses.com>';

export async function sendOtpEmail(data: OtpEmailData) {
  try {
    const res = await resend.emails.send({
      from: FROM,
      to: [data.customerEmail],
      subject: `${data.otp} — Your New Eco Roses Verification Code`,
      html: buildOtpEmailHtml(data),
    });
    if (res.error) {
      console.error('Resend sendOtpEmail error:', res.error);
      throw new Error(res.error.message || 'Failed to send OTP email');
    }
    return res;
  } catch (err) {
    console.error('Failed to send OTP email via Resend:', err);
    throw err;
  }
}

export async function sendOrderConfirmationEmail(data: OrderEmailData) {
  if (!data.customerEmail) return null;
  try {
    const siteUrl = process.env.NEXT_PUBLIC_SITE_URL || 'https://www.newecoroses.com';
    const res = await resend.emails.send({
      from: FROM,
      to: [data.customerEmail],
      subject: `Order Confirmed #${data.orderNumber} — New Eco Roses 🌸`,
      html: buildOrderConfirmationHtml(data, siteUrl),
    });
    if (res.error) console.error('Resend sendOrderConfirmationEmail error:', res.error);
    return res;
  } catch (err) {
    console.error('Failed to send Order Confirmation email via Resend:', err);
    return null;
  }
}

export async function sendStatusUpdateEmail(data: OrderEmailData & { newStatus: string }) {
  if (!data.customerEmail) return null;
  try {
    const siteUrl = process.env.NEXT_PUBLIC_SITE_URL || 'https://www.newecoroses.com';
    const res = await resend.emails.send({
      from: FROM,
      to: [data.customerEmail],
      subject: `Order #${data.orderNumber} Update — New Eco Roses`,
      html: buildStatusUpdateHtml(data, siteUrl),
    });
    if (res.error) console.error('Resend sendStatusUpdateEmail error:', res.error);
    return res;
  } catch (err) {
    console.error('Failed to send Status Update email via Resend:', err);
    return null;
  }
}
