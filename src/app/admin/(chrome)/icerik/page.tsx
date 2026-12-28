import { requireAdmin } from '@/lib/admin-auth'
import { getSiteCopy } from '@/lib/site-copy'
import SiteCopyEditor from './SiteCopyEditor'

export default async function AdminSiteCopyPage() {
  await requireAdmin()
  const copy = await getSiteCopy()

  return (
    <div className="pn-page">
      <header className="pn-page-head">
        <p className="pn-eyebrow">İçerik</p>
        <h1 className="pn-display pn-page-title">Site metinleri</h1>
        <p className="pn-page-lead">
          Yardım sayfaları ve SSS. Anasayfa için tema editörünü kullanın.
        </p>
      </header>
      <SiteCopyEditor initialCopy={copy} />
    </div>
  )
}
