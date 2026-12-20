'use client'

import { useEffect, useRef, useState, type ReactNode } from 'react'
import type { Employee } from '@/lib/ledger'
import { blank, cents, FIRST_DAY, formatPlateForDisplay, guideCommissionRate, MAX_BATCH, normalizePlate, parseLine, parseSaleAmount, validDay, type Line } from '@/lib/ledger-input'
import { detectKeyPlatform, matchSeriShortcut, shortcutHint, type KeyPlatform } from '@/lib/ledger-keys'
import { isAdminPickerOverlayOpen, isInsideAdminFloatingPanel } from '@/lib/admin-picker'
import { shiftDateKey } from '@/lib/datetime'
import { formatPrice } from '@/lib/format'
import { KeyboardGuide } from './KeyboardGuide'
import { DateField, type DateFieldHandle } from '@/components/admin/ui/DateField'
import { SelectField } from '@/components/admin/ui/SelectField'
import { TimeField } from '@/components/admin/ui/TimeField'
import './seri.css'

type Draft = { date: string; lines: Line[]; current: Line }
type Props = { owner: string; start: string; today: string; employees: Employee[] }
const dayText = (date: string) => date.split('-').reverse().join('.')
const dirty = (row: Line) => !!(row.plate || row.amount || row.note || row.time || row.commission)

function lineAmountCents(amount: string): number {
  const parsed = parseSaleAmount(amount)
  if (parsed.ok) return parsed.cents
  return cents(amount) ?? 0
}

function ShortcutHint({ children }: { children: ReactNode }) {
  return <span className="pn-shortcut-hint">{children}</span>
}

export default function QuickLedger({ owner, start, today, employees }: Props) {
  const storageKey = 'defter:v1:' + owner
  const [draft, setDraft] = useState<Draft>({ date: start, lines: [], current: blank() })
  const [ready, setReady] = useState(false)
  const [busy, setBusy] = useState(false)
  const [notice, setNotice] = useState('')
  const [warning, setWarning] = useState('')
  const [guideOpen, setGuideOpen] = useState(false)
  const [platform, setPlatform] = useState<KeyPlatform>('pc')
  const plate = useRef<HTMLInputElement>(null)
  const amount = useRef<HTMLInputElement>(null)
  const commission = useRef<HTMLInputElement>(null)
  const worker = useRef<HTMLDivElement>(null)
  const note = useRef<HTMLInputElement>(null)
  const dateField = useRef<DateFieldHandle>(null)
  const dateWrap = useRef<HTMLDivElement>(null)
  const previous = useRef<string | null>(null)
  const { date, lines, current: row } = draft
  const employee = (id: string) => employees.find(e => e.id === id)
  const rate = guideCommissionRate(employee(row.employee))
  const saleCents = lineAmountCents(row.amount)
  const auto = (Math.round(saleCents * rate) / 100).toLocaleString('tr-TR', { useGrouping: false })
  const editIndex = lines.findIndex(l => l.id === row.id)
  const blocked = !!lines.length || dirty(row)
  const total = lines.reduce((sum, l) => sum + lineAmountCents(l.amount), 0)
  const net = total - lines.reduce((sum, l) => sum + (cents(l.commission) ?? 0), 0)
  const hint = (id: Parameters<typeof shortcutHint>[0]) => shortcutHint(id, platform)

  function focusPlate() {
    requestAnimationFrame(() => { plate.current?.focus(); plate.current?.select() })
  }

  useEffect(() => {
    setPlatform(detectKeyPlatform())
  }, [])

  useEffect(() => {
    try {
      const raw = localStorage.getItem(storageKey)
      previous.current = raw
      if (raw) {
        const saved: Draft = JSON.parse(raw)
        if (!validDay(saved.date) || !Array.isArray(saved.lines) || !saved.current) throw Error()
        saved.lines.forEach(parseLine)
        if (saved.lines.length || dirty(saved.current)) {
          setDraft(saved)
          setNotice('Bekleyen taslak geri yüklendi · ' + dayText(saved.date))
        }
      }
    } catch {
      setWarning('Cihaz taslağı okunamadı. Bu sekmeyi kapatmadan kaydedin.')
    }
    setReady(true)
  }, [storageKey])

  useEffect(() => {
    if (ready && !busy && !guideOpen) plate.current?.focus()
  }, [ready, busy, guideOpen])

  function change(next: Draft) {
    setDraft(next)
    setNotice('')
    try {
      if (localStorage.getItem(storageKey) !== previous.current) {
        setWarning('Başka sekme taslağı değiştirdi. Bu sekmedeki değişiklikler yalnızca bellekte.')
        return
      }
      const value = next.lines.length || dirty(next.current) ? JSON.stringify(next) : null
      if (value) localStorage.setItem(storageKey, value)
      else localStorage.removeItem(storageKey)
      previous.current = value
    } catch {
      setWarning('Cihaza yazılamadı. Sekmeyi kapatmadan kaydedin.')
    }
  }

  function patch(values: Partial<Line>) {
    change({ ...draft, current: { ...row, ...values } })
  }

  function normalizeCurrentAmount(): boolean {
    if (!row.amount.trim()) return true
    const parsed = parseSaleAmount(row.amount)
    if (!parsed.ok) {
      setNotice(parsed.message)
      return false
    }
    if (parsed.display !== row.amount) patch({ amount: parsed.display })
    return true
  }

  function move(next: string) {
    if (blocked) return setNotice('Önce günün taslağını kaydedin veya temizleyin.')
    if (!validDay(next) || next < FIRST_DAY || next > today) return setNotice('01.01.2026 ile bugün arasında bir gün seçin.')
    change({ ...draft, date: next })
    focusPlate()
  }

  function reset(): Line {
    return { ...blank(), employee: row.employee, card: row.card, guide: row.guide }
  }

  function stage() {
    if (editIndex < 0 && lines.length >= MAX_BATCH) {
      setNotice('Önce 100 satırı kaydedin. Açık satır korunur.')
      return
    }
    if (!window.crypto?.randomUUID) {
      setNotice('Seri giriş için güncel bir tarayıcı ve HTTPS gerekir.')
      return
    }
    const amountResolved = parseSaleAmount(row.amount)
    if (!amountResolved.ok) {
      setNotice(amountResolved.message)
      return
    }
    const autoFromSale = (Math.round(amountResolved.cents * rate) / 100).toLocaleString('tr-TR', { useGrouping: false })
    const line = {
      ...row,
      amount: amountResolved.display,
      id: row.id || crypto.randomUUID(),
      automatic: row.guide && !row.commission,
      commission: row.guide ? row.commission || autoFromSale : '',
    }
    try {
      line.plate = parseLine(line).plate
    } catch (err) {
      setNotice((err as Error).message)
      return
    }
    const next = [...lines]
    if (editIndex >= 0) next[editIndex] = line
    else next.push(line)
    change({ date, lines: next, current: reset() })
    focusPlate()
  }

  function edit(index: number) {
    if (dirty(row) && !confirm('Açık alanlardaki değişiklikler bırakılsın mı?')) return
    const item = lines[index]
    const current = item.automatic ? { ...item, commission: '' } : item
    change({ ...draft, current: { ...current, plate: formatPlateForDisplay(current.plate) } })
    focusPlate()
  }

  function discard() {
    if (guideOpen) {
      setGuideOpen(false)
      focusPlate()
      return
    }
    if (dirty(row) && !confirm('Açık satırdaki değişiklikler iptal edilsin mi?')) return
    change({ ...draft, current: reset() })
    focusPlate()
  }

  async function save() {
    if (!lines.length || busy) return setNotice('Önce Enter ile satır ekleyin.')
    if (dirty(row) && (editIndex >= 0 || lines.length < MAX_BATCH)) return setNotice('Önce açık satırı Enter ile ekleyin veya Esc ile temizleyin.')
    setBusy(true)
    setNotice('Sunucuya kaydediliyor…')
    try {
      for (const confirmDuplicates of [false, true]) {
        const response = await fetch('/api/admin/defter/seri', {
          method: 'POST', headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ date, lines, confirmDuplicates }),
        })
        const data = await response.json()
        if (response.status === 409 && data.duplicates && !confirmDuplicates) {
          if (!confirm('Aynı gün, plaka ve tutar var. Satır no. ' + data.duplicates.join(', ') + '. Tekrar kaydedilsin mi?'))
            return setNotice('Kayıt iptal edildi. Taslak duruyor.')
          continue
        }
        if (!response.ok || !data.ok || data.count !== lines.length) throw Error(data.message || 'Kayıt doğrulanamadı.')
        change({ ...draft, lines: [] })
        setNotice(dayText(date) + ' · ' + lines.length + ' satış kaydedildi · ' + formatPrice(total / 100))
        focusPlate()
        return
      }
    } catch (err) {
      setNotice((err instanceof Error && !(err instanceof TypeError) ? err.message : 'Bağlantı kurulamadı.') + ' Taslak duruyor. Aynı satırları yeniden gönderebilirsiniz.')
    } finally {
      setBusy(false)
    }
  }

  const live = useRef({
    busy, guideOpen, row, lines, blocked, date,
    save, edit, patch, move, discard, stage, focusPlate,
  })
  live.current = {
    busy, guideOpen, row, lines, blocked, date,
    save, edit, patch, move, discard, stage, focusPlate,
  }

  useEffect(() => {
    function onKey(e: KeyboardEvent) {
      if (e.isComposing) return
      const matched = matchSeriShortcut(e)
      const target = e.target
      const now = live.current

      if (matched === 'guide') {
        e.preventDefault()
        e.stopPropagation()
        setGuideOpen(open => !open)
        return
      }

      if (now.guideOpen) {
        if (matched === 'discard' || e.key === 'Escape') {
          e.preventDefault()
          e.stopPropagation()
          setGuideOpen(false)
          now.focusPlate()
        }
        return
      }

      if (isAdminPickerOverlayOpen() || isInsideAdminFloatingPanel(target)) return

      if (now.busy) return

      if (matched === 'save') {
        e.preventDefault()
        if (!e.repeat) void now.save()
        return
      }
      if (matched === 'editLast' && now.lines.length) {
        e.preventDefault()
        if (!e.repeat) now.edit(now.lines.length - 1)
        return
      }
      if (matched === 'card') {
        e.preventDefault()
        if (!e.repeat) now.patch({ card: !now.row.card })
        return
      }
      if (matched === 'rehber') {
        // Ctrl+Y tarayıcıda genelde "yeniden yap" — yalnızca seri girişte engellenir.
        e.preventDefault()
        if (!e.repeat) {
          const nextGuide = !now.row.guide
          now.patch({ guide: nextGuide, commission: '', guidePaid: nextGuide ? true : now.row.guidePaid })
        }
        return
      }
      if (matched === 'worker') {
        e.preventDefault()
        worker.current?.querySelector('button')?.focus()
        return
      }
      if (matched === 'date') {
        e.preventDefault()
        if (now.blocked) {
          setNotice('Önce günün taslağını kaydedin veya temizleyin.')
          return
        }
        dateField.current?.open()
        return
      }
      if (matched === 'note') {
        e.preventDefault()
        note.current?.focus()
        return
      }
      if (matched === 'paid') {
        e.preventDefault()
        if (!e.repeat) now.patch({ paid: !now.row.paid })
        return
      }
      if (matched === 'guidePaid') {
        e.preventDefault()
        if (!e.repeat && now.row.guide) now.patch({ guidePaid: !now.row.guidePaid })
        return
      }
      if (matched === 'nextDay') {
        e.preventDefault()
        if (!e.repeat) now.move(shiftDateKey(now.date, 1))
        return
      }
      if (matched === 'prevDay') {
        e.preventDefault()
        if (!e.repeat) now.move(shiftDateKey(now.date, -1))
        return
      }
      if (matched === 'discard') {
        e.preventDefault()
        if (!e.repeat) now.discard()
        return
      }

      if (e.key !== 'Enter' || e.metaKey || e.ctrlKey || e.altKey) return
      if (worker.current?.contains(target as Node)) {
        e.preventDefault()
        now.focusPlate()
        return
      }
      if (!(target instanceof HTMLInputElement) || target.type === 'checkbox') return
      e.preventDefault()
      if (e.repeat) return
      if (dateWrap.current?.contains(target as Node)) now.focusPlate()
      else if (target === plate.current) { amount.current?.focus(); amount.current?.select() }
      else if (e.shiftKey && now.row.guide && target === amount.current) commission.current?.focus()
      else now.stage()
    }

    window.addEventListener('keydown', onKey, true)
    return () => window.removeEventListener('keydown', onKey, true)
  }, [])

  if (!ready) return <p className="ql-loading">Taslak kontrol ediliyor…</p>
  return <section className="ql">
    <header className="ql-bar">
      <div>
        <p className="pn-eyebrow">Defter / Seri giriş</p>
        <h1 className="pn-display">{dayText(date)}</h1>
      </div>
      <div className="ql-head-actions">
        <button type="button" className="ql-guide-btn" onClick={() => setGuideOpen(true)} aria-haspopup="dialog">
          Klavye Kılavuzu<ShortcutHint> · {hint('guide')}</ShortcutHint>
        </button>
        <a href={'/admin/defter?date=' + date} className="pn-btn pn-btn-secondary">Günlük defter</a>
      </div>
    </header>
    <fieldset disabled={busy || guideOpen}>
      <div className="ql-tools ql-date-nav">
        <button type="button" onClick={() => move(shiftDateKey(date, -1))} aria-label="Önceki gün">‹</button>
        <div ref={dateWrap} style={{ flex: '1 1 140px', minWidth: 0 }}>
          <DateField
            ref={dateField}
            size="sm"
            aria-label="Satış tarihi"
            min={FIRST_DAY}
            max={today}
            value={date}
            disabled={blocked}
            onChange={(v) => { if (validDay(v)) move(v) }}
          />
        </div>
        <button type="button" onClick={() => move(shiftDateKey(date, 1))} aria-label="Sonraki gün">›</button>
        <button type="button" onClick={() => move(FIRST_DAY)}>1 Ocak 2026</button>
        <button type="button" onClick={() => move(today)}>Bugün</button>
        <ShortcutHint>
          <span>{hint('date')} · tarih &nbsp; {hint('prevDay')} / {hint('nextDay')} · gün değiştir</span>
        </ShortcutHint>
      </div>
      <div className="ql-box">
        <div className="ql-bar"><strong>{editIndex >= 0 ? (editIndex + 1) + '. satırı düzenle' : 'Yeni satış'}</strong>
          <ShortcutHint>
            <span>Plaka {hint('next')} &nbsp; Tutar {hint('next')} &nbsp; Sonraki satır</span>
          </ShortcutHint>
        </div>
        <div className="ql-main">
          <label>Plaka / Etiket<input ref={plate} autoCapitalize="characters" spellCheck={false} autoComplete="off" enterKeyHint="next"
            placeholder="34ABC123 · BİLİNMEYEN" value={row.plate} onChange={e => patch({ plate: e.target.value })}
            onBlur={() => { if (row.plate.trim()) patch({ plate: formatPlateForDisplay(normalizePlate(row.plate)) }) }} /></label>
          <label>Satış · TL<input ref={amount} type="text" inputMode="text" autoComplete="off" spellCheck={false} enterKeyHint="done"
            placeholder="1250,50 · 7675*2 · 1500/1500" value={row.amount}
            onChange={e => patch({ amount: e.target.value })}
            onBlur={() => { if (row.amount.trim()) normalizeCurrentAmount() }} /></label>
          <label>Çalışan<ShortcutHint> · {hint('worker')}</ShortcutHint>
            <SelectField
              ref={worker}
              value={row.employee}
              placeholder="Seçilmedi"
              aria-label="Çalışan"
              options={employees.map((emp) => ({ value: emp.id, label: emp.name }))}
              onChange={(v) => patch({ employee: v })}
            />
          </label>
        </div>
        <div className="ql-tools">
          <button type="button" aria-pressed={row.card} onClick={() => patch({ card: !row.card })}>{row.card ? 'Kart' : 'Nakit'}<ShortcutHint> · {hint('card')}</ShortcutHint></button>
          <button type="button" aria-pressed={row.guide} onClick={() => {
            const nextGuide = !row.guide
            patch({ guide: nextGuide, commission: '', guidePaid: nextGuide ? true : row.guidePaid })
          }}>
            {row.guide ? 'Rehberli' : 'Rehbersiz'}<ShortcutHint> · {hint('rehber')}</ShortcutHint></button>
          <label><input type="checkbox" checked={row.paid} onChange={e => patch({ paid: e.target.checked })}/> Müşteri ödedi<ShortcutHint> · {hint('paid')}</ShortcutHint></label>
          {row.guide && <label><input type="checkbox" checked={row.guidePaid} onChange={e => patch({ guidePaid: e.target.checked })}/> Rehbere ödendi<ShortcutHint> · {hint('guidePaid')}</ShortcutHint></label>}
        </div>
        <div className="ql-main">
          {row.guide && <label>Komisyon · TL (boşsa %{Math.round(rate*10000)/100})<input ref={commission} inputMode="decimal" placeholder={auto}
            value={row.commission} onChange={e => patch({ commission: e.target.value })}/></label>}
          <label>Saat · isteğe bağlı<TimeField value={row.time} onChange={(t) => patch({ time: t })} aria-label="Satış saati" /></label>
          <label>Not<ShortcutHint> · {hint('note')}</ShortcutHint><input value={row.note} maxLength={1000} ref={note} onChange={e => patch({ note: e.target.value })}/></label>
        </div>
        <div className="ql-tools">
          <button type="button" className="ql-primary" onClick={stage}>{editIndex >= 0 ? 'Düzelt' : 'Taslağa ekle'}<ShortcutHint> {hint('next')}</ShortcutHint></button>
          <button type="button" onClick={discard}>Vazgeç<ShortcutHint> · Esc</ShortcutHint></button>
          <span>
            Çalışan, ödeme yöntemi ve rehber seçimi korunur.
            {row.guide && (
              <ShortcutHint> Tutar alanında Shift + Enter ile komisyon girin.</ShortcutHint>
            )}
          </span>
        </div>
      </div>
      <div className="ql-bar ql-totals">
        <div><strong>{lines.length} / {MAX_BATCH} taslak · {formatPrice(total / 100)}</strong>
          <p>Komisyon sonrası {formatPrice(net / 100)}</p></div>
        <button type="button" className="ql-primary" disabled={!lines.length} onClick={save}>Deftere kaydet<ShortcutHint> · {hint('save')}</ShortcutHint></button>
      </div>
      <p role="status">{notice || 'Taslak yalnızca bu cihazda tutulur. Deftere kaydetmek için internet gerekir.'}</p>
      {warning && <p role="alert">{warning}</p>}
      {lines.length > 0 && <div>
        <div className="ql-bar"><span>Son satırı düzenle<ShortcutHint> · {hint('editLast')}</ShortcutHint></span>
          <button type="button" onClick={() => { if (confirm('Bu taslaktaki tüm satırlar silinsin mi?')) change({ date, lines: [], current: blank() }) }}>Taslağı sil</button>
        </div>
        {[...lines].reverse().map((l, k) => {
          const i = lines.length - k - 1
          return <div key={l.id} className="ql-line">
            <button type="button" disabled={editIndex === i} onClick={() => edit(i)}>{i+1} · {formatPlateForDisplay(l.plate)} · Düzenle</button>
            <span>{[l.time, employee(l.employee)?.name, l.card ? 'Kart' : 'Nakit', !l.paid && 'Tahsil edilmedi',
              l.guide && ('Rehber ' + l.commission + ' TL' + (l.guidePaid ? ' ödendi' : ' bekliyor')), l.note].filter(Boolean).join(' · ')}</span>
            <strong>{formatPrice(lineAmountCents(l.amount) / 100)}</strong>
            <button type="button" aria-label={(i+1) + '. satırı sil'} onClick={() => {
              if (confirm(l.plate + ' taslaktan silinsin mi?'))
                change({ date, lines: lines.filter(item => item.id !== l.id), current: editIndex === i ? reset() : row })
            }}>×</button>
          </div>
        })}
      </div>}
    </fieldset>
    <KeyboardGuide open={guideOpen} platform={platform} onClose={() => { setGuideOpen(false); focusPlate() }} />
  </section>
}
