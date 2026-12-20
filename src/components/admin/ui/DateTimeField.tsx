'use client'

import { useMemo } from 'react'
import { DateField } from './DateField'
import { SelectField } from './SelectField'

const LOCAL_RE = /^(\d{4}-\d{2}-\d{2})T(\d{2}):(\d{2})$/

function splitLocal(value: string): { date: string; hour: string; minute: string } {
  const m = LOCAL_RE.exec(value.trim())
  if (!m) return { date: '', hour: '00', minute: '00' }
  return { date: m[1], hour: m[2], minute: m[3] }
}

function joinLocal(date: string, hour: string, minute: string): string {
  if (!date) return ''
  return `${date}T${hour}:${minute}`
}

const HOURS = Array.from({ length: 24 }, (_, h) => ({
  value: String(h).padStart(2, '0'),
  label: String(h).padStart(2, '0'),
}))

const MINUTES = Array.from({ length: 60 }, (_, m) => ({
  value: String(m).padStart(2, '0'),
  label: String(m).padStart(2, '0'),
}))

export interface DateTimeFieldProps {
  id?: string
  value: string
  onChange: (localValue: string) => void
  disabled?: boolean
  size?: 'sm' | 'md'
  'aria-label'?: string
  dateMin?: string
  dateMax?: string
  /** Saat seçimini gizle (yalnızca gün) */
  dateOnly?: boolean
}

/** İstanbul datetime-local formatı: YYYY-MM-DDTHH:mm */
export function DateTimeField({
  value,
  onChange,
  disabled,
  size = 'md',
  'aria-label': ariaLabel,
  dateMin,
  dateMax,
  dateOnly,
}: DateTimeFieldProps) {
  const parts = useMemo(() => splitLocal(value), [value])

  function patch(next: Partial<{ date: string; hour: string; minute: string }>) {
    const date = next.date ?? parts.date
    const hour = next.hour ?? parts.hour
    const minute = next.minute ?? parts.minute
    if (!date) {
      onChange('')
      return
    }
    onChange(joinLocal(date, hour, minute))
  }

  return (
    <div className="pn-datetime-field">
      <div className="pn-datetime-field__date">
        <DateField
          size={size}
          value={parts.date}
          min={dateMin}
          max={dateMax}
          disabled={disabled}
          aria-label={ariaLabel ?? 'Tarih ve saat'}
          onChange={(d) => patch({ date: d })}
        />
      </div>
      {!dateOnly && (
        <div className="pn-datetime-field__time" aria-label="Saat">
          <SelectField
            size="sm"
            value={parts.hour}
            allowEmpty={false}
            disabled={disabled || !parts.date}
            aria-label="Saat"
            options={HOURS}
            onChange={(h) => patch({ hour: h })}
          />
          <span className="pn-mono" style={{ color: 'var(--ad-fg-muted)' }}>
            :
          </span>
          <SelectField
            size="sm"
            value={parts.minute}
            allowEmpty={false}
            disabled={disabled || !parts.date}
            aria-label="Dakika"
            options={MINUTES}
            onChange={(m) => patch({ minute: m })}
          />
        </div>
      )}
    </div>
  )
}