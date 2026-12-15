'use client'

import { Check } from 'lucide-react'
import type { SizeChipOption } from './types'

type SizeChipsProps = {
  options: SizeChipOption[]
  value: string
  onChange: (id: string) => void
  name?: string
  className?: string
}

export default function SizeChips({
  options,
  value,
  onChange,
  name = 'size',
  className = '',
}: SizeChipsProps) {
  return (
    <div className={`flex flex-wrap gap-2 ${className}`} role="radiogroup" aria-label={name}>
      {options.map((opt) => {
        const selected = opt.id === value
        return (
          <button
            key={opt.id}
            type="button"
            role="radio"
            aria-checked={selected}
            disabled={opt.disabled}
            onClick={() => onChange(opt.id)}
            className={`inline-flex min-h-11 items-center gap-2 rounded-lg border px-4 py-2.5 font-body-md text-body-md transition-colors duration-[var(--brand-duration-fast)] ${
              opt.disabled
                ? 'cursor-not-allowed border-[var(--brand-color-outline)] bg-surface text-on-surface-variant opacity-40'
                : selected
                  ? 'border-brand-strong bg-surface-container-low text-on-surface'
                  : 'border-[var(--brand-color-outline)] bg-surface text-on-surface-variant hover:border-[var(--brand-color-outline-strong)]'
            }`}
          >
            {selected ? <Check className="h-4 w-4 shrink-0" strokeWidth={2} aria-hidden /> : null}
            {opt.label}
          </button>
        )
      })}
    </div>
  )
}