// ═══════════════════════════════════════════════════════════════
// Katalog stok filtresi — "N üründen M'… gösteriliyor" metni
// ═══════════════════════════════════════════════════════════════

/**
 * Görünen adede göre Türkçe iyelik/akuzatif ek (8'i, 9'u, 23'ü, 6'sı, 10'u).
 * Son basamak ve 10–19 aralığı için yaygın mağaza sayımı kuralları.
 */
export function turkishAccusativeSuffixAfterNumber(count: number): string {
  const ones = Math.abs(Math.trunc(count)) % 10

  switch (ones) {
    case 0:
    case 9:
      return "'u"
    case 6:
      return "'sı"
    case 3:
    case 4:
      return "'ü"
    case 1:
    case 5:
    case 8:
      return "'i"
    case 2:
    case 7:
      return "'yi"
    default:
      return "'i"
  }
}

export function formatStockFilterVisibilityLine(catalogTotal: number, visibleCount: number): string {
  const suffix = turkishAccusativeSuffixAfterNumber(visibleCount)
  return `${catalogTotal} üründen ${visibleCount}${suffix} gösteriliyor`
}