'use client'

import { useState } from 'react'
import { ArrowRight, Leaf, MapPin, Shield, Sparkles, Truck } from 'lucide-react'
import Accordion from './Accordion'
import Button from './Button'
import Container from './Container'
import FreeShippingProgress from './FreeShippingProgress'
import PriceBreakdown from './PriceBreakdown'
import ProductCard from './ProductCard'
import QuantityStepper from './QuantityStepper'
import SectionHeading from './SectionHeading'
import SizeChips from './SizeChips'
import TopBar from './TopBar'
import TrustStrip from './TrustStrip'

export type BrandPreviewId = 'drsenol' | 'goldylium'

type BrandShowcaseProps = {
  brand: BrandPreviewId
  title: string
}

export default function BrandShowcase({ brand, title }: BrandShowcaseProps) {
  const [size, setSize] = useState('355')
  const [qty, setQty] = useState(1)

  const isHoney = brand === 'drsenol'

  const announcement = isHoney
    ? 'Yılbaşı seçkisinde %15 indirim ✦ 2.000 TL ve üzeri ücretsiz kargo'
    : 'Yeni koleksiyon ✦ 5.000 TL ve üzeri ücretsiz kargo'

  const heroEyebrow = isHoney ? 'BURSA / 1985\'TEN BERİ' : 'PARFÜMERİ / İSTANBUL'
  const heroTitle = isHoney ? (
    <>
      Hangi bal <span className="text-accent italic">size göre?</span>
    </>
  ) : (
    <>
      Kokunun <span className="text-accent italic">izini sürün.</span>
    </>
  )

  const product = isHoney
    ? {
        name: 'Kestane Balı',
        tasteNote: 'Acımtırak',
        sizeLabel: '355 g',
        price: '1.700 TL',
        compareAtPrice: '2.000 TL',
        discountLabel: '-%15',
        imageSrc: '/thumbs/kestane-bali/355/0.webp',
        imageAlt: 'Kestane balı kavanozu',
        tone: 'sand' as const,
      }
    : {
        name: 'Layali Zahra',
        tasteNote: 'Çiçeksi · Amber',
        sizeLabel: '50 ml',
        price: '4.250 TL',
        compareAtPrice: undefined,
        discountLabel: undefined,
        imageSrc: '/thumbs/layali-zahra-kadin-parfumu-50-ml/0.webp',
        imageAlt: 'Layali Zahra parfüm şişesi',
        tone: 'lavender' as const,
      }

  const rows = isHoney
    ? [
        { label: 'Ürün tutarı', value: '2.000 TL', emphasis: 'default' as const },
        { label: 'Yılbaşı indirimi (%15)', value: '-300 TL', emphasis: 'discount' as const },
        { label: 'Kargo', value: '250 TL', emphasis: 'default' as const },
      ]
    : [
        { label: 'Ürün tutarı', value: '4.250 TL', emphasis: 'default' as const },
        { label: 'Kargo', value: 'Ücretsiz', emphasis: 'default' as const },
      ]

  return (
    <section
      className="brand-ui border-b border-[var(--brand-color-outline)] py-10 sm:py-14"
      data-brand-preview={brand}
    >
      <Container>
        <p className="mb-6 font-mono text-[0.6875rem] uppercase tracking-widest text-on-surface-variant">
          {title} · <span lang="en">data-brand-preview=&quot;{brand}&quot;</span>
        </p>

        <TopBar>{announcement}</TopBar>

        <div className="mt-8 space-y-10">
          <div className="max-w-xl space-y-4">
            <p className="font-nav-caps text-editorial-caption uppercase tracking-[var(--brand-text-xs--letter-spacing)] text-accent">
              {heroEyebrow}
            </p>
            <SectionHeading
              title={heroTitle}
              action={
                <Button variant="link" href="#">
                  {isHoney ? 'Tüm ballar' : 'Tüm parfümler'}
                  <ArrowRight className="h-4 w-4" aria-hidden />
                </Button>
              }
            />
            <div className="flex flex-wrap gap-3 pt-2">
              <Button variant="primary" trailingIcon={<ArrowRight className="h-4 w-4" aria-hidden />}>
                {isHoney ? 'Balları keşfet' : 'Koleksiyonu keşfet'}
              </Button>
              <Button variant="link" href="#">
                {isHoney ? 'Hikâyemiz' : 'Marka hikâyesi'}
              </Button>
            </div>
          </div>

          <TrustStrip
            items={
              isHoney
                ? [
                    { id: '1', label: 'Saitabat Köyü, Bursa', icon: <MapPin /> },
                    { id: '2', label: 'Yılda tek hasat', icon: <Leaf /> },
                    { id: '3', label: 'Laboratuvar analizli', icon: <Shield /> },
                    { id: '4', label: '2–4 iş günü kargo', icon: <Truck /> },
                  ]
                : [
                    { id: '1', label: 'Özel formülasyon', icon: <Sparkles /> },
                    { id: '2', label: 'Sınırlı üretim', icon: <Shield /> },
                    { id: '3', label: 'İstanbul', icon: <MapPin /> },
                    { id: '4', label: 'Hediye paketi', icon: <Truck /> },
                  ]
            }
          />

          <div>
            <h3 className="mb-4 font-headline-sm text-headline-sm text-on-surface-variant">Ürün kartı</h3>
            <div className="grid max-w-md grid-cols-1 sm:max-w-none sm:grid-cols-2 lg:grid-cols-4 lg:gap-6">
              <ProductCard {...product} />
              <ProductCard
                {...product}
                name={isHoney ? 'Lavanta Balı' : 'Celestial Silk'}
                tone={isHoney ? 'lavender' : 'sage'}
                imageSrc={
                  isHoney
                    ? '/thumbs/lavanta-bali/355/0.webp'
                    : '/thumbs/celestial-silk-kadin-parfumu-50-ml/0.webp'
                }
                className="hidden sm:flex"
              />
            </div>
          </div>

          <div className="grid gap-8 lg:grid-cols-2">
            <div className="space-y-4">
              <h3 className="font-headline-sm text-headline-sm text-on-surface-variant">Beden / gramaj</h3>
              <SizeChips
                options={
                  isHoney
                    ? [
                        { id: '355', label: '355 g' },
                        { id: '850', label: '850 g' },
                      ]
                    : [
                        { id: '50', label: '50 ml' },
                        { id: '100', label: '100 ml' },
                      ]
                }
                value={size}
                onChange={setSize}
              />
              <h3 className="font-headline-sm text-headline-sm text-on-surface-variant">Adet</h3>
              <QuantityStepper value={qty} onChange={setQty} />
              <Button variant="secondary">Sepete ekle</Button>
            </div>

            <div className="space-y-4">
              <h3 className="font-headline-sm text-headline-sm text-on-surface-variant">Sepet özeti</h3>
              <FreeShippingProgress
                progress={isHoney ? 0.55 : 0.85}
                message={
                  isHoney ? (
                    <>
                      Ücretsiz kargoya <strong>300 TL</strong> kaldı.
                    </>
                  ) : (
                    <>
                      Ücretsiz kargoya <strong>750 TL</strong> kaldı.
                    </>
                  )
                }
              />
              <PriceBreakdown
                rows={rows}
                totalLabel="Tahmini toplam"
                totalHint="KDV dahil"
                totalValue={isHoney ? '1.950 TL' : '4.250 TL'}
              />
              <Button variant="primary" className="w-full" trailingIcon={<ArrowRight className="h-4 w-4" />}>
                Ödemeye geç
              </Button>
            </div>
          </div>

          <Accordion
            items={[
              {
                id: 'content',
                title: isHoney ? 'İçerik ve saklama' : 'Notlar ve kalıcılık',
                content: isHoney
                  ? 'Ham bal; serin ve kuru ortamda, doğrudan güneş almayan yerde saklanmalıdır.'
                  : 'Üst notalar: bergamot ve neroli. Kalp: yasemin ve gül. Dip: amber ve misk.',
              },
              {
                id: 'ship',
                title: 'Kargo ve iade',
                content: 'Tahmini teslimat 2–4 iş günü. Açılmamış ürünlerde 14 gün içinde iade.',
              },
            ]}
          />
        </div>
      </Container>
    </section>
  )
}