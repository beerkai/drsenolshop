'use client'

import { useCallback, useState } from 'react'
import { useRouter } from 'next/navigation'
import type { ListedProduct, VitrinSortMode } from '@/lib/admin-data'
import { formatPrice } from '@/types'
import { toast } from '@/components/admin/toast/toast'

const MODE_LABEL: Record<VitrinSortMode, string> = {
  harvest: 'En Yeni Hasat',
  featured: 'Öne Çıkanlar',
  catalog: 'Genel katalog (display_order)',
}

export default function VitrinSortList({
  products: initial,
  mode,
  sortReady,
}: {
  products: ListedProduct[]
  mode: VitrinSortMode
  sortReady: boolean
}) {
  const router = useRouter()
  const [products, setProducts] = useState(initial)
  const [dragIndex, setDragIndex] = useState<number | null>(null)
  const [saving, setSaving] = useState(false)
  const [dirty, setDirty] = useState(false)

  const reorder = useCallback(
    (from: number, to: number) => {
      if (from === to || from < 0 || to < 0 || from >= products.length || to >= products.length) return
      setProducts((prev) => {
        const next = [...prev]
        const [item] = next.splice(from, 1)
        next.splice(to, 0, item)
        return next
      })
      setDirty(true)
    },
    [products.length],
  )

  async function saveOrder() {
    setSaving(true)
    try {
      const res = await fetch('/api/admin/products/reorder', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ order: products.map((p) => p.id), mode }),
      })
      const data = await res.json().catch(() => ({}))
      if (!res.ok || !data.ok) {
        toast.error(data.message ?? 'Sıra kaydedilemedi.')
        return
      }
      toast.success(`${MODE_LABEL[mode]} sırası kaydedildi.`)
      setDirty(false)
      router.refresh()
    } catch {
      toast.error('Ağ hatası.')
    } finally {
      setSaving(false)
    }
  }

  function reset() {
    setProducts(initial)
    setDirty(false)
  }

  if (!sortReady) {
    return (
      <p className="pn-mono" style={{ fontSize: 12, color: 'var(--ad-warning)' }}>
        Sıralama kolonları veritabanında yok. Supabase&apos;de{' '}
        <code>0024_product_harvest_featured_sort.sql</code> migration&apos;ını çalıştırın.
      </p>
    )
  }

  return (
    <div className="pn-vitrin-stack">
      <div className="pn-toolbar pn-vitrin-toolbar">
        <button
          type="button"
          className="pn-btn pn-btn-primary pn-btn-sm"
          onClick={saveOrder}
          disabled={saving || !dirty}
        >
          {saving ? 'Kaydediliyor…' : 'Sırayı Kaydet'}
        </button>
        <button type="button" className="pn-btn pn-btn-secondary pn-btn-sm" onClick={reset} disabled={!dirty}>
          Geri Al
        </button>
        {dirty ? <span className="pn-badge pn-badge-warning">Kaydedilmemiş</span> : null}
        <p className="pn-mono pn-vitrin-toolbar-hint">Satırları sürükleyip bırakın veya ↑↓ kullanın.</p>
      </div>

      <ul className="pn-vitrin-list">
        {products.map((p, index) => (
          <li
            key={p.id}
            draggable
            onDragStart={() => setDragIndex(index)}
            onDragOver={(e) => e.preventDefault()}
            onDrop={() => {
              if (dragIndex !== null) reorder(dragIndex, index)
              setDragIndex(null)
            }}
            onDragEnd={() => setDragIndex(null)}
            className="pn-card pn-vitrin-row"
            style={{
              cursor: 'grab',
              opacity: dragIndex === index ? 0.55 : 1,
            }}
          >
            <span className="pn-mono pn-vitrin-row__rank">{index + 1}</span>
            <div className="pn-vitrin-row__main">
              <p className="pn-vitrin-row__title">{p.name}</p>
              <p className="pn-mono pn-vitrin-row__sub">
                {p.category_name ?? '—'} · {p.is_active ? 'aktif' : 'pasif'}
                {p.is_featured ? ' · öne çıkan' : ''}
              </p>
            </div>
            <span className="pn-mono pn-vitrin-row__price">
              {p.base_price != null ? formatPrice(p.base_price) : '—'}
            </span>
            <div className="pn-vitrin-sort-tools">
              <button type="button" onClick={() => reorder(index, index - 1)} disabled={index === 0} title="Yukarı" aria-label="Yukarı taşı">
                ↑
              </button>
              <button
                type="button"
                onClick={() => reorder(index, index + 1)}
                disabled={index === products.length - 1}
                title="Aşağı"
                aria-label="Aşağı taşı"
              >
                ↓
              </button>
            </div>
          </li>
        ))}
      </ul>
    </div>
  )
}