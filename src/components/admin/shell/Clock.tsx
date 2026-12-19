'use client'

import { useEffect, useState } from 'react'

const DAYS = ['Paz', 'Pzt', 'Sal', 'Çar', 'Per', 'Cum', 'Cmt']
const MONTHS = ['Oca', 'Şub', 'Mar', 'Nis', 'May', 'Haz', 'Tem', 'Ağu', 'Eyl', 'Eki', 'Kas', 'Ara']

function pad(n: number) { return n.toString().padStart(2, '0') }

function format(d: Date) {
  const day = DAYS[d.getDay()]
  const date = d.getDate()
  const month = MONTHS[d.getMonth()]
  const time = `${pad(d.getHours())}:${pad(d.getMinutes())}:${pad(d.getSeconds())}`
  return { day, date, month, time, isSunday: d.getDay() === 0 }
}

export function Clock() {
  const [now, setNow] = useState<Date | null>(null)

  useEffect(() => {
    setNow(new Date())
    const id = setInterval(() => setNow(new Date()), 1000)
    return () => clearInterval(id)
  }, [])

  if (!now) {
    // SSR/hydration: boş placeholder
    return (
      <div className="pn-clock" style={{ width: '180px', height: '20px' }} />
    )
  }

  const { day, date, month, time, isSunday } = format(now)

  return (
    <div className={['pn-clock', isSunday && 'is-sunday'].filter(Boolean).join(' ')}>
      <span className="pn-clock-day">{day}</span>
      <span className="pn-clock-dot" aria-hidden>·</span>
      <span className="pn-clock-date">{date} {month}</span>
      <span className="pn-clock-dot" aria-hidden>·</span>
      <span className="pn-clock-time">{time}</span>
    </div>
  )
}
