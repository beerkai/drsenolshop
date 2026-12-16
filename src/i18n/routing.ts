import { defineRouting } from 'next-intl/routing'
import { isEnglishStorefrontHidden } from '@/lib/i18n/english-storefront'

const englishHidden = isEnglishStorefrontHidden()

export const routing = defineRouting({
  locales: ['tr', 'en'],
  defaultLocale: 'tr',
  // TR prefix'siz kalır (mevcut URL'ler/SEO korunur).
  // drsenol'da /en proxy'de Türkçe karşılığa gider; hreflang üretilmez.
  // goldylium markasında EN durur. Accept-Language ile / → /en kapalı.
  localePrefix: 'as-needed',
  localeDetection: false,
  alternateLinks: !englishHidden,
})
