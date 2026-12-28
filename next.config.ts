import type { NextConfig } from "next";
import { withSentryConfig } from "@sentry/nextjs";
import createNextIntlPlugin from "next-intl/plugin";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { buildGoldyliumExitRedirects } from "./src/lib/goldylium-storefront-exit";

const projectRoot = path.dirname(fileURLToPath(import.meta.url));
const disableSentry = process.env.DISABLE_SENTRY === "1";

const nextConfig: NextConfig = {
  serverExternalPackages: ['pg', 'sharp'],
  turbopack: disableSentry
    ? {
        resolveAlias: {
          '@sentry/nextjs': './src/lib/sentry-stub.ts',
        },
      }
    : undefined,
  experimental: {
    optimizePackageImports: ['lucide-react'],
  },
  webpack: (config) => {
    if (disableSentry) {
      config.resolve ??= {}
      config.resolve.alias ??= {}
      const stub = path.join(projectRoot, 'src/lib/sentry-stub.ts')
      config.resolve.alias['@sentry/nextjs'] = stub
    }
    return config
  },
  // Workers worker.gz limit — mağaza runtime'da pg/sharp kullanılmıyor (DDL Vercel build).
  outputFileTracingExcludes: {
    '/**': ['node_modules/pg/**', 'node_modules/pg-native/**', 'node_modules/sharp/**'],
  },
  outputFileTracingIncludes: {
    '/api/admin/email-templates/preview': ['./supabase/email-templates/**/*'],
    '/api/admin/email-templates/send-test': ['./supabase/email-templates/**/*'],
  },
  async redirects() {
    return [
      ...(await buildGoldyliumExitRedirects()),
      // Pasif 6-in-1 ürün URL'leri → güncel 7-in-1 sayfası
      {
        source: '/urun/signature-collection-6-in-1',
        destination: '/urun/signature-collection-7-in-1',
        permanent: true,
      },
      {
        source: '/tr/urun/signature-collection-6-in-1',
        destination: '/urun/signature-collection-7-in-1',
        permanent: true,
      },
      {
        source: '/en/urun/signature-collection-6-in-1',
        destination: '/en/urun/signature-collection-7-in-1',
        permanent: true,
      },
      { source: '/analiz-raporlari', destination: '/analizler', permanent: true },
      { source: '/hikaye/:slug', destination: '/blog/:slug', permanent: true },
      { source: '/sepet', destination: '/', permanent: false },
      { source: '/tr/sepet', destination: '/tr', permanent: false },
      {
        source: '/en/sepet',
        destination: process.env.NEXT_PUBLIC_BRAND?.trim().toLowerCase() === 'goldylium' ? '/en' : '/',
        permanent: false,
      },
      // Kavanoz QR'ları hâlâ /pages/link-tree basıyor — kanonik /links
      { source: '/admin/gunluk', destination: '/admin/notlarim', permanent: false },
      { source: '/pages/link-tree', destination: '/links', permanent: true },
      { source: '/tr/pages/link-tree', destination: '/links', permanent: true },
      { source: '/en/pages/link-tree', destination: '/en/links', permanent: true },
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
      // Sipariş/ödeme/hesap adresleri (sipariş numarası = erişim anahtarı)
      // sonraki sayfanın referrer'ına ve oradan üçüncü taraflara taşınmasın.
      ...[
        '/odeme',
        '/odeme/:path*',
        '/siparis/:path*',
        '/siparis-takibi',
        '/siparis-takibi/:path*',
        '/hesabim',
        '/hesabim/:path*',
        '/en/odeme',
        '/en/odeme/:path*',
        '/en/siparis/:path*',
        '/en/siparis-takibi',
        '/en/hesabim',
        '/en/hesabim/:path*',
      ].map((source) => ({
        source,
        headers: [{ key: 'Referrer-Policy', value: 'origin' }],
      })),
      {
        source: '/admin-sw.js',
        headers: [{ key: 'Cache-Control', value: 'no-store' }],
      },
      {
        // Tanışma paketi kareleri sürüm klasöründe. Yeni kutu = yeni klasör, eski URL önbellekte kalmaz.
        source: '/paketler/:path*',
        headers: [{ key: 'Cache-Control', value: 'public, max-age=86400' }],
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

const app = withNextIntl(nextConfig);

export default disableSentry
  ? app
  : withSentryConfig(app, {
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
