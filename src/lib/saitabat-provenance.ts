// ═══════════════════════════════════════════════════════════════
// Saitabat tek kaynak — rakım ve hero eyebrow metinleri
// ═══════════════════════════════════════════════════════════════

/** Vitrin ve metinlerde kullanılan rakım (Türkçe binlik ayırıcı) */
export const SAITABAT_ELEVATION_M = '1.100 m'

const ELEVATION_COMPACT = SAITABAT_ELEVATION_M.replace(/\s/g, '')

/** Koleksiyon hero üst satırı */
export function collectionHeroEyebrow(harvestLabel = '2026 Mahsulü'): string {
  return `Saitabat Köyü • Rakım ${SAITABAT_ELEVATION_M} • ${harvestLabel}`
}

/** Anasayfa provenance satırı */
export const SAITABAT_ELEVATION_PROVENANCE_LINE =
  `Rakım: ${SAITABAT_ELEVATION_M} • Uludağ endemik flora kuşağı`

/** Metin içinde eski formatları tek forma çeker (1120m, 1100 Metre vb.) */
export function normalizeElevationCopy(text: string): string {
  return text
    .replace(/Rakım\s*1120m?/gi, `Rakım ${SAITABAT_ELEVATION_M}`)
    .replace(/Rakım:\s*1100\s*Metre/gi, `Rakım: ${SAITABAT_ELEVATION_M}`)
    .replace(/\b1120m?\b/g, SAITABAT_ELEVATION_M)
    .replace(/\b1100m\b/gi, ELEVATION_COMPACT)
}