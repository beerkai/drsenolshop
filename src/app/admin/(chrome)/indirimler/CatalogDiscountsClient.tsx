'use client'

import { useCallback, useEffect, useState, type Dispatch, type FormEvent, type SetStateAction } from 'react'
import { useRouter } from 'next/navigation'
import { AdminBottomSheet } from '@/components/admin/ui/AdminBottomSheet'
import { Badge } from '@/components/admin/ui/Badge'
import { DateTimeField } from '@/components/admin/ui/DateTimeField'
import { SelectField } from '@/components/admin/ui/SelectField'
import { toast } from '@/components/admin/toast/toast'
import type { CatalogDiscountStatus } from '@/lib/catalog-discounts-admin'
import { formatCouponDateTimeTR, isoToIstanbulLocalInput } from '@/lib/coupon-datetime'
import { formatPrice } from '@/types'

export type CatalogDiscountListRow = {
  id: string
  name: string
  discount_type: 'percent' | 'fixed'
  discount_value: number
  scope_type: 'all' | 'category' | 'products'
  category_id: string | null
  starts_at: string | null
  ends_at: string | null
  is_active: boolean
  priority: number
  product_ids: string[]
  product_count: number
  status: CatalogDiscountStatus
}

export type PickerCategory = { id: string; name: string }
export type PickerProduct = { id: string; name: string }

const STATUS_LABEL: Record<CatalogDiscountStatus, string> = {
  active: 'Aktif',
  scheduled: 'Planlı',
  ended: 'Bitti',
  inactive: 'Kapalı',
}

function scopeLabel(row: CatalogDiscountListRow, categories: PickerCategory[]): string {
  if (row.scope_type === 'all') return 'Tüm ürünler'
  if (row.scope_type === 'category') {
    const c = categories.find((x) => x.id === row.category_id)
    return c ? `Kategori · ${c.name}` : 'Kategori'
  }
  return `Seçili ürünler · ${row.product_ids.length}`
}

function valueLabel(row: CatalogDiscountListRow): string {
  return row.discount_type === 'percent' ? `%${row.discount_value}` : formatPrice(row.discount_value)
}

type FormState = {
  name: string
  discount_type: 'percent' | 'fixed'
  discount_value: string
  scope_type: 'all' | 'category' | 'products'
  category_id: string
  product_ids: string[]
  starts_at: string
  ends_at: string
  is_active: boolean
  priority: string
}

function emptyForm(): FormState {
  return {
    name: '',
    discount_type: 'percent',
    discount_value: '10',
    scope_type: 'all',
    category_id: '',
    product_ids: [],
    starts_at: '',
    ends_at: '',
    is_active: true,
    priority: '0',
  }
}

function rowToForm(row: CatalogDiscountListRow): FormState {
  return {
    name: row.name,
    discount_type: row.discount_type,
    discount_value: String(row.discount_value),
    scope_type: row.scope_type,
    category_id: row.category_id ?? '',
    product_ids: [...row.product_ids],
    starts_at: isoToIstanbulLocalInput(row.starts_at),
    ends_at: isoToIstanbulLocalInput(row.ends_at),
    is_active: row.is_active,
    priority: String(row.priority),
  }
}

function DiscountFormFields({
  form,
  setForm,
  categories,
  products,
  productFilter,
  setProductFilter,
}: {
  form: FormState
  setForm: Dispatch<SetStateAction<FormState>>
  categories: PickerCategory[]
  products: PickerProduct[]
  productFilter: string
  setProductFilter: (v: string) => void
}) {
  const filteredProducts = products.filter((p) =>
    p.name.toLocaleLowerCase('tr').includes(productFilter.trim().toLocaleLowerCase('tr')),
  )

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
      <div>
        <label className="pn-label">Ad</label>
        <input
          className="pn-input"
          value={form.name}
          onChange={(e) => setForm((f) => ({ ...f, name: e.target.value }))}
          placeholder="Yılbaşı indirimi"
        />
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
        <div>
          <label className="pn-label">Tür</label>
          <SelectField
            value={form.discount_type}
            onChange={(v) => setForm((f) => ({ ...f, discount_type: v as 'percent' | 'fixed' }))}
            options={[
              { value: 'percent', label: 'Yüzde' },
              { value: 'fixed', label: 'Sabit TL' },
            ]}
            aria-label="İndirim türü"
          />
        </div>
        <div>
          <label className="pn-label">Değer</label>
          <input
            type="number"
            step="0.01"
            min="0"
            className="pn-input"
            value={form.discount_value}
            onChange={(e) => setForm((f) => ({ ...f, discount_value: e.target.value }))}
          />
        </div>
      </div>

      <div>
        <label className="pn-label">Kapsam</label>
        <SelectField
          value={form.scope_type}
          onChange={(v) =>
            setForm((f) => ({
              ...f,
              scope_type: v as FormState['scope_type'],
              category_id: v === 'category' ? f.category_id : '',
              product_ids: v === 'products' ? f.product_ids : [],
            }))
          }
          options={[
            { value: 'all', label: 'Tüm ürünler' },
            { value: 'category', label: 'Kategori' },
            { value: 'products', label: 'Seçili ürünler' },
          ]}
          aria-label="Kapsam"
        />
      </div>

      {form.scope_type === 'category' ? (
        <div>
          <label className="pn-label">Kategori</label>
          <SelectField
            value={form.category_id}
            onChange={(v) => setForm((f) => ({ ...f, category_id: v }))}
            placeholder="Seçin"
            options={categories.map((c) => ({ value: c.id, label: c.name }))}
            aria-label="Kategori"
          />
        </div>
      ) : null}

      {form.scope_type === 'products' ? (
        <div>
          <label className="pn-label">Ürünler</label>
          <input
            className="pn-input"
            style={{ marginBottom: 8 }}
            value={productFilter}
            onChange={(e) => setProductFilter(e.target.value)}
            placeholder="Ara…"
          />
          <div
            className="cd-product-pick"
            style={{
              maxHeight: 200,
              overflow: 'auto',
              border: '1px solid var(--ad-line-faint)',
              borderRadius: 'var(--ad-radius-md)',
              padding: 8,
            }}
          >
            {filteredProducts.slice(0, 80).map((p) => {
              const checked = form.product_ids.includes(p.id)
              return (
                <label
                  key={p.id}
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    gap: 8,
                    padding: '6px 4px',
                    fontSize: 13,
                    cursor: 'pointer',
                  }}
                >
                  <input
                    type="checkbox"
                    checked={checked}
                    onChange={() => {
                      setForm((f) => ({
                        ...f,
                        product_ids: checked
                          ? f.product_ids.filter((id) => id !== p.id)
                          : [...f.product_ids, p.id],
                      }))
                    }}
                  />
                  <span>{p.name}</span>
                </label>
              )
            })}
          </div>
          <p className="pn-mono" style={{ fontSize: 10, color: 'var(--ad-fg-faint)', marginTop: 6 }}>
            {form.product_ids.length} seçili
          </p>
        </div>
      ) : null}

      <div>
        <label className="pn-label">Başlangıç</label>
        <DateTimeField value={form.starts_at} onChange={(v) => setForm((f) => ({ ...f, starts_at: v }))} />
      </div>
      <div>
        <label className="pn-label">Bitiş</label>
        <DateTimeField value={form.ends_at} onChange={(v) => setForm((f) => ({ ...f, ends_at: v }))} />
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
        <div>
          <label className="pn-label">Öncelik</label>
          <input
            type="number"
            className="pn-input"
            value={form.priority}
            onChange={(e) => setForm((f) => ({ ...f, priority: e.target.value }))}
          />
        </div>
        <label
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: 10,
            paddingTop: 22,
            fontSize: 13,
            cursor: 'pointer',
          }}
        >
          <input
            type="checkbox"
            checked={form.is_active}
            onChange={(e) => setForm((f) => ({ ...f, is_active: e.target.checked }))}
          />
          Vitrinde aktif
        </label>
      </div>
    </div>
  )
}

export default function CatalogDiscountsClient({
  categories,
  products,
}: {
  categories: PickerCategory[]
  products: PickerProduct[]
}) {
  const router = useRouter()
  const [discounts, setDiscounts] = useState<CatalogDiscountListRow[]>([])
  const [tableMissing, setTableMissing] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [loading, setLoading] = useState(true)
  const [pending, setPending] = useState<Set<string>>(new Set())
  const [editor, setEditor] = useState<'create' | { id: string } | null>(null)
  const [form, setForm] = useState<FormState>(emptyForm)
  const [productFilter, setProductFilter] = useState('')
  const [saving, setSaving] = useState(false)
  const [isMobile, setIsMobile] = useState(false)

  const reload = useCallback(async () => {
    const res = await fetch('/api/admin/catalog-discounts', { credentials: 'include', cache: 'no-store' })
    const json = (await res.json()) as {
      ok?: boolean
      message?: string
      discounts?: CatalogDiscountListRow[]
      tableMissing?: boolean
      migrationRequired?: boolean
    }
    if (!res.ok || !json.ok) throw new Error(json.message ?? 'Liste alınamadı.')
    setDiscounts(json.discounts ?? [])
    setTableMissing(Boolean(json.migrationRequired || json.tableMissing))
    setError(null)
  }, [])

  useEffect(() => {
    let cancelled = false
    void (async () => {
      try {
        await reload()
      } catch (e) {
        if (!cancelled) {
          setError(e instanceof Error ? e.message : 'Yüklenemedi.')
          setDiscounts([])
          setTableMissing(false)
        }
      } finally {
        if (!cancelled) setLoading(false)
      }
    })()
    return () => {
      cancelled = true
    }
  }, [reload])

  useEffect(() => {
    const mq = window.matchMedia('(max-width: 640px)')
    const sync = () => setIsMobile(mq.matches)
    sync()
    mq.addEventListener('change', sync)
    return () => mq.removeEventListener('change', sync)
  }, [])

  function openCreate() {
    setForm(emptyForm())
    setProductFilter('')
    setEditor('create')
  }

  function openEdit(row: CatalogDiscountListRow) {
    setForm(rowToForm(row))
    setProductFilter('')
    setEditor({ id: row.id })
  }

  function closeEditor() {
    setEditor(null)
    setForm(emptyForm())
  }

  async function submitForm(e: FormEvent) {
    e.preventDefault()
    if (saving) return
    setSaving(true)
    const payload = {
      name: form.name,
      discount_type: form.discount_type,
      discount_value: Number(form.discount_value),
      scope_type: form.scope_type,
      category_id: form.scope_type === 'category' ? form.category_id || null : null,
      product_ids: form.scope_type === 'products' ? form.product_ids : [],
      starts_at: form.starts_at || null,
      ends_at: form.ends_at || null,
      is_active: form.is_active,
      priority: Number(form.priority) || 0,
    }
    try {
      const isEdit = editor && editor !== 'create'
      const res = await fetch(
        isEdit ? `/api/admin/catalog-discounts/${editor.id}` : '/api/admin/catalog-discounts',
        {
          method: isEdit ? 'PATCH' : 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(payload),
        },
      )
      const data = await res.json()
      if (!res.ok || !data.ok) {
        toast.error(data.message ?? 'Kaydedilemedi.')
        return
      }
      toast.success(isEdit ? 'Güncellendi.' : 'İndirim oluşturuldu.')
      closeEditor()
      await reload()
      router.refresh()
    } catch {
      toast.error('Ağ hatası.')
    } finally {
      setSaving(false)
    }
  }

  async function toggleActive(row: CatalogDiscountListRow) {
    if (pending.has(row.id)) return
    setPending((s) => new Set(s).add(row.id))
    try {
      const res = await fetch(`/api/admin/catalog-discounts/${row.id}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ is_active: !row.is_active }),
      })
      const data = await res.json()
      if (!res.ok || !data.ok) toast.error(data.message ?? 'Güncellenemedi.')
      else {
        toast.success(row.is_active ? 'Kapatıldı.' : 'Açıldı.')
        await reload()
        router.refresh()
      }
    } catch {
      toast.error('Ağ hatası.')
    } finally {
      setPending((s) => {
        const n = new Set(s)
        n.delete(row.id)
        return n
      })
    }
  }

  async function remove(row: CatalogDiscountListRow) {
    if (pending.has(row.id)) return
    if (!confirm(`"${row.name}" indirimini silmek istediğinize emin misiniz?`)) return
    setPending((s) => new Set(s).add(row.id))
    try {
      const res = await fetch(`/api/admin/catalog-discounts/${row.id}`, { method: 'DELETE' })
      const data = await res.json()
      if (!res.ok || !data.ok) toast.error(data.message ?? 'Silinemedi.')
      else {
        toast.success('Silindi.')
        await reload()
        router.refresh()
      }
    } catch {
      toast.error('Ağ hatası.')
    } finally {
      setPending((s) => {
        const n = new Set(s)
        n.delete(row.id)
        return n
      })
    }
  }

  const editorTitle = editor === 'create' ? 'Yeni katalog indirimi' : editor ? 'İndirimi düzenle' : ''

  const editorBody = editor ? (
    <form onSubmit={submitForm} style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
      <DiscountFormFields
        form={form}
        setForm={setForm}
        categories={categories}
        products={products}
        productFilter={productFilter}
        setProductFilter={setProductFilter}
      />
      <div style={{ display: 'flex', gap: 10, marginTop: 8 }}>
        <button type="button" className="pn-btn" onClick={closeEditor} style={{ flex: 1 }}>
          İptal
        </button>
        <button type="submit" className="pn-btn pn-btn-primary" disabled={saving} style={{ flex: 1 }}>
          {saving ? 'Kaydediliyor…' : 'Kaydet'}
        </button>
      </div>
    </form>
  ) : null

  return (
    <div className="pn-page cd-discounts-page">
      <style>{`
        .cd-discounts-page .pn-table-wrap {
          margin: 0;
          padding: 0 4px;
          overflow-x: auto;
          max-width: 100%;
          border-radius: var(--ad-radius-lg);
        }
        .cd-discounts-page .cd-discounts-table-desktop { display: block; }
        .cd-discounts-page .cd-discounts-cards-mobile { display: none; }
        @media (max-width: 640px) {
          .cd-discounts-page .cd-discounts-table-desktop { display: none !important; }
          .cd-discounts-page .cd-discounts-cards-mobile { display: flex !important; flex-direction: column; gap: 12px; }
        }
        .cd-discount-card {
          border: 1px solid var(--ad-line-faint);
          border-radius: var(--ad-radius-lg);
          padding: 14px 16px;
          background: var(--ad-surface);
        }
        .cd-discounts-modal-backdrop {
          position: fixed;
          inset: 0;
          z-index: 100;
          background: color-mix(in srgb, var(--ad-ink) 45%, transparent);
          display: flex;
          align-items: flex-start;
          justify-content: center;
          padding: 48px 24px;
        }
        .cd-discounts-modal {
          width: min(520px, 100%);
          max-height: min(88vh, 720px);
          overflow: auto;
          background: var(--ad-bg);
          border: 1px solid var(--ad-line);
          border-radius: var(--ad-radius-xl);
          padding: 24px;
          box-shadow: var(--ad-shadow-lg);
        }
        @media (max-width: 640px) {
          .cd-discounts-modal-backdrop { display: none !important; }
        }
      `}</style>

      <header className="pn-page-head">
        <p className="pn-eyebrow">Katalog</p>
        <h1 className="pn-display pn-page-title">İndirimler</h1>
        <p className="pn-page-lead">
          Vitrin fiyatı = min(raf indirimi, katalog indirimi). Kuponlar ödeme adımında ayrı uygulanır.
        </p>
      </header>

      {tableMissing ? (
        <div className="pn-card" style={{ marginBottom: 16, padding: 16, fontSize: 13 }}>
          <strong>Migration gerekli.</strong> catalog_discounts tablosu henüz yok; şu an vitrin{' '}
          <span className="pn-mono">NEXT_PUBLIC_CAMPAIGN_*</span> env ile çalışır. SQL’i uyguladıktan sonra
          env kampanyası otomatik kapanır.
        </div>
      ) : null}

      <div style={{ marginBottom: 16, display: 'flex', justifyContent: 'flex-end' }}>
        <button type="button" className="pn-btn pn-btn-primary" onClick={openCreate}>
          Yeni indirim
        </button>
      </div>

      {loading ? (
        <div className="pn-card" style={{ padding: 24, color: 'var(--ad-fg-muted)' }}>Yükleniyor…</div>
      ) : error ? (
        <div className="pn-card" style={{ padding: 20 }}>
          <p style={{ margin: '0 0 12px', color: 'var(--ad-danger)' }}>{error}</p>
          <button
            type="button"
            className="pn-btn pn-btn-primary"
            onClick={() => {
              setLoading(true)
              void reload()
                .catch((e) => setError(e instanceof Error ? e.message : 'Yüklenemedi.'))
                .finally(() => setLoading(false))
            }}
          >
            Yeniden dene
          </button>
        </div>
      ) : discounts.length === 0 ? (
        <div className="pn-card" style={{ padding: 24, color: 'var(--ad-fg-muted)' }}>
          Kayıtlı katalog indirimi yok.
        </div>
      ) : (
        <>
          <div className="pn-card cd-discounts-table-desktop" style={{ padding: '8px 12px 12px' }}>
            <div className="pn-table-wrap">
              <table className="pn-table" style={{ minWidth: 720 }}>
                <thead>
                  <tr>
                    <th>Ad</th>
                    <th>Durum</th>
                    <th>Kapsam</th>
                    <th>Değer</th>
                    <th className="is-right">Ürün</th>
                    <th>Tarih</th>
                    <th className="is-right">İşlem</th>
                  </tr>
                </thead>
                <tbody>
                  {discounts.map((row) => (
                    <tr key={row.id}>
                      <td style={{ fontWeight: 600 }}>{row.name}</td>
                      <td>
                        <Badge tone={row.status === 'active' ? 'success' : 'neutral'}>
                          {STATUS_LABEL[row.status]}
                        </Badge>
                      </td>
                      <td style={{ fontSize: 13 }}>{scopeLabel(row, categories)}</td>
                      <td className="pn-mono">{valueLabel(row)}</td>
                      <td className="is-right pn-mono">{row.product_count}</td>
                      <td style={{ fontSize: 12, color: 'var(--ad-fg-muted)', whiteSpace: 'nowrap' }}>
                        {row.starts_at ? formatCouponDateTimeTR(row.starts_at) : '—'} →{' '}
                        {row.ends_at ? formatCouponDateTimeTR(row.ends_at) : '—'}
                      </td>
                      <td className="is-right">
                        <div style={{ display: 'flex', gap: 6, justifyContent: 'flex-end', flexWrap: 'wrap' }}>
                          <button type="button" className="pn-btn pn-btn-ghost" onClick={() => openEdit(row)}>
                            Düzenle
                          </button>
                          <button
                            type="button"
                            className="pn-btn pn-btn-ghost"
                            disabled={pending.has(row.id)}
                            onClick={() => void toggleActive(row)}
                          >
                            {row.is_active ? 'Kapat' : 'Aç'}
                          </button>
                          <button
                            type="button"
                            className="pn-btn pn-btn-ghost"
                            style={{ color: 'var(--ad-danger)' }}
                            disabled={pending.has(row.id)}
                            onClick={() => void remove(row)}
                          >
                            Sil
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          <div className="cd-discounts-cards-mobile">
            {discounts.map((row) => (
              <div key={row.id} className="cd-discount-card">
                <div style={{ display: 'flex', justifyContent: 'space-between', gap: 8, marginBottom: 8 }}>
                  <strong>{row.name}</strong>
                  <Badge tone={row.status === 'active' ? 'success' : 'neutral'}>
                    {STATUS_LABEL[row.status]}
                  </Badge>
                </div>
                <p style={{ margin: '0 0 6px', fontSize: 13, color: 'var(--ad-fg-muted)' }}>
                  {scopeLabel(row, categories)} · {valueLabel(row)}
                </p>
                <p className="pn-mono" style={{ margin: '0 0 12px', fontSize: 11, color: 'var(--ad-fg-faint)' }}>
                  {row.product_count} ürün ·{' '}
                  {row.starts_at ? formatCouponDateTimeTR(row.starts_at) : '—'} →{' '}
                  {row.ends_at ? formatCouponDateTimeTR(row.ends_at) : '—'}
                </p>
                <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8 }}>
                  <button type="button" className="pn-btn pn-btn-ghost" onClick={() => openEdit(row)}>
                    Düzenle
                  </button>
                  <button
                    type="button"
                    className="pn-btn pn-btn-ghost"
                    disabled={pending.has(row.id)}
                    onClick={() => void toggleActive(row)}
                  >
                    {row.is_active ? 'Kapat' : 'Aç'}
                  </button>
                  <button
                    type="button"
                    className="pn-btn pn-btn-ghost"
                    style={{ color: 'var(--ad-danger)' }}
                    disabled={pending.has(row.id)}
                    onClick={() => void remove(row)}
                  >
                    Sil
                  </button>
                </div>
              </div>
            ))}
          </div>
        </>
      )}

      {editor && isMobile ? (
        <AdminBottomSheet title={editorTitle} onClose={closeEditor} maxHeight="min(92vh, 780px)">
          {editorBody}
        </AdminBottomSheet>
      ) : null}

      {editor && !isMobile ? (
        <div className="cd-discounts-modal-backdrop" role="presentation" onClick={closeEditor}>
          <div
            className="cd-discounts-modal"
            role="dialog"
            aria-modal="true"
            onClick={(e) => e.stopPropagation()}
          >
            <p className="pn-eyebrow" style={{ marginBottom: 16 }}>
              {editorTitle}
            </p>
            {editorBody}
          </div>
        </div>
      ) : null}
    </div>
  )
}