/**
 * npx tsx scripts/test-meta-purchase.ts
 * Purchase (CAPI) hattı — bellek içi kalıcı kayıt + taklit Meta. Dışarı istek yok.
 * Senaryolar: izin yok, izin var, yinelenen/paralel bildirim, geçici hata,
 * kalıcı hata, geri çekme, doğrulanamayan izin, test ödemesi, tutar uyuşmazlığı,
 * iki ayrı sipariş, cron yeniden denemesi, ödenmeyen sipariş.
 */
import { CONSENT_POLICY_VERSION, serializeConsent } from '../src/lib/consent'
import type { ConsentRecordStore } from '../src/lib/consent-records'
import type { CapiConfig, CapiConfigResult } from '../src/lib/meta/config'
import type { CapiSendResult, CapiServerEvent } from '../src/lib/meta/capi'
import {
  processPaidOrderPurchase,
  purchaseEventIdForOrder,
  recordPurchaseAttribution,
  retryPendingMetaPurchases,
  type MetaPurchaseDeps,
} from '../src/lib/meta/purchase'
import type { MetaPurchaseStore, PurchaseEventRow } from '../src/lib/meta/purchase-store'
import type { Order, OrderItem } from '../src/types'

let passed = 0
function assert(cond: unknown, msg: string) {
  if (!cond) {
    console.error('FAIL:', msg)
    process.exit(1)
  }
  passed++
}

// ─── Bellek içi kayıtlar (Supabase davranışıyla aynı koşullar) ───
function memoryPurchaseStore(): MetaPurchaseStore & { rows: Map<string, PurchaseEventRow & { skip_reason?: string | null }> } {
  const rows = new Map<string, PurchaseEventRow & { skip_reason?: string | null }>()
  return {
    rows,
    async insertAttribution(row) {
      if (rows.has(row.event_id)) return 'exists'
      rows.set(row.event_id, {
        ...row,
        event_name: 'Purchase',
        status: 'awaiting_payment',
        attempts: 0,
        claimed_at: null,
        created_at: new Date(clock.now).toISOString(),
      })
      return 'inserted'
    },
    async get(eventId) {
      const r = rows.get(eventId)
      return r ? { ...r, match_data: r.match_data ? { ...r.match_data } : null } : null
    },
    async claim(row, staleBeforeIso, nowIso) {
      const cur = rows.get(row.event_id)
      if (!cur || cur.attempts !== row.attempts) return null
      const claimable =
        cur.status === 'awaiting_payment' ||
        cur.status === 'failed' ||
        (cur.status === 'sending' && (cur.claimed_at ?? '') < staleBeforeIso)
      if (!claimable) return null
      cur.status = 'sending'
      cur.attempts += 1
      cur.claimed_at = nowIso
      return { ...cur }
    },
    async finish(eventId, patch) {
      const cur = rows.get(eventId)
      if (!cur) return
      cur.status = patch.status
      if (patch.skip_reason !== undefined) cur.skip_reason = patch.skip_reason
      if (patch.wipeMatchData) cur.match_data = null
    },
    async listRetryable(sinceIso, staleBeforeIso, maxAttempts) {
      return [...rows.values()].filter(
        (r) =>
          (r.created_at ?? '') >= sinceIso &&
          r.attempts < maxAttempts &&
          (r.status === 'failed' ||
            (r.status === 'sending' && (r.claimed_at ?? '') < staleBeforeIso) ||
            (r.status === 'awaiting_payment' && (r.created_at ?? '') < staleBeforeIso)),
      )
    },
    async expireAwaiting(beforeIso) {
      let n = 0
      for (const r of rows.values()) {
        if (r.status === 'awaiting_payment' && (r.created_at ?? '') < beforeIso) {
          r.status = 'skipped'
          r.skip_reason = 'payment_not_completed'
          r.match_data = null
          n++
        }
      }
      return n
    },
    async purgeBefore() {
      return 0
    },
  }
}

function memoryConsentStore(): ConsentRecordStore & { set(subject: string, marketing: boolean): void; down: boolean } {
  const latest = new Map<string, boolean>()
  const store = {
    down: false,
    set(subject: string, marketing: boolean) {
      latest.set(subject, marketing)
    },
    async insert() {
      return true
    },
    async latest(subject: string) {
      if (store.down) return { status: 'unavailable' as const }
      if (!latest.has(subject)) return { status: 'not_found' as const }
      return { status: 'found' as const, marketing: latest.get(subject)!, policy_version: CONSENT_POLICY_VERSION }
    },
    async purgeBefore() {
      return 0
    },
  }
  return store
}

// ─── Taklit Meta ─────────────────────────────────────────────────
type MockMeta = {
  received: CapiServerEvent[]
  calls: number
  script: CapiSendResult[]
  send: MetaPurchaseDeps['send']
}
function mockMeta(): MockMeta {
  const m: MockMeta = {
    received: [],
    calls: 0,
    script: [],
    send: async (_config, events) => {
      m.calls++
      const next = m.script.shift() ?? { ok: true, eventsReceived: events.length }
      if (next.ok) m.received.push(...events)
      return next
    },
  }
  return m
}

const clock = { now: Date.parse('2026-12-21T12:00:00+03:00') }
const CONFIG: CapiConfig = {
  pixelId: '1484132159236188',
  accessToken: 'dummy',
  graphApiVersion: 'v24.0',
  baseUrl: 'http://127.0.0.1:4010',
  testEventCode: null,
  usingMockEndpoint: true,
}

function setup(configResult: CapiConfigResult = { ok: true, config: CONFIG }) {
  const store = memoryPurchaseStore()
  const consentStore = memoryConsentStore()
  const meta = mockMeta()
  const deps: Partial<MetaPurchaseDeps> = {
    store,
    consentStore,
    config: () => configResult,
    send: meta.send,
    now: () => clock.now,
    sleep: async () => {},
  }
  return { store, consentStore, meta, deps }
}

let orderSeq = 0
function makeOrder(overrides: Partial<Order> = {}): { order: Order; items: OrderItem[] } {
  orderSeq++
  const id = `00000000-0000-4000-8000-${String(orderSeq).padStart(12, '0')}`
  const order = {
    id,
    order_number: `DS-2026-${String(9000 + orderSeq)}`,
    customer_email: 'musteri@example.com',
    customer_phone: '05321234567',
    customer_name: 'Ayşe Yılmaz',
    payment_method: 'paytr',
    payment_status: 'pending',
    status: 'pending',
    total_amount: 6780,
    paid_at: null,
    is_test: false,
    ...overrides,
  } as unknown as Order
  const items = [
    {
      id: `item-${orderSeq}`,
      order_id: id,
      product_id: 'prod-kis-isigi',
      variant_id: 'var-kis-isigi',
      product_name: 'Kış Işığı',
      quantity: 1,
      unit_price: 6780,
    },
  ] as unknown as OrderItem[]
  return { order, items }
}

const SUBJECT = '1f0c2a3b-4c5d-4e6f-8a7b-9c0d1e2f3a4b'
function cookieFor(marketing: boolean, subject: string | null = SUBJECT) {
  const fbp = '_fbp=fb.1.1766300000000.1234567890'
  return `ds_consent=${serializeConsent({
    version: CONSENT_POLICY_VERSION,
    analytics: true,
    marketing,
    subjectId: subject,
    decidedAt: clock.now,
  })}; ${fbp}`
}

async function placeAndPay(
  ctx: ReturnType<typeof setup>,
  opts: { cookie: string | null; pay?: boolean; total?: number; kurus?: string; testMode?: boolean } = { cookie: null },
) {
  const { order, items } = makeOrder({ total_amount: opts.total ?? 6780 })
  const attribution = await recordPurchaseAttribution(
    { order, cookieHeader: opts.cookie, ip: '203.0.113.9', userAgent: 'Mozilla/5.0 Test' },
    ctx.deps,
  )
  if (opts.pay === false) return { order, items, attribution, outcome: null }
  const paid = { ...order, payment_status: 'captured', status: 'paid', paid_at: new Date(clock.now).toISOString() } as Order
  const outcome = await processPaidOrderPurchase(
    {
      order: paid,
      items,
      callbackTotalAmountKurus: opts.kurus ?? String(Math.round(Number(paid.total_amount) * 100)),
      testModePayment: opts.testMode,
    },
    ctx.deps,
  )
  return { order: paid, items, attribution, outcome }
}

async function main() {
  // 1) Yeni ziyaretçi / ret / analitik-yalnız: sıfır satış
  for (const [label, cookie] of [
    ['yeni ziyaretçi (çerez yok)', null],
    ['ret', cookieFor(false, null)],
    ['analitik-yalnız', cookieFor(false, null)],
  ] as const) {
    const ctx = setup()
    const r = await placeAndPay(ctx, { cookie })
    assert(!r.attribution.recorded, `${label}: eşleştirme kaydı yok`)
    assert(r.outcome?.status === 'skipped', `${label}: Purchase atlandı`)
    assert(ctx.meta.calls === 0 && ctx.store.rows.size === 0, `${label}: Meta'ya 0 çağrı, 0 kayıt`)
  }

  // 2) Çerezde m=1 ama sunucu kaydı yok (sahte çerez) → gönderim yok
  {
    const ctx = setup()
    const r = await placeAndPay(ctx, { cookie: cookieFor(true) })
    assert(!r.attribution.recorded && r.attribution.reason === 'consent_not_found', 'sahte izin çerezi reddedilir')
    assert(ctx.meta.calls === 0, 'sahte izin: Meta 0')
  }

  // 3) Pazarlama izni: tam bir satış
  const ctx = setup()
  ctx.consentStore.set(SUBJECT, true)
  const first = await placeAndPay(ctx, { cookie: cookieFor(true) })
  assert(first.attribution.recorded, 'izinli sipariş eşleştirmesi kaydedildi')
  assert(first.outcome?.status === 'sent', `izinli ödenmiş sipariş gönderildi: ${JSON.stringify(first.outcome)}`)
  assert(ctx.meta.received.length === 1, 'tam 1 Purchase')
  const ev = ctx.meta.received[0]!
  assert(ev.event_name === 'Purchase' && ev.event_id === purchaseEventIdForOrder(first.order.id), 'olay kimliği sipariş UUID’sinden')
  assert(ev.custom_data.currency === 'TRY' && ev.custom_data.value === 6780, `value TL 6780: ${ev.custom_data.value}`)
  assert(ev.custom_data.content_ids[0] === 'var-kis-isigi', 'içerik kimliği varyant')
  assert(ev.event_source_url === 'https://drsenol.shop/odeme', 'kaynak URL sabit, sipariş no yok')
  assert(ev.user_data.fbp === 'fb.1.1766300000000.1234567890' && ev.user_data.client_ip_address === '203.0.113.9', 'eşleştirme verisi')
  const serialized = JSON.stringify(ev)
  for (const pii of ['musteri@example.com', '05321234567', 'Ayşe', first.order.order_number, 'em', 'ph']) {
    if (pii === 'em' || pii === 'ph') assert(!(pii in ev.user_data), `user_data.${pii} yok`)
    else assert(!serialized.includes(pii), `olayda kişisel veri/erişim anahtarı yok: ${pii}`)
  }
  assert(ctx.store.rows.get(ev.event_id)?.match_data === null, 'gönderim sonrası eşleştirme verisi silindi')

  // 4) Yinelenen webhook + sayfa yenileme etkisi: yine 1
  const dup = await processPaidOrderPurchase({ order: first.order, items: first.items }, ctx.deps)
  assert(dup.status === 'duplicate', 'yinelenen bildirim no-op')
  assert(ctx.meta.received.length === 1, 'yinelenen bildirim sonrası hâlâ 1')

  // 5) Paralel iki bildirim: tek gönderim
  {
    const p = setup()
    p.consentStore.set(SUBJECT, true)
    const { order, items } = makeOrder()
    await recordPurchaseAttribution({ order, cookieHeader: cookieFor(true), ip: null, userAgent: null }, p.deps)
    const paid = { ...order, payment_status: 'captured', paid_at: new Date(clock.now).toISOString() } as Order
    const [a, b] = await Promise.all([
      processPaidOrderPurchase({ order: paid, items }, p.deps),
      processPaidOrderPurchase({ order: paid, items }, p.deps),
    ])
    assert(p.meta.received.length === 1, `paralel bildirim tek satış (${a.status}/${b.status})`)
  }

  // 6) Geçici ağ hatası → süreç içi yeniden deneme ile tek satış
  {
    const t = setup()
    t.consentStore.set(SUBJECT, true)
    t.meta.script = [
      { ok: false, retryable: true, error: 'ağ hatası' },
      { ok: false, retryable: true, error: 'HTTP 503' },
    ]
    const r = await placeAndPay(t, { cookie: cookieFor(true) })
    assert(r.outcome?.status === 'sent' && t.meta.calls === 3 && t.meta.received.length === 1, 'geçici hata sonrası tek satış')
    assert(r.outcome?.status === 'sent' && r.outcome.eventId === t.meta.received[0]!.event_id, 'yeniden denemede aynı olay kimliği')
  }

  // 7) Uzun kesinti → failed; cron yeniden dener; ikinci cron no-op
  {
    const t = setup()
    t.consentStore.set(SUBJECT, true)
    t.meta.script = [
      { ok: false, retryable: true, error: 'x' },
      { ok: false, retryable: true, error: 'x' },
      { ok: false, retryable: true, error: 'x' },
    ]
    const r = await placeAndPay(t, { cookie: cookieFor(true) })
    assert(r.outcome?.status === 'failed' && !r.outcome.final, 'kesintide failed (yeniden denenecek)')
    assert(t.store.rows.get(purchaseEventIdForOrder(r.order.id))?.match_data !== null, 'yeniden deneme için eşleştirme verisi korunur')
    const loader = async () => ({ order: r.order, items: r.items })
    const cron1 = await retryPendingMetaPurchases(loader, t.deps)
    assert(cron1.sent === 1 && t.meta.received.length === 1, 'cron tek satışı tamamladı')
    const cron2 = await retryPendingMetaPurchases(loader, t.deps)
    assert(cron2.retried === 0 && t.meta.received.length === 1, 'ikinci cron no-op')
  }

  // 8) Kalıcı 4xx → final failed, satış yok, veri silinir
  {
    const t = setup()
    t.consentStore.set(SUBJECT, true)
    t.meta.script = [{ ok: false, retryable: false, error: 'HTTP 400' }]
    const r = await placeAndPay(t, { cookie: cookieFor(true) })
    assert(r.outcome?.status === 'failed' && r.outcome.final && t.meta.received.length === 0, 'kalıcı hata: satış yok')
    assert(t.store.rows.get(purchaseEventIdForOrder(r.order.id))?.match_data === null, 'kalıcı hatada eşleştirme verisi silinir')
  }

  // 9) Sipariş sonrası, ödeme öncesi geri çekme → gönderim yok
  {
    const t = setup()
    t.consentStore.set(SUBJECT, true)
    const { order, items } = makeOrder()
    await recordPurchaseAttribution({ order, cookieHeader: cookieFor(true), ip: '1.1.1.1', userAgent: 'UA' }, t.deps)
    t.consentStore.set(SUBJECT, false)
    const paid = { ...order, payment_status: 'captured' } as Order
    const out = await processPaidOrderPurchase({ order: paid, items }, t.deps)
    assert(out.status === 'skipped' && out.reason === 'consent_marketing_off', 'geri çekme sonrası satış gönderilmez')
    assert(t.meta.calls === 0, 'geri çekme: Meta 0')
    assert(t.store.rows.get(purchaseEventIdForOrder(order.id))?.match_data === null, 'geri çekmede eşleştirme verisi silinir')
  }

  // 10) İzin doğrulanamıyor (DB kesintisi) → gönderim yok
  {
    const t = setup()
    t.consentStore.set(SUBJECT, true)
    const { order, items } = makeOrder()
    await recordPurchaseAttribution({ order, cookieHeader: cookieFor(true), ip: null, userAgent: null }, t.deps)
    t.consentStore.down = true
    const out = await processPaidOrderPurchase({ order: { ...order, payment_status: 'captured' } as Order, items }, t.deps)
    assert(out.status === 'skipped' && out.reason === 'consent_unavailable' && t.meta.calls === 0, 'doğrulanamayan izin: gönderim yok')
  }

  // 11) Ödeme iptal / başarısız / bekliyor → sıfır satış
  {
    const t = setup()
    t.consentStore.set(SUBJECT, true)
    const { order, items } = makeOrder()
    await recordPurchaseAttribution({ order, cookieHeader: cookieFor(true), ip: null, userAgent: null }, t.deps)
    for (const status of ['pending', 'failed', 'refunded']) {
      const out = await processPaidOrderPurchase({ order: { ...order, payment_status: status } as Order, items }, t.deps)
      assert(out.status === 'skipped' && out.reason === 'not_captured', `payment_status=${status}: satış yok`)
    }
    assert(t.meta.calls === 0, 'iptal/başarısız: Meta 0')
    // Ödenmeyen sipariş cron'da gönderilmez, 7 gün sonra eşleştirme verisi silinir
    clock.now += 8 * 24 * 60 * 60 * 1000
    const cron = await retryPendingMetaPurchases(async () => ({ order, items }), t.deps)
    assert(cron.expired === 1 && t.meta.calls === 0, 'ödenmeyen sipariş: veri silindi, satış yok')
    clock.now -= 8 * 24 * 60 * 60 * 1000
  }

  // 12) Test ödemesi gerçek uç noktaya gitmez
  {
    const realConfig: CapiConfigResult = { ok: true, config: { ...CONFIG, baseUrl: 'https://graph.facebook.com', usingMockEndpoint: false } }
    const t = setup(realConfig)
    t.consentStore.set(SUBJECT, true)
    const r = await placeAndPay(t, { cookie: cookieFor(true), testMode: true })
    assert(r.outcome?.status === 'skipped' && r.outcome.reason === 'test_payment' && t.meta.calls === 0, 'test ödemesi canlı veri setine gitmez')
  }

  // 13) Tutar uyuşmazlığı (bildirim tutarı sipariş tutarından düşük) → satış yok
  {
    const t = setup()
    t.consentStore.set(SUBJECT, true)
    const r = await placeAndPay(t, { cookie: cookieFor(true), total: 6780, kurus: '100' })
    assert(r.outcome?.status === 'skipped' && r.outcome.reason === 'amount_mismatch' && t.meta.calls === 0, 'tutar uyuşmazlığı')
    const inst = setup()
    inst.consentStore.set(SUBJECT, true)
    const ri = await placeAndPay(inst, { cookie: cookieFor(true), total: 6780, kurus: '712000' })
    assert(ri.outcome?.status === 'sent' && inst.meta.received[0]!.custom_data.value === 6780, 'taksit farkı value’ya eklenmez')
  }

  // 14) İki ayrı ödenmiş sipariş → iki satış, farklı kimlik
  {
    const t = setup()
    t.consentStore.set(SUBJECT, true)
    const a = await placeAndPay(t, { cookie: cookieFor(true), total: 6780 })
    const b = await placeAndPay(t, { cookie: cookieFor(true), total: 1470 })
    assert(a.outcome?.status === 'sent' && b.outcome?.status === 'sent', 'iki sipariş gönderildi')
    assert(t.meta.received.length === 2, 'tam iki satış')
    assert(t.meta.received[0]!.event_id !== t.meta.received[1]!.event_id, 'farklı olay kimlikleri')
    assert(t.meta.received[1]!.custom_data.value === 1470, 'ikinci tutar')
    await processPaidOrderPurchase({ order: a.order, items: a.items }, t.deps)
    await processPaidOrderPurchase({ order: b.order, items: b.items }, t.deps)
    assert(t.meta.received.length === 2, 'tekrarlar sonrası hâlâ iki')
  }

  // 15) CAPI kapalı / anahtar yok: hiçbir şey yazılmaz, hiçbir şey gönderilmez
  {
    const t = setup({ ok: false, reason: 'missing_token' })
    t.consentStore.set(SUBJECT, true)
    const r = await placeAndPay(t, { cookie: cookieFor(true) })
    assert(!r.attribution.recorded && r.outcome?.status === 'skipped' && t.store.rows.size === 0 && t.meta.calls === 0, 'anahtar yoksa sessiz')
  }

  // 16) Havale/EFT siparişi eşleştirilmez
  {
    const t = setup()
    t.consentStore.set(SUBJECT, true)
    const { order } = makeOrder({ payment_method: 'bank_transfer' } as Partial<Order>)
    const r = await recordPurchaseAttribution({ order, cookieHeader: cookieFor(true), ip: null, userAgent: null }, t.deps)
    assert(!r.recorded && r.reason === 'not_card_payment', 'havale siparişi kapsam dışı')
  }

  // 17) Kayıt tablosu yok (migration uygulanmamış) → sessizce atlanır
  {
    const t = setup()
    t.consentStore.set(SUBJECT, true)
    const broken: MetaPurchaseStore = {
      ...t.store,
      insertAttribution: async () => 'unavailable',
      get: async () => 'unavailable',
    }
    const deps = { ...t.deps, store: broken }
    const { order, items } = makeOrder()
    const a = await recordPurchaseAttribution({ order, cookieHeader: cookieFor(true), ip: null, userAgent: null }, deps)
    const o = await processPaidOrderPurchase({ order: { ...order, payment_status: 'captured' } as Order, items }, deps)
    assert(!a.recorded && o.status === 'skipped' && o.reason === 'store_unavailable' && t.meta.calls === 0, 'tablo yoksa gönderim yok')
  }

  console.log(`OK test-meta-purchase (${passed} assert)`)
}

main().catch((err) => {
  console.error(err)
  process.exit(1)
})
