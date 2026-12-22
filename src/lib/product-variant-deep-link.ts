// ═══════════════════════════════════════════════════════════════
// Ürün sayfası varyant derin bağlantıları (?variant= / ?vid=)
// ─ Yalnız ilgili ürünün aktif varyant UUID'leri kabul edilir.
// ─ Hatalı veya başka ürüne ait UUID → güvenli varsayılan (findDefaultVariant).
// ═══════════════════════════════════════════════════════════════

import type { ProductVariant } from '@/types'
import { findDefaultVariant } from '@/types'

const UUID_RE =
  /^[0-9a-f]{8}-[0-9a-f]{4}-[1-5][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i

function normalizeUuid(raw: string | null | undefined): string | null {
  const v = raw?.trim()
  if (!v || !UUID_RE.test(v)) return null
  return v.toLowerCase()
}

/** URL sorgu parametrelerinden varyant kimliği (variant öncelikli, vid yedek). */
export function readVariantIdFromSearchParams(
  searchParams: Record<string, string | string[] | undefined> | null | undefined,
): string | null {
  if (!searchParams) return null
  const pick = (key: string): string | null => {
    const raw = searchParams[key]
    if (typeof raw === 'string') return normalizeUuid(raw)
    if (Array.isArray(raw) && typeof raw[0] === 'string') return normalizeUuid(raw[0])
    return null
  }
  return pick('variant') ?? pick('vid')
}

/** Aktif varyantlar içinde geçerli deep-link seçimi; aksi halde varsayılan. */
export function resolveInitialVariantId(
  variants: ProductVariant[] | null | undefined,
  requestedId: string | null | undefined,
): string | null {
  const active = (variants ?? []).filter((v) => v.is_active !== false)
  const fallback = findDefaultVariant(active)?.id ?? null
  const id = normalizeUuid(requestedId ?? undefined)
  if (!id) return fallback
  const match = active.find((v) => v.id.toLowerCase() === id)
  return match?.id ?? fallback
}

export function productVariantQueryString(variantId: string): string {
  return `variant=${encodeURIComponent(variantId)}`
}