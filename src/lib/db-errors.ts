// ═══════════════════════════════════════════════════════════════
// PostgREST / Postgres hata sınıflandırması
// ═══════════════════════════════════════════════════════════════

/**
 * Tablo henüz yok (migration uygulanmamış). Gövdesiz yanıtlarda (return=minimal)
 * PostgREST yalnız 404 döner; hata nesnesi boş gelir, bu yüzden durum kodu da bakılır.
 */
export function isMissingRelationError(
  error: { code?: string; message?: string } | null | undefined,
  status?: number,
): boolean {
  if (!error) return false
  return (
    error.code === '42P01' ||
    error.code === 'PGRST205' ||
    /relation .* does not exist|could not find the table/i.test(error.message ?? '') ||
    (status === 404 && !error.code)
  )
}

const warnedScopes = new Set<string>()

/** Tablo yoksa süreç başına tek uyarı; diğer hatalar her seferinde. */
export function logStoreError(scope: string, error: { code?: string; message?: string }, status?: number): void {
  if (isMissingRelationError(error, status)) {
    if (warnedScopes.has(scope)) return
    warnedScopes.add(scope)
    console.warn(`[${scope}] tablo yok (migration uygulanmamış); işlem atlandı`)
    return
  }
  console.error(`[${scope}] hata:`, error.message || `HTTP ${status ?? '?'}`)
}
