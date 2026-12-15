'use client'

import { useState } from 'react'
import { useRouter } from '@/i18n/navigation'

export default function LogoutButton() {
  const router = useRouter()
  const [loading, setLoading] = useState(false)

  async function handleLogout() {
    if (loading) return
    setLoading(true)
    try {
      await fetch('/api/auth/customer/logout', { method: 'POST' })
      router.push('/')
      router.refresh()
    } catch {
      setLoading(false)
    }
  }

  return (
    <button
      type="button"
      onClick={handleLogout}
      disabled={loading}
      className="inline-flex min-h-11 items-center rounded-brand-pill border border-outline px-[18px] py-2.5 font-nav-caps text-nav-caps uppercase tracking-[0.16em] text-on-surface-variant transition-colors hover:border-primary hover:text-on-surface disabled:cursor-wait disabled:opacity-60"
    >
      {loading ? 'Çıkış…' : 'Çıkış Yap'}
    </button>
  )
}