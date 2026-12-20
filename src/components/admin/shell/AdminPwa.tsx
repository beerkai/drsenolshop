'use client'

import { useEffect, useState } from 'react'

interface BeforeInstallPromptEvent extends Event {
  prompt: () => Promise<void>
  userChoice: Promise<{ outcome: 'accepted' | 'dismissed' }>
}

function isIos(): boolean {
  if (typeof navigator === 'undefined') return false
  return /iPhone|iPad|iPod/i.test(navigator.userAgent)
}

function isStandalone(): boolean {
  if (typeof window === 'undefined') return false
  const mq = window.matchMedia('(display-mode: standalone)')
  return mq.matches || (window.navigator as Navigator & { standalone?: boolean }).standalone === true
}

export function AdminPwa() {
  const [deferred, setDeferred] = useState<BeforeInstallPromptEvent | null>(null)
  const [dismissed, setDismissed] = useState(false)
  const [standalone, setStandalone] = useState(false)
  const [iosHint, setIosHint] = useState(false)
  const [updateReady, setUpdateReady] = useState(false)

  useEffect(() => {
    if (typeof window === 'undefined') return

    setStandalone(isStandalone())
    try {
      setDismissed(localStorage.getItem('admin-pwa-install-dismissed') === '1')
    } catch {
      /* yok say */
    }

    const mq = window.matchMedia('(display-mode: standalone)')
    const onChange = () => setStandalone(isStandalone())
    mq.addEventListener('change', onChange)

    const onBip = (e: Event) => {
      e.preventDefault()
      setDeferred(e as BeforeInstallPromptEvent)
    }
    window.addEventListener('beforeinstallprompt', onBip)

    if (isIos() && !isStandalone()) setIosHint(true)

    if ('serviceWorker' in navigator) {
      navigator.serviceWorker.getRegistration('/admin').then((reg) => {
        if (!reg) return
        if (reg.waiting) setUpdateReady(true)
        reg.addEventListener('updatefound', () => {
          const worker = reg.installing
          worker?.addEventListener('statechange', () => {
            if (worker.state === 'installed' && navigator.serviceWorker.controller) {
              setUpdateReady(true)
            }
          })
        })
      }).catch(() => {})
    }

    return () => {
      mq.removeEventListener('change', onChange)
      window.removeEventListener('beforeinstallprompt', onBip)
    }
  }, [])

  function dismiss() {
    setDismissed(true)
    try {
      localStorage.setItem('admin-pwa-install-dismissed', '1')
    } catch {
      /* yok say */
    }
  }

  async function install() {
    if (!deferred) return
    await deferred.prompt()
    await deferred.userChoice
    setDeferred(null)
  }

  if (updateReady) {
    return (
      <div className="pn-pwa-install" role="status">
        <div className="pn-pwa-install-inner">
          <p style={{ margin: 0, fontSize: '13px', lineHeight: 1.45, color: 'var(--ad-fg)' }}>
            Panelin yeni sürümü hazır.
          </p>
          <button type="button" className="pn-btn pn-btn-primary pn-btn-sm" onClick={() => window.location.reload()}>
            Yenile
          </button>
        </div>
      </div>
    )
  }

  if (standalone || dismissed) return null

  if (deferred) {
    return (
      <div className="pn-pwa-install" role="region" aria-label="Uygulama yükle">
        <div className="pn-pwa-install-inner">
          <div>
            <p className="pn-eyebrow" style={{ margin: '0 0 4px', fontSize: '9px' }} lang="en">
              Install
            </p>
            <p style={{ margin: 0, fontSize: '13px', lineHeight: 1.45, color: 'var(--ad-fg)' }}>
              Yönetim panelini ana ekrana ekleyin — tam ekran, hızlı erişim.
            </p>
          </div>
          <div style={{ display: 'flex', gap: '8px', flexShrink: 0 }}>
            <button type="button" className="pn-btn pn-btn-secondary pn-btn-sm" onClick={dismiss}>
              Sonra
            </button>
            <button type="button" className="pn-btn pn-btn-primary pn-btn-sm" onClick={() => void install()}>
              Yükle
            </button>
          </div>
        </div>
      </div>
    )
  }

  if (!iosHint) return null

  return (
    <div className="pn-pwa-install" role="region" aria-label="Ana ekrana ekle">
      <div className="pn-pwa-install-inner">
        <p style={{ margin: 0, fontSize: '13px', lineHeight: 1.45, color: 'var(--ad-fg)' }}>
          iPhone’da Safari paylaş menüsünden <strong>Ana Ekrana Ekle</strong> ile tam ekran kullanın.
        </p>
        <button type="button" className="pn-btn pn-btn-secondary pn-btn-sm" onClick={dismiss}>
          Tamam
        </button>
      </div>
    </div>
  )
}
