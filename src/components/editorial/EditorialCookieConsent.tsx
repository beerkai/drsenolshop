'use client'

import { useEffect, useState } from 'react'
import { Link } from '@/i18n/navigation'

// ═══════════════════════════════════════════════════════════════
// Çerez onay bandı — PDF palet (krem zemin, koyu yeşil CTA)
// ═══════════════════════════════════════════════════════════════

const STORAGE_KEY = 'cookie-consent'

export default function CookieConsent() {
  const [visible, setVisible] = useState(false)

  useEffect(() => {
    try {
      const v = window.localStorage.getItem(STORAGE_KEY)
      if (!v) setVisible(true)
    } catch {
      // localStorage erişimi kısıtlıysa sessizce göstermeyiz
    }
  }, [])

  useEffect(() => {
    const root = document.documentElement
    if (visible) root.dataset.cookieBanner = '1'
    else delete root.dataset.cookieBanner
    return () => {
      delete root.dataset.cookieBanner
    }
  }, [visible])

  function accept() {
    try {
      window.localStorage.setItem(STORAGE_KEY, 'accepted')
    } catch {}
    setVisible(false)
  }
  function reject() {
    try {
      window.localStorage.setItem(STORAGE_KEY, 'rejected')
    } catch {}
    setVisible(false)
  }

  if (!visible) return null

  return (
    <>
      <style>{`
        .cookie-banner {
          position: fixed;
          z-index: 55;
          right: 10px;
          left: 10px;
          bottom: calc(env(safe-area-inset-bottom, 0px) + 8px);
          width: auto;
          max-width: 400px;
          margin-left: auto;
          background: var(--color-surface);
          border: 1px solid var(--color-outline);
          border-radius: var(--brand-radius-lg, 0.75rem);
          box-shadow: var(--brand-shadow-md, 0 4px 12px rgb(0 0 0 / 0.06));
          padding: 10px 12px;
        }
        .cookie-kicker {
          margin: 0 0 4px;
          font-family: var(--font-nav-caps);
          font-size: 10px;
          letter-spacing: 0.14em;
          text-transform: uppercase;
          color: var(--color-honey-amber-text);
        }
        .cookie-copy {
          margin: 0;
          font-family: var(--font-body-sm);
          font-size: 12px;
          line-height: 1.4;
          color: var(--color-on-surface-variant);
        }
        .cookie-copy a {
          color: var(--color-on-surface);
          text-underline-offset: 2px;
        }
        .cookie-copy a:hover {
          color: var(--color-honey-amber-text);
        }
        .cookie-actions {
          display: grid;
          grid-template-columns: 1fr 1fr;
          gap: 6px;
          margin-top: 8px;
        }
        .cookie-btn {
          min-height: 34px;
          padding: 6px 10px;
          font-family: var(--font-nav-caps);
          font-size: 10px;
          letter-spacing: 0.1em;
          text-transform: uppercase;
          cursor: pointer;
          border-radius: var(--brand-radius-pill, 9999px);
          transition: background-color 0.15s, border-color 0.15s, color 0.15s;
        }
        .cookie-btn-primary {
          background: var(--color-primary);
          border: 1px solid var(--color-primary);
          color: var(--color-on-primary);
        }
        .cookie-btn-primary:hover {
          background: var(--color-primary-hover);
          border-color: var(--color-primary-hover);
        }
        .cookie-btn-secondary {
          background: transparent;
          border: 1px solid var(--color-primary);
          color: var(--color-primary);
        }
        .cookie-btn-secondary:hover {
          background: var(--color-surface-container-low);
        }
        .cookie-btn:focus-visible {
          outline: 2px solid var(--color-primary);
          outline-offset: 2px;
        }
        @media (min-width: 1024px) {
          .cookie-banner {
            right: 24px;
            left: auto;
            bottom: 24px;
            width: 340px;
            padding: 12px 14px;
          }
          .cookie-copy { font-size: 13px; }
        }
        @media (prefers-reduced-motion: no-preference) {
          .cookie-banner { animation: cookie-in 0.22s ease; }
        }
        @keyframes cookie-in {
          from { opacity: 0; transform: translateY(8px); }
          to { opacity: 1; transform: none; }
        }
      `}</style>

      <div
        className="brand-ui cookie-banner"
        role="region"
        aria-live="polite"
        aria-label="Çerez tercihi"
      >
        <p className="cookie-kicker">Çerez tercihi</p>
        <p className="cookie-copy">
          Sitenin çalışması için zorunlu çerezler kullanıyoruz.{' '}
          <Link href="/cerez-politikasi">Çerez politikası</Link>
          {' · '}
          <Link href="/gizlilik-politikasi">Gizlilik</Link>
        </p>
        <div className="cookie-actions">
          <button type="button" onClick={reject} className="cookie-btn cookie-btn-secondary">
            Reddet
          </button>
          <button type="button" onClick={accept} className="cookie-btn cookie-btn-primary">
            Kabul et
          </button>
        </div>
      </div>
    </>
  )
}