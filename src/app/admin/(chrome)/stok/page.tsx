import Link from 'next/link'
import { requireAdmin } from '@/lib/admin-auth'
import { listAllStockRows } from '@/lib/admin-data'
import {
  ADMIN_STOCK_CRITICAL_MAX,
  ADMIN_STOCK_LOW_FILTER_MAX,
  matchesAdminStockFilter,
} from '@/lib/admin-stock-level'
import { StockList } from './StockList'
import './stok.css'

type SP = Promise<{ filter?: 'critical' | 'low' | 'out' | 'all' }>

export default async function AdminStockPage({ searchParams }: { searchParams: SP }) {
  await requireAdmin()
  const sp = await searchParams
  const filter = sp.filter ?? 'low'

  const all = await listAllStockRows()
  const activeOnly = all.filter((r) => r.is_active)

  const filtered = activeOnly.filter((r) => matchesAdminStockFilter(r.stock, filter))

  const counts = {
    out: activeOnly.filter((r) => r.stock === 0).length,
    critical: activeOnly.filter((r) => r.stock > 0 && r.stock <= ADMIN_STOCK_CRITICAL_MAX).length,
    low: activeOnly.filter((r) => r.stock <= ADMIN_STOCK_LOW_FILTER_MAX).length,
    all: activeOnly.length,
  }

  return (
    <div className="pn-page stok-page">
      <header className="pn-page-head stok-page-head">
        <div className="pn-page-head__main">
          <p className="pn-eyebrow">Operasyon</p>
          <h1 className="pn-display pn-page-title">Stok Takibi</h1>
          <p className="pn-page-lead">Aktif varyant stokları — seviye rozetleri anlık miktarlara göre güncellenir.</p>
        </div>
      </header>

      <div className="stok-filters pn-toolbar" role="toolbar" aria-label="Stok filtreleri">
        <FilterChip href="/admin/stok?filter=out" active={filter === 'out'} label="Tükendi" count={counts.out} />
        <FilterChip
          href="/admin/stok?filter=critical"
          active={filter === 'critical'}
          label="Kritik (≤2)"
          count={counts.critical}
        />
        <FilterChip
          href="/admin/stok?filter=low"
          active={filter === 'low'}
          label="Düşük (≤5)"
          count={counts.low}
        />
        <FilterChip href="/admin/stok?filter=all" active={filter === 'all'} label="Tümü" count={counts.all} />
      </div>

      {filtered.length === 0 ? (
        <div className="pn-empty">
          <p className="pn-empty-title">Bu filtreye uyan varyant yok.</p>
          {filter !== 'all' && (
            <p className="pn-empty-hint">
              Stok seviyeleri{' '}
              <strong style={{ color: 'var(--ad-success)' }}>sağlıklı</strong>.
            </p>
          )}
        </div>
      ) : (
        <StockList rows={filtered} />
      )}
    </div>
  )
}

function FilterChip({ href, active, label, count }: { href: string; active: boolean; label: string; count: number }) {
  return (
    <Link href={href} className={['pn-btn', 'pn-btn-sm', active ? 'pn-btn-primary' : 'pn-btn-secondary'].join(' ')}>
      <span>{label}</span>
      <span style={{ opacity: active ? 0.85 : 0.6, fontVariantNumeric: 'tabular-nums' }}>{count}</span>
    </Link>
  )
}