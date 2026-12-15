import { notFound } from 'next/navigation'
import { isGoldyliumStorefront } from '@/lib/brand/storefront'

/** Bal / köy / blog rotaları Goldylium vitrininde yok. */
export function hideHoneyRouteOnGoldylium(): void {
  if (isGoldyliumStorefront()) notFound()
}
