// ═══════════════════════════════════════════════════════════════
// Instagram /links attribution — Plausible funnel (çerez onayı ile)
// ═══════════════════════════════════════════════════════════════

import { trackEvent, trackEventOnce, type AnalyticsEventProps } from '@/lib/analytics-events'

const SESSION_KEY = 'drsenol_links_attribution'
const SESSION_TTL_MS = 7 * 24 * 60 * 60 * 1000

type Attribution = { ts: number }

function readAttribution(): Attribution | null {
  if (typeof window === 'undefined') return null
  try {
    const raw = sessionStorage.getItem(SESSION_KEY)
    if (!raw) return null
    const parsed = JSON.parse(raw) as Attribution
    if (!parsed?.ts || Date.now() - parsed.ts > SESSION_TTL_MS) {
      sessionStorage.removeItem(SESSION_KEY)
      return null
    }
    return parsed
  } catch {
    return null
  }
}

/** /links açılışında oturum kaynağını işaretle */
export function markLinksAttribution(): void {
  if (typeof window === 'undefined') return
  try {
    const payload: Attribution = { ts: Date.now() }
    sessionStorage.setItem(SESSION_KEY, JSON.stringify(payload))
  } catch {
    // sessiz
  }
}

export function hasLinksAttribution(): boolean {
  return readAttribution() !== null
}

/** Links kaynaklı funnel olayları — oturum başına bir kez (dedupeId ile sipariş bazlı) */
export function trackLinksFunnel(
  eventName: string,
  props?: AnalyticsEventProps,
  dedupeId?: string,
): void {
  if (!hasLinksAttribution()) return
  const base = `links_funnel_${eventName.replace(/\s+/g, '_').toLowerCase()}`
  const key = dedupeId ? `${base}_${dedupeId}` : base
  trackEventOnce(key, eventName, { source: 'links', ...props })
}

export function trackLinksPageView(): void {
  markLinksAttribution()
  trackEventOnce('links_page_view', 'Links Page View', { source: 'links' })
}

export function trackLinksClick(
  kind:
    | 'featured_product'
    | 'all_products'
    | 'directions'
    | 'whatsapp'
    | 'trendyol'
    | 'hepsiburada'
    | 'trust_analysis'
    | 'footer',
  props?: AnalyticsEventProps,
): void {
  const labels: Record<typeof kind, string> = {
    featured_product: 'Links Featured Product Click',
    all_products: 'Links All Products Click',
    directions: 'Links Directions Click',
    whatsapp: 'Links WhatsApp Click',
    trendyol: 'Links Trendyol Click',
    hepsiburada: 'Links Hepsiburada Click',
    trust_analysis: 'Links Analysis Click',
    footer: 'Links Footer Click',
  }
  trackEvent(labels[kind], { source: 'links', ...props })
}