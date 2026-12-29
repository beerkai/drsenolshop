'use client'

import { useState, useEffect, useLayoutEffect, useRef } from 'react'
import { createPortal } from 'react-dom'
import { toast } from '@/components/admin/toast/toast'
import type { Employee, LedgerEntry } from '@/lib/ledger'
import {
  normalizePlate,
  isValidPlate,
  guideCommissionRate,
  normalizeSaleAmountFieldInput,
  parseSaleAmount,
  saleAmountTl,
  formatPlateForDisplay,
  LEDGER_PLATE_PRESETS,
  matchPlatePresetKey,
} from '@/lib/ledger-input'
import { SelectField } from '@/components/admin/ui/SelectField'
import { lockBodyScroll } from '@/lib/body-scroll-lock'

interface Props {
  date: string
  employees: Employee[]
  initial: LedgerEntry | null
  onClose: () => void
  onSaved: (opts?: { again?: boolean }) => void
}

interface FormState {
  plate: string
  employee_id: string
  payment_method: 'cash' | 'card'
  sale_amount: string
  has_guide: boolean
  guide_commission: string
  customer_paid: boolean
  guide_paid: boolean
  notes: string
}

interface EntryPrefs {
  employee_id: string
  payment_method: 'cash' | 'card'
  has_guide: boolean
}

const PREFS_KEY = 'defter:entry-prefs'

const DEFAULT_FORM: FormState = {
  plate: '',
  employee_id: '',
  payment_method: 'cash',
  sale_amount: '',
  has_guide: false,
  guide_commission: '',
  customer_paid: true,
  guide_paid: true,
  notes: '',
}

function isRateOf(commission: string, sale: string, rate: number): boolean {
  const c = Number(commission)
  const s = saleAmountTl(sale)
  if (!Number.isFinite(c) || s == null || s === 0) return false
  return Math.abs(c - s * rate) < 0.05
}

function formatCommission(sale: string, rate: number): string {
  const s = saleAmountTl(sale)
  if (s == null || s <= 0) return ''
  const amount = Math.round(s * rate * 100) / 100
  return Number.isInteger(amount) ? String(amount) : amount.toFixed(2)
}

function rateOf(employees: Employee[], employeeId: string): number {
  return guideCommissionRate(employees.find((e) => e.id === employeeId))
}

function readPrefs(): EntryPrefs | null {
  try {
    const raw = localStorage.getItem(PREFS_KEY)
    if (!raw) return null
    const parsed = JSON.parse(raw) as Partial<EntryPrefs>
    if (parsed.payment_method !== 'cash' && parsed.payment_method !== 'card') return null
    return {
      employee_id: typeof parsed.employee_id === 'string' ? parsed.employee_id : '',
      payment_method: parsed.payment_method,
      has_guide: parsed.has_guide === true,
    }
  } catch {
    return null
  }
}

function writePrefs(form: FormState) {
  try {
    const prefs: EntryPrefs = {
      employee_id: form.employee_id,
      payment_method: form.payment_method,
      has_guide: form.has_guide,
    }
    localStorage.setItem(PREFS_KEY, JSON.stringify(prefs))
  } catch {
    /* cihaz yazamazsa sessiz geç */
  }
}

function formFromInitial(initial: LedgerEntry): FormState {
  return {
    plate: formatPlateForDisplay(initial.plate),
    employee_id: initial.employee_id ?? '',
    payment_method: initial.payment_method,
    sale_amount: String(initial.sale_amount),
    has_guide: initial.has_guide,
    guide_commission: initial.guide_commission != null ? String(initial.guide_commission) : '',
    customer_paid: initial.customer_paid,
    guide_paid: initial.guide_paid,
    notes: initial.notes ?? '',
  }
}

function formFromPrefs(employees: Employee[]): FormState {
  const prefs = typeof window === 'undefined' ? null : readPrefs()
  const employeeOk = prefs?.employee_id && employees.some((e) => e.id === prefs.employee_id)
  return {
    ...DEFAULT_FORM,
    employee_id: employeeOk ? prefs!.employee_id : '',
    payment_method: prefs?.payment_method ?? 'cash',
    has_guide: prefs?.has_guide === true,
    guide_paid: true,
  }
}

export default function LedgerEntryModal({ date, employees, initial, onClose, onSaved }: Props) {
  const plateRef = useRef<HTMLInputElement>(null)
  const saleRef = useRef<HTMLInputElement>(null)
  const saleSelectionRef = useRef<{ start: number; end: number } | null>(null)
  const [form, setForm] = useState<FormState>(() => (initial ? formFromInitial(initial) : DEFAULT_FORM))
  const [commissionAuto, setCommissionAuto] = useState(
    initial
      ? initial.has_guide && initial.guide_commission != null && isRateOf(String(initial.guide_commission), String(initial.sale_amount), rateOf(employees, initial.employee_id ?? ''))
      : true,
  )
  const [saving, setSaving] = useState(false)
  const [employeeQuickAdd, setEmployeeQuickAdd] = useState(false)
  const [newEmpName, setNewEmpName] = useState('')
  const [notesOpen, setNotesOpen] = useState(!!initial?.notes)
  const [salePreview, setSalePreview] = useState<string | null>(null)
  const isEdit = !!initial

  useEffect(() => {
    if (initial) return
    setForm(formFromPrefs(employees))
  }, [employees, initial])

  useEffect(() => {
    const t = window.setTimeout(() => {
      if (isEdit) saleRef.current?.focus()
      else plateRef.current?.focus()
    }, 0)
    return () => window.clearTimeout(t)
  }, [isEdit])

  useEffect(() => {
    function onKey(e: KeyboardEvent) {
      if (e.key === 'Escape') {
        onClose()
        return
      }
      const meta = e.metaKey || e.ctrlKey
      if (meta && (e.key === 'y' || e.key === 'Y')) {
        e.preventDefault()
        handleHasGuideToggle(!form.has_guide)
        return
      }
      if (meta && e.key === 'Enter') {
        e.preventDefault()
        void submit(false)
      }
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  })

  useEffect(() => lockBodyScroll(), [])

  useLayoutEffect(() => {
    const el = saleRef.current
    const sel = saleSelectionRef.current
    if (!el || !sel) return
    saleSelectionRef.current = null
    el.setSelectionRange(sel.start, sel.end)
  }, [form.sale_amount])

  function update<K extends keyof FormState>(key: K, value: FormState[K]) {
    setForm((prev) => ({ ...prev, [key]: value }))
  }

  function handleSaleAmountChange(v: string) {
    const normalized = normalizeSaleAmountFieldInput(v)
    setForm((prev) => {
      const next = { ...prev, sale_amount: normalized }
      if (prev.has_guide && commissionAuto) {
        const tl = saleAmountTl(normalized)
        if (tl != null) next.guide_commission = formatCommission(normalized, rateOf(employees, prev.employee_id))
      }
      return next
    })
    const parsed = parseSaleAmount(normalized)
    setSalePreview(parsed.ok && parsed.display !== normalized.trim() ? parsed.display : null)
  }

  function handleSaleAmountBeforeInput(e: React.InputEvent<HTMLInputElement>) {
    const native = e.nativeEvent
    if (native.inputType !== 'insertText' || native.data !== ',') return
    e.preventDefault()
    const input = e.currentTarget
    const start = input.selectionStart ?? 0
    const end = input.selectionEnd ?? 0
    const next = normalizeSaleAmountFieldInput(
      form.sale_amount.slice(0, start) + '/' + form.sale_amount.slice(end),
    )
    saleSelectionRef.current = { start: start + 1, end: start + 1 }
    handleSaleAmountChange(next)
  }

  function handleSaleAmountInputChange(e: React.ChangeEvent<HTMLInputElement>) {
    const input = e.currentTarget
    const selStart = input.selectionStart ?? 0
    const selEnd = input.selectionEnd ?? 0
    const raw = input.value
    if (raw.includes(',')) {
      saleSelectionRef.current = { start: selStart, end: selEnd }
    }
    handleSaleAmountChange(raw)
  }

  function handleSaleAmountBlur() {
    if (!form.sale_amount.trim()) return
    const parsed = parseSaleAmount(form.sale_amount)
    if (!parsed.ok) {
      toast.error(parsed.message)
      return
    }
    setSalePreview(null)
    setForm((prev) => {
      const next = { ...prev, sale_amount: parsed.display }
      if (prev.has_guide && commissionAuto) {
        next.guide_commission = formatCommission(parsed.display, rateOf(employees, prev.employee_id))
      }
      return next
    })
  }

  function handleHasGuideToggle(v: boolean) {
    if (v) {
      setCommissionAuto(true)
      setForm((prev) => ({
        ...prev,
        has_guide: true,
        guide_commission: formatCommission(prev.sale_amount, rateOf(employees, prev.employee_id)),
        guide_paid: true,
      }))
    } else {
      setForm((prev) => ({
        ...prev,
        has_guide: false,
        guide_commission: '',
        guide_paid: true,
      }))
      setCommissionAuto(true)
    }
  }

  function handleCommissionChange(v: string) {
    setCommissionAuto(false)
    setForm((prev) => ({ ...prev, guide_commission: v }))
  }

  function resetCommissionAuto() {
    setCommissionAuto(true)
    setForm((prev) => ({ ...prev, guide_commission: formatCommission(prev.sale_amount, rateOf(employees, prev.employee_id)) }))
  }

  function handlePlateChange(raw: string) {
    update('plate', formatPlateForDisplay(normalizePlate(raw)))
  }

  function clearPlate() {
    handlePlateChange('')
    window.setTimeout(() => plateRef.current?.focus(), 0)
  }

  function selectEmployee(employeeId: string) {
    setForm((prev) => {
      const next = { ...prev, employee_id: employeeId }
      if (prev.has_guide && commissionAuto) {
        next.guide_commission = formatCommission(prev.sale_amount, rateOf(employees, employeeId))
      }
      return next
    })
  }

  async function handleQuickAddEmployee() {
    const name = newEmpName.trim()
    if (!name) return
    try {
      const res = await fetch('/api/admin/employees', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ name }),
      })
      const data = await res.json()
      if (!res.ok || !data.ok) {
        toast.error(data.message ?? 'Çalışan eklenemedi.')
        return
      }
      toast.success(`${data.employee.name} eklendi.`)
      update('employee_id', data.employee.id)
      setEmployeeQuickAdd(false)
      setNewEmpName('')
    } catch {
      toast.error('Ağ hatası.')
    }
  }

  function resetForNext() {
    const prefs = readPrefs()
    setForm({
      ...DEFAULT_FORM,
      employee_id: prefs?.employee_id && employees.some((e) => e.id === prefs.employee_id) ? prefs.employee_id : form.employee_id,
      payment_method: prefs?.payment_method ?? form.payment_method,
      has_guide: prefs?.has_guide ?? form.has_guide,
      guide_paid: true,
    })
    setCommissionAuto(true)
    setNotesOpen(false)
    setSalePreview(null)
    setSaving(false)
    window.setTimeout(() => plateRef.current?.focus(), 0)
  }

  async function submit(again: boolean) {
    if (saving) return

    if (!form.plate) {
      toast.error('Plaka gerekli.')
      plateRef.current?.focus()
      return
    }
    if (!isValidPlate(form.plate)) {
      toast.error('Plaka/etiket formatı geçersiz. Örn: 34BRK1234, MERCAN-KADIR veya BİLİNMEYEN')
      plateRef.current?.focus()
      return
    }
    const parsedSale = parseSaleAmount(form.sale_amount)
    if (!parsedSale.ok) {
      toast.error(parsedSale.message)
      saleRef.current?.focus()
      return
    }
    const sale = parsedSale.cents / 100
    if (form.sale_amount !== parsedSale.display) {
      setForm((prev) => ({ ...prev, sale_amount: parsedSale.display }))
    }
    if (form.has_guide) {
      const c = Number(form.guide_commission)
      if (!Number.isFinite(c) || c < 0) {
        toast.error('Rehber komisyonu geçersiz.')
        return
      }
    }

    setSaving(true)
    try {
      if (isEdit && initial) {
        const res = await fetch(`/api/admin/defter/${initial.id}`, {
          method: 'PATCH',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            plate: form.plate,
            payment_method: form.payment_method,
            sale_amount: sale,
            has_guide: form.has_guide,
            guide_commission: form.has_guide ? Number(form.guide_commission) : null,
            customer_paid: form.customer_paid,
            guide_paid: form.guide_paid,
            notes: form.notes.trim() || null,
            employee_id: form.employee_id || null,
          }),
        })
        const data = await res.json()
        if (!res.ok || !data.ok) {
          console.error('[defter update]', data)
          const detail = data.details ? ` — ${data.details}` : ''
          toast.error(`${data.message ?? 'Güncellenemedi.'}${detail}`)
          setSaving(false)
          return
        }
        toast.success(`${form.plate} kaydı güncellendi.`)
        onSaved()
      } else {
        const res = await fetch('/api/admin/defter', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            entry_date: date,
            plate: form.plate,
            employee_id: form.employee_id || null,
            payment_method: form.payment_method,
            sale_amount: sale,
            has_guide: form.has_guide,
            guide_commission: form.has_guide ? Number(form.guide_commission) : null,
            customer_paid: form.customer_paid,
            guide_paid: form.guide_paid,
            notes: form.notes.trim() || null,
          }),
        })
        const data = await res.json()
        if (!res.ok || !data.ok) {
          console.error('[defter create]', data)
          const detail = data.details ? ` — ${data.details}` : ''
          toast.error(`${data.message ?? 'Kayıt başarısız.'}${detail}`)
          setSaving(false)
          return
        }
        writePrefs(form)
        toast.success(`${form.plate} kaydı eklendi.`)
        if (again) {
          resetForNext()
          onSaved({ again: true })
          return
        }
        onSaved()
      }
    } catch (err) {
      console.error('[defter modal]', err)
      toast.error('Ağ hatası.')
      setSaving(false)
    }
  }

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    void submit(false)
  }

  const plateValid = !form.plate || isValidPlate(form.plate)
  const activePlatePreset = matchPlatePresetKey(form.plate)

  const modal = (
    <>
      <div onClick={onClose} aria-hidden className="defter-ledger-modal-backdrop" />
      <style>{`
        .pn-ledger-pay-row {
          display: flex;
          flex-wrap: wrap;
          gap: 8px;
        }
        .pn-ledger-pay-row .pn-ledger-pay-toggle {
          flex: 1 1 140px;
          min-height: 44px;
        }
        .pn-ledger-pay-toggle.is-on {
          background: var(--ad-forest) !important;
          border-color: var(--ad-forest) !important;
          color: var(--ad-cream) !important;
          font-weight: 600;
        }
        .pn-ledger-pay-toggle.is-off {
          background: var(--ad-surface) !important;
          border-color: var(--ad-line) !important;
          color: var(--ad-fg-muted) !important;
          font-weight: 500;
        }
        .pn-ledger-emp-chips {
          display: flex;
          flex-wrap: wrap;
          gap: 6px;
          margin-bottom: 8px;
        }
        .pn-ledger-emp-chip {
          min-height: 40px;
          padding: 8px 12px;
          border: 1px solid var(--ad-line);
          border-radius: var(--ad-radius-sm);
          background: var(--ad-surface);
          color: var(--ad-fg);
          font-size: 13px;
          cursor: pointer;
        }
        .pn-ledger-emp-chip.is-active {
          border-color: var(--ad-forest);
          background: color-mix(in srgb, var(--ad-forest) 8%, transparent);
          color: var(--ad-forest);
          font-weight: 600;
        }
        @media (max-width: 640px) {
          .pn-ledger-modal .pn-modal-footer {
            display: flex !important;
          }
          .pn-ledger-form { padding: 14px 16px 12px !important; }
        }
      `}</style>
      <div className="pn-modal-anchor">
      <div
        role="dialog"
        aria-label={isEdit ? 'Defter kaydını düzenle' : 'Yeni defter kaydı'}
        className="pn-ledger-modal"
      >
        <div style={{ padding: '12px 16px', paddingTop: 'max(12px, env(safe-area-inset-top, 0px))', borderBottom: '1px solid var(--ad-line-faint)', display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '12px', backgroundColor: 'var(--ad-surface)', flexShrink: 0 }}>
          <button
            type="button"
            onClick={onClose}
            aria-label="Kapat"
            className="pn-icon-btn"
            style={{ flexShrink: 0, minWidth: 44, minHeight: 44 }}
          >
            ✕
          </button>
          <div style={{ flex: 1, minWidth: 0, textAlign: 'center' }}>
            <p className="pn-eyebrow" style={{ marginBottom: '2px', fontSize: '9px' }}>
              {isEdit ? 'Düzenle' : 'Yeni kayıt'}
            </p>
            <h2 className="pn-display" style={{ fontSize: '16px', fontWeight: 500, color: 'var(--ad-fg)', margin: 0, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
              {isEdit ? formatPlateForDisplay(initial?.plate ?? '') : 'Deftere satış ekle'}
            </h2>
          </div>
          <button
            type="button"
            onClick={() => void submit(false)}
            disabled={saving}
            className="pn-btn pn-btn-primary"
            style={{ flexShrink: 0, padding: '9px 14px', fontSize: '12px', minWidth: '92px', minHeight: 44 }}
          >
            {saving ? '…' : isEdit ? 'Kaydet' : 'Ekle'}
          </button>
        </div>

        <form onSubmit={handleSubmit} className="pn-ledger-form" style={{ flex: 1, overflowY: 'auto', padding: '16px 20px', WebkitOverflowScrolling: 'touch' }}>
          <div style={{ marginBottom: '12px' }}>
            <label className="pn-label" htmlFor="plate">Plaka / Tur Etiketi</label>
            <div className="pn-ledger-plate-wrap">
              <input
                ref={plateRef}
                id="plate"
                type="text"
                required
                value={form.plate}
                onChange={(e) => handlePlateChange(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter') {
                    e.preventDefault()
                    saleRef.current?.focus()
                  }
                }}
                placeholder="34ABC1234 veya tur adı"
                className="pn-input pn-mono"
                style={{
                  textTransform: 'uppercase',
                  letterSpacing: '0.08em',
                  fontSize: '16px',
                  fontWeight: 500,
                  minHeight: 48,
                  borderColor: form.plate && !plateValid ? 'var(--ad-danger)' : undefined,
                }}
                autoComplete="off"
                spellCheck={false}
                enterKeyHint="next"
              />
              {form.plate ? (
                <button
                  type="button"
                  className="pn-ledger-plate-clear"
                  aria-label="Plakayı temizle"
                  onClick={clearPlate}
                >
                  ×
                </button>
              ) : null}
            </div>
            <div className="pn-ledger-plate-presets" role="group" aria-label="Hazır plaka etiketleri">
              {LEDGER_PLATE_PRESETS.map((preset) => (
                <button
                  key={preset.key}
                  type="button"
                  className={
                    activePlatePreset === preset.key
                      ? 'pn-ledger-plate-preset is-active'
                      : 'pn-ledger-plate-preset'
                  }
                  aria-pressed={activePlatePreset === preset.key}
                  onClick={() => handlePlateChange(preset.label)}
                >
                  {preset.label}
                </button>
              ))}
            </div>
            {form.plate && !plateValid ? (
              <p className="pn-mono" style={{ fontSize: '11px', color: 'var(--ad-danger)', marginTop: '4px' }}>
                Geçersiz format. Örn: 34BRK1234, MERCAN-KADIR veya BİLİNMEYEN
              </p>
            ) : null}
          </div>

          <div style={{ marginBottom: '12px' }}>
            <label className="pn-label" htmlFor="sale">Satış tutarı (TL)</label>
            <input
              ref={saleRef}
              id="sale"
              type="text"
              inputMode="decimal"
              autoComplete="off"
              spellCheck={false}
              required
              value={form.sale_amount}
              onBeforeInput={handleSaleAmountBeforeInput}
              onChange={handleSaleAmountInputChange}
              onBlur={handleSaleAmountBlur}
              onKeyDown={(e) => {
                if (e.key === 'Enter') {
                  e.preventDefault()
                  void submit(false)
                }
              }}
              placeholder="1250 veya 7675*2"
              className="pn-input pn-mono"
              style={{ fontSize: '18px', fontWeight: 500, minHeight: 48 }}
              enterKeyHint="done"
            />
            <p className="pn-mono" style={{ fontSize: '11px', color: 'var(--ad-fg-faint)', marginTop: '4px', lineHeight: 1.45 }}>
              {salePreview
                ? `Hesaplanan tutar: ${salePreview} TL`
                : 'Çarpım 7675*2, toplam 1500+1500, yan yana 1500/1500 yazılabilir.'}
            </p>
          </div>

          <div style={{ marginBottom: '12px' }}>
            <label className="pn-label">Ödeme</label>
            <div style={{ display: 'flex', gap: '6px' }}>
              <PaymentToggle
                active={form.payment_method === 'cash'}
                onClick={() => update('payment_method', 'cash')}
                label="Nakit"
              />
              <PaymentToggle
                active={form.payment_method === 'card'}
                onClick={() => update('payment_method', 'card')}
                label="Kart"
              />
            </div>
          </div>

          <div style={{ marginBottom: '12px', padding: '12px', border: '1px solid var(--ad-line-faint)', backgroundColor: 'var(--ad-surface-2)' }}>
            <ToggleRow
              label="Rehberle geldi"
              hint="Komisyon, seçili çalışanın rehber oranından gelir"
              checked={form.has_guide}
              onChange={handleHasGuideToggle}
            />
            {form.has_guide && (
              <div style={{ marginTop: '10px' }}>
                <div style={{ display: 'flex', alignItems: 'baseline', justifyContent: 'space-between', marginBottom: '6px' }}>
                  <label className="pn-label" htmlFor="comm" style={{ marginBottom: 0 }}>Komisyon tutarı (TL)</label>
                  {commissionAuto ? (
                    <span className="pn-mono" style={{ fontSize: '9px', letterSpacing: '0.12em', color: 'var(--ad-success)', textTransform: 'uppercase' }}>
                      otomatik
                    </span>
                  ) : (
                    <button
                      type="button"
                      onClick={resetCommissionAuto}
                      className="pn-mono"
                      style={{ fontSize: '9px', letterSpacing: '0.12em', color: 'var(--ad-gold-deep)', background: 'transparent', border: 'none', cursor: 'pointer', textTransform: 'uppercase', padding: 0 }}
                    >
                      otomatik moda dön
                    </button>
                  )}
                </div>
                <input
                  id="comm"
                  type="number"
                  step="0.01"
                  min="0"
                  value={form.guide_commission}
                  onChange={(e) => handleCommissionChange(e.target.value)}
                  placeholder="0"
                  className="pn-input pn-mono"
                  style={{ minHeight: 44 }}
                />
              </div>
            )}
          </div>

          <div style={{ marginBottom: '12px' }}>
            <label className="pn-label">İlgilenen çalışan</label>
            {!employeeQuickAdd ? (
              <>
                <div className="pn-ledger-emp-chips" role="listbox" aria-label="Çalışan seç">
                  {employees.map((emp) => (
                    <button
                      key={emp.id}
                      type="button"
                      className={form.employee_id === emp.id ? 'pn-ledger-emp-chip is-active' : 'pn-ledger-emp-chip'}
                      onClick={() => selectEmployee(emp.id)}
                    >
                      {emp.name}
                    </button>
                  ))}
                </div>
                {employees.length > 8 ? (
                  <SelectField
                    id="employee"
                    value={form.employee_id}
                    placeholder="Listeden seç"
                    aria-label="İlgilenen çalışan"
                    options={employees.map((emp) => ({ value: emp.id, label: emp.name }))}
                    onChange={selectEmployee}
                  />
                ) : null}
                <button
                  type="button"
                  onClick={() => setEmployeeQuickAdd(true)}
                  className="pn-btn pn-btn-ghost pn-btn-sm"
                >
                  + Yeni çalışan
                </button>
              </>
            ) : (
              <div style={{ display: 'flex', gap: '6px' }}>
                <input
                  type="text"
                  value={newEmpName}
                  onChange={(e) => setNewEmpName(e.target.value)}
                  placeholder="Çalışan adı"
                  className="pn-input"
                  style={{ flex: 1 }}
                  autoFocus
                  onKeyDown={(e) => { if (e.key === 'Enter') { e.preventDefault(); void handleQuickAddEmployee() } }}
                />
                <button type="button" onClick={() => void handleQuickAddEmployee()} className="pn-btn pn-btn-primary pn-btn-sm">Ekle</button>
                <button type="button" onClick={() => { setEmployeeQuickAdd(false); setNewEmpName('') }} className="pn-btn pn-btn-ghost pn-btn-sm">İptal</button>
              </div>
            )}
          </div>

          <div style={{ marginBottom: '12px' }}>
            <p className="pn-eyebrow-muted" style={{ marginBottom: '8px' }}>Ödeme durumu</p>
            <div className="pn-ledger-pay-row">
              <PaymentToggle
                active={form.customer_paid}
                onClick={() => update('customer_paid', !form.customer_paid)}
                label="Müşteri ödedi"
                compact
              />
              <PaymentToggle
                active={form.guide_paid}
                onClick={() => {
                  if (!form.has_guide) return
                  update('guide_paid', !form.guide_paid)
                }}
                label="Rehbere ödendi"
                compact
              />
            </div>
          </div>

          <div style={{ marginBottom: '8px' }}>
            {notesOpen ? (
              <>
                <label className="pn-label" htmlFor="notes">Not <span style={{ textTransform: 'lowercase', letterSpacing: 0, color: 'var(--ad-fg-faint)' }}>(isteğe bağlı)</span></label>
                <textarea
                  id="notes"
                  value={form.notes}
                  onChange={(e) => update('notes', e.target.value)}
                  className="pn-textarea"
                  rows={2}
                  placeholder="Kısa not"
                />
              </>
            ) : (
              <button
                type="button"
                className="pn-btn pn-btn-ghost pn-btn-sm"
                onClick={() => setNotesOpen(true)}
              >
                + Not ekle
              </button>
            )}
          </div>
        </form>

        <div className="pn-modal-footer" style={{ padding: '10px 16px', paddingBottom: 'max(10px, env(safe-area-inset-bottom, 0px))', borderTop: '1px solid var(--ad-line-faint)', display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '8px', backgroundColor: 'var(--ad-surface-2)', flexShrink: 0, flexWrap: 'wrap' }}>
          <span className="pn-mono pn-shortcut-hint" style={{ fontSize: '10px', color: 'var(--ad-fg-faint)', letterSpacing: '0.08em' }}>
            <span className="pn-kbd">esc</span> kapat · <span className="pn-kbd">⌘</span><span className="pn-kbd">Y</span> rehber · <span className="pn-kbd">⌘</span><span className="pn-kbd">↵</span> kaydet
          </span>
          <div style={{ display: 'flex', gap: '8px', marginLeft: 'auto' }}>
            <button type="button" onClick={onClose} className="pn-btn pn-btn-secondary pn-btn-sm">Vazgeç</button>
            {!isEdit ? (
              <button
                type="button"
                onClick={() => void submit(true)}
                disabled={saving}
                className="pn-btn pn-btn-secondary"
              >
                Ekle ve yeni
              </button>
            ) : null}
            <button
              type="button"
              onClick={() => void submit(false)}
              disabled={saving}
              className="pn-btn pn-btn-primary"
            >
              {saving ? 'Kaydediliyor…' : isEdit ? 'Kaydet' : 'Kaydı ekle'}
            </button>
          </div>
        </div>
      </div>
      </div>
    </>
  )

  if (typeof document === 'undefined') return null
  return createPortal(<div className="defter-ledger-modal-host">{modal}</div>, document.body)
}

function PaymentToggle({
  active,
  onClick,
  label,
  compact,
}: {
  active: boolean
  onClick: () => void
  label: string
  compact?: boolean
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-pressed={active}
      className={`${compact ? 'pn-ledger-pay-toggle' : 'pn-ledger-pay-toggle'} ${active ? 'is-on' : 'is-off'}`}
      style={{
        flex: 1,
        minHeight: 44,
        padding: compact ? '12px 10px' : '11px',
        fontSize: '13px',
        fontWeight: 500,
        borderRadius: 'var(--ad-radius-sm)',
        border: `1px solid ${active ? 'var(--ad-forest)' : 'var(--ad-line)'}`,
        backgroundColor: active ? 'var(--ad-forest)' : 'var(--ad-surface)',
        color: active ? 'var(--ad-cream)' : 'var(--ad-fg-muted)',
        cursor: 'pointer',
      }}
    >
      {active ? '✓ ' : ''}{label}
    </button>
  )
}

function ToggleRow({ label, hint, checked, onChange }: { label: string; hint?: string; checked: boolean; onChange: (v: boolean) => void }) {
  return (
    <label style={{ display: 'flex', alignItems: 'center', gap: '12px', cursor: 'pointer', minHeight: 44 }}>
      <span
        style={{
          width: '42px',
          height: '24px',
          borderRadius: '999px',
          backgroundColor: checked ? 'var(--ad-forest)' : 'var(--ad-line)',
          position: 'relative',
          flexShrink: 0,
        }}
      >
        <span
          style={{
            position: 'absolute',
            top: '3px',
            left: checked ? '21px' : '3px',
            width: '18px',
            height: '18px',
            borderRadius: '999px',
            backgroundColor: 'var(--ad-cream)',
            boxShadow: 'var(--ad-shadow-sm)',
          }}
        />
      </span>
      <span style={{ flex: 1 }}>
        <span style={{ color: 'var(--ad-fg)', fontSize: '14px', display: 'block', fontWeight: 500 }}>{label}</span>
        {hint && (
          <span style={{ fontSize: '12px', color: 'var(--ad-fg-faint)' }}>
            {hint}
          </span>
        )}
      </span>
      <input type="checkbox" checked={checked} onChange={(e) => onChange(e.target.checked)} style={{ display: 'none' }} />
    </label>
  )
}
