import type { Metadata } from 'next'
import StaticPageLayout from '@/components/StaticPageLayout'
import { Eyebrow, FAQItem } from '@/components/StaticContent'
import { getShippingConfigCached } from '@/lib/site-settings'
import { shippingCopy } from '@/lib/shipping-copy'
import { getSiteCopy } from '@/lib/site-copy'
import { faqPageLd, toJsonLdScript } from '@/lib/jsonld'
import { withCanonical } from '@/lib/seo'
import { isGoldyliumStorefront } from '@/lib/brand/storefront'

export const metadata: Metadata = withCanonical('/sikca-sorulanlar', {
  title: 'Sıkça Sorulanlar',
  description: isGoldyliumStorefront()
    ? 'Parfüm, kargo ve iade hakkında sık sorulanlar.'
    : 'Bal, kargo, fatura, iade ve analiz raporları hakkında sık sorulanlar.',
})

export default async function SikcaSorulanlarPage() {
  const [copy, shippingConfig] = await Promise.all([getSiteCopy(), getShippingConfigCached()])
  const ship = shippingCopy(shippingConfig)
  const faq = isGoldyliumStorefront()
    ? {
        eyebrow: 'Yardım',
        title: 'Sorularınızın',
        titleAccent: 'cevabı.',
        intro: 'Sipariş, kargo ve iade hakkında kısa yanıtlar.',
        sections: [
          {
            id: 'perfume',
            eyebrow: 'Parfüm',
            items: [
              {
                id: 'size',
                question: 'Şişe hacmi nedir?',
                answer: 'Koleksiyondaki parfümler 50 ml eau de parfum şişelerindedir.',
              },
              {
                id: 'open',
                question: 'Açılmış parfüm iade edilir mi?',
                answer:
                  'Hijyen nedeniyle koruyucu ambalajı açılmış parfümlerde cayma hakkı kullanılamaz. Ambalajı açılmamış ürünler 14 gün içinde iade edilebilir.',
              },
            ],
          },
          {
            id: 'shipping',
            eyebrow: 'Kargo',
            items: [
              {
                id: 'fee',
                question: 'Kargo ücreti nedir?',
                answer: ship.intro,
              },
            ],
          },
        ],
      }
    : copy.faq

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
