'use client'

import { useEffect, useState } from 'react'
import { persistAdminTheme, readAdminTheme, type AdminTheme } from '@/lib/admin-theme'

function IconSun() {
  return (
    <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
      <circle cx="12" cy="12" r="4" />
      <path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4" />
    </svg>
  )
}

function IconMoon() {
  return (
    <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
      <path d="M20 14.5A8 8 0 0 1 9.5 4a8 8 0 1 0 10.5 10.5z" />
    </svg>
  )
}

export function ThemeSwitcher({ compact = false }: { compact?: boolean }) {
  const [theme, setTheme] = useState<AdminTheme>('dark')

  useEffect(() => {
    const current = readAdminTheme()
    setTheme(current)
    persistAdminTheme(current)
    const onChange = (event: Event) => {
      const next = (event as CustomEvent<AdminTheme>).detail
      if (next === 'light' || next === 'dark') setTheme(next)
    }
    window.addEventListener('drs-admin-theme', onChange)
    return () => window.removeEventListener('drs-admin-theme', onChange)
  }, [])

  function choose(next: AdminTheme) {
    setTheme(next)
    persistAdminTheme(next)
  }

  return (
    <div className="pn-theme-switch" role="group" aria-label="Görünüm teması">
      <button
        type="button"
        className={theme === 'light' ? 'is-on' : undefined}
        aria-pressed={theme === 'light'}
        onClick={() => choose('light')}
      >
        <IconSun />
        {compact ? null : 'Açık'}
      </button>
      <button
        type="button"
        className={theme === 'dark' ? 'is-on' : undefined}
        aria-pressed={theme === 'dark'}
        onClick={() => choose('dark')}
      >
        <IconMoon />
        {compact ? null : 'Koyu'}
      </button>
    </div>
  )
}
