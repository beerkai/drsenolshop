'use client'

import { useCallback, useEffect, useRef, useState } from 'react'
import { ChevronDown } from 'lucide-react'
import { Link, usePathname } from '@/i18n/navigation'
import type { SiteNavItem } from '@/lib/site-navigation'

type NavProps = {
  items: SiteNavItem[]
  className?: string
}

function NavLinkItem({
  item,
  active,
}: {
  item: SiteNavItem
  active: boolean
}) {
  return (
    <li className="shrink-0">
      <Link
        href={item.href}
        aria-current={active ? 'page' : undefined}
        lang={item.lang}
        className={
          active
            ? 'inline-block whitespace-nowrap px-1 py-2 font-body-sm text-[0.875rem] font-medium tracking-[0.02em] text-primary underline decoration-[var(--brand-color-accent)] decoration-1 underline-offset-8'
            : 'inline-block whitespace-nowrap px-1 py-2 font-body-sm text-[0.875rem] font-normal tracking-[0.02em] text-on-surface transition-colors hover:text-accent'
        }
      >
        {item.label}
      </Link>
    </li>
  )
}

function NavDropdownItem({
  item,
  active,
  isOpen,
  onOpen,
  onScheduleClose,
  onClearClose,
  onClose,
}: {
  item: SiteNavItem
  active: boolean
  isOpen: boolean
  onOpen: () => void
  onScheduleClose: () => void
  onClearClose: () => void
  onClose: () => void
}) {
  const menuId = `site-nav-${item.id}`
  const buttonRef = useRef<HTMLButtonElement>(null)

  const focusFirstItem = () => {
    window.requestAnimationFrame(() => {
      const first = document.getElementById(`${menuId}-menu`)?.querySelector<HTMLElement>('[role="menuitem"]')
      first?.focus()
    })
  }

  return (
    <li
      className="relative shrink-0"
      onMouseEnter={() => {
        onClearClose()
        onOpen()
      }}
      onMouseLeave={onScheduleClose}
      onKeyDown={(e) => {
        if (e.key === 'Escape') {
          onClose()
          buttonRef.current?.focus()
        }
        if (e.key === 'ArrowDown') {
          e.preventDefault()
          onOpen()
          focusFirstItem()
        }
      }}
    >
      <button
        ref={buttonRef}
        type="button"
        id={`${menuId}-button`}
        aria-haspopup="true"
        aria-expanded={isOpen}
        aria-controls={`${menuId}-menu`}
        lang={item.lang}
        onClick={() => (isOpen ? onClose() : onOpen())}
        className={
          active
            ? 'inline-flex items-center gap-1 whitespace-nowrap px-1 py-2 font-body-sm text-[0.875rem] font-medium tracking-[0.02em] text-primary'
            : 'inline-flex items-center gap-1 whitespace-nowrap px-1 py-2 font-body-sm text-[0.875rem] font-normal tracking-[0.02em] text-on-surface transition-colors hover:text-accent'
        }
      >
        {item.label}
        <ChevronDown
          className={`h-3.5 w-3.5 transition-transform ${isOpen ? 'rotate-180' : ''}`}
          aria-hidden
        />
      </button>
      {isOpen ? (
        <div
          id={`${menuId}-menu`}
          role="menu"
          aria-labelledby={`${menuId}-button`}
          className="absolute left-0 top-full z-[60] min-w-[12rem] rounded-brand-lg border border-[var(--brand-color-outline)] bg-[var(--brand-color-surface-elevated)] py-2 shadow-brand-floating"
          onMouseEnter={onClearClose}
          onMouseLeave={onScheduleClose}
        >
          <ul className="m-0 list-none p-0">
            {item.children!.map((child) => (
              <li key={child.href} role="none">
                <Link
                  href={child.href}
                  role="menuitem"
                  className="block px-4 py-2.5 font-body-sm text-[0.875rem] text-on-surface transition-colors hover:bg-[var(--brand-color-surface-muted)] hover:text-accent"
                  onClick={onClose}
                >
                  {child.label}
                </Link>
              </li>
            ))}
          </ul>
        </div>
      ) : null}
    </li>
  )
}

export default function Nav({ items, className = '' }: NavProps) {
  const pathname = usePathname()
  const [openId, setOpenId] = useState<string | null>(null)
  const closeTimer = useRef<ReturnType<typeof setTimeout> | null>(null)

  const clearCloseTimer = () => {
    if (closeTimer.current) {
      clearTimeout(closeTimer.current)
      closeTimer.current = null
    }
  }

  const scheduleClose = () => {
    clearCloseTimer()
    closeTimer.current = setTimeout(() => setOpenId(null), 120)
  }

  const close = useCallback(() => setOpenId(null), [])

  useEffect(() => {
    const onDocKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') close()
    }
    document.addEventListener('keydown', onDocKey)
    return () => document.removeEventListener('keydown', onDocKey)
  }, [close])

  useEffect(() => {
    close()
  }, [pathname, close])

  return (
    <nav className={className} aria-label="Ana menü">
      <ul className="m-0 flex list-none items-center gap-1 p-0 lg:gap-2 xl:gap-4">
        {items.map((item) => {
          const hasChildren = (item.children?.length ?? 0) > 0
          const active =
            pathname === item.href ||
            (item.href !== '/' && pathname.startsWith(item.href)) ||
            item.children?.some(
              (c) => pathname === c.href || pathname.startsWith(`${c.href}/`),
            )

          if (!hasChildren) {
            return <NavLinkItem key={item.id} item={item} active={!!active} />
          }

          return (
            <NavDropdownItem
              key={item.id}
              item={item}
              active={!!active}
              isOpen={openId === item.id}
              onOpen={() => setOpenId(item.id)}
              onScheduleClose={scheduleClose}
              onClearClose={clearCloseTimer}
              onClose={close}
            />
          )
        })}
      </ul>
    </nav>
  )
}