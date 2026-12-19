'use client'

import { useState } from 'react'
import { FIRST_DAY, validDay } from '@/lib/ledger-input'
import { fetchEntries, workbook } from '@/lib/ledger-excel'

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
  return <details style={{ marginBottom: 18, padding: 14, background: 'var(--ad-surface)', border: '1px solid var(--ad-line)', borderRadius: 12 }}>
    <summary style={{ cursor: 'pointer', fontWeight: 600, color: 'var(--ad-forest)' }}>Excel indir (.xlsx) · Tarih aralığı veya tüm defter</summary>
    <p style={{ fontSize: 13, marginBlock: 12, color: 'var(--ad-fg-muted)' }}>İki tarih de dahildir. Yalnızca kaydedilmiş satışlar alınır. Liste filtreleri uygulanmaz.</p>
    <div style={{ display: 'flex', flexWrap: 'wrap', gap: 12, alignItems: 'end' }}>
      <label>Başlangıç<input className="pn-input" type="date" value={from} onChange={e => setFrom(e.target.value)}/></label>
      <label>Bitiş<input className="pn-input" type="date" value={to} onChange={e => setTo(e.target.value)}/></label>
      <button type="button" className="pn-btn pn-btn-primary" disabled={busy} onClick={() => download(false)}>Aralığı indir</button>
      <button type="button" className="pn-btn pn-btn-secondary" disabled={busy} onClick={() => download(true)}>Tüm defteri indir</button>
    </div>
    <p role="status" style={{ marginTop: 8 }}>{status}</p>
  </details>
}
