'use client'

import { useState } from 'react'
import { FIRST_DAY, validDay } from '@/lib/ledger-input'
import { fetchEntries, workbook } from '@/lib/ledger-excel'
import { DateField } from '@/components/admin/ui/DateField'

export function ExcelPanel({ date }: { date: string }) {
  const [from, setFrom] = useState(date < FIRST_DAY ? date : FIRST_DAY)
  const [to, setTo] = useState(date)
  const [busy, setBusy] = useState(false)
  const [status, setStatus] = useState('')
  async function download(all: boolean) {
    if (!all && (!validDay(from) || !validDay(to) || from > to)) return setStatus('Tarih aralığını kontrol edin.')
    setBusy(true)
    setStatus('Kayıtlar okunuyor…')
    try {
      const rows = await fetchEntries(all ? '' : '&from=' + from + '&to=' + to, setStatus)
      setStatus('Excel hazırlanıyor…')
      const { default: write } = await import('write-excel-file/browser')
      const blob = await write(workbook(rows)).toBlob()
      const a = document.createElement('a')
      a.download = 'defter-' + (all ? 'tumu' : from + '_' + to) + '.xlsx'
      a.href = URL.createObjectURL(blob)
      document.body.appendChild(a)
      a.click()
      a.remove()
      setTimeout(() => URL.revokeObjectURL(a.href), 60000)
      setStatus(rows.length + ' kayıt · ' + a.download)
    } catch (err) {
      setStatus(err instanceof Error ? err.message : 'Dosya hazırlanamadı.')
    } finally {
      setBusy(false)
    }
  }
  return (
    <details className="excel-panel">
      <summary>Excel indir (.xlsx) · Tarih aralığı veya tüm defter</summary>
      <p style={{ fontSize: 13, marginBlock: 12, color: 'var(--ad-fg-muted)' }}>
        İki tarih de dahildir. Yalnızca kaydedilmiş satışlar alınır. Liste filtreleri uygulanmaz.
      </p>
      <div className="excel-panel-fields">
        <label>
          <span className="pn-label" style={{ marginBottom: 0 }}>Başlangıç</span>
          <DateField size="sm" value={from} onChange={setFrom} min={FIRST_DAY} aria-label="Excel başlangıç tarihi" />
        </label>
        <label>
          <span className="pn-label" style={{ marginBottom: 0 }}>Bitiş</span>
          <DateField size="sm" value={to} onChange={setTo} min={FIRST_DAY} aria-label="Excel bitiş tarihi" />
        </label>
        <button type="button" className="pn-btn pn-btn-primary pn-btn-sm" disabled={busy} onClick={() => download(false)}>
          Aralığı indir
        </button>
        <button type="button" className="pn-btn pn-btn-secondary pn-btn-sm" disabled={busy} onClick={() => download(true)}>
          Tüm defteri indir
        </button>
      </div>
      <p role="status" style={{ marginTop: 8, fontSize: 13, color: 'var(--ad-fg-muted)' }}>
        {status}
      </p>
    </details>
  )
}