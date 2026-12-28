// ═══════════════════════════════════════════════════════════════
// /admin/gorseller — anasayfa yer tutucu fotoğrafları
// ═══════════════════════════════════════════════════════════════

import { requireAdmin } from '@/lib/admin-auth'
import { getHomeContent } from '@/lib/cms/home-content'
import { listEditorialSlots } from '@/lib/cms/editorial-slots'
import EditorialImagesClient from './EditorialImagesClient'

export const dynamic = 'force-dynamic'

export default async function AdminGorsellerPage() {
  await requireAdmin()
  const content = await getHomeContent()
  const slots = listEditorialSlots(content)

  return (
    <div className="pn-page">
      <header className="pn-page-head">
        <p className="pn-eyebrow">İçerik</p>
        <h1 className="pn-display pn-page-title">Görseller</h1>
        <p className="pn-page-lead">
          Hero ve editoryal fotoğraflar. Yer tutucular anasayfadaki Stitch fotoğraflarıdır; yeni dosya kaydedilince vitrin hemen güncellenir.
        </p>
      </header>
      <EditorialImagesClient initial={slots} />
    </div>
  )
}
