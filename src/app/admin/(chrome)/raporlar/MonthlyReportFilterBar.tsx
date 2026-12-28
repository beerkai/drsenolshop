'use client'

import { useRouter } from 'next/navigation'
import { useState } from 'react'
import { SelectField } from '@/components/admin/ui/SelectField'

const BRAND_FILTERS = [
  { value: '', label: 'Tümü' },
  { value: 'drsenol', label: 'Dr. Şenol' },
  { value: 'goldylium', label: 'Goldylium' },
] as const

const MONTHS_TR = [
  'Ocak', 'Şubat', 'Mart', 'Nisan', 'Mayıs', 'Haziran',
  'Temmuz', 'Ağustos', 'Eylül', 'Ekim', 'Kasım', 'Aralık',
]

export function MonthlyReportFilterBar({
  month,
  year,
  brand,
  yearOptions,
  csvHref,
}: {
  month: number
  year: number
  brand: string
  yearOptions: number[]
  csvHref: string
}) {
  const router = useRouter()
  const [m, setM] = useState(String(month))
  const [y, setY] = useState(String(year))
  const [b, setB] = useState(brand)

  function apply() {
    const p = new URLSearchParams()
    p.set('month', m)
    p.set('year', y)
    if (b) p.set('brand', b)
    router.push(`/admin/raporlar?${p.toString()}`)
  }

  return (
    <div className="pn-card monthly-report-filters-card">
      <div className="monthly-report-filters-inner">
      <div className="monthly-report-filters__fields">
        <div className="monthly-report-filters__field">
          <label className="pn-label" htmlFor="report-month">
            Ay
          </label>
          <SelectField
            id="report-month"
            value={m}
            onChange={setM}
            allowEmpty={false}
            aria-label="Ay"
            options={MONTHS_TR.map((label, idx) => ({ value: String(idx + 1), label }))}
          />
        </div>
        <div className="monthly-report-filters__field">
          <label className="pn-label" htmlFor="report-year">
            Yıl
          </label>
          <SelectField
            id="report-year"
            value={y}
            onChange={setY}
            allowEmpty={false}
            aria-label="Yıl"
            options={yearOptions.map((yr) => ({ value: String(yr), label: String(yr) }))}
          />
        </div>
        <div className="monthly-report-filters__field monthly-report-filters__field--brand">
          <label className="pn-label" htmlFor="report-brand">
            Marka
          </label>
          <SelectField
            id="report-brand"
            value={b}
            onChange={setB}
            aria-label="Marka"
            placeholder="Tümü"
            options={BRAND_FILTERS.map((f) => ({ value: f.value, label: f.label }))}
          />
        </div>
      </div>
      <div className="monthly-report-filters__actions">
        <button type="button" className="pn-btn pn-btn-primary pn-btn-sm" onClick={apply}>
          Göster
        </button>
        <a href={csvHref} className="pn-btn pn-btn-secondary pn-btn-sm">
          CSV indir
        </a>
      </div>
      </div>
    </div>
  )
}