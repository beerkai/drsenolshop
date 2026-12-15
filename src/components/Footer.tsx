// ═══════════════════════════════════════════════════════════════
// Site footer — brand-ui SiteFooter (mobil alt bar yok)
// ═══════════════════════════════════════════════════════════════

import SiteFooter from '@/components/brand-ui/SiteFooter'
import { getHomeContent } from '@/lib/cms/home-content'
import type { EditorialFooterContent } from '@/types/editorial-home'

interface Props {
  content?: EditorialFooterContent
}

export default async function Footer({ content }: Props) {
  const resolved = content ?? (await getHomeContent()).editorial.footer
  return <SiteFooter content={resolved} />
}