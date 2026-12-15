// ═══════════════════════════════════════════════════════════════
// Site header — brand-ui SiteHeader + sabit spacer
// ═══════════════════════════════════════════════════════════════

import SiteHeader from '@/components/brand-ui/SiteHeader'
import { getHomeContent } from '@/lib/cms/home-content'
import { formatCampaignBarMessages } from '@/lib/campaign-bar-copy'
import { resolveStorefrontNav } from '@/lib/site-navigation'
import { getLocale } from '@/lib/i18n/locale'
import type { EditorialHeaderContent } from '@/types/editorial-home'

interface Props {
  content?: EditorialHeaderContent
  underlap?: boolean
}

export default async function Header({ content, underlap = false }: Props) {
  const locale = await getLocale()
  const [resolved, nav, campaignBar] = await Promise.all([
    content ? Promise.resolve(content) : getHomeContent().then((c) => c.editorial.header),
    resolveStorefrontNav(locale),
    Promise.resolve(formatCampaignBarMessages(locale)),
  ])

  return (
    <>
      <SiteHeader content={resolved} nav={nav} campaignBar={campaignBar} />
      {underlap ? null : <div aria-hidden className="ed-header-spacer" />}
    </>
  )
}