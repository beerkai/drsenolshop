'use client'

import { useCallback, useState } from 'react'
import { useRouter } from 'next/navigation'
import { AdminBottomSheet } from '@/components/admin/ui/AdminBottomSheet'
import type { ListedProduct, ProductListSort, ProductListStatus } from '@/lib/admin-data'
import ProductOrderList from './ProductOrderList'

export type ProductListCategory = { id: string; name: string }

type SheetMode = 'search' | 'sort' | null

const STATUS_LABELS: Record<ProductListStatus, string> = {
  all: 'Tümü',
  active: 'Aktif',
  inactive: 'Pasif',
}

const SORT_LABELS: Record<ProductListSort, string> = {
  catalog: 'Katalog sırası',
  name: 'İsim (A–Z)',
}

function buildProductsQuery(opts: {
  q: string
  status: ProductListStatus
  categoryId: string | null
  sort: ProductListSort
}) {
  const params = new URLSearchParams()
  const q = opts.q.trim()
  if (q) params.set('q', q)
  if (opts.status !== 'all') params.set('status', opts.status)
  if (opts.categoryId) params.set('category', opts.categoryId)
  if (opts.sort === 'name') params.set('sort', 'name')
  return params.toString()
}

function SearchIcon() {
  return (
    <svg width={16} height={16} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.7} aria-hidden>
      <circle cx="11" cy="11" r="7" />
      <path d="M20 20l-3.5-3.5" />
    </svg>
  )
}

export default function ProductsPageClient({
  search,
  status,
  categoryId,
  sort,
  categories,
  products,
  ordered,
  emptyHint,
}: {
  search: string
  status: ProductListStatus
  categoryId: string | null
  sort: ProductListSort
  categories: ProductListCategory[]
  products: ListedProduct[]
  total: number
  ordered: boolean
  emptyHint?: string
}) {
  const router = useRouter()
  const [sheetMode, setSheetMode] = useState<SheetMode>(null)
  const [draftSearch, setDraftSearch] = useState(search)
  const [draftStatus, setDraftStatus] = useState<ProductListStatus>(status)
  const [draftCategoryId, setDraftCategoryId] = useState<string | null>(categoryId)
  const [draftSort, setDraftSort] = useState<ProductListSort>(sort)

  const activeFilterCount =
    (status !== 'all' ? 1 : 0) + (categoryId ? 1 : 0) + (search.trim() ? 1 : 0) + (sort === 'name' ? 1 : 0)

  const pushList = useCallback(
    (opts: { q: string; status: ProductListStatus; categoryId: string | null; sort: ProductListSort }) => {
      const qs = buildProductsQuery(opts)
      router.push(qs ? `/admin/urunler?${qs}` : '/admin/urunler')
    },
    [router]
  )

  function openSearchSheet() {
    setDraftSearch(search)
    setDraftStatus(status)
    setDraftCategoryId(categoryId)
    setDraftSort(sort)
    setSheetMode('search')
  }

  function openSortSheet() {
    setDraftSort(sort)
    setSheetMode('sort')
  }

  function applySearchSheet() {
    setSheetMode(null)
    pushList({
      q: draftSearch,
      status: draftStatus,
      categoryId: draftCategoryId,
      sort: draftSort,
    })
  }

  function applySortSheet() {
    setSheetMode(null)
    pushList({ q: search, status, categoryId, sort: draftSort })
  }

  function clearSearchSheet() {
    setDraftSearch('')
    setDraftStatus('all')
    setDraftCategoryId(null)
    setDraftSort('catalog')
    setSheetMode(null)
    pushList({ q: '', status: 'all', categoryId: null, sort: 'catalog' })
  }

  function handleDesktopSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault()
    const fd = new FormData(e.currentTarget)
    const q = String(fd.get('q') ?? '')
    const rawStatus = String(fd.get('status') ?? 'all')
    const nextStatus: ProductListStatus =
      rawStatus === 'active' || rawStatus === 'inactive' ? rawStatus : 'all'
    const cat = String(fd.get('category') ?? '')
    const rawSort = String(fd.get('sort') ?? 'catalog')
    const nextSort: ProductListSort = rawSort === 'name' ? 'name' : 'catalog'
    pushList({
      q,
      status: nextStatus,
      categoryId: cat || null,
      sort: nextSort,
    })
  }

  return (
    <>
      <div className="urunler-desktop-bar">
        <form className="urunler-desktop-bar__form" onSubmit={handleDesktopSubmit}>
          <div className="urunler-desktop-bar__search-row">
            <input
              type="search"
              name="q"
              defaultValue={search}
              placeholder="Ürün ara (isim)…"
              className="pn-input urunler-desktop-bar__search"
              aria-label="Ürün ara"
              key={`desk-q-${search}`}
            />
            <button type="submit" className="pn-btn pn-btn-secondary pn-btn-sm">
              Ara
            </button>
          </div>
          <div className="urunler-desktop-bar__filters">
            <div className="urunler-desktop-bar__group">
              <span className="pn-label">Durum</span>
              <div className="urunler-desktop-bar__chips" role="radiogroup" aria-label="Durum filtresi">
                {(Object.keys(STATUS_LABELS) as ProductListStatus[]).map((s) => (
                  <label key={s} className="urunler-desktop-chip-wrap">
                    <input
                      type="radio"
                      name="status"
                      value={s}
                      defaultChecked={status === s}
                      className="urunler-sr-only"
                    />
                    <span className="defter-chip">{STATUS_LABELS[s]}</span>
                  </label>
                ))}
              </div>
            </div>
            {categories.length > 0 ? (
              <div className="urunler-desktop-bar__group">
                <label className="pn-label" htmlFor="urunler-cat-select">
                  Kategori
                </label>
                <select
                  id="urunler-cat-select"
                  name="category"
                  className="pn-input urunler-desktop-bar__select"
                  defaultValue={categoryId ?? ''}
                  key={`cat-${categoryId ?? 'all'}`}
                >
                  <option value="">Tüm kategoriler</option>
                  {categories.map((c) => (
                    <option key={c.id} value={c.id}>
                      {c.name}
                    </option>
                  ))}
                </select>
              </div>
            ) : null}
            <div className="urunler-desktop-bar__group">
              <label className="pn-label" htmlFor="urunler-sort-select">
                Sırala
              </label>
              <select
                id="urunler-sort-select"
                name="sort"
                className="pn-input urunler-desktop-bar__select"
                defaultValue={sort}
                key={`sort-${sort}`}
              >
                <option value="catalog">Katalog sırası</option>
                <option value="name">İsim (A–Z)</option>
              </select>
            </div>
            <button type="submit" className="pn-btn pn-btn-secondary pn-btn-sm urunler-desktop-bar__apply">
              Uygula
            </button>
          </div>
        </form>
      </div>

      {products.length === 0 ? (
        <div className="pn-empty defter-list-shell--thumb-pad">
          <p className="pn-empty-title">Ürün bulunamadı.</p>
          {emptyHint ? <p className="pn-empty-hint">{emptyHint}</p> : null}
        </div>
      ) : (
        <ProductOrderList products={products} canReorder={ordered && sort === 'catalog'} />
      )}

      <div className="defter-thumb-bar urunler-thumb-bar" aria-label="Ürün işlemleri">
        <button type="button" className="defter-thumb-bar__main pn-btn pn-btn-secondary" onClick={openSearchSheet}>
          <SearchIcon />
          <span className="defter-thumb-bar__main-label">Ara &amp; Filtrele</span>
          {activeFilterCount > 0 && <span className="defter-thumb-bar__badge">{activeFilterCount}</span>}
        </button>
        <button type="button" className="defter-thumb-bar__sort pn-btn pn-btn-secondary" onClick={openSortSheet}>
          Sırala
        </button>
      </div>

      {sheetMode === 'search' && (
        <AdminBottomSheet title="Ara & Filtrele" onClose={() => setSheetMode(null)} maxHeight="min(88vh, 640px)">
          <form
            onSubmit={(e) => {
              e.preventDefault()
              applySearchSheet()
            }}
            className="defter-sheet-form"
          >
            <label className="pn-label" htmlFor="urunler-sheet-q">
              Arama
            </label>
            <div className="defter-sheet-search-row">
              <input
                id="urunler-sheet-q"
                type="search"
                value={draftSearch}
                onChange={(e) => setDraftSearch(e.target.value)}
                placeholder="Ürün adı…"
                className="pn-input"
                autoComplete="off"
                enterKeyHint="search"
              />
              <button type="submit" className="pn-btn pn-btn-secondary">
                Ara
              </button>
            </div>
            <p className="defter-sheet-hint">Enter veya Ara ile sorgula. Yazarken liste değişmez.</p>

            <p className="pn-label" style={{ marginTop: 14 }}>
              Durum
            </p>
            <div className="defter-sheet-chips">
              {(Object.keys(STATUS_LABELS) as ProductListStatus[]).map((s) => (
                <button
                  key={s}
                  type="button"
                  className={['defter-chip', draftStatus === s && 'is-on'].filter(Boolean).join(' ')}
                  onClick={() => setDraftStatus(s)}
                >
                  {STATUS_LABELS[s]}
                </button>
              ))}
            </div>

            {categories.length > 0 ? (
              <>
                <p className="pn-label" style={{ marginTop: 14 }}>
                  Kategori
                </p>
                <div className="defter-sheet-chips">
                  <button
                    type="button"
                    className={['defter-chip', !draftCategoryId && 'is-on'].filter(Boolean).join(' ')}
                    onClick={() => setDraftCategoryId(null)}
                  >
                    Tümü
                  </button>
                  {categories.map((c) => (
                    <button
                      key={c.id}
                      type="button"
                      className={['defter-chip', draftCategoryId === c.id && 'is-on'].filter(Boolean).join(' ')}
                      onClick={() => setDraftCategoryId(c.id)}
                    >
                      {c.name}
                    </button>
                  ))}
                </div>
              </>
            ) : null}

            <p className="pn-label" style={{ marginTop: 14 }}>
              Sıralama
            </p>
            <div className="defter-sheet-chips">
              {(Object.keys(SORT_LABELS) as ProductListSort[]).map((s) => (
                <button
                  key={s}
                  type="button"
                  className={['defter-chip', draftSort === s && 'is-on'].filter(Boolean).join(' ')}
                  onClick={() => setDraftSort(s)}
                >
                  {SORT_LABELS[s]}
                </button>
              ))}
            </div>

            <div className="defter-sheet-actions">
              <button type="button" className="pn-btn pn-btn-ghost" onClick={clearSearchSheet}>
                Temizle
              </button>
              <button type="submit" className="pn-btn pn-btn-primary">
                Uygula
              </button>
            </div>
          </form>
        </AdminBottomSheet>
      )}

      {sheetMode === 'sort' && (
        <AdminBottomSheet title="Sırala" onClose={() => setSheetMode(null)} maxHeight="min(50vh, 360px)">
          <div className="defter-sheet-form">
            <p className="pn-label">Liste sırası</p>
            <div className="defter-sheet-chips">
              {(Object.keys(SORT_LABELS) as ProductListSort[]).map((s) => (
                <button
                  key={s}
                  type="button"
                  className={['defter-chip', draftSort === s && 'is-on'].filter(Boolean).join(' ')}
                  onClick={() => setDraftSort(s)}
                >
                  {SORT_LABELS[s]}
                </button>
              ))}
            </div>
            <div className="defter-sheet-actions">
              <button type="button" className="pn-btn pn-btn-ghost" onClick={() => setSheetMode(null)}>
                Vazgeç
              </button>
              <button type="button" className="pn-btn pn-btn-primary" onClick={applySortSheet}>
                Uygula
              </button>
            </div>
          </div>
        </AdminBottomSheet>
      )}
    </>
  )
}