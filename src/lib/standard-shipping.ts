// ═══════════════════════════════════════════════════════════════
// Standart kargo — mevcut eşik + tanışma paketi liste tutarı
// ─ Diğer ürünler ve bölgeler aynı hesapta kalır
// ─ Paketin hakkı, indirimsiz liste tutarı eşiği geçiyorsa sürer
// ═══════════════════════════════════════════════════════════════

import { introPackageListPrice, isIntroPackageSlug } from '@/lib/intro-packages'
import { calculateShipping, type ShippingConfig } from '@/lib/site-settings'

export type StandardShippingLine = {
  slug: string
  quantity: number
  /** Tahsil edilen birim fiyat (kampanya / kupon öncesi satır fiyatı) */
  unitPrice: number
  /** İndirimsiz liste. Pakette bu tutar eşiğe esas olur. */
  listUnitPrice?: number
}

function round2(n: number): number {
  return Math.round(n * 100) / 100
}

/** Sepetteki tanışma paketlerinin indirimsiz liste tutarı. */
export function introPackageListBasis(lines: StandardShippingLine[]): number {
  let sum = 0
  for (const line of lines) {
    if (!isIntroPackageSlug(line.slug)) continue
    const quantity = Math.max(0, line.quantity)
    const list = line.listUnitPrice ?? introPackageListPrice(line.slug) ?? 0
    if (list <= 0 || quantity <= 0) continue
    sum += list * quantity
  }
  return round2(sum)
}

/**
 * Paket içeren standart gönderi: paketlerin indirimsiz liste tutarı
 * eşiği karşılıyorsa kargo 0. Aksi halde mevcut ara toplam kuralı.
 */
export function standardShippingCost(
  lines: StandardShippingLine[],
  payableSubtotal: number,
  config: ShippingConfig,
): number {
  const basis = introPackageListBasis(lines)
  if (basis > 0 && (config.free_threshold <= 0 || basis >= config.free_threshold)) {
    return 0
  }
  return calculateShipping(payableSubtotal, config)
}
