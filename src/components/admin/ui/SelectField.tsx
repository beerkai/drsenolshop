'use client'

import { forwardRef, useEffect, useId, useRef, useState } from 'react'
import { FloatingPortal } from './FloatingPortal'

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
  allowEmpty?: boolean
  variant?: 'admin' | 'editorial'
}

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
    variant = 'admin',
  },
  ref
) {
  const [open, setOpen] = useState(false)
  const [activeIndex, setActiveIndex] = useState(-1)
  const rootRef = useRef<HTMLDivElement | null>(null)
  const triggerRef = useRef<HTMLButtonElement | null>(null)
  const portalRef = useRef<HTMLDivElement | null>(null)
  const listId = useId()
  const selected = options.find((o) => o.value === value)
  const prefix = variant === 'editorial' ? 'ed-native-select' : 'pn-native-select'

  const menuOptions = allowEmpty
    ? [{ value: '', label: placeholder }, ...options]
    : options

  useEffect(() => {
    const root = rootRef.current
    if (!root) return
    if (typeof ref === 'function') ref(root)
    else if (ref) ref.current = root
  }, [ref])

  useEffect(() => {
    if (!open) return
    const idx = menuOptions.findIndex((o) => o.value === value)
    setActiveIndex(idx >= 0 ? idx : 0)
    function contains(node: Node) {
      return rootRef.current?.contains(node) || portalRef.current?.contains(node)
    }
    function onDoc(e: MouseEvent) {
      if (!contains(e.target as Node)) setOpen(false)
    }
    function onKey(e: KeyboardEvent) {
      if (e.key === 'Escape') {
        e.stopPropagation()
        setOpen(false)
      }
    }
    document.addEventListener('mousedown', onDoc)
    document.addEventListener('keydown', onKey, true)
    return () => {
      document.removeEventListener('mousedown', onDoc)
      document.removeEventListener('keydown', onKey, true)
    }
  }, [open, menuOptions, value])

  function pick(next: string) {
    onChange(next)
    setOpen(false)
    triggerRef.current?.focus()
  }

  function onMenuKeyDown(e: React.KeyboardEvent) {
    e.stopPropagation()
    if (!open) return
    if (e.key === 'ArrowDown') {
      e.preventDefault()
      setActiveIndex((i) => Math.min(menuOptions.length - 1, i + 1))
      return
    }
    if (e.key === 'ArrowUp') {
      e.preventDefault()
      setActiveIndex((i) => Math.max(0, i - 1))
      return
    }
    if (e.key === 'Enter' || e.key === ' ') {
      e.preventDefault()
      const item = menuOptions[activeIndex]
      if (item) pick(item.value)
    }
  }

  return (
    <div
      ref={rootRef}
      className={[
        prefix,
        size === 'sm' ? `${prefix}--sm` : '',
        open ? `${prefix}--open` : '',
        disabled ? `${prefix}--disabled` : '',
        className ?? '',
      ]
        .filter(Boolean)
        .join(' ')}
    >
      <button
        ref={triggerRef}
        type="button"
        id={id}
        className={`${prefix}__trigger`}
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
        <span
          className={[`${prefix}__value`, !selected && value === '' ? 'is-placeholder' : ''].filter(Boolean).join(' ')}
        >
          {selected?.label ?? (value ? value : placeholder)}
        </span>
        <span className={`${prefix}__chevron`} aria-hidden />
      </button>
      <FloatingPortal
        open={open}
        anchorRef={triggerRef}
        panelRef={portalRef}
        estimatedHeight={Math.min(320, menuOptions.length * 40 + 16)}
        minWidth={200}
        maxWidth={360}
        className={variant === 'editorial' ? 'ed-floating-layer' : undefined}
      >
        <ul
          id={listId}
          role="listbox"
          className={[`${prefix}__menu`, `${prefix}__menu--floating`].join(' ')}
          aria-label={ariaLabel ?? placeholder}
          onKeyDown={onMenuKeyDown}
          tabIndex={-1}
        >
          {menuOptions.map((o, i) => (
            <li key={`${o.value || 'empty'}-${i}`} role="presentation">
              <button
                type="button"
                role="option"
                aria-selected={o.value === value}
                className={[
                  `${prefix}__option`,
                  o.value === value ? 'is-active' : '',
                  i === activeIndex ? 'is-focused' : '',
                ]
                  .filter(Boolean)
                  .join(' ')}
                onClick={() => pick(o.value)}
                onMouseEnter={() => setActiveIndex(i)}
              >
                {o.label}
              </button>
            </li>
          ))}
        </ul>
      </FloatingPortal>
    </div>
  )
})