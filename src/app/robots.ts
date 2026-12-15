import type { MetadataRoute } from 'next'
import { getSiteUrl } from '@/lib/site-url'

export default function robots(): MetadataRoute.Robots {
  return {
    rules: {
      userAgent: '*',
      allow: '/',
      disallow: [
        '/api/',
        '/admin',
        '/admin/',
        '/odeme',
        '/hesabim',
        '/giris',
        '/kayit',
        '/siparis',
        '/favoriler',
        '/sifre-unuttum',
        '/sifre-yenile',
        '/lab/',
        '/en/odeme',
        '/en/hesabim',
        '/en/giris',
        '/en/kayit',
        '/en/siparis',
        '/en/favoriler',
        '/en/sifre-unuttum',
        '/en/sifre-yenile',
        '/en/lab/',
        '/dev/',
      ],
    },
    sitemap: `${getSiteUrl()}/sitemap.xml`,
  }
}
