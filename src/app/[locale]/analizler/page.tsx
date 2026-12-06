import type { Metadata } from 'next'
import AnalysisReportGrid from '@/components/analizler/AnalysisReportGrid'
import StaticPageLayout from '@/components/StaticPageLayout'
import { getAnalysisReports } from '@/lib/analysis-reports'
import { withCanonical } from '@/lib/seo'
export const revalidate = 3600
export const dynamic = 'force-static'

export const metadata: Metadata = withCanonical('/analizler', {
  title: 'Analizler',
  description: 'Yayımlanan laboratuvar analiz raporları: HMF, prolin, diastaz ve polen belgeleri.',
})

export default async function AnalizlerPage() {
  const slots = await getAnalysisReports()
  const visible = slots.filter((slot) => slot.published && slot.pdfPath)

  return (
    <StaticPageLayout
      eyebrow="Marka · Analizler"
      title="Laboratuvar"
      titleAccent="raporları."
      intro="Yayımladığımız analiz belgeleri burada."
      breadcrumbs={[{ label: 'Analizler' }]}
    >
      <AnalysisReportGrid slots={visible} />
    </StaticPageLayout>
  )
}
