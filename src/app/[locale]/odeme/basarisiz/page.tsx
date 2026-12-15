import type { Metadata } from 'next'
import Header from '@/components/Header'
import Footer from '@/components/Footer'
import { Link } from '@/i18n/navigation'

export const metadata: Metadata = {
  title: 'Ödeme Başarısız',
  robots: { index: false, follow: false },
}

export const dynamic = 'force-dynamic'

type SP = Promise<{ no?: string; oid?: string; reason?: string }>

export default async function OdemeBasarisizPage({ searchParams }: { searchParams: SP }) {
  const { reason, no, oid } = await searchParams
  const orderNumber = no?.trim() || oid?.trim()

  return (
    <>
      <Header />
      <main className="brand-ui flex min-h-[70vh] items-center justify-center bg-surface px-margin py-[clamp(32px,8vw,96px)]">
        <div className="max-w-[600px] text-center">
          <div
            className="mx-auto mb-8 flex h-[72px] w-[72px] items-center justify-center rounded-full border border-outline bg-surface-container-low"
            style={{
              backgroundColor: 'color-mix(in srgb, var(--color-alert-soft) 10%, var(--color-surface-container-low))',
              borderColor: 'color-mix(in srgb, var(--color-alert-soft) 35%, var(--color-outline))',
            }}
          >
            <svg
              width="36"
              height="36"
              viewBox="0 0 24 24"
              fill="none"
              stroke="var(--color-alert-soft)"
              strokeWidth="2"
              aria-hidden
            >
              <line x1="18" y1="6" x2="6" y2="18" />
              <line x1="6" y1="6" x2="18" y2="18" />
            </svg>
          </div>

          <p
            className="mb-4 font-nav-caps text-nav-caps uppercase tracking-[0.2em]"
            style={{ color: 'var(--color-alert-soft)' }}
          >
            Ödeme başarısız
          </p>

          <h1 className="font-headline-lg text-headline-lg font-medium leading-tight text-on-surface">
            Ödeme tamamlanamadı.
          </h1>

          <p className="mt-6 font-body-md text-body-md leading-relaxed text-on-surface-variant">
            {reason ||
              'Lütfen kart bilgilerinizi kontrol edip tekrar deneyin. Sorun devam ederse bankanızla iletişime geçmeniz gerekebilir.'}
          </p>

          <div className="mt-8 flex flex-wrap justify-center gap-3">
            {orderNumber ? (
              <Link
                href={`/odeme/paytr/${orderNumber}`}
                className="inline-block rounded-brand-pill bg-primary px-8 py-4 font-nav-caps text-nav-caps uppercase tracking-[0.18em] text-on-primary no-underline"
              >
                Tekrar dene
              </Link>
            ) : (
              <Link
                href="/odeme"
                className="inline-block rounded-brand-pill bg-primary px-8 py-4 font-nav-caps text-nav-caps uppercase tracking-[0.18em] text-on-primary no-underline"
              >
                Ödemeye dön
              </Link>
            )}
            <Link
              href="/iletisim"
              className="inline-block rounded-brand-pill border border-outline px-8 py-4 font-nav-caps text-nav-caps uppercase tracking-[0.18em] text-on-surface no-underline"
            >
              Bize ulaşın
            </Link>
          </div>
        </div>
      </main>
      <Footer />
    </>
  )
}