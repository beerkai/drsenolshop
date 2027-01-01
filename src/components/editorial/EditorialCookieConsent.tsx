'use client'

import { useEffect, useId, useRef, useState } from 'react'
import { Link } from '@/i18n/navigation'
import { CONSENT_OPEN_PREFERENCES_EVENT } from '@/lib/consent'
import {
  needsConsentDecision,
  readConsentState,
  saveConsentChoice,
  syncPendingConsent,
} from '@/lib/cookie-consent-storage'
import type { ConsentSource } from '@/lib/consent'

// ═══════════════════════════════════════════════════════════════
// Çerez onay bandı + tercih paneli — PDF palet (krem zemin, koyu yeşil)
// ─ Üç eşit seçenek: Tümünü reddet · Tercihleri yönet · Tümünü kabul et
// ─ Kategoriler: Zorunlu (kilitli) · Analiz · Pazarlama (varsayılan kapalı)
// ─ Sayfa altındaki "Çerez tercihleri" bağlantısı paneli yeniden açar;
//   izin aynı kolaylıkla geri çekilir.
// ═══════════════════════════════════════════════════════════════

const FOCUSABLE =
  'button, [href], input, select, textarea, [tabindex]:not([tabindex="-1"])'

type Mode = 'hidden' | 'banner' | 'preferences'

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
  const [mode, setMode] = useState<Mode>('hidden')
  const [overlayOpen, setOverlayOpen] = useState(false)
  const [analytics, setAnalytics] = useState(false)
  const [marketing, setMarketing] = useState(false)
  const [saved, setSaved] = useState<string | null>(null)
  const bannerRef = useRef<HTMLDivElement>(null)
  const triggerRef = useRef<HTMLElement | null>(null)
  const titleId = useId()
  const visible = mode !== 'hidden'
  // Tercih paneli kullanıcı açtıysa sepet/menü katmanı altında kalmasın.
  const suppressed = mode === 'banner' && overlayOpen

  useEffect(() => {
    if (needsConsentDecision()) setMode('banner')
    void syncPendingConsent()
    const open = () => {
      const current = readConsentState()
      setAnalytics(Boolean(current?.analytics))
      setMarketing(Boolean(current?.marketing) && current?.version !== 'legacy')
      setSaved(null)
      setMode('preferences')
    }
    window.addEventListener(CONSENT_OPEN_PREFERENCES_EVENT, open)
    return () => window.removeEventListener(CONSENT_OPEN_PREFERENCES_EVENT, open)
  }, [])

  useEffect(() => {
    const root = document.documentElement
    if (visible && !suppressed) root.dataset.cookieBanner = '1'
    else delete root.dataset.cookieBanner
    return () => {
      delete root.dataset.cookieBanner
    }
  }, [visible, suppressed])

  useEffect(() => {
    const syncOverlay = () => setOverlayOpen(storefrontOverlayOpen())
    syncOverlay()
    const obs = new MutationObserver(syncOverlay)
    obs.observe(document.body, { childList: true, subtree: true, attributes: true })
    return () => obs.disconnect()
  }, [])

  useEffect(() => {
    if (!visible || suppressed) return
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
  }, [visible, suppressed, mode])

  useEffect(() => {
    if (!visible || suppressed) return
    triggerRef.current = document.activeElement instanceof HTMLElement ? document.activeElement : null
    const banner = bannerRef.current
    if (!banner) return

    const focusables = () =>
      [...banner.querySelectorAll<HTMLElement>(FOCUSABLE)].filter((el) => !el.hasAttribute('disabled'))

    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && mode === 'preferences' && !needsConsentDecision()) {
        setMode('hidden')
        return
      }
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
    banner.querySelector<HTMLElement>('[data-cookie-autofocus]')?.focus()

    return () => {
      window.removeEventListener('keydown', onKey)
      triggerRef.current?.focus({ preventScroll: true })
    }
  }, [visible, suppressed, mode])

  function decide(choice: { analytics: boolean; marketing: boolean }, source: ConsentSource) {
    void saveConsentChoice({ ...choice, source })
    setMode('hidden')
  }

  function acceptAll() {
    decide({ analytics: true, marketing: true }, 'banner_accept_all')
  }
  function rejectAll() {
    decide({ analytics: false, marketing: false }, 'banner_reject_all')
  }
  function openPreferences() {
    const current = readConsentState()
    setAnalytics(Boolean(current?.analytics))
    setMarketing(Boolean(current?.marketing) && current?.version !== 'legacy')
    setSaved(null)
    setMode('preferences')
  }
  function saveSelection() {
    const before = readConsentState()
    const withdrawing = Boolean(before?.marketing) && !marketing
    decide({ analytics, marketing }, withdrawing ? 'withdraw' : 'preferences')
    setSaved('Tercihiniz kaydedildi.')
  }

  if (!visible || suppressed) {
    return saved ? (
      <p role="status" aria-live="polite" className="sr-only">
        {saved}
      </p>
    ) : null
  }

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
          max-height: calc(100dvh - 96px);
          overflow-y: auto;
          margin-left: auto;
          background: var(--color-surface);
          border: 1px solid var(--color-outline);
          border-radius: var(--brand-radius-lg, 0.75rem);
          box-shadow: var(--brand-shadow-md, 0 4px 12px rgb(0 0 0 / 0.06));
          padding: 8px 10px;
          max-width: min(360px, calc(100% - 12px));
        }
        .cookie-kicker {
          margin: 0 0 2px;
          font-family: var(--font-body-sm);
          font-size: 11px;
          letter-spacing: normal;
          text-transform: none;
          color: var(--color-honey-amber-text);
        }
        .cookie-copy {
          margin: 0;
          font-family: var(--font-body-sm);
          font-size: 12px;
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
          display: flex;
          flex-wrap: nowrap;
          gap: 6px;
          margin-top: 6px;
        }
        .cookie-btn {
          flex: 1 1 0;
          min-width: 0;
          min-height: 2.5rem;
          padding: 6px 10px;
          font-family: var(--font-body-sm);
          font-size: 13px;
          white-space: nowrap;
          letter-spacing: normal;
          text-transform: none;
          cursor: pointer;
          border-radius: var(--brand-radius-pill, 9999px);
          transition: background-color 0.15s, border-color 0.15s, color 0.15s;
          background: transparent;
          border: 1px solid var(--color-primary);
          color: var(--color-primary);
        }
        .cookie-btn:hover {
          background: var(--color-surface-container-low);
        }
        .cookie-btn:focus-visible,
        .cookie-switch input:focus-visible + .cookie-switch-track {
          outline: 2px solid var(--color-primary);
          outline-offset: 2px;
        }
        .cookie-cats {
          list-style: none;
          margin: 8px 0 0;
          padding: 0;
          display: grid;
          gap: 6px;
        }
        .cookie-cat {
          display: grid;
          grid-template-columns: 1fr auto;
          gap: 2px 10px;
          align-items: center;
          padding: 6px 8px;
          border: 1px solid var(--color-outline);
          border-radius: var(--brand-radius-md, 0.5rem);
        }
        .cookie-cat-title {
          font-family: var(--font-body-sm);
          font-size: 12px;
          font-weight: 600;
          color: var(--color-on-surface);
        }
        .cookie-cat-desc {
          grid-column: 1 / -1;
          margin: 0;
          font-family: var(--font-body-sm);
          font-size: 11px;
          line-height: 1.35;
          color: var(--color-on-surface-variant);
        }
        .cookie-switch {
          position: relative;
          display: inline-flex;
          align-items: center;
          gap: 6px;
          cursor: pointer;
          font-family: var(--font-body-sm);
          font-size: 11px;
          color: var(--color-on-surface-variant);
        }
        .cookie-switch input {
          position: absolute;
          opacity: 0;
          width: 1px;
          height: 1px;
        }
        .cookie-switch-track {
          width: 34px;
          height: 20px;
          border-radius: 9999px;
          background: var(--color-outline);
          position: relative;
          transition: background-color 0.15s;
        }
        .cookie-switch-track::after {
          content: '';
          position: absolute;
          top: 2px;
          left: 2px;
          width: 16px;
          height: 16px;
          border-radius: 50%;
          background: var(--color-surface);
          transition: transform 0.15s;
        }
        .cookie-switch input:checked + .cookie-switch-track {
          background: var(--color-primary);
        }
        .cookie-switch input:checked + .cookie-switch-track::after {
          transform: translateX(14px);
        }
        .cookie-switch input:disabled + .cookie-switch-track {
          opacity: 0.6;
        }
        @media (min-width: 1024px) {
          .cookie-banner {
            right: 24px;
            left: auto;
            bottom: calc(24px + var(--cookie-banner-lift, 0px));
            width: 380px;
            padding: 12px 14px;
          }
          .cookie-copy { font-size: 13px; }
          .cookie-kicker { font-size: 11px; }
          .cookie-btn { font-size: 13px; }
        }
        @media (max-width: 24.375rem) {
          .cookie-copy { font-size: 12px; }
          .cookie-btn { font-size: 13px; padding: 6px 6px; }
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
        aria-labelledby={titleId}
        data-cookie-consent={mode}
      >
        <p className="cookie-kicker" id={titleId}>
          {mode === 'preferences' ? 'Çerez tercihleri' : 'Çerez tercihi'}
        </p>
        <p className="cookie-copy">
          Zorunlu çerezler site için gereklidir. Analiz ve reklam ölçümü yalnızca izin verirseniz çalışır.{' '}
          <Link href="/cerez-politikasi">Çerez politikası</Link>
          {' · '}
          <Link href="/kvkk-aydinlatma">KVKK</Link>
        </p>

        {mode === 'preferences' ? (
          <ul className="cookie-cats">
            <li className="cookie-cat">
              <span className="cookie-cat-title">Zorunlu</span>
              <label className="cookie-switch">
                <input type="checkbox" role="switch" checked disabled aria-label="Zorunlu çerezler her zaman açık" />
                <span className="cookie-switch-track" aria-hidden="true" />
              </label>
              <p className="cookie-cat-desc">Sepet, oturum, güvenlik ve bu tercihin kaydı. Kapatılamaz.</p>
            </li>
            <li className="cookie-cat">
              <span className="cookie-cat-title">Analiz</span>
              <label className="cookie-switch">
                <input
                  type="checkbox"
                  role="switch"
                  name="analytics"
                  checked={analytics}
                  onChange={(e) => setAnalytics(e.target.checked)}
                  aria-label="Analiz çerezleri"
                  data-cookie-autofocus
                />
                <span className="cookie-switch-track" aria-hidden="true" />
              </label>
              <p className="cookie-cat-desc">Çerezsiz, anonim ziyaret istatistiği (Plausible) ve site içi tıklama sayımı.</p>
            </li>
            <li className="cookie-cat">
              <span className="cookie-cat-title">Pazarlama</span>
              <label className="cookie-switch">
                <input
                  type="checkbox"
                  role="switch"
                  name="marketing"
                  checked={marketing}
                  onChange={(e) => setMarketing(e.target.checked)}
                  aria-label="Pazarlama çerezleri"
                />
                <span className="cookie-switch-track" aria-hidden="true" />
              </label>
              <p className="cookie-cat-desc">
                Meta (Facebook/Instagram) reklam ölçümü: Meta Pixel, _fbp/_fbc çerezleri ve satın alma bildirimi.
                Meta, ABD dahil yurt dışındaki sunucularda işler.
              </p>
            </li>
          </ul>
        ) : null}

        <div className="cookie-actions">
          <button
            type="button"
            onClick={rejectAll}
            className="cookie-btn"
            data-cookie-action="reject"
            {...(mode === 'banner' ? { 'data-cookie-autofocus': true } : {})}
          >
            Tümünü reddet
          </button>
          {mode === 'preferences' ? (
            <button type="button" onClick={saveSelection} className="cookie-btn" data-cookie-action="save">
              Seçimi kaydet
            </button>
          ) : (
            <button type="button" onClick={openPreferences} className="cookie-btn" data-cookie-action="manage">
              Tercihleri yönet
            </button>
          )}
          <button type="button" onClick={acceptAll} className="cookie-btn" data-cookie-action="accept">
            Tümünü kabul et
          </button>
        </div>
      </div>
    </>
  )
}
