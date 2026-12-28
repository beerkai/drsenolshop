import { requireAdmin } from '@/lib/admin-auth'
import { getAnalysisReports } from '@/lib/analysis-reports'
import AnalysisSlotsEditor from './AnalysisSlotsEditor'

export default async function AdminAnalizlerPage() {
  await requireAdmin()
  const slots = await getAnalysisReports()
  const withPdf = slots.filter((slot) => slot.pdfPath).length

  return (
    <div className="pn-page">
      <header className="pn-page-head">
        <p className="pn-eyebrow">İçerik</p>
        <h1 className="pn-display pn-page-title">Analizler</h1>
        <p className="pn-page-lead">
          {slots.length} slot · {withPdf} PDF. Yüklenen dosyalar{' '}
          <span lang="en">cdn.drsenol.shop/analizler/…</span> adresinden açılır ve{' '}
          <span lang="en">/analizler</span> sayfasındaki kartlara bağlanır.
        </p>
      </header>
      <AnalysisSlotsEditor initial={slots} />
    </div>
  )
}
