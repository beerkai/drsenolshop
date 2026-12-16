import type { HomeHeroSpec } from '@/lib/home-hero'

/** Yalnız seçilen açılışın görseli. media ile masaüstü ve mobil aynı anda inmez. */
export default function HomeHeroPicture({ spec }: { spec: HomeHeroSpec }) {
  const { desktop, mobile } = spec
  const artDirected = mobile !== null && mobile.src !== desktop.src

  return (
    <picture>
      {artDirected ? (
        <source media="(max-width: 760px)" srcSet={mobile.src} width={mobile.width} height={mobile.height} />
      ) : null}
      <img
        src={desktop.src}
        alt={spec.imageAlt}
        width={desktop.width}
        height={desktop.height}
        sizes="100vw"
        fetchPriority="high"
        decoding="async"
      />
    </picture>
  )
}
