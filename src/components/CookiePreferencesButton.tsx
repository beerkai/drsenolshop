'use client'

import { openConsentPreferences } from '@/lib/cookie-consent-storage'

/** Politika sayfalarından çerez tercih panelini açar. */
export default function CookiePreferencesButton({ label = 'Çerez tercihlerini aç' }: { label?: string }) {
  return (
    <button
      type="button"
      onClick={openConsentPreferences}
      data-cookie-preferences-link
      className="cookie-pref-btn"
      style={{
        minHeight: '2.75rem',
        padding: '8px 18px',
        borderRadius: '9999px',
        border: '1px solid var(--color-primary)',
        background: 'transparent',
        color: 'var(--color-primary)',
        fontFamily: 'var(--font-body-sm)',
        fontSize: '14px',
        cursor: 'pointer',
      }}
    >
      {label}
    </button>
  )
}
