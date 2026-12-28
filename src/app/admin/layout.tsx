import type { Metadata, Viewport } from 'next'
import { appFontClassName } from '@/lib/fonts/app-fonts'
import '../globals.css'
import './admin.css'
import './(chrome)/defter/raporlar/defter-report-print-gate.css'

export const viewport: Viewport = {
  width: 'device-width',
  initialScale: 1,
  maximumScale: 5,
  viewportFit: 'cover',
  themeColor: '#0D0F0F',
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
      { url: '/admin/icon-192.png?v=3', sizes: '192x192', type: 'image/png' },
      { url: '/admin/icon-512.png?v=3', sizes: '512x512', type: 'image/png' },
    ],
    apple: [{ url: '/admin/apple-touch-icon.png?v=3', sizes: '180x180', type: 'image/png' }],
  },
  formatDetection: {
    telephone: false,
  },
}

/**
 * Tüm /admin/* için bağımsız root layout — /[locale] i18n sisteminin
 * tamamen dışında (her zaman TR), kendi <html>/<body>'sini taşır.
 * Chrome (Sidebar + mobil header) `(chrome)/layout.tsx`'te — login sayfası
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

/** FOUC yok: tema boyamadan önce html'e yazılır. Varsayılan koyu. */
const ADMIN_THEME_BOOT = `
(function () {
  try {
    var t = localStorage.getItem('drs-admin-theme');
    if (t !== 'light' && t !== 'dark') t = 'dark';
    document.documentElement.setAttribute('data-admin-theme', t);
  } catch (e) {
    document.documentElement.setAttribute('data-admin-theme', 'dark');
  }
})();
`

/**
 * iOS Safari: gövde overflow/position kilitleri + mobil boyama.
 * Desktop (≥1280): sticky sidebar için overflow visible / clip.
 */
const ADMIN_IOS_SHELL = `
html, body {
  overflow-x: clip !important;
  overflow-y: visible !important;
  position: static !important;
  height: auto !important;
  max-width: 100% !important;
}
.admin-shell {
  overflow-x: clip !important;
  max-width: 100% !important;
}
@media (max-width: 1279px) {
  .pn-shell-col,
  .pn-shell-row,
  .pn-shell-main {
    display: block !important;
    height: auto !important;
    min-height: 0 !important;
    max-height: none !important;
    overflow-x: clip !important;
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
    color: var(--ad-fg) !important;
    opacity: 1 !important;
    visibility: visible !important;
    position: static !important;
    transform: none !important;
    overflow: visible !important;
  }
  .pn-shell-main .pn-card,
  .pn-shell-main .pn-card-sm,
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
    background-color: var(--ad-surface) !important;
  }
  .pn-shell-main .pn-door {
    display: flex !important;
    flex-direction: column !important;
    width: 100% !important;
    max-width: 100% !important;
    min-height: 48px !important;
    opacity: 1 !important;
    visibility: visible !important;
    background-color: var(--ad-surface) !important;
  }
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
    overflow: visible !important;
  }
  .pn-shell-row {
    display: flex !important;
    align-items: flex-start !important;
    flex: 1 1 auto !important;
    min-width: 0 !important;
    overflow: visible !important;
  }
  .pn-shell-main {
    flex: 1 1 auto !important;
    min-width: 0 !important;
    width: auto !important;
    max-width: 100% !important;
    overflow: visible !important;
  }
  .pn-sidebar {
    display: flex !important;
    position: sticky !important;
    top: 0 !important;
    width: var(--ad-sidebar-w, 224px) !important;
    height: 100vh !important;
    overflow: hidden !important;
    flex-shrink: 0 !important;
  }
}
`

export default function AdminRootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html
      lang="tr"
      className={appFontClassName}
      data-admin-theme="dark"
      suppressHydrationWarning
    >
      <head>
        <script id="admin-theme-boot" dangerouslySetInnerHTML={{ __html: ADMIN_THEME_BOOT }} />
      </head>
      <body>
        <script id="admin-sw-register" dangerouslySetInnerHTML={{ __html: ADMIN_SW_REGISTER }} />
        <style id="admin-ios-shell" dangerouslySetInnerHTML={{ __html: ADMIN_IOS_SHELL }} />
        <div className="admin-shell" data-admin-theme="dark">{children}</div>
      </body>
    </html>
  )
}
