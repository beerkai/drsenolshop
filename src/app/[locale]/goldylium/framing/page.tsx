import { notFound } from 'next/navigation'
import { isDevRouteEnabled } from '@/lib/dev-routes'
import { isGoldyliumStorefront } from '@/lib/brand/storefront'
import GoldyliumFramingPreview from '@/components/goldylium/GoldyliumFramingPreview'

export const dynamic = 'force-static'

export default function GoldyliumFramingPage() {
  if (!isDevRouteEnabled() || !isGoldyliumStorefront()) notFound()
  return <GoldyliumFramingPreview />
}