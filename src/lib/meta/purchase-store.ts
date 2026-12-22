// ═══════════════════════════════════════════════════════════════
// meta_capi_events — sipariş başına tek Purchase kaydı (kalıcı tekilleştirme)
// ─ event_id UNIQUE: yinelenen webhook / yeniden deneme ikinci satır açamaz
// ─ Sahiplenme koşullu UPDATE ile (attempts iyimser kilit): paralel iki
//   bildirimden yalnız biri gönderir.
// ─ Tablo yoksa her işlem "unavailable" döner → gönderim yapılmaz.
// ═══════════════════════════════════════════════════════════════

import { getSupabaseAdmin, isSupabaseConfigured } from '@/lib/supabase'
import { logStoreError } from '@/lib/db-errors'

const TABLE = 'meta_capi_events'

export type PurchaseEventStatus = 'awaiting_payment' | 'sending' | 'sent' | 'failed' | 'skipped'

export interface PurchaseMatchData {
  client_ip_address?: string
  client_user_agent?: string
  fbp?: string
  fbc?: string
}

export interface PurchaseEventRow {
  event_id: string
  event_name: 'Purchase'
  order_id: string | null
  consent_subject_id: string | null
  status: PurchaseEventStatus
  attempts: number
  match_data: PurchaseMatchData | null
  claimed_at: string | null
  created_at?: string
}

export type StoreUnavailable = 'unavailable'

export interface MetaPurchaseStore {
  insertAttribution(row: {
    event_id: string
    order_id: string
    consent_subject_id: string
    match_data: PurchaseMatchData
  }): Promise<'inserted' | 'exists' | StoreUnavailable>
  get(eventId: string): Promise<PurchaseEventRow | null | StoreUnavailable>
  /** Koşullu sahiplenme. Kazanırsa güncel satır, kaybederse null. */
  claim(row: PurchaseEventRow, staleBeforeIso: string, nowIso: string): Promise<PurchaseEventRow | null | StoreUnavailable>
  finish(
    eventId: string,
    patch: {
      status: Exclude<PurchaseEventStatus, 'awaiting_payment' | 'sending'>
      skip_reason?: string | null
      last_error?: string | null
      value?: number | null
      currency?: string | null
      sent_at?: string | null
      meta_http_status?: number | null
      meta_events_received?: number | null
      wipeMatchData: boolean
    },
  ): Promise<void>
  /** Cron: yeniden denenecek satırlar (başarısız, takılı, ödemesi sonradan gelmiş olabilecek) */
  listRetryable(sinceIso: string, staleBeforeIso: string, maxAttempts: number, limit: number): Promise<PurchaseEventRow[]>
  /** Ödenmeden kalan siparişlerin eşleştirme verisini sil */
  expireAwaiting(beforeIso: string): Promise<number>
  /** Saklama süresi dolan olay kayıtlarını sil */
  purgeBefore(beforeIso: string): Promise<number>
}

const SELECT = 'event_id, event_name, order_id, consent_subject_id, status, attempts, match_data, claimed_at, created_at'

function admin() {
  if (!isSupabaseConfigured()) return null
  try {
    return getSupabaseAdmin()
  } catch {
    return null
  }
}

export function supabaseMetaPurchaseStore(): MetaPurchaseStore {
  return {
    async insertAttribution(row) {
      const db = admin()
      if (!db) return 'unavailable'
      const { data, error } = await db
        .from(TABLE)
        .upsert(
          { ...row, event_name: 'Purchase', status: 'awaiting_payment', attempts: 0 },
          { onConflict: 'event_id', ignoreDuplicates: true },
        )
        .select('event_id')
      if (error) {
        logStoreError('metaPurchaseStore.insertAttribution', error)
        return 'unavailable'
      }
      return data && data.length > 0 ? 'inserted' : 'exists'
    },
    async get(eventId) {
      const db = admin()
      if (!db) return 'unavailable'
      const { data, error } = await db.from(TABLE).select(SELECT).eq('event_id', eventId).maybeSingle()
      if (error) {
        logStoreError('metaPurchaseStore.get', error)
        return 'unavailable'
      }
      return (data as PurchaseEventRow | null) ?? null
    },
    async claim(row, staleBeforeIso, nowIso) {
      const db = admin()
      if (!db) return 'unavailable'
      const claimed = { status: 'sending' as const, attempts: row.attempts + 1, claimed_at: nowIso }
      // PostgREST, representation dönerken filtreleri GÜNCEL satıra yeniden
      // uygular (status artık 'sending') ve satır boş gelir. Bu yüzden satır
      // değil etkilenen satır sayısı okunur; attempts eşitliği yarışı çözer.
      const { count, error, status } = await db
        .from(TABLE)
        .update(claimed, { count: 'exact' })
        .eq('event_id', row.event_id)
        .eq('attempts', row.attempts)
        .or(`status.in.(awaiting_payment,failed),and(status.eq.sending,claimed_at.lt.${staleBeforeIso})`)
      if (error) {
        logStoreError('metaPurchaseStore.claim', error, status)
        return 'unavailable'
      }
      return count === 1 ? { ...row, ...claimed } : null
    },
    async finish(eventId, patch) {
      const db = admin()
      if (!db) return
      const { wipeMatchData, ...rest } = patch
      const update: Record<string, unknown> = { ...rest }
      if (wipeMatchData) update.match_data = null
      const { error, status } = await db.from(TABLE).update(update).eq('event_id', eventId)
      if (error) logStoreError('metaPurchaseStore.finish', error, status)
    },
    async listRetryable(sinceIso, staleBeforeIso, maxAttempts, limit) {
      const db = admin()
      if (!db) return []
      const { data, error } = await db
        .from(TABLE)
        .select(SELECT)
        .gte('created_at', sinceIso)
        .lt('attempts', maxAttempts)
        .or(
          `status.eq.failed,and(status.eq.sending,claimed_at.lt.${staleBeforeIso}),and(status.eq.awaiting_payment,created_at.lt.${staleBeforeIso})`,
        )
        .order('created_at', { ascending: true })
        .limit(limit)
      if (error) {
        logStoreError('metaPurchaseStore.listRetryable', error)
        return []
      }
      return (data ?? []) as PurchaseEventRow[]
    },
    async expireAwaiting(beforeIso) {
      const db = admin()
      if (!db) return 0
      const { count, error, status } = await db
        .from(TABLE)
        .update({ status: 'skipped', skip_reason: 'payment_not_completed', match_data: null }, { count: 'exact' })
        .eq('status', 'awaiting_payment')
        .lt('created_at', beforeIso)
      if (error) {
        logStoreError('metaPurchaseStore.expireAwaiting', error, status)
        return 0
      }
      return count ?? 0
    },
    async purgeBefore(beforeIso) {
      const db = admin()
      if (!db) return 0
      const { data, error } = await db.from(TABLE).delete().lt('created_at', beforeIso).select('event_id')
      if (error) {
        logStoreError('metaPurchaseStore.purgeBefore', error)
        return 0
      }
      return data?.length ?? 0
    },
  }
}
