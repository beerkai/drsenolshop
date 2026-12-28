// Kök not-found — geçersiz locale için bağımsız <html>/<body>
import Link from 'next/link'
import { appFontClassName } from '@/lib/fonts/app-fonts'
import './globals.css'

export default function RootNotFound() {
  return (
    <html lang="tr" data-brand="drsenol" className={appFontClassName}>
      <body className="brand-ui m-0 min-h-screen bg-surface font-body-md text-on-surface antialiased">
        <main className="flex min-h-screen flex-col items-center justify-center px-margin py-16 text-center">
          <p className="font-body-sm text-[11px] uppercase tracking-[0.14em] text-honey-amber-text">404</p>
          <h1 className="mt-4 max-w-lg font-headline-lg text-headline-lg font-normal leading-snug">
            Aradığınız sayfa{' '}
            <span className="italic text-on-surface-variant">bulunamadı.</span>
          </h1>
          <p className="mt-4 max-w-md font-body-md text-body-md text-on-surface-variant">
            Bağlantı eski olabilir ya da adres yanlış yazılmış olabilir.
          </p>
          <div className="mt-8 flex flex-wrap justify-center gap-3">
            <Link
              href="/"
              className="inline-flex min-h-11 items-center justify-center rounded-full bg-primary px-6 py-2.5 font-body-md text-body-md text-on-primary transition-colors hover:bg-primary-hover focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary"
            >
              Ana sayfaya dön
            </Link>
            <Link
              href="/koleksiyon"
              className="inline-flex min-h-11 items-center justify-center rounded-full border border-hairline-light bg-surface px-6 py-2.5 font-body-md text-body-md text-primary transition-colors hover:bg-surface-container-low focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary"
            >
              Balları keşfet
            </Link>
          </div>
        </main>
      </body>
    </html>
  )
}
