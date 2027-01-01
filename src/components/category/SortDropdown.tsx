'use client'

// ═══════════════════════════════════════════════════════════════
// Sıralama — Editorial Minimal (Stitch koleksiyon)
// ─ Uygulama native açılır seçici (PopoverSelect)
// ═══════════════════════════════════════════════════════════════

import type { GridSortOption } from '@/lib/catalog-sort'
import { SelectField } from '@/components/admin/ui/SelectField'

export type SortOption = GridSortOption

interface SortDropdownProps {
  value: SortOption
  onChange: (value: SortOption) => void
  label?: string
  layout?: 'inline' | 'toolbar'
}

const OPTIONS: { value: SortOption; label: string }[] = [
  { value: 'newest', label: 'En Yeni Hasat' },
  { value: 'popular', label: 'Öne Çıkanlar' },
  { value: 'price_asc', label: 'Fiyat: Düşükten Yükseğe' },
  { value: 'price_desc', label: 'Fiyat: Yüksekten Düşüğe' },
  { value: 'name', label: 'İsim: A–Z' },
]

export default function SortDropdown({
  value,
  onChange,
  label = 'Sıralama:',
  layout = 'inline',
}: SortDropdownProps) {
  const isToolbar = layout === 'toolbar'

  return (
    <div
      className={
        isToolbar
          ? 'flex w-full min-w-0 items-center justify-between gap-2 text-on-surface'
          : 'flex items-center gap-1.5 text-on-surface'
      }
    >
      <label
        htmlFor="ed-sort-select"
        className={
          isToolbar
            ? 'shrink-0 font-body-sm text-body-sm text-on-surface-variant'
            : 'shrink-0 font-editorial-caption text-editorial-caption uppercase tracking-[0.14em] text-on-surface-variant'
        }
      >
        {label}
      </label>

      <div className={`relative flex min-w-0 items-center ${isToolbar ? 'flex-1 justify-end' : ''}`}>
        <SelectField
          id="ed-sort-select"
          variant="editorial"
          value={value}
          allowEmpty={false}
          aria-label="Ürün sıralaması"
          options={OPTIONS.map((o) => ({ value: o.value, label: o.label }))}
          onChange={(v) => onChange(v as SortOption)}
          className={[isToolbar ? 'ed-native-select--sentence min-w-0 max-w-full flex-1' : ''].filter(Boolean).join(' ')}
        />
      </div>
    </div>
  )
}