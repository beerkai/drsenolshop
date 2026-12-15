import { Link } from '@/i18n/navigation'
import type { ReactNode } from 'react'

/** PDF vitrin — durum sayfaları (404, hata) için ortak buton stilleri */
export const shellBtnPrimary =
  'inline-flex min-h-11 items-center justify-center rounded-full bg-primary px-6 py-2.5 font-body-md text-body-md text-on-primary transition-colors hover:bg-primary-hover focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--color-outline-strong,var(--color-primary))]'

export const shellBtnSecondary =
  'inline-flex min-h-11 items-center justify-center rounded-full border border-hairline-light bg-surface px-6 py-2.5 font-body-md text-body-md text-primary transition-colors hover:bg-surface-container-low focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--color-outline-strong,var(--color-primary))]'

export function ShellPrimaryLink({ href, children }: { href: string; children: ReactNode }) {
  return (
    <Link href={href} className={shellBtnPrimary}>
      {children}
    </Link>
  )
}

export function ShellSecondaryLink({ href, children }: { href: string; children: ReactNode }) {
  return (
    <Link href={href} className={shellBtnSecondary}>
      {children}
    </Link>
  )
}