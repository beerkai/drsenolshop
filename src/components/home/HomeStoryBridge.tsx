import { Link } from '@/i18n/navigation'
import { STORY_CARD_IMAGES } from '@/lib/home-hero'
import type { HomeHeroLocale } from '@/lib/home-hero'

const COPY = {
  tr: {
    label: 'Kavanozun hikâyesi',
    title: 'Balı yakından tanıyın.',
    flora: 'Balların tat profilleri',
    analiz: 'Analiz arşivi',
  },
  en: {
    label: 'The jar’s story',
    title: 'Know the honey up close.',
    flora: 'Taste profiles',
    analiz: 'Analysis archive',
  },
} as const

function Arrow() {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.55" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
      <path d="M3 12h17m-6-6 6 6-6 6" />
    </svg>
  )
}

export default function HomeStoryBridge({ locale }: { locale: HomeHeroLocale }) {
  const copy = COPY[locale]
  return (
    <section className="home-next" aria-labelledby="home-story-title">
      <p className="home-next__label">{copy.label}</p>
      <h2 id="home-story-title">{copy.title}</h2>
      <div className="home-next__grid">
        <Link href="/blog/ham-bal-cesitleri-turkiye-rehberi">
          <img
            src={STORY_CARD_IMAGES.flora.src}
            alt=""
            width={STORY_CARD_IMAGES.flora.width}
            height={STORY_CARD_IMAGES.flora.height}
            loading="lazy"
            decoding="async"
          />
          {copy.flora}
          <Arrow />
        </Link>
        <Link href="/analizler">
          <img
            src={STORY_CARD_IMAGES.analiz.src}
            alt=""
            width={STORY_CARD_IMAGES.analiz.width}
            height={STORY_CARD_IMAGES.analiz.height}
            loading="lazy"
            decoding="async"
          />
          {copy.analiz}
          <Arrow />
        </Link>
      </div>
    </section>
  )
}
