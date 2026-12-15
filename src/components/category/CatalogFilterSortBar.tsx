'use client'

import { useState, type ReactNode } from 'react'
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

  return (
    <>
      <style>{`
        .catalog-toolbar {
          display: flex;
          flex-direction: row;
          flex-wrap: wrap;
          align-items: stretch;
          justify-content: flex-end;
          gap: 0.5rem;
        }
        .catalog-toolbar__sort {
          flex: 1 1 11rem;
          min-width: 10rem;
          max-width: 100%;
          border: 1px solid var(--color-outline);
          background: var(--color-surface-container-low);
          padding: 0.5rem 0.75rem;
        }
        .catalog-toolbar__actions {
          display: flex;
          flex: 0 0 auto;
          gap: 0.5rem;
        }
        .catalog-toolbar__btn {
          display: inline-flex;
          min-height: 2.75rem;
          width: auto;
          min-width: 0;
          align-items: center;
          justify-content: center;
          gap: 0.375rem;
          padding: 0.5rem 0.75rem;
          font-family: var(--font-nav-caps);
          font-size: 0.6875rem;
          font-weight: 500;
          letter-spacing: 0.08em;
          text-transform: uppercase;
          white-space: nowrap;
          transition: background-color 0.2s ease, color 0.2s ease, border-color 0.2s ease;
        }
        .catalog-toolbar__btn--filter {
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
        .catalog-toolbar__btn--stock {
          border: 1px solid var(--color-outline);
          background: var(--color-surface-container-low);
          color: var(--color-on-surface-variant);
        }
        .catalog-toolbar__btn--stock.is-on {
          background: var(--color-primary);
          border-color: var(--color-primary);
          color: var(--color-on-primary);
        }
        .catalog-toolbar__btn--stock:not(.is-on):hover {
          color: var(--color-on-surface);
        }
        .catalog-toolbar__panel {
          border: 1px solid var(--color-outline);
          background: var(--color-surface-container-lowest);
          padding: var(--spacing-space-md);
        }
        .catalog-toolbar__panel {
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
          .catalog-toolbar {
            flex-direction: column;
            align-items: stretch;
          }
          .catalog-toolbar__actions {
            display: grid;
            grid-template-columns: 1fr 1fr;
            width: 100%;
          }
          .catalog-toolbar__sort {
            width: 100%;
            max-width: none;
            min-height: 2.75rem;
            display: flex;
            align-items: center;
          }
          .catalog-toolbar__btn {
            width: 100%;
          }
        }
      `}</style>

      <div className={`catalog-toolbar w-full min-w-0 ${className}`}>
      <div className="catalog-toolbar__actions">
        <button
          type="button"
          aria-expanded={filterOpen}
          onClick={() => setFilterOpen((o) => !o)}
          className={`catalog-toolbar__btn catalog-toolbar__btn--filter ${filterOpen ? 'is-open' : ''}`}
        >
          <SlidersHorizontal className="h-3.5 w-3.5 shrink-0" strokeWidth={1.5} aria-hidden />
          Filtre
        </button>

        <button
          type="button"
          aria-pressed={filters.inStockOnly}
          aria-label="Yalnızca stoktakiler"
          onClick={() =>
            onFiltersChange({
              ...filters,
              inStockOnly: filters.inStockOnly ? false : true,
            })
          }
          className={`catalog-toolbar__btn catalog-toolbar__btn--stock ${filters.inStockOnly ? 'is-on' : ''}`}
        >
          Stokta
          {filters.inStockOnly ? (
            <span aria-hidden style={{ marginLeft: '0.15rem', opacity: 0.8 }}>
              ×
            </span>
          ) : null}
        </button>
      </div>

      <div className="catalog-toolbar__sort">
        <SortDropdown value={sortBy} onChange={onSortChange} label="Sırala" layout="toolbar" />
      </div>

      {filterOpen ? <div className="catalog-toolbar__panel">{filterPanel}</div> : null}
      </div>
    </>
  )
}
