import type { Metadata } from 'next'
import Header from '@/components/Header'
import Footer from '@/components/Footer'
import { Link } from '@/i18n/navigation'
import { getOrderByNumber } from '@/lib/orders'
import { getSupabaseServer } from '@/lib/supabase-server'
import { maskEmail } from '@/lib/pii'
import { formatPrice } from '@/types'
import { LinksPurchaseFunnel } from '@/components/links/LinksFunnelEffects'
import { isOrderPaymentCaptured } from '@/lib/order-payment-success'

export const metadata: Metadata = {
  title: 'Ödeme Başarılı',
  robots: { index: false, follow: false },
}

export const dynamic = 'force-dynamic'

type SP = Promise<{ no?: string; oid?: string }>

export default async function OdemeBasariliPage({ searchParams }: { searchParams: SP }) {
  const { no, oid } = await searchParams
  const orderNumber = no?.trim() || oid?.trim()
  const lookup = orderNumber ? await getOrderByNumber(orderNumber) : null
  const order = lookup?.order ?? null

  let isOwner = false
  if (order) {
    const supabase = await getSupabaseServer()
    if (supabase) {
      const {
        data: { user },
      } = await supabase.auth.getUser()
      isOwner = Boolean(
        user &&
          ((user.email && user.email.toLowerCase() === order.customer_email.toLowerCase()) ||
            (order.user_id && user.id === order.user_id)),
      )
    }
  }
  const displayEmail = order
    ? isOwner
      ? order.customer_email
      : maskEmail(order.customer_email)
    : 'e-posta adresinize'

  return (
    <>
      <LinksPurchaseFunnel
        orderNumber={orderNumber}
        paymentCaptured={isOrderPaymentCaptured(order?.payment_status)}
      />
      <Header />
      <main className="brand-ui flex min-h-[70vh] items-center justify-center bg-surface px-margin py-[clamp(32px,8vw,96px)]">
        <div className="max-w-[600px] text-center">
          <div
            className="mx-auto mb-8 flex h-[72px] w-[72px] items-center justify-center rounded-full"
            style={{
              backgroundColor: 'color-mix(in srgb, var(--color-success) 18%, var(--color-surface-container-low))',
              border: '1px solid color-mix(in srgb, var(--color-success) 35%, var(--color-outline))',
            }}
          >
            <svg
              width="36"
              height="36"
              viewBox="0 0 24 24"
              fill="none"
              stroke="var(--color-success)"
              strokeWidth="2.5"
              aria-hidden
            >
              <polyline points="20 6 9 17 4 12" />
            </svg>
          </div>

          <p className="mb-4 font-nav-caps text-nav-caps uppercase tracking-[0.2em] text-honey-amber-text">
            Ödeme başarılı
          </p>

          <h1 className="font-headline-lg text-headline-lg font-medium leading-tight text-on-surface">
            Siparişiniz alındı, teşekkürler.
          </h1>

          <p className="mt-6 font-body-md text-body-md leading-relaxed text-on-surface-variant">
            Sipariş onay e-postası birazdan {displayEmail} gönderilecek. Siparişiniz kargolandığında ayrıca
            bilgilendirileceksiniz.
          </p>

          {order && orderNumber ? (
            <div className="radius-brand-lg surface-card-honey mt-8 border border-outline p-[clamp(20px,4vw,32px)] text-left">
              <div className="flex justify-between border-b border-outline py-2">
                <span className="font-nav-caps text-[10px] uppercase tracking-[0.14em] text-on-surface-variant">
                  Sipariş No
                </span>
                <span className="font-body-md text-body-md text-on-surface">{order.order_number}</span>
              </div>
              <div className="flex items-baseline justify-between py-2">
                <span className="font-nav-caps text-[10px] uppercase tracking-[0.14em] text-on-surface-variant">Tutar</span>
                <span className="ed-price font-headline-md text-headline-md font-medium">
                  {formatPrice(Number(order.total_amount))}
                </span>
              </div>
            </div>
          ) : null}

          <div className="mt-8 flex flex-wrap justify-center gap-3">
            {orderNumber ? (
              <Link
                href={`/siparis/${orderNumber}`}
                className="inline-block rounded-brand-pill border border-outline px-8 py-4 font-nav-caps text-nav-caps uppercase tracking-[0.18em] text-on-surface no-underline"
              >
                Sipariş detayı
              </Link>
            ) : null}
            <Link
              href="/"
              className="inline-block rounded-brand-pill bg-primary px-12 py-4 font-nav-caps text-nav-caps uppercase tracking-[0.18em] text-on-primary no-underline"
            >
              Anasayfaya dön
            </Link>
          </div>
        </div>
      </main>
      <Footer />
    </>
  )
}