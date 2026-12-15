'use client'

import { captureException } from '@/lib/sentry-stub'
import { useEffect } from 'react'
import './globals.css'

export default function GlobalError({
  error,
  reset,
}: {
  error: Error & { digest?: string }
  reset: () => void
}) {
  useEffect(() => {
    captureException(error)
  }, [error])

  return (
    <html lang="tr">
      <body className="m-0 min-h-screen bg-surface font-body-md text-on-surface antialiased">
        <main className="flex min-h-screen flex-col items-center justify-center px-margin py-16 text-center">
          <p className="font-body-sm text-[11px] uppercase tracking-[0.14em] text-honey-amber-text">
            Beklenmedik bir sorun
          </p>
          <h1 className="mt-4 max-w-lg font-headline-lg text-headline-lg font-normal leading-snug">
            Bir şeyler{' '}
            <span className="italic text-on-surface-variant">ters gitti.</span>
          </h1>
          <p className="mt-4 max-w-md font-body-md text-body-md text-on-surface-variant">
            Üzgünüz, sayfayı yüklerken bir sorun yaşadık. Lütfen tekrar deneyin veya ana sayfaya dönün.
          </p>
          <div className="mt-8 flex flex-wrap justify-center gap-3">
            <button
              type="button"
              onClick={() => reset()}
              className="inline-flex min-h-11 items-center justify-center rounded-full bg-primary px-6 py-2.5 font-body-md text-body-md text-on-primary transition-colors hover:bg-primary-hover focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary"
            >
              Tekrar dene
            </button>
            <a
              href="/"
              className="inline-flex min-h-11 items-center justify-center rounded-full border border-hairline-light bg-surface px-6 py-2.5 font-body-md text-body-md text-primary no-underline transition-colors hover:bg-surface-container-low focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary"
            >
              Ana sayfaya dön
            </a>
          </div>
          {error.digest ? (
            <p className="mt-8 font-body-sm text-body-sm text-outline">Referans: {error.digest}</p>
          ) : null}
        </main>
      </body>
    </html>
  )
}