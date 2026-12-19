// ═══════════════════════════════════════════════════════════════
// Anlaşmalı kargo — yalnızca admin / iç operasyon (müşteri yüzünde isim yok)
// ═══════════════════════════════════════════════════════════════

export const DEFAULT_COURIER_NAME = 'HepsiJet'

/** HepsiJet gönderi takip sayfası; diğer taşıyıcılar için null (mevcut kayıtlar bozulmasın). */
export function courierTrackingUrl(courierName: string | null | undefined, trackingNumber: string): string | null {
  const num = trackingNumber.trim()
  if (!num) return null
  const name = (courierName ?? DEFAULT_COURIER_NAME).trim().toLocaleLowerCase('tr-TR')
  if (name.includes('hepsijet') || name.includes('hepsi jet')) {
    return `https://www.hepsijet.com/gonderi-takibi/${encodeURIComponent(num)}`
  }
  return null
}