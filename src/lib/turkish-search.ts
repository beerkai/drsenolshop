// ═══════════════════════════════════════════════════════════════
// Mağaza araması — indeks ve sorgu için ortak Türkçe normalizasyon
// ═══════════════════════════════════════════════════════════════

import type { ProductWithRelations } from '@/types'

/** Sorgu / ürün adı için arama anahtarı (orijinal ad korunur, yalnızca eşleştirme) */
export function normalizeTurkishSearchText(input: string): string {
  const collapsed = input.trim().replace(/\s+/g, ' ')
  if (!collapsed) return ''

  let s = collapsed.toLocaleLowerCase('tr-TR')
  s = s.normalize('NFD').replace(/\p{M}/gu, '')
  s = s.replace(/ı/g, 'i')
  s = s
    .replace(/[^\p{L}\p{N}\s]/gu, ' ')
    .replace(/\s+/g, ' ')
    .trim()
  return s
}

function searchKeysForProduct(product: ProductWithRelations): string[] {
  const keys = [normalizeTurkishSearchText(product.name)]
  if (product.slug) {
    keys.push(normalizeTurkishSearchText(product.slug.replace(/-/g, ' ')))
  }
  return keys.filter(Boolean)
}

export type SearchMatchRank = 0 | 1 | 2 | 3

/** Küçük = daha iyi sıra. 3 = eşleşme yok */
export function rankProductSearchMatch(
  product: ProductWithRelations,
  rawQuery: string,
): SearchMatchRank {
  const queryRaw = rawQuery.trim()
  const queryNorm = normalizeTurkishSearchText(queryRaw)
  if (!queryNorm) return 3

  const nameRaw = product.name.trim()
  if (nameRaw && nameRaw.toLocaleLowerCase('tr-TR') === queryRaw.toLocaleLowerCase('tr-TR')) {
    return 0
  }

  const keys = searchKeysForProduct(product)
  if (keys.some((k) => k === queryNorm)) return 0
  if (keys.some((k) => k.startsWith(queryNorm))) return 1
  if (keys.some((k) => k.includes(queryNorm))) return 2
  if (queryNorm.split(' ').every((token) => keys.some((k) => k.includes(token)))) return 2
  return 3
}

export function filterAndRankProductsBySearch(
  products: ProductWithRelations[],
  rawQuery: string,
): ProductWithRelations[] {
  const queryNorm = normalizeTurkishSearchText(rawQuery)
  if (!queryNorm) return []

  return products
    .map((product) => ({ product, rank: rankProductSearchMatch(product, rawQuery) }))
    .filter((row) => row.rank < 3)
    .sort((a, b) => {
      if (a.rank !== b.rank) return a.rank - b.rank
      return a.product.name.localeCompare(b.product.name, 'tr')
    })
    .map((row) => row.product)
}