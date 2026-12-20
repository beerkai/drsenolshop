'use client'

import { forwardRef, useCallback, useRef } from 'react'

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

/** Görünüm uygulama tasarımında; tıklanınca platformun yerel tarih seçicisi açılır. */
export const DateField = forwardRef<HTMLInputElement, DateFieldProps>(function DateField(
  { id, value, onChange, min, max, disabled, className, size = 'md', 'aria-label': ariaLabel },
  ref
) {
  const innerRef = useRef<HTMLInputElement | null>(null)

  const setRefs = useCallback(
    (el: HTMLInputElement | null) => {
      innerRef.current = el
      if (typeof ref === 'function') ref(el)
      else if (ref) ref.current = el
    },
    [ref]
  )

  const display = formatDateKeyDisplay(value)

  function openPicker() {
    if (disabled) return
    const el = innerRef.current
    if (!el) return
    el.focus()
    try {
      el.showPicker?.()
    } catch {
      el.click()
    }
  }

  return (
    <div
      className={[
        'pn-date-field',
        size === 'sm' ? 'pn-date-field--sm' : '',
        disabled ? 'pn-date-field--disabled' : '',
        className ?? '',
      ]
        .filter(Boolean)
        .join(' ')}
    >
      <button
        type="button"
        className="pn-date-field__face"
        onClick={openPicker}
        disabled={disabled}
        tabIndex={-1}
        aria-hidden
      >
        <span className="pn-date-field__value">{display || '—'}</span>
        <span className="pn-date-field__icon" aria-hidden>
          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75">
            <rect x="3" y="4" width="18" height="18" rx="2" />
            <path d="M16 2v4M8 2v4M3 10h18" />
          </svg>
        </span>
      </button>
      <input
        ref={setRefs}
        id={id}
        type="date"
        className="pn-date-field__input"
        value={value}
        min={min}
        max={max}
        disabled={disabled}
        aria-label={ariaLabel ?? 'Tarih seçin'}
        onChange={(e) => onChange(e.target.value)}
      />
    </div>
  )
})