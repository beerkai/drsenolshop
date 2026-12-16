// ═══════════════════════════════════════════════════════════════
// Ürün açıklaması — HTML → paragraflar (Dr. Şenol gibi kısaltmalar korunur)
// ═══════════════════════════════════════════════════════════════

/**
 * Belge iskeleti ile gömülü stil/betik. Etiket silinince CSS metni kalmasın.
 * Geri alma: bu fonksiyonu ve çağrılarını kaldırmak sızıntıyı geri getirir.
 * Kayıtlı açıklama değişmez; veritabanı geri alması gerekmez.
 */
export function removeNonContentMarkup(html: string): string {
  return html
    .replace(/<!--[\s\S]*?-->/g, ' ')
    .replace(/<script\b[^>]*>[\s\S]*?<\/script>/gi, ' ')
    .replace(/<style\b[^>]*>[\s\S]*?<\/style>/gi, ' ')
    .replace(/<noscript\b[^>]*>[\s\S]*?<\/noscript>/gi, ' ')
    .replace(/<head\b[^>]*>[\s\S]*?<\/head>/gi, ' ')
    .replace(/<title\b[^>]*>[\s\S]*?<\/title>/gi, ' ')
}

function stripHtml(html: string): string {
  return removeNonContentMarkup(html)
    .replace(/<[^>]+>/g, ' ')
    .replace(/&amp;/g, '&')
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/&nbsp;/g, ' ')
    .replace(/&quot;/g, '"')
    .replace(/&#39;/g, "'")
    .replace(/📌\s*/g, '')
    .replace(/\s+/g, ' ')
    .trim()
}

/**
 * Başlık, paragraf ve içerik kutusu ayrı bloktur. </p> ile bölmek h1'i
 * alt başlığa, content-item'ları da sonraki paragrafa yapıştırır.
 */
function extractContentBlocks(html: string): string[] {
  const block =
    /<h([1-6])\b[^>]*>([\s\S]*?)<\/h\1>|<p\b[^>]*>([\s\S]*?)<\/p>|<div\b[^>]*\bcontent-item\b[^>]*>([\s\S]*?)<\/div>/gi
  const texts: string[] = []
  for (const match of html.matchAll(block)) {
    const inner = match[2] ?? match[3] ?? match[4] ?? ''
    const text = stripHtml(inner)
    if (text.length > 10) texts.push(text)
  }
  return texts
}

/** HTML yapısına göre paragraflar; tek blokta nokta ile bölme yapılmaz */
export function productDescriptionParagraphs(htmlOrText: string): string[] {
  const raw = removeNonContentMarkup(htmlOrText).trim()
  if (!raw) return []

  const hasHtml = /<[a-z][\s\S]*>/i.test(raw)
  if (hasHtml) {
    const separated = extractContentBlocks(raw)
    if (separated.length > 0) return separated

    const blocks = raw
      .replace(/<br\s*\/?>/gi, '\n')
      .split(/<\/p>\s*/i)
      .map((chunk) => chunk.replace(/<p[^>]*>/gi, '').trim())
      .filter(Boolean)
      .map(stripHtml)
      .filter((p) => p.length > 10)

    if (blocks.length > 0) return blocks
  }

  const plain = stripHtml(raw)
  if (plain.length <= 10) return []

  if (plain.includes('\n\n')) {
    return plain
      .split(/\n\s*\n+/)
      .map((p) => p.trim())
      .filter((p) => p.length > 10)
  }

  return [plain]
}

/** Vitrin kartları (T8) — ürün detay ilk ekranda short_desc gösterilmez (canlı metinler uzun/iddaylı) */
export function productDetailShortDesc(product: { short_desc: string | null }): string | null {
  const short = product.short_desc?.trim() ?? ''
  if (short.length < 2) return null
  return stripHtml(short)
}

/** Kart / koleksiyon — short_desc bozuksa long_desc paragrafına düşer */
export function productHeroBlurb(product: {
  short_desc: string | null
  description?: string | null
  long_desc?: string | null
}): string | null {
  const paras = productDescriptionParagraphs(
    product.long_desc?.trim() || product.description?.trim() || ''
  )
  const short = product.short_desc?.trim() ?? ''
  const longHasBrand = paras.some((p) => /Dr\.\s*Şenol/i.test(p))

  if (short.length >= 15) {
    if (longHasBrand && !/Dr\.\s*Şenol/i.test(short)) {
      return paras[0] ?? short
    }
    return short
  }

  return paras[0] ?? (short || null)
}
