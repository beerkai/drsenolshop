import Header from '@/components/Header'
import Footer from '@/components/Footer'
import HomeBrandHero from '@/components/home/HomeBrandHero'
import HomeTrustStrip from '@/components/home/HomeTrustStrip'
import HomeStoryBridge from '@/components/home/HomeStoryBridge'
import HomeProductGridSection from '@/components/home/HomeProductGridSection'
import HomeSignatureStrip from '@/components/home/HomeSignatureStrip'
import HomeJournalSection from '@/components/home/HomeJournalSection'
import HomeInstagramSection from '@/components/home/HomeInstagramSection'
import { getHomeContent } from '@/lib/cms/home-content'
import { getHomeBrandCopy } from '@/lib/home-brand-copy'
import { getCuratedBlockProducts } from '@/lib/home-curated-products'
import { listIntroStorefrontProducts } from '@/lib/intro-package-catalog'
import { INTRO_CATEGORY_NAME, INTRO_CATEGORY_SLUG } from '@/lib/intro-packages'
import { getHomeFeaturedHoneyProducts } from '@/lib/home-featured-honey'
import { defaultHomeCuratedSettings } from '@/lib/cms/home-curated-defaults'
import { getInstagramFeedPosts } from '@/lib/instagram/feed'
import { getCatalogDiscountIndexForPricing } from '@/lib/catalog-discounts-server'
import { getLocale } from '@/lib/i18n/locale'
import { withCanonical } from '@/lib/seo'
import { isEnglishStorefrontHidden } from '@/lib/i18n/english-storefront'
import type { Metadata } from 'next'

const HOME_TITLE = 'Dr. Şenol | Ham Bal & Signature Serisi'
const HOME_DESCRIPTION =
  "Saitabat Köyü'nden laboratuvar analizli ham bal ve Superblend karışımları. Dr. Şenol, Bal Bilimcisi."

export async function generateMetadata(): Promise<Metadata> {
  if (!isEnglishStorefrontHidden()) {
    return withCanonical('/', {
      title: 'Ham bal ve Superblend',
      description: HOME_DESCRIPTION,
    })
  }
  return withCanonical('/', {
    title: { absolute: HOME_TITLE },
    description: HOME_DESCRIPTION,
    openGraph: { title: HOME_TITLE },
    twitter: { title: HOME_TITLE },
  })
}

// Kampanya bitişinde açılış ve fiyat JSON-LD’si en geç 60 sn içinde yenilenir.
// İstemci, sınır anında görseli bekletmeden Saitabat’a alır (home-hero.ts).
export const revalidate = 60
export const dynamic = 'force-static'

// Goldylium tanıtımı vitrinde yok (301). Bağlantı altbilgide, goldylium.com'a.
// HomeGoldyliumBridgeSection dosyası durur, bu sayfada basılmaz.

export default async function HomePage() {
  const locale = await getLocale()
  const copy = getHomeBrandCopy(locale)

  const [{ editorial: cms, curated }, instagramPosts] = await Promise.all([
    getHomeContent(),
    getInstagramFeedPosts(),
  ])

  const signatureConfig = curated.signature.enabled
    ? curated.signature
    : defaultHomeCuratedSettings.signature

  const [honeyProducts, signatureProducts, introPackages, catalogIndex] = await Promise.all([
    getHomeFeaturedHoneyProducts(),
    getCuratedBlockProducts({ ...signatureConfig, categorySlug: 'signature', limit: 4 }),
    listIntroStorefrontProducts(),
    getCatalogDiscountIndexForPricing(),
  ])

  return (
    <div className="brand-ui min-h-screen bg-surface text-on-surface">
      <Header content={cms.header} />

      <main className="flex w-full flex-col">
        <HomeBrandHero locale={locale === 'en' ? 'en' : 'tr'} />
        <HomeTrustStrip copy={copy.trust} />
        <HomeStoryBridge locale={locale === 'en' ? 'en' : 'tr'} />
        <HomeProductGridSection
          id="ham-bal"
          eyebrow={copy.honey.eyebrow}
          title={
            <>
              {copy.honey.titleLead}{' '}
              <span className="text-accent italic">{copy.honey.titleAccent}</span>
            </>
          }
          viewAllHref="/kategori/bal"
          viewAllLabel={copy.honey.viewAll}
          products={honeyProducts}
          catalogIndex={catalogIndex}
        />
        <HomeSignatureStrip locale={locale === 'en' ? 'en' : 'tr'} />
        <HomeProductGridSection
          id="signature"
          eyebrow={copy.signature.eyebrow}
          title={<span lang="en">{copy.signature.title}</span>}
          viewAllHref="/kategori/signature"
          viewAllLabel={copy.signature.viewAll}
          products={signatureProducts}
          catalogIndex={catalogIndex}
        />
        <HomeProductGridSection
          id="tanisma-paketleri"
          eyebrow="PAKETLER"
          title={<span lang="tr">{INTRO_CATEGORY_NAME}</span>}
          viewAllHref={`/kategori/${INTRO_CATEGORY_SLUG}`}
          viewAllLabel="Paketleri gör"
          products={introPackages}
          catalogIndex={catalogIndex}
          columns={2}
        />
        <HomeJournalSection content={cms.journal} />
        <HomeInstagramSection content={cms.instagram} posts={instagramPosts} />
      </main>

      <Footer content={cms.footer} />
    </div>
  )
}