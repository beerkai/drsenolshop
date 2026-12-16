// ═══════════════════════════════════════════════════════════════
// Site header — brand-ui SiteHeader + sabit spacer
// ═══════════════════════════════════════════════════════════════

import SiteHeader from '@/components/brand-ui/SiteHeader'
import { getHomeContent } from '@/lib/cms/home-content'
import {
  formatCampaignBarMessages,
  formatCampaignBarShippingFallback,
} from '@/lib/campaign-bar-copy'
import { resolveStorefrontNav } from '@/lib/site-navigation'
import { getLocale } from '@/lib/i18n/locale'
import type { EditorialHeaderContent } from '@/types/editorial-home'

interface Props {
  content?: EditorialHeaderContent
  underlap?: boolean
}

export default async function Header({ content, underlap = false }: Props) {
  const locale = await getLocale()
  const [resolved, nav, campaignBar, shippingFallback] = await Promise.all([
    content ? Promise.resolve(content) : getHomeContent().then((c) => c.editorial.header),
    resolveStorefrontNav(locale),
    Promise.resolve(formatCampaignBarMessages(locale)),
    Promise.resolve(formatCampaignBarShippingFallback(locale)),
  ])

  return (
    <>
      <SiteHeader
        content={resolved}
        nav={nav}
        campaignBar={campaignBar}
        shippingFallback={shippingFallback}
        locale={locale === 'en' ? 'en' : 'tr'}
      />
      {underlap ? null : <div aria-hidden className="ed-header-spacer" />}
    </>
  )
}