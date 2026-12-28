import { resolveLowStockThreshold } from '@/lib/campaign'

/** Kritik stok üst sınırı (sayfa filtresi ve rozet ile uyumlu). */
export const ADMIN_STOCK_CRITICAL_MAX = 2

/** «Düşük (≤5)» filtresi için global üst sınır. */
export const ADMIN_STOCK_LOW_FILTER_MAX = 5

export type AdminStockLevel = 'out' | 'critical' | 'low' | 'ok'

export type AdminStockBadgeTone = 'danger' | 'warning' | 'gold' | 'success'

export interface AdminStockLevelInfo {
  level: AdminStockLevel
  label: string
  tone: AdminStockBadgeTone
  /** Stok rakamı rengi (CSS custom property). */
  qtyColor: string
}

/**
 * Admin stok sayfası rozet / renk şeridi — vitrin campaign eşiği ile uyumlu.
 * Kritik her zaman ≤2; düşük bandı ürün eşiği ile genişleyebilir (min. 5).
 */
export function getAdminStockLevel(
  stock: number,
  productThreshold?: number | null,
): AdminStockLevelInfo {
  const qty = Math.max(0, Math.floor(stock))

  if (qty === 0) {
    return {
      level: 'out',
      label: 'Tükendi',
      tone: 'danger',
      qtyColor: 'var(--ad-danger)',
    }
  }

  if (qty <= ADMIN_STOCK_CRITICAL_MAX) {
    return {
      level: 'critical',
      label: 'Kritik',
      tone: 'warning',
      qtyColor: 'var(--ad-warning)',
    }
  }

  const lowCap = Math.max(ADMIN_STOCK_LOW_FILTER_MAX, resolveLowStockThreshold(productThreshold))
  if (qty <= lowCap) {
    return {
      level: 'low',
      label: 'Düşük',
      tone: 'gold',
      qtyColor: 'var(--ad-gold-deep)',
    }
  }

  return {
    level: 'ok',
    label: 'Yeterli',
    tone: 'success',
    qtyColor: 'var(--ad-fg)',
  }
}

/** Filtre sekmeleri için satır eşlemesi (mevcut URL parametreleri korunur). */
export function matchesAdminStockFilter(
  stock: number,
  filter: 'critical' | 'low' | 'out' | 'all',
): boolean {
  if (filter === 'all') return true
  if (filter === 'out') return stock === 0
  if (filter === 'critical') return stock > 0 && stock <= ADMIN_STOCK_CRITICAL_MAX
  if (filter === 'low') return stock <= ADMIN_STOCK_LOW_FILTER_MAX
  return true
}