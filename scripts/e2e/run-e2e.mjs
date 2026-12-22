// ═══════════════════════════════════════════════════════════════
// Meta ölçüm + izin + kampanya — uçtan uca tarayıcı testleri (YEREL)
// Ön koşul: yerel PostgREST + scripts/e2e/services.mjs + `next start -p 3100`
// (scripts/e2e/env.mjs ortamı ile). Dışarıya hiçbir istek gitmez:
//   ─ connect.facebook.net/fbevents.js → kayıt yapan sahte betik
//   ─ diğer tüm dış alan adları → iptal + sayım
//   ─ PayTR iframe başlatma → sahte yanıt; ödeme bildirimi imzalı POST ile
//   ─ Conversions API → yerel taklit uç (:4010)
// Kullanım: node scripts/e2e/run-e2e.mjs [--video <dizin>] [--only <ad>]
// ═══════════════════════════════════════════════════════════════

import assert from 'node:assert/strict'
import { createHmac } from 'node:crypto'
import { execFileSync } from 'node:child_process'
import http from 'node:http'
import { chromium } from 'playwright-core'
import { E2E_ORIGIN, PAYTR_TEST } from './env.mjs'

const ORIGIN = E2E_ORIGIN
const META = 'http://127.0.0.1:4010'
const CHROME = process.env.CHROME_PATH || '/usr/local/bin/google-chrome'
const argv = process.argv.slice(2)
const VIDEO_DIR = argv.includes('--video') ? argv[argv.indexOf('--video') + 1] : null
const ONLY = argv.includes('--only') ? argv[argv.indexOf('--only') + 1] : null

const AD_QUERY =
  'utm_source=ig&utm_medium=paid_social&utm_campaign=drsenol_yilbasi_2026&utm_content=matcha-blend&utm_term=Instagram_Stories'
const AD_SLUGS = ['klasik-tanisma-paketi', 'matcha-blend', 'superblend-5']
const V = {
  kis: 'b0000000-0000-4000-8000-000000000001',
  matcha250: 'b0000000-0000-4000-8000-000000000021',
  matcha500: 'b0000000-0000-4000-8000-000000000022',
  superblend: 'b0000000-0000-4000-8000-000000000003',
}

// ─── Yardımcılar ──────────────────────────────────────────────────
const sleep = (ms) => new Promise((r) => setTimeout(r, ms))

function sql(query) {
  return execFileSync('sudo', ['-u', 'postgres', 'psql', '-tA', '-d', 'drsenol_e2e', '-c', query], {
    encoding: 'utf8',
  }).trim()
}

async function metaState() {
  return (await fetch(`${META}/__events`)).json()
}
async function metaReset() {
  await fetch(`${META}/__reset`, { method: 'POST' })
}
async function metaFailNext(n) {
  await fetch(`${META}/__fail?n=${n}`, { method: 'POST' })
}

async function waitFor(fn, { timeout = 10000, interval = 200, label = 'koşul' } = {}) {
  const start = Date.now()
  let last
  while (Date.now() - start < timeout) {
    last = await fn()
    if (last) return last
    await sleep(interval)
  }
  throw new Error(`zaman aşımı: ${label}`)
}

async function serverEvents(name) {
  const s = await metaState()
  return name ? s.events.filter((e) => e.event_name === name) : s.events
}

function rawRequest({ method = 'GET', path, headers = {} }) {
  return new Promise((resolve, reject) => {
    const u = new URL(ORIGIN)
    const req = http.request({ host: u.hostname, port: u.port, method, path, headers }, (res) => {
      res.resume()
      res.on('end', () => resolve({ status: res.statusCode, location: res.headers.location ?? null }))
    })
    req.on('error', reject)
    req.end()
  })
}

async function paytrCallback(orderNumber, { status = 'success', totalKurus, testMode = '1', badHash = false } = {}) {
  const oid = orderNumber.replace(/[^a-zA-Z0-9]/g, '')
  const total = String(totalKurus)
  let hash = createHmac('sha256', PAYTR_TEST.merchantKey)
    .update(oid + PAYTR_TEST.merchantSalt + status + total)
    .digest('base64')
  if (badHash) hash = 'x' + hash.slice(1)
  const body = new URLSearchParams({
    merchant_oid: oid,
    status,
    total_amount: total,
    hash,
    payment_type: 'card',
    currency: 'TL',
    payment_amount: total,
    installment_count: '1',
    test_mode: testMode,
    ...(status !== 'success' ? { failed_reason_code: '6', failed_reason_msg: 'Musteri iptal' } : {}),
  })
  const res = await fetch(`${ORIGIN}/api/payments/paytr/callback`, {
    method: 'POST',
    headers: { 'content-type': 'application/x-www-form-urlencoded' },
    body,
  })
  return { status: res.status, text: await res.text() }
}

function orderTotalKurus(orderNumber) {
  const v = Number(sql(`select total_amount from orders where order_number='${orderNumber}'`))
  return Math.round(v * 100)
}

// ─── Sahte Meta Pixel betiği ──────────────────────────────────────
// Gerçek fbevents.js gibi kuyruğu boşaltır, 'consent revoke' sonrası
// iletimi durdurur, init'te _fbp (ve fbclid varsa _fbc) yazar.
const FAKE_PIXEL = `(function(){
  var fbq = window.fbq; if (!fbq) return;
  var granted = true;
  function rec(args){
    args = Array.prototype.slice.call(args);
    var cmd = args[0];
    if (cmd === 'consent') granted = args[1] === 'grant';
    if (cmd === 'init') {
      if (!/(?:^|; )_fbp=/.test(document.cookie)) document.cookie = '_fbp=fb.1.' + Date.now() + '.' + Math.floor(Math.random()*1e9) + '; path=/; max-age=7776000';
      var fbclid = new URLSearchParams(location.search).get('fbclid');
      if (fbclid) document.cookie = '_fbc=fb.1.' + Date.now() + '.' + fbclid + '; path=/; max-age=7776000';
    }
    var transmitted = cmd === 'track' && granted;
    try { window.__e2eMeta({ args: JSON.parse(JSON.stringify(args)), href: location.href, transmitted: transmitted }); } catch (e) {}
  }
  fbq.callMethod = function(){ rec(arguments) };
  var q = fbq.queue || []; fbq.queue = [];
  for (var i = 0; i < q.length; i++) rec(q[i]);
})();`

// ─── Tarayıcı bağlamı ─────────────────────────────────────────────
let browser
const report = { scenarios: [], external: {} }

async function newSession(name, { mobile = false } = {}) {
  const viewport = mobile ? { width: 390, height: 844 } : { width: 1280, height: 900 }
  const context = await browser.newContext({
    viewport,
    isMobile: mobile,
    hasTouch: mobile,
    locale: 'tr-TR',
    ...(VIDEO_DIR ? { recordVideo: { dir: `${VIDEO_DIR}/${name}`, size: viewport } } : {}),
  })
  const s = { name, context, calls: [], pixelScriptLoads: 0, external: {}, failValidateOnce: false }
  await context.exposeBinding('__e2eMeta', (_src, rec) => s.calls.push(rec))
  if (VIDEO_DIR) await context.addInitScript({ path: new URL('./cursor-overlay.js', import.meta.url).pathname })
  await context.route('**/*', async (route) => {
    const url = new URL(route.request().url())
    const local = url.hostname === '127.0.0.1' || url.hostname === 'localhost'
    if (!local) {
      if (url.hostname === 'connect.facebook.net' && url.pathname.endsWith('/fbevents.js')) {
        s.pixelScriptLoads++
        return route.fulfill({ status: 200, contentType: 'application/javascript', body: FAKE_PIXEL })
      }
      s.external[url.hostname] = (s.external[url.hostname] || 0) + 1
      report.external[url.hostname] = (report.external[url.hostname] || 0) + 1
      return route.abort()
    }
    if (url.pathname === '/api/payments/paytr/init') {
      return route.fulfill({ status: 200, contentType: 'application/json', body: '{"ok":true,"iframe_url":"about:blank"}' })
    }
    if (url.pathname === '/api/cart/validate' && s.failValidateOnce) {
      s.failValidateOnce = false
      return route.fulfill({ status: 503, contentType: 'application/json', body: '{"ok":false,"message":"geçici"}' })
    }
    return route.continue()
  })
  const page = await context.newPage()
  if (process.env.E2E_DEBUG) {
    page.on('response', async (r) => {
      if (/\/api\/(meta|consent)/.test(r.url())) console.log('  [debug]', r.request().method(), r.url(), r.status(), await r.text().catch(() => ''))
    })
    page.on('requestfailed', (r) => console.log('  [debug] failed', r.url(), r.failure()?.errorText))
  }
  s.page = page
  s.browserTracks = (name) =>
    s.calls.filter((c) => c.transmitted && c.args[0] === 'track' && (!name || c.args[1] === name))
  s.cookies = async () => Object.fromEntries((await context.cookies()).map((c) => [c.name, c.value]))
  return s
}

async function closeSession(s) {
  await s.context.close()
}

async function goto(s, path) {
  await s.page.goto(`${ORIGIN}${path}`, { waitUntil: 'load' })
  await s.page.waitForLoadState('networkidle').catch(() => {})
}

async function consentAction(s, action) {
  const btn = s.page.locator(`[data-cookie-action="${action}"]`)
  await btn.waitFor({ state: 'visible', timeout: 10000 })
  await btn.hover()
  await btn.click()
}

async function savePreferences(s, { analytics, marketing }) {
  const a = s.page.locator('input[name="analytics"]')
  const m = s.page.locator('input[name="marketing"]')
  await a.waitFor({ state: 'visible' })
  for (const [input, want] of [[a, analytics], [m, marketing]]) {
    if ((await input.isChecked()) === want) continue
    const track = input.locator('xpath=following-sibling::*[1]')
    await track.hover()
    await input.setChecked(want, { force: true })
  }
  await consentAction(s, 'save')
}

async function openFooterPreferences(s) {
  const link = s.page.locator('[data-cookie-preferences-link]').first()
  await link.scrollIntoViewIfNeeded()
  await link.hover()
  await link.click()
}

function addButton(s) {
  return s.page.locator('button:visible', { hasText: /Sepete ekle/i }).first()
}

async function waitValidated(s) {
  await s.page.waitForResponse((r) => r.url().includes('/api/cart/validate'), { timeout: 10000 }).catch(() => {})
  await sleep(400)
}

async function addToCart(s, { dbl = false } = {}) {
  const btn = addButton(s)
  await btn.waitFor({ state: 'visible' })
  await btn.hover()
  const validated = s.page.waitForResponse((r) => r.url().includes('/api/cart/validate'), { timeout: 10000 }).catch(() => null)
  if (dbl) await btn.dblclick()
  else await btn.click()
  await validated
  await sleep(600)
}

async function cartQuantity(s) {
  return s.page.evaluate(() => {
    try {
      const raw = JSON.parse(localStorage.getItem('drsenol-cart') || 'null')
      const items = Array.isArray(raw) ? raw : raw?.items || []
      return items.reduce((n, i) => n + Number(i.quantity || 0), 0)
    } catch {
      return -1
    }
  })
}

async function goCheckoutViaDrawer(s) {
  const cta = s.page.locator('a:visible', { hasText: 'Ödemeye geç' }).first()
  await cta.waitFor({ state: 'visible', timeout: 10000 })
  await cta.hover()
  await Promise.all([s.page.waitForURL(/\/odeme$/, { timeout: 15000 }), cta.click()])
  await s.page.waitForLoadState('load')
  await s.page.locator('#email').waitFor({ state: 'visible', timeout: 15000 })
  await sleep(800)
}

const CUSTOMER = {
  email: 'e2e.musteri@example.com',
  name: 'Test Müşteri',
  phone: '05321234567',
  address: 'Test Mah. Deneme Sok. No 1',
  city: 'İstanbul',
  district: 'Kadıköy',
}

async function placeCardOrder(s) {
  const p = s.page
  await p.fill('#email', CUSTOMER.email)
  await p.fill('#customer_name', CUSTOMER.name)
  await p.fill('#phone', CUSTOMER.phone)
  await p.fill('#address1', CUSTOMER.address)
  await p.fill('#city', CUSTOMER.city)
  await p.fill('#district', CUSTOMER.district)
  const submit = p.locator('button[type="submit"].ck-btn-primary')
  await submit.hover()
  await Promise.all([p.waitForURL(/\/odeme\/paytr\//, { timeout: 20000 }), submit.click()])
  const orderNumber = decodeURIComponent(p.url().split('/odeme/paytr/')[1].split(/[?#]/)[0])
  assert.match(orderNumber, /^DS-\d{4}-\d+$/)
  await sleep(500)
  return orderNumber
}

function attribution(orderNumber) {
  const row = sql(
    `select coalesce(string_agg(e.status || '|' || coalesce(e.skip_reason,'') || '|' || e.attempts || '|' || (e.match_data is not null), ','), '') from meta_capi_events e join orders o on o.id = e.order_id where o.order_number='${orderNumber}'`,
  )
  if (!row) return null
  const [status, skip, attempts, hasMatch] = row.split('|')
  return { status, skip, attempts: Number(attempts), hasMatch: hasMatch === 'true' }
}

function noPiiIn(value, label) {
  const text = JSON.stringify(value)
  for (const needle of [CUSTOMER.email, CUSTOMER.phone, 'Müşteri', 'Kadıköy', 'DS-20', 'DS20', 'access_token', 'e2e-dummy-token']) {
    assert.ok(!text.includes(needle), `${label}: hassas veri sızdı (${needle})`)
  }
}

function expectNoMetaArtifacts(cookies, label) {
  assert.ok(!('_fbp' in cookies), `${label}: _fbp çerezi olmamalı`)
  assert.ok(!('_fbc' in cookies), `${label}: _fbc çerezi olmamalı`)
}

// ─── Senaryolar ───────────────────────────────────────────────────
const scenarios = []
function scenario(name, fn) {
  scenarios.push({ name, fn })
}

// Ortak "satın alma yolculuğu": ürün → sepete ekle → ödeme → kartla sipariş → PayTR bildirimi
async function journey(s, { slug = 'matcha-blend', withOrder = true } = {}) {
  await goto(s, `/urun/${slug}?${AD_QUERY}`)
  await sleep(800)
  await addToCart(s)
  await goCheckoutViaDrawer(s)
  if (!withOrder) return null
  const orderNumber = await placeCardOrder(s)
  const cb = await paytrCallback(orderNumber, { totalKurus: orderTotalKurus(orderNumber) })
  assert.equal(cb.status, 200)
  assert.equal(cb.text, 'OK')
  await waitFor(() => sql(`select payment_status from orders where order_number='${orderNumber}'`) === 'captured', {
    label: 'ödeme captured',
  })
  return orderNumber
}

async function settle(ms = 2500) {
  await sleep(ms)
}

function record(name, s, server, extra = {}) {
  const browserCounts = {}
  for (const c of s.browserTracks()) browserCounts[c.args[1]] = (browserCounts[c.args[1]] || 0) + 1
  const serverCounts = {}
  for (const e of server) serverCounts[e.event_name] = (serverCounts[e.event_name] || 0) + 1
  report.scenarios.push({ name, browser: browserCounts, server: serverCounts, pixelScriptLoads: s.pixelScriptLoads, ...extra })
}

scenario('consent: yeni ziyaretçi (karar yok)', async () => {
  await metaReset()
  const s = await newSession('yeni-ziyaretci')
  await goto(s, '/')
  await s.page.locator('[data-cookie-consent="banner"]').waitFor({ state: 'visible' })
  const orderNumber = await journey(s)
  await settle()
  const server = await serverEvents()
  assert.equal(s.pixelScriptLoads, 0, 'Pixel betiği yüklenmemeli')
  assert.equal(s.calls.length, 0, 'fbq çağrısı olmamalı')
  assert.equal(server.length, 0, 'sunucu olayı olmamalı')
  expectNoMetaArtifacts(await s.cookies(), 'yeni ziyaretçi')
  assert.equal(attribution(orderNumber), null, 'izin yokken Purchase kaydı açılmamalı')
  const html = await s.page.content()
  assert.ok(!html.includes('facebook.com/tr'), 'noscript piksel görseli olmamalı')
  record('Yeni ziyaretçi (karar yok)', s, server, { order: 'ödendi', purchaseRow: 'yok' })
  await closeSession(s)
})

scenario('consent: yalnız analiz', async () => {
  await metaReset()
  const s = await newSession('yalniz-analiz')
  await goto(s, '/')
  await consentAction(s, 'manage')
  const m = s.page.locator('input[name="marketing"]')
  assert.equal(await m.isChecked(), false, 'pazarlama varsayılan KAPALI olmalı')
  await savePreferences(s, { analytics: true, marketing: false })
  const cookie = decodeURIComponent((await s.cookies()).ds_consent || '')
  assert.match(cookie, /a=1/)
  assert.match(cookie, /m=0/)
  assert.ok(!/s=/.test(cookie), 'pazarlama yokken kimlik tutulmamalı')
  const orderNumber = await journey(s)
  await settle()
  const server = await serverEvents()
  assert.equal(s.pixelScriptLoads, 0)
  assert.equal(server.length, 0)
  expectNoMetaArtifacts(await s.cookies(), 'yalnız analiz')
  assert.equal(attribution(orderNumber), null)
  record('Yalnız analiz izni', s, server, { order: 'ödendi', purchaseRow: 'yok' })
  await closeSession(s)
})

scenario('consent: tümünü reddet', async () => {
  await metaReset()
  const s = await newSession('reddet')
  await goto(s, '/')
  await consentAction(s, 'reject')
  const cookie = decodeURIComponent((await s.cookies()).ds_consent || '')
  assert.match(cookie, /a=0/)
  assert.match(cookie, /m=0/)
  const orderNumber = await journey(s)
  await settle()
  const server = await serverEvents()
  assert.equal(s.pixelScriptLoads, 0)
  assert.equal(server.length, 0)
  expectNoMetaArtifacts(await s.cookies(), 'reddet')
  assert.equal(attribution(orderNumber), null)
  record('Tümünü reddet', s, server, { order: 'ödendi', purchaseRow: 'yok' })
  await closeSession(s)
})

scenario('consent: pazarlama kabul (tam yolculuk + çift tık + yenileme + sahte başarı URL)', async () => {
  await metaReset()
  const s = await newSession('pazarlama-kabul')
  await goto(s, '/')
  assert.equal(s.pixelScriptLoads, 0, 'karar öncesi Pixel yüklenmemeli')
  await consentAction(s, 'accept')
  await waitFor(() => s.browserTracks('PageView').length === 1, { label: 'PageView kabul sonrası' })
  const subject = sql(`select subject_id from consent_records order by id desc limit 1`)
  assert.match(subject, /^[0-9a-f-]{36}$/)

  // Ürün sayfası → ViewContent (tek)
  await goto(s, `/urun/matcha-blend?${AD_QUERY}`)
  await waitFor(() => s.browserTracks('ViewContent').length === 1, { label: 'ViewContent' })
  const vc = s.browserTracks('ViewContent')[0]
  assert.deepEqual(vc.args[2].content_ids, [V.matcha250])
  assert.equal(vc.args[2].currency, 'TRY')
  assert.match(vc.args[3].eventID, /^vc-/)

  // Çift tık → tek ekleme, tek AddToCart
  await addToCart(s, { dbl: true })
  await waitFor(() => s.browserTracks('AddToCart').length >= 1, { label: 'AddToCart' })
  await sleep(1200)
  assert.equal(await cartQuantity(s), 1, 'çift tık tek adet eklemeli')
  assert.equal(s.browserTracks('AddToCart').length, 1, 'çift tık tek AddToCart')
  const atc = s.browserTracks('AddToCart')[0].args[2]
  assert.equal(atc.contents[0].quantity, 1)
  assert.equal(atc.contents[0].id, V.matcha250)
  assert.ok(atc.value > 0 && atc.value < 1500, `indirimli fiyat bekleniyordu: ${atc.value}`)

  // Ödemeye geçiş → sayfa Pixel'siz yeniden yüklenir; IC yalnız sunucudan
  const loadsBefore = s.pixelScriptLoads
  await goCheckoutViaDrawer(s)
  assert.equal(s.pixelScriptLoads, loadsBefore, 'ödeme sayfasında Pixel yüklenmemeli')
  const fbqOnCheckout = await s.page.evaluate(() => typeof window.fbq)
  assert.equal(fbqOnCheckout, 'undefined', 'ödeme sayfasında fbq tanımsız olmalı')
  await waitFor(async () => (await serverEvents('InitiateCheckout')).length === 1, { label: 'sunucu IC' })
  const ic = (await serverEvents('InitiateCheckout'))[0]
  assert.equal(ic.event_source_url, `${ORIGIN}/odeme`)
  assert.equal(ic.action_source, 'website')
  assert.equal(ic.custom_data.currency, 'TRY')
  assert.ok(ic.user_data.fbp, 'IC: fbp eşleşmesi')
  assert.ok(!ic.user_data.em && !ic.user_data.ph, 'IC: e-posta/telefon yok')

  // Ödeme sayfasını yenile → ikinci IC yok
  await s.page.reload({ waitUntil: 'load' })
  await sleep(2500)
  assert.equal((await serverEvents('InitiateCheckout')).length, 1, 'yenileme ikinci IC üretmemeli')

  const orderNumber = await placeCardOrder(s)
  const row = attribution(orderNumber)
  assert.equal(row?.status, 'awaiting_payment')
  assert.equal(row?.hasMatch, true)

  // Ödeme bildirimi gelmeden sahte başarı URL'si → Purchase yok
  await goto(s, `/odeme/basarili?no=${encodeURIComponent(orderNumber)}`)
  await sleep(2500)
  assert.equal((await serverEvents('Purchase')).length, 0, 'sahte başarı URL Purchase üretmemeli')
  assert.equal(s.browserTracks('Purchase').length, 0)

  // Sahte imzalı bildirim → reddedilir, Purchase yok
  const bad = await paytrCallback(orderNumber, { totalKurus: orderTotalKurus(orderNumber), badHash: true })
  assert.equal(bad.status, 400)
  await sleep(1500)
  assert.equal((await serverEvents('Purchase')).length, 0, 'geçersiz imza Purchase üretmemeli')

  // Gerçek (imzalı) bildirim — PayTR aynı anda iki kez yollar → tek Purchase
  const total = orderTotalKurus(orderNumber)
  const stockBefore = Number(sql(`select stock_quantity from product_variants where id='${V.matcha250}'`))
  const [cb, cb2] = await Promise.all([
    paytrCallback(orderNumber, { totalKurus: total }),
    paytrCallback(orderNumber, { totalKurus: total }),
  ])
  assert.equal(cb.text, 'OK')
  assert.equal(cb2.text, 'OK')
  await waitFor(async () => (await serverEvents('Purchase')).length === 1, { label: 'Purchase' })
  const p = (await serverEvents('Purchase'))[0]
  assert.equal(p.custom_data.value, total / 100)
  assert.equal(p.custom_data.currency, 'TRY')
  assert.match(p.event_id, /^purchase-[0-9a-f]{40}$/)
  assert.equal(p.event_source_url, `${ORIGIN}/odeme`)
  assert.ok(p.user_data.fbp)
  assert.ok(p.user_data.client_user_agent)
  assert.equal(p.test_event_code, null, 'mock uçta test kodu gerekmez')

  // Yinelenen bildirim + başarı sayfası yenileme → yine tek Purchase
  assert.equal((await paytrCallback(orderNumber, { totalKurus: total })).text, 'OK')
  assert.equal((await paytrCallback(orderNumber, { totalKurus: total })).text, 'OK')
  await s.page.reload({ waitUntil: 'load' })
  await s.page.reload({ waitUntil: 'load' })
  await settle(3000)
  assert.equal((await serverEvents('Purchase')).length, 1, 'yinelenen bildirim/yenileme tek Purchase')
  const after = attribution(orderNumber)
  assert.equal(after.status, 'sent')
  const stockDrop = stockBefore - Number(sql(`select stock_quantity from product_variants where id='${V.matcha250}'`))
  assert.equal(stockDrop, 1, 'mevcut stok akışı: eşzamanlı bildirimlerde tek düşüm')
  assert.equal(after.hasMatch, false, 'gönderim sonrası eşleşme verisi silinmeli')

  const server = await serverEvents()
  noPiiIn(server, 'sunucu olayları')
  noPiiIn(s.calls, 'tarayıcı fbq çağrıları')
  for (const c of s.calls) {
    if (c.args[0] === 'set') assert.deepEqual(c.args.slice(1, 3), ['autoConfig', false])
    if (c.args[0] === 'init') assert.equal(c.args.length, 2, 'init kullanıcı verisi almamalı (advanced matching yok)')
    assert.ok(!/\/odeme|\/siparis/.test(new URL(c.href).pathname), 'hassas sayfada fbq çağrısı olmamalı')
  }
  record('Pazarlama kabul', s, server, {
    order: 'ödendi',
    purchaseRow: after.status,
    notes: `çift tık=1 ATC, IC yenileme=1, sahte başarı URL=0, kötü imza=0, eşzamanlı 2 bildirim + 2 yinelenen + 2 yenileme = 1 Purchase; stok düşümü (mevcut akış korunur): ${stockDrop}`,
  })
  await closeSession(s)
})

scenario('consent: kabul sonra geri çekme', async () => {
  await metaReset()
  const s = await newSession('geri-cekme')
  await goto(s, `/urun/superblend-5?${AD_QUERY}&fbclid=IwAR_e2e_click_123`)
  await consentAction(s, 'accept')
  await waitFor(() => s.browserTracks('ViewContent').length === 1, { label: 'VC kabul sonrası' })
  let cookies = await s.cookies()
  assert.ok(cookies._fbp && cookies._fbc, 'kabul sonrası _fbp/_fbc')
  const beforeTracks = s.browserTracks().length

  await openFooterPreferences(s)
  const m = s.page.locator('input[name="marketing"]')
  await m.waitFor({ state: 'visible' })
  assert.equal(await m.isChecked(), true)
  await savePreferences(s, { analytics: false, marketing: false })
  await waitFor(async () => !(await s.cookies())._fbp, { label: '_fbp silinmesi' })
  await waitFor(() => sql(`select marketing from consent_records order by id desc limit 1`) === 'f', {
    label: 'geri çekme kaydı',
  })
  const latest = sql(`select source || '|' || marketing from consent_records order by id desc limit 1`)
  assert.equal(latest, 'withdraw|false')
  cookies = await s.cookies()
  assert.ok(!/s=/.test(decodeURIComponent(cookies.ds_consent || '')), 'geri çekme sonrası kimlik çerezden silinmeli')
  expectNoMetaArtifacts(cookies, 'geri çekme')
  const revoke = s.calls.find((c) => c.args[0] === 'consent' && c.args[1] === 'revoke')
  assert.ok(revoke, "fbq('consent','revoke') çağrılmalı")

  // Aynı sekmede devam: ürün, sepet, ödeme, sipariş → yeni gönderim yok
  const orderNumber = await journey(s, { slug: 'matcha-blend' })
  await settle()
  const server = await serverEvents()
  assert.equal(s.browserTracks().length, beforeTracks, 'geri çekme sonrası tarayıcı olayı iletilmemeli')
  assert.equal(server.length, 0, 'geri çekme sonrası sunucu olayı olmamalı (geçmiş de gönderilmez)')
  assert.equal(attribution(orderNumber), null)
  expectNoMetaArtifacts(await s.cookies(), 'geri çekme sonrası yolculuk')
  record('Kabul → geri çekme', s, server, {
    order: 'ödendi',
    purchaseRow: 'yok',
    notes: `geri çekme öncesi tarayıcı: ${beforeTracks} (PageView+ViewContent); sonrası: 0`,
  })
  await closeSession(s)
})

scenario('consent: siparişten sonra, ödemeden önce geri çekme', async () => {
  await metaReset()
  const s = await newSession('odeme-oncesi-geri-cekme')
  await goto(s, '/')
  await consentAction(s, 'accept')
  await goto(s, '/urun/superblend-5')
  await addToCart(s)
  await goCheckoutViaDrawer(s)
  const orderNumber = await placeCardOrder(s)
  assert.equal(attribution(orderNumber)?.status, 'awaiting_payment')
  // Kullanıcı başka sekmede izni geri çeker
  await goto(s, '/')
  await openFooterPreferences(s)
  await savePreferences(s, { analytics: false, marketing: false })
  await waitFor(() => sql(`select marketing from consent_records order by id desc limit 1`) === 'f', { label: 'geri çekme' })
  const cb = await paytrCallback(orderNumber, { totalKurus: orderTotalKurus(orderNumber) })
  assert.equal(cb.text, 'OK')
  await waitFor(() => attribution(orderNumber)?.status === 'skipped', { label: 'skipped' })
  await settle(1500)
  assert.equal((await serverEvents('Purchase')).length, 0, 'ödeme öncesi geri çekilen izinle Purchase gitmemeli')
  const row = attribution(orderNumber)
  assert.equal(row.skip, 'consent_marketing_off')
  assert.equal(row.hasMatch, false)
  record('Sipariş sonrası, ödeme öncesi geri çekme', s, await serverEvents(), { order: 'ödendi', purchaseRow: `skipped (${row.skip})` })
  await closeSession(s)
})

scenario('kenar: başarısız ekleme + varyant değişimi', async () => {
  await metaReset()
  const s = await newSession('kenar-ekleme-varyant')
  await goto(s, '/')
  await consentAction(s, 'accept')

  // Varyant değişimi: 250 g → 500 g → ayrı ViewContent; AddToCart seçili varyantla
  await goto(s, '/urun/matcha-blend')
  await waitFor(() => s.browserTracks('ViewContent').length === 1, { label: 'VC 250' })
  const v500 = s.page.locator('button[aria-pressed]:visible', { hasText: '500 g' }).first()
  await v500.hover()
  await v500.click()
  await waitFor(() => s.browserTracks('ViewContent').length === 2, { label: 'VC 500' })
  assert.deepEqual(s.browserTracks('ViewContent')[1].args[2].content_ids, [V.matcha500])
  const validateResp = s.page.waitForResponse((r) => r.url().includes('/api/cart/validate'))
  await addToCart(s)
  const lines = (await (await validateResp).json()).lines
  await waitFor(() => s.browserTracks('AddToCart').length === 1, { label: 'ATC 500' })
  const atc = s.browserTracks('AddToCart')[0].args[2]
  assert.equal(atc.contents[0].id, V.matcha500)
  const serverLine = lines.find((l) => l.variantId === V.matcha500)
  assert.equal(atc.contents[0].item_price, serverLine.unitPrice, 'ATC fiyatı sunucu (indirimli) fiyatı olmalı')
  assert.equal(atc.value, serverLine.unitPrice)

  // Başarısız ekleme 1: doğrulama 503 → AddToCart yok, sonraki doğrulamada da geç gönderim yok
  await goto(s, '/urun/superblend-5')
  await waitValidated(s)
  s.failValidateOnce = true
  await addToCart(s)
  await sleep(800)
  assert.equal(s.browserTracks('AddToCart').length, 1, 'ağ hatasında AddToCart olmamalı')
  await s.page.reload({ waitUntil: 'load' })
  await waitValidated(s)
  assert.equal(s.browserTracks('AddToCart').length, 1, 'sonraki doğrulama geç AddToCart üretmemeli')

  // Başarısız ekleme 2: sayfa açıkken stok tükenir → sunucu reddeder → AddToCart yok
  await goto(s, '/urun/klasik-tanisma-paketi')
  sql(`update product_variants set stock = 0, stock_quantity = 0 where id in ('b0000000-0000-4000-8000-000000000004','b0000000-0000-4000-8000-000000000011')`)
  sql(`update products set stock_quantity = 0 where slug in ('klasik-tanisma-paketi','kestane-ihlamur-bali')`)
  try {
    await addToCart(s)
    await sleep(800)
    assert.equal(s.browserTracks('AddToCart').length, 1, 'stok reddinde AddToCart olmamalı')
  } finally {
    sql(`update product_variants set stock = 15, stock_quantity = 15 where id = 'b0000000-0000-4000-8000-000000000004'`)
    sql(`update product_variants set stock = 30, stock_quantity = 30 where id = 'b0000000-0000-4000-8000-000000000011'`)
    sql(`update products set stock_quantity = 15 where slug = 'klasik-tanisma-paketi'`)
    sql(`update products set stock_quantity = 30 where slug = 'kestane-ihlamur-bali'`)
  }

  // Tükenmiş ürün: buton pasif
  await goto(s, '/urun/tukenen-urun')
  assert.equal(await s.page.locator('.pdc-add-to-cart-btn').isDisabled(), true)
  record('Kenar: varyant + başarısız ekleme', s, await serverEvents(), {
    notes: 'VC 250g+500g=2, ATC yalnız başarılı eklemede (500g, sunucu fiyatı), 503 ve stok reddinde 0',
  })
  await closeSession(s)
})

scenario('kenar: ödeme iptali, geçici ağ hatası, kalıcı hata + cron, iki sipariş', async () => {
  await metaReset()
  const s = await newSession('kenar-odeme')
  await goto(s, '/')
  await consentAction(s, 'accept')

  // 1) İptal / başarısız ödeme → Purchase yok
  await goto(s, '/urun/superblend-5')
  await addToCart(s)
  await goCheckoutViaDrawer(s)
  const cancelled = await placeCardOrder(s)
  await goto(s, `/odeme/basarisiz?no=${encodeURIComponent(cancelled)}`)
  const failCb = await paytrCallback(cancelled, { status: 'failed', totalKurus: orderTotalKurus(cancelled) })
  assert.equal(failCb.text, 'OK')
  await settle(2000)
  assert.equal((await serverEvents('Purchase')).length, 0, 'iptal Purchase üretmemeli')
  assert.equal(attribution(cancelled)?.status, 'awaiting_payment')

  // 2) Geçici ağ hatası (1 × 503) → süreç içi yeniden deneme → tek Purchase
  await goto(s, '/urun/matcha-blend')
  await addToCart(s)
  await goCheckoutViaDrawer(s)
  const orderA = await placeCardOrder(s)
  await metaFailNext(1)
  const reqBefore = (await metaState()).requests
  await paytrCallback(orderA, { totalKurus: orderTotalKurus(orderA) })
  await waitFor(async () => (await serverEvents('Purchase')).length === 1, { label: 'Purchase A' })
  assert.equal((await metaState()).requests - reqBefore, 2, '1 hata + 1 başarılı deneme')
  assert.equal(attribution(orderA).status, 'sent')

  // 3) Kalıcı kesinti (3 × 503) → failed; cron yeniden dener → sent; ikinci sipariş
  await goto(s, '/urun/superblend-5')
  await addToCart(s)
  await goCheckoutViaDrawer(s)
  const orderB = await placeCardOrder(s)
  await metaFailNext(3)
  await paytrCallback(orderB, { totalKurus: orderTotalKurus(orderB) })
  await waitFor(() => attribution(orderB)?.status === 'failed', { label: 'failed B', timeout: 15000 })
  assert.equal((await serverEvents('Purchase')).length, 1)
  assert.equal(attribution(orderB).hasMatch, true, 'yeniden deneme için eşleşme verisi korunmalı')
  const cron = await fetch(`${ORIGIN}/api/cron/daily`, { headers: { authorization: 'Bearer e2e-cron-secret' } })
  const cronBody = await cron.json()
  assert.equal(cronBody.metaPurchases?.sent, 1, `cron yeniden gönderim: ${JSON.stringify(cronBody.metaPurchases)}`)
  await waitFor(async () => (await serverEvents('Purchase')).length === 2, { label: 'Purchase B' })
  const purchases = await serverEvents('Purchase')
  assert.notEqual(purchases[0].event_id, purchases[1].event_id, 'iki sipariş iki ayrı event_id')
  assert.equal(attribution(orderB).status, 'sent')
  // Cron tekrar → yeni gönderim yok
  await fetch(`${ORIGIN}/api/cron/daily`, { headers: { authorization: 'Bearer e2e-cron-secret' } })
  await settle(1500)
  assert.equal((await serverEvents('Purchase')).length, 2)
  // İptal edilen siparişe sonradan başarı bildirimi gelmez; cron onu göndermez
  assert.notEqual(attribution(cancelled)?.status, 'sent')
  noPiiIn(await serverEvents(), 'kenar sunucu olayları')
  record('Kenar: iptal + ağ hatası + cron + iki sipariş', s, await serverEvents(), {
    notes: 'iptal=0, geçici 503 → 1 (2 istek), kalıcı 503 → failed → cron → 1, iki sipariş = 2 farklı event_id',
  })
  await closeSession(s)
})

scenario('url: reklam bağlantıları, yönlendirme, temizleme', async () => {
  await metaReset()
  const results = []
  for (const slug of AD_SLUGS) {
    const direct = await rawRequest({ path: `/urun/${slug}?${AD_QUERY}` })
    assert.equal(direct.status, 200, `${slug}: 200 bekleniyordu`)
    const en = await rawRequest({ path: `/en/urun/${slug}?${AD_QUERY}` })
    assert.equal(en.status, 308)
    assert.ok(en.location.endsWith(`/urun/${slug}?${AD_QUERY}`), `${slug}: /en yönlendirmesi sorguyu korumalı (${en.location})`)
    const alias = await rawRequest({ path: `/urun/${slug}?${AD_QUERY}`, headers: { host: 'www.drsenol.shop' } })
    assert.equal(alias.status, 308)
    assert.ok(alias.location.endsWith(`/urun/${slug}?${AD_QUERY}`), `${slug}: alias host sorguyu korumalı`)
    results.push(`${slug}: 200 · /en→308 sorgu korundu · www→308 sorgu korundu`)
  }
  const legacy = await rawRequest({ path: `/urun/signature-collection-6-in-1?${AD_QUERY}` })
  assert.equal(legacy.status, 308)
  assert.ok(legacy.location.endsWith(`/urun/signature-collection-7-in-1?${AD_QUERY}`))

  // İzinsiz iniş: pazarlama kimliği/UTM hiçbir depoya yazılmaz
  const s = await newSession('url-izinsiz')
  await goto(s, `/urun/matcha-blend?${AD_QUERY}&fbclid=IwAR_e2e_click_456`)
  const storage = await s.page.evaluate(() => JSON.stringify({ ls: { ...localStorage }, ss: { ...sessionStorage }, c: document.cookie }))
  for (const needle of ['drsenol_yilbasi_2026', 'IwAR_e2e_click_456', 'paid_social', 'Instagram_Stories']) {
    assert.ok(!storage.includes(needle), `izinsiz: ${needle} saklanmamalı`)
  }
  expectNoMetaArtifacts(await s.cookies(), 'izinsiz iniş')
  assert.equal(s.pixelScriptLoads, 0)
  await closeSession(s)

  // İzinli iniş: hassas sorgu parametresi varken tarayıcı olayı yok
  const t = await newSession('url-temizleme')
  await goto(t, '/')
  await consentAction(t, 'accept')
  await waitFor(() => t.browserTracks('PageView').length === 1, { label: 'PageView' })
  await sleep(500)
  const tracksBefore = t.browserTracks().length
  await goto(t, `/urun/matcha-blend?${AD_QUERY}&email=e2e.musteri%40example.com`)
  await sleep(1500)
  assert.equal(t.browserTracks().length, tracksBefore, 'hassas parametreli URL Meta’ya gitmemeli')
  await goto(t, `/urun/matcha-blend?${AD_QUERY}&fbclid=IwAR_e2e_click_789`)
  await waitFor(() => t.browserTracks('ViewContent').length === 1, { label: 'VC temiz URL' })
  const href = new URL(t.browserTracks('ViewContent')[0].href)
  for (const key of href.searchParams.keys()) {
    assert.ok(key.startsWith('utm_') || key === 'fbclid', `izinli olmayan parametre: ${key}`)
  }
  await addToCart(t)
  await goCheckoutViaDrawer(t)
  await waitFor(async () => (await serverEvents('InitiateCheckout')).length === 1, { label: 'IC' })
  const ic = (await serverEvents('InitiateCheckout'))[0]
  assert.equal(ic.event_source_url, `${ORIGIN}/odeme`)
  assert.match(ic.user_data.fbc, /IwAR_e2e_click_789$/)
  noPiiIn(t.calls, 'temizleme fbq')
  record('URL: hassas parametre + temiz UTM', t, await serverEvents(), { notes: results.join(' | ') })
  await closeSession(t)
})

scenario('bozulma: migration uygulanmamış (tablolar yok)', async () => {
  await metaReset()
  const hide = () => {
    sql(`alter table consent_records rename to consent_records_e2e_off`)
    sql(`alter table meta_capi_events rename to meta_capi_events_e2e_off`)
    sql(`notify pgrst, 'reload schema'`)
  }
  const restore = () => {
    sql(`alter table if exists consent_records_e2e_off rename to consent_records`)
    sql(`alter table if exists meta_capi_events_e2e_off rename to meta_capi_events`)
    sql(`notify pgrst, 'reload schema'`)
  }
  hide()
  await sleep(1500)
  let s
  try {
    s = await newSession('tablolar-yok')
    await goto(s, '/')
    await consentAction(s, 'accept')
    await sleep(800)
    const orderNumber = await journey(s)
    await settle()
    const server = await serverEvents()
    assert.equal(server.length, 0, 'izin kaydı doğrulanamazsa sunucu gönderimi yok')
    assert.equal(sql(`select payment_status from orders where order_number='${orderNumber}'`), 'captured', 'sipariş/ödeme akışı bozulmaz')
    record('Migration yok (tablolar yok)', s, server, {
      order: 'ödendi',
      notes: 'izin kaydı 503 → sunucu doğrulaması geçmez → CAPI 0; sipariş + ödeme normal; tarayıcı Pixel kullanıcının çerez kararını izler',
    })
  } finally {
    restore()
    await sleep(1000)
    if (s) await closeSession(s)
  }
})

scenario('katalog: meta-products.csv + çok varyantlı derin bağlantı', async () => {
  const feed = await rawRequest({ path: '/meta-products.csv' })
  assert.equal(feed.status, 200, 'meta-products.csv 200')
  const csvRes = await fetch(`${ORIGIN}/meta-products.csv`)
  const csv = await csvRes.text()
  assert.ok(csv.includes('id,title,description'), 'CSV başlık satırı')
  assert.ok(csv.includes(V.matcha250), 'matcha 250g varyant id')
  assert.ok(csv.includes('1be79887-99b8-4698-abfd-e43bbea81920'), 'kestane 850g id')
  assert.ok(csv.includes('out of stock') || csv.includes('in stock'), 'availability')
  assert.match(csv, /\d+\.\d{2} TRY/, 'fiyat biçimi')

  for (const slug of AD_SLUGS) {
    const res = await rawRequest({ path: `/urun/${slug}?${AD_QUERY}` })
    assert.equal(res.status, 200, `${slug} reklam inişi 200`)
  }

  await metaReset()
  const s = await newSession('kestane-deep-link')
  await goto(s, '/')
  await consentAction(s, 'accept')

  for (const qs of [
    '?variant=1be79887-99b8-4698-abfd-e43bbea81920',
    '?vid=1be79887-99b8-4698-abfd-e43bbea81920',
  ]) {
    await goto(s, `/urun/kestane-bali${qs}`)
    const unit = await s.page.locator('[data-unit-price]').first().getAttribute('data-unit-price')
    assert.equal(unit, '2730', `${qs} birim fiyat 2730 olmalı, gelen: ${unit}`)
    const body = await s.page.locator('body').innerText()
    assert.ok(body.includes('2.730'), `${qs} vitrin 2.730 TL göstermeli`)
    assert.ok(!body.includes('1.400'), `${qs} yanlış 1.400 TL görünmemeli`)
  }
  await waitFor(() => s.browserTracks('ViewContent').length >= 1, { label: 'VC kestane 850' })
  const vc = s.browserTracks('ViewContent').find((t) =>
    t.args[2]?.content_ids?.includes('1be79887-99b8-4698-abfd-e43bbea81920'),
  )
  assert.ok(vc, 'ViewContent content_ids 850g varyant UUID olmalı')
  report.scenarios.push({
    name: 'Meta katalog + Kestane 850g derin bağlantı',
    browser: { ViewContent: '850g uuid' },
    server: { feed: 'meta-products.csv' },
    notes: 'variant + vid → 2.730 TL, content_ids varyant UUID',
  })
  await closeSession(s)
})

scenario('kampanya: Kış Işığı indirimi masaüstü + mobil + sepet + ödeme', async () => {
  for (const mobile of [false, true]) {
    const s = await newSession(mobile ? 'kampanya-mobil' : 'kampanya-masaustu', { mobile })
    await goto(s, '/urun/kis-isigi-yilbasi')
    await consentAction(s, 'reject')
    const bodyText = await s.page.locator('body').innerText()
    assert.ok(bodyText.includes('6.780'), 'ürün sayfası 6.780 TL göstermeli')
    assert.ok(bodyText.includes('11.300'), 'liste fiyatı 11.300 TL')
    const cta = await addButton(s).innerText()
    assert.match(cta, /%40/, `CTA %40 göstermeli: ${cta}`)
    const bar = await s.page.locator('body').evaluate(() => document.body.innerText.match(/Yılbaşı[^\n]{0,60}/g) || [])
    for (const line of bar) assert.ok(!/(?<!en az )%30 indirim/.test(line), `banner yanlış oran vaadi: ${line}`)
    assert.ok(bar.some((l) => /en az %30/.test(l)), 'banner "en az" ifadesi kullanmalı')
    await addToCart(s)
    const drawer = await s.page.locator('body').innerText()
    assert.ok(drawer.includes('6.780'), 'sepet 6.780 TL göstermeli')
    assert.ok(drawer.includes('%40'), 'sepet indirimi %40 göstermeli')
    assert.ok(!/\(%30\)/.test(drawer), 'sepet (%30) göstermemeli')
    await goCheckoutViaDrawer(s)
    await sleep(800)
    const checkout = await s.page.locator('body').innerText()
    assert.ok(checkout.includes('6.780'), 'ödeme sayfası 6.780 TL göstermeli')
    await closeSession(s)
  }
  report.scenarios.push({ name: 'Kampanya tutarlılığı (masaüstü + mobil)', browser: {}, server: {}, notes: 'ürün 6.780 / CTA %40 / banner "en az %30" / sepet 6.780 (%40) / ödeme 6.780' })
})

// ─── Çalıştır ─────────────────────────────────────────────────────
async function main() {
  browser = await chromium.launch({ executablePath: CHROME, headless: true })
  let failed = 0
  for (const sc of scenarios) {
    if (ONLY && !sc.name.includes(ONLY)) continue
    const t0 = Date.now()
    try {
      await sc.fn()
      console.log(`✓ ${sc.name} (${((Date.now() - t0) / 1000).toFixed(1)} sn)`)
    } catch (err) {
      failed++
      console.error(`✗ ${sc.name}\n  ${err?.stack || err}`)
    }
  }
  await browser.close()
  console.log('\n── Olay sayıları (tarayıcı = Pixel ile iletilen, sunucu = Conversions API) ──')
  for (const r of report.scenarios) {
    console.log(
      `${r.name}\n   tarayıcı: ${JSON.stringify(r.browser)}  sunucu: ${JSON.stringify(r.server)}${
        r.pixelScriptLoads !== undefined ? `  pixel betiği: ${r.pixelScriptLoads}` : ''
      }${r.purchaseRow ? `  purchase kaydı: ${r.purchaseRow}` : ''}${r.notes ? `\n   ${r.notes}` : ''}`,
    )
  }
  console.log(`\nEngellenen dış istekler: ${JSON.stringify(report.external)}`)
  if (failed) {
    console.error(`\n${failed} senaryo başarısız`)
    process.exit(1)
  }
  console.log('\nTüm E2E senaryoları geçti')
}

main().catch((err) => {
  console.error(err)
  process.exit(1)
})
