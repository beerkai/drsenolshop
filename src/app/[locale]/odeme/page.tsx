import type { Metadata } from 'next'
import Header from '@/components/Header'
import Footer from '@/components/Footer'
import CheckoutClient from './CheckoutClient'
import './checkout-theme.css'

export const metadata: Metadata = {
  title: 'Ödeme',
  description: 'Sipariş bilgilerinizi tamamlayın.',
  robots: { index: false, follow: false },
}

export const revalidate = 3600
export const dynamic = 'force-static'

export default function OdemePage() {
  return (
    <>
      <Header />
      <main
        className="brand-ui checkout-route"
        data-brand-preview="drsenol"
        style={{ backgroundColor: 'var(--brand-color-background, #fdfbf6)', minHeight: '70vh' }}
      >
        <CheckoutClient />
      </main>
      <Footer />
    </>
  )
}