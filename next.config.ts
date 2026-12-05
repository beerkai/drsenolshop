import type { NextConfig } from "next";
import { withSentryConfig } from "@sentry/nextjs";
import createNextIntlPlugin from "next-intl/plugin";

const nextConfig: NextConfig = {
  serverExternalPackages: ['pg'],
  outputFileTracingIncludes: {
    '/api/health/orders-schema': [
      './supabase/migrations/0016_paytr_order_metadata.sql',
      './supabase/migrations/0017_stock_movement.sql',
    ],
  },
  async redirects() {
    return [
      { source: '/analiz-raporlari', destination: '/analizler', permanent: true },
      { source: '/hikaye/:slug', destination: '/blog/:slug', permanent: true },
    ]
  },
  async headers() {
    return [
      {
        source: '/admin',
        headers: [{ key: 'Cache-Control', value: 'private, no-store' }],
      },
      {
        source: '/admin/:path*',
        headers: [{ key: 'Cache-Control', value: 'private, no-store' }],
      },
      {
        source: '/admin-sw.js',
        headers: [{ key: 'Cache-Control', value: 'no-store' }],
      },
    ]
  },
  images: {
    // Workers'ta istek başına görsel dönüştürme CPU yer. CF derlemesi
    // NEXT_IMAGE_UNOPTIMIZED=1 ile hazır webp/CDN adresini olduğu gibi verir.
    unoptimized: process.env.NEXT_IMAGE_UNOPTIMIZED === '1',
    remotePatterns: [
      {
        protocol: 'https',
        hostname: 'cdn.drsenol.shop',
        pathname: '/**',
      },
      {
        protocol: 'https',
        hostname: 'cdn.myikas.com',
        pathname: '/**',
      },
      {
        protocol: 'https',
        hostname: '**.supabase.co',
        pathname: '/**',
      },
      {
        protocol: 'https',
        hostname: 'lh3.googleusercontent.com',
        pathname: '/**',
      },
    ],
  },
};

const withNextIntl = createNextIntlPlugin("./src/i18n/request.ts");

// Sentry wrapper — env yoksa zaten init etmiyor (no-op).
// SENTRY_AUTH_TOKEN tanımlı değilse source-map upload skip edilir.
export default withSentryConfig(withNextIntl(nextConfig), {
  silent: true,
  org: process.env.SENTRY_ORG,
  project: process.env.SENTRY_PROJECT,
  authToken: process.env.SENTRY_AUTH_TOKEN,
  widenClientFileUpload: true,
  reactComponentAnnotation: { enabled: false },
  sourcemaps: { disable: !process.env.SENTRY_AUTH_TOKEN },
  disableLogger: true,
  automaticVercelMonitors: false,
});
