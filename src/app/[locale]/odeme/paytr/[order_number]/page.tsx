import type { Metadata } from 'next'
import { notFound } from 'next/navigation'
import { Link } from '@/i18n/navigation'
import Header from '@/components/Header'
import Footer from '@/components/Footer'
import { getOrderByNumber } from '@/lib/orders'
import { orderShopBrand } from '@/lib/brand'
import { isPaytrConfiguredForBrand } from '@/lib/paytr'
import { isGoldyliumStorefront } from '@/lib/brand/storefront'
import PaytrIframeClient from './PaytrIframeClient'

export const metadata: Metadata = {
  title: 'Kart ile Ödeme',
  description: 'Güvenli kart ile ödeme sayfası.',
  robots: { index: false, follow: false },
}

type SP = Promise<{ order_number: string }>

export default async function PaytrOdemePage({ params }: { params: SP }) {
  const { order_number } = await params
  const lookup = await getOrderByNumber(order_number)
  if (!lookup) notFound()

  const { order } = lookup
  const configured = isPaytrConfiguredForBrand(orderShopBrand(order))
  const alreadyPaid = order.payment_status === 'captured'

  return (
    <>
      <Header />
      <main style={{ background: 'var(--color-surface)', minHeight: '70vh', padding: '40px 16px' }}>
        <div style={{ maxWidth: '760px', margin: '0 auto' }}>
          <p style={{ fontFamily: 'var(--font-label-spec)', fontSize: '10px', letterSpacing: '0.3em', color: 'var(--color-honey-amber)', textTransform: 'uppercase', margin: '0 0 14px' }}>
            Sipariş {order.order_number} · Kart ile Ödeme
          </p>
          <h1 style={{ fontFamily: 'var(--font-headline-lg)', color: 'var(--color-on-surface)', fontSize: 'clamp(28px, 4.5vw, 44px)', fontWeight: 500, margin: '0 0 32px', lineHeight: 1.1 }}>
            Güvenli ödeme.
          </h1>

          {!configured ? (
            <NotConfiguredNotice />
          ) : alreadyPaid ? (
            <AlreadyPaidNotice orderNumber={order.order_number} />
          ) : (
            <PaytrIframeClient orderNumber={order.order_number} />
          )}
        </div>
      </main>
      <Footer />
    </>
  )
}

function NotConfiguredNotice() {
  if (isGoldyliumStorefront()) {
    return (
      <div style={{ padding: '24px', border: '1px solid var(--color-hairline-light)', backgroundColor: 'var(--color-surface-container)', color: 'var(--color-on-surface)' }}>
        <p style={{ margin: 0, lineHeight: 1.7 }}>
          Kart ödemesi henüz açılmadı. Sipariş oluşturma şu an kapalı.
        </p>
      </div>
    )
  }
  return (
    <div style={{ padding: '24px', border: '1px solid var(--color-error)', backgroundColor: 'rgba(209,123,106,0.08)', color: 'var(--color-on-surface)' }}>
      <p style={{ fontFamily: 'var(--font-label-spec)', fontSize: '11px', letterSpacing: '0.2em', color: 'var(--color-error)', textTransform: 'uppercase', margin: '0 0 10px' }}>
        Hazırlık aşaması
      </p>
      <p style={{ margin: 0, lineHeight: 1.7 }}>
        Kart ile ödeme altyapısı (PayTR) onay aşamasında. Şu an havale/EFT ile ödeme yapabilirsiniz.
      </p>
    </div>
  )
}

function AlreadyPaidNotice({ orderNumber }: { orderNumber: string }) {
  return (
    <div style={{ padding: '24px', border: '1px solid var(--color-success)', backgroundColor: 'rgba(92,122,63,0.1)', color: 'var(--color-on-surface)' }}>
      <p style={{ fontFamily: 'var(--font-label-spec)', fontSize: '11px', letterSpacing: '0.2em', color: 'var(--color-success)', textTransform: 'uppercase', margin: '0 0 10px' }}>
        ✓ Ödeme alındı
      </p>
      <p style={{ margin: 0, lineHeight: 1.7 }}>
        Bu siparişin ödemesi tamamlanmış. Sipariş detayı için{' '}
        <Link href={`/siparis/${orderNumber}`} style={{ color: 'var(--color-honey-amber)' }}>buraya tıklayın</Link>.
      </p>
    </div>
  )
}
