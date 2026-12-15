'use client'

import { Link } from '@/i18n/navigation'
import { useEffect } from 'react'
import { shellBtnPrimary, shellBtnSecondary } from '@/components/shell/shell-ui'

export default function Error({
  error,
  reset,
}: {
  error: Error & { digest?: string }
  reset: () => void
}) {
  useEffect(() => {
    console.error('[app error]', error.message, error)
  }, [error])

  return (
    <main className="flex min-h-screen items-center justify-center bg-surface px-margin py-16 text-on-surface">
      <div className="max-w-lg text-center">
        <p className="font-body-sm text-[11px] uppercase tracking-[0.14em] text-honey-amber-text">
          Beklenmedik bir sorun
        </p>
        <h1 className="mt-4 font-headline-lg text-headline-lg font-normal leading-snug text-on-surface">
          Bir şeyler{' '}
          <span className="italic text-on-surface-variant">ters gitti.</span>
        </h1>
        <p className="mt-4 font-body-md text-body-md text-on-surface-variant">
          Sayfa yüklenirken hata oluştu. Tekrar deneyin; sorun sürerse bizimle iletişime geçin.
        </p>

        {error.message ? (
          <p className="mt-4 font-body-sm text-body-sm text-on-surface-variant">{error.message}</p>
        ) : null}

        {error.digest ? (
          <p className="mt-2 font-body-sm text-body-sm text-on-surface-variant">Referans: {error.digest}</p>
        ) : null}

        <div className="mt-8 flex flex-wrap items-center justify-center gap-3">
          <button type="button" onClick={reset} className={shellBtnPrimary}>
            Tekrar dene
          </button>
          <Link href="/" className={shellBtnSecondary}>
            Ana sayfaya dön
          </Link>
        </div>
      </div>
    </main>
  )
}