import type { Metadata } from 'next'
import AnalysisReportGrid from '@/components/analizler/AnalysisReportGrid'
import PublishedAnalysisReports from '@/components/analizler/PublishedAnalysisReports'
import { getLocale } from '@/lib/i18n/locale'
import StaticPageLayout from '@/components/StaticPageLayout'
import { getAnalysisReports } from '@/lib/analysis-reports'
import { withCanonical } from '@/lib/seo'
import { isGoldyliumStorefront } from '@/lib/brand/storefront'
import { hideHoneyRouteOnGoldylium } from '@/lib/goldylium-honey-routes'
export const revalidate = 3600
export const dynamic = 'force-static'

export async function generateMetadata(): Promise<Metadata> {
  if (isGoldyliumStorefront()) {
    return { title: 'Sayfa bulunamadı', robots: { index: false, follow: false } }
  }
  return withCanonical('/analizler', {
  title: 'Analizler',
  description: 'Nanolab Akademi (TÜRKAK AB-0876-T) tarafından hazırlanan çiçek, kestane ve çam balı analiz raporları (2021).',
})
}

export default async function AnalizlerPage() {
  hideHoneyRouteOnGoldylium()
  const [slots, locale] = await Promise.all([getAnalysisReports(), getLocale()])
  const visible = slots.filter((slot) => slot.published && slot.pdfPath)

  return (
    <StaticPageLayout
      eyebrow="Marka · Analizler"
      title="Laboratuvar"
      titleAccent="raporları."
      intro="Yayımladığımız analiz belgeleri burada."
      breadcrumbs={[{ label: 'Analizler' }]}
    >
      <PublishedAnalysisReports locale={locale} />
      {visible.length > 0 ? <AnalysisReportGrid slots={visible} /> : null}
    </StaticPageLayout>
  )
}
