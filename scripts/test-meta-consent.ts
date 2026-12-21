/** npx tsx scripts/test-meta-consent.ts — izin modeli, URL temizliği, olay biçimi, CAPI taşıma, yapılandırma kapıları */
import {
  CONSENT_POLICY_VERSION,
  consentFromLegacyValue,
  hasAnalyticsConsent,
  hasMarketingConsent,
  isCurrentConsent,
  parseConsentCookieValue,
  readConsentFromCookieHeader,
  serializeConsent,
  type ConsentState,
} from '../src/lib/consent'
import { recordConsentDecision, verifyMarketingConsent, type ConsentRecordStore } from '../src/lib/consent-records'
import {
  hasSensitiveQuery,
  isMetaBrowserTrackingAllowed,
  isMetaSensitivePath,
  sanitizeUrlForMeta,
} from '../src/lib/meta/url'
import { buildMetaCustomData, cartSignature, isValidMetaEventId, newMetaEventId, toMetaMoney } from '../src/lib/meta/events'
import { buildCapiUserData, redactSecrets, sendCapiEvents, type CapiServerEvent } from '../src/lib/meta/capi'
import { getCapiConfig, isMetaPixelEnabled } from '../src/lib/meta/config'
import { isSameOriginRequest } from '../src/lib/request-origin'
import { isMissingRelationError } from '../src/lib/db-errors'

let passed = 0
function assert(cond: unknown, msg: string) {
  if (!cond) {
    console.error('FAIL:', msg)
    process.exit(1)
  }
  passed++
}

const SUBJECT = '0b6f4c1e-8d2a-4f7b-9c3e-1a2b3c4d5e6f'

function withEnv(vars: Record<string, string | undefined>, fn: () => void) {
  const saved: Record<string, string | undefined> = {}
  for (const k of Object.keys(vars)) {
    saved[k] = process.env[k]
    if (vars[k] === undefined) delete process.env[k]
    else process.env[k] = vars[k]
  }
  try {
    fn()
  } finally {
    for (const k of Object.keys(saved)) {
      if (saved[k] === undefined) delete process.env[k]
      else process.env[k] = saved[k]
    }
  }
}

// ─── İzin modeli ──────────────────────────────────────────────────
{
  const state: ConsentState = {
    version: CONSENT_POLICY_VERSION,
    analytics: true,
    marketing: true,
    subjectId: SUBJECT,
    decidedAt: 1766300000000,
  }
  const parsed = parseConsentCookieValue(serializeConsent(state))
  assert(parsed && parsed.marketing && parsed.analytics && parsed.subjectId === SUBJECT, 'çerez gidiş-dönüş')
  const header = `foo=1; ds_consent=${serializeConsent(state)}; _fbp=fb.1.1.2`
  assert(readConsentFromCookieHeader(header)?.subjectId === SUBJECT, 'Cookie başlığından okuma')
  assert(hasMarketingConsent(state), 'pazarlama açık')

  // Yeni ziyaretçi
  assert(!hasMarketingConsent(null) && !hasAnalyticsConsent(null), 'yeni ziyaretçi: hiçbir izin yok')
  assert(!isCurrentConsent(null), 'yeni ziyaretçi: bant gösterilir')

  // Eski analitik kabulü pazarlamaya dönüşmez
  const legacy = consentFromLegacyValue('accepted')
  assert(legacy && legacy.analytics && !legacy.marketing, 'eski kabul yalnız analitik')
  assert(!hasMarketingConsent(legacy), 'eski kabul pazarlama sayılmaz')
  assert(!isCurrentConsent(legacy), 'eski kabulde bant yeniden sorar')
  assert(consentFromLegacyValue('garbage') === null, 'bozuk eski değer yok sayılır')

  // Analitik-yalnız
  const analyticsOnly = { ...state, marketing: false, subjectId: null }
  assert(hasAnalyticsConsent(analyticsOnly) && !hasMarketingConsent(analyticsOnly), 'analitik-yalnız')

  // Eski sürüm pazarlama kararı geçersiz
  assert(!hasMarketingConsent({ ...state, version: '2026-01-01' }), 'eski politika sürümü pazarlama sayılmaz')

  // Bozuk/sahte çerez
  assert(parseConsentCookieValue('v%3Dx%26a%3D2%26m%3D1') === null, 'geçersiz bayrak reddedilir')
  const fakeSubject = parseConsentCookieValue(encodeURIComponent(`v=${CONSENT_POLICY_VERSION}&a=1&m=1&s=not-a-uuid&t=1`))
  assert(fakeSubject?.subjectId === null, 'UUID olmayan kimlik atılır')
}

// ─── Sunucu izin kaydı doğrulaması ────────────────────────────────
function memoryConsentStore(): ConsentRecordStore & { rows: { subject_id: string; marketing: boolean; policy_version: string }[] } {
  const rows: { subject_id: string; marketing: boolean; policy_version: string }[] = []
  return {
    rows,
    async insert(row) {
      rows.push(row)
      return true
    },
    async latest(subjectId) {
      const mine = rows.filter((r) => r.subject_id === subjectId)
      const last = mine[mine.length - 1]
      return last ? { status: 'found', marketing: last.marketing, policy_version: last.policy_version } : { status: 'not_found' }
    },
    async purgeBefore() {
      return 0
    },
  }
}

async function consentRecordTests() {
  const store = memoryConsentStore()
  const granted = await recordConsentDecision({ subjectId: null, analytics: true, marketing: true, source: 'banner_accept_all' }, store)
  assert(granted.ok, 'izin kaydı yazıldı')
  const subject = granted.ok ? granted.subjectId : ''
  assert((await verifyMarketingConsent(subject, store)).ok, 'kayıtlı izin doğrulanır')
  assert(!(await verifyMarketingConsent(SUBJECT, store)).ok, 'bilinmeyen kimlik doğrulanmaz')
  assert(!(await verifyMarketingConsent(null, store)).ok, 'kimliksiz doğrulanmaz')
  await recordConsentDecision({ subjectId: subject, analytics: true, marketing: false, source: 'withdraw' }, store)
  const after = await verifyMarketingConsent(subject, store)
  assert(!after.ok && after.reason === 'marketing_off', 'geri çekme sonrası doğrulanmaz')
  const unavailable: ConsentRecordStore = {
    insert: async () => false,
    latest: async () => ({ status: 'unavailable' }),
    purgeBefore: async () => 0,
  }
  const u = await verifyMarketingConsent(subject, unavailable)
  assert(!u.ok && u.reason === 'unavailable', 'tablo/DB yoksa doğrulanamaz → gönderim yok')
  const failInsert = await recordConsentDecision({ subjectId: null, analytics: false, marketing: true, source: 'preferences' }, unavailable)
  assert(!failInsert.ok, 'kayıt yazılamazsa izin kimliği verilmez')
  const bad = await recordConsentDecision({ subjectId: 'x', analytics: false, marketing: true, source: 'preferences' }, store)
  assert(!bad.ok, 'geçersiz kimlik reddedilir')
}

// ─── URL temizliği ────────────────────────────────────────────────
{
  const origin = 'https://drsenol.shop'
  const ad =
    '/urun/matcha-blend?utm_source=ig&utm_medium=paid_social&utm_campaign=drsenol_yilbasi_2026&utm_content=matcha-blend&utm_term=Instagram_Stories'
  const clean = sanitizeUrlForMeta(ad, origin)
  assert(clean === `${origin}${ad}`, 'reklam UTM parametreleri korunur')
  assert(isMetaBrowserTrackingAllowed('/urun/matcha-blend', ad.split('?')[1]!), 'reklam açılış sayfasında izinle Pixel çalışabilir')

  const dirty = sanitizeUrlForMeta('/urun/x?utm_source=ig&email=a@b.co&phone=05321234567&token=abc&no=DS-2026-0042&ref=foo', origin)
  assert(dirty === `${origin}/urun/x?utm_source=ig`, `hassas parametreler silinir: ${dirty}`)
  assert(sanitizeUrlForMeta('/urun/x?utm_content=ali@example.com', origin) === `${origin}/urun/x`, 'izinli anahtarda e-posta değeri silinir')
  assert(sanitizeUrlForMeta('/siparis/DS-2026-0042', origin) === null, 'sipariş sayfası URL olarak gönderilmez')
  assert(sanitizeUrlForMeta('/odeme/basarili?no=DS-2026-0042', origin) === null, 'ödeme dönüş sayfası gönderilmez')
  assert(sanitizeUrlForMeta('https://evil.example/urun/x', origin) === null, 'başka origin reddedilir')
  for (const p of ['/odeme', '/en/odeme/paytr/DS-2026-0001', '/siparis/DS-1', '/siparis-takibi', '/hesabim/siparisler', '/giris', '/kayit', '/admin', '/api/orders']) {
    assert(isMetaSensitivePath(p), `hassas yol: ${p}`)
  }
  for (const p of ['/', '/urun/kis-isigi-yilbasi', '/en/urun/matcha-blend', '/magaza', '/siparisler-hakkinda']) {
    assert(!isMetaSensitivePath(p), `hassas olmayan yol: ${p}`)
  }
  assert(hasSensitiveQuery('?email=x%40y.com'), 'email sorgusu hassas')
  assert(hasSensitiveQuery('?q=0532%20123%2045%2067'), 'telefon değeri hassas')
  assert(hasSensitiveQuery('?no=DS-2026-0042'), 'sipariş no hassas')
  assert(!hasSensitiveQuery('?utm_source=ig&fbclid=IwAR123'), 'reklam parametreleri hassas değil')
}

// ─── Olay biçimi ──────────────────────────────────────────────────
{
  assert(toMetaMoney('6780.00') === 6780 && toMetaMoney(NaN) === 0 && toMetaMoney(-5) === 0, 'para dönüşümü (kuruş yok)')
  const data = buildMetaCustomData(
    [
      { productId: 'p1', variantId: 'v1', quantity: 2, unitPrice: 6780 },
      { productId: 'p2', variantId: null, quantity: 1, unitPrice: 899.5 },
    ],
    { includeNumItems: true },
  )
  assert(data && data.currency === 'TRY', 'TRY')
  assert(data?.value === 14459.5, `value TL: ${data?.value}`)
  assert(JSON.stringify(data?.content_ids) === JSON.stringify(['v1', 'p2']), 'içerik kimliği = varyant (yoksa ürün)')
  assert(data?.num_items === 3, 'num_items')
  assert(buildMetaCustomData([]) === null, 'boş sepet olay üretmez')
  const id = newMetaEventId('atc')
  assert(isValidMetaEventId(id), 'olay kimliği biçimi')
  assert(!isValidMetaEventId('DS-2026-0042'), 'sipariş numarası olay kimliği olamaz')
  assert(cartSignature([{ productId: 'a', variantId: 'v', quantity: 1 }, { productId: 'b', variantId: null, quantity: 2 }]) ===
    cartSignature([{ productId: 'b', variantId: null, quantity: 2 }, { productId: 'a', variantId: 'v', quantity: 1 }]), 'sepet imzası sıradan bağımsız')
}

// ─── Yapılandırma kapıları ────────────────────────────────────────
withEnv(
  {
    NEXT_PUBLIC_META_PIXEL_ID: '1484132159236188',
    NEXT_PUBLIC_META_PIXEL_ENABLED: undefined,
    META_CAPI_ENABLED: undefined,
    META_CAPI_ACCESS_TOKEN: undefined,
    META_TEST_EVENT_CODE: undefined,
    META_GRAPH_API_BASE_URL: undefined,
    VERCEL_ENV: undefined,
    CLOUDFLARE_ENV: undefined,
  },
  () => {
    assert(!isMetaPixelEnabled(), 'Pixel varsayılan kapalı')
    const c = getCapiConfig()
    assert(!c.ok && c.reason === 'disabled', 'CAPI varsayılan kapalı')
    process.env.META_CAPI_ENABLED = '1'
    const noToken = getCapiConfig()
    assert(!noToken.ok && noToken.reason === 'missing_token', 'anahtar yoksa sessizce kapalı (checkout bozulmaz)')
    process.env.META_CAPI_ACCESS_TOKEN = 'dummy-token-for-tests'
    const preview = getCapiConfig()
    assert(!preview.ok && preview.reason === 'preview_without_test_target', 'önizlemede test hedefi olmadan gerçek veri setine gönderilmez')
    process.env.META_GRAPH_API_BASE_URL = 'http://127.0.0.1:4010'
    const mock = getCapiConfig()
    assert(mock.ok && mock.config.usingMockEndpoint && mock.config.baseUrl === 'http://127.0.0.1:4010', 'yerel taklit uç nokta')
    process.env.META_TEST_EVENT_CODE = 'TEST123'
    process.env.VERCEL_ENV = 'production'
    const live = getCapiConfig()
    assert(live.ok && live.config.baseUrl === 'https://graph.facebook.com', 'canlıda taklit uç nokta yok sayılır')
    assert(live.ok && live.config.testEventCode === null, 'canlıda Test Events kodu yok sayılır')
  },
)

// ─── CAPI taşıma ──────────────────────────────────────────────────
async function capiTests() {
  const config = {
    pixelId: '1484132159236188',
    accessToken: 'SECRET-TOKEN-123456',
    graphApiVersion: 'v24.0',
    baseUrl: 'http://mock.local',
    testEventCode: null,
    usingMockEndpoint: true,
  }
  const event: CapiServerEvent = {
    event_name: 'Purchase',
    event_time: 1766300000,
    event_id: 'purchase-abc123abc123',
    action_source: 'website',
    event_source_url: 'https://drsenol.shop/odeme',
    user_data: { client_ip_address: '1.2.3.4' },
    custom_data: buildMetaCustomData([{ productId: 'p', variantId: 'v', quantity: 1, unitPrice: 10 }])!,
  }
  let seenUrl = ''
  let seenBody = ''
  const ok = await sendCapiEvents(config, [event], {
    fetchImpl: (async (url: string, init: RequestInit) => {
      seenUrl = url
      seenBody = String(init.body)
      return new Response(JSON.stringify({ events_received: 1 }), { status: 200 })
    }) as unknown as typeof fetch,
  })
  assert(ok.ok, 'başarılı gönderim')
  assert(seenUrl === 'http://mock.local/v24.0/1484132159236188/events', `uç nokta: ${seenUrl}`)
  assert(!seenUrl.includes('SECRET'), 'erişim anahtarı URL’de değil')
  assert(JSON.parse(seenBody).access_token === config.accessToken, 'anahtar gövdede')

  const r500 = await sendCapiEvents(config, [event], {
    fetchImpl: (async () => new Response('{"error":{"message":"boom SECRET-TOKEN-123456"}}', { status: 503 })) as unknown as typeof fetch,
  })
  assert(!r500.ok && r500.retryable, '5xx yeniden denenebilir')
  assert(!r500.ok && !r500.error.includes('SECRET-TOKEN'), 'hata metninde anahtar yok')
  const r400 = await sendCapiEvents(config, [event], {
    fetchImpl: (async () => new Response('{"error":{"message":"Invalid parameter"}}', { status: 400 })) as unknown as typeof fetch,
  })
  assert(!r400.ok && !r400.retryable, '4xx kalıcı')
  const net = await sendCapiEvents(config, [event], {
    fetchImpl: (async () => {
      throw new TypeError('fetch failed')
    }) as unknown as typeof fetch,
  })
  assert(!net.ok && net.retryable, 'ağ hatası yeniden denenebilir')
  const slow = await sendCapiEvents(config, [event], {
    timeoutMs: 50,
    fetchImpl: ((_: string, init: RequestInit) =>
      new Promise((_resolve, reject) => {
        init.signal?.addEventListener('abort', () => reject(Object.assign(new Error('aborted'), { name: 'AbortError' })))
      })) as unknown as typeof fetch,
  })
  assert(!slow.ok && slow.retryable && slow.error === 'zaman aşımı', 'zaman aşımı')
  assert(redactSecrets('x?access_token=abc&y=1') === 'x?access_token=[REDACTED]&y=1', 'URL anahtar maskesi')

  const ud = buildCapiUserData({
    ip: '1.2.3.4',
    userAgent: 'UA',
    cookieHeader: '_fbp=fb.1.1766300000000.123456789; _fbc=fb.1.1766300000000.IwAR1234567890abc; email=a@b.co',
  })
  assert(ud.fbp && ud.fbc && ud.client_ip_address === '1.2.3.4', 'eşleştirme alanları')
  assert(Object.keys(ud).sort().join(',') === 'client_ip_address,client_user_agent,fbc,fbp', 'yalnız asgari alanlar (em/ph yok)')
  const badFbp = buildCapiUserData({ ip: null, userAgent: null, cookieHeader: '_fbp=<script>' })
  assert(!badFbp.fbp, 'geçersiz _fbp atılır')
}

// ─── Tablo yok sınıflandırması ────────────────────────────────────
{
  assert(isMissingRelationError({ code: 'PGRST205', message: "Could not find the table 'public.x'" }), 'PGRST205')
  assert(isMissingRelationError({ code: '42P01', message: 'relation "x" does not exist' }), '42P01')
  assert(isMissingRelationError({}, 404), 'gövdesiz 404 (return=minimal)')
  assert(!isMissingRelationError({ code: '23514', message: 'check constraint' }, 400), 'kısıt hatası tablo yok sayılmaz')
  assert(!isMissingRelationError({ code: 'PGRST116', message: 'no rows' }, 404), 'kodlu 404 tablo yok sayılmaz')
}

// ─── Origin kontrolü ──────────────────────────────────────────────
{
  const same = new Request('https://drsenol.shop/api/consent', { method: 'POST', headers: { host: 'drsenol.shop', origin: 'https://drsenol.shop' } })
  const cross = new Request('https://drsenol.shop/api/consent', { method: 'POST', headers: { host: 'drsenol.shop', origin: 'https://evil.example' } })
  const none = new Request('https://drsenol.shop/api/consent', { method: 'POST', headers: { host: 'drsenol.shop' } })
  assert(isSameOriginRequest(same), 'aynı origin kabul')
  assert(!isSameOriginRequest(cross), 'yabancı origin red')
  assert(!isSameOriginRequest(none), 'origin yoksa red')
}

// ─── Tarayıcı izin deposu (sahte DOM) ─────────────────────────────
async function browserStorageTests() {
  const jar = new Map<string, string>()
  const session = new Map<string, string>()
  const posted: { marketing: boolean; source: string }[] = []
  let respond: () => Promise<Response> = async () => Response.json({ ok: true, subjectId: SUBJECT })

  const g = globalThis as unknown as Record<string, unknown>
  g.document = {
    get cookie() {
      return [...jar].map(([k, v]) => `${k}=${v}`).join('; ')
    },
    set cookie(raw: string) {
      const [pair, ...attrs] = raw.split(';').map((p) => p.trim())
      const eq = pair.indexOf('=')
      const name = pair.slice(0, eq)
      if (attrs.some((a) => /^max-age=0$/i.test(a))) jar.delete(name)
      else jar.set(name, pair.slice(eq + 1))
    },
  }
  const storage = (m: Map<string, string>) => ({
    getItem: (k: string) => m.get(k) ?? null,
    setItem: (k: string, v: string) => void m.set(k, v),
    removeItem: (k: string) => void m.delete(k),
  })
  g.window = {
    location: { protocol: 'https:' },
    localStorage: storage(new Map()),
    sessionStorage: storage(session),
    dispatchEvent: () => true,
  }
  g.CustomEvent = class {
    constructor(public type: string, public init?: unknown) {}
  }
  const realFetch = globalThis.fetch
  globalThis.fetch = (async (_url: string, init: RequestInit) => {
    posted.push(JSON.parse(String(init.body)))
    assert(init.keepalive === true, 'izin isteği keepalive ile gider')
    return respond()
  }) as typeof fetch

  const store = await import('../src/lib/cookie-consent-storage')
  const subjectInCookie = () => store.readConsentState()?.subjectId ?? null
  try {
    // Ret: sunucuya istek yok
    await store.saveConsentChoice({ analytics: false, marketing: false, source: 'banner_reject_all' })
    assert(posted.length === 0, 'pazarlama hiç verilmediyse sunucuya istek yok')
    assert(store.hasMarketingConsentNow() === false, 'ret → pazarlama kapalı')

    // Kabul yarıda kaldı (sayfa değişti / ağ hatası): çerez m=1, kimlik yok
    respond = async () => {
      throw new TypeError('aborted')
    }
    await store.saveConsentChoice({ analytics: true, marketing: true, source: 'banner_accept_all' })
    assert(store.hasMarketingConsentNow() === true, 'kabul tarayıcı kapısını hemen açar')
    assert(subjectInCookie() === null, 'sunucu kaydı yoksa kimlik yok')

    // Sonraki sayfa: sunucu 503 → kimlik yok, aynı oturumda tekrar POST yok
    respond = async () => new Response('{}', { status: 503 })
    posted.length = 0
    await store.syncPendingConsent()
    await store.syncPendingConsent()
    assert(posted.length === 1, `sunucu reddinde oturumda tek yeniden deneme (${posted.length})`)
    assert(subjectInCookie() === null, '503 sonrası kimlik yazılmaz')

    // Yeni oturum: kayıt başarılı → kimlik çereze yazılır, kaynak resync
    session.clear()
    respond = async () => Response.json({ ok: true, subjectId: SUBJECT })
    posted.length = 0
    await store.syncPendingConsent()
    assert(posted.length === 1 && posted[0].source === 'resync' && posted[0].marketing === true, 'resync kaydı')
    assert(subjectInCookie() === SUBJECT, 'resync sonrası kimlik çerezde')
    await store.syncPendingConsent()
    assert(posted.length === 1, 'kimlik varken yeniden kayıt yok')

    // Geri çekme sunucuya yazılamadı → tarayıcı kapısı kapalı, kimlik kalır
    respond = async () => new Response('{}', { status: 503 })
    posted.length = 0
    await store.saveConsentChoice({ analytics: false, marketing: false, source: 'withdraw' })
    assert(store.hasMarketingConsentNow() === false, 'geri çekme kapıyı hemen kapatır')
    assert(subjectInCookie() === SUBJECT, 'yazılamayan geri çekmede kimlik kalır')
    assert(posted[0]?.source === 'withdraw' && posted[0]?.marketing === false, 'geri çekme isteği')

    // Sonraki sayfa: geri çekme yeniden gönderilir ve kimlik silinir
    respond = async () => Response.json({ ok: true, subjectId: null })
    posted.length = 0
    await store.syncPendingConsent()
    assert(posted.length === 1 && posted[0].source === 'withdraw', 'bekleyen geri çekme yeniden gönderilir')
    assert(subjectInCookie() === null, 'geri çekme kaydedilince kimlik silinir')
    await store.syncPendingConsent()
    assert(posted.length === 1, 'tamamlanan geri çekme tekrar gönderilmez')

    // InitiateCheckout: sepet başına bir kez, ağ hatasında yeniden denenebilir,
    // Pixel'i bırakmak için yenilenen sayfada gönderilmez.
    const prevPixel = process.env.NEXT_PUBLIC_META_PIXEL_ID
    process.env.NEXT_PUBLIC_META_PIXEL_ID = '1484132159236188'
    try {
      respond = async () => Response.json({ ok: true, subjectId: SUBJECT })
      await store.saveConsentChoice({ analytics: true, marketing: true, source: 'banner_accept_all' })
      const { sendInitiateCheckout } = await import('../src/lib/meta/initiate-checkout')
      const pixel = await import('../src/lib/meta/pixel-client')
      const lines = [{ productId: SUBJECT, variantId: null, quantity: 1 }]
      const icPosts: string[] = []
      let icFail = true
      globalThis.fetch = (async (url: string) => {
        icPosts.push(url)
        if (icFail) throw new TypeError('network')
        return Response.json({ ok: true, sent: true })
      }) as typeof fetch
      assert(sendInitiateCheckout(lines), 'IC gönderilir')
      await new Promise((r) => setTimeout(r, 0))
      icFail = false
      assert(sendInitiateCheckout(lines), 'ağ hatasından sonra aynı sepet yeniden denenir')
      await new Promise((r) => setTimeout(r, 0))
      assert(!sendInitiateCheckout(lines), 'başarılı gönderimden sonra aynı sepet tekrar gönderilmez')
      assert(sendInitiateCheckout([{ ...lines[0], quantity: 2 }]), 'sepet değişince yeni IC')
      ;(globalThis as unknown as { window: { location: Record<string, unknown> } }).window.location.reload = () => {}
      pixel.reloadWithoutPixel()
      assert(!sendInitiateCheckout([{ ...lines[0], quantity: 3 }]), 'yenilenen (Pixel bırakan) sayfada IC yok')
      assert(icPosts.length === 3 && icPosts.every((u) => u === '/api/meta/events'), `IC istek sayısı (${icPosts.length})`)
      pixel.__resetPixelClientForTests()
      await store.saveConsentChoice({ analytics: false, marketing: false, source: 'banner_reject_all' })
      assert(!sendInitiateCheckout([{ ...lines[0], quantity: 4 }]), 'izin yokken IC yok')
    } finally {
      if (prevPixel === undefined) delete process.env.NEXT_PUBLIC_META_PIXEL_ID
      else process.env.NEXT_PUBLIC_META_PIXEL_ID = prevPixel
    }
  } finally {
    globalThis.fetch = realFetch
    delete g.document
    delete g.window
    delete g.CustomEvent
  }
}

;(async () => {
  await consentRecordTests()
  await capiTests()
  await browserStorageTests()
  console.log(`OK test-meta-consent (${passed} assert)`)
})().catch((err) => {
  console.error(err)
  process.exit(1)
})
