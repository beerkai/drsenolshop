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

/** Uygulama tasarımında tarih alanı + özel takvim paneli (tarayıcı picker yok). */
export const DateField = forwardRef<DateFieldHandle, DateFieldProps>(function DateField(
  { id, value, onChange, min, max, disabled, className, size = 'md', 'aria-label': ariaLabel },
  ref
) {
  const [open, setOpen] = useState(false)
  const rootRef = useRef<HTMLDivElement>(null)
  const triggerRef = useRef<HTMLButtonElement>(null)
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
    function onDoc(e: MouseEvent) {
      if (!rootRef.current?.contains(e.target as Node)) close()
    }
    function onKey(e: KeyboardEvent) {
      if (e.key === 'Escape') close()
    }
    document.addEventListener('mousedown', onDoc)
    document.addEventListener('keydown', onKey)
    return () => {
      document.removeEventListener('mousedown', onDoc)
      document.removeEventListener('keydown', onKey)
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
      {open && (
        <div id={popoverId} className="pn-date-popover" role="presentation" onKeyDown={(e) => e.stopPropagation()}>
          <DateCalendar value={value} min={min} max={max} onSelect={pick} onCancel={close} />
        </div>
      )}
    </div>
  )
})