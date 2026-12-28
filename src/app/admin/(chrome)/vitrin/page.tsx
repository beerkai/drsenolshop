import Link from 'next/link'
import { requireAdmin } from '@/lib/admin-auth'
import { listProductsForVitrin, type VitrinSortMode } from '@/lib/admin-data'
import VitrinSortList from '@/components/admin/VitrinSortList'

type SP = Promise<{ mode?: string; q?: string }>

const MODES: { id: VitrinSortMode; label: string; hint: string }[] = [
  {
    id: 'harvest',
    label: 'En Yeni Hasat',
    hint: 'Koleksiyon sayfasında “En Yeni Hasat” seçildiğinde görünen sıra.',
  },
  {
    id: 'featured',
    label: 'Öne Çıkanlar',
    hint: 'Koleksiyon “Öne Çıkanlar” sıralaması (manuel sıra + satış adedi yedek).',
  },
  {
    id: 'catalog',
    label: 'Genel sıra',
    hint: 'display_order — ürünler listesindeki genel katalog sırası.',
  },
]

function parseMode(raw: string | undefined): VitrinSortMode {
  if (raw === 'featured' || raw === 'catalog') return raw
  return 'harvest'
}

export default async function AdminVitrinPage({ searchParams }: { searchParams: SP }) {
  await requireAdmin()
  const sp = await searchParams
  const mode = parseMode(sp.mode)
  const search = sp.q?.trim() || undefined

  const { products, total, sortReady } = await listProductsForVitrin(mode, { search, limit: 500 })

  const active = MODES.find((m) => m.id === mode)!

  return (
    <div className="pn-page">
      <header className="pn-page-head">
        <div className="pn-page-head__main">
          <p className="pn-eyebrow">Mağaza vitrini</p>
          <h1 className="pn-display pn-page-title">Sıralama & vitrin</h1>
          <p className="pn-page-lead">
            Koleksiyon sıralarını buradan yönetin. Anasayfa “En Çok Tercih Edilenler” metinleri ve ürün seçimi için{' '}
            <Link href="/admin/tema" style={{ color: 'var(--ad-link)' }}>
              Tema editörü → Keşfet Vitrini
            </Link>
            .
          </p>
        </div>
      </header>

      <div className="pn-vitrin-stack">
        <div className="pn-vitrin-modes">
          <div className="pn-seg" role="tablist" aria-label="Sıralama modu">
            {MODES.map((m) => (
              <Link
                key={m.id}
                href={`/admin/vitrin?mode=${m.id}${search ? `&q=${encodeURIComponent(search)}` : ''}`}
                className={m.id === mode ? 'is-on' : undefined}
                role="tab"
                aria-selected={m.id === mode}
              >
                {m.label}
              </Link>
            ))}
          </div>
        </div>

        <p className="pn-vitrin-hint">{active.hint}</p>

        <form method="get" className="pn-search-row pn-search-row--vitrin">
          <input type="hidden" name="mode" value={mode} />
          <input
            type="search"
            name="q"
            defaultValue={search ?? ''}
            placeholder="Ürün ara…"
            className="pn-input"
            style={{ flex: 1 }}
          />
          <button type="submit" className="pn-btn pn-btn-secondary pn-btn-sm">
            Ara
          </button>
        </form>

        <p className="pn-mono pn-vitrin-meta">
          {total} ürün · listelenen {products.length}
        </p>

        {products.length === 0 ? (
          <div className="pn-empty">
            <p className="pn-empty-title">Ürün yok.</p>
          </div>
        ) : (
          <VitrinSortList products={products} mode={mode} sortReady={sortReady} />
        )}
      </div>
    </div>
  )
}