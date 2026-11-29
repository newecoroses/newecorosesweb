import type { NextConfig } from "next";
import path from "path";

const nextConfig: NextConfig = {
  images: {
    // Phase 2: Image optimization enabled — Next.js will auto-convert to WebP/AVIF
    // and serve correctly sized images per viewport. Raw multi-MB JPEGs reduced to ~40–80 KB.
    // unoptimized: true  <-- REMOVED (was blocking all compression and responsive sizing)
    remotePatterns: [
      {
        protocol: "https",
        hostname: "images.unsplash.com",
      },
      {
        protocol: "https",
        hostname: "picsum.photos",
      },
      {
        protocol: "https",
        hostname: "cdn.pixabay.com",
      },
      {
        protocol: "https",
        hostname: "media.istockphoto.com",
      },
      {
        // Supabase Storage — product images hosted here
        protocol: "https",
        hostname: "tdttgbmoaskpmmkvjenq.supabase.co",
      },
    ],
    // Serve modern formats in preference order: AVIF → WebP → JPEG/PNG fallback
    formats: ['image/avif', 'image/webp'],
    // Cache optimized images for 2 weeks on CDN/server (new products added weekly)
    minimumCacheTTL: 1209600,
    // Responsive image breakpoints matching Tailwind's default screens
    deviceSizes: [390, 640, 750, 828, 1080, 1200, 1920],
    // Sizes for srcset generation (thumbnail strips, related cards, etc.)
    imageSizes: [16, 32, 48, 64, 80, 96, 128, 256, 384],
  },
  // Enable compression
  compress: true,
  // Optimize production builds
  poweredByHeader: false,
  reactStrictMode: false,
  typescript: {
    // Preserve strict TypeScript type checking during builds
    ignoreBuildErrors: false,
  },
  // Force Turbopack to resolve tailwindcss from THIS project's node_modules,
  // using process.cwd() for safe cross-platform Node ESM compatibility (Linux/Vercel safe).
  turbopack: {
    resolveAlias: {
      tailwindcss: path.resolve(process.cwd(), "node_modules/tailwindcss"),
    },
  },
};

export default nextConfig;
