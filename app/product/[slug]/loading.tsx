// app/product/[slug]/loading.tsx
// Instant skeleton that Next.js shows while the product page client chunk loads.
// Matches the exact layout of the real ProductPage in page.tsx:
//   - pt offset matches navbar height (72px / 76px / 82px)
//   - 12-col grid: 7-col image block + 5-col detail panel
//   - Shimmer animation via CSS keyframes (no Tailwind animate-pulse inconsistency)
//
// No external dependencies — this file must be a plain React Server Component
// so Next.js can render it synchronously before any client JS executes.

export default function ProductLoading() {
  return (
    <>
      {/* Inline shimmer keyframe — avoids adding global CSS or importing framer-motion */}
      <style>{`
        @keyframes ner-shimmer {
          0%   { background-position: -800px 0; }
          100% { background-position:  800px 0; }
        }
        .ner-skel {
          background: linear-gradient(
            90deg,
            #f0ede9 25%,
            #e8e3dd 50%,
            #f0ede9 75%
          );
          background-size: 800px 100%;
          animation: ner-shimmer 1.4s ease-in-out infinite;
          border-radius: 10px;
        }
        /* Slightly lighter shimmer for the large image block */
        .ner-skel-img {
          background: linear-gradient(
            90deg,
            #ede9e4 25%,
            #e3ddd7 50%,
            #ede9e4 75%
          );
          background-size: 800px 100%;
          animation: ner-shimmer 1.4s ease-in-out infinite;
        }
      `}</style>

      <div
        className="pt-[72px] sm:pt-[76px] lg:pt-[82px] pb-16 min-h-screen"
        style={{ background: '#faf8f5' }}
      >
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">

          {/* ── BREADCRUMBS ── */}
          <nav className="flex items-center gap-2 mb-6 py-1 overflow-x-hidden" aria-hidden="true">
            <div className="ner-skel h-3 w-10" />
            <div className="ner-skel h-3 w-2" />
            <div className="ner-skel h-3 w-20" />
            <div className="ner-skel h-3 w-2" />
            <div className="ner-skel h-3 w-36" />
          </nav>

          {/* ── MAIN GRID: image (7 cols) + details (5 cols) ── */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-start">

            {/* ════ LEFT: Thumbnail strip + main image ════ */}
            <div className="lg:col-span-7 flex flex-col-reverse sm:flex-row gap-4 items-start">

              {/* Vertical thumbnail strip (desktop only) */}
              <div className="hidden sm:flex flex-col gap-3 w-20 flex-shrink-0" aria-hidden="true">
                {[0, 1, 2, 3].map((i) => (
                  <div
                    key={i}
                    className="ner-skel-img aspect-square w-full rounded-2xl"
                    style={{ opacity: 1 - i * 0.15 }}
                  />
                ))}
              </div>

              {/* Main showcase image placeholder — 4:5 ratio */}
              <div
                className="relative flex-1 w-full rounded-[24px] sm:rounded-[32px] overflow-hidden"
                style={{ aspectRatio: '4/5' }}
                aria-hidden="true"
              >
                <div className="ner-skel-img absolute inset-0" style={{ borderRadius: 'inherit' }} />
                {/* Subtle "loading" badge in lower-right, same position as the real lightbox button */}
                <div
                  className="absolute bottom-4 right-4 w-9 h-9 rounded-full"
                  style={{ background: 'rgba(255,255,255,0.7)' }}
                />
              </div>
            </div>

            {/* ════ RIGHT: Product detail panel ════ */}
            <div className="lg:col-span-5 flex flex-col gap-5 pt-1">

              {/* Category eyebrow + wishlist icon row */}
              <div className="flex items-center justify-between">
                <div className="ner-skel h-3 w-28" />
                <div className="ner-skel w-10 h-10 rounded-full" style={{ flexShrink: 0 }} />
              </div>

              {/* Product title — two lines */}
              <div className="flex flex-col gap-2.5">
                <div className="ner-skel h-9 w-5/6" />
                <div className="ner-skel h-9 w-4/6" />
              </div>

              {/* Star rating row */}
              <div className="flex items-center gap-2">
                <div className="ner-skel h-4 w-24" />
                <div className="ner-skel h-4 w-16" />
              </div>

              {/* Price row: main price + struck-through original */}
              <div className="flex items-baseline gap-3">
                <div className="ner-skel h-9 w-28" style={{ borderRadius: 8 }} />
                <div className="ner-skel h-5 w-20" />
                <div className="ner-skel h-5 w-14" style={{ borderRadius: 20 }} />
              </div>

              {/* Divider */}
              <div style={{ height: 1, background: '#e8e2da' }} />

              {/* Variant selector (e.g. "Number of Roses") */}
              <div className="flex flex-col gap-3">
                <div className="ner-skel h-3.5 w-36" />
                <div className="flex flex-wrap gap-2">
                  {[0, 1, 2, 3].map((i) => (
                    <div
                      key={i}
                      className="ner-skel h-9"
                      style={{ width: `${68 + i * 12}px`, borderRadius: 999 }}
                    />
                  ))}
                </div>
              </div>

              {/* Quantity selector */}
              <div className="flex items-center gap-4">
                <div className="ner-skel h-3.5 w-20" />
                <div className="ner-skel h-10 w-32" style={{ borderRadius: 999 }} />
              </div>

              {/* CTA buttons: Add to Cart + Buy Now */}
              <div className="flex gap-3 mt-1">
                <div className="ner-skel h-12 flex-1" style={{ borderRadius: 999 }} />
                <div className="ner-skel h-12 flex-1" style={{ borderRadius: 999 }} />
              </div>

              {/* WhatsApp enquiry link */}
              <div className="ner-skel h-10 w-full" style={{ borderRadius: 12 }} />

              {/* Delivery badge row */}
              <div className="flex items-center gap-3">
                <div className="ner-skel h-5 w-5 rounded-full" />
                <div className="ner-skel h-4 w-48" />
              </div>

              {/* Trust / feature icons strip */}
              <div className="flex gap-4 pt-1">
                {[0, 1, 2].map((i) => (
                  <div key={i} className="flex flex-col items-center gap-1.5" style={{ flex: 1 }}>
                    <div className="ner-skel w-10 h-10 rounded-full" />
                    <div className="ner-skel h-3 w-14" />
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* ── TABS SECTION (About / Details / Reviews) ── */}
          <div className="mt-12 mb-6">
            <div className="flex gap-1 border-b" style={{ borderColor: '#e8e2da' }}>
              {[0, 1, 2].map((i) => (
                <div
                  key={i}
                  className="ner-skel h-9"
                  style={{ width: 90 + i * 20, borderRadius: '8px 8px 0 0' }}
                />
              ))}
            </div>
            <div className="pt-6 flex flex-col gap-3">
              <div className="ner-skel h-4 w-full" />
              <div className="ner-skel h-4 w-5/6" />
              <div className="ner-skel h-4 w-4/5" />
              <div className="ner-skel h-4 w-3/4" />
            </div>
          </div>

          {/* ── RELATED PRODUCTS SECTION ── */}
          <div className="mt-14">
            {/* Section heading */}
            <div className="flex items-center justify-between mb-6">
              <div className="ner-skel h-7 w-56" />
              <div className="ner-skel h-5 w-20" />
            </div>

            {/* 4-card grid (desktop) / 2-card grid (mobile) */}
            <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-4">
              {[0, 1, 2, 3].map((i) => (
                <div key={i} className="flex flex-col gap-2.5">
                  <div
                    className="ner-skel-img w-full rounded-2xl"
                    style={{ aspectRatio: '3/4', opacity: 1 - i * 0.08 }}
                  />
                  <div className="ner-skel h-3.5 w-5/6" />
                  <div className="ner-skel h-5 w-20" />
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </>
  );
}
