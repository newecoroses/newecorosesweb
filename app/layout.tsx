import type { Metadata } from 'next';
import { Suspense } from 'react';
import { Inter, Playfair_Display, Poppins, Cormorant_Garamond, Montserrat } from 'next/font/google';
import localFont from 'next/font/local';
import './globals.css';
import LayoutWrapper from '@/components/ui/layout-wrapper';
import AnalyticsTracker from '@/components/analytics/analytics-tracker';
import MetaPixelRouteTracker from '@/components/analytics/meta-pixel';
import SeoJournal from '@/components/seo/seo-journal';

const inter = Inter({
  subsets: ['latin'],
  variable: '--font-inter',
  display: 'swap',
});

const playfair = Playfair_Display({
  subsets: ['latin'],
  variable: '--font-playfair',
  display: 'swap',
});

const poppins = Poppins({
  subsets: ['latin'],
  weight: ['300', '400', '500', '600', '700'],
  variable: '--font-poppins',
  display: 'swap',
});

const cormorant = Cormorant_Garamond({
  subsets: ['latin'],
  weight: ['300', '400', '500', '600', '700'],
  variable: '--font-cormorant',
  display: 'swap',
});

const dmSans = localFont({
  src: './fonts/dm-sans-latin.woff2',
  weight: '300 700',
  variable: '--font-dm-sans',
  display: 'swap',
});

const montserrat = Montserrat({
  subsets: ['latin'],
  weight: ['400', '600', '700', '800', '900'],
  variable: '--font-montserrat',
  display: 'swap',
});

export const metadata: Metadata = {
  title: 'New Eco Roses — Premium Luxury Gifts & Flowers',
  description: 'India\'s finest luxury floral & gifting boutique. Hand-curated roses, bespoke bouquets, and personalized gifts with same-day delivery.',
  keywords: ['luxury gifts', 'roses', 'flowers', 'bouquets', 'same-day delivery', 'India', 'premium gifts', 'New Eco Roses'],
  icons: {
    icon: [
      { url: '/favicon_io/favicon-16x16.png', sizes: '16x16', type: 'image/png' },
      { url: '/favicon_io/favicon-32x32.png', sizes: '32x32', type: 'image/png' },
      { url: '/favicon_io/favicon.ico', sizes: 'any' },
    ],
    apple: [
      { url: '/favicon_io/apple-touch-icon.png', sizes: '180x180', type: 'image/png' },
    ],
    other: [
      { rel: 'android-chrome-192x192', url: '/favicon_io/android-chrome-192x192.png' },
      { rel: 'android-chrome-512x512', url: '/favicon_io/android-chrome-512x512.png' },
    ],
  },
  manifest: '/favicon_io/site.webmanifest',
  openGraph: {
    title: 'New Eco Roses — Premium Luxury Gifts & Flowers',
    description: 'Where every gift blossoms into a memory. Hand-curated roses and bespoke gifts.',
    type: 'website',
    images: [{ url: '/favicon_io/android-chrome-512x512.png', width: 512, height: 512 }],
  },
  other: {
    'theme-color': '#bfaf1a',
  },
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en" className={`${inter.variable} ${playfair.variable} ${poppins.variable} ${cormorant.variable} ${dmSans.variable} ${montserrat.variable}`} suppressHydrationWarning>
      <head>
        {/* Preconnect to Google Fonts CDN for faster font resolution (next/font/google uses this) */}
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        {/* NOTE: The Google Fonts stylesheet link has been removed.
            next/font/google (Inter, Playfair Display, Poppins, Cormorant Garamond, DM Sans)
            already self-hosts these fonts via CSS variables injected into <html className>.
            The external <link rel="stylesheet"> was a duplicate that caused render-blocking
            network requests. Typography is visually unchanged — same fonts, same weights. */}
        {/* Inline script: applies cached theme synchronously before first paint to prevent color flash */}
        <script dangerouslySetInnerHTML={{
          __html: `
            try {
              var t = localStorage.getItem('ner_theme_colors');
              if (t) {
                var p = JSON.parse(t);
                var r = document.documentElement;
                if (p.primary) r.style.setProperty('--color-primary', p.primary);
                if (p.primaryDark) r.style.setProperty('--color-primary-dark', p.primaryDark);
                if (p.background) r.style.setProperty('--color-background', p.background);
                if (p.foreground) r.style.setProperty('--color-foreground', p.foreground);
              }
            } catch(e) {}
          `
        }} />
        {/* Meta Pixel Code */}
        <script
          dangerouslySetInnerHTML={{
            __html: `!function(f,b,e,v,n,t,s)
{if(f.fbq)return;n=f.fbq=function(){n.callMethod?
n.callMethod.apply(n,arguments):n.queue.push(arguments)};
if(!f._fbq)f._fbq=n;n.push=n;n.loaded=!0;n.version='2.0';
n.queue=[];t=b.createElement(e);t.async=!0;
t.src=v;s=b.getElementsByTagName(e)[0];
s.parentNode.insertBefore(t,s)}(window, document,'script',
'https://connect.facebook.net/en_US/fbevents.js');
fbq('init', '29169685619352428');
fbq('track', 'PageView');`,
          }}
        />
        {/* End Meta Pixel Code */}
      </head>
      <body className="antialiased min-h-screen flex flex-col bg-background text-foreground w-full">
        {/* Meta Pixel noscript fallback */}
        <noscript>
          <img
            height="1"
            width="1"
            style={{ display: 'none' }}
            src="https://www.facebook.com/tr?id=29169685619352428&ev=PageView&noscript=1"
            alt=""
          />
        </noscript>
        {/* Analytics tracker — invisible, client-only, non-blocking */}
        <AnalyticsTracker />
        {/* Meta Pixel SPA route change tracker */}
        <Suspense fallback={null}>
          <MetaPixelRouteTracker />
        </Suspense>
        <LayoutWrapper seoSlot={<SeoJournal />}>
          {children}
        </LayoutWrapper>
      </body>
    </html>
  );
}
