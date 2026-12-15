import { Link } from '@/i18n/navigation'
import type { Metadata } from 'next'
import Header from '@/components/Header'
import Footer from '@/components/Footer'
import BrandUiPageRoot from '@/components/BrandUiPageRoot'

export const metadata: Metadata = {
  title: 'Sayfa Bulunamadı',
  robots: { index: false, follow: false },
}

export default function NotFound() {
  return (
    <>
      <Header />
      <BrandUiPageRoot>
        <main className="relative flex min-h-[70vh] w-full items-center overflow-hidden bg-surface">
          <div aria-hidden className="pointer-events-none absolute inset-0">
            <div
              className="absolute -left-[10%] -top-[20%] h-[600px] w-[600px] rounded-full"
              style={{
                background: 'radial-gradient(circle, var(--brand-color-surface-muted) 0%, transparent 60%)',
              }}
            />
            <div
              className="absolute -bottom-[30%] -right-[15%] h-[800px] w-[800px] rounded-full"
              style={{
                background: 'radial-gradient(circle, rgb(180 123 68 / 0.08) 0%, transparent 70%)',
              }}
            />
          </div>

          <div
            className="relative z-10 mx-auto max-w-[720px] px-margin text-center"
            style={{
              paddingTop: 'clamp(60px, 10vw, 120px)',
              paddingBottom: 'clamp(60px, 10vw, 120px)',
            }}
          >
            <p className="static-kicker mb-space-lg" lang="en">
              LOT NO. 404 · NOT FOUND
            </p>

            <p
              className="font-headline-lg text-[clamp(7.5rem,25vw,15rem)] font-normal italic leading-[0.9] tracking-[-0.02em] text-secondary opacity-90"
              aria-hidden
            >
              404
            </p>

            <div className="mx-auto mb-space-xl mt-space-sm h-px w-[60px] bg-on-surface" />

            <h1 className="font-headline-lg text-headline-lg font-medium leading-tight tracking-[-0.015em] text-on-surface">
              Aradığın kavanozu <span className="static-title-accent">bulamadık.</span>
            </h1>

            <p className="mx-auto mb-space-xl mt-space-md max-w-[520px] font-body-lg text-body-lg leading-relaxed text-on-surface-variant">
              Bu sayfa kovandan henüz çıkmamış olabilir, ya da farklı bir rafa kaldırılmış. Aşağıdaki rotaları
              öneririz.
            </p>

            <div className="flex flex-wrap justify-center gap-space-sm">
              <Link href="/" className="static-btn-primary">
                Anasayfa
                <span aria-hidden>→</span>
              </Link>
              <Link href="/koleksiyon" className="static-btn-secondary">
                Koleksiyonu Keşfet
              </Link>
            </div>

            <p className="static-meta mt-space-xl text-on-surface-variant" lang="en">
              EST. 1985 · SAITABAT, BURSA
            </p>
          </div>
        </main>
      </BrandUiPageRoot>
      <Footer />
    </>
  )
}