import type { Metadata } from 'next'
import StaticPageLayout from '@/components/StaticPageLayout'
import { Eyebrow, FAQItem } from '@/components/StaticContent'
import { getShippingConfigCached } from '@/lib/site-settings'
import { shippingCopy } from '@/lib/shipping-copy'
import { getSiteCopy } from '@/lib/site-copy'
import { faqPageLd, toJsonLdScript } from '@/lib/jsonld'
import { withCanonical } from '@/lib/seo'

export const metadata: Metadata = withCanonical('/sikca-sorulanlar', {
  title: 'Sıkça Sorulanlar',
  description: 'Bal, kargo, fatura, iade ve analiz raporları hakkında sık sorulanlar.',
})

export default async function SikcaSorulanlarPage() {
  const [copy, shippingConfig] = await Promise.all([getSiteCopy(), getShippingConfigCached()])
  const faq = copy.faq
  const ship = shippingCopy(shippingConfig)

  const faqEntities = faq.sections.flatMap((sec) =>
    sec.items.map((item) => ({
      question: item.question,
      answer: item.id === 'fee' || item.answer.includes('Ayarlar → Kargo') ? ship.intro : item.answer,
    })),
  )

  return (
    <>
    <script
      type="application/ld+json"
      dangerouslySetInnerHTML={{ __html: toJsonLdScript(faqPageLd(faqEntities)) }}
    />
    <StaticPageLayout
      eyebrow={faq.eyebrow}
      title={faq.title}
      titleAccent={faq.titleAccent}
      intro={faq.intro}
      breadcrumbs={[{ label: 'Sıkça Sorulanlar' }]}
    >
      {faq.sections.map((sec) => (
        <div key={sec.id}>
          <Eyebrow>{sec.eyebrow}</Eyebrow>
          {sec.items.map((item) => {
            let answer = item.answer
            if (item.id === 'fee' || answer.includes('Ayarlar → Kargo')) {
              answer = ship.intro
            }
            return <FAQItem key={item.id} question={item.question} answer={answer} />
          })}
        </div>
      ))}
    </StaticPageLayout>
    </>
  )
}
