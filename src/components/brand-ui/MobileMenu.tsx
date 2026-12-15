'use client'

import { useEffect, useRef, useState, type MutableRefObject } from 'react'
import { ChevronDown, X } from 'lucide-react'
import { Link, usePathname } from '@/i18n/navigation'
import { useFocusTrap } from '@/lib/focus-trap'
import type { SiteNavItem } from '@/lib/site-navigation'

type MobileMenuProps = {
  open: boolean
  onClose: () => void
  items: SiteNavItem[]
  id: string
  honeyViewAllLabel?: string
}

export default function MobileMenu({
  open,
  onClose,
  items,
  id,
  honeyViewAllLabel = 'Tüm ballar',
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
        <div className="flex h-14 shrink-0 items-center justify-end border-b border-[var(--brand-color-outline)] px-4">
          <button
            type="button"
            onClick={onClose}
            className="flex h-10 w-10 items-center justify-center rounded-full text-on-surface-variant transition-colors hover:text-on-surface"
            aria-label="Menüyü kapat"
          >
            <X className="h-5 w-5" strokeWidth={1.5} />
          </button>
        </div>

        <nav className="flex-1 overflow-y-auto px-4 py-4" aria-label="Mobil ana menü">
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
                      className="block rounded-brand-lg px-3 py-3 font-nav-caps text-[0.9375rem] uppercase tracking-[0.1em] text-on-surface"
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
                    className="flex w-full items-center justify-between px-3 py-3 font-nav-caps text-[0.9375rem] uppercase tracking-[0.1em] text-on-surface"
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
                      <li>
                        <Link
                          href={item.href}
                          className="block px-4 py-2.5 text-[0.875rem] text-on-surface-variant"
                          onClick={onClose}
                        >
                          {honeyViewAllLabel}
                        </Link>
                      </li>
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
        </nav>
      </div>
    </div>
  )
}