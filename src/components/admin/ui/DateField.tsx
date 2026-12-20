'use client'

import {
  forwardRef,
  useCallback,
  useEffect,
  useId,
  useImperativeHandle,
  useRef,
  useState,
} from 'react'
import { DateCalendar } from './DateCalendar'
import { FloatingPortal } from './FloatingPortal'

export function formatDateKeyDisplay(dateKey: string): string {
  if (!dateKey || !/^\d{4}-\d{2}-\d{2}$/.test(dateKey)) return ''
  const [y, m, d] = dateKey.split('-')
  return `${d}.${m}.${y}`
}

export interface DateFieldProps {
  id?: string
  value: string
  onChange: (value: string) => void
  min?: string
  max?: string
  disabled?: boolean
  className?: string
  size?: 'sm' | 'md'
  'aria-label'?: string
}

export type DateFieldHandle = {
  focus: () => void
  open: () => void
}

export const DateField = forwardRef<DateFieldHandle, DateFieldProps>(function DateField(
  { id, value, onChange, min, max, disabled, className, size = 'md', 'aria-label': ariaLabel },
  ref
) {
  const [open, setOpen] = useState(false)
  const rootRef = useRef<HTMLDivElement>(null)
  const triggerRef = useRef<HTMLButtonElement>(null)
  const portalRef = useRef<HTMLDivElement>(null)
  const popoverId = useId()

  const display = formatDateKeyDisplay(value)

  const close = useCallback(() => setOpen(false), [])

  useImperativeHandle(ref, () => ({
    focus: () => triggerRef.current?.focus(),
    open: () => {
      if (!disabled) setOpen(true)
    },
  }))

  useEffect(() => {
    if (!open) return
    function contains(node: Node) {
      return rootRef.current?.contains(node) || portalRef.current?.contains(node)
    }
    function onDoc(e: MouseEvent) {
      if (!contains(e.target as Node)) close()
    }
    function onKey(e: KeyboardEvent) {
      if (e.key === 'Escape') {
        e.stopPropagation()
        close()
      }
    }
    document.addEventListener('mousedown', onDoc)
    document.addEventListener('keydown', onKey, true)
    return () => {
      document.removeEventListener('mousedown', onDoc)
      document.removeEventListener('keydown', onKey, true)
    }
  }, [open, close])

  function pick(next: string) {
    onChange(next)
    close()
    triggerRef.current?.focus()
  }

  return (
    <div
      ref={rootRef}
      className={[
        'pn-date-field',
        size === 'sm' ? 'pn-date-field--sm' : '',
        disabled ? 'pn-date-field--disabled' : '',
        open ? 'pn-date-field--open' : '',
        className ?? '',
      ]
        .filter(Boolean)
        .join(' ')}
    >
      <button
        ref={triggerRef}
        id={id}
        type="button"
        className="pn-date-field__face pn-date-field__trigger"
        disabled={disabled}
        aria-label={ariaLabel ?? 'Tarih seçin'}
        aria-expanded={open}
        aria-haspopup="dialog"
        aria-controls={open ? popoverId : undefined}
        onClick={() => !disabled && setOpen((v) => !v)}
        onKeyDown={(e) => {
          if (disabled) return
          if (e.key === 'ArrowDown' || e.key === 'Enter' || e.key === ' ') {
            e.preventDefault()
            setOpen(true)
          }
        }}
      >
        <span className="pn-date-field__value">{display || '—'}</span>
        <span className="pn-date-field__icon" aria-hidden>
          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75">
            <rect x="3" y="4" width="18" height="18" rx="2" />
            <path d="M16 2v4M8 2v4M3 10h18" />
          </svg>
        </span>
      </button>
      <FloatingPortal
        open={open}
        anchorRef={triggerRef}
        panelRef={portalRef}
        estimatedHeight={380}
        minWidth={280}
        maxWidth={320}
        sheetBelowVp={520}
        className="pn-date-popover pn-date-popover--floating"
      >
        <div id={popoverId} role="presentation" onKeyDown={(e) => e.stopPropagation()}>
          <DateCalendar value={value} min={min} max={max} onSelect={pick} onCancel={close} />
        </div>
      </FloatingPortal>
    </div>
  )
})