'use client'

import { useCallback, useState } from 'react'
import { toast } from '@/components/admin/toast/toast'
import type { LinksPageConfig } from '@/types/links-page'
import { SelectField } from '@/components/admin/ui/SelectField'

interface ProductOption {
  id: string
  name: string
  slug: string
}

function clone<T>(v: T): T {
  return JSON.parse(JSON.stringify(v)) as T
}

export default function LinksFeaturedEditor({
  initialConfig,
  products,
}: {
  initialConfig: LinksPageConfig
  products: ProductOption[]
}) {
  const [config, setConfig] = useState<LinksPageConfig>(() => clone(initialConfig))
  const [saving, setSaving] = useState(false)
  const [dirty, setDirty] = useState(false)

  const update = useCallback((mutator: (draft: LinksPageConfig) => void) => {
    setConfig((prev) => {
      const next = clone(prev)
      mutator(next)
      return next
    })
    setDirty(true)
  }, [])

  const byId = new Map(products.map((p) => [p.id, p]))

  async function save() {
    setSaving(true)
    try {
      const res = await fetch('/api/admin/links-page', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(config),
      })
      const data = await res.json().catch(() => ({}))
      if (!res.ok || !data.ok) {
        toast.error(data.message ?? 'Kaydedilemedi.')
        return
      }
      toast.success('Links vitrini kaydedildi.')
      setDirty(false)
    } catch {
      toast.error('Ağ hatası.')
    } finally {
      setSaving(false)
    }
  }

  function addProduct(productId: string) {
    if (!productId) return
    const p = byId.get(productId)
    if (!p) return
    update((d) => {
      if (d.items.some((i) => i.productId === p.id || i.slug === p.slug)) return
      d.items.push({
        productId: p.id,
        slug: p.slug,
        subtitle: '',
      })
    })
  }

  return (
    <div>
      <div style={{ display: 'flex', flexWrap: 'wrap', gap: 12, marginBottom: 24 }}>
        <button
          type="button"
          className="pn-btn pn-btn-primary"
          disabled={saving || !dirty}
          onClick={() => void save()}
        >
          {saving ? 'Kaydediliyor…' : 'Kaydet'}
        </button>
        <a
          href="/links"
          target="_blank"
          rel="noopener noreferrer"
          className="pn-btn pn-btn-secondary"
          style={{ textDecoration: 'none' }}
        >
          /links önizle
        </a>
      </div>

      <label style={{ display: 'block', marginBottom: 16 }}>
        <span className="pn-label">Bölüm başlığı</span>
        <input
          className="pn-input"
          value={config.sectionTitle}
          onChange={(e) => update((d) => { d.sectionTitle = e.target.value })}
        />
        <span className="pn-mono" style={{ fontSize: 10, color: 'var(--ad-fg-faint)' }}>
          Örn. Videoda gördüklerin
        </span>
      </label>

      <label style={{ display: 'block', marginBottom: 16, maxWidth: 200 }}>
        <span className="pn-label">En fazla ürün</span>
        <input
          className="pn-input"
          type="number"
          min={1}
          max={12}
          value={config.maxItems}
          onChange={(e) =>
            update((d) => {
              const n = parseInt(e.target.value, 10)
              d.maxItems = Number.isFinite(n) ? Math.min(12, Math.max(1, n)) : d.maxItems
            })
          }
        />
      </label>

      <label style={{ display: 'flex', alignItems: 'flex-start', gap: 10, marginBottom: 20 }}>
        <input
          type="checkbox"
          checked={config.hideOutOfStock}
          onChange={(e) => update((d) => { d.hideOutOfStock = e.target.checked })}
          style={{ marginTop: 3 }}
        />
        <span>
          <span className="pn-label" style={{ display: 'block' }}>
            Stokta olmayan ürünleri gizle
          </span>
          <span className="pn-mono" style={{ fontSize: 10, color: 'var(--ad-fg-faint)' }}>
            Kapalıyken stokta olmayan ürünler kartta kalır; fiyat yine canlı katalogdan gelir.
          </span>
        </span>
      </label>

      <p className="pn-label" style={{ marginBottom: 8 }}>
        Öne çıkan ürünler ({config.items.length})
      </p>

      {config.items.map((item, i) => {
        const product = item.productId ? byId.get(item.productId) : products.find((p) => p.slug === item.slug)
        return (
          <div
            key={`${item.slug}-${item.productId ?? i}`}
            style={{
              border: '1px solid var(--ad-line)',
              padding: 12,
              marginBottom: 10,
              display: 'grid',
              gap: 10,
            }}
          >
            <div style={{ display: 'flex', justifyContent: 'space-between', gap: 8, flexWrap: 'wrap' }}>
              <span style={{ fontSize: 13, fontWeight: 600 }}>
                {i + 1}. {product?.name ?? item.slug}
              </span>
              <div style={{ display: 'flex', gap: 6 }}>
                <button
                  type="button"
                  className="pn-btn pn-btn-ghost pn-btn-sm"
                  disabled={i === 0}
                  onClick={() =>
                    update((d) => {
                      const arr = d.items
                      ;[arr[i - 1], arr[i]] = [arr[i], arr[i - 1]]
                    })
                  }
                >
                  ↑
                </button>
                <button
                  type="button"
                  className="pn-btn pn-btn-ghost pn-btn-sm"
                  disabled={i === config.items.length - 1}
                  onClick={() =>
                    update((d) => {
                      const arr = d.items
                      ;[arr[i + 1], arr[i]] = [arr[i], arr[i + 1]]
                    })
                  }
                >
                  ↓
                </button>
                <button
                  type="button"
                  className="pn-btn pn-btn-ghost pn-btn-sm"
                  onClick={() => update((d) => { d.items.splice(i, 1) })}
                >
                  Kaldır
                </button>
              </div>
            </div>
            <label style={{ display: 'block' }}>
              <span className="pn-label">Kısa açıklama (tat / içerik)</span>
              <input
                className="pn-input"
                value={item.subtitle}
                onChange={(e) => update((d) => { d.items[i].subtitle = e.target.value })}
                placeholder="Hafif otsu · Çiçek balı ve matcha"
              />
            </label>
            <span className="pn-mono" style={{ fontSize: 10, color: 'var(--ad-fg-faint)' }}>
              slug: {item.slug}
              {product ? ` · ${product.id.slice(0, 8)}…` : ''}
            </span>
          </div>
        )
      })}

      {config.items.length < 12 ? (
        <>
          <p className="pn-label" style={{ marginTop: 8 }}>
            Ürün ekle
          </p>
          <SelectField
            value=""
            placeholder="+ Ürün ekle…"
            aria-label="Ürün ekle"
            onChange={(id) => addProduct(id)}
            options={products
              .filter((p) => !config.items.some((i) => i.slug === p.slug))
              .map((p) => ({ value: p.id, label: `${p.name} (${p.slug})` }))}
          />
        </>
      ) : null}

      <p className="pn-mono" style={{ fontSize: 11, color: 'var(--ad-fg-faint)', marginTop: 16 }}>
        Kayıt yoksa sayfa dört varsayılan ürünle açılır. Ayarlar site_settings.links_page anahtarında saklanır.
      </p>
    </div>
  )
}