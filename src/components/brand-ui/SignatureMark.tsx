import { SIGNATURE_RATIO } from '@/lib/home-hero'

const SRC = {
  forest: '/brand/drsenol-forest.svg',
  cream: '/brand/drsenol-cream.svg',
  gold: '/brand/drsenol-gold.svg',
} as const

export type SignatureTone = keyof typeof SRC

type Props = {
  /** Açık fon: forest. Koyu yeşil: cream. Daha koyu zemin: gold. */
  tone?: SignatureTone
  className?: string
}

/** Paketteki vektör imza. Yanında ikinci marka yazısı yok; alt metin bağlantı adındadır. */
export default function SignatureMark({ tone = 'forest', className = 'storefront-logo' }: Props) {
  return (
    <img
      src={SRC[tone]}
      alt=""
      width={SIGNATURE_RATIO.width}
      height={SIGNATURE_RATIO.height}
      className={className}
      decoding="async"
    />
  )
}
