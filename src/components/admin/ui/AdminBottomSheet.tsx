'use client'

import { useEffect, useId, type ReactNode } from 'react'
import { createPortal } from 'react-dom'

interface Props {
  title: string
  onClose: () => void
  children: ReactNode
  className?: string
  maxHeight?: string
  /** Çekmece (z≈101) üstünde açılması gereken sheet — giden mail önizleme vb. */
  stack?: 'default' | 'overlay-drawer'
}

/** Mobil/admin alt sayfa — portal, scroll kilidi, üst nav’un üstünde */
export function AdminBottomSheet({
  title,
  onClose,
  children,
  className,
  maxHeight,
  stack = 'default',
}: Props) {
  const titleId = useId()

  useEffect(() => {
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
  }, [onClose])

  const overlayClass = stack === 'overlay-drawer' ? 'ad-sheet--overlay-drawer' : ''

  const node = (
    <>
      <div
        className={['ad-sheet-backdrop', overlayClass].filter(Boolean).join(' ')}
        onClick={onClose}
        aria-hidden
      />
      <div
        role="dialog"
        aria-labelledby={titleId}
        className={['ad-sheet', overlayClass, className].filter(Boolean).join(' ')}
        style={maxHeight ? { maxHeight } : undefined}
      >
        <div className="ad-sheet__grab" aria-hidden />
        <div className="ad-sheet__head">
          <h2 id={titleId} className="ad-sheet__title">
            {title}
          </h2>
          <button type="button" className="ad-sheet__close pn-icon-btn" onClick={onClose} aria-label="Kapat">
            ✕
          </button>
        </div>
        <div className="ad-sheet__body">{children}</div>
      </div>
    </>
  )

  if (typeof document === 'undefined') return null
  return createPortal(node, document.body)
}