'use client'

import { useEffect, useState, type ReactNode } from 'react'
import { SlidersHorizontal, X } from 'lucide-react'
import SortDropdown, { type SortOption } from './SortDropdown'
import type { FilterState } from './CategoryFilters'

interface CatalogFilterSortBarProps {
  filters: FilterState
  onFiltersChange: (filters: FilterState) => void
  sortBy: SortOption
  onSortChange: (sort: SortOption) => void
  filterPanel: ReactNode
  className?: string
}

export default function CatalogFilterSortBar({
  filters,
  onFiltersChange,
  sortBy,
  onSortChange,
  filterPanel,
  className = '',
}: CatalogFilterSortBarProps) {
  const [filterOpen, setFilterOpen] = useState(false)
  const [sheetOpen, setSheetOpen] = useState(false)
  const [isMobileLayout, setIsMobileLayout] = useState(false)

  useEffect(() => {
    const mq = window.matchMedia('(max-width: 639px)')
    const sync = () => setIsMobileLayout(mq.matches)
    sync()
    mq.addEventListener('change', sync)
    return () => mq.removeEventListener('change', sync)
  }, [])

  useEffect(() => {
    if (!sheetOpen) return
    const prev = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    return () => {
      document.body.style.overflow = prev
    }
  }, [sheetOpen])

  function toggleStock() {
    const next = !filters.inStockOnly
    onFiltersChange({ ...filters, inStockOnly: next })
  }

  function closeSheet() {
    setSheetOpen(false)
  }

  return (
    <>
      <style>{`
        .catalog-toolbar {
          display: flex;
          flex-direction: row;
          flex-wrap: wrap;
          align-items: center;
          justify-content: flex-end;
          gap: 0.375rem;
        }
        .catalog-toolbar__row {
          display: flex;
          flex: 1 1 auto;
          align-items: stretch;
          gap: 0.375rem;
          min-width: 0;
        }
        .catalog-toolbar__sort {
          flex: 1 1 7.5rem;
          min-width: 0;
          min-height: 2.75rem;
          max-height: 3rem;
          border: 1px solid var(--color-outline);
          background: var(--color-surface-container-low);
          padding: 0.35rem 0.6rem;
          display: flex;
          align-items: center;
          border-radius: var(--brand-radius-pill, 9999px);
        }
        .catalog-toolbar__btn {
          display: inline-flex;
          min-height: 2.75rem;
          max-height: 3rem;
          width: auto;
          min-width: 0;
          align-items: center;
          justify-content: center;
          gap: 0.375rem;
          padding: 0.45rem 0.85rem;
          font-family: var(--font-body-sm);
          font-size: 0.8125rem;
          font-weight: 500;
          letter-spacing: normal;
          text-transform: none;
          white-space: nowrap;
          border-radius: var(--brand-radius-pill, 9999px);
          transition: background-color 0.2s ease, color 0.2s ease, border-color 0.2s ease;
        }
        .catalog-toolbar__btn--filter {
          flex: 0 0 auto;
          border: 1px solid var(--color-outline);
          background: var(--color-surface-container-low);
          color: var(--color-on-surface-variant);
        }
        .catalog-toolbar__btn--filter.is-open,
        .catalog-toolbar__btn--filter:hover {
          color: var(--color-on-surface);
        }
        .catalog-toolbar__btn--filter.is-open {
          background: var(--color-primary);
          border-color: var(--color-primary);
          color: var(--color-on-primary);
        }
        .catalog-toolbar__stock-chip {
          flex: 0 0 auto;
          border: 1px solid var(--color-outline);
          background: var(--color-surface-container-low);
          color: var(--color-on-surface-variant);
          border-radius: var(--brand-radius-pill, 9999px);
          min-height: 2rem;
          padding: 0.25rem 0.65rem;
          font-family: var(--font-body-sm);
          font-size: 0.75rem;
          letter-spacing: normal;
          text-transform: none;
        }
        .catalog-toolbar__stock-chip.is-on {
          background: var(--color-primary);
          border-color: var(--color-primary);
          color: var(--color-on-primary);
        }
        .catalog-toolbar__panel {
          border: 1px solid var(--color-outline);
          background: var(--color-surface-container-lowest);
          padding: var(--spacing-space-md);
          flex: 1 1 100%;
          border-radius: var(--brand-radius-lg, 0.75rem);
        }
        .catalog-sheet-backdrop {
          position: fixed;
          inset: 0;
          z-index: 60;
          background: rgb(10 30 24 / 0.45);
        }
        .catalog-sheet {
          position: fixed;
          z-index: 61;
          left: 0;
          right: 0;
          bottom: 0;
          display: flex;
          flex-direction: column;
          max-height: min(82vh, 520px);
          overflow: hidden;
          border-radius: var(--brand-radius-lg, 0.75rem) var(--brand-radius-lg, 0.75rem) 0 0;
          border: 1px solid var(--color-outline);
          border-bottom: none;
          background: var(--color-surface);
          padding: 1rem 1rem 0;
          box-shadow: var(--brand-shadow-md, 0 -4px 24px rgb(0 0 0 / 0.12));
        }
        .catalog-sheet__body {
          flex: 1 1 auto;
          min-height: 0;
          overflow-y: auto;
          padding-bottom: 0.75rem;
        }
        .catalog-sheet__footer {
          flex-shrink: 0;
          padding: 0.75rem 0 calc(0.75rem + env(safe-area-inset-bottom, 0px));
          border-top: 1px solid var(--color-outline);
          background: var(--color-surface);
        }
        .catalog-sheet__apply {
          display: flex;
          width: 100%;
          min-height: 2.75rem;
          align-items: center;
          justify-content: center;
          font-family: var(--font-body-sm);
          font-size: 0.875rem;
          font-weight: 600;
          letter-spacing: normal;
          text-transform: none;
          border: none;
          border-radius: var(--brand-radius-pill, 9999px);
          background: var(--color-primary);
          color: var(--color-on-primary);
          cursor: pointer;
        }
        .catalog-sheet__head {
          display: flex;
          align-items: center;
          justify-content: space-between;
          gap: 0.75rem;
          margin-bottom: 0.75rem;
        }
        .catalog-sheet__title {
          margin: 0;
          font-family: var(--font-headline-sm);
          font-size: 1.125rem;
          font-weight: 500;
        }
        .catalog-sheet__sort {
          margin-bottom: 0.75rem;
          border: 1px solid var(--color-outline);
          border-radius: var(--brand-radius-lg, 0.75rem);
          padding: 0.5rem 0.65rem;
          background: var(--color-surface-container-low);
        }
        @media (min-width: 90rem) {
          .catalog-toolbar {
            flex-wrap: nowrap;
          }
          .catalog-toolbar__sort {
            flex: 0 0 auto;
            min-width: 16.75rem;
            max-width: none;
          }
        }
        @media (max-width: 639px) {
          .catalog-toolbar__row {
            width: 100%;
          }
          .catalog-toolbar__row .catalog-toolbar__sort,
          .catalog-toolbar__stock-chip,
          .catalog-toolbar__panel {
            display: none;
          }
          .catalog-toolbar__btn--filter {
            flex: 1 1 auto;
            justify-content: center;
          }
        }
      `}</style>

      <div className={`catalog-toolbar w-full min-w-0 ${className}`}>
        <div className="catalog-toolbar__row">
          <button
            type="button"
            aria-expanded={isMobileLayout ? sheetOpen : filterOpen}
            onClick={() => {
              if (isMobileLayout) setSheetOpen(true)
              else setFilterOpen((o) => !o)
            }}
            className={`catalog-toolbar__btn catalog-toolbar__btn--filter ${!isMobileLayout && filterOpen ? 'is-open' : ''}`}
          >
            <SlidersHorizontal className="h-3.5 w-3.5 shrink-0" strokeWidth={1.5} aria-hidden />
            {isMobileLayout ? 'Filtrele' : 'Filtre'}
          </button>

          <div className="catalog-toolbar__sort">
            <SortDropdown value={sortBy} onChange={onSortChange} label="Sırala" layout="toolbar" />
          </div>
        </div>

        <button
          type="button"
          aria-expanded={filters.inStockOnly}
          aria-pressed={filters.inStockOnly}
          aria-label={
            filters.inStockOnly ? 'Stok filtresini kapat' : 'Yalnızca stoktakileri göster'
          }
          onClick={toggleStock}
          className={`catalog-toolbar__stock-chip ${filters.inStockOnly ? 'is-on' : ''}`}
        >
          {filters.inStockOnly ? 'Stokta ×' : 'Stokta'}
        </button>

        {!isMobileLayout && filterOpen ? <div className="catalog-toolbar__panel">{filterPanel}</div> : null}
      </div>

      {isMobileLayout && sheetOpen ? (
        <>
          <button type="button" className="catalog-sheet-backdrop" aria-label="Kapat" onClick={closeSheet} />
          <div className="catalog-sheet brand-ui" role="dialog" aria-modal="true" aria-labelledby="catalog-sheet-title">
            <div className="catalog-sheet__head">
              <h2 id="catalog-sheet-title" className="catalog-sheet__title">
                Filtrele ve sırala
              </h2>
              <button
                type="button"
                onClick={closeSheet}
                aria-label="Paneli kapat"
                className="flex h-9 w-9 items-center justify-center rounded-full border border-hairline-light"
              >
                <X className="h-4 w-4" strokeWidth={1.75} aria-hidden />
              </button>
            </div>
            <div className="catalog-sheet__body">
              <div className="catalog-sheet__sort">
                <SortDropdown value={sortBy} onChange={onSortChange} label="Sırala" layout="toolbar" />
              </div>
              <button
                type="button"
                onClick={toggleStock}
                className={`catalog-toolbar__stock-chip mb-3 ${filters.inStockOnly ? 'is-on' : ''}`}
              >
                {filters.inStockOnly ? 'Yalnızca stoktakiler (açık)' : 'Yalnızca stoktakiler'}
              </button>
              {filterPanel}
            </div>
            <div className="catalog-sheet__footer">
              <button type="button" onClick={closeSheet} className="catalog-sheet__apply">
                Uygula
              </button>
            </div>
          </div>
        </>
      ) : null}
    </>
  )
}