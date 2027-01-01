import type { ReactNode } from 'react'

type SectionHeadingProps = {
  eyebrow?: string
  title: ReactNode
  action?: ReactNode
  className?: string
}

export default function SectionHeading({ eyebrow, title, action, className = '' }: SectionHeadingProps) {
  return (
    <div className={`flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between ${className}`}>
      <div className="flex flex-col gap-2">
        {eyebrow ? (
          <p
            className="font-body-sm text-body-sm tracking-normal text-on-surface-variant"
            lang={/[ğüşıöçĞÜŞİÖÇ]/.test(eyebrow) ? 'tr' : undefined}
          >
            {eyebrow}
          </p>
        ) : null}
        <h2 className="font-headline-lg text-headline-lg font-normal text-on-surface">{title}</h2>
      </div>
      {action ? <div className="shrink-0">{action}</div> : null}
    </div>
  )
}