import type { Metadata } from 'next'
import AnalysisReportGrid from '@/components/analizler/AnalysisReportGrid'
import PublishedAnalysisReports from '@/components/analizler/PublishedAnalysisReports'
import { getLocale } from '@/lib/i18n/locale'
import StaticPageLayout from '@/components/StaticPageLayout'
import { getAnalysisReports } from '@/lib/analysis-reports'
import { withCanonical } from '@/lib/seo'
export const revalidate = 3600
export const dynamic = 'force-static'

export const metadata: Metadata = withCanonical('/analizler', {
  title: 'Analizler',
  description: 'Nanolab Akademi (TÜRKAK AB-0876-T) tarafından hazırlanan çiçek, kestane ve çam balı analiz raporları (2021).',
})

export default async function AnalizlerPage() {
  const [slots, locale] = await Promise.all([getAnalysisReports(), getLocale()])
  const visible = slots.filter((slot) => slot.published && slot.pdfPath)

  return (
    <StaticPageLayout
      title="Nanolab Akademi analiz raporları"
      intro="Nanolab Akademi (TÜRKAK AB-0876-T) · 10.06.2021 — çiçek, kestane ve çam balı besin değeri raporları."
      breadcrumbs={[{ label: 'Analizler' }]}
    >
      <PublishedAnalysisReports locale={locale} />
      {visible.length > 0 ? <AnalysisReportGrid slots={visible} /> : null}
    </StaticPageLayout>
  )
}
