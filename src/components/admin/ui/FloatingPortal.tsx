'use client'

import { createPortal } from 'react-dom'
import type { ReactNode, RefObject } from 'react'
import { useFloatingPanel } from './useFloatingPanel'

type Props = {
  open: boolean
  anchorRef: RefObject<HTMLElement | null>
  children: ReactNode
  className?: string
  panelRef?: RefObject<HTMLDivElement | null>
  estimatedHeight?: number
  minWidth?: number
  maxWidth?: number
  sheetBelowVp?: number
}

export function FloatingPortal({
  open,
  anchorRef,
  children,
  className,
  panelRef,
  estimatedHeight,
  minWidth,
  maxWidth,
  sheetBelowVp,
}: Props) {
  const floating = useFloatingPanel(open, anchorRef, {
    estimatedHeight,
    minWidth,
    maxWidth,
    sheetBelowVp,
  })

  if (!open || !floating || typeof document === 'undefined') return null

  const style: React.CSSProperties =
    floating.placement === 'sheet'
      ? {
          position: 'fixed',
          left: floating.left,
          right: floating.right,
          bottom: floating.bottom,
          width: floating.width,
          maxHeight: floating.maxHeight,
          zIndex: 250,
        }
      : {
          position: 'fixed',
          top: floating.top,
          left: floating.left,
          width: floating.width,
          maxHeight: floating.maxHeight,
          zIndex: 250,
          overflow: 'auto',
        }

  const layerClass = [
    className?.includes('ed-floating-layer') ? 'ed-floating-layer' : 'pn-floating-layer',
    className ?? '',
  ]
    .filter(Boolean)
    .join(' ')

  const showBackdrop = floating.placement === 'sheet'

  return createPortal(
    <>
      {showBackdrop ? (
        <button type="button" className="pn-floating-backdrop" tabIndex={-1} aria-label="Kapat" />
      ) : null}
      <div ref={panelRef} className={layerClass} style={style}>
        {children}
      </div>
    </>,
    document.body
  )
}