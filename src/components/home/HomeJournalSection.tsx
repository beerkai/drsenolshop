import Image from 'next/image'
import { Link } from '@/i18n/navigation'
import type { EditorialJournalContent } from '@/types/editorial-home'
import PublishedAnalysisReports from '@/components/analizler/PublishedAnalysisReports'
import { ANALYSIS_ARCHIVE_LINK, ANALYSIS_ARCHIVE_LINK_EN } from '@/lib/published-analysis-reports'
import { Container } from '@/components/brand-ui'
import { getLocale } from '@/lib/i18n/locale'

function archiveCtaLabel(href: string, stored: string, locale: 'tr' | 'en'): string {
  const path = href.replace(/\/$/, '')
  const isArchive = path === '/analizler' || path.endsWith('/analizler')
  if (!isArchive) return stored
  return locale === 'en' ? ANALYSIS_ARCHIVE_LINK_EN : ANALYSIS_ARCHIVE_LINK
}

export default async function HomeJournalSection({ content }: { content: EditorialJournalContent }) {
  const locale = await getLocale()
  const localeKey = locale === 'en' ? 'en' : 'tr'
  return (
    <section className="w-full border-y border-[var(--brand-color-outline)] bg-surface-container-low py-12 lg:py-16">
      <Container>
        <div className="grid grid-cols-1 items-center gap-10 lg:grid-cols-12 lg:gap-12">
          <div className="relative lg:col-span-6">
            <div className="relative aspect-[4/5] w-full overflow-hidden radius-brand-lg bg-surface-container">
              <Image
                src="/images/drsenol/petek.webp"
                alt="Altın renkli petek gözlerinin üzerinde bir bal arısı"
                fill
                sizes="(min-width: 1200px) 552px, (min-width: 1024px) calc(50vw - 48px), 100vw"
                className="object-cover object-center"
                loading="lazy"
              />
            </div>
            <div className="absolute -bottom-3 right-0 hidden max-w-[17rem] rounded-brand-lg border border-[var(--brand-color-outline)] bg-surface p-5 shadow-brand-floating sm:block">
              <span className="block font-body-sm text-[0.6875rem] font-medium uppercase tracking-[0.12em] text-accent-eyebrow">
                {content.certificate.title}
              </span>
              <p className="mt-2 font-body-sm text-[0.75rem] leading-[1.55] text-on-surface-variant">
                {content.certificate.body}
              </p>
            </div>
          </div>

          <div className="flex min-w-0 flex-col gap-6 lg:col-span-6 lg:pl-4">
            <MotionBreadcrumb content={content} />
            <h2 className="max-w-xl font-headline-lg text-[clamp(1.75rem,4vw,2.75rem)] leading-[1.15] text-on-surface">
              {content.title}
            </h2>
            <div className="flex max-w-xl flex-col gap-4 font-body-md text-body-md text-on-surface-variant">
              {content.paragraphs.map((p) => (
                <p key={p.slice(0, 24)}>{p}</p>
              ))}
            </div>
            <MotionMetrics content={content} />
            <PublishedAnalysisReports locale={locale} variant="compact" />
            <div className="flex flex-wrap items-center gap-4 pt-2">
              <Link
                href={content.primaryCta.href}
                className="radius-brand-pill inline-flex items-center justify-center bg-primary px-6 py-3.5 font-headline-sm text-headline-sm text-on-primary transition-colors hover:bg-[var(--brand-color-primary-hover)]"
              >
                {archiveCtaLabel(content.primaryCta.href, content.primaryCta.label, localeKey)}
              </Link>
              <Link
                href={content.secondaryCta.href}
                className="font-body-sm text-body-sm text-primary underline decoration-[var(--brand-color-outline)] underline-offset-4 hover:decoration-[var(--brand-color-accent)]"
              >
                {content.secondaryCta.label}
              </Link>
            </div>
          </div>
        </div>
      </Container>
    </section>
  )
}

function MotionBreadcrumb({ content }: { content: EditorialJournalContent }) {
  return (
    <div className="flex flex-wrap items-center gap-2 font-body-sm text-[0.75rem] uppercase tracking-[0.12em] text-on-surface-variant">
      <span>{content.breadcrumb[0]}</span>
      <span className="text-accent" aria-hidden>
        /
      </span>
      <span>{content.breadcrumb[1]}</span>
    </div>
  )
}

function MotionMetrics({ content }: { content: EditorialJournalContent }) {
  return (
    <div className="grid max-w-lg grid-cols-3 gap-4 border-t border-[var(--brand-color-outline)] pt-4">
      {content.metrics.map((m) => (
        <div key={m.label} className="min-w-0 space-y-1">
          <span
            className={`block font-headline-sm text-[1.25rem] leading-none ${
              m.accent ? 'text-accent-eyebrow' : 'text-on-surface'
            }`}
          >
            {m.value}
          </span>
          <span className="block font-body-sm text-[0.6875rem] uppercase tracking-[0.08em] text-on-surface-variant">
            {m.label}
          </span>
        </div>
      ))}
    </div>
  )
}