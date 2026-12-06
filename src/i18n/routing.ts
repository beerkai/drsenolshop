import { defineRouting } from 'next-intl/routing'

export const routing = defineRouting({
  locales: ['tr', 'en'],
  defaultLocale: 'tr',
  // TR prefix'siz kalır (mevcut URL'ler/SEO korunur), EN /en/* alır.
  // Accept-Language ile / → /en yönlendirmesi kapalı: İngilizce tarayıcı
  // (Lighthouse dahil) ekstra 307 ve çakışan canonical üretmesin.
  // Dil seçimi footer anahtarı ve NEXT_LOCALE çereziyle yapılır.
  localePrefix: 'as-needed',
  localeDetection: false,
})
