'use client'

import { type RefObject, useLayoutEffect, useState } from 'react'

export type FloatingPlacement = 'below' | 'above' | 'sheet'

export type FloatingStyle = {
  position: 'fixed'
  top?: number
  left: number
  width: number
  maxHeight: number
  bottom?: number
  right?: number
  placement: FloatingPlacement
}

const PAD = 8
const GAP = 6

export function useFloatingPanel(
  open: boolean,
  anchorRef: RefObject<HTMLElement | null>,
  options?: { estimatedHeight?: number; minWidth?: number; maxWidth?: number; sheetBelowVp?: number }
): FloatingStyle | null {
  const estimatedHeight = options?.estimatedHeight ?? 280
  const minWidth = options?.minWidth ?? 160
  const maxWidth = options?.maxWidth ?? 320
  const sheetBelowVp = options?.sheetBelowVp ?? 520

  const [style, setStyle] = useState<FloatingStyle | null>(null)

  useLayoutEffect(() => {
    if (!open) {
      setStyle(null)
      return
    }

    function update() {
      const el = anchorRef.current
      if (!el) return
      const a = el.getBoundingClientRect()
      const vw = window.innerWidth
      const vh = window.innerHeight

      if (vw <= sheetBelowVp) {
        const width = vw - PAD * 2
        const maxH = Math.min(estimatedHeight, Math.floor(vh * 0.55))
        setStyle({
          position: 'fixed',
          left: PAD,
          right: PAD,
          bottom: PAD,
          width,
          maxHeight: maxH,
          placement: 'sheet',
        })
        return
      }

      const width = Math.min(Math.max(a.width, minWidth), maxWidth, vw - PAD * 2)
      let left = a.left
      if (left + width > vw - PAD) left = vw - PAD - width
      if (left < PAD) left = PAD

      const spaceBelow = vh - a.bottom - GAP - PAD
      const spaceAbove = a.top - GAP - PAD
      const preferBelow = spaceBelow >= 160 || spaceBelow >= spaceAbove

      if (preferBelow) {
        setStyle({
          position: 'fixed',
          top: Math.round(a.bottom + GAP),
          left: Math.round(left),
          width: Math.round(width),
          maxHeight: Math.min(estimatedHeight, Math.max(120, spaceBelow)),
          placement: 'below',
        })
      } else {
        const maxH = Math.min(estimatedHeight, Math.max(120, spaceAbove))
        const top = Math.max(PAD, a.top - GAP - maxH)
        setStyle({
          position: 'fixed',
          top: Math.round(top),
          left: Math.round(left),
          width: Math.round(width),
          maxHeight: maxH,
          placement: 'above',
        })
      }
    }

    update()
    window.addEventListener('resize', update)
    window.addEventListener('scroll', update, true)
    return () => {
      window.removeEventListener('resize', update)
      window.removeEventListener('scroll', update, true)
    }
  }, [open, anchorRef, estimatedHeight, minWidth, maxWidth, sheetBelowVp])

  return style
}