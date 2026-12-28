'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { toast } from '@/components/admin/toast/toast'
import { Badge } from '@/components/admin/ui/Badge'
import AdminReviewComposer, {
  ReviewFormFields,
  reviewRowToFormState,
  type AdminProductOption,
  type ReviewFormState,
} from './AdminReviewComposer'

export interface AdminReviewRow {
  id: string
  product_id: string
  product_name: string | null
  product_slug: string | null
  customer_email: string
  customer_name: string | null
  rating: number
  title: string | null
  body: string | null
  is_approved: boolean
  is_verified_purchase: boolean
  created_at: string
  is_curated: boolean
}

type Filter = 'pending' | 'approved' | 'all'

function formatDate(iso: string): string {
  try {
    return new Date(iso).toLocaleString('tr-TR', { day: '2-digit', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit' })
  } catch {
    return iso
  }
}

export default function ReviewModerationList({
  initial,
  products,
}: {
  initial: AdminReviewRow[]
  products: AdminProductOption[]
}) {
  const router = useRouter()
  const [filter, setFilter] = useState<Filter>('pending')
  const [pending, setPending] = useState<Set<string>>(new Set())
  const [editingId, setEditingId] = useState<string | null>(null)
  const [editForm, setEditForm] = useState<ReviewFormState | null>(null)
  const [savingEdit, setSavingEdit] = useState(false)

  const visible = initial.filter((r) =>
    filter === 'all' ? true : filter === 'pending' ? !r.is_approved : r.is_approved
  )

  async function setApproved(id: string, approved: boolean) {
    if (pending.has(id)) return
    setPending((s) => new Set(s).add(id))
    try {
      const res = await fetch(`/api/admin/reviews/${id}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ is_approved: approved }),
      })
      const data = await res.json()
      if (!res.ok || !data.ok) {
        toast.error(data.message ?? 'Güncellenemedi.')
      } else {
        toast.success(approved ? 'Onaylandı.' : 'Onay kaldırıldı.')
        router.refresh()
      }
    } catch {
      toast.error('Ağ hatası.')
    } finally {
      setPending((s) => { const n = new Set(s); n.delete(id); return n })
    }
  }

  function startEdit(r: AdminReviewRow) {
    setEditingId(r.id)
    setEditForm(reviewRowToFormState(r))
  }

  function cancelEdit() {
    setEditingId(null)
    setEditForm(null)
  }

  async function saveEdit(id: string) {
    if (!editForm || savingEdit) return
    setSavingEdit(true)
    try {
      const payload: Record<string, unknown> = {
        product_id: editForm.product_id,
        customer_name: editForm.customer_name,
        rating: Number(editForm.rating),
        title: editForm.title.trim() || null,
        body: editForm.body.trim() || null,
        is_verified_purchase: editForm.is_verified_purchase,
        is_approved: editForm.is_approved,
      }
      if (editForm.customer_email.trim()) {
        payload.customer_email = editForm.customer_email.trim()
      }
      if (editForm.created_at) {
        payload.created_at = new Date(editForm.created_at).toISOString()
      }
      const res = await fetch(`/api/admin/reviews/${id}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      })
      const data = await res.json()
      if (!res.ok || !data.ok) {
        toast.error(data.message ?? 'Güncellenemedi.')
      } else {
        toast.success('Kaydedildi.')
        cancelEdit()
        router.refresh()
      }
    } catch {
      toast.error('Ağ hatası.')
    } finally {
      setSavingEdit(false)
    }
  }

  async function deleteReview(id: string) {
    if (pending.has(id)) return
    if (!confirm('Bu yorumu kalıcı olarak silmek istediğinize emin misiniz?')) return
    setPending((s) => new Set(s).add(id))
    try {
      const res = await fetch(`/api/admin/reviews/${id}`, { method: 'DELETE' })
      const data = await res.json()
      if (!res.ok || !data.ok) {
        toast.error(data.message ?? 'Silinemedi.')
      } else {
        toast.success('Silindi.')
        router.refresh()
      }
    } catch {
      toast.error('Ağ hatası.')
    } finally {
      setPending((s) => { const n = new Set(s); n.delete(id); return n })
    }
  }

  return (
    <>
      <AdminReviewComposer products={products} />

      <div className="pn-toolbar" style={{ flexWrap: 'wrap', gap: '6px' }}>
        {(['pending', 'approved', 'all'] as Filter[]).map((f) => (
          <button
            key={f}
            type="button"
            onClick={() => setFilter(f)}
            className={['pn-btn', 'pn-btn-sm', filter === f ? 'pn-btn-primary' : 'pn-btn-secondary'].join(' ')}
          >
            {f === 'pending' ? 'Bekleyen' : f === 'approved' ? 'Onaylı' : 'Tümü'}
          </button>
        ))}
      </div>

      {visible.length === 0 ? (
        <div className="pn-empty">
          <p className="pn-empty-title">Bu filtrede yorum yok.</p>
        </div>
      ) : (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
          {visible.map((r) => (
            <article key={r.id} className="pn-card" style={{ padding: '16px 18px' }}>
              <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', flexWrap: 'wrap', gap: '12px', marginBottom: '10px' }}>
                <div style={{ minWidth: 0, flex: '1 1 240px' }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '4px', flexWrap: 'wrap' }}>
                    <span style={{ color: 'var(--ad-gold-deep)', fontSize: '14px', letterSpacing: '1px' }}>
                      {'★'.repeat(r.rating)}<span style={{ color: 'var(--ad-line-strong)' }}>{'★'.repeat(5 - r.rating)}</span>
                    </span>
                    {r.is_verified_purchase && <Badge tone="success">Alışveriş</Badge>}
                    <Badge tone={r.is_approved ? 'success' : 'warning'}>
                      {r.is_approved ? 'Onaylı' : 'Bekliyor'}
                    </Badge>
                    {r.is_curated && <Badge tone="neutral">Vitrin yorumu</Badge>}
                  </div>
                  {r.title && (
                    <p style={{ color: 'var(--ad-fg)', fontSize: '15px', fontWeight: 500, margin: '4px 0' }}>
                      {r.title}
                    </p>
                  )}
                  {r.body && (
                    <p style={{ color: 'var(--ad-fg-muted)', fontSize: '13px', lineHeight: 1.6, margin: '4px 0 0', whiteSpace: 'pre-wrap' }}>
                      {r.body}
                    </p>
                  )}
                </div>
                <div style={{ textAlign: 'right', fontSize: '12px', color: 'var(--ad-fg-faint)' }}>
                  <p style={{ margin: '0 0 2px', color: 'var(--ad-fg-muted)', fontWeight: 500 }}>
                    {r.customer_name ?? r.customer_email.split('@')[0]}
                  </p>
                  <p className="pn-mono" style={{ margin: '0 0 2px' }}>{r.customer_email}</p>
                  <p className="pn-mono" style={{ margin: '0 0 8px' }}>{formatDate(r.created_at)}</p>
                  {r.product_slug && (
                    <a href={`/urun/${r.product_slug}`} target="_blank" rel="noopener" style={{ color: 'var(--ad-fg-muted)', textDecoration: 'none' }}>
                      {r.product_name ?? r.product_slug} ↗
                    </a>
                  )}
                </div>
              </div>

              {editingId === r.id && editForm ? (
                <div style={{ marginTop: '12px', paddingTop: '12px', borderTop: '1px solid var(--ad-line-faint)' }}>
                  <ReviewFormFields
                    products={products}
                    form={editForm}
                    setForm={(next) => {
                      setEditForm((prev) => {
                        if (!prev) return prev
                        return typeof next === 'function' ? next(prev) : next
                      })
                    }}
                  />
                  <div style={{ display: 'flex', gap: '8px', marginTop: '12px', flexWrap: 'wrap' }}>
                    <button type="button" className="pn-btn pn-btn-primary pn-btn-sm" disabled={savingEdit} onClick={() => saveEdit(r.id)}>
                      {savingEdit ? 'Kaydediliyor…' : 'Değişiklikleri kaydet'}
                    </button>
                    <button type="button" className="pn-btn pn-btn-secondary pn-btn-sm" disabled={savingEdit} onClick={cancelEdit}>
                      İptal
                    </button>
                  </div>
                </div>
              ) : null}

              <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap', paddingTop: '10px', borderTop: '1px solid var(--ad-line-faint)' }}>
                <button type="button" onClick={() => (editingId === r.id ? cancelEdit() : startEdit(r))} disabled={pending.has(r.id)} className="pn-btn pn-btn-secondary pn-btn-sm">
                  {editingId === r.id ? 'Düzenlemeyi kapat' : 'Düzenle'}
                </button>
                {r.is_approved ? (
                  <button type="button" onClick={() => setApproved(r.id, false)} disabled={pending.has(r.id)} className="pn-btn pn-btn-secondary pn-btn-sm">
                    Onayı kaldır
                  </button>
                ) : (
                  <button type="button" onClick={() => setApproved(r.id, true)} disabled={pending.has(r.id)} className="pn-btn pn-btn-primary pn-btn-sm">
                    Onayla
                  </button>
                )}
                <button type="button" onClick={() => deleteReview(r.id)} disabled={pending.has(r.id)} className="pn-btn pn-btn-danger pn-btn-sm">
                  Sil
                </button>
              </div>
            </article>
          ))}
        </div>
      )}
    </>
  )
}
