// ═══════════════════════════════════════════════════════════════
// catalog_discounts — eksik tablo / şema önbelleği hataları
// ═══════════════════════════════════════════════════════════════

export function isCatalogDiscountSchemaError(
  error: { code?: string; message?: string } | null | undefined,
): boolean {
  if (!error) return false
  const code = String(error.code ?? '')
  const msg = (error.message ?? '').toLowerCase()
  if (code === '42P01' || code === 'PGRST205' || code === 'PGRST204') return true
  if (msg.includes('does not exist')) return true
  if (msg.includes('schema cache')) return true
  if (msg.includes('could not find the table')) return true
  return false
}