'use client'

import { useState, useEffect, useRef } from 'react'
import { toast } from '@/components/admin/toast/toast'
import type { Employee, LedgerEntry } from '@/lib/ledger'
import { normalizePlate, isValidPlate, guideCommissionRate, parseSaleAmount, saleAmountTl, formatPlateForDisplay } from '@/lib/ledger-input'

interface Props {
  date: string
  employees: Employee[]
  initial: LedgerEntry | null
  onClose: () => void
  onSaved: () => void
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

const DEFAULT_FORM: FormState = {
  plate: '',
  employee_id: '',
  payment_method: 'cash',
  sale_amount: '',
  has_guide: false,
  guide_commission: '',
  customer_paid: true,    // varsayılan: müşteri ödedi
  guide_paid: true,       // varsayılan: rehbere ödendi (rehberli satışlarda)
  notes: '',
}

/** Komisyon, seçili çalışanın oranıyla örtüşüyor mu? Oran yoksa %50. */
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

export default function LedgerEntryModal({ date, employees, initial, onClose, onSaved }: Props) {
  const plateRef = useRef<HTMLInputElement>(null)
  const [form, setForm] = useState<FormState>(() => {
    if (!initial) return DEFAULT_FORM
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
  })

  // Komisyon "auto" mu? — true ise sale_amount değiştikçe komisyon güncellenir.
  // Toggle ilk açıldığında auto'ya geçer. Kullanıcı manuel değiştirirse auto kapanır.
  const [commissionAuto, setCommissionAuto] = useState(
    initial
      ? initial.has_guide && initial.guide_commission != null && isRateOf(String(initial.guide_commission), String(initial.sale_amount), rateOf(employees, initial.employee_id ?? ''))
      : true
  )

  const [saving, setSaving] = useState(false)
  const [employeeQuickAdd, setEmployeeQuickAdd] = useState(false)
  const [newEmpName, setNewEmpName] = useState('')

  const isEdit = !!initial

  // Plaka inputuna otomatik focus
  useEffect(() => { plateRef.current?.focus() }, [])

  // Esc → kapat
  useEffect(() => {
    function onKey(e: KeyboardEvent) {
      if (e.key === 'Escape') onClose()
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [onClose])

  // Body scroll lock
  useEffect(() => {
    const prev = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    return () => { document.body.style.overflow = prev }
  }, [])

  function update<K extends keyof FormState>(key: K, value: FormState[K]) {
    setForm((prev) => ({ ...prev, [key]: value }))
  }

  /** sale_amount değişince, eğer auto modda VE rehber açıksa komisyonu güncelle */
  function handleSaleAmountChange(v: string) {
    setForm((prev) => {
      const next = { ...prev, sale_amount: v }
      if (prev.has_guide && commissionAuto) {
        const tl = saleAmountTl(v)
        if (tl != null) next.guide_commission = formatCommission(v, rateOf(employees, prev.employee_id))
      }
      return next
    })
  }

  function handleSaleAmountBlur() {
    if (!form.sale_amount.trim()) return
    const parsed = parseSaleAmount(form.sale_amount)
    if (!parsed.ok) {
      toast.error(parsed.message)
      return
    }
    setForm((prev) => {
      const next = { ...prev, sale_amount: parsed.display }
      if (prev.has_guide && commissionAuto) {
        next.guide_commission = formatCommission(parsed.display, rateOf(employees, prev.employee_id))
      }
      return next
    })
  }

  /** Rehber toggle değişince: açılınca otomatik yarı tutar; kapanınca temizle */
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
        guide_paid: false,
      }))
      setCommissionAuto(true) // bir dahaki açılışta tekrar auto başlar
    }
  }

  /** Komisyon inputu kullanıcı tarafından değişti → auto modu kapat */
  function handleCommissionChange(v: string) {
    setCommissionAuto(false)
    setForm((prev) => ({ ...prev, guide_commission: v }))
  }

  /** Auto modu manuel tekrar aç (komisyon = sale / 2) */
  function resetCommissionAuto() {
    setCommissionAuto(true)
    setForm((prev) => ({ ...prev, guide_commission: formatCommission(prev.sale_amount, rateOf(employees, prev.employee_id)) }))
  }

  function handlePlateChange(raw: string) {
    update('plate', formatPlateForDisplay(normalizePlate(raw)))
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
      // Employee'leri yenilemek için sayfayı refresh edeceğiz — şimdilik
      // listede yok ama seçili yapabiliriz, sayfa refresh edince düzelir
      update('employee_id', data.employee.id)
      setEmployeeQuickAdd(false)
      setNewEmpName('')
      // Sayfayı yenilemiyoruz; modal kalsın, kullanıcı kaydet butonuna basınca onSaved çalışır.
    } catch {
      toast.error('Ağ hatası.')
    }
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    if (saving) return

    // Client-side validasyon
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
        // Edit — PATCH
        const res = await fetch(`/api/admin/defter/${initial.id}`, {
          method: 'PATCH',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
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
        // Create — POST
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
        toast.success(`${form.plate} kaydı eklendi.`)
        onSaved()
      }
    } catch (err) {
      console.error('[defter modal]', err)
      toast.error('Ağ hatası.')
      setSaving(false)
    }
  }

  const plateValid = !form.plate || isValidPlate(form.plate)

  return (
    <>
      <div
        onClick={onClose}
        aria-hidden
        style={{ position: 'fixed', inset: 0, backgroundColor: 'rgba(10,9,8,0.45)', backdropFilter: 'blur(3px)', zIndex: 80 }}
      />
      <style>{`
        @media (max-width: 640px) {
          .pn-ledger-modal {
            top: 0 !important;
            left: 0 !important;
            transform: none !important;
            width: 100% !important;
            max-width: 100% !important;
            max-height: 100vh !important;
            max-height: 100dvh !important;
            height: 100vh !important;
            height: 100dvh !important;
            border: none !important;
          }
          /* Mobile'da alt footer gizle — Kaydet zaten üstte */
          .pn-modal-footer { display: none !important; }
          /* Compact form padding */
          .pn-ledger-form { padding: 14px 16px !important; }
          .pn-ledger-form > div { margin-bottom: 12px !important; }
        }
      `}</style>
      <div
        role="dialog"
        aria-label={isEdit ? 'Defter kaydını düzenle' : 'Yeni defter kaydı'}
        className="pn-ledger-modal"
        style={{
          position: 'fixed',
          top: '6vh',
          left: '50%',
          transform: 'translateX(-50%)',
          width: 'calc(100% - 32px)',
          maxWidth: '620px',
          maxHeight: '88vh',
          backgroundColor: 'var(--ad-surface)',
          border: '1px solid var(--ad-line)',
          boxShadow: '0 24px 64px rgba(0,0,0,0.18)',
          zIndex: 90,
          display: 'flex',
          flexDirection: 'column',
          animation: 'pn-fadeup 0.2s ease-out both',
        }}
      >
        {/* Header — sticky-top action bar */}
        <div style={{ padding: '14px 18px', borderBottom: '1px solid var(--ad-line-faint)', display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '12px', backgroundColor: 'var(--ad-surface)', flexShrink: 0 }}>
          <button
            type="button"
            onClick={onClose}
            aria-label="Kapat"
            className="pn-icon-btn"
            style={{ flexShrink: 0 }}
          >
            ✕
          </button>
          <div style={{ flex: 1, minWidth: 0, textAlign: 'center' }}>
            <p className="pn-eyebrow" style={{ marginBottom: '2px', fontSize: '9px' }}>
              {isEdit ? 'Düzenle' : 'Yeni Kayıt'}
            </p>
            <h2 className="pn-display" style={{ fontSize: '16px', fontWeight: 500, color: 'var(--ad-fg)', margin: 0, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
              Defter Kaydı
            </h2>
          </div>
          <button
            type="button"
            onClick={(e) => handleSubmit(e as unknown as React.FormEvent)}
            disabled={saving}
            className="pn-btn pn-btn-primary"
            style={{ flexShrink: 0, padding: '9px 14px', fontSize: '11px', letterSpacing: '0.18em', minWidth: '92px' }}
          >
            {saving ? '…' : isEdit ? 'Kaydet' : '+ Ekle'}
          </button>
        </div>

        {/* Form */}
        <form onSubmit={handleSubmit} className="pn-ledger-form" style={{ flex: 1, overflowY: 'auto', padding: '20px 24px', WebkitOverflowScrolling: 'touch' }}>
          {/* Plaka / Etiket */}
          <div style={{ marginBottom: '14px' }}>
            <label className="pn-label" htmlFor="plate">Plaka / Tur Etiketi</label>
            <input
              ref={plateRef}
              id="plate"
              type="text"
              required
              value={form.plate}
              onChange={(e) => handlePlateChange(e.target.value)}
              placeholder="34BRK1234 · MERCAN-KADIR · BİLİNMEYEN"
              className="pn-input pn-mono"
              style={{
                textTransform: 'uppercase',
                letterSpacing: '0.08em',
                fontSize: '15px',
                fontWeight: 500,
                borderColor: form.plate && !plateValid ? 'var(--ad-danger)' : undefined,
              }}
              autoComplete="off"
              spellCheck={false}
              disabled={isEdit}
            />
            <p className="pn-mono" style={{ fontSize: '10px', color: form.plate && !plateValid ? 'var(--ad-danger)' : 'var(--ad-fg-faint)', marginTop: '4px', letterSpacing: '0.05em', lineHeight: 1.5 }}>
              {form.plate && !plateValid
                ? 'Geçersiz format. Örn: 34BRK1234, MERCAN-KADIR veya BİLİNMEYEN'
                : 'Plaka, tur etiketi veya plakası bilinmeyen müşteri için BİLİNMEYEN. Boşluk ve özel karakter yok, tire serbest.'}
            </p>
          </div>

          {/* Çalışan */}
          <div style={{ marginBottom: '14px' }}>
            <label className="pn-label" htmlFor="employee">İlgilenen Çalışan</label>
            {!employeeQuickAdd ? (
              <>
                <select
                  id="employee"
                  value={form.employee_id}
                  onChange={(e) => {
                    const employeeId = e.target.value
                    setForm((prev) => {
                      const next = { ...prev, employee_id: employeeId }
                      if (prev.has_guide && commissionAuto) {
                        next.guide_commission = formatCommission(prev.sale_amount, rateOf(employees, employeeId))
                      }
                      return next
                    })
                  }}
                  className="pn-select"
                >
                  <option value="">— Seçiniz —</option>
                  {employees.map((emp) => (
                    <option key={emp.id} value={emp.id}>{emp.name}</option>
                  ))}
                </select>
                <button
                  type="button"
                  onClick={() => setEmployeeQuickAdd(true)}
                  className="pn-btn pn-btn-ghost pn-btn-sm"
                  style={{ marginTop: '6px' }}
                >
                  + Yeni Çalışan Ekle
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
                  onKeyDown={(e) => { if (e.key === 'Enter') { e.preventDefault(); handleQuickAddEmployee() } }}
                />
                <button type="button" onClick={handleQuickAddEmployee} className="pn-btn pn-btn-primary pn-btn-sm">Ekle</button>
                <button type="button" onClick={() => { setEmployeeQuickAdd(false); setNewEmpName('') }} className="pn-btn pn-btn-ghost pn-btn-sm">İptal</button>
              </div>
            )}
          </div>

          {/* Ödeme yöntemi */}
          <div style={{ marginBottom: '14px' }}>
            <label className="pn-label">Ödeme Yöntemi</label>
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

          {/* Satış miktarı */}
          <div style={{ marginBottom: '14px' }}>
            <label className="pn-label" htmlFor="sale">Satış Miktarı (TL)</label>
            <input
              id="sale"
              type="text"
              inputMode="text"
              autoComplete="off"
              spellCheck={false}
              required
              value={form.sale_amount}
              onChange={(e) => handleSaleAmountChange(e.target.value)}
              onBlur={handleSaleAmountBlur}
              placeholder="1250,50 veya 7675*2"
              className="pn-input pn-mono"
              style={{ fontSize: '15px', fontWeight: 500 }}
            />
          </div>

          {/* Rehber */}
          <div style={{ marginBottom: '14px', padding: '14px', border: '1px solid var(--ad-line-faint)', backgroundColor: 'var(--ad-surface-2)' }}>
            <ToggleRow
              label="Rehberle geldi"
              hint="Komisyon, seçili çalışanın rehber oranıdır"
              checked={form.has_guide}
              onChange={handleHasGuideToggle}
            />
            {form.has_guide && (
              <div style={{ marginTop: '10px' }}>
                <div style={{ display: 'flex', alignItems: 'baseline', justifyContent: 'space-between', marginBottom: '6px' }}>
                  <label className="pn-label" htmlFor="comm" style={{ marginBottom: 0 }}>Rehber Komisyonu (TL)</label>
                  {commissionAuto ? (
                    <span className="pn-mono" style={{ fontSize: '9px', letterSpacing: '0.18em', color: 'var(--ad-success)', textTransform: 'uppercase' }}>
                      otomatik · satışın 1/2'si
                    </span>
                  ) : (
                    <button
                      type="button"
                      onClick={resetCommissionAuto}
                      className="pn-mono"
                      style={{ fontSize: '9px', letterSpacing: '0.18em', color: 'var(--ad-gold-deep)', background: 'transparent', border: 'none', cursor: 'pointer', textTransform: 'uppercase', padding: 0 }}
                    >
                      otomatik moda dön ↻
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
                />
                <p className="pn-mono" style={{ fontSize: '10px', color: 'var(--ad-fg-faint)', marginTop: '4px', letterSpacing: '0.05em' }}>
                  Seçili çalışanın rehber oranı otomatik gelir; istersen düzenleyebilirsin. Oran tanımlı değilse %50 kullanılır.
                </p>
              </div>
            )}
          </div>

          {/* Ödeme durumu checkbox'ları */}
          <div style={{ marginBottom: '14px', padding: '14px', border: '1px solid var(--ad-line-faint)' }}>
            <p className="pn-eyebrow-muted" style={{ marginBottom: '10px' }}>Ödeme Durumu</p>
            <CheckboxRow
              label="Müşteriden ödeme alındı"
              checked={form.customer_paid}
              onChange={(v) => update('customer_paid', v)}
            />
            {form.has_guide && (
              <CheckboxRow
                label="Rehbere ödeme yapıldı"
                checked={form.guide_paid}
                onChange={(v) => update('guide_paid', v)}
              />
            )}
          </div>

          {/* Notlar */}
          <div style={{ marginBottom: '14px' }}>
            <label className="pn-label" htmlFor="notes">Ekstra Notlar <span style={{ textTransform: 'lowercase', letterSpacing: 0, color: 'var(--ad-fg-faint)' }}>(opsiyonel)</span></label>
            <textarea
              id="notes"
              value={form.notes}
              onChange={(e) => update('notes', e.target.value)}
              className="pn-textarea"
              rows={3}
              placeholder="Ekstrem durumlar için..."
            />
          </div>
        </form>

        {/* Footer — sadece masaüstünde tam, mobile'da kompakt (Kaydet butonu zaten üstte) */}
        <div className="pn-modal-footer" style={{ padding: '12px 18px', borderTop: '1px solid var(--ad-line-faint)', display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '12px', backgroundColor: 'var(--ad-surface-2)', flexShrink: 0 }}>
          <span className="pn-mono pn-shortcut-hint" style={{ fontSize: '10px', color: 'var(--ad-fg-faint)', letterSpacing: '0.08em' }}>
            <span className="pn-kbd">esc</span> kapat · <span className="pn-kbd">⌘</span><span className="pn-kbd">↵</span> kaydet
          </span>
          <div style={{ display: 'flex', gap: '8px' }}>
            <button type="button" onClick={onClose} className="pn-btn pn-btn-secondary pn-btn-sm">Vazgeç</button>
            <button
              type="button"
              onClick={(e) => handleSubmit(e as unknown as React.FormEvent)}
              disabled={saving}
              className="pn-btn pn-btn-primary"
            >
              {saving ? 'Kaydediliyor…' : isEdit ? 'Değişiklikleri Kaydet' : '+ Kaydı Ekle'}
            </button>
          </div>
        </div>
      </div>
    </>
  )
}

function PaymentToggle({ active, onClick, label }: { active: boolean; onClick: () => void; label: string }) {
  return (
    <button
      type="button"
      onClick={onClick}
      style={{
        flex: 1,
        padding: '11px',
        fontFamily: 'var(--font-jetbrains), monospace',
        fontSize: '12px',
        letterSpacing: '0.15em',
        textTransform: 'uppercase',
        border: `1px solid ${active ? 'var(--ad-gold)' : 'var(--ad-line)'}`,
        backgroundColor: active ? 'var(--ad-gold-faint)' : 'var(--ad-surface)',
        color: active ? 'var(--ad-gold-deep)' : 'var(--ad-fg-muted)',
        cursor: 'pointer',
        transition: 'all 120ms',
      }}
    >
      {label}
    </button>
  )
}

function ToggleRow({ label, hint, checked, onChange }: { label: string; hint?: string; checked: boolean; onChange: (v: boolean) => void }) {
  return (
    <label style={{ display: 'flex', alignItems: 'center', gap: '12px', cursor: 'pointer' }}>
      <span
        style={{
          width: '34px',
          height: '20px',
          backgroundColor: checked ? 'var(--ad-gold)' : 'var(--ad-line)',
          position: 'relative',
          transition: 'background-color 160ms',
          flexShrink: 0,
        }}
      >
        <span
          style={{
            position: 'absolute',
            top: '2px',
            left: checked ? '16px' : '2px',
            width: '16px',
            height: '16px',
            backgroundColor: checked ? 'var(--ad-primary)' : 'var(--ad-surface)',
            transition: 'left 160ms, background-color 160ms',
            boxShadow: '0 1px 2px rgba(0,0,0,0.1)',
          }}
        />
      </span>
      <span style={{ flex: 1 }}>
        <span style={{ color: 'var(--ad-fg)', fontSize: '13px', display: 'block', fontWeight: 500 }}>{label}</span>
        {hint && (
          <span className="pn-mono" style={{ fontSize: '10px', color: 'var(--ad-fg-faint)', letterSpacing: '0.05em' }}>
            {hint}
          </span>
        )}
      </span>
      <input type="checkbox" checked={checked} onChange={(e) => onChange(e.target.checked)} style={{ display: 'none' }} />
    </label>
  )
}

function CheckboxRow({ label, checked, onChange }: { label: string; checked: boolean; onChange: (v: boolean) => void }) {
  return (
    <label style={{ display: 'flex', alignItems: 'center', gap: '10px', cursor: 'pointer', padding: '6px 0' }}>
      <span
        style={{
          width: '18px',
          height: '18px',
          border: `1px solid ${checked ? 'var(--ad-gold)' : 'var(--ad-line-strong)'}`,
          backgroundColor: checked ? 'var(--ad-gold)' : 'var(--ad-surface)',
          display: 'inline-flex',
          alignItems: 'center',
          justifyContent: 'center',
          flexShrink: 0,
          color: 'var(--ad-primary)',
          fontFamily: 'var(--font-jetbrains), monospace',
          fontSize: '12px',
          fontWeight: 700,
        }}
      >
        {checked && '✓'}
      </span>
      <span style={{ color: 'var(--ad-fg)', fontSize: '13px' }}>{label}</span>
      <input type="checkbox" checked={checked} onChange={(e) => onChange(e.target.checked)} style={{ display: 'none' }} />
    </label>
  )
}
