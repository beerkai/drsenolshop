'use client'

import { Minus, Plus } from 'lucide-react'

type QuantityStepperProps = {
  value: number
  min?: number
  max?: number
  onChange: (value: number) => void
  className?: string
}

export default function QuantityStepper({
  value,
  min = 1,
  max = 99,
  onChange,
  className = '',
}: QuantityStepperProps) {
  const dec = () => onChange(Math.max(min, value - 1))
  const inc = () => onChange(Math.min(max, value + 1))

  return (
    <div
      className={`inline-flex items-center rounded-full border border-[var(--brand-color-outline)] bg-surface px-1 ${className}`}
    >
      <button
        type="button"
        aria-label="Azalt"
        onClick={dec}
        disabled={value <= min}
        className="flex h-10 w-10 items-center justify-center text-on-surface disabled:opacity-40"
      >
        <Minus className="h-4 w-4" strokeWidth={1.75} />
      </button>
      <span className="min-w-[2rem] text-center font-headline-sm text-body-md font-medium tabular-nums text-on-surface">
        {value}
      </span>
      <button
        type="button"
        aria-label="Artır"
        onClick={inc}
        disabled={value >= max}
        className="flex h-10 w-10 items-center justify-center text-on-surface disabled:opacity-40"
      >
        <Plus className="h-4 w-4" strokeWidth={1.75} />
      </button>
    </div>
  )
}