// ═══════════════════════════════════════════════════════════════
// Anasayfa (T9) — brand-ui metinleri TR / EN
// ═══════════════════════════════════════════════════════════════

import type { Locale } from '@/lib/i18n/locale'

export type HomeBrandCopy = {
  hero: {
    eyebrow: string
    titleLead: string
    titleAccent: string
    subtitle: string
    primaryCta: string
    secondaryCta: string
    featuredTag: string
  }
  trust: {
    saitabat: string
    harvest: string
    raw: string
    analysis: string
  }
  honey: {
    eyebrow: string
    titleLead: string
    titleAccent: string
    viewAll: string
  }
  signature: {
    eyebrow: string
    title: string
    viewAll: string
  }
  goldylium: {
    eyebrow: string
    title: string
    body: string
    linkLabel: string
  }
}

const TR: HomeBrandCopy = {
  hero: {
    eyebrow: "BURSA / 1985'TEN BERİ",
    titleLead: "Saitabat'tan",
    titleAccent: 'sofranıza.',
    subtitle:
      "Uludağ'ın eteklerinde yılda bir kez hasat edilen, ısıl işlem görmemiş ham bal.",
    primaryCta: 'Balları keşfet',
    secondaryCta: 'Hikâyemiz',
    featuredTag: 'Kestane Balı · 355 g',
  },
  trust: {
    saitabat: 'Saitabat Köyü, Bursa',
    harvest: 'Yılda tek hasat',
    raw: 'Isıl işlem görmez',
    analysis: 'Analiz sürecimiz',
  },
  honey: {
    eyebrow: 'HAM BAL SEÇKİSİ',
    titleLead: 'Hangi bal',
    titleAccent: 'size göre?',
    viewAll: 'Tüm ballar',
  },
  signature: {
    eyebrow: 'SIGNATURE',
    title: 'Signature Series',
    viewAll: 'Koleksiyonu gör',
  },
  goldylium: {
    eyebrow: 'Goldylium',
    title: 'Parfüm koleksiyonu',
    body: 'Goldylium parfümleri yakında kendi sitesinde. Şimdilik markayı ve kokuları tanıyabilirsiniz.',
    linkLabel: 'Goldylium',
  },
}

const EN: HomeBrandCopy = {
  hero: {
    eyebrow: 'BURSA / SINCE 1985',
    titleLead: 'From Saitabat',
    titleAccent: 'to your table.',
    subtitle:
      'Raw honey harvested once a year on the foothills of Uludağ, never heat-treated.',
    primaryCta: 'Explore honeys',
    secondaryCta: 'Our story',
    featuredTag: 'Chestnut honey · 355 g',
  },
  trust: {
    saitabat: 'Saitabat village, Bursa',
    harvest: 'Once-a-year harvest',
    raw: 'Never heat-treated',
    analysis: 'Our analysis process',
  },
  honey: {
    eyebrow: 'RAW HONEY SELECTION',
    titleLead: 'Which honey',
    titleAccent: 'fits you?',
    viewAll: 'All honeys',
  },
  signature: {
    eyebrow: 'SIGNATURE',
    title: 'Signature Series',
    viewAll: 'View collection',
  },
  goldylium: {
    eyebrow: 'Goldylium',
    title: 'Perfume collection',
    body: 'Goldylium perfumes will soon live on their own site. For now, discover the brand and its scents.',
    linkLabel: 'Goldylium',
  },
}

export function getHomeBrandCopy(locale: Locale): HomeBrandCopy {
  return locale === 'en' ? EN : TR
}