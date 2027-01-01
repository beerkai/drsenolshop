// Onaylı kare WebP — 720 / 1200 / 1800 srcset. Yeniden üretilmez, esnetilmez.

import { packageImageSrcSet } from '@/lib/intro-packages'

type Props = {
  src: string
  alt: string
  sizes: string
  className?: string
  priority?: boolean
}

export default function PackagePhoto({ src, alt, sizes, className, priority = false }: Props) {
  const srcSet = packageImageSrcSet(src)
  if (!srcSet) return null

  return (
    // next/image bu kareleri yeniden sıkıştırır; onaylı dosyalar olduğu gibi seçilir.
    // eslint-disable-next-line @next/next/no-img-element
    <img
      src={src}
      srcSet={srcSet}
      sizes={sizes}
      alt={alt}
      width={1200}
      height={1200}
      className={['product-card-photo', className].filter(Boolean).join(' ')}
      decoding="async"
      fetchPriority={priority ? 'high' : 'auto'}
      style={{
        position: 'absolute',
        inset: 0,
        width: '100%',
        height: '100%',
        objectFit: 'contain',
        objectPosition: 'center',
      }}
    />
  )
}
