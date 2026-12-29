'use client'

import { useEffect } from 'react'
import { useSearchParams } from 'next/navigation'

/** Ekran görüntüsü için ?theme=light — localStorage'ı ezmiyor, yalnız DOM. */
export function ProposalThemeBoot() {
  const sp = useSearchParams()
  const theme = sp.get('theme')

  useEffect(() => {
    if (theme === 'light') {
      document.documentElement.setAttribute('data-admin-theme', 'light')
      const shell = document.querySelector('.admin-shell')
      if (shell) shell.setAttribute('data-admin-theme', 'light')
    }
  }, [theme])

  return null
}