import Header from '@/components/Header'
import Footer from '@/components/Footer'
import HomeBrandHero from '@/components/home/HomeBrandHero'
import HomeTrustStrip from '@/components/home/HomeTrustStrip'
import HomeStoryBridge from '@/components/home/HomeStoryBridge'
import HomeProductGridSection from '@/components/home/HomeProductGridSection'
import HomeJournalSection from '@/components/home/HomeJournalSection'
import HomeInstagramSection from '@/components/home/HomeInstagramSection'
import { getHomeContent } from '@/lib/cms/home-content'
import { getHomeBrandCopy } from '@/lib/home-brand-copy'
import { getCuratedBlockProducts } from '@/lib/home-curated-products'
import { getHomeFeaturedHoneyProducts } from '@/lib/home-featured-honey'
import { defaultHomeCuratedSettings } from '@/lib/cms/home-curated-defaults'
import { getInstagramFeedPosts } from '@/lib/instagram/feed'
import { getLocale } from '@/lib/i18n/locale'
import { withCanonical } from '@/lib/seo'
import type { Metadata } from 'next'

export const metadata: Metadata = withCanonical('/', {
  title: 'Ham bal ve Superblend',
  description:
    "Saitabat Köyü'nden laboratuvar analizli ham bal ve Superblend karışımları. Dr. Şenol, Bal Bilimcisi.",
})

// Kampanya bitişinde açılış ve fiyat JSON-LD’si en geç 60 sn içinde yenilenir.
// İstemci, sınır anında görseli bekletmeden Saitabat’a alır (home-hero.ts).
export const revalidate = 60
export const dynamic = 'force-static'

// Goldylium tanıtımı vitrinde yok (301). Altbilgiye taşıma kalan karar.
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

  const [honeyProducts, signatureProducts] = await Promise.all([
    getHomeFeaturedHoneyProducts(),
    getCuratedBlockProducts({ ...signatureConfig, categorySlug: 'signature', limit: 4 }),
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
        />
        <HomeProductGridSection
          id="signature"
          eyebrow={copy.signature.eyebrow}
          title={<span lang="en">{copy.signature.title}</span>}
          viewAllHref="/kategori/signature"
          viewAllLabel={copy.signature.viewAll}
          products={signatureProducts}
        />
        <HomeJournalSection content={cms.journal} />
        <HomeInstagramSection content={cms.instagram} posts={instagramPosts} />
      </main>

      <Footer content={cms.footer} />
    </div>
  )
}