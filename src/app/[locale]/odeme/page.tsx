import type { Metadata } from 'next'
import Header from '@/components/Header'
import Footer from '@/components/Footer'
import { isGoldyliumStorefront } from '@/lib/brand/storefront'
import GoldyliumCheckoutPage from '@/components/goldylium/GoldyliumCheckoutPage'
import CheckoutClient from './CheckoutClient'
import { withCanonical } from '@/lib/seo'

export async function generateMetadata(): Promise<Metadata> {
  const base: Metadata = {
    title: 'Ödeme',
    description: 'Sipariş bilgilerinizi tamamlayın.',
    robots: { index: false, follow: false },
  }
  if (!isGoldyliumStorefront()) return base
  return withCanonical('/odeme', base)
}

export const revalidate = 3600
export const dynamic = 'force-static'

export default function OdemePage() {
  if (isGoldyliumStorefront()) {
    return <GoldyliumCheckoutPage />
  }

  return (
    <>
      <Header />
      <main style={{ backgroundColor: 'var(--color-surface)', minHeight: '70vh' }}>
        <CheckoutClient />
      </main>
      <Footer />
    </>
  )
}