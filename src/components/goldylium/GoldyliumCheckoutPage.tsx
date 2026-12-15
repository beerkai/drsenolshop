import GoldyliumChrome from './GoldyliumChrome'
import CheckoutClient from '@/app/[locale]/odeme/CheckoutClient'
import Container from '@/components/brand-ui/Container'
import SectionHeading from '@/components/brand-ui/SectionHeading'

export default function GoldyliumCheckoutPage() {
  return (
    <GoldyliumChrome showSubnav={false}>
      <Container className="py-8">
        <SectionHeading eyebrow="ÖDEME" title="Siparişinizi tamamlayın" />
        <div className="brand-ui mt-8">
          <CheckoutClient />
        </div>
      </Container>
    </GoldyliumChrome>
  )
}