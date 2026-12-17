/** npx tsx scripts/test-telegram-notices.ts */
import { readFileSync } from 'node:fs'
import { join } from 'node:path'
import { formatPrice } from '../src/lib/format'
import {
  PAYTR_FAILURE_CLAIM_FILTER,
  paytrFailureSendsTelegram,
  shouldNotifyPaytrPaymentFailure,
} from '../src/lib/paytr-failure-alert'
import {
  formatOrderTelegramNotice,
  normalizePaytrFailureReason,
  orderNoticeKindForStatus,
  type NoticeItem,
  type NoticeOrder,
} from '../src/lib/telegram-notices'

function assert(cond: boolean, msg: string) {
  if (!cond) {
    console.error('FAIL:', msg)
    process.exit(1)
  }
}

function eq(actual: string, expected: string, msg: string) {
  if (actual !== expected) {
    console.error('FAIL:', msg)
    console.error('--- expected ---')
    console.error(expected)
    console.error('--- actual ---')
    console.error(actual)
    process.exit(1)
  }
}

const order: NoticeOrder = {
  order_number: 'DS-2026-0011',
  customer_name: 'Ahmet Yılmaz',
  total_amount: 1890,
  shipping_address: { district: 'Şişli', city: 'İstanbul' },
  tracking_number: null,
}

const oneItem: NoticeItem[] = [{ product_name: 'Klasik Tanışma Paketi', quantity: 1, variant_label: null }]
const twoItems: NoticeItem[] = [
  { product_name: 'Klasik Tanışma Paketi', quantity: 1 },
  { product_name: 'Çam Balı', quantity: 2, variant_label: '450 g' },
]

assert(formatPrice(1890) === '1.890 TL', `formatPrice(1890) = ${formatPrice(1890)}`)

eq(
  formatOrderTelegramNotice('paid', order, { items: oneItem }),
  ['✅ 1.890 TL · DS-2026-0011', 'Ahmet Yılmaz · Şişli, İstanbul', '1× Klasik Tanışma Paketi'].join('\n'),
  'ödeme onaylandı',
)

eq(
  formatOrderTelegramNotice('paid', order, { items: twoItems }),
  [
    '✅ 1.890 TL · DS-2026-0011',
    'Ahmet Yılmaz · Şişli, İstanbul',
    '1× Klasik Tanışma Paketi',
    '2× Çam Balı (450 g)',
  ].join('\n'),
  'çok kalem ve varyant',
)

eq(
  formatOrderTelegramNotice('pending', order, { items: oneItem }),
  [
    '⏳ 1.890 TL · DS-2026-0011',
    'Ahmet Yılmaz · Şişli, İstanbul · Ödeme bekleniyor',
    '1× Klasik Tanışma Paketi',
  ].join('\n'),
  'ödeme bekleniyor',
)

eq(
  formatOrderTelegramNotice('pending', { ...order, shipping_address: null }, { items: oneItem }),
  ['⏳ 1.890 TL · DS-2026-0011', 'Ahmet Yılmaz · Ödeme bekleniyor', '1× Klasik Tanışma Paketi'].join('\n'),
  'adres yoksa yer satırı düşer',
)

eq(
  formatOrderTelegramNotice('failed', order, { failureReason: 'Müşteri vazgeçti' }),
  ['❌ 1.890 TL · DS-2026-0011', 'Ahmet Yılmaz · Müşteri vazgeçti'].join('\n'),
  'ödeme başarısız sebep',
)

eq(
  formatOrderTelegramNotice('failed', order, { failureReason: '   ' }),
  ['❌ 1.890 TL · DS-2026-0011', 'Ahmet Yılmaz · Ödeme tamamlanmadı'].join('\n'),
  'boş sebep yedeği',
)

eq(
  formatOrderTelegramNotice('failed', { ...order, customer_name: 'A & B <x>' }, { failureReason: '3D <fail>' }),
  ['❌ 1.890 TL · DS-2026-0011', 'A &amp; B &lt;x&gt; · 3D &lt;fail&gt;'].join('\n'),
  'HTML kaçışı',
)

const longReason = 'x'.repeat(90)
assert(normalizePaytrFailureReason(longReason).length === 80, 'uzun sebep 80 karakter')
assert(normalizePaytrFailureReason(longReason).endsWith('…'), 'uzun sebep kesilir')

eq(
  formatOrderTelegramNotice('cancelled', order),
  ['🚫 1.890 TL · DS-2026-0011', 'Ahmet Yılmaz · İptal edildi'].join('\n'),
  'iptal',
)

eq(
  formatOrderTelegramNotice('refunded', { ...order, total_amount: '1890.00' }),
  ['↩️ 1.890 TL · DS-2026-0011', 'Ahmet Yılmaz · İade tamamlandı'].join('\n'),
  'iade ve string tutar',
)

eq(
  formatOrderTelegramNotice('shipped', { ...order, tracking_number: '1234567890' }),
  ['📦 DS-2026-0011 · Kargoda', 'Ahmet Yılmaz · Şişli, İstanbul', 'Takip: 1234567890'].join('\n'),
  'kargo takip',
)

eq(
  formatOrderTelegramNotice('shipped', { ...order, tracking_number: '  ' }),
  ['📦 DS-2026-0011 · Kargoda', 'Ahmet Yılmaz · Şişli, İstanbul'].join('\n'),
  'takip yoksa satır yok',
)

for (const kind of ['paid', 'pending', 'failed', 'cancelled', 'refunded', 'shipped'] as const) {
  const text = formatOrderTelegramNotice(kind, order, { items: oneItem, failureReason: 'x' })
  assert(!text.includes('Panelde aç'), `${kind} metninde link yok`)
  assert(!text.includes('<b>'), `${kind} kalın etiket yok`)
  assert(!text.includes('[Dr. Şenol]'), `${kind} marka öneki tutarı itmez`)
}

const goldylium: NoticeOrder = {
  order_number: 'GL-2026-0001',
  customer_name: 'Ayşe Demir',
  total_amount: 1440,
  shipping_address: { district: 'Kadıköy', city: 'İstanbul' },
}

eq(
  formatOrderTelegramNotice('paid', goldylium, { items: [{ product_name: 'Goldylium Serum', quantity: 1 }] }),
  ['✅ 1.440 TL · GL-2026-0001', 'Ayşe Demir · Kadıköy, İstanbul', '1× Goldylium Serum'].join('\n'),
  'goldylium tutar ilk satırda',
)

const goldyliumHeads = {
  paid: '✅ 1.440 TL · GL-2026-0001',
  pending: '⏳ 1.440 TL · GL-2026-0001',
  failed: '❌ 1.440 TL · GL-2026-0001',
  cancelled: '🚫 1.440 TL · GL-2026-0001',
  refunded: '↩️ 1.440 TL · GL-2026-0001',
} as const

for (const kind of ['paid', 'pending', 'failed', 'cancelled', 'refunded'] as const) {
  const text = formatOrderTelegramNotice(kind, goldylium, { items: oneItem, failureReason: 'Kart reddedildi' })
  eq(text.split('\n')[0] ?? '', goldyliumHeads[kind], `${kind} GL- tutar ilk satırda, marka öneki yok`)
  assert(!text.includes('[Goldylium]'), `${kind} gövdede Goldylium öneki yok`)
  assert(!text.includes('Panelde aç'), `${kind} GL metninde Panelde aç yok`)
}

eq(
  formatOrderTelegramNotice('shipped', { ...goldylium, tracking_number: 'GLTRACK1' }).split('\n')[0] ?? '',
  '📦 GL-2026-0001 · Kargoda',
  'goldylium kargo satırı',
)

assert(orderNoticeKindForStatus('paid') === 'paid', 'paid eşlemesi')
assert(orderNoticeKindForStatus('shipped') === 'shipped', 'shipped eşlemesi')
assert(orderNoticeKindForStatus('cancelled') === 'cancelled', 'cancelled eşlemesi')
assert(orderNoticeKindForStatus('refunded') === 'refunded', 'refunded eşlemesi')
assert(orderNoticeKindForStatus('preparing') === null, 'preparing bildirim yok')
assert(orderNoticeKindForStatus('delivered') === null, 'delivered bildirim yok')

// PayTR aynı dakikada 3 failed callback: yalnız koşullu UPDATE'i kazanan haber verir.
const burst = [
  { order: { payment_status: 'pending', status: 'pending' }, claimed: true },
  { order: { payment_status: 'pending', status: 'pending' }, claimed: false },
  { order: { payment_status: 'pending', status: 'pending' }, claimed: false },
]
assert(burst.filter(paytrFailureSendsTelegram).length === 1, 'paralel fail tek telegram')

assert(
  !paytrFailureSendsTelegram({ order: { payment_status: 'failed', status: 'pending' }, claimed: false }),
  'zaten failed retry susar',
)
assert(
  !paytrFailureSendsTelegram({ order: { payment_status: 'failed', status: 'pending' }, claimed: true }),
  'failed satır yeniden yazılsa da susar',
)
assert(
  !paytrFailureSendsTelegram({ order: { payment_status: 'captured', status: 'paid' }, claimed: true }),
  'alınmış ödemenin fail bildirimi yok',
)
assert(
  !paytrFailureSendsTelegram({ order: { payment_status: 'pending', status: 'cancelled' }, claimed: true }),
  'iptal sipariş fail telegramı yok',
)
assert(
  !paytrFailureSendsTelegram({ order: { payment_status: 'refunded', status: 'refunded' }, claimed: true }),
  'iade sonrası fail telegramı yok',
)
assert(
  paytrFailureSendsTelegram({ order: { payment_status: 'authorized', status: 'pending' }, claimed: true }),
  'authorized → failed haber verir',
)
assert(
  paytrFailureSendsTelegram({ order: { payment_status: null, status: 'pending' }, claimed: true }),
  'null payment_status ilk fail haber verir',
)
assert(
  shouldNotifyPaytrPaymentFailure({ payment_status: 'pending', status: 'pending' }),
  'taze pending bildirilebilir',
)

assert(PAYTR_FAILURE_CLAIM_FILTER.includes('payment_status.eq.pending'), 'claim pending')
assert(PAYTR_FAILURE_CLAIM_FILTER.includes('payment_status.eq.authorized'), 'claim authorized')
assert(!PAYTR_FAILURE_CLAIM_FILTER.includes('failed'), 'claim failed yazmaz')
assert(!PAYTR_FAILURE_CLAIM_FILTER.includes('captured'), 'claim captured yazmaz')

const root = process.cwd()
const callbackSrc = readFileSync(join(root, 'src/lib/paytr-callback.ts'), 'utf8')
assert(callbackSrc.includes('PAYTR_FAILURE_CLAIM_FILTER'), 'callback claim filtresini kullanır')
assert(callbackSrc.includes('paytrFailureSendsTelegram'), 'callback telegram kapısını kullanır')
assert(!callbackSrc.includes('PayTR · Ödeme başarısız'), 'eski fail şablonu yok')
assert(!callbackSrc.includes('PayTR · Ödeme alındı'), 'eski paid şablonu yok')
assert(callbackSrc.includes("notifyOrderNotice('failed'"), 'fail Variant A çağrısı')
assert(callbackSrc.includes("notifyOrderNotice('paid'"), 'paid Variant A çağrısı')
assert(callbackSrc.includes("return plain('OK', 200)"), 'tekrar fail OK döner')

const telegramSrc = readFileSync(join(root, 'src/lib/telegram.ts'), 'utf8')
assert(telegramSrc.includes("notifyOrderNotice('pending'"), 'yeni sipariş bekleyen şablonu')
assert(!telegramSrc.includes('🐝 Yeni sipariş'), 'eski yeni sipariş şablonu yok')

const cancelSrc = readFileSync(join(root, 'src/app/api/orders/[order_number]/cancel/route.ts'), 'utf8')
assert(cancelSrc.includes("notifyOrderNotice('cancelled'"), 'iptal Variant A')
assert(!cancelSrc.includes('>Panelde aç</a>'), 'iptal metninde gömülü link yok')

const actionsSrc = readFileSync(join(root, 'src/lib/telegram-actions.ts'), 'utf8')
assert(actionsSrc.includes("notifyOrderNotice('shipped'"), 'kargo Variant A')
assert(actionsSrc.includes("notifyOrderNotice('paid'"), 'havale onayı Variant A')
assert(!actionsSrc.includes('Kargoya verildi —'), 'eski kargo şablonu yok')

console.log('telegram notices ok')
