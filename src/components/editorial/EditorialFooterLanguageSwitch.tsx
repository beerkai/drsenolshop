'use client'

import { useLocale } from 'next-intl'
import { Link, usePathname } from '@/i18n/navigation'
import { isEnglishStorefrontHidden } from '@/lib/i18n/english-storefront'

export default function EditorialFooterLanguageSwitch({ onDark = false }: { onDark?: boolean }) {
  const locale = useLocale()
  const pathname = usePathname()
  const isEn = locale === 'en'
  const hideEn = isEnglishStorefrontHidden()
  const activeClass = onDark
    ? 'font-semibold text-[var(--brand-color-footer-text)] underline decoration-1 underline-offset-4'
    : 'font-semibold text-on-surface underline decoration-1 underline-offset-4'
  const inactiveClass = onDark
    ? 'text-[var(--brand-color-footer-muted)] transition-colors hover:text-[var(--brand-color-footer-text)]'
    : 'transition-colors hover:text-on-surface'

  return (
    <div
      className={`flex items-center gap-space-xs font-label-spec text-label-spec ${
        onDark ? 'text-[var(--brand-color-footer-muted)]' : 'text-on-surface-variant'
      }`}
    >
      <Link
        href={pathname}
        locale="tr"
        lang="tr"
        aria-current={!isEn ? 'true' : undefined}
        className={!isEn ? activeClass : inactiveClass}
      >
        TR
      </Link>
      {hideEn ? null : (
        <>
          <span className={onDark ? 'text-[var(--brand-color-footer-muted)]' : 'text-outline-variant'}>/</span>
          <Link
            href={pathname}
            locale="en"
            lang="en"
            aria-current={isEn ? 'true' : undefined}
            className={isEn ? activeClass : inactiveClass}
          >
            EN
          </Link>
        </>
      )}
    </div>
  )
}
