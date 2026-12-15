import HomeOpening from '@/components/home/HomeOpening'
import { resolveHomeHeroId, type HomeHeroLocale } from '@/lib/home-hero'

type Props = {
  locale: HomeHeroLocale
}

/** Sunucu saatiyle tek açılış seçer. Dört alternatif birden yüklenmez. */
export default function HomeBrandHero({ locale }: Props) {
  const id = resolveHomeHeroId({ now: Date.now() })
  return <HomeOpening initialId={id} locale={locale} />
}
