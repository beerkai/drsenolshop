import Image from 'next/image'

type BrandWordmarkProps = {
  className?: string
  /** Dar mobil header için küçük logo */
  compact?: boolean
}

/** Logo: arı ikonu + serif marka adı */
export default function BrandWordmark({ className = '', compact = false }: BrandWordmarkProps) {
  return (
    <span
      className={`inline-flex min-w-0 max-w-full items-center ${compact ? 'gap-1.5' : 'gap-2.5'} ${className}`}
    >
      <Image
        src="/favicon-32.png"
        alt=""
        width={28}
        height={28}
        className={`shrink-0 ${compact ? 'h-6 w-6' : 'h-7 w-7'}`}
        aria-hidden
      />
      <span
        lang="tr"
        className={`truncate font-headline-md font-normal leading-none text-on-surface ${
          compact ? 'text-[1.0625rem]' : 'text-[1.25rem] lg:text-[1.375rem]'
        }`}
      >
        Dr. Şenol
      </span>
    </span>
  )
}