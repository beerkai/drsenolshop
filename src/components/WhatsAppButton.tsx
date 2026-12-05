'use client'

import { useEffect, useState } from 'react'
import { SITE_WHATSAPP_DISPLAY, SITE_WHATSAPP_URL } from '@/lib/site-contact'

/** Masaüstü kısayol. Hero yazısının üstüne binmesin diye kaydırmadan sonra görünür. */
export default function WhatsAppButton() {
  const [visible, setVisible] = useState(false)

  useEffect(() => {
    const onScroll = () => setVisible(window.scrollY > 520)
    onScroll()
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => window.removeEventListener('scroll', onScroll)
  }, [])

  if (!visible) return null

  return (
    <a href={SITE_WHATSAPP_URL} target="_blank" rel="noopener noreferrer" className="wa-float" lang="en">
      WhatsApp
      <span className="wa-float-num">{SITE_WHATSAPP_DISPLAY}</span>
    </a>
  )
}
