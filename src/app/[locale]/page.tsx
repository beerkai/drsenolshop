import Hero from '@/components/Hero'
import HomeCuratedProducts from '@/components/editorial/HomeCuratedProducts'
import HomeSeasonalSelection from '@/components/editorial/HomeSeasonalSelection'
import Header from '@/components/Header'
import Footer from '@/components/Footer'
import HomeHarvestMetrics from '@/components/editorial/HomeHarvestMetrics'
import HomeHtmlBlocks from '@/components/editorial/HomeHtmlBlocks'
import EditorialFeedSection from '@/components/editorial/EditorialFeedSection'
import EditorialJournalSection from '@/components/editorial/EditorialJournalSection'
// import HomeGoldyliumCatalogTeaser from '@/components/editorial/HomeGoldyliumCatalogTeaser'
import InstagramCommunitySection from '@/components/editorial/InstagramCommunitySection'
import HomeValuesTicker from '@/components/editorial/HomeValuesTicker'
import { getHomeContent } from '@/lib/cms/home-content'
import { withInformativeHeroAlts } from '@/lib/hero-image-alt'
import { applyHomeHeroBannerSlots } from '@/lib/seasonal-banners'
import { getInstagramFeedPosts } from '@/lib/instagram/feed'
import { getHomeHtmlBlocks } from '@/lib/cms/home-html-blocks'
import { withCanonical } from '@/lib/seo'
import type { Metadata } from 'next'
import { isGoldyliumStorefront } from '@/lib/brand/storefront'
import GoldyliumHomePage from '@/components/goldylium/GoldyliumHomePage'
export async function generateMetadata(): Promise<Metadata> {
  if (isGoldyliumStorefront()) {
    return withCanonical('/', {
      title: { absolute: 'Parfüm seçkisi · Goldylium' },
      description: 'Goldylium parfüm koleksiyonu — kadın, erkek ve unisex kokular.',
    })
  }
  return withCanonical('/', {
    title: 'Ham bal ve Superblend',
    description:
      "Saitabat Köyü'nden laboratuvar analizli ham bal ve Superblend karışımları. Dr. Şenol, Bal Bilimcisi.",
  })
}

// Tema ve vitrin saatte bir yenilenir. force-static: çerez okunmuyor;
// Workers ücretsiz planda her ziyaretçi sayfayı baştan üretmesin.
export const revalidate = 3600
export const dynamic = 'force-static'

// GoldyliumSpotlightSection (Apiterapi placeholder) anasayfada kapalı.

export default async function HomePage() {
  if (isGoldyliumStorefront()) {
    return <GoldyliumHomePage />
  }

  const [{ hero, editorial: cms, curated }, htmlBlocks, instagramPosts] = await Promise.all([
    getHomeContent(),
    getHomeHtmlBlocks(),
    getInstagramFeedPosts(),
  ])

  const heroWithBanners = withInformativeHeroAlts(applyHomeHeroBannerSlots(hero))

  return (
    <>
      <Header content={cms.header} underlap />

      <main className="flex w-full flex-col bg-surface pt-[var(--editorial-header-stack-mobile)] lg:pt-[var(--editorial-header-stack)]">
        <Hero {...heroWithBanners} />
        <HomeSeasonalSelection />
        <HomeCuratedProducts settings={curated} />
        {/* HomeGoldyliumCatalogTeaser — Goldylium vitrini drsenol.shop'tan kaldırıldı (goldylium.com). */}
        <HomeHtmlBlocks blocks={htmlBlocks} />
        <HomeHarvestMetrics cells={cms.harvestMetrics} />
        {curated.legacyFeedEnabled ? (
          <EditorialFeedSection header={cms.feed.header} items={cms.feed.items} />
        ) : null}
        <EditorialJournalSection content={cms.journal} />
        <InstagramCommunitySection content={cms.instagram} posts={instagramPosts} />
        <HomeValuesTicker values={cms.values} />
      </main>

      <Footer />
    </>
  )
}
