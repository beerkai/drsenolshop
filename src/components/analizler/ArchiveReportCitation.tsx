import { Link } from '@/i18n/navigation'
import {
  archiveCitation,
  archiveReportForProductSlug,
  type AnalysisLocale,
} from '@/lib/published-analysis-reports'

interface Props {
  slug: string
  locale?: AnalysisLocale
  className?: string
  linkClassName?: string
}

/** Ürün sayfası: tür, tarih, rapor no ve parti bağı yoksa arşiv uyarısı. */
export default function ArchiveReportCitation({
  slug,
  locale = 'tr',
  className,
  linkClassName,
}: Props) {
  const report = archiveReportForProductSlug(slug)
  if (!report) return null
  const cite = archiveCitation(report, locale)

  return (
    <p className={className}>
      <span>{cite.identity}</span>
      {cite.note ? (
        <>
          <br />
          <span>{cite.note}</span>
        </>
      ) : null}
      <br />
      <Link href="/analizler" className={linkClassName}>
        {cite.link}
      </Link>
    </p>
  )
}
