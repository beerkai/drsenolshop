'use client'

import { forwardRef, useEffect, useId, useRef, useState } from 'react'

export type SelectFieldOption = { value: string; label: string }

export interface SelectFieldProps {
  id?: string
  value: string
  onChange: (value: string) => void
  options: SelectFieldOption[]
  placeholder?: string
  disabled?: boolean
  className?: string
  size?: 'sm' | 'md'
  'aria-label'?: string
  /** Boş değer satırını menüde göster (varsayılan: true) */
  allowEmpty?: boolean
}

/** Uygulama tasarımına uygun açılır seçici (masaüstü / Mac / iPhone tutarlı). */
export const SelectField = forwardRef<HTMLDivElement, SelectFieldProps>(function SelectField(
  {
    id,
    value,
    onChange,
    options,
    placeholder = 'Seçiniz',
    disabled,
    className,
    size = 'md',
    'aria-label': ariaLabel,
    allowEmpty = true,
  },
  ref
) {
  const [open, setOpen] = useState(false)
  const rootRef = useRef<HTMLDivElement | null>(null)
  const listId = useId()
  const selected = options.find((o) => o.value === value)

  useEffect(() => {
    const root = rootRef.current
    if (!root) return
    if (typeof ref === 'function') ref(root)
    else if (ref) ref.current = root
  }, [ref])

  useEffect(() => {
    if (!open) return
    function onDoc(e: MouseEvent) {
      if (!rootRef.current?.contains(e.target as Node)) setOpen(false)
    }
    function onKey(e: KeyboardEvent) {
      if (e.key === 'Escape') setOpen(false)
    }
    document.addEventListener('mousedown', onDoc)
    document.addEventListener('keydown', onKey)
    return () => {
      document.removeEventListener('mousedown', onDoc)
      document.removeEventListener('keydown', onKey)
    }
  }, [open])

  function pick(next: string) {
    onChange(next)
    setOpen(false)
  }

  return (
    <div
      ref={rootRef}
      className={[
        'pn-native-select',
        size === 'sm' ? 'pn-native-select--sm' : '',
        open ? 'pn-native-select--open' : '',
        disabled ? 'pn-native-select--disabled' : '',
        className ?? '',
      ]
        .filter(Boolean)
        .join(' ')}
    >
      <button
        type="button"
        id={id}
        className="pn-native-select__trigger"
        aria-haspopup="listbox"
        aria-expanded={open}
        aria-controls={listId}
        aria-label={ariaLabel}
        disabled={disabled}
        onClick={() => setOpen((v) => !v)}
        onKeyDown={(e) => {
          if (disabled) return
          if (e.key === 'ArrowDown' || e.key === 'Enter' || e.key === ' ') {
            e.preventDefault()
            setOpen(true)
          }
        }}
      >
        <span className={['pn-native-select__value', !selected && value === '' ? 'is-placeholder' : ''].filter(Boolean).join(' ')}>
          {selected?.label ?? (value ? value : placeholder)}
        </span>
        <span className="pn-native-select__chevron" aria-hidden />
      </button>
      {open && (
        <ul id={listId} role="listbox" className="pn-native-select__menu" aria-label={ariaLabel ?? placeholder}>
          {allowEmpty && (
            <li role="presentation">
              <button
                type="button"
                role="option"
                aria-selected={value === ''}
                className="pn-native-select__option"
                onClick={() => pick('')}
              >
                {placeholder}
              </button>
            </li>
          )}
          {options.map((o) => (
            <li key={o.value} role="presentation">
              <button
                type="button"
                role="option"
                aria-selected={o.value === value}
                className={['pn-native-select__option', o.value === value ? 'is-active' : ''].filter(Boolean).join(' ')}
                onClick={() => pick(o.value)}
              >
                {o.label}
              </button>
            </li>
          ))}
        </ul>
      )}
    </div>
  )
})