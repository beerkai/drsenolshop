'use client'

import { useEffect } from 'react'
import Link from 'next/link'

const NAV = [
  { href: '/admin', label: 'Pano' },
  { href: '/admin/urunler', label: 'Ürünler' },
  { href: '/admin/oneri/fiyat-indirim/indirimler', label: 'İndirimler' },
  { href: '/admin/kuponlar', label: 'Kuponlar' },
] as const

/** Öneri sayfaları — giriş gerektirmez; admin chrome taklidi. */
export function MockProposalShell({
  children,
  activeHref,
  mobileTitle,
}: {
  children: React.ReactNode
  activeHref?: string
  mobileTitle?: string
}) {
  const title = mobileTitle ?? 'Öneri'

  useEffect(() => {
    document.documentElement.setAttribute('data-proposal-ready', 'true')
    return () => {
      document.documentElement.removeAttribute('data-proposal-ready')
    }
  }, [])

  return (
    <div className="pn-shell-col proposal-mock-shell" data-proposal-ready="true">
      <header className="pn-mobile-topbar proposal-mock-topbar" aria-hidden={false}>
        <span className="pn-mobile-topbar-title pn-display">{title}</span>
        <span className="proposal-mock-pill">Mock</span>
      </header>
      <button type="button" className="proposal-mock-banner" tabIndex={-1}>
        ÖNERİ · Statik ekran — kaydetme yok. Onay sonrası uygulanır.
      </button>
      <div className="pn-shell-row">
        <aside className="pn-sidebar proposal-mock-sidebar" aria-label="Öneri menü">
          <div style={{ padding: '20px 16px 8px' }}>
            <p className="pn-eyebrow" style={{ margin: 0 }}>
              Obsidian Lab
            </p>
            <p className="pn-mono" style={{ fontSize: 10, color: 'var(--ad-fg-faint)', marginTop: 4 }}>
              UI önerisi
            </p>
          </div>
          <div className="pn-sidebar-scroll">
            <div className="pn-nav-group">
              <p className="pn-nav-section">Katalog</p>
              {NAV.map((item) => {
                const active =
                  activeHref === item.href ||
                  (item.href.includes('indirimler') && activeHref?.includes('indirimler'))
                return (
                  <Link
                    key={item.href}
                    href={item.href}
                    className={['pn-nav-item', active && 'is-active'].filter(Boolean).join(' ')}
                    prefetch={false}
                  >
                    <span className="pn-nav-label">{item.label}</span>
                  </Link>
                )
              })}
            </div>
          </div>
        </aside>
        <main className="pn-shell-main">{children}</main>
      </div>
      <nav className="pn-mobile-tabbar proposal-mock-tabbar" aria-hidden={false}>
        <span className="pn-mobile-tab is-active">Öneri</span>
      </nav>
      <style>{`
        .proposal-mock-banner {
          width: 100%;
          border: none;
          border-bottom: 1px solid var(--ad-line);
          background: color-mix(in srgb, var(--ad-gold) 12%, var(--ad-bg));
          color: var(--ad-gold-deep);
          font-family: var(--ad-font-ui);
          font-size: 12px;
          font-weight: 600;
          letter-spacing: 0.04em;
          padding: 8px 16px;
          text-align: center;
          cursor: default;
        }
        .proposal-mock-pill {
          font-size: 10px;
          font-weight: 700;
          letter-spacing: 0.08em;
          text-transform: uppercase;
          padding: 4px 8px;
          border-radius: 999px;
          background: var(--ad-surface-2);
          border: 1px solid var(--ad-line);
          color: var(--ad-fg-muted);
        }
        .proposal-mock-topbar {
          display: flex;
          align-items: center;
          justify-content: space-between;
          gap: 12px;
          padding: 12px 16px;
          border-bottom: 1px solid var(--ad-line);
          background: var(--ad-bg);
        }
        @media (min-width: 1280px) {
          .proposal-mock-topbar,
          .proposal-mock-tabbar { display: none !important; }
        }
        @media (max-width: 1279px) {
          .proposal-mock-sidebar { display: none !important; }
        }
        .proposal-mock-shell {
          min-height: 100vh;
          background: var(--ad-bg);
        }
        .proposal-mock-tabbar.pn-mobile-tabbar {
          position: static !important;
          left: auto !important;
          right: auto !important;
          bottom: auto !important;
          display: flex;
          justify-content: center;
          padding: 10px;
          border-top: 1px solid var(--ad-line);
          background: var(--ad-bg);
          flex-shrink: 0;
        }
        .proposal-mobile-create {
          position: relative;
          min-height: calc(100vh - 120px);
          overflow: hidden;
        }
        .proposal-mobile-create-behind {
          max-height: calc(100vh - 48px);
          overflow: hidden;
          pointer-events: none;
          filter: brightness(0.55);
        }
        .proposal-create-desktop {
          position: relative;
        }
        .proposal-create-desktop .proposal-modal-backdrop {
          position: fixed;
        }
        .proposal-variant-cards { display: none; }
        @media (max-width: 640px) {
          .proposal-variant-table-wrap { display: none !important; }
          .proposal-variant-cards { display: flex !important; flex-direction: column; gap: 12px; }
        }
        .proposal-variant-card {
          border: 1px solid var(--ad-line-faint);
          border-radius: var(--ad-radius-lg);
          padding: 14px 16px;
          background: var(--ad-surface);
          box-shadow: var(--ad-shadow-sm);
        }
        .proposal-price-grid {
          display: grid;
          grid-template-columns: repeat(3, 1fr);
          gap: 8px;
          margin-top: 12px;
        }
        .proposal-price-cell label {
          display: block;
          font-size: 10px;
          letter-spacing: 0.06em;
          text-transform: uppercase;
          color: var(--ad-fg-faint);
          margin-bottom: 4px;
        }
        .proposal-price-cell span {
          font-family: var(--ad-font-num);
          font-size: 14px;
          color: var(--ad-fg);
        }
        .proposal-price-cell span.is-accent { color: var(--ad-success); font-weight: 600; }
        .proposal-price-cell span.is-muted {
          text-decoration: line-through;
          color: var(--ad-fg-muted);
          font-size: 13px;
        }
        .proposal-discount-chips {
          display: flex;
          flex-wrap: wrap;
          gap: 8px;
          margin-top: 8px;
        }
        .proposal-chip {
          border: 1px solid var(--ad-line);
          background: var(--ad-surface-2);
          color: var(--ad-fg-muted);
          border-radius: 999px;
          padding: 8px 14px;
          font-size: 13px;
          font-family: var(--ad-font-num);
          cursor: default;
        }
        .proposal-chip.is-active {
          border-color: var(--ad-gold);
          background: color-mix(in srgb, var(--ad-gold) 14%, var(--ad-surface));
          color: var(--ad-fg);
          font-weight: 600;
        }
        .proposal-campaign-callout {
          margin-top: 12px;
          padding: 12px 14px;
          border-radius: var(--ad-radius-md);
          border: 1px solid color-mix(in srgb, var(--ad-gold) 35%, var(--ad-line));
          background: color-mix(in srgb, var(--ad-gold) 8%, var(--ad-surface));
          font-size: 13px;
          line-height: 1.45;
        }
        .proposal-campaign-callout a {
          color: var(--ad-gold-deep);
          font-weight: 600;
          text-decoration: none;
        }
        .proposal-sheet-backdrop {
          position: fixed;
          inset: 0;
          background: rgba(0,0,0,0.55);
          z-index: 40;
        }
        .proposal-sheet {
          position: fixed;
          left: 0;
          right: 0;
          bottom: 0;
          z-index: 50;
          max-height: 92vh;
          overflow: auto;
          background: var(--ad-surface);
          border-radius: 16px 16px 0 0;
          border: 1px solid var(--ad-line);
          box-shadow: var(--ad-shadow-lg);
          padding: 20px 16px 28px;
        }
        .proposal-modal-backdrop {
          position: fixed;
          inset: 0;
          background: rgba(0,0,0,0.5);
          z-index: 40;
          display: flex;
          align-items: center;
          justify-content: center;
          padding: 24px;
        }
        .proposal-modal {
          width: min(520px, 100%);
          max-height: 90vh;
          overflow: auto;
          background: var(--ad-surface);
          border: 1px solid var(--ad-line);
          border-radius: var(--ad-radius-lg);
          box-shadow: var(--ad-shadow-lg);
          padding: 24px;
        }
        @media (max-width: 1279px) {
          .proposal-desktop-only { display: none !important; }
          .proposal-mobile-only { display: block !important; }
        }
        @media (min-width: 1280px) {
          .proposal-mobile-only { display: none !important; }
          .proposal-desktop-only { display: block !important; }
        }
      `}</style>
    </div>
  )
}