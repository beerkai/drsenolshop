import { getHomeHeroSpec, type HomeHeroLocale } from '@/lib/home-hero'

/** Signature bölümünün şeridi. Açılış görseli yüksek öncelikli kalır; bu şerit gecikmeli iner. */
export default function HomeSignatureStrip({ locale }: { locale: HomeHeroLocale }) {
  const spec = getHomeHeroSpec('signature', locale)
  const { desktop, mobile } = spec

  return (
    <picture className="home-signature-strip">
      {mobile ? (
        <source media="(max-width: 760px)" srcSet={mobile.src} width={mobile.width} height={mobile.height} />
      ) : null}
      <img
        src={desktop.src}
        alt={spec.imageAlt}
        width={desktop.width}
        height={desktop.height}
        loading="lazy"
        decoding="async"
      />
    </picture>
  )
}
