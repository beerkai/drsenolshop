// ═══════════════════════════════════════════════════════════════
// Site header — brand-ui SiteHeader + sabit spacer
// ═══════════════════════════════════════════════════════════════

import SiteHeader from '@/components/brand-ui/SiteHeader'
import { getHomeContent } from '@/lib/cms/home-content'
import { formatCampaignBarMessage } from '@/lib/campaign-bar-copy'
import { buildStorefrontNav, getHoneyNavChildren } from '@/lib/site-navigation'
import { getLocale } from '@/lib/i18n/locale'
import type { EditorialHeaderContent } from '@/types/editorial-home'

interface Props {
  content?: EditorialHeaderContent
  underlap?: boolean
}

export default async function Header({ content, underlap = false }: Props) {
  const locale = await getLocale()
  const [resolved, honeyChildren] = await Promise.all([
    content ? Promise.resolve(content) : getHomeContent().then((c) => c.editorial.header),
    getHoneyNavChildren(),
  ])

  const nav = buildStorefrontNav(honeyChildren, locale)
  const campaignBarMessage = formatCampaignBarMessage(locale)
  const honeyViewAllLabel = locale === 'en' ? 'All honeys' : 'Tüm ballar'

  return (
    <>
      <SiteHeader
        content={resolved}
        nav={nav}
        campaignBarMessage={campaignBarMessage}
        honeyViewAllLabel={honeyViewAllLabel}
      />
      {underlap ? null : <div aria-hidden className="ed-header-spacer" />}
    </>
  )
}