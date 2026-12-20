// ═══════════════════════════════════════════════════════════════
// Kupon kodu normalizasyonu — büyük/küçük harf + TR i/İ/ı/I tek biçim
// ─ Saklama ve eşleştirme: ASCII büyük harf (örn. ILKYAZ10, BUSRA10)
// ═══════════════════════════════════════════════════════════════

const TR_DOTTED_CAPITAL_I = '\u0130' // İ
const TR_DOTLESS_SMALL_I = '\u0131' // ı

/** Kullanıcı girişini kupon tablosundaki `code` ile karşılaştırılabilir forma çevirir. */
export function normalizeCouponCode(code: string): string {
  return code
    .trim()
    .replaceAll(TR_DOTTED_CAPITAL_I, 'I')
    .replaceAll(TR_DOTLESS_SMALL_I, 'i')
    .toUpperCase()
}