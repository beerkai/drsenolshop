'use client'

import { useEffect, useId, useState } from 'react'
import { createPortal } from 'react-dom'

interface Props {
  open: boolean
  onClose: () => void
  title: string
  children: React.ReactNode
  footer?: React.ReactNode
  ariaLabel?: string
}

/** Mobil alt sayfa (V3) — portal, yüksek z-index, gövde scroll kilidi */
export function AdminBottomSheet({ open, onClose, title, children, footer, ariaLabel }: Props) {
  const [mounted, setMounted] = useState(false)
  const titleId = useId()

  useEffect(() => {
    setMounted(true)
  }, [])

  useEffect(() => {
    if (!open) return
    const prev = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose()
    }
    window.addEventListener('keydown', onKey)
    return () => {
      document.body.style.overflow = prev
      window.removeEventListener('keydown', onKey)
    }
  }, [open, onClose])

  if (!mounted || !open) return null

  return createPortal(
    <>
      <div className="ad-sheet-backdrop" onClick={onClose} aria-hidden />
      <section
        role="dialog"
        aria-labelledby={titleId}
        aria-label={ariaLabel ?? title}
        className="ad-bottom-sheet"
      >
        <div className="ad-bottom-sheet__grab" aria-hidden />
        <header className="ad-bottom-sheet__head">
          <h2 id={titleId} className="ad-bottom-sheet__title pn-display">
            {title}
          </h2>
          <button type="button" onClick={onClose} aria-label="Kapat" className="ad-bottom-sheet__close pn-icon-btn">
            ✕
          </button>
        </header>
        <div className="ad-bottom-sheet__body">{children}</div>
        {footer ? <footer className="ad-bottom-sheet__foot">{footer}</footer> : null}
      </section>
    </>,
    document.body,
  )
}