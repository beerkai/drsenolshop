export const HOUR_OPTIONS = Array.from({ length: 24 }, (_, h) => ({
  value: String(h).padStart(2, '0'),
  label: String(h).padStart(2, '0'),
}))

export const MINUTE_OPTIONS = Array.from({ length: 60 }, (_, m) => ({
  value: String(m).padStart(2, '0'),
  label: String(m).padStart(2, '0'),
}))

export function parseTimeHm(value: string): { hour: string; minute: string } {
  const m = /^(\d{2}):(\d{2})$/.exec(value.trim())
  if (!m) return { hour: '', minute: '' }
  return { hour: m[1], minute: m[2] }
}

export function joinTimeHm(hour: string, minute: string): string {
  if (!hour && !minute) return ''
  const h = hour || '00'
  const min = minute || '00'
  return `${h}:${min}`
}