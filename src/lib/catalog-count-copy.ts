// ═══════════════════════════════════════════════════════════════
// Katalog stok filtresi — "N üründen M'… gösteriliyor" metni
// ═══════════════════════════════════════════════════════════════

/** Birler basamağı (son söylenen kelime birler ise) — 3. şahıs iyelik eki */
const ONES_POSSESSIVE_SUFFIX: Record<number, string> = {
  1: "'i", // bir
  2: "'si", // iki
  3: "'ü", // üç
  4: "'ü", // dört
  5: "'i", // beş
  6: "'sı", // altı
  7: "'si", // yedi
  8: "'i", // sekiz
  9: "'u", // dokuz
}

/** Onlar basamağı (birler sıfır, son kelime on/yirmi/… ise) */
const TENS_POSSESSIVE_SUFFIX: Record<number, string> = {
  1: "'u", // on
  2: "'si", // yirmi
  3: "'u", // otuz
  4: "'ı", // kırk
  5: "'si", // elli
  6: "'ı", // altmış
  7: "'i", // yetmiş
  8: "'i", // seksen
  9: "'ı", // doksan
}

const YUZ_SUFFIX = "'ü"
const BIN_SUFFIX = "'i"
const MILYON_SUFFIX = "'u"

/**
 * Görünen adet için 3. şahıs iyelik eki (1'i, 6'sı, 23'ü, 20'si, 100'ü).
 * Son söylenen sayı kelimesine göre: önce birler, yoksa onlar, yüz, bin, milyon.
 */
export function turkishAccusativeSuffixAfterNumber(count: number): string {
  const n = Math.abs(Math.trunc(count))
  if (!Number.isFinite(n) || n === 0) return "'i"

  const ones = n % 10
  const tens = Math.floor((n % 100) / 10)
  const hundreds = Math.floor((n % 1000) / 100)
  const thousands = Math.floor((n % 1_000_000) / 1000)

  if (ones !== 0) {
    return ONES_POSSESSIVE_SUFFIX[ones] ?? "'i"
  }
  if (tens !== 0) {
    return TENS_POSSESSIVE_SUFFIX[tens] ?? "'i"
  }
  if (hundreds !== 0) {
    return YUZ_SUFFIX
  }
  if (thousands !== 0 || n % 1_000_000 === 0) {
    if (n >= 1_000_000 && n % 1_000_000 === 0) {
      return MILYON_SUFFIX
    }
    return BIN_SUFFIX
  }
  return "'i"
}

export function formatStockFilterVisibilityLine(catalogTotal: number, visibleCount: number): string {
  const suffix = turkishAccusativeSuffixAfterNumber(visibleCount)
  return `${catalogTotal} üründen ${visibleCount}${suffix} gösteriliyor`
}

/** Stok özeti: "10 üründen 9'u stokta" */
export function formatInStockSummaryLine(totalInScope: number, inStockCount: number): string {
  if (totalInScope <= 0 || inStockCount >= totalInScope) {
    return `${totalInScope} ürün`
  }
  const suffix = turkishAccusativeSuffixAfterNumber(inStockCount)
  return `${totalInScope} üründen ${inStockCount}${suffix} stokta`
}

/** Filtre sonrası kısa sayım: "9 / 10 ürün" */
export function formatFilteredProductFraction(visibleCount: number, totalInScope: number): string {
  return `${visibleCount} / ${totalInScope} ürün`
}