// ═══════════════════════════════════════════════════════════════
// Mağaza vitrin biçimlendirme — fiyat, gramaj, hacim
// ═══════════════════════════════════════════════════════════════

function toFiniteNumber(value: unknown, fallback: number): number {
  if (value === null || value === undefined) return fallback
  const n = typeof value === 'number' ? value : Number(value)
  return Number.isFinite(n) ? n : fallback
}

/** Türkçe: 841,50 TL — ondalık yalnızca gerektiğinde */
export function formatPrice(amount: number): string {
  const n = toFiniteNumber(amount, 0)
  const cents = Math.round(Math.abs(n) * 100) % 100
  const fractionDigits = cents === 0 ? 0 : 2
  const formatted = new Intl.NumberFormat('tr-TR', {
    minimumFractionDigits: fractionDigits,
    maximumFractionDigits: 2,
  }).format(n)
  return `${formatted} TL`
}

export function formatGrams(grams: number): string {
  const n = Math.round(toFiniteNumber(grams, 0))
  return `${new Intl.NumberFormat('tr-TR', { maximumFractionDigits: 0 }).format(n)} g`
}

export function formatVolumeMl(ml: number): string {
  const n = Math.round(toFiniteNumber(ml, 0))
  return `${new Intl.NumberFormat('tr-TR', { maximumFractionDigits: 0 }).format(n)} ml`
}

/** Legacy "355 gr." gibi metinleri vitrin formatına çeker */
export function normalizeVariantLabelText(raw: string): string {
  return raw
    .replace(/(\d[\d.,]*)\s*gr\.?/gi, (_, token: string) => {
      const grams = parseGramToken(token)
      return grams ? formatGrams(grams) : `${token} g`
    })
    .replace(/(\d[\d.,]*)\s*g(?!r)/gi, (_, token: string) => {
      const grams = parseGramToken(token)
      return grams ? formatGrams(grams) : `${token} g`
    })
}

export function parseGramToken(token: string): number | null {
  const normalized = token.replace(/\./g, '').replace(',', '.')
  const n = Math.round(Number(normalized))
  return Number.isFinite(n) && n > 0 ? n : null
}