// ═══════════════════════════════════════════════════════════════
// PostgREST / Postgres hata sınıflandırması
// ═══════════════════════════════════════════════════════════════

/** Tablo henüz yok (migration uygulanmamış). */
export function isMissingRelationError(error: { code?: string; message?: string } | null | undefined): boolean {
  if (!error) return false
  return (
    error.code === '42P01' ||
    error.code === 'PGRST205' ||
    /relation .* does not exist|could not find the table/i.test(error.message ?? '')
  )
}

const warnedScopes = new Set<string>()

/** Tablo yoksa süreç başına tek uyarı; diğer hatalar her seferinde. */
export function logStoreError(scope: string, error: { code?: string; message: string }): void {
  if (isMissingRelationError(error)) {
    if (warnedScopes.has(scope)) return
    warnedScopes.add(scope)
    console.warn(`[${scope}] tablo yok (migration uygulanmamış); işlem atlandı`)
    return
  }
  console.error(`[${scope}] hata:`, error.message)
}
