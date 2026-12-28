'use client'

// ═══════════════════════════════════════════════════════════════
// Ürün listesi — sıralama modu
// Normal modda tablo salt okunur; "Sırala" açıkken satırlar yukarı/
// aşağı taşınır ve Kaydet POST /api/admin/products/reorder'a gider.
// ═══════════════════════════════════════════════════════════════

import { useEffect, useState } from 'react'
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import type { ListedProduct } from '@/lib/admin-data'
import { formatPrice } from '@/types'
import { Badge } from '@/components/admin/ui/Badge'
import { IconStar, IconArrowRight } from '@/components/admin/ui/Icon'
import { toast } from '@/components/admin/toast/toast'
import { AdminDesktopTable } from '@/components/admin/ui/AdminMobileCard'

export default function ProductOrderList({
  products: initial,
  canReorder,
}: {
  products: ListedProduct[]
  /** display_order kolonu yoksa veya isim sıralamasındaysa sıralama kapalı */
  canReorder: boolean
}) {
  const router = useRouter()
  const [products, setProducts] = useState(initial)
  const [sorting, setSorting] = useState(false)
  const [saving, setSaving] = useState(false)
  const [dirty, setDirty] = useState(false)

  useEffect(() => {
    setProducts(initial)
    setDirty(false)
    setSorting(false)
  }, [initial])

  function move(index: number, delta: number) {
    const target = index + delta
    if (target < 0 || target >= products.length) return
    setProducts((prev) => {
      const next = [...prev]
      ;[next[index], next[target]] = [next[target], next[index]]
      return next
    })
    setDirty(true)
  }

  async function saveOrder() {
    setSaving(true)
    try {
      const res = await fetch('/api/admin/products/reorder', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ order: products.map((p) => p.id), mode: 'catalog' }),
      })
      const data = await res.json().catch(() => ({}))
      if (!res.ok || !data.ok) {
        toast.error(data.message ?? 'Sıra kaydedilemedi.')
        return
      }
      toast.success('Katalog sırası kaydedildi.')
      setDirty(false)
      setSorting(false)
      router.refresh()
    } catch {
      toast.error('Ağ hatası.')
    } finally {
      setSaving(false)
    }
  }

  function cancel() {
    setProducts(initial)
    setDirty(false)
    setSorting(false)
  }

  return (
    <div className="defter-list-shell--thumb-pad urunler-list-shell">
      <div className="pn-toolbar urunler-reorder-toolbar" style={{ marginBottom: 12 }}>
        {canReorder ? (
          sorting ? (
            <>
              <button
                type="button"
                className="pn-btn pn-btn-primary pn-btn-sm"
                onClick={saveOrder}
                disabled={saving || !dirty}
              >
                {saving ? 'Kaydediliyor…' : 'Sırayı Kaydet'}
              </button>
              <button type="button" className="pn-btn pn-btn-secondary pn-btn-sm" onClick={cancel}>
                Vazgeç
              </button>
              <span className="pn-mono" style={{ fontSize: 10, color: 'var(--ad-fg-faint)', letterSpacing: '0.08em' }}>
                Sıra bu sayfadaki ürünlere uygulanır.
              </span>
            </>
          ) : (
            <button type="button" className="pn-btn pn-btn-secondary pn-btn-sm" onClick={() => setSorting(true)}>
              Katalog sırasını düzenle
            </button>
          )
        ) : null}
      </div>

      {!canReorder ? (
        <div className="pn-schema-banner urunler-reorder-toolbar" role="status">
          <strong style={{ color: 'var(--ad-fg)' }}>Katalog sıralaması kapalı.</strong>{' '}
          Veritabanında <code>products.display_order</code> kolonu yok — Supabase&apos;de{' '}
          <code>0018_admin_content.sql</code> (veya <code>EKSIK_MIGRATIONS.sql</code>) çalıştırın veya liste{' '}
          <strong>İsim (A–Z)</strong> modundaysa sıralama düzenlenemez.
        </div>
      ) : null}

      {sorting ? (
        <div className="pn-schema-banner urunler-reorder-toolbar" style={{ marginBottom: 12 }} role="status">
          Sıralama modu: yalnızca masaüstü tabloda satırları taşıyın. Mobilde sıralamayı kapatın.
        </div>
      ) : null}

      <AdminDesktopTable>
        <div className="pn-table-wrap">
          <table className="pn-table urunler-table">
            <thead>
              <tr>
                {sorting ? <th style={{ width: 84 }}>Sıra</th> : null}
                <th>Ürün</th>
                <th>Kategori</th>
                <th className="is-right">Fiyat</th>
                <th className="is-right">KDV</th>
                <th className="is-right">Stok</th>
                <th>Durum</th>
                <th aria-label="actions" />
              </tr>
            </thead>
            <tbody>
              {products.map((p, i) => {
                const isLow = (p.stock_quantity ?? 0) <= 5 && (p.stock_quantity ?? 0) > 0
                const isOut = (p.stock_quantity ?? 0) <= 0 && p.variants_count === 0
                return (
                  <tr key={p.id}>
                    {sorting ? (
                      <td>
                        <div className="pn-image-tools" style={{ marginTop: 0 }}>
                          <button type="button" onClick={() => move(i, -1)} disabled={i === 0} title="Yukarı">
                            ↑
                          </button>
                          <button
                            type="button"
                            onClick={() => move(i, 1)}
                            disabled={i === products.length - 1}
                            title="Aşağı"
                          >
                            ↓
                          </button>
                        </div>
                      </td>
                    ) : null}
                    <td>
                      <div className="urunler-table-product">
                        <ProductThumb src={p.image_url} size={40} />
                        <div className="urunler-table-product__text">
                          <p style={{ color: 'var(--ad-fg)', fontSize: '13px', margin: 0, fontWeight: 500 }}>{p.name}</p>
                          <p
                            className="pn-mono"
                            style={{
                              fontSize: '10.5px',
                              color: 'var(--ad-fg-faint)',
                              margin: '2px 0 0',
                              letterSpacing: '0.05em',
                            }}
                          >
                            {p.slug}
                          </p>
                        </div>
                      </div>
                    </td>
                    <td style={{ color: 'var(--ad-fg-muted)' }}>{p.category_name ?? '—'}</td>
                    <td className="is-right">
                      {p.base_price !== null && p.base_price > 0 ? (
                        <span className="pn-mono urunler-tabular" style={{ fontSize: '16px', fontWeight: 600 }}>
                          {formatPrice(p.base_price)}
                        </span>
                      ) : p.variants_count > 0 ? (
                        <span className="pn-mono" style={{ fontSize: '12px', color: 'var(--ad-fg-faint)' }}>
                          varyantta
                        </span>
                      ) : (
                        <span style={{ color: 'var(--ad-fg-faint)' }}>—</span>
                      )}
                    </td>
                    <td className="is-right pn-mono urunler-tabular" style={{ fontSize: '12px', color: 'var(--ad-fg-muted)' }}>
                      %{p.tax_rate ?? 0}
                    </td>
                    <td
                      className="is-right pn-mono urunler-tabular"
                      style={{
                        fontSize: '12px',
                        color: isOut ? 'var(--ad-danger)' : isLow ? 'var(--ad-warning)' : 'var(--ad-fg)',
                      }}
                    >
                      {p.variants_count > 0 ? (
                        <span style={{ color: 'var(--ad-fg-faint)', fontSize: '10.5px', letterSpacing: '0.05em' }}>
                          {p.variants_count} varyant
                        </span>
                      ) : (
                        (p.stock_quantity ?? 0)
                      )}
                    </td>
                    <td>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '4px', flexWrap: 'wrap' }}>
                        <Badge tone={p.is_active ? 'success' : 'neutral'}>{p.is_active ? 'Aktif' : 'Pasif'}</Badge>
                        {p.is_featured && (
                          <Badge tone="gold">
                            <IconStar size={10} />
                          </Badge>
                        )}
                      </div>
                    </td>
                    <td className="is-right">
                      <Link href={`/admin/urunler/${p.id}`} className="pn-btn pn-btn-secondary pn-btn-sm">
                        Düzenle <IconArrowRight size={11} />
                      </Link>
                    </td>
                  </tr>
                )
              })}
            </tbody>
          </table>
        </div>
      </AdminDesktopTable>

      <div className="pn-adm-cards urunler-mobile-list">
        {products.map((p) => (
          <ProductMobileCard key={p.id} product={p} />
        ))}
      </div>
    </div>
  )
}

function ProductThumb({ src, size }: { src: string | null; size: number }) {
  if (src) {
    return (
      // eslint-disable-next-line @next/next/no-img-element
      <img
        src={src}
        alt=""
        width={size}
        height={size}
        loading="lazy"
        className="urunler-thumb"
        style={{ width: size, height: size }}
      />
    )
  }
  return (
    <span className="urunler-thumb urunler-thumb--empty" style={{ width: size, height: size }} aria-hidden>
      <svg width={Math.round(size * 0.45)} height={Math.round(size * 0.45)} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.4}>
        <rect x="3" y="3" width="18" height="18" rx="3" />
        <circle cx="8.5" cy="8.5" r="1.6" />
        <path d="M21 15l-5.5-5.5L5 21" />
      </svg>
    </span>
  )
}

function ProductMobileCard({ product: p }: { product: ListedProduct }) {
  const isLow = (p.stock_quantity ?? 0) <= 5 && (p.stock_quantity ?? 0) > 0
  const isOut = (p.stock_quantity ?? 0) <= 0 && p.variants_count === 0

  const priceLabel =
    p.base_price !== null && p.base_price > 0
      ? formatPrice(p.base_price)
      : p.variants_count > 0
        ? 'Varyantta'
        : '—'

  const stockLabel = p.variants_count > 0 ? `${p.variants_count} varyant` : String(p.stock_quantity ?? 0)

  return (
    <article className={['urunler-card-c', p.is_active ? 'is-active' : 'is-inactive'].join(' ')}>
      <div className="urunler-card-c__inner">
        <ProductThumb src={p.image_url} size={52} />
        <div className="urunler-card-c__body">
          <div className="urunler-card-c__head">
            <p className="urunler-card-c__title">{p.name}</p>
            <div className="urunler-card-c__badges">
              <Badge tone={p.is_active ? 'success' : 'neutral'}>{p.is_active ? 'Aktif' : 'Pasif'}</Badge>
              {p.is_featured ? (
                <Badge tone="gold">
                  <IconStar size={10} />
                </Badge>
              ) : null}
            </div>
          </div>
          <p className="urunler-card-c__meta pn-mono urunler-tabular">
            <span className="urunler-card-c__price">{priceLabel}</span>
            <span aria-hidden> · </span>
            <span className={isOut ? 'urunler-card-c__stock is-out' : isLow ? 'urunler-card-c__stock is-low' : undefined}>
              {stockLabel}
            </span>
            <span aria-hidden> · </span>
            <span>{p.category_name ?? '—'}</span>
            <span aria-hidden> · </span>
            <span>KDV %{p.tax_rate ?? 0}</span>
          </p>
          {(isOut || isLow) && p.variants_count === 0 ? (
            <p className="urunler-card-c__warn pn-mono">{isOut ? 'Stok tükendi' : 'Stok düşük'}</p>
          ) : null}
        </div>
      </div>
      <div className="urunler-card-c__foot">
        <Link href={`/admin/urunler/${p.id}`} className="pn-btn pn-btn-secondary pn-btn-sm urunler-card-c__edit">
          Düzenle <IconArrowRight size={11} />
        </Link>
      </div>
    </article>
  )
}