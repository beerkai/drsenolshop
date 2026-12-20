'use client'

import { useEffect, useMemo, useRef, useState } from 'react'
import {
  WEEKDAYS_TR,
  isDateKeyInRange,
  monthGrid,
  monthTitleTR,
  parseDateKey,
  shiftMonth,
  toDateKey,
} from '@/lib/calendar-grid'
import { shiftDateKey, todayKeyTR } from '@/lib/datetime'

export interface DateCalendarProps {
  value: string
  onSelect: (dateKey: string) => void
  min?: string
  max?: string
  /** Klavye Escape */
  onCancel?: () => void
}

export function DateCalendar({ value, onSelect, min, max, onCancel }: DateCalendarProps) {
  const initial = parseDateKey(value) ?? parseDateKey(todayKeyTR()) ?? { year: 2026, month: 1, day: 1 }
  const [view, setView] = useState({ year: initial.year, month: initial.month })
  const [focusKey, setFocusKey] = useState(value || todayKeyTR())
  const gridRef = useRef<HTMLDivElement>(null)

  const cells = useMemo(() => monthGrid(view.year, view.month), [view.year, view.month])

  useEffect(() => {
    gridRef.current?.focus()
  }, [])

  function moveFocus(deltaDays: number) {
    let key = focusKey
    const parsed = parseDateKey(key)
    if (!parsed) return
    const base = toDateKey(parsed.year, parsed.month, parsed.day)
    key = shiftDateKey(base, deltaDays)
    if (!isDateKeyInRange(key, min, max)) return
    setFocusKey(key)
    const p = parseDateKey(key)
    if (p) setView({ year: p.year, month: p.month })
  }

  function onKeyDown(e: React.KeyboardEvent) {
    e.stopPropagation()
    if (e.key === 'Escape') {
      e.preventDefault()
      onCancel?.()
      return
    }
    if (e.key === 'ArrowLeft') {
      e.preventDefault()
      moveFocus(-1)
      return
    }
    if (e.key === 'ArrowRight') {
      e.preventDefault()
      moveFocus(1)
      return
    }
    if (e.key === 'ArrowUp') {
      e.preventDefault()
      moveFocus(-7)
      return
    }
    if (e.key === 'ArrowDown') {
      e.preventDefault()
      moveFocus(7)
      return
    }
    if (e.key === 'Enter' || e.key === ' ') {
      e.preventDefault()
      if (isDateKeyInRange(focusKey, min, max)) onSelect(focusKey)
    }
  }

  return (
    <div className="pn-date-calendar" role="dialog" aria-label="Tarih seçin" onKeyDown={onKeyDown}>
      <div className="pn-date-calendar__head">
        <button
          type="button"
          className="pn-date-calendar__nav"
          aria-label="Önceki ay"
          onClick={() => setView((v) => shiftMonth(v.year, v.month, -1))}
        >
          ‹
        </button>
        <p className="pn-date-calendar__title">{monthTitleTR(view.year, view.month)}</p>
        <button
          type="button"
          className="pn-date-calendar__nav"
          aria-label="Sonraki ay"
          onClick={() => setView((v) => shiftMonth(v.year, v.month, 1))}
        >
          ›
        </button>
      </div>
      <div className="pn-date-calendar__weekdays" aria-hidden>
        {WEEKDAYS_TR.map((d) => (
          <span key={d} className="pn-date-calendar__weekday">
            {d}
          </span>
        ))}
      </div>
      <div ref={gridRef} className="pn-date-calendar__grid" tabIndex={-1}>
        {cells.map((key, i) => {
          if (!key) {
            return <span key={`e-${i}`} className="pn-date-calendar__cell pn-date-calendar__cell--empty" />
          }
          const disabled = !isDateKeyInRange(key, min, max)
          const selected = key === value
          const focused = key === focusKey
          const today = key === todayKeyTR()
          return (
            <button
              key={key}
              type="button"
              disabled={disabled}
              className={[
                'pn-date-calendar__cell',
                'pn-date-calendar__day',
                selected ? 'is-selected' : '',
                focused ? 'is-focused' : '',
                today ? 'is-today' : '',
              ]
                .filter(Boolean)
                .join(' ')}
              onClick={() => !disabled && onSelect(key)}
              onFocus={() => setFocusKey(key)}
              onMouseEnter={() => setFocusKey(key)}
              aria-label={key}
              aria-pressed={selected}
            >
              {parseDateKey(key)?.day}
            </button>
          )
        })}
      </div>
      <div className="pn-date-calendar__foot">
        <button
          type="button"
          className="pn-date-calendar__today"
          disabled={!isDateKeyInRange(todayKeyTR(), min, max)}
          onClick={() => onSelect(todayKeyTR())}
        >
          Bugün
        </button>
      </div>
    </div>
  )
}