'use client'

import { useEffect, useRef, useState } from 'react'
import { Link } from '@/i18n/navigation'
import {
  COOKIE_CONSENT_STORAGE_KEY,
  writeCookieConsent,
} from '@/lib/cookie-consent-storage'

// ═══════════════════════════════════════════════════════════════
// Çerez onay bandı — PDF palet (krem zemin, koyu yeşil CTA)
// ═══════════════════════════════════════════════════════════════

const FOCUSABLE =
  'button, [href], input, select, textarea, [tabindex]:not([tabindex="-1"])'

function layoutBox(el: Element) {
  const rect = el.getBoundingClientRect()
  const transform = getComputedStyle(el).transform
  if (!transform || transform === 'none') return rect
  const m = new DOMMatrix(transform)
  return new DOMRect(rect.x - m.m41, rect.y - m.m42, rect.width, rect.height)
}

function storefrontOverlayOpen(): boolean {
  if (typeof document === 'undefined') return false
  if (document.querySelector('[data-storefront-overlay="open"]')) return true
  const host = document.querySelector('[data-brand-preview="drsenol"]')
  if (!host) return false
  return Boolean(host.querySelector(':scope > .fixed.inset-0'))
}

export default function CookieConsent() {
  const [visible, setVisible] = useState(false)
  const [overlayOpen, setOverlayOpen] = useState(false)
  const bannerRef = useRef<HTMLDivElement>(null)
  const triggerRef = useRef<HTMLElement | null>(null)

  useEffect(() => {
    try {
      const v = window.localStorage.getItem(COOKIE_CONSENT_STORAGE_KEY)
      if (!v) setVisible(true)
    } catch {
      // localStorage erişimi kısıtlıysa sessizce göstermeyiz
    }
  }, [])

  useEffect(() => {
    const root = document.documentElement
    if (visible && !overlayOpen) root.dataset.cookieBanner = '1'
    else delete root.dataset.cookieBanner
    return () => {
      delete root.dataset.cookieBanner
    }
  }, [visible, overlayOpen])

  useEffect(() => {
    const syncOverlay = () => setOverlayOpen(storefrontOverlayOpen())
    syncOverlay()
    const obs = new MutationObserver(syncOverlay)
    obs.observe(document.body, { childList: true, subtree: true, attributes: true })
    return () => obs.disconnect()
  }, [])

  useEffect(() => {
    if (!visible || overlayOpen) return
    const banner = bannerRef.current
    if (!banner) return

    let frame = 0
    // Giriş animasyonu translateY olduğu için rect kayar; yerleşimi animasyonsuz kutudan ölç.
    // Bant, güven şeridine veya sabit başlığa değiyorsa kartın üstüne çıkar. Tasarım aynı kalır.
    const place = () => {
      frame = 0
      banner.style.bottom = ''
      const vh = window.innerHeight
      const box = layoutBox(banner)
      const header = document.getElementById('storefront-fixed-header')
      const headerBottom = header ? layoutBox(header).bottom : 0
      const proofEl = document.querySelector('.home-proof')
      const proof = proofEl ? layoutBox(proofEl) : null
      const gap = 8
      let top = box.top

      if (proof && proof.bottom > headerBottom && proof.top < vh && proof.top < box.bottom - 1 && proof.bottom > top + 1) {
        const aboveProof = proof.top - gap - box.height
        top = aboveProof >= headerBottom + gap ? aboveProof : headerBottom + gap
      }
      if (top < headerBottom + gap) top = headerBottom + gap

      const naturalBottom = vh - box.bottom
      const nextBottom = vh - (top + box.height)
      if (nextBottom > naturalBottom + 1) banner.style.bottom = `${Math.round(nextBottom)}px`
    }

    const schedule = () => {
      if (frame) return
      frame = window.requestAnimationFrame(place)
    }

    place()
    window.addEventListener('resize', schedule, { passive: true })
    window.addEventListener('scroll', schedule, { passive: true })
    window.addEventListener('load', schedule)
    document.fonts?.ready.then(schedule).catch(() => {})
    const images = [...document.images].filter((img) => !img.complete)
    images.forEach((img) => img.addEventListener('load', schedule))
    const ro = new ResizeObserver(schedule)
    ro.observe(banner)
    ro.observe(document.documentElement)
    const proof = document.querySelector('.home-proof')
    if (proof) ro.observe(proof)
    banner.addEventListener('animationend', schedule)
    return () => {
      window.removeEventListener('resize', schedule)
      window.removeEventListener('scroll', schedule)
      window.removeEventListener('load', schedule)
      images.forEach((img) => img.removeEventListener('load', schedule))
      banner.removeEventListener('animationend', schedule)
      ro.disconnect()
      if (frame) window.cancelAnimationFrame(frame)
      banner.style.bottom = ''
    }
  }, [visible, overlayOpen])

  useEffect(() => {
    if (!visible || overlayOpen) return
    triggerRef.current = document.activeElement instanceof HTMLElement ? document.activeElement : null
    const banner = bannerRef.current
    if (!banner) return

    const focusables = () =>
      [...banner.querySelectorAll<HTMLElement>(FOCUSABLE)].filter((el) => !el.hasAttribute('disabled'))

    const onKey = (e: KeyboardEvent) => {
      if (e.key !== 'Tab') return
      const items = focusables()
      if (items.length === 0) return
      const first = items[0]
      const last = items[items.length - 1]
      if (e.shiftKey && document.activeElement === first) {
        e.preventDefault()
        last.focus()
      } else if (!e.shiftKey && document.activeElement === last) {
        e.preventDefault()
        first.focus()
      }
    }

    window.addEventListener('keydown', onKey)
    const acceptBtn = banner.querySelector<HTMLButtonElement>('.cookie-btn-primary')
    acceptBtn?.focus()

    return () => {
      window.removeEventListener('keydown', onKey)
      triggerRef.current?.focus({ preventScroll: true })
    }
  }, [visible, overlayOpen])

  function accept() {
    writeCookieConsent('accepted')
    setVisible(false)
  }
  function reject() {
    writeCookieConsent('rejected')
    setVisible(false)
  }

  if (!visible || overlayOpen) return null

  return (
    <>
      <style>{`
        .cookie-banner {
          position: fixed;
          z-index: 55;
          right: max(8px, env(safe-area-inset-right, 0px));
          left: max(8px, env(safe-area-inset-left, 0px));
          bottom: calc(env(safe-area-inset-bottom, 0px) + max(8px, var(--cookie-banner-lift, 0px)));
          width: auto;
          max-width: min(400px, calc(100% - 16px));
          margin-left: auto;
          background: var(--color-surface);
          border: 1px solid var(--color-outline);
          border-radius: var(--brand-radius-lg, 0.75rem);
          box-shadow: var(--brand-shadow-md, 0 4px 12px rgb(0 0 0 / 0.06));
          padding: 8px 10px;
        }
        .cookie-kicker {
          margin: 0 0 2px;
          font-family: var(--font-nav-caps);
          font-size: 9px;
          letter-spacing: 0.12em;
          text-transform: uppercase;
          color: var(--color-honey-amber-text);
        }
        .cookie-copy {
          margin: 0;
          font-family: var(--font-body-sm);
          font-size: 11px;
          line-height: 1.35;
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
          margin-top: 6px;
        }
        .cookie-btn {
          min-height: 2.75rem;
          padding: 6px 8px;
          font-family: var(--font-nav-caps);
          font-size: 9px;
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
            bottom: calc(24px + var(--cookie-banner-lift, 0px));
            width: 340px;
            padding: 12px 14px;
          }
          .cookie-copy { font-size: 13px; }
          .cookie-kicker { font-size: 10px; }
        }
        @media (max-width: 24.375rem) {
          .cookie-copy { font-size: 10px; }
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
        ref={bannerRef}
        className="brand-ui cookie-banner"
        role="dialog"
        aria-modal="false"
        aria-live="polite"
        aria-label="Çerez tercihi"
      >
        <p className="cookie-kicker">Çerez tercihi</p>
        <p className="cookie-copy">
          Zorunlu çerezler siteyi çalıştırır. İsteğe bağlı analiz yalnızca kabul ederseniz başlar.{' '}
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