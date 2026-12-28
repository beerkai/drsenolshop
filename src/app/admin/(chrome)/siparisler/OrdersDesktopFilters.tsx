'use client'

import Link from 'next/link'
import { useCallback, useEffect, useRef, useState, useTransition } from 'react'
import { useRouter } from 'next/navigation'
import {
  BRAND_FILTERS,
  STATUS_FILTERS,
  TEST_FILTERS,
  buildOrdersListHref,
  type OrdersFilterState,
} from './orders-filters'

const BRAND_SELECT_LABELS: Record<string, string> = {
  '': 'Tümü',
  drsenol: 'Dr. Şenol',
  goldylium: 'Goldylium',
}

const TEST_SELECT_LABELS: Record<string, string> = {
  '': 'Tümü',
  real: 'Gerçek',
  test: 'Test',
}

type Props = {
  status?: string
  search: string
  brand?: string
  test?: string
}

export function OrdersDesktopFilters({ status, search, brand, test }: Props) {
  const router = useRouter()
  const [isPending, startTransition] = useTransition()
  const [searchInput, setSearchInput] = useState(search)
  const searchSyncedRef = useRef(search)
  const searchFocusedRef = useRef(false)

  const brandVal = brand ?? ''
  const testVal = test ?? ''
  const hasActiveFilters = Boolean(status || search.trim() || brandVal || testVal)

  useEffect(() => {
    searchSyncedRef.current = search
    if (searchFocusedRef.current) return
    setSearchInput(search)
  }, [search])

  const push = useCallback(
    (state: OrdersFilterState) => {
      startTransition(() => {
        router.push(buildOrdersListHref(state))
      })
    },
    [router, startTransition]
  )

  const baseState = useCallback(
    (): OrdersFilterState => ({
      status: status || undefined,
      q: search.trim() || undefined,
      brand: brandVal || undefined,
      test: testVal || undefined,
    }),
    [status, search, brandVal, testVal]
  )

  function handleSearchSubmit(e: React.FormEvent) {
    e.preventDefault()
    const trimmed = searchInput.trim()
    if (trimmed === (searchSyncedRef.current ?? '').trim()) return
    push({ ...baseState(), q: trimmed || undefined })
  }

  function handleBrandChange(e: React.ChangeEvent<HTMLSelectElement>) {
    const next = e.target.value
    push({ ...baseState(), brand: next || undefined })
  }

  function handleTestChange(e: React.ChangeEvent<HTMLSelectElement>) {
    const next = e.target.value
    push({ ...baseState(), test: next || undefined })
  }

  function clearAll() {
    setSearchInput('')
    push({})
  }

  const tabBase = { q: search.trim() || undefined, brand: brandVal || undefined, test: testVal || undefined }

  return (
    <div className={['orders-desktop-filters', isPending && 'is-pending'].filter(Boolean).join(' ')}>
      <div className="orders-desktop-toolbar">
        <form onSubmit={handleSearchSubmit} className="orders-desktop-toolbar__search" role="search">
          <input
            type="search"
            value={searchInput}
            onChange={(e) => setSearchInput(e.target.value)}
            onFocus={() => { searchFocusedRef.current = true }}
            onBlur={() => { searchFocusedRef.current = false }}
            placeholder="Sipariş no, müşteri, e-posta veya telefon…"
            className="pn-input orders-desktop-toolbar__search-input"
            aria-label="Sipariş ara"
            autoComplete="off"
            enterKeyHint="search"
          />
          <button type="submit" className="pn-btn pn-btn-secondary orders-desktop-toolbar__search-btn">
            Ara
          </button>
        </form>

        <div className="orders-desktop-toolbar__filters">
          <label className="orders-filter-field">
            <span className="orders-filter-field__label">Marka</span>
            <select
              className="pn-select orders-filter-field__select"
              value={brandVal}
              onChange={handleBrandChange}
              aria-label="Marka filtresi"
            >
              {BRAND_FILTERS.map((f) => (
                <option key={f.value || 'all'} value={f.value}>
                  {BRAND_SELECT_LABELS[f.value] ?? f.label}
                </option>
              ))}
            </select>
          </label>
          <label className="orders-filter-field">
            <span className="orders-filter-field__label">Tür</span>
            <select
              className="pn-select orders-filter-field__select"
              value={testVal}
              onChange={handleTestChange}
              aria-label="Sipariş türü filtresi"
            >
              {TEST_FILTERS.map((f) => (
                <option key={f.value || 'all'} value={f.value}>
                  {TEST_SELECT_LABELS[f.value] ?? f.label}
                </option>
              ))}
            </select>
          </label>
          {hasActiveFilters ? (
            <button type="button" className="orders-desktop-clear" onClick={clearAll}>
              Temizle
            </button>
          ) : null}
        </div>
      </div>

      <nav className="orders-status-tabs" aria-label="Sipariş durumu">
        {STATUS_FILTERS.map((f) => {
          const isActive = (status ?? '') === f.value
          const href = buildOrdersListHref({
            ...tabBase,
            status: f.value || undefined,
          })
          return (
            <Link
              key={f.value || 'all'}
              href={href}
              className={['orders-status-tabs__tab', isActive && 'is-active'].filter(Boolean).join(' ')}
              aria-current={isActive ? 'page' : undefined}
            >
              {f.label}
            </Link>
          )
        })}
      </nav>
    </div>
  )
}