/**
 * Yerel PostgREST'e karşı Supabase depoları (YEREL, gerçek proje değil):
 *   env $(node scripts/e2e/env.mjs | xargs) npx tsx scripts/e2e/test-stores-postgrest.ts
 * Bellek içi taklit depo PostgREST davranışını (ör. representation dönüşünde
 * filtrelerin güncel satıra yeniden uygulanması) yakalayamaz; bu test yakalar.
 */
import { randomUUID } from 'node:crypto'
import { supabaseMetaPurchaseStore } from '../../src/lib/meta/purchase-store'
import { recordConsentDecision, supabaseConsentRecordStore, verifyMarketingConsent } from '../../src/lib/consent-records'
import { getSupabaseAdmin } from '../../src/lib/supabase'

// order_id sütunu boş bırakılabilir; depo arayüzü yalnız gerçek siparişle çağrılır.
const NO_ORDER = null as unknown as string

let passed = 0
function assert(cond: unknown, msg: string) {
  if (!cond) {
    console.error('FAIL:', msg)
    process.exit(1)
  }
  passed++
}

if (!process.env.NEXT_PUBLIC_SUPABASE_URL?.startsWith('http://127.0.0.1')) {
  console.error('Bu test yalnız yerel PostgREST ile çalışır: env $(node scripts/e2e/env.mjs | xargs) npm run test:e2e:stores')
  process.exit(1)
}

;(async () => {
  const store = supabaseMetaPurchaseStore()
  const db = getSupabaseAdmin()
  const eventId = `purchase-${randomUUID().replace(/-/g, '')}`

  assert((await store.insertAttribution({ event_id: eventId, order_id: NO_ORDER, consent_subject_id: randomUUID(), match_data: { client_user_agent: 'e2e' } })) === 'inserted', 'ilk kayıt')
  assert((await store.insertAttribution({ event_id: eventId, order_id: NO_ORDER, consent_subject_id: randomUUID(), match_data: { client_user_agent: 'e2e' } })) === 'exists', 'aynı event_id ikinci kez eklenmez')

  const row = await store.get(eventId)
  assert(row && row !== 'unavailable' && row.status === 'awaiting_payment', 'satır okunur')
  if (!row || row === 'unavailable') return

  const now = new Date()
  const stale = new Date(now.getTime() - 120_000).toISOString()
  const [a, b] = await Promise.all([
    store.claim(row, stale, now.toISOString()),
    store.claim(row, stale, now.toISOString()),
  ])
  const winners = [a, b].filter((r) => r && r !== 'unavailable')
  assert(winners.length === 1, `eşzamanlı sahiplenmede tek kazanan (${winners.length})`)
  const won = winners[0] as Exclude<typeof a, null | 'unavailable'>
  assert(won.status === 'sending' && won.attempts === 1, 'kazanan güncel satırı alır')

  assert((await store.claim(row, stale, now.toISOString())) === null, 'eski attempts ile sahiplenme kaybeder')
  assert((await store.claim(won, stale, now.toISOString())) === null, 'taze sending satırı sahiplenilemez')
  const old = new Date(now.getTime() - 10 * 60_000).toISOString()
  await db.from('meta_capi_events').update({ claimed_at: old }).eq('event_id', eventId)
  const reclaimed = await store.claim({ ...won, claimed_at: old }, stale, now.toISOString())
  assert(reclaimed && reclaimed !== 'unavailable' && reclaimed.attempts === 2, 'takılı sending yeniden sahiplenilir')

  await store.finish(eventId, { status: 'sent', sent_at: now.toISOString(), value: 10, currency: 'TRY', wipeMatchData: true })
  const sent = await store.get(eventId)
  assert(sent && sent !== 'unavailable' && sent.status === 'sent' && sent.match_data === null, 'finish sent + match_data silinir')
  assert((await store.claim(sent as never, stale, now.toISOString())) === null, 'gönderilmiş satır sahiplenilemez')

  // Süresi dolan ödeme bekleyen kayıtlar: sayım doğru döner
  const expId = `purchase-${randomUUID().replace(/-/g, '')}`
  await store.insertAttribution({ event_id: expId, order_id: NO_ORDER, consent_subject_id: randomUUID(), match_data: { client_ip_address: '203.0.113.9' } })
  await db.from('meta_capi_events').update({ created_at: '2020-01-01T00:00:00Z' }).eq('event_id', expId)
  const expired = await store.expireAwaiting('2021-01-01T00:00:00Z')
  assert(expired === 1, `expireAwaiting sayımı (${expired})`)
  const exp = await store.get(expId)
  assert(exp && exp !== 'unavailable' && exp.status === 'skipped' && exp.match_data === null, 'süresi dolan kayıt atlanır, eşleşme silinir')
  assert((await store.purgeBefore('2021-01-01T00:00:00Z')) === 1, 'saklama süresi dolan kayıt silinir')
  await db.from('meta_capi_events').delete().eq('event_id', eventId)

  // İzin kaydı: son karar geçerli
  const consentStore = supabaseConsentRecordStore()
  const granted = await recordConsentDecision({ subjectId: null, analytics: true, marketing: true, source: 'banner_accept_all' }, consentStore)
  assert(granted.ok, 'izin kaydı')
  if (!granted.ok) return
  assert((await verifyMarketingConsent(granted.subjectId, consentStore)).ok, 'izin doğrulanır')
  await recordConsentDecision({ subjectId: granted.subjectId, analytics: false, marketing: false, source: 'withdraw' }, consentStore)
  const v = await verifyMarketingConsent(granted.subjectId, consentStore)
  assert(!v.ok && v.reason === 'marketing_off', 'geri çekme sonrası doğrulama reddedilir')
  const resync = await recordConsentDecision({ subjectId: null, analytics: true, marketing: true, source: 'resync' }, consentStore)
  assert(resync.ok, 'resync kaynağı kabul edilir')
  const unknown = await verifyMarketingConsent(randomUUID(), consentStore)
  assert(!unknown.ok && unknown.reason === 'not_found', 'kaydı olmayan kimlik reddedilir')

  console.log(`OK test-stores-postgrest (${passed} assert)`)
})().catch((err) => {
  console.error(err)
  process.exit(1)
})
