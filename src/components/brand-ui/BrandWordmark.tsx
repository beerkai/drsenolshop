import Image from 'next/image'

type BrandWordmarkProps = {
  className?: string
}

/** Logo: arı ikonu + serif marka adı */
export default function BrandWordmark({ className = '' }: BrandWordmarkProps) {
  return (
    <span className={`inline-flex items-center gap-2.5 ${className}`}>
      <Image
        src="/favicon-32.png"
        alt=""
        width={28}
        height={28}
        className="h-7 w-7 shrink-0"
        aria-hidden
      />
      <span lang="tr" className="font-headline-md text-[1.25rem] font-normal leading-none text-on-surface lg:text-[1.375rem]">
        Dr. Şenol
      </span>
    </span>
  )
}