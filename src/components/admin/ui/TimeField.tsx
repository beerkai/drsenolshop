'use client'

import { HOUR_OPTIONS, MINUTE_OPTIONS, joinTimeHm, parseTimeHm } from '@/lib/time-options'
import { SelectField } from './SelectField'

export interface TimeFieldProps {
  value: string
  onChange: (value: string) => void
  disabled?: boolean
  size?: 'sm' | 'md'
  'aria-label'?: string
  className?: string
}

/** HH:mm — uygulama tarzı saat/dakika seçicileri (seri giriş vb.) */
export function TimeField({
  value,
  onChange,
  disabled,
  size = 'sm',
  'aria-label': ariaLabel,
  className,
}: TimeFieldProps) {
  const { hour, minute } = parseTimeHm(value)

  function patch(next: Partial<{ hour: string; minute: string }>) {
    const h = next.hour !== undefined ? next.hour : hour
    const m = next.minute !== undefined ? next.minute : minute
    if (!h && !m) {
      onChange('')
      return
    }
    onChange(joinTimeHm(h, m))
  }

  return (
    <div className={['pn-time-field', className ?? ''].filter(Boolean).join(' ')} aria-label={ariaLabel}>
      <SelectField
        size={size}
        value={hour}
        placeholder="Saat"
        disabled={disabled}
        aria-label="Saat"
        options={HOUR_OPTIONS}
        onChange={(h) => patch({ hour: h })}
      />
      <span className="pn-time-field__sep" aria-hidden>
        :
      </span>
      <SelectField
        size={size}
        value={minute}
        placeholder="Dk"
        disabled={disabled}
        aria-label="Dakika"
        options={MINUTE_OPTIONS}
        onChange={(m) => patch({ minute: m })}
      />
    </div>
  )
}