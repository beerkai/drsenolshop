import { requireAdmin } from '@/lib/admin-auth'
import { getHomeHtmlBlocks } from '@/lib/cms/home-html-blocks'
import HtmlBlocksEditor from './HtmlBlocksEditor'

export const dynamic = 'force-dynamic'

export default async function AdminHtmlBlocksPage() {
  await requireAdmin()
  const blocks = await getHomeHtmlBlocks()

  return (
    <div className="pn-page">
      <header className="pn-page-head">
        <p className="pn-eyebrow">Anasayfa</p>
        <h1 className="pn-display pn-page-title">Şeritler</h1>
        <p className="pn-page-lead">
          Parfüm seçkisinin hemen altında görünür. Görsel editörle yazın veya HTML kodu yapıştırın.
          Kapalı ve boş şeritler sitede çıkmaz.
        </p>
      </header>
      <HtmlBlocksEditor initialBlocks={blocks} />
    </div>
  )
}
