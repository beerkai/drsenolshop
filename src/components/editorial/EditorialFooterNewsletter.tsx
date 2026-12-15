'use client'

export default function EditorialFooterNewsletter({
  placeholder,
  submitLabel,
  onDark = false,
}: {
  placeholder: string
  submitLabel: string
  /** Koyu footer zemini: metin krem, kenarlık soluk. */
  onDark?: boolean
}) {
  return (
    <form
      className={`flex items-center border-b pb-1 ${onDark ? 'border-[var(--brand-color-footer-muted)]' : 'border-on-surface'}`}
      onSubmit={(e) => e.preventDefault()}
    >
      <input
        type="email"
        placeholder={placeholder}
        className={`w-full bg-transparent font-body-sm text-body-sm focus:outline-none ${
          onDark
            ? 'text-[var(--brand-color-footer-text)] placeholder:text-[var(--brand-color-footer-muted)]'
            : 'text-on-surface placeholder:text-outline'
        }`}
      />
      <button
        type="submit"
        className={`pl-2 font-nav-caps text-nav-caps uppercase tracking-widest transition-colors ${
          onDark
            ? 'text-[var(--brand-color-footer-text)] hover:text-[var(--brand-color-footer-accent)]'
            : 'text-on-surface hover:text-honey-amber'
        }`}
      >
        {submitLabel}
      </button>
    </form>
  )
}
