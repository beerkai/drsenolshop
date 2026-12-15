import type { CSSProperties } from 'react'

// ═══════════════════════════════════════════════════════════════
// Parfüm görsel şişe kadrajı — sharp ölçümü (public/thumbs/*/0.webp)
// Beyaz arka planda non-white bbox; hedef şişe yüksekliği kabın %60'ı
// ═══════════════════════════════════════════════════════════════

export type GoldyliumPhotoLayout = 'square' | 'card45' | 'card34'

/** square: min(w,h)/h=1 · card45: brand-ui 4/5 → 0.8 · card34: ProductCard 3/4 → 0.75 */
const LAYOUT_MIN_OVER_HEIGHT: Record<GoldyliumPhotoLayout, number> = {
  square: 1,
  card45: 0.8,
  card34: 0.75,
}

const TARGET_BOTTLE_FILL = 0.6

/** bhPct, cy (kare içinde şişe merkezi Y, 0–1) */
export const GOLDYLIUM_PHOTO_METRICS: Record<string, { bhPct: number; cy: number }> = {
  'sands-of-fire-erkek-parfumu-50-ml': { bhPct: 0.4667, cy: 0.6215 },
  'jannat-arz-erkek-parfumu-50-ml': { bhPct: 0.4694, cy: 0.6229 },
  'sovereign-veil-erkek-parfumu-50-ml': { bhPct: 0.4722, cy: 0.6243 },
  'flame-petal-kadin-parfumu-50-ml': { bhPct: 0.4472, cy: 0.6347 },
  'celestial-silk-kadin-parfumu-50-ml': { bhPct: 0.4556, cy: 0.6326 },
  'layali-zahra-kadin-parfumu-50-ml': { bhPct: 0.4444, cy: 0.6326 },
  'saffron-no-540-unisex-parfum-50-ml': { bhPct: 0.4764, cy: 0.6167 },
}

const DEFAULT_METRIC = { bhPct: 0.456, cy: 0.627 }

export function goldyliumPhotoStyle(
  slug: string,
  layout: GoldyliumPhotoLayout = 'square',
): CSSProperties {
  const m = GOLDYLIUM_PHOTO_METRICS[slug] ?? DEFAULT_METRIC
  const layoutFactor = LAYOUT_MIN_OVER_HEIGHT[layout]
  const scale = TARGET_BOTTLE_FILL / (m.bhPct * layoutFactor)
  // CSS: translateY() scale() — ölçek önce uygulanır, translate kutu yüksekliğinin
  // yüzdesidir ve ölçeklenmez. object-fit:contain kare kareyi dar kutuda
  // letterbox'lar; ölçeklenmiş merkez kayması (cy-0.5) * layoutFactor * scale.
  const tyPercent = -((m.cy - 0.5) * layoutFactor * scale * 100)
  return {
    '--gl-photo-scale': scale.toFixed(3),
    '--gl-photo-ty': `${tyPercent.toFixed(1)}%`,
  } as CSSProperties
}

/** Doğrulama: beklenen şişe yüksekliği / kap yüksekliği */
export function expectedBottleFill(slug: string, layout: GoldyliumPhotoLayout): number {
  const m = GOLDYLIUM_PHOTO_METRICS[slug] ?? DEFAULT_METRIC
  const layoutFactor = LAYOUT_MIN_OVER_HEIGHT[layout]
  const scale = TARGET_BOTTLE_FILL / (m.bhPct * layoutFactor)
  return m.bhPct * layoutFactor * scale
}