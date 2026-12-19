import type { Metadata } from 'next'
import { Link } from '@/i18n/navigation'
import Image from 'next/image'
import Header from '@/components/Header'
import Footer from '@/components/Footer'
import { getOrderByNumber } from '@/lib/orders'
import { formatPrice } from '@/types'
import type { Order, OrderItem } from '@/types'

export const metadata: Metadata = {
  title: 'Sipariş Takibi',
  description: 'Sipariş numaranızla siparişinizin durumunu kontrol edin.',
  robots: { index: false, follow: false },
}

const STATUS_TIMELINE: Array<{ key: string; label: string; description: string }> = [
  { key: 'pending', label: 'Ödeme Bekleniyor', description: 'Havale/EFT bekleniyor' },
  { key: 'paid', label: 'Ödeme Alındı', description: 'Ödemeniz onaylandı' },
  { key: 'preparing', label: 'Hazırlanıyor', description: 'Siparişiniz paketleniyor' },
  { key: 'shipped', label: 'Kargoda', description: 'Anlaşmalı kargoya teslim edildi' },
  { key: 'delivered', label: 'Teslim Edildi', description: 'Siparişiniz size ulaştı' },
]

function statusIndex(status: string): number {
  const i = STATUS_TIMELINE.findIndex((s) => s.key === status)
  return i === -1 ? 0 : i
}

const STATUS_LABEL: Record<string, string> = {
  pending: 'Ödeme Bekleniyor',
  paid: 'Ödeme Alındı',
  preparing: 'Hazırlanıyor',
  shipped: 'Kargoya Verildi',
  delivered: 'Teslim Edildi',
  cancelled: 'İptal Edildi',
  refunded: 'İade Edildi',
}

type SP = Promise<{ order?: string; email?: string }>

export default async function SiparisTakibiPage({ searchParams }: { searchParams: SP }) {
  const sp = await searchParams
  const orderInput = sp.order?.trim().toUpperCase() ?? ''
  const emailInput = sp.email?.trim().toLowerCase() ?? ''
  const submitted = orderInput.length > 0 && emailInput.length > 0

  let result: Awaited<ReturnType<typeof getOrderByNumber>> = null
  let queryError: string | null = null

  if (submitted) {
    result = await getOrderByNumber(orderInput)
    if (!result) {
      queryError = `${orderInput} numaralı bir sipariş bulunamadı.`
    } else if (result.order.customer_email.toLowerCase() !== emailInput) {
      // Email eşleşmiyorsa siparişi gizli tut — saldırgana ipucu verme
      queryError = 'Sipariş numarası ve e-posta eşleşmiyor. Bilgileri kontrol edin.'
      result = null
    }
  }

  return (
    <>
      <Header />
      <main className="brand-ui static-page-brand min-h-[70vh] bg-surface">
        <nav
          aria-label="Breadcrumb"
          className="border-b border-outline px-margin py-[clamp(12px,3vw,24px)]"
        >
          <div className="mx-auto flex max-w-[1200px] flex-wrap items-center gap-2">
            <Link
              href="/"
              className="font-nav-caps text-[10px] uppercase tracking-[0.14em] text-on-surface-variant no-underline"
            >
              Anasayfa
            </Link>
            <span className="text-on-surface-variant" aria-hidden>
              ·
            </span>
            <span className="font-nav-caps text-[10px] uppercase tracking-[0.14em] text-honey-amber-text">
              Sipariş takibi
            </span>
          </div>
        </nav>

        <section className="px-margin pb-[clamp(24px,5vw,48px)] pt-[clamp(48px,8vw,80px)]">
          <div className="mx-auto max-w-[720px] text-center">
            <p className="mb-5 font-nav-caps text-nav-caps uppercase tracking-[0.2em] text-honey-amber-text">
              Yardım · Sipariş takibi
            </p>
            <div className="mx-auto mb-8 h-px w-[60px] bg-primary" />
            <h1 className="font-headline-lg text-headline-lg font-medium tracking-[-0.015em] text-on-surface">
              Siparişiniz{' '}
              <span className="font-light italic text-on-surface-variant">şimdi nerede?</span>
            </h1>
            <p className="mx-auto mt-6 max-w-[480px] font-body-md text-body-md leading-relaxed text-on-surface-variant">
              Sipariş numaranız ve sipariş anında girdiğiniz e-posta adresiyle siparişinizin güncel durumunu
              görün.
            </p>
          </div>
        </section>

        <section className="px-margin pb-[clamp(40px,6vw,64px)]">
          <div className="mx-auto max-w-[520px]">
            <form
              method="get"
              className="radius-brand-lg border border-outline bg-surface-container-low p-[clamp(20px,4vw,32px)]"
            >
              <div className="mb-[18px]">
                <label
                  htmlFor="order"
                  className="mb-2 block font-nav-caps text-nav-caps uppercase tracking-[0.14em] text-on-surface-variant"
                >
                  Sipariş numarası
                </label>
                <input
                  id="order"
                  name="order"
                  type="text"
                  required
                  defaultValue={orderInput}
                  placeholder="DS-2026-0001"
                  spellCheck={false}
                  className="auth-input w-full rounded-brand-lg border border-outline bg-surface-container-lowest px-4 py-3.5 font-body-md text-body-md uppercase tracking-wide text-on-surface outline-none"
                />
                <p className="mt-1.5 font-body-sm text-body-sm leading-snug text-on-surface-variant">
                  Sipariş onay sayfasındaki{' '}
                  <strong className="text-honey-amber">DS-YYYY-NNNN</strong> formatlı numara.
                </p>
              </div>

              <div className="mb-6">
                <label
                  htmlFor="email"
                  className="mb-2 block font-nav-caps text-nav-caps uppercase tracking-[0.14em] text-on-surface-variant"
                >
                  E-posta adresi
                </label>
                <input
                  id="email"
                  name="email"
                  type="email"
                  required
                  defaultValue={emailInput}
                  placeholder="ornek@mail.com"
                  className="auth-input w-full rounded-brand-lg border border-outline bg-surface-container-lowest px-4 py-3.5 font-body-md text-body-md text-on-surface outline-none"
                />
                <p className="mt-1.5 font-body-sm text-body-sm text-on-surface-variant">
                  Sipariş verirken girdiğiniz e-posta.
                </p>
              </div>

              {queryError ? (
                <div
                  role="alert"
                  className="mb-[18px] rounded-brand-lg border px-3.5 py-3 font-body-md text-body-md text-on-surface"
                  style={{
                    borderColor: 'var(--color-alert-soft)',
                    backgroundColor: 'color-mix(in srgb, var(--color-alert-soft) 12%, var(--color-surface))',
                  }}
                >
                  {queryError}
                </div>
              ) : null}

              <button
                type="submit"
                className="auth-submit min-h-11 w-full rounded-brand-pill bg-primary px-4 py-4 font-nav-caps text-nav-caps uppercase tracking-[0.18em] text-on-primary"
              >
                Sorgula →
              </button>
            </form>
          </div>
        </section>

        {result ? (
          <section className="px-margin pb-[clamp(80px,10vw,120px)]">
            <div className="mx-auto max-w-[880px]">
              <OrderResultPanel order={result.order} items={result.items} />
            </div>
          </section>
        ) : null}
      </main>
      <Footer />
    </>
  )
}

function OrderResultPanel({ order, items }: { order: Order; items: OrderItem[] }) {
  const ship = order.shipping_address as Record<string, string> | null
  const isCancelled = order.status === 'cancelled' || order.status === 'refunded'
  const curIdx = statusIndex(order.status)

  const panelClass =
    'radius-brand-lg border border-outline bg-surface-container-low p-[clamp(20px,4vw,32px)] mb-6'

  return (
    <div>
      <div className="mb-8 text-center">
        <p className="mb-3 font-nav-caps text-nav-caps uppercase tracking-[0.2em] text-[color:var(--color-success)]">
          ✓ Sipariş bulundu
        </p>
        <h2 className="font-headline-lg text-headline-lg font-medium text-on-surface">{order.order_number}</h2>
        <p className="mt-1.5 font-body-sm text-body-sm text-on-surface-variant">
          {new Date(order.created_at).toLocaleString('tr-TR', { dateStyle: 'long', timeStyle: 'short' })}
        </p>
      </div>

      {!isCancelled ? (
        <div className={panelClass}>
          <p className="mb-6 font-nav-caps text-nav-caps uppercase tracking-[0.2em] text-honey-amber-text">
            Durum
          </p>

          <ol className="status-timeline m-0 flex list-none gap-0 p-0">
            <style>{`
              @media (max-width: 768px) {
                .status-timeline { flex-direction: column !important; }
                .status-timeline .step-connector { width: 1px !important; height: 24px !important; margin-left: 11px !important; }
              }
            `}</style>
            {STATUS_TIMELINE.map((s, i) => {
              const done = i <= curIdx
              const isCurrent = i === curIdx
              return (
                <li key={s.key} className="step flex flex-1 flex-col">
                  <div className="flex items-center gap-2.5">
                    <span
                      aria-hidden
                      className="inline-flex h-6 w-6 shrink-0 items-center justify-center rounded-full text-[11px] font-semibold"
                      style={{
                        background: done ? 'var(--color-primary)' : 'transparent',
                        border: done ? 'none' : '1px solid var(--color-outline)',
                        color: done ? 'var(--color-on-primary)' : 'var(--color-on-surface-variant)',
                      }}
                    >
                      {done ? '✓' : i + 1}
                    </span>
                    {i < STATUS_TIMELINE.length - 1 ? (
                      <span
                        className="step-connector h-px flex-1"
                        style={{
                          background: i < curIdx ? 'var(--color-primary)' : 'var(--color-outline)',
                        }}
                      />
                    ) : null}
                  </div>
                  <div className="mt-2.5 pr-2">
                    <p
                      className="m-0 font-headline-sm text-headline-sm font-medium leading-snug"
                      style={{
                        color: isCurrent
                          ? 'var(--color-on-surface)'
                          : done
                            ? 'var(--color-on-surface-variant)'
                            : 'var(--color-on-surface-variant)',
                      }}
                    >
                      {s.label}
                    </p>
                    <p className="mt-1 font-body-sm text-body-sm leading-snug text-on-surface-variant">{s.description}</p>
                  </div>
                </li>
              )
            })}
          </ol>

          {order.tracking_number && (order.status === 'shipped' || order.status === 'delivered') ? (
            <div className="mt-7 rounded-brand-lg border border-outline bg-surface-container-lowest px-4 py-3.5">
              <p className="m-0 font-nav-caps text-[10px] uppercase tracking-[0.16em] text-honey-amber-text">
                Kargo takip no
              </p>
              <p className="m-0 mt-1 break-all font-body-md text-body-md text-on-surface">{order.tracking_number}</p>
            </div>
          ) : null}
        </div>
      ) : (
        <div
          className={`${panelClass} text-center`}
          style={{
            borderColor: 'color-mix(in srgb, var(--color-alert-soft) 40%, var(--color-outline))',
            backgroundColor: 'color-mix(in srgb, var(--color-alert-soft) 8%, var(--color-surface-container-low))',
          }}
        >
          <p
            className="mb-2.5 font-nav-caps text-nav-caps uppercase tracking-[0.2em]"
            style={{ color: 'var(--color-alert-soft)' }}
          >
            {STATUS_LABEL[order.status] ?? order.status}
          </p>
          <p className="m-0 font-body-md text-body-md text-on-surface-variant">
            Bu sipariş {order.status === 'cancelled' ? 'iptal edilmiştir' : 'iade edilmiştir'}. Bilgi için bizimle
            iletişime geçebilirsiniz.
          </p>
        </div>
      )}

      <div className={panelClass}>
        <p className="mb-5 font-nav-caps text-nav-caps uppercase tracking-[0.2em] text-honey-amber-text">
          Ürünler
        </p>
        {items.map((it) => (
          <div
            key={it.id}
            className="mb-4 flex gap-3.5 border-b border-outline pb-4 last:mb-0 last:border-b-0 last:pb-0"
          >
            <div className="relative h-20 w-16 shrink-0 overflow-hidden rounded-brand-lg bg-surface">
              {it.product_image ? (
                <Image src={it.product_image} alt={it.product_name} fill sizes="64px" className="object-cover" />
              ) : (
                <div className="absolute inset-0 flex items-center justify-center text-[10px] text-on-surface-variant">—</div>
              )}
            </div>
            <div className="min-w-0 flex-1">
              <p className="m-0 font-headline-sm text-headline-sm font-medium leading-snug text-on-surface">
                {it.product_name}
              </p>
              {it.variant_label ? (
                <p className="m-0 mt-1 font-nav-caps text-[10px] uppercase tracking-[0.14em] text-on-surface-variant">
                  {it.variant_label}
                </p>
              ) : null}
              <p className="m-0 mt-1.5 font-body-sm text-body-sm text-on-surface-variant">
                {it.quantity} × {formatPrice(Number(it.unit_price))}
              </p>
            </div>
            <div className="shrink-0 text-right">
              <p className="m-0 font-headline-sm text-headline-sm font-medium text-on-surface">
                {formatPrice(Number(it.subtotal))}
              </p>
            </div>
          </div>
        ))}

        <div className="flex flex-col gap-2 pt-3">
          <SumRow label="Ara Toplam" value={formatPrice(Number(order.subtotal))} />
          <SumRow label="· içerisinde KDV" value={formatPrice(Number(order.tax_amount ?? 0))} muted />
          <SumRow
            label="Kargo"
            value={Number(order.shipping_cost ?? 0) > 0 ? formatPrice(Number(order.shipping_cost)) : 'Ücretsiz'}
            highlight={Number(order.shipping_cost ?? 0) === 0}
          />
          <div className="mt-2 flex items-baseline justify-between border-t border-outline pt-3">
            <span className="font-nav-caps text-[11px] uppercase tracking-[0.16em] text-on-surface">Toplam</span>
            <span className="ed-price font-headline-md text-headline-md font-medium">
              {formatPrice(Number(order.total_amount))}
            </span>
          </div>
        </div>
      </div>

      {ship ? (
        <div className={panelClass}>
          <p className="mb-4 font-nav-caps text-nav-caps uppercase tracking-[0.2em] text-honey-amber-text">
            Teslimat adresi
          </p>
          <p className="m-0 font-body-md text-body-md leading-relaxed text-on-surface">
            {ship.full_name}
            <br />
            {ship.address_line1}
            {ship.address_line2 ? `, ${ship.address_line2}` : ''}
            <br />
            {ship.district}, {ship.city}
            {ship.postal_code ? ` ${ship.postal_code}` : ''}
            <br />
            <span className="font-body-sm text-body-sm text-on-surface-variant">{ship.phone}</span>
          </p>
        </div>
      ) : null}

      <div className="mt-8 text-center">
        <p className="mb-2.5 font-body-md text-body-md text-on-surface-variant">Sipariş hakkında soruların mı var?</p>
        <Link
          href="/iletisim"
          className="inline-flex min-h-11 items-center gap-2 rounded-brand-pill border border-outline px-5 py-2.5 font-nav-caps text-[10px] uppercase tracking-[0.16em] text-on-surface no-underline"
        >
          İletişime geç →
        </Link>
      </div>
    </div>
  )
}

function SumRow({ label, value, muted, highlight }: { label: string; value: string; muted?: boolean; highlight?: boolean }) {
  return (
    <div
      className="flex justify-between font-body-sm text-body-sm text-on-surface-variant"
    >
      <span>{label}</span>
      <span style={highlight ? { color: 'var(--color-success)' } : undefined}>{value}</span>
    </div>
  )
}