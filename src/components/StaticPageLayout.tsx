// ═══════════════════════════════════════════════════════════════
// Statik / yasal sayfa iskeleti — Dr. Şenol brand-ui
// ─ Source Serif 4 başlık, DM Sans gövde, sıcak kağıt zemin
// ─ Okuma kolonu ~760px
//
// 14+ statik sayfa bu iskeleti kullanır.
// ═══════════════════════════════════════════════════════════════

import type { ReactNode } from 'react'
import { Link } from '@/i18n/navigation'
import Header from '@/components/Header'
import Footer from '@/components/Footer'
import BrandUiPageRoot from '@/components/BrandUiPageRoot'
import { breadcrumbLd, toJsonLdScript } from '@/lib/jsonld'

export interface StaticBreadcrumbItem {
  label: string
  href?: string
}

interface StaticPageLayoutProps {
  eyebrow?: string
  title: string
  titleAccent?: string
  /** Erişilebilirlik: tablo/liste aria-labelledby için */
  titleId?: string
  intro?: string
  /** Giriş paragrafının hemen altı, başlık kolonu (max 760px) içinde */
  introAfter?: ReactNode
  breadcrumbs?: StaticBreadcrumbItem[]
  /** Sayfa başlığının üstüne basılan opsiyonel bant */
  topNotice?: ReactNode
  /** Okuma kolonunun dışında, tam genişlikte alt bant */
  below?: ReactNode
  children: ReactNode
}

export default function StaticPageLayout({
  eyebrow,
  title,
  titleAccent,
  titleId,
  intro,
  introAfter,
  breadcrumbs,
  topNotice,
  below,
  children,
}: StaticPageLayoutProps) {
  const crumbItems = breadcrumbs?.length
    ? [{ label: 'Anasayfa', href: '/' }, ...breadcrumbs]
    : null

  return (
    <>
      {crumbItems ? (
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: toJsonLdScript(breadcrumbLd(crumbItems)) }}
        />
      ) : null}
      <Header />

      <BrandUiPageRoot>
        <main className="min-h-screen w-full bg-surface">
          {topNotice ? <div className="w-full">{topNotice}</div> : null}

          {breadcrumbs && breadcrumbs.length > 0 ? (
            <div className="w-full border-b border-hairline-light bg-surface-container-low">
              <nav
                aria-label="Breadcrumb"
                className="ed-section-inner flex flex-wrap items-center gap-space-xs py-space-sm font-editorial-caption text-editorial-caption uppercase tracking-[0.14em] text-on-surface-variant"
              >
                <Link href="/" className="transition-colors hover:text-on-surface">
                  Anasayfa
                </Link>
                {breadcrumbs.map((b, i) => (
                  <span key={`${b.label}-${i}`} className="flex items-center gap-space-xs">
                    <span aria-hidden>/</span>
                    {b.href ? (
                      <Link href={b.href} className="transition-colors hover:text-on-surface">
                        {b.label}
                      </Link>
                    ) : (
                      <span className="font-medium text-on-surface">{b.label}</span>
                    )}
                  </span>
                ))}
              </nav>
            </div>
          ) : null}

          <header className="w-full border-b border-hairline-light ed-section-y">
            <div className="ed-section-inner">
              <div className="mx-auto max-w-[760px]">
                {eyebrow ? (
                  <span className="static-eyebrow mb-space-sm block font-nav-caps text-nav-caps uppercase tracking-[0.2em]" lang="tr">
                    {eyebrow}
                  </span>
                ) : null}

                <h1
                  {...(titleId ? { id: titleId } : {})}
                  className="font-headline-lg text-headline-lg font-normal tracking-[-0.02em] text-on-surface"
                >
                  {title}
                  {titleAccent ? (
                    <>
                      {' '}
                      <span className="text-on-surface">{titleAccent}</span>
                    </>
                  ) : null}
                </h1>

                {intro ? (
                  <p className="mt-space-md font-body-lg text-body-lg font-normal leading-relaxed text-on-surface-variant">
                    {intro}
                  </p>
                ) : null}
                {introAfter}
              </div>
            </div>
          </header>

          <div className="ed-section-inner ed-section-y">
            <div className="mx-auto max-w-[760px]">{children}</div>
          </div>

          {below}
        </main>
      </BrandUiPageRoot>

      <Footer />
    </>
  )
}