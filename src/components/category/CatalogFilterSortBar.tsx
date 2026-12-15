'use client'

import { useEffect, useState, type ReactNode } from 'react'
import { SlidersHorizontal } from 'lucide-react'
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
  const [stockTagOpen, setStockTagOpen] = useState(filters.inStockOnly)

  useEffect(() => {
    setStockTagOpen(filters.inStockOnly)
  }, [filters.inStockOnly])

  function toggleStock() {
    const next = !filters.inStockOnly
    setStockTagOpen(next)
    onFiltersChange({ ...filters, inStockOnly: next })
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
          padding: 0.45rem 0.65rem;
          font-family: var(--font-nav-caps);
          font-size: 0.6875rem;
          font-weight: 500;
          letter-spacing: 0.08em;
          text-transform: uppercase;
          white-space: nowrap;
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
          border-radius: 9999px;
          min-height: 2rem;
          padding: 0.25rem 0.65rem;
          font-family: var(--font-nav-caps);
          font-size: 0.625rem;
          letter-spacing: 0.08em;
          text-transform: uppercase;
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
        @media (max-width: 39.99rem) {
          .catalog-toolbar__row {
            width: 100%;
          }
          .catalog-toolbar__btn--filter,
          .catalog-toolbar__sort {
            flex: 1 1 calc(50% - 0.2rem);
          }
        }
      `}</style>

      <div className={`catalog-toolbar w-full min-w-0 ${className}`}>
        <div className="catalog-toolbar__row">
          <button
            type="button"
            aria-expanded={filterOpen}
            onClick={() => setFilterOpen((o) => !o)}
            className={`catalog-toolbar__btn catalog-toolbar__btn--filter ${filterOpen ? 'is-open' : ''}`}
          >
            <SlidersHorizontal className="h-3.5 w-3.5 shrink-0" strokeWidth={1.5} aria-hidden />
            Filtre
          </button>

          <div className="catalog-toolbar__sort">
            <SortDropdown value={sortBy} onChange={onSortChange} label="Sırala" layout="toolbar" />
          </div>
        </div>

        <button
          type="button"
          aria-expanded={stockTagOpen}
          aria-pressed={filters.inStockOnly}
          aria-label={
            filters.inStockOnly ? 'Stok filtresini kapat' : 'Yalnızca stoktakileri göster'
          }
          onClick={toggleStock}
          className={`catalog-toolbar__stock-chip ${filters.inStockOnly ? 'is-on' : ''}`}
        >
          {filters.inStockOnly ? 'Stokta ×' : 'Stokta'}
        </button>

        {filterOpen ? <div className="catalog-toolbar__panel">{filterPanel}</div> : null}
      </div>
    </>
  )
}