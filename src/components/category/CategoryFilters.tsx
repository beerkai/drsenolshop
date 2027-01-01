'use client'

// ═══════════════════════════════════════════════════════════════
// Kategori şeridi — ürün grubuna göre (ana kategori + alt şerit)
// ═══════════════════════════════════════════════════════════════

import { useCallback, useEffect, useRef, useState } from 'react'
import { isLikelyEnglish } from '@/lib/text-lang'
import { ChevronLeft, ChevronRight } from 'lucide-react'
import { Link } from '@/i18n/navigation'
import type { Category } from '@/types'

export interface FilterState {
  inStockOnly: boolean
}

type CategoryWithCount = Category & {
  product_count?: number
  children?: Array<Category & { product_count?: number }>
}

interface CategoryFiltersProps {
  categories: CategoryWithCount[]
  activeCategorySlug: string | null
  totalProducts: number
  filters: FilterState
  onFiltersChange: (filters: FilterState) => void
  resultCount?: number
  allHref?: string
  allSelected?: boolean
}

const CHIP_BASE =
  'whitespace-nowrap rounded-full px-3.5 py-1.5 font-body-sm text-body-sm transition-colors duration-200'
const CHIP_ON = 'bg-primary text-on-primary'
const CHIP_OFF =
  'border border-hairline-light bg-surface-container-lowest text-on-surface-variant hover:border-outline-variant hover:text-on-surface'

export default function CategoryFilters({
  categories,
  activeCategorySlug,
  totalProducts,
  allHref = '/koleksiyon',
  allSelected = false,
}: CategoryFiltersProps) {
  const scrollRef = useRef<HTMLDivElement | null>(null)
  const [canScrollLeft, setCanScrollLeft] = useState(false)
  const [canScrollRight, setCanScrollRight] = useState(true)

  const activeParent = categories.find(
    (c) => c.slug === activeCategorySlug || (c.children ?? []).some((ch) => ch.slug === activeCategorySlug)
  )
  const subChips = activeParent?.children ?? []

  const refreshScrollHints = useCallback(() => {
    const el = scrollRef.current
    if (!el) return
    const max = el.scrollWidth - el.clientWidth
    setCanScrollLeft(el.scrollLeft > 4)
    setCanScrollRight(max > 4 && el.scrollLeft < max - 4)
  }, [])

  useEffect(() => {
    const el = scrollRef.current
    if (!el || !activeCategorySlug) return
    const active = el.querySelector<HTMLElement>(`a[href*="/kategori/${activeCategorySlug}"]`)
    active?.scrollIntoView({ inline: 'center', block: 'nearest' })
    requestAnimationFrame(refreshScrollHints)
  }, [activeCategorySlug, refreshScrollHints])

  const scrollByChunk = (dir: -1 | 1) => {
    const el = scrollRef.current
    if (!el) return
    const delta = Math.max(180, Math.floor(el.clientWidth * 0.75)) * dir
    el.scrollBy({ left: delta, behavior: 'smooth' })
    window.setTimeout(refreshScrollHints, 280)
  }

  return (
    <div className="min-w-0">
      <style>{`
        .cat-chip-scroller {
          scroll-padding-inline: 1rem;
          scroll-snap-type: x proximity;
          mask-image: linear-gradient(
            to right,
            transparent,
            #000 24px,
            #000 calc(100% - 24px),
            transparent
          );
        }
        .cat-chip-scroller > a {
          scroll-snap-align: start;
        }
        .cat-chip-row__nav {
          display: none;
        }
        @media (min-width: 640px) {
          .cat-chip-row__nav {
            display: flex;
          }
          .cat-chip-scroller {
            mask-image: linear-gradient(
              to right,
              transparent,
              #000 12px,
              #000 calc(100% - 12px),
              transparent
            );
          }
        }
      `}</style>
      <div className="flex items-stretch gap-2">
        <button
          type="button"
          aria-label="Kategorileri sola kaydır"
          onClick={() => scrollByChunk(-1)}
          disabled={!canScrollLeft}
          className="cat-chip-row__nav flex h-9 w-9 shrink-0 items-center justify-center rounded-full border border-hairline-light bg-surface-container-lowest text-on-surface-variant transition-colors hover:text-on-surface disabled:pointer-events-none disabled:opacity-30"
        >
          <ChevronLeft className="h-4 w-4" strokeWidth={1.75} aria-hidden />
        </button>

        <div
          ref={(node) => {
            scrollRef.current = node
            if (node) requestAnimationFrame(refreshScrollHints)
          }}
          onScroll={refreshScrollHints}
          className="cat-chip-scroller scrollbar-none flex min-w-0 flex-1 items-center gap-2 overflow-x-auto py-0.5"
        >
          <Link
            href={allHref}
            className={`${CHIP_BASE} ${activeCategorySlug === null || allSelected ? CHIP_ON : CHIP_OFF}`}
          >
            Tümü ({totalProducts})
          </Link>

          {categories.map((c) => {
            const active = activeCategorySlug === c.slug
            const childActive = (c.children ?? []).some((ch) => ch.slug === activeCategorySlug)
            const chipLang = isLikelyEnglish(c.name) ? 'en' : 'tr'
            return (
              <Link
                key={c.slug}
                href={`/kategori/${c.slug}`}
                lang={chipLang}
                className={`${CHIP_BASE} ${active || childActive ? CHIP_ON : CHIP_OFF}`}
              >
                {c.name}
                {typeof c.product_count === 'number' ? ` (${c.product_count})` : ''}
              </Link>
            )
          })}
        </div>

        <button
          type="button"
          aria-label="Kategorileri sağa kaydır"
          onClick={() => scrollByChunk(1)}
          disabled={!canScrollRight}
          className="cat-chip-row__nav flex h-9 w-9 shrink-0 items-center justify-center rounded-full border border-hairline-light bg-surface-container-lowest text-on-surface-variant transition-colors hover:text-on-surface disabled:pointer-events-none disabled:opacity-30"
        >
          <ChevronRight className="h-4 w-4" strokeWidth={1.75} aria-hidden />
        </button>
      </div>

      {subChips.length > 0 ? (
        <div className="scrollbar-none mt-2 flex items-center gap-3 overflow-x-auto pb-1 pl-10 pr-10">
          {subChips.map((ch) => (
            <Link
              key={ch.slug}
              href={`/kategori/${ch.slug}`}
              className={`whitespace-nowrap font-body-sm text-body-sm transition-colors ${
                activeCategorySlug === ch.slug
                  ? 'font-medium text-on-surface underline decoration-honey-amber-text decoration-2 underline-offset-4'
                  : 'text-on-surface-variant hover:text-on-surface'
              }`}
            >
              {ch.name}
              {typeof ch.product_count === 'number' ? ` (${ch.product_count})` : ''}
            </Link>
          ))}
        </div>
      ) : null}
    </div>
  )
}