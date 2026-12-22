// ═══════════════════════════════════════════════════════════════
// Pazarlama izni kayıtları — yalnız SUNUCU (service_role)
// ─ Her karar ayrı satır (ekle-yalnız günlük); geçerli durum = aynı
//   subject_id için en son satır.
// ─ Tablo yoksa / Supabase yoksa: doğrulama "yapılamadı" döner →
//   sunucu Meta'ya hiçbir şey göndermez. Sipariş akışı etkilenmez.
// ═══════════════════════════════════════════════════════════════

import { randomUUID } from 'node:crypto'
import { getSupabaseAdmin, isSupabaseConfigured } from '@/lib/supabase'
import { logStoreError } from '@/lib/db-errors'
import { CONSENT_POLICY_VERSION, isUuid, type ConsentSource } from '@/lib/consent'

const TABLE = 'consent_records'

export type ConsentVerification =
  | { ok: true; subjectId: string }
  | {
      ok: false
      reason: 'no_subject' | 'unavailable' | 'not_found' | 'marketing_off' | 'outdated_policy'
    }

export interface ConsentDecisionInput {
  subjectId: string | null
  analytics: boolean
  marketing: boolean
  source: ConsentSource
}

export type ConsentDecisionResult =
  | { ok: true; subjectId: string }
  | { ok: false; reason: 'unavailable' | 'invalid' }

export interface ConsentRecordStore {
  insert(row: {
    subject_id: string
    analytics: boolean
    marketing: boolean
    policy_version: string
    source: ConsentSource
  }): Promise<boolean>
  latest(subjectId: string): Promise<
    | { status: 'found'; marketing: boolean; policy_version: string }
    | { status: 'not_found' }
    | { status: 'unavailable' }
  >
  /** Saklama süresi dolan kayıtları siler; silinen satır sayısı. */
  purgeBefore(beforeIso: string): Promise<number>
}

/** İzin kayıtları ispat amacıyla son karardan itibaren 3 yıl tutulur. */
export const CONSENT_RECORD_RETENTION_MS = 3 * 365 * 24 * 60 * 60 * 1000

export function supabaseConsentRecordStore(): ConsentRecordStore {
  return {
    async insert(row) {
      if (!isSupabaseConfigured()) return false
      try {
        const { error, status } = await getSupabaseAdmin().from(TABLE).insert(row)
        if (error) {
          logStoreError('consentRecords.insert', error, status)
          return false
        }
        return true
      } catch (err) {
        console.error('[consentRecords.insert] hata:', (err as Error).message)
        return false
      }
    },
    async latest(subjectId) {
      if (!isSupabaseConfigured()) return { status: 'unavailable' }
      try {
        const { data, error } = await getSupabaseAdmin()
          .from(TABLE)
          .select('marketing, policy_version')
          .eq('subject_id', subjectId)
          .order('id', { ascending: false })
          .limit(1)
          .maybeSingle()
        if (error) {
          logStoreError('consentRecords.latest', error)
          return { status: 'unavailable' }
        }
        if (!data) return { status: 'not_found' }
        return {
          status: 'found',
          marketing: data.marketing === true,
          policy_version: String(data.policy_version ?? ''),
        }
      } catch (err) {
        console.error('[consentRecords.latest] hata:', (err as Error).message)
        return { status: 'unavailable' }
      }
    },
    async purgeBefore(beforeIso) {
      if (!isSupabaseConfigured()) return 0
      try {
        const { data, error } = await getSupabaseAdmin()
          .from(TABLE)
          .delete()
          .lt('created_at', beforeIso)
          .select('id')
        if (error) {
          logStoreError('consentRecords.purgeBefore', error)
          return 0
        }
        return data?.length ?? 0
      } catch (err) {
        console.error('[consentRecords.purgeBefore] hata:', (err as Error).message)
        return 0
      }
    },
  }
}

export async function recordConsentDecision(
  input: ConsentDecisionInput,
  store: ConsentRecordStore = supabaseConsentRecordStore(),
): Promise<ConsentDecisionResult> {
  if (input.subjectId !== null && !isUuid(input.subjectId)) return { ok: false, reason: 'invalid' }
  const subjectId = input.subjectId ?? randomUUID()
  const saved = await store.insert({
    subject_id: subjectId,
    analytics: input.analytics,
    marketing: input.marketing,
    policy_version: CONSENT_POLICY_VERSION,
    source: input.source,
  })
  return saved ? { ok: true, subjectId } : { ok: false, reason: 'unavailable' }
}

/** Sunucu aktarımından önce: bu kimliğin EN SON kararı geçerli sürümde pazarlama=açık mı? */
export async function verifyMarketingConsent(
  subjectId: string | null | undefined,
  store: ConsentRecordStore = supabaseConsentRecordStore(),
): Promise<ConsentVerification> {
  if (!subjectId || !isUuid(subjectId)) return { ok: false, reason: 'no_subject' }
  const latest = await store.latest(subjectId)
  if (latest.status === 'unavailable') return { ok: false, reason: 'unavailable' }
  if (latest.status === 'not_found') return { ok: false, reason: 'not_found' }
  if (latest.policy_version !== CONSENT_POLICY_VERSION) return { ok: false, reason: 'outdated_policy' }
  if (!latest.marketing) return { ok: false, reason: 'marketing_off' }
  return { ok: true, subjectId }
}
