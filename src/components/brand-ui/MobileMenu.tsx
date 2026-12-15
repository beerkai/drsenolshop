'use client'

import { useEffect, useRef, useState, type MutableRefObject } from 'react'
import { ChevronDown, X } from 'lucide-react'
import { Link, usePathname } from '@/i18n/navigation'
import { useFocusTrap } from '@/lib/focus-trap'
import SignatureMark from '@/components/brand-ui/SignatureMark'
import { HOME_LINK_LABEL } from '@/lib/home-hero'
import type { SiteNavItem } from '@/lib/site-navigation'

type MobileMenuProps = {
  open: boolean
  onClose: () => void
  items: SiteNavItem[]
  id: string
  accountLabel: string
  trackingLabel: string
}

export default function MobileMenu({
  open,
  onClose,
  items,
  id,
  accountLabel,
  trackingLabel,
}: MobileMenuProps) {
  const panelRef = useRef<HTMLDivElement>(null)
  const onCloseRef = useRef(onClose) as MutableRefObject<() => void>
  onCloseRef.current = onClose
  const pathname = usePathname()
  const [expandedId, setExpandedId] = useState<string | null>(null)

  useFocusTrap(panelRef, open, () => onCloseRef.current())

  useEffect(() => {
    if (!open) return
    const prev = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    return () => {
      document.body.style.overflow = prev
    }
  }, [open])

  useEffect(() => {
    onCloseRef.current()
    setExpandedId(null)
  }, [pathname])

  if (!open) return null

  return (
    <div className="fixed inset-0 z-[60] lg:hidden" role="presentation">
      <button
        type="button"
        className="absolute inset-0 bg-[var(--color-overlay-dim,rgba(20,20,20,0.35))]"
        aria-label="Menüyü kapat"
        onClick={onClose}
      />
      <div
        ref={panelRef}
        id={id}
        role="dialog"
        aria-modal="true"
        aria-label="Mobil menü"
        className="absolute left-0 top-0 flex h-full w-[min(100%,20rem)] flex-col border-r border-[var(--brand-color-outline)] bg-[var(--brand-color-surface)] shadow-brand-floating"
      >
        <div className="flex h-[63px] shrink-0 items-center justify-between border-b border-[#deddd1] px-4">
          <Link href="/" className="storefront-logo-link" aria-label={HOME_LINK_LABEL} onClick={onClose}>
            <SignatureMark tone="forest" />
          </Link>
          <button
            type="button"
            onClick={onClose}
            className="storefront-tool"
            aria-label="Menüyü kapat"
          >
            <X className="h-5 w-5" strokeWidth={1.55} />
          </button>
        </div>

        <nav className="flex flex-1 flex-col overflow-y-auto px-3 py-3" aria-label="Mobil ana menü">
          <ul className="m-0 list-none space-y-1 p-0">
            {items.map((item) => {
              const hasChildren = (item.children?.length ?? 0) > 0
              const expanded = expandedId === item.id

              if (!hasChildren) {
                return (
                  <li key={item.id}>
                    <Link
                      href={item.href}
                      lang={item.lang}
                      className="storefront-drawer-link"
                      onClick={onClose}
                    >
                      {item.label}
                    </Link>
                  </li>
                )
              }

              return (
                <li key={item.id} className="rounded-brand-lg border border-[var(--brand-color-outline)]">
                  <button
                    type="button"
                    className="storefront-drawer-link flex w-full items-center justify-between"
                    aria-expanded={expanded}
                    onClick={() => setExpandedId((cur) => (cur === item.id ? null : item.id))}
                  >
                    {item.label}
                    <ChevronDown
                      className={`h-4 w-4 transition-transform ${expanded ? 'rotate-180' : ''}`}
                      aria-hidden
                    />
                  </button>
                  {expanded ? (
                    <ul className="m-0 list-none border-t border-[var(--brand-color-outline)] p-0 pb-2">
                      {item.children!.map((child) => (
                        <li key={child.href}>
                          <Link
                            href={child.href}
                            className="block px-4 py-2.5 text-[0.875rem] text-on-surface"
                            onClick={onClose}
                          >
                            {child.label}
                          </Link>
                        </li>
                      ))}
                    </ul>
                  ) : null}
                </li>
              )
            })}
          </ul>
          <div className="storefront-drawer-foot">
            <Link href="/hesabim" className="storefront-drawer-link" onClick={onClose}>
              {accountLabel}
            </Link>
            <Link href="/siparis-takibi" className="storefront-drawer-link" onClick={onClose}>
              {trackingLabel}
            </Link>
          </div>
        </nav>
      </div>
    </div>
  )
}