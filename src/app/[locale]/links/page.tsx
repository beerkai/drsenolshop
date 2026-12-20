import type { Metadata } from 'next'
import LinksPageClient from '@/components/links/LinksPageClient'
import { getLocale, type Locale } from '@/lib/i18n/locale'
import { isEnglishStorefrontHidden } from '@/lib/i18n/english-storefront'
import { resolveLinksFeaturedCards } from '@/lib/links-featured-resolve'

const PATH = '/links'

function copyMeta(locale: Locale): { title: string; description: string } {
  if (locale === 'en') {
    return {
      title: 'Links',
      description:
        'Shop Dr. Şenol honey and blends — quick paths from Instagram to our collection.',
    }
  }
  return {
    title: 'Bağlantılar',
    description:
      'Instagram vitrini: videoda gördüğünüz ürünlere tek dokunuşla, koleksiyon ve destek bağlantıları.',
  }
}

export async function generateMetadata(): Promise<Metadata> {
  const locale = await getLocale()
  const copy = copyMeta(locale)
  const canonical = locale === 'en' ? `/en${PATH}` : PATH

  return {
    title: copy.title,
    description: copy.description,
    alternates: {
      canonical,
      languages: isEnglishStorefrontHidden()
        ? { tr: PATH }
        : { tr: PATH, en: `/en${PATH}` },
    },
    openGraph: {
      title: copy.title,
      description: copy.description,
      locale: locale === 'en' ? 'en_US' : 'tr_TR',
    },
  }
}

export default async function LinkTreePage() {
  const locale = await getLocale()
  const [{ sectionTitle, cards }, englishStorefrontHidden] = await Promise.all([
    resolveLinksFeaturedCards(locale),
    Promise.resolve(isEnglishStorefrontHidden()),
  ])

  return (
    <LinksPageClient
      locale={locale}
      sectionTitle={sectionTitle}
      cards={cards}
      englishStorefrontHidden={englishStorefrontHidden}
    />
  )
}