'use client'

import { useEffect } from 'react'

const ROOT_VAR = '--header-h'

/** Sabit header gerçek yüksekliğini ölçer; spacer ve sticky offset ile eşler. */
export default function StorefrontHeaderHeight({ targetId }: { targetId: string }) {
  useEffect(() => {
    const el = document.getElementById(targetId)
    if (!el) return

    const apply = () => {
      document.documentElement.style.setProperty(ROOT_VAR, `${el.getBoundingClientRect().height}px`)
    }

    apply()
    const ro = new ResizeObserver(apply)
    ro.observe(el)
    window.addEventListener('resize', apply)

    return () => {
      ro.disconnect()
      window.removeEventListener('resize', apply)
    }
  }, [targetId])

  return null
}