// ═══════════════════════════════════════════════════════════════
// Meta CAPI teslimat günlüğü (PII yok) — mutabakat ve kabul testleri
// ═══════════════════════════════════════════════════════════════

import { getSupabaseAdmin, isSupabaseConfigured } from '@/lib/supabase'
import { logStoreError } from '@/lib/db-errors'
import type { MetaServerEventName } from '@/lib/meta/events'

const TABLE = 'meta_capi_delivery_log'

export async function logMetaCapiDelivery(input: {
  event_name: MetaServerEventName
  event_id: string
  delivery_status: 'sent' | 'failed' | 'skipped'
  http_status?: number | null
  events_received?: number | null
  error_category?: string | null
  attempt_count?: number
}): Promise<void> {
  if (!isSupabaseConfigured()) return
  try {
    const db = getSupabaseAdmin()
    const { error } = await db.from(TABLE).upsert(
      {
        event_name: input.event_name,
        event_id: input.event_id,
        delivery_status: input.delivery_status,
        http_status: input.http_status ?? null,
        events_received: input.events_received ?? null,
        error_category: input.error_category?.slice(0, 120) ?? null,
        attempt_count: Math.max(1, input.attempt_count ?? 1),
      },
      { onConflict: 'event_id' },
    )
    if (error) logStoreError('metaCapiDeliveryLog.upsert', error)
  } catch (err) {
    console.error('[metaCapiDeliveryLog] yazılamadı:', (err as Error).message)
  }
}