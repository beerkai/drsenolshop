import type { BrandButtonVariant } from './types'

type ButtonProps = {
  variant?: BrandButtonVariant
  children: React.ReactNode
  className?: string
  type?: 'button' | 'submit'
  disabled?: boolean
  href?: string
  trailingIcon?: React.ReactNode
  onClick?: () => void
}

const base =
  'inline-flex items-center justify-center gap-2 font-headline-sm text-headline-sm transition-[background-color,color,opacity] duration-[var(--brand-duration-normal)] ease-[var(--brand-ease-out)] focus-visible:outline focus-visible:outline-1 focus-visible:outline-offset-2 focus-visible:outline-[var(--brand-color-accent)] disabled:opacity-50'

const variants: Record<BrandButtonVariant, string> = {
  primary:
    'radius-brand-pill bg-primary px-6 py-3.5 text-on-primary hover:bg-[var(--brand-color-primary-hover)]',
  secondary:
    'radius-brand-pill border border-brand-strong bg-surface px-6 py-3.5 text-primary hover:bg-surface-container-low',
  link: 'px-0 py-1 text-primary underline decoration-[var(--brand-color-outline)] underline-offset-4 hover:decoration-[var(--brand-color-primary)]',
}

export default function Button({
  variant = 'primary',
  children,
  className = '',
  type = 'button',
  disabled,
  href,
  trailingIcon,
  onClick,
}: ButtonProps) {
  const classes = `${base} ${variants[variant]} ${className}`

  if (href) {
    return (
      <a href={href} className={classes}>
        {children}
        {trailingIcon}
      </a>
    )
  }

  return (
    <button type={type} className={classes} disabled={disabled} onClick={onClick}>
      {children}
      {trailingIcon}
    </button>
  )
}