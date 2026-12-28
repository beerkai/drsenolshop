'use client'

import { useCallback, useEffect, useState, useTransition } from 'react'
import { useRouter } from 'next/navigation'
import { AdminBottomSheet } from '@/components/admin/ui/AdminBottomSheet'
import {
  BRAND_FILTERS,
  STATUS_FILTERS,
  TEST_FILTERS,
  brandFilterLabel,
  buildOrdersListHref,
  statusFilterLabel,
  testFilterLabel,
  type OrdersFilterState,
} from './orders-filters'

type Props = {
  total: number
  status?: string
  search: string
  brand?: string
  test?: string
}

function SearchIcon() {
  return (
    <svg width={16} height={16} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.7} aria-hidden>
      <circle cx="11" cy="11" r="7" />
      <path d="M20 20l-3.5-3.5" />
    </svg>
  )
}

export function OrdersMobileChrome({ total, status, search, brand, test }: Props) {
  const router = useRouter()
  const [isPending, startTransition] = useTransition()
  const [sheetOpen, setSheetOpen] = useState(false)
  const [draftQ, setDraftQ] = useState(search)
  const [draftStatus, setDraftStatus] = useState(status ?? '')
  const [draftBrand, setDraftBrand] = useState(brand ?? '')
  const [draftTest, setDraftTest] = useState(test ?? '')

  const activeFilterCount =
    (status ? 1 : 0) + (search.trim() ? 1 : 0) + (brand ? 1 : 0) + (test ? 1 : 0)

  const push = useCallback(
    (state: OrdersFilterState) => {
      startTransition(() => {
        router.push(buildOrdersListHref(state))
      })
    },
    [router, startTransition]
  )

  useEffect(() => {
    if (sheetOpen) return
    setDraftQ(search)
    setDraftStatus(status ?? '')
    setDraftBrand(brand ?? '')
    setDraftTest(test ?? '')
  }, [search, status, brand, test, sheetOpen])

  function openSheet() {
    setDraftQ(search)
    setDraftStatus(status ?? '')
    setDraftBrand(brand ?? '')
    setDraftTest(test ?? '')
    setSheetOpen(true)
  }

  function applySheet() {
    setSheetOpen(false)
    push({
      status: draftStatus || undefined,
      q: draftQ.trim() || undefined,
      brand: draftBrand || undefined,
      test: draftTest || undefined,
    })
  }

  function clearAll() {
    setSheetOpen(false)
    push({})
  }

  function clearOne(omit: 'status' | 'q' | 'brand' | 'test') {
    push({
      status: omit === 'status' ? undefined : status,
      q: omit === 'q' ? undefined : search.trim() || undefined,
      brand: omit === 'brand' ? undefined : brand,
      test: omit === 'test' ? undefined : test,
    })
  }

  const statusLabel = statusFilterLabel(status)
  const brandLbl = brandFilterLabel(brand)
  const testLbl = testFilterLabel(test)

  return (
  <>
    <div className="orders-mobile-strip" aria-hidden={false}>
      <p className="orders-mobile-strip__summary pn-mono">
        <span className="orders-mobile-strip__count">{total}</span> sipariş
        {statusLabel ? (
          <>
            {' · '}
            <span>{statusLabel}</span>
          </>
        ) : null}
        {isPending ? <span className="defter-loading-hint"> · …</span> : null}
      </p>

      <div className="orders-status-scroll" role="tablist" aria-label="Sipariş durumu">
        {STATUS_FILTERS.map((f) => {
          const active = (status ?? '') === f.value
          return (
            <button
              key={f.value || 'all'}
              type="button"
              role="tab"
              aria-selected={active}
              className={['orders-status-chip', active && 'is-on'].filter(Boolean).join(' ')}
              onClick={() =>
                push({
                  status: f.value || undefined,
                  q: search || undefined,
                  brand: brand || undefined,
                  test: test || undefined,
                })
              }
            >
              {f.label}
            </button>
          )
        })}
      </div>

      {activeFilterCount > 0 && (
        <div className="defter-active-filters orders-active-filters">
          {statusLabel && (
            <span className="defter-filter-pill">
              {statusLabel}
              <button type="button" onClick={() => clearOne('status')} aria-label="Durum filtresini kaldır">
                ×
              </button>
            </span>
          )}
          {brandLbl && (
            <span className="defter-filter-pill">
              {brandLbl}
              <button type="button" onClick={() => clearOne('brand')} aria-label="Marka filtresini kaldır">
                ×
              </button>
            </span>
          )}
          {testLbl && (
            <span className="defter-filter-pill">
              {testLbl}
              <button type="button" onClick={() => clearOne('test')} aria-label="Test filtresini kaldır">
                ×
              </button>
            </span>
          )}
          {search.trim() && (
            <span className="defter-filter-pill">
              &ldquo;{search.trim()}&rdquo;
              <button type="button" onClick={() => clearOne('q')} aria-label="Aramayı temizle">
                ×
              </button>
            </span>
          )}
          <button type="button" className="orders-clear-all" onClick={clearAll}>
            Temizle
          </button>
        </div>
      )}
    </div>

    <div className="orders-thumb-bar defter-thumb-bar" aria-label="Sipariş arama ve filtre">
      <button type="button" className="defter-thumb-bar__main pn-btn pn-btn-secondary" onClick={openSheet}>
        <SearchIcon />
        <span className="defter-thumb-bar__main-label">Ara &amp; Filtrele</span>
        {activeFilterCount > 0 && <span className="defter-thumb-bar__badge">{activeFilterCount}</span>}
      </button>
    </div>

    {sheetOpen && (
      <AdminBottomSheet title="Ara & Filtrele" onClose={() => setSheetOpen(false)} maxHeight="min(88vh, 640px)">
        <form
          onSubmit={(e) => {
            e.preventDefault()
            applySheet()
          }}
          className="defter-sheet-form"
        >
          <label className="pn-label" htmlFor="orders-sheet-q">
            Arama
          </label>
          <div className="defter-sheet-search-row">
            <input
              id="orders-sheet-q"
              type="search"
              value={draftQ}
              onChange={(e) => setDraftQ(e.target.value)}
              placeholder="Sipariş no, e-posta, telefon veya isim…"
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
            {STATUS_FILTERS.map((f) => (
              <button
                key={f.value || 'all'}
                type="button"
                className={['defter-chip', draftStatus === f.value && 'is-on'].filter(Boolean).join(' ')}
                onClick={() => setDraftStatus(f.value)}
              >
                {f.label}
              </button>
            ))}
          </div>

          <p className="pn-label" style={{ marginTop: 14 }}>
            Marka
          </p>
          <div className="defter-sheet-chips">
            {BRAND_FILTERS.map((f) => (
              <button
                key={f.value || 'all'}
                type="button"
                className={['defter-chip', draftBrand === f.value && 'is-on'].filter(Boolean).join(' ')}
                onClick={() => setDraftBrand(f.value)}
              >
                {f.label}
              </button>
            ))}
          </div>

          <p className="pn-label" style={{ marginTop: 14 }}>
            Sipariş tipi
          </p>
          <div className="defter-sheet-chips">
            {TEST_FILTERS.map((f) => (
              <button
                key={f.value || 'all'}
                type="button"
                className={['defter-chip', draftTest === f.value && 'is-on'].filter(Boolean).join(' ')}
                onClick={() => setDraftTest(f.value)}
              >
                {f.label}
              </button>
            ))}
          </div>

          <div className="defter-sheet-actions">
            <button type="button" className="pn-btn pn-btn-ghost" onClick={clearAll}>
              Temizle
            </button>
            <button type="submit" className="pn-btn pn-btn-primary">
              Uygula
            </button>
          </div>
        </form>
      </AdminBottomSheet>
    )}
  </>
  )
}