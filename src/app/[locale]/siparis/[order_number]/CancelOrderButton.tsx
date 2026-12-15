'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'

interface Props {
  orderNumber: string
  email: string
}

export default function CancelOrderButton({ orderNumber, email }: Props) {
  const router = useRouter()
  const [confirming, setConfirming] = useState(false)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)

  async function handleCancel() {
    if (loading) return
    setError(null)
    setLoading(true)
    try {
      const res = await fetch(`/api/orders/${encodeURIComponent(orderNumber)}/cancel`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email }),
      })
      const data = await res.json()
      if (!res.ok || !data.ok) {
        setError(data.message ?? 'İptal işlemi başarısız.')
        setLoading(false)
        return
      }
      router.refresh()
    } catch {
      setError('Sunucuya bağlanılamadı.')
      setLoading(false)
    }
  }

  const dangerBorder = 'color-mix(in srgb, var(--color-alert-soft) 45%, var(--color-outline))'

  if (!confirming) {
    return (
      <div className="brand-ui">
        <button
          type="button"
          onClick={() => setConfirming(true)}
          className="inline-flex min-h-11 items-center rounded-brand-pill border px-[22px] py-3 font-nav-caps text-nav-caps uppercase tracking-[0.16em] transition-colors"
          style={{
            borderColor: dangerBorder,
            color: 'var(--color-alert-soft)',
            backgroundColor: 'transparent',
          }}
        >
          Siparişi İptal Et
        </button>
      </div>
    )
  }

  return (
    <div
      className="brand-ui mx-auto max-w-[420px] text-left"
      role="dialog"
      aria-label="Sipariş iptal onayı"
    >
      <div
        className="radius-brand-lg p-5"
        style={{
          border: `1px solid ${dangerBorder}`,
          backgroundColor: 'color-mix(in srgb, var(--color-alert-soft) 8%, var(--color-surface-container-low))',
        }}
      >
        <p
          className="mb-3 font-nav-caps text-nav-caps uppercase tracking-[0.2em]"
          style={{ color: 'var(--color-alert-soft)' }}
        >
          Onay
        </p>
        <p className="mb-[18px] font-body-md text-body-md leading-relaxed text-on-surface-variant">
          Bu siparişi iptal etmek istediğinize emin misiniz? Bu işlem geri alınamaz.
        </p>
        {error ? (
          <div
            role="alert"
            className="mb-3.5 rounded-brand-lg border px-3 py-2.5 font-body-md text-body-md text-on-surface"
            style={{
              borderColor: 'var(--color-alert-soft)',
              backgroundColor: 'color-mix(in srgb, var(--color-alert-soft) 12%, var(--color-surface))',
            }}
          >
            {error}
          </div>
        ) : null}
        <div className="flex flex-wrap gap-2.5">
          <button
            type="button"
            onClick={handleCancel}
            disabled={loading}
            className="auth-submit inline-flex min-h-11 items-center rounded-brand-pill px-5 py-3 font-nav-caps text-nav-caps uppercase tracking-[0.16em] text-on-primary disabled:cursor-wait disabled:opacity-70"
            style={{ backgroundColor: 'var(--color-alert-soft)', border: '1px solid var(--color-alert-soft)' }}
          >
            {loading ? 'İptal ediliyor…' : 'Evet, iptal et'}
          </button>
          <button
            type="button"
            onClick={() => {
              setConfirming(false)
              setError(null)
            }}
            disabled={loading}
            className="inline-flex min-h-11 items-center rounded-brand-pill border border-outline bg-transparent px-5 py-3 font-nav-caps text-nav-caps uppercase tracking-[0.16em] text-on-surface-variant"
          >
            Vazgeç
          </button>
        </div>
      </div>
    </div>
  )
}