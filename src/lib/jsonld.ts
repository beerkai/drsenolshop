// ═══════════════════════════════════════════════════════════════
// Schema.org JSON-LD üreticileri
// ─ Product, Organization, BreadcrumbList, WebSite
// ─ Server Component'lerde <script type="application/ld+json"> içine basılır
// ─ Yeni doc gerektiğinde buraya helper ekle
// ═══════════════════════════════════════════════════════════════

import type { ProductWithRelations } from '@/types'
import {
  getProductImage,
  getProductStartingPrice,
  getProductDescription,
  getVariantPrice,
  getVariantStock,
  isProductInStock,
} from '@/types'
import { getCampaignConfig, isCampaignActive } from './campaign'
import { getBrand } from './brand/get-brand'
import { getBrandConfig } from './brand/config'
import { getLegalCompany } from './legal-info'
import { getSiteUrl } from './site-url'

const SITE_URL = getSiteUrl()

function stripHtml(html: string | null | undefined): string {
  if (!html) return ''
  return html
    .replace(/<[^>]+>/g, ' ')
    .replace(/&amp;/g, '&')
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/&nbsp;/g, ' ')
    .replace(/&quot;/g, '"')
    .replace(/&#39;/g, "'")
    .replace(/\s+/g, ' ')
    .trim()
}

export function organizationLd(): Record<string, unknown> {
  const co = getLegalCompany()
  if (getBrand() === 'goldylium') {
    const brandName = getBrandConfig('goldylium').displayName
    return {
      '@context': 'https://schema.org',
      '@type': 'Organization',
      '@id': `${SITE_URL}#organization`,
      name: brandName,
      legalName: co.legal_name,
      url: SITE_URL,
      logo: `${SITE_URL}/icon.svg`,
      email: co.email,
      ...(co.phone ? { telephone: co.phone } : {}),
      address: {
        '@type': 'PostalAddress',
        streetAddress: co.address,
        addressLocality: 'Bursa',
        addressCountry: 'TR',
      },
      sameAs: [],
    }
  }

  return {
    '@context': 'https://schema.org',
    '@type': 'Organization',
    '@id': `${SITE_URL}#organization`,
    name: co.trade_name,
    legalName: co.legal_name,
    url: SITE_URL,
    logo: `${SITE_URL}/icon.svg`,
    email: co.email,
    ...(co.phone ? { telephone: co.phone } : {}),
    address: {
      '@type': 'PostalAddress',
      streetAddress: co.address,
      addressLocality: 'Bursa',
      addressCountry: 'TR',
    },
    sameAs: [
      'https://instagram.com/drsenol.shop',
      'https://youtube.com/@drsenol',
    ],
  }
}

export function websiteLd(): Record<string, unknown> {
  if (getBrand() === 'goldylium') {
    return {
      '@context': 'https://schema.org',
      '@type': 'WebSite',
      '@id': `${SITE_URL}#website`,
      url: SITE_URL,
      name: 'Goldylium',
      inLanguage: 'tr-TR',
      publisher: { '@id': `${SITE_URL}#organization` },
    }
  }

  return {
    '@context': 'https://schema.org',
    '@type': 'WebSite',
    '@id': `${SITE_URL}#website`,
    url: SITE_URL,
    name: 'Dr. Şenol — The Honey Scientist',
    inLanguage: 'tr-TR',
    publisher: { '@id': `${SITE_URL}#organization` },
  }
}

function offerLd(
  product: ProductWithRelations,
  current: number,
  inStock: boolean,
): Record<string, unknown> {
  const campaign = isCampaignActive() ? getCampaignConfig() : null
  const priceValidUntil = campaign ? campaign.endsAt.slice(0, 10) : undefined
  return {
    '@type': 'Offer',
    url: `${SITE_URL}/urun/${product.slug}`,
    priceCurrency: 'TRY',
    price: current.toFixed(2),
    ...(priceValidUntil ? { priceValidUntil } : {}),
    availability: inStock
      ? 'https://schema.org/InStock'
      : 'https://schema.org/OutOfStock',
    seller: { '@id': `${SITE_URL}#organization` },
    itemCondition: 'https://schema.org/NewCondition',
  }
}

export function productLd(product: ProductWithRelations): Record<string, unknown> {
  const image = getProductImage(product)
  const description = stripHtml(getProductDescription(product) || product.short_desc)
  const price = getProductStartingPrice(product)
  const inStock = isProductInStock(product)
  const url = `${SITE_URL}/urun/${product.slug}`

  const variantOffers = (product.variants ?? [])
    .filter((variant) => variant.is_active !== false)
    .map((variant) => {
      const quote = getVariantPrice(variant, Date.now(), product.slug)
      if (!quote.current || quote.current <= 0) return null
      return offerLd(product, quote.current, getVariantStock(variant) > 0)
    })
    .filter((offer): offer is Record<string, unknown> => offer !== null)

  const offers: Record<string, unknown> =
    variantOffers.length > 1
      ? {
          '@type': 'AggregateOffer',
          url,
          priceCurrency: 'TRY',
          lowPrice: Math.min(...variantOffers.map((o) => Number(o.price))).toFixed(2),
          highPrice: Math.max(...variantOffers.map((o) => Number(o.price))).toFixed(2),
          offerCount: variantOffers.length,
          offers: variantOffers,
        }
      : offerLd(product, variantOffers.length === 1 ? Number(variantOffers[0].price) : (price?.current ?? 0), inStock)

  return {
    '@context': 'https://schema.org',
    '@type': 'Product',
    name: product.name,
    description: description.slice(0, 5000),
    image: image ? [image] : [],
    sku: product.sku ?? product.id,
    url,
    brand: {
      '@type': 'Brand',
      name: getBrand() === 'goldylium' ? 'Goldylium' : 'Dr. Şenol',
    },
    category: product.category?.name ?? undefined,
    offers,
  }
}

export interface BreadcrumbItem {
  label: string
  href?: string
}

export function breadcrumbLd(items: BreadcrumbItem[]): Record<string, unknown> {
  return {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: items.map((it, i) => ({
      '@type': 'ListItem',
      position: i + 1,
      name: it.label,
      ...(it.href ? { item: it.href.startsWith('http') ? it.href : `${SITE_URL}${it.href}` } : {}),
    })),
  }
}

export function blogPostingLd(input: {
  slug: string
  title: string
  description: string
  publishedAt: string
  coverImage?: string
  articleSection?: string
}): Record<string, unknown> {
  const pageUrl = `${SITE_URL}/blog/${input.slug}`
  const image = input.coverImage
    ? [input.coverImage.startsWith('http') ? input.coverImage : `${SITE_URL}${input.coverImage}`]
    : undefined
  return {
    '@context': 'https://schema.org',
    '@type': 'Article',
    headline: input.title,
    description: input.description.slice(0, 5000),
    datePublished: input.publishedAt,
    dateModified: input.publishedAt,
    author: { '@type': 'Organization', name: 'Dr. Şenol', '@id': `${SITE_URL}#organization` },
    publisher: {
      '@type': 'Organization',
      name: 'Dr. Şenol',
      '@id': `${SITE_URL}#organization`,
      logo: { '@type': 'ImageObject', url: `${SITE_URL}/icon.svg` },
    },
    mainEntityOfPage: { '@type': 'WebPage', '@id': pageUrl },
    inLanguage: 'tr-TR',
    ...(input.articleSection ? { articleSection: input.articleSection } : {}),
    ...(image ? { image } : {}),
  }
}

export function faqPageLd(
  items: Array<{ question: string; answer: string }>
): Record<string, unknown> {
  return {
    '@context': 'https://schema.org',
    '@type': 'FAQPage',
    mainEntity: items.map((item) => ({
      '@type': 'Question',
      name: item.question,
      acceptedAnswer: { '@type': 'Answer', text: item.answer },
    })),
  }
}

/** <script type="application/ld+json"> için string serializer */
export function toJsonLdScript(data: Record<string, unknown> | Array<Record<string, unknown>>): string {
  return JSON.stringify(data).replace(/</g, '\\u003c')
}
