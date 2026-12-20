import type { Metadata, Viewport } from 'next'
import { Inter, Cormorant_Garamond, DM_Sans, JetBrains_Mono } from 'next/font/google'
import '../globals.css'
import './admin.css'
import './(chrome)/defter/raporlar/defter-report-print-gate.css'

const inter = Inter({
  subsets: ['latin', 'latin-ext'],
  variable: '--font-inter',
  display: 'swap',
  weight: ['300', '400', '500', '600'],
})

const cormorant = Cormorant_Garamond({
  subsets: ['latin', 'latin-ext'],
  variable: '--font-cormorant',
  display: 'swap',
  weight: ['300', '400', '500', '600', '700'],
  style: ['normal', 'italic'],
})

const dmSans = DM_Sans({
  subsets: ['latin', 'latin-ext'],
  variable: '--font-dm-sans',
  display: 'swap',
  weight: ['300', '400', '500'],
})

const jetbrainsMono = JetBrains_Mono({
  subsets: ['latin'],
  variable: '--font-jetbrains',
  display: 'swap',
  weight: ['400', '500'],
})

export const viewport: Viewport = {
  width: 'device-width',
  initialScale: 1,
  maximumScale: 5,
  viewportFit: 'cover',
  themeColor: '#1C392D',
}

export const metadata: Metadata = {
  title: {
    default: 'Yönetim',
    template: '%s · Yönetim',
  },
  description: 'Dr. Şenol Shop yönetim paneli — sipariş, stok, defter.',
  robots: { index: false, follow: false },
  manifest: '/admin/manifest.webmanifest',
  appleWebApp: {
    capable: true,
    title: 'Yönetim',
    statusBarStyle: 'black-translucent',
  },
  other: {
    'apple-mobile-web-app-capable': 'yes',
    'mobile-web-app-capable': 'yes',
  },
  icons: {
    icon: [
      { url: '/admin/icon-192.png?v=2', sizes: '192x192', type: 'image/png' },
      { url: '/admin/icon-512.png?v=2', sizes: '512x512', type: 'image/png' },
    ],
    apple: [{ url: '/admin/apple-touch-icon.png?v=2', sizes: '180x180', type: 'image/png' }],
  },
  formatDetection: {
    telephone: false,
  },
}

/**
 * Tüm /admin/* için bağımsız root layout — /[locale] i18n sisteminin
 * tamamen dışında (her zaman TR), kendi <html>/<body>'sini taşır.
 * Chrome (TopBar + Sidebar) `(chrome)/layout.tsx`'te — login sayfası
 * o route group'a dahil olmadığı için chrome görmüyor.
 */
/** Yalnızca /admin kapsamı: statik varlıklar önbellekte, sayfalar ağdan. */
const ADMIN_SW_REGISTER = `
(function () {
  if (!('serviceWorker' in navigator)) return;
  window.addEventListener('load', function () {
    navigator.serviceWorker.register('/admin-sw.js', { scope: '/admin' }).catch(function () {});
  });
})();
`

/** Medya sorgusuna bağlı değil: iOS gövde style'ında @media'yı yok sayabiliyor. */
const ADMIN_IOS_SHELL = `
html, body {
  overflow-x: hidden !important;
  overflow-y: visible !important;
  position: static !important;
  height: auto !important;
  max-width: 100% !important;
}
.admin-shell {
  overflow-x: hidden !important;
  max-width: 100% !important;
}
.pn-shell-col,
.pn-shell-row,
.pn-shell-main {
  display: block !important;
  height: auto !important;
  min-height: 0 !important;
  max-height: none !important;
  overflow-x: hidden !important;
  overflow-y: visible !important;
  width: 100% !important;
  max-width: 100% !important;
}
.pn-shell-main h1,
.pn-shell-main .pn-page-title {
  display: block !important;
  font-size: 28px !important;
  line-height: 34px !important;
  min-height: 34px !important;
  height: auto !important;
  max-height: none !important;
  color: #1A1916 !important;
  opacity: 1 !important;
  visibility: visible !important;
  position: static !important;
  transform: none !important;
  overflow: visible !important;
}
.pn-shell-main .pn-card,
.pn-shell-main .pn-card-sm,
.pn-shell-main .pn-card-elevated,
.pn-shell-main .pn-metric,
.pn-shell-main .pn-empty {
  display: block !important;
  width: 100% !important;
  max-width: 100% !important;
  height: auto !important;
  min-height: 48px !important;
  position: relative !important;
  overflow: visible !important;
  opacity: 1 !important;
  visibility: visible !important;
  transform: none !important;
  background-color: #FFFFFF !important;
}
.pn-shell-main .pn-door {
  display: flex !important;
  flex-direction: column !important;
  width: 100% !important;
  max-width: 100% !important;
  min-height: 48px !important;
  opacity: 1 !important;
  visibility: visible !important;
  background-color: #FFFFFF !important;
}
@media (max-width: 1279px) {
  .pn-sidebar {
    display: none !important;
    height: 0 !important;
    width: 0 !important;
    min-height: 0 !important;
    position: absolute !important;
    overflow: hidden !important;
  }
  .admin-shell .pn-btn {
    min-width: 0 !important;
    white-space: normal;
  }
}
@media (min-width: 1280px) {
  .pn-shell-col {
    display: flex !important;
    flex-direction: column !important;
    min-width: 0 !important;
    overflow-x: hidden !important;
  }
  .pn-shell-row {
    display: flex !important;
    align-items: flex-start !important;
    flex: 1 1 auto !important;
    min-width: 0 !important;
    overflow-x: hidden !important;
  }
  .pn-shell-main {
    flex: 1 1 auto !important;
    min-width: 0 !important;
    width: auto !important;
    max-width: 100% !important;
    overflow-x: hidden !important;
  }
  .pn-sidebar {
    display: flex !important;
    position: sticky !important;
    width: 232px !important;
    height: calc(100vh - 56px) !important;
    overflow: auto !important;
    flex-shrink: 0 !important;
  }
}
`

export default function AdminRootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html
      lang="tr"
      className={`${inter.variable} ${cormorant.variable} ${dmSans.variable} ${jetbrainsMono.variable}`}
    >
      <body>
        <script id="admin-sw-register" dangerouslySetInnerHTML={{ __html: ADMIN_SW_REGISTER }} />
        <style id="admin-ios-shell" dangerouslySetInnerHTML={{ __html: ADMIN_IOS_SHELL }} />
        <div className="admin-shell">{children}</div>
      </body>
    </html>
  )
}
