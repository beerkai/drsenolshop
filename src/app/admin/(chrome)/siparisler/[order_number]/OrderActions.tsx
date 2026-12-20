'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { toast } from '@/components/admin/toast/toast'
import { DEFAULT_COURIER_NAME, courierTrackingUrl } from '@/lib/courier'
import { SelectField } from '@/components/admin/ui/SelectField'

interface Props {
  orderId: string
  orderNumber: string
  status: string
  paymentStatus: string
  paymentMethod: string
  paymentRef: string | null
  trackingNumber: string | null
  isTest: boolean
}

const STATUS_OPTIONS = [
  { value: 'pending', label: 'Bekliyor' },
  { value: 'paid', label: 'Ödendi' },
  { value: 'preparing', label: 'Hazırlanıyor' },
  { value: 'shipped', label: 'Kargoda' },
  { value: 'delivered', label: 'Teslim Edildi' },
  { value: 'cancelled', label: 'İptal' },
  { value: 'refunded', label: 'İade' },
]

const PAYMENT_STATUS_OPTIONS = [
  { value: 'pending', label: 'Bekliyor' },
  { value: 'captured', label: 'Alındı' },
  { value: 'failed', label: 'Başarısız' },
  { value: 'refunded', label: 'İade' },
]

export default function OrderActions(props: Props) {
  const router = useRouter()
  const [status, setStatus] = useState(props.status)
  const [paymentStatus, setPaymentStatus] = useState(props.paymentStatus)
  const [trackingNumber, setTrackingNumber] = useState(props.trackingNumber ?? '')
  const [isTest, setIsTest] = useState(props.isTest)
  const [saving, setSaving] = useState(false)
  const trackingUrl = courierTrackingUrl(DEFAULT_COURIER_NAME, trackingNumber)

  async function handleSave() {
    setSaving(true)
    try {
      const res = await fetch(`/api/admin/orders/${props.orderId}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          status,
          payment_status: paymentStatus,
          tracking_number: trackingNumber || null,
          is_test: isTest,
        }),
      })
      const data = await res.json()
      if (!res.ok || !data.ok) {
        toast.error(data.message ?? 'Güncelleme başarısız.')
      } else {
        toast.success(`${props.orderNumber} güncellendi.`)
        router.refresh()
      }
    } catch {
      toast.error('Ağ hatası.')
    } finally {
      setSaving(false)
    }
  }

  return (
    <div className="pn-card">
      <p className="pn-eyebrow" style={{ marginBottom: '20px' }}>Aksiyonlar</p>

      <div style={{ marginBottom: '14px' }}>
        <label className="pn-label">Sipariş Durumu</label>
        <SelectField
          value={status}
          onChange={setStatus}
          allowEmpty={false}
          options={STATUS_OPTIONS.map((o) => ({ value: o.value, label: o.label }))}
          aria-label="Sipariş durumu"
        />
      </div>

      <div style={{ marginBottom: '14px' }}>
        <label className="pn-label">Ödeme Durumu</label>
        <SelectField
          value={paymentStatus}
          onChange={setPaymentStatus}
          allowEmpty={false}
          options={PAYMENT_STATUS_OPTIONS.map((o) => ({ value: o.value, label: o.label }))}
          aria-label="Ödeme durumu"
        />
      </div>

      <label
        style={{
          display: 'flex',
          alignItems: 'center',
          gap: '10px',
          marginBottom: '18px',
          cursor: 'pointer',
          fontSize: '13px',
          color: 'var(--ad-fg)',
        }}
      >
        <input
          type="checkbox"
          checked={isTest}
          onChange={(e) => setIsTest(e.target.checked)}
          style={{ width: '16px', height: '16px' }}
        />
        Test siparişi (raporlara dahil etme)
      </label>

      <div style={{ marginBottom: '18px' }}>
        <label className="pn-label">Kargo Takip No</label>
        <input
          type="text"
          value={trackingNumber}
          onChange={(e) => setTrackingNumber(e.target.value)}
          className="pn-input"
          placeholder={`${DEFAULT_COURIER_NAME} takip numarası`}
        />
        {trackingUrl ? (
          <a
            href={trackingUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="pn-mono"
            style={{
              display: 'inline-block',
              marginTop: '8px',
              fontSize: '11px',
              color: 'var(--ad-gold-deep)',
              letterSpacing: '0.04em',
            }}
          >
            {DEFAULT_COURIER_NAME} takip sayfasını aç
          </a>
        ) : null}
      </div>

      <button
        type="button"
        onClick={handleSave}
        disabled={saving}
        className="pn-btn pn-btn-primary"
        style={{ width: '100%' }}
      >
        {saving ? 'Kaydediliyor…' : 'Değişiklikleri Kaydet'}
      </button>

      <hr className="pn-divider" />

      <p className="pn-eyebrow-muted" style={{ marginBottom: '8px' }}>Ödeme Yöntemi</p>
      <p style={{ color: 'var(--ad-fg)', fontSize: '13px', margin: 0 }}>
        {props.paymentMethod === 'bank_transfer' ? 'Havale / EFT' : props.paymentMethod}
      </p>

      {props.paymentRef && (
        <>
          <p className="pn-eyebrow-muted" style={{ marginTop: '14px', marginBottom: '6px' }}>Ödeme Ref.</p>
          <p className="pn-mono" style={{ color: 'var(--ad-fg)', fontSize: '12px', margin: 0, wordBreak: 'break-all' }}>
            {props.paymentRef}
          </p>
        </>
      )}
    </div>
  )
}
