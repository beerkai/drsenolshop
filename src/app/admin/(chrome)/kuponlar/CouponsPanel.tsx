'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { toast } from '@/components/admin/toast/toast'
import { formatPrice } from '@/types'
import { formatCouponDateTimeTR, isoToIstanbulLocalInput } from '@/lib/coupon-datetime'
import { SelectField } from '@/components/admin/ui/SelectField'

export interface CouponRow {
  id: string
  code: string
  description: string | null
  discount_type: 'percent' | 'fixed'
  discount_value: number
  min_subtotal: number
  max_uses: number
  used_count: number
  valid_from: string | null
  valid_until: string | null
  is_active: boolean
  created_at: string
  order_usage_count?: number
  attributed_revenue?: number
}

function formatDiscount(c: CouponRow): string {
  return c.discount_type === 'percent' ? `%${c.discount_value}` : formatPrice(c.discount_value)
}

const emptyForm = () => ({
  code: '',
  description: '',
  discount_type: 'percent' as 'percent' | 'fixed',
  discount_value: '10',
  min_subtotal: '0',
  max_uses: '0',
  valid_from: '',
  valid_until: '',
})

export default function CouponsPanel({ initial }: { initial: CouponRow[] }) {
  const router = useRouter()
  const [creating, setCreating] = useState(false)
  const [form, setForm] = useState(emptyForm)
  const [pending, setPending] = useState<Set<string>>(new Set())
  const [editingId, setEditingId] = useState<string | null>(null)
  const [editForm, setEditForm] = useState({
    description: '',
    discount_type: 'percent' as 'percent' | 'fixed',
    discount_value: '10',
    min_subtotal: '0',
    max_uses: '0',
    valid_from: '',
    valid_until: '',
  })

  function resetCreate() {
    setForm(emptyForm())
  }

  function startEdit(c: CouponRow) {
    setEditingId(c.id)
    setEditForm({
      description: c.description ?? '',
      discount_type: c.discount_type,
      discount_value: String(c.discount_value),
      min_subtotal: String(c.min_subtotal),
      max_uses: String(c.max_uses),
      valid_from: isoToIstanbulLocalInput(c.valid_from),
      valid_until: isoToIstanbulLocalInput(c.valid_until),
    })
  }

  async function createCoupon(e: React.FormEvent) {
    e.preventDefault()
    if (creating) return
    setCreating(true)
    try {
      const res = await fetch('/api/admin/coupons', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          code: form.code,
          description: form.description,
          discount_type: form.discount_type,
          discount_value: Number(form.discount_value),
          min_subtotal: Number(form.min_subtotal),
          max_uses: Number(form.max_uses),
          valid_from: form.valid_from || null,
          valid_until: form.valid_until || null,
          is_active: true,
        }),
      })
      const data = await res.json()
      if (!res.ok || !data.ok) {
        toast.error(data.message ?? 'Oluşturulamadı.')
      } else {
        toast.success('İndirim kodu oluşturuldu.')
        resetCreate()
        router.refresh()
      }
    } catch {
      toast.error('Ağ hatası.')
    } finally {
      setCreating(false)
    }
  }

  async function saveEdit(c: CouponRow) {
    if (pending.has(c.id)) return
    setPending((s) => new Set(s).add(c.id))
    try {
      const res = await fetch(`/api/admin/coupons/${c.id}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          description: editForm.description,
          discount_type: editForm.discount_type,
          discount_value: Number(editForm.discount_value),
          min_subtotal: Number(editForm.min_subtotal),
          max_uses: Number(editForm.max_uses),
          valid_from: editForm.valid_from || null,
          valid_until: editForm.valid_until || null,
        }),
      })
      const data = await res.json()
      if (!res.ok || !data.ok) toast.error(data.message ?? 'Kaydedilemedi.')
      else {
        toast.success('Güncellendi.')
        setEditingId(null)
        router.refresh()
      }
    } catch {
      toast.error('Ağ hatası.')
    } finally {
      setPending((s) => {
        const n = new Set(s)
        n.delete(c.id)
        return n
      })
    }
  }

  async function toggle(c: CouponRow) {
    if (pending.has(c.id)) return
    setPending((s) => new Set(s).add(c.id))
    try {
      const res = await fetch(`/api/admin/coupons/${c.id}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ is_active: !c.is_active }),
      })
      const data = await res.json()
      if (!res.ok || !data.ok) toast.error(data.message ?? 'Güncellenemedi.')
      else {
        toast.success(c.is_active ? 'Pasifleştirildi.' : 'Aktifleştirildi.')
        router.refresh()
      }
    } catch {
      toast.error('Ağ hatası.')
    } finally {
      setPending((s) => {
        const n = new Set(s)
        n.delete(c.id)
        return n
      })
    }
  }

  async function remove(c: CouponRow) {
    if (pending.has(c.id)) return
    if (!confirm(`"${c.code}" kodunu silmek istediğinize emin misiniz?`)) return
    setPending((s) => new Set(s).add(c.id))
    try {
      const res = await fetch(`/api/admin/coupons/${c.id}`, { method: 'DELETE' })
      const data = await res.json()
      if (!res.ok || !data.ok) toast.error(data.message ?? 'Silinemedi.')
      else {
        toast.success('Silindi.')
        router.refresh()
      }
    } catch {
      toast.error('Ağ hatası.')
    } finally {
      setPending((s) => {
        const n = new Set(s)
        n.delete(c.id)
        return n
      })
    }
  }

  return (
    <>
      <div className="pn-card" style={{ marginBottom: '20px' }}>
        <p className="pn-eyebrow-muted" style={{ marginBottom: '12px' }}>Yeni indirim kodu</p>
        <p style={{ fontSize: '12px', color: 'var(--ad-fg-muted)', margin: '0 0 12px' }}>
          Minimum sepet tutarı kampanya indirimi sonrası ürün toplamına (kargo hariç) uygulanır. Yüzde indirimler aynı
          tabana göre hesaplanır. Tarih alanları{' '}
          <span lang="en">Europe/Istanbul</span> (UTC+3) saat dilimindedir.
        </p>
        <form onSubmit={createCoupon}>
          <div
            style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(auto-fit, minmax(160px, 1fr))',
              gap: '12px',
              marginBottom: '12px',
            }}
          >
            <div>
              <label className="pn-label">Kod</label>
              <input
                type="text"
                value={form.code}
                onChange={(e) => setForm((f) => ({ ...f, code: e.target.value.toUpperCase() }))}
                placeholder="HOSGELDIN10"
                className="pn-input pn-mono"
                style={{ letterSpacing: '0.08em' }}
                required
              />
            </div>
            <div>
              <label className="pn-label">İndirim tipi</label>
              <SelectField
                value={form.discount_type}
                onChange={(v) => setForm((f) => ({ ...f, discount_type: v as 'percent' | 'fixed' }))}
                allowEmpty={false}
                aria-label="İndirim tipi"
                options={[
                  { value: 'percent', label: 'Yüzde' },
                  { value: 'fixed', label: 'Sabit TL' },
                ]}
              />
            </div>
            <div>
              <label className="pn-label">{form.discount_type === 'percent' ? 'Yüzde (%)' : 'Tutar (TL)'}</label>
              <input
                type="number"
                min="0"
                step="0.01"
                max={form.discount_type === 'percent' ? 100 : undefined}
                value={form.discount_value}
                onChange={(e) => setForm((f) => ({ ...f, discount_value: e.target.value }))}
                className="pn-input pn-mono"
                required
              />
            </div>
            <div>
              <label className="pn-label">Min. sepet tutarı (TL)</label>
              <input
                type="number"
                min="0"
                step="0.01"
                value={form.min_subtotal}
                onChange={(e) => setForm((f) => ({ ...f, min_subtotal: e.target.value }))}
                className="pn-input pn-mono"
              />
            </div>
            <div>
              <label className="pn-label">Maks. kullanım (0 = sınırsız)</label>
              <input
                type="number"
                min="0"
                step="1"
                value={form.max_uses}
                onChange={(e) => setForm((f) => ({ ...f, max_uses: e.target.value }))}
                className="pn-input pn-mono"
              />
            </div>
            <div>
              <label className="pn-label">Başlangıç (opsiyonel)</label>
              <input
                type="datetime-local"
                value={form.valid_from}
                onChange={(e) => setForm((f) => ({ ...f, valid_from: e.target.value }))}
                className="pn-input pn-mono"
              />
            </div>
            <div>
              <label className="pn-label">Bitiş (opsiyonel)</label>
              <input
                type="datetime-local"
                value={form.valid_until}
                onChange={(e) => setForm((f) => ({ ...f, valid_until: e.target.value }))}
                className="pn-input pn-mono"
              />
            </div>
          </div>
          <div style={{ marginBottom: '12px' }}>
            <label className="pn-label">Açıklama (opsiyonel)</label>
            <input
              type="text"
              value={form.description}
              onChange={(e) => setForm((f) => ({ ...f, description: e.target.value }))}
              placeholder="Hoş geldin indirimi"
              className="pn-input"
            />
          </div>
          <button type="submit" disabled={creating} className="pn-btn pn-btn-primary">
            {creating ? 'Kaydediliyor…' : 'Kod oluştur'}
          </button>
        </form>
      </div>

      {initial.length === 0 ? (
        <div className="pn-card" style={{ textAlign: 'center', padding: '40px' }}>
          <p style={{ color: 'var(--ad-fg-muted)', fontSize: '14px' }}>Henüz indirim kodu yok.</p>
        </div>
      ) : (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
          {initial.map((c) => {
            const usage = c.order_usage_count ?? c.used_count
            const revenue = c.attributed_revenue ?? 0
            const isEditing = editingId === c.id

            return (
              <article key={c.id} className="pn-card" style={{ padding: '14px 16px' }}>
                <div
                  style={{
                    display: 'flex',
                    alignItems: 'flex-start',
                    justifyContent: 'space-between',
                    gap: '12px',
                    flexWrap: 'wrap',
                  }}
                >
                  <div style={{ minWidth: 0, flex: '1 1 220px' }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '4px', flexWrap: 'wrap' }}>
                      <span
                        className="pn-mono"
                        style={{ fontSize: '14px', color: 'var(--ad-fg)', letterSpacing: '0.08em', fontWeight: 600 }}
                      >
                        {c.code}
                      </span>
                      <span
                        className="pn-mono"
                        style={{
                          fontSize: '10px',
                          letterSpacing: '0.2em',
                          textTransform: 'uppercase',
                          color: c.is_active ? 'var(--ad-success)' : 'var(--ad-danger)',
                        }}
                      >
                        {c.is_active ? 'Aktif' : 'Pasif'}
                      </span>
                    </div>
                    {c.description && !isEditing && (
                      <p style={{ color: 'var(--ad-fg-muted)', fontSize: '13px', margin: '4px 0' }}>{c.description}</p>
                    )}
                    {!isEditing && (
                      <>
                        <p className="pn-mono" style={{ fontSize: '11px', color: 'var(--ad-fg-faint)', margin: '4px 0 8px' }}>
                          {formatDiscount(c)} · min. {formatPrice(c.min_subtotal)} · kota {c.used_count}/
                          {c.max_uses || '∞'} · başlangıç {formatCouponDateTimeTR(c.valid_from)} · bitiş{' '}
                          {formatCouponDateTimeTR(c.valid_until)}
                        </p>
                        <div style={{ display: 'flex', gap: '16px', flexWrap: 'wrap' }}>
                          <div>
                            <p className="pn-eyebrow-muted" style={{ marginBottom: 2, fontSize: '10px' }}>
                              Kullanım sayısı
                            </p>
                            <p className="pn-mono" style={{ margin: 0, fontSize: '15px' }}>
                              {usage}
                            </p>
                            <p style={{ margin: 0, fontSize: '10px', color: 'var(--ad-fg-faint)' }}>İptal/iade hariç</p>
                          </div>
                          <div>
                            <p className="pn-eyebrow-muted" style={{ marginBottom: 2, fontSize: '10px' }}>
                              Getirdiği ciro
                            </p>
                            <p className="pn-mono" style={{ margin: 0, fontSize: '15px', color: 'var(--ad-gold)' }}>
                              {formatPrice(revenue)}
                            </p>
                          </div>
                        </div>
                      </>
                    )}
                  </div>
                  <div style={{ display: 'flex', gap: '6px', flexWrap: 'wrap' }}>
                    <button type="button" onClick={() => (isEditing ? setEditingId(null) : startEdit(c))} className="pn-btn" style={{ fontSize: '11px' }}>
                      {isEditing ? 'Vazgeç' : 'Düzenle'}
                    </button>
                    <button
                      type="button"
                      onClick={() => toggle(c)}
                      disabled={pending.has(c.id)}
                      className="pn-btn"
                      style={{ fontSize: '11px' }}
                    >
                      {c.is_active ? 'Pasifleştir' : 'Aktifleştir'}
                    </button>
                    <button
                      type="button"
                      onClick={() => remove(c)}
                      disabled={pending.has(c.id)}
                      className="pn-btn"
                      style={{ fontSize: '11px', borderColor: 'var(--ad-danger)', color: 'var(--ad-danger)' }}
                    >
                      Sil
                    </button>
                  </div>
                </div>

                {isEditing && (
                  <div style={{ marginTop: '14px', paddingTop: '14px', borderTop: '1px solid var(--ad-line-faint)' }}>
                    <div
                      style={{
                        display: 'grid',
                        gridTemplateColumns: 'repeat(auto-fit, minmax(140px, 1fr))',
                        gap: '10px',
                        marginBottom: '10px',
                      }}
                    >
                      <div>
                        <label className="pn-label">Tip</label>
                        <SelectField
                          value={editForm.discount_type}
                          onChange={(v) =>
                            setEditForm((f) => ({ ...f, discount_type: v as 'percent' | 'fixed' }))
                          }
                          allowEmpty={false}
                          aria-label="İndirim tipi"
                          options={[
                            { value: 'percent', label: 'Yüzde' },
                            { value: 'fixed', label: 'Sabit TL' },
                          ]}
                        />
                      </div>
                      <div>
                        <label className="pn-label">Değer</label>
                        <input
                          type="number"
                          min="0"
                          step="0.01"
                          value={editForm.discount_value}
                          onChange={(e) => setEditForm((f) => ({ ...f, discount_value: e.target.value }))}
                          className="pn-input pn-mono"
                        />
                      </div>
                      <div>
                        <label className="pn-label">Min. sepet (TL)</label>
                        <input
                          type="number"
                          min="0"
                          step="0.01"
                          value={editForm.min_subtotal}
                          onChange={(e) => setEditForm((f) => ({ ...f, min_subtotal: e.target.value }))}
                          className="pn-input pn-mono"
                        />
                      </div>
                      <div>
                        <label className="pn-label">Maks. kullanım</label>
                        <input
                          type="number"
                          min="0"
                          value={editForm.max_uses}
                          onChange={(e) => setEditForm((f) => ({ ...f, max_uses: e.target.value }))}
                          className="pn-input pn-mono"
                        />
                      </div>
                      <div>
                        <label className="pn-label">Başlangıç</label>
                        <input
                          type="datetime-local"
                          value={editForm.valid_from}
                          onChange={(e) => setEditForm((f) => ({ ...f, valid_from: e.target.value }))}
                          className="pn-input pn-mono"
                        />
                      </div>
                      <div>
                        <label className="pn-label">Bitiş</label>
                        <input
                          type="datetime-local"
                          value={editForm.valid_until}
                          onChange={(e) => setEditForm((f) => ({ ...f, valid_until: e.target.value }))}
                          className="pn-input pn-mono"
                        />
                      </div>
                    </div>
                    <div style={{ marginBottom: '10px' }}>
                      <label className="pn-label">Açıklama</label>
                      <input
                        type="text"
                        value={editForm.description}
                        onChange={(e) => setEditForm((f) => ({ ...f, description: e.target.value }))}
                        className="pn-input"
                      />
                    </div>
                    <button
                      type="button"
                      className="pn-btn pn-btn-primary"
                      disabled={pending.has(c.id)}
                      onClick={() => saveEdit(c)}
                    >
                      Kaydet
                    </button>
                  </div>
                )}
              </article>
            )
          })}
        </div>
      )}
    </>
  )
}