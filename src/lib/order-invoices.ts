// ═══════════════════════════════════════════════════════════════
// Sipariş e-fatura — Storage bucket, MIME doğrulama, path üretimi
// ═══════════════════════════════════════════════════════════════

export const ORDER_INVOICE_BUCKET = 'order-invoices'
export const ORDER_INVOICE_MAX_BYTES = 10 * 1024 * 1024 // 10 MB

const EXT_BY_MIME: Record<string, string> = {
  'application/pdf': 'pdf',
  'application/xml': 'xml',
  'text/xml': 'xml',
  'text/html': 'html',
  'application/xhtml+xml': 'html',
}

const EXT_FALLBACK: Record<string, string> = {
  pdf: 'application/pdf',
  xml: 'application/xml',
  html: 'text/html',
  htm: 'text/html',
}

export interface ParsedInvoiceFile {
  contentType: string
  ext: string
  safeFilename: string
}

/** Dosya türü ve güvenli görünen ad */
export function parseInvoiceUpload(file: File): ParsedInvoiceFile | { error: string } {
  const lowerName = file.name.toLowerCase()
  const extFromName = lowerName.includes('.') ? lowerName.split('.').pop() ?? '' : ''

  let contentType = file.type?.trim() || ''
  if (!contentType && extFromName && EXT_FALLBACK[extFromName]) {
    contentType = EXT_FALLBACK[extFromName]
  }

  const ext = EXT_BY_MIME[contentType]
    ?? (extFromName && ['pdf', 'xml', 'html', 'htm'].includes(extFromName)
      ? (extFromName === 'htm' ? 'html' : extFromName)
      : null)

  if (!ext || !contentType) {
    return {
      error: 'Yalnızca PDF, XML veya HTML e-fatura dosyaları yüklenebilir.',
    }
  }

  if (file.size > ORDER_INVOICE_MAX_BYTES) {
    return { error: 'Dosya en fazla 10 MB olabilir.' }
  }

  if (file.size <= 0) {
    return { error: 'Boş dosya yüklenemez.' }
  }

  const base = file.name
    .replace(/[/\\]/g, '_')
    .replace(/[^\w.\-ğüşıöçĞÜŞİÖÇ\s]/gi, '_')
    .trim()
    .slice(0, 180) || `efatura.${ext}`

  return {
    contentType,
    ext,
    safeFilename: base,
  }
}

export function buildInvoiceStoragePath(orderId: string, ext: string): string {
  const stamp = Date.now()
  return `${orderId}/${stamp}-invoice.${ext}`
}

export function formatInvoiceSentAt(iso: string | null | undefined): string {
  if (!iso) return '—'
  return new Date(iso).toLocaleString('tr-TR', {
    timeZone: 'Europe/Istanbul',
    day: '2-digit',
    month: 'short',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  })
}