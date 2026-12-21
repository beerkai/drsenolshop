import type { Metadata } from 'next'
import { notFound } from 'next/navigation'
import { Link } from '@/i18n/navigation'
import Header from '@/components/Header'
import Footer from '@/components/Footer'
import { getOrderByNumber } from '@/lib/orders'
import { orderShopBrand } from '@/lib/brand'
import { isPaytrConfiguredForBrand } from '@/lib/paytr'
import PaytrIframeClient from './PaytrIframeClient'
import '../../checkout-theme.css'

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
      <main
        className="brand-ui checkout-page checkout-route checkout-route--paytr px-margin"
        data-brand-preview="drsenol"
        style={{ minHeight: '70vh' }}
      >
        <div className="checkout-paytr-shell">
          <p className="ck-eyebrow">
            Sipariş {order.order_number} · Kart ile ödeme
          </p>
          <h1 className="ck-title" style={{ marginBottom: '28px' }}>
            Güvenli ödeme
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
  return (
    <div className="checkout-paytr-notice checkout-paytr-notice--error" role="alert">
      <p className="checkout-paytr-notice__eyebrow">Hazırlık aşaması</p>
      <p style={{ margin: 0 }}>
        Kart ile ödeme altyapısı (PayTR) onay aşamasında. Şu an havale/EFT ile ödeme yapabilirsiniz.
      </p>
    </div>
  )
}

function AlreadyPaidNotice({ orderNumber }: { orderNumber: string }) {
  return (
    <div className="checkout-paytr-notice checkout-paytr-notice--success" role="status">
      <p className="checkout-paytr-notice__eyebrow">Ödeme alındı</p>
      <p style={{ margin: 0 }}>
        Bu siparişin ödemesi tamamlanmış. Sipariş detayı için{' '}
        <Link href={`/siparis/${orderNumber}`} className="ck-link">
          sipariş sayfasına gidin
        </Link>
        .
      </p>
    </div>
  )
}