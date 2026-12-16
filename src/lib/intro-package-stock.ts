// ═══════════════════════════════════════════════════════════════
// Tanışma paketi stoğu — yalnız 355 g bileşenler
// ─ 850 g sayılmaz. Paket adedi × her bileşenin adedi kadar bakılır.
// ─ Sipariş düşümü bu listedeki varyantlara bir kez uygulanır.
// ═══════════════════════════════════════════════════════════════

import {
  getIntroPackage,
  introComponentName,
  introComponentSlugs,
  isIntroPackageSlug,
  type IntroPackageDefinition,
} from '@/lib/intro-packages'

/** Supabase yokken vitrin önizlemesi. Canlı okumada kullanılmaz. */
export const PREVIEW_COMPONENT_STOCK = 24

export type ComponentDemandLine = {
  slug: string
  quantity: number
  /** Seçili varyantın gramajı. Paket satırında yok sayılır. */
  grams: number | null
}

export function sellableIntroPackageQuantity(
  pkg: IntroPackageDefinition,
  stock355: Record<string, number>,
): number {
  let min = Number.POSITIVE_INFINITY
  for (const component of pkg.components) {
    if (component.grams !== 355 || component.quantity <= 0) return 0
    const have = Math.max(0, stock355[component.slug] ?? 0)
    min = Math.min(min, Math.floor(have / component.quantity))
  }
  if (!Number.isFinite(min)) return 0
  return Math.max(0, min)
}

/** Sepetteki paketler ve aynı 355 g kavanozlar birlikte bileşen stoğunu yer. */
export function componentUnitsDemanded(lines: ComponentDemandLine[]): Record<string, number> {
  const watched = new Set(introComponentSlugs())
  const demand: Record<string, number> = {}

  for (const line of lines) {
    const quantity = Math.max(0, Math.floor(line.quantity))
    if (quantity <= 0) continue
    const slug = line.slug.trim().toLowerCase()

    if (isIntroPackageSlug(slug)) {
      const pkg = getIntroPackage(slug)
      if (!pkg) continue
      for (const component of pkg.components) {
        demand[component.slug] = (demand[component.slug] ?? 0) + quantity * component.quantity
      }
      continue
    }

    if (line.grams === 355 && watched.has(slug)) {
      demand[slug] = (demand[slug] ?? 0) + quantity
    }
  }

  return demand
}

export function firstComponentStockConflict(
  demand: Record<string, number>,
  stock355: Record<string, number>,
): { slug: string; name: string; need: number; have: number } | null {
  for (const [slug, need] of Object.entries(demand)) {
    const have = Math.max(0, stock355[slug] ?? 0)
    if (need > have) {
      return { slug, name: introComponentName(slug), need, have }
    }
  }
  return null
}

export function introPackageStockMoves(
  slug: string,
  packageQuantity: number,
): Array<{ slug: string; grams: 355; quantity: number }> {
  const pkg = getIntroPackage(slug)
  if (!pkg) return []
  const quantity = Math.max(0, Math.floor(packageQuantity))
  if (quantity <= 0) return []
  return pkg.components.map((component) => ({
    slug: component.slug,
    grams: 355 as const,
    quantity: quantity * component.quantity,
  }))
}
