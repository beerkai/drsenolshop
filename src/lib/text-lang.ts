/** Türkçe karakter yoksa İngilizce uppercase güvenli */
export function isLikelyEnglish(text: string): boolean {
  return !/[ğüşıöçĞÜŞİÖÇ]/.test(text)
}