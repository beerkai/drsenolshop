// ═══════════════════════════════════════════════════════════════
// Art direction — <picture> + img (CLS: width/height)
// ═══════════════════════════════════════════════════════════════

import { preload } from 'react-dom'
import type { BannerAsset } from '@/lib/seasonal-banners'

interface ResponsiveBannerProps {
  desktop: BannerAsset
  mobile?: BannerAsset
  priority?: boolean
  className?: string
  objectPosition?: string
}

export default function ResponsiveBanner({
  desktop,
  mobile,
  priority = false,
  className = '',
  objectPosition = 'center',
}: ResponsiveBannerProps) {
  const mob = mobile ?? desktop
  if (priority) {
    preload(mob.src, { as: 'image', fetchPriority: 'high' })
  }

  return (
    <picture className={className}>
      <source media="(min-width: 1024px)" srcSet={desktop.src} />
      <img
        src={mob.src}
        alt={mob.alt}
        width={mob.width}
        height={mob.height}
        loading={priority ? 'eager' : 'lazy'}
        fetchPriority={priority ? 'high' : 'auto'}
        decoding="async"
        className="h-full w-full object-cover"
        style={{ objectPosition }}
      />
    </picture>
  )
}