import type { Metadata } from 'next'
import Header from '@/components/Header'
import Footer from '@/components/Footer'
import BrandUiPageRoot from '@/components/BrandUiPageRoot'
import { ShellPrimaryLink, ShellSecondaryLink } from '@/components/shell/shell-ui'

export const metadata: Metadata = {
  title: 'Sayfa Bulunamadı',
  robots: { index: false, follow: false },
}

export default function NotFound() {
  return (
    <>
      <Header />
      <BrandUiPageRoot>
        <main className="min-h-[70vh] bg-surface">
          <div className="px-margin mx-auto flex max-w-xl flex-col items-center justify-center py-[clamp(4rem,12vw,7rem)] text-center">
            <p className="font-body-sm text-[11px] uppercase tracking-[0.14em] text-honey-amber-text">404</p>
            <h1 className="mt-4 font-headline-lg text-headline-lg font-normal leading-snug text-on-surface">
              Aradığınız sayfa <span className="italic text-on-surface-variant">bulunamadı.</span>
            </h1>
            <p className="mt-4 max-w-md font-body-md text-body-md text-on-surface-variant">
              Bağlantı eski olabilir ya da sayfa taşınmış olabilir. Aşağıdan devam edebilirsiniz.
            </p>

            <div className="mt-8 flex flex-wrap items-center justify-center gap-3">
              <ShellPrimaryLink href="/">Ana sayfaya dön</ShellPrimaryLink>
              <ShellSecondaryLink href="/koleksiyon">Balları keşfet</ShellSecondaryLink>
            </div>
          </div>
        </main>
      </BrandUiPageRoot>
      <Footer />
    </>
  )
}
