'use client'

import { useEffect, useState } from 'react'
import { ArrowRight } from 'lucide-react'
import { Link } from '@/i18n/navigation'
import HomeHeroPicture from '@/components/home/HomeHeroPicture'
import {
  getHomeHeroSpec,
  reconcileHomeHeroId,
  type HomeHeroId,
  type HomeHeroLocale,
} from '@/lib/home-hero'
import { getCampaignConfig } from '@/lib/campaign'

type Props = {
  initialId: HomeHeroId
  locale: HomeHeroLocale
}

function Arrow() {
  return <ArrowRight width={22} height={22} strokeWidth={1.55} aria-hidden />
}

/** Sunucu seçimini basar; istemci saati kampanya sınırını geçince görseli değiştirir. */
export default function HomeOpening({ initialId, locale }: Props) {
  const [id, setId] = useState(initialId)

  useEffect(() => {
    const options = {
      preference: process.env.NEXT_PUBLIC_HOME_HERO ?? null,
      campaignHeroEnabled: undefined,
      config: getCampaignConfig(),
    }
    const apply = () => {
      const next = reconcileHomeHeroId(initialId, Date.now(), options)
      setId(next)
    }
    apply()

    const end = Date.parse(getCampaignConfig().endsAt)
    if (!Number.isFinite(end)) return
    const wait = end - Date.now()
    if (wait <= 0 || wait > 6 * 60 * 60 * 1000) return
    const timer = window.setTimeout(apply, wait + 40)
    return () => window.clearTimeout(timer)
  }, [initialId])

  const spec = getHomeHeroSpec(id, locale)

  return (
    <section
      className={`home-opening home-opening--${spec.id}`}
      data-home-hero={spec.id}
      aria-labelledby="home-hero-title"
    >
      <div className="home-opening__hero">
        <HomeHeroPicture key={spec.id} spec={spec} />
        <div className="home-opening__shade" aria-hidden />
        <div className="home-opening__frame home-opening__copy">
          <div>
            <p className="home-opening__label" lang={spec.eyebrowLang}>
              {spec.eyebrow}
            </p>
            <h1 id="home-hero-title">
              {spec.titleAccent
                ? spec.accentInline
                  ? `${spec.titleBefore} ${spec.titleAccent}`
                  : (
                      <>
                        {spec.titleBefore}
                        <br />
                        <span lang={spec.id === 'matcha' || spec.id === 'signature' ? 'en' : undefined}>
                          {spec.titleAccent}
                        </span>
                      </>
                    )
                : spec.titleBefore}
            </h1>
            <p>{spec.subtitle}</p>
            <div className="home-opening__links">
              <Link href={spec.primaryHref} className="home-opening__cta">
                {spec.primaryLabel}
                <Arrow />
              </Link>
              <Link href={spec.secondaryHref} className="home-opening__sub">
                {spec.secondaryLabel}
              </Link>
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}
