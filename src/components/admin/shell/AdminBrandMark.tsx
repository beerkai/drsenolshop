type AdminBrandMarkSize = 'default' | 'compact' | 'login'

const SIZE_CLASS: Record<AdminBrandMarkSize, string | undefined> = {
  default: undefined,
  compact: 'pn-brand-mark--compact',
  login: 'pn-brand-mark--login',
}

/** Honey-gold rozet içinde Dr. Şenol vektör logosu (CSS mask, tema rengi --ad-mark-fg). */
export function AdminBrandMark({ size = 'default' }: { size?: AdminBrandMarkSize }) {
  const extra = SIZE_CLASS[size]
  return (
    <span
      className={['pn-brand-mark', extra].filter(Boolean).join(' ')}
      role="img"
      aria-label="Dr. Şenol Shop"
    >
      <span className="pn-brand-mark-logo" aria-hidden />
    </span>
  )
}