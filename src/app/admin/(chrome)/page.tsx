import Link from 'next/link'
import { AdminNotesRemindersBanner } from '@/components/admin/dashboard/AdminNotesRemindersBanner'
import { requireAdmin } from '@/lib/admin-auth'
import { listDueAdminNoteReminders } from '@/lib/admin-notes'
import {
  getDailySeries,
  getDashboardStatsV2,
  getLowStock,
  listOrders,
} from '@/lib/admin-data'
import { getCartSummaryWidgetData } from '@/lib/cart-summary-widget'
import { formatTimeTR } from '@/lib/datetime'
import { formatPrice } from '@/types'
import { RealtimeOrdersBanner } from '@/components/admin/dashboard/RealtimeOrdersBanner'
import { PanoLiveStatus } from '@/components/admin/dashboard/PanoLiveStatus'
import { CartSummaryWidget } from '@/components/admin/dashboard/CartSummaryWidget'

const STATUS_TR: Record<string, string> = {
  pending: 'Ödeme bekliyor',
  paid: 'Kargoya hazır',
  preparing: 'Hazırlanıyor',
  shipped: 'Kargoda',
  delivered: 'Teslim edildi',
  cancelled: 'İptal',
  refunded: 'İade',
}

function statusTone(status: string): string {
  if (status === 'paid' || status === 'delivered') return 'is-ok'
  if (status === 'pending') return 'is-wait'
  return ''
}

function todayLabel(): string {
  return new Date().toLocaleDateString('tr-TR', {
    weekday: 'long',
    day: 'numeric',
    month: 'long',
    year: 'numeric',
    timeZone: 'Europe/Istanbul',
  })
}

function pctDelta(prev: number, cur: number): string | null {
  if (prev <= 0) return null
  const pct = ((cur - prev) / prev) * 100
  const sign = pct > 0 ? '+' : ''
  return `${sign}%${pct.toLocaleString('tr-TR', { maximumFractionDigits: 1 })}`
}

export default async function AdminDashboardPage() {
  const ctx = await requireAdmin()

  const [stats, cartSummary, pending, paid, preparing, lowStock, recent, series7, dueNotes] = await Promise.all([
    getDashboardStatsV2(),
    getCartSummaryWidgetData(),
    listOrders({ status: 'pending', limit: 50 }),
    listOrders({ status: 'paid', limit: 50 }),
    listOrders({ status: 'preparing', limit: 50 }),
    getLowStock(5, 6),
    listOrders({ limit: 6, testFilter: 'real' }),
    getDailySeries(7),
    listDueAdminNoteReminders(ctx.admin.email),
  ])

  const pendingSum = pending.orders.reduce((acc, o) => acc + o.total_amount, 0)
  const shipOrders = [...paid.orders, ...preparing.orders]
  const shipSum = shipOrders.reduce((acc, o) => acc + o.total_amount, 0)
  const shipCount = paid.total + preparing.total
  const activeCount = pending.total + shipCount
  const critical = lowStock[0]
  const delta = pctDelta(stats.yesterday.revenue, stats.today.revenue)
  const avgBasket = stats.last7.orders > 0 ? stats.last7.revenue / stats.last7.orders : 0
  const nowLabel = formatTimeTR(new Date()).slice(0, 5)

  return (
    <div className="pn-page">
      <RealtimeOrdersBanner />

      <header className="pn-pano-head">
        <div>
          <PanoLiveStatus initialTimeLabel={nowLabel} />
          <h1>Pano</h1>
          <p className="pn-pano-sub">{todayLabel()} — operasyon kontrol merkezi</p>
        </div>
        <div className="pn-pano-acts">
          <div className="pn-seg">
            <span className="is-on">Bugün</span>
            <Link href="/admin/analitik">7 gün</Link>
            <Link href="/admin/raporlar">30 gün</Link>
          </div>
          <Link href="/admin/siparisler" className="pn-btn pn-btn-ghost">Siparişler</Link>
          <Link href="/admin/siparisler?status=paid" className="pn-btn pn-btn-primary">Kargoya hazır</Link>
        </div>
      </header>

      <AdminNotesRemindersBanner reminders={dueNotes} />

      <section className="pn-kpis">
        <article className="pn-kpi is-money">
          <div className="pn-kpi-label">Bugünkü Ciro</div>
          <div className="pn-kpi-value">{formatPrice(stats.today.revenue).replace(' TL', '')} <small>TL</small></div>
          <div className="pn-kpi-hint">
            Düne göre {delta ? <b className={delta.startsWith('+') ? 'is-up' : undefined}>{delta}</b> : '—'}
          </div>
        </article>
        <article className="pn-kpi">
          <div className="pn-kpi-label">Aktif Sipariş</div>
          <div className="pn-kpi-value">{activeCount}</div>
          <div className="pn-kpi-hint">{pending.total} ödeme bekliyor · {shipCount} hazırlanıyor</div>
        </article>
        <article className="pn-kpi">
          <div className="pn-kpi-label">Kargoya Hazır</div>
          <div className="pn-kpi-value">{shipCount}</div>
          <div className="pn-kpi-hint">Ödendi veya hazırlanıyor</div>
        </article>
        <article className={['pn-kpi', stats.lowStock > 0 && 'is-crit'].filter(Boolean).join(' ')}>
          <div className="pn-kpi-label">Kritik Stok{stats.lowStock > 0 && <span className="pn-kpi-dot" />}</div>
          <div className="pn-kpi-value">{stats.lowStock}</div>
          <div className="pn-kpi-hint">
            {critical
              ? `${critical.product_name}${critical.stock === 0 ? ' · Tükendi' : ` · ${critical.stock} adet`}`
              : 'Stoklar yerinde'}
          </div>
        </article>
      </section>

      <section className="pn-ops">
        <article className="pn-op">
          <div className="pn-op-head">
            <span className="pn-op-icon" aria-hidden>
              <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6"><circle cx="12" cy="12" r="9" /><path d="M12 7v5l3 2" /></svg>
            </span>
            <h3>Ödeme Bekliyor</h3>
            <span className="pn-op-count">{pending.total}</span>
          </div>
          <p>Havale veya kapıda ödeme onayı bekleyen siparişler</p>
          <div className="pn-op-foot">
            <span className="pn-mono">{formatPrice(pendingSum)}</span>
            <Link href="/admin/siparisler?status=pending">İncele →</Link>
          </div>
        </article>
        <article className="pn-op">
          <div className="pn-op-head">
            <span className="pn-op-icon" aria-hidden>
              <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6"><path d="M3 7h11v9H3z" /><path d="M14 10h4l3 3v3h-7" /><circle cx="7" cy="18" r="1.8" /><circle cx="17.5" cy="18" r="1.8" /></svg>
            </span>
            <h3>Kargoya Ver</h3>
            <span className="pn-op-count">{shipCount}</span>
          </div>
          <p>Etiketi basılmış, kargoya teslim edilecek paketler</p>
          <div className="pn-op-foot">
            <span className="pn-mono">{formatPrice(shipSum)}</span>
            <Link href="/admin/siparisler?status=paid">Etiketleri aç →</Link>
          </div>
        </article>
        <article className={['pn-op', lowStock.length > 0 && 'is-warn'].filter(Boolean).join(' ')}>
          <div className="pn-op-head">
            <span className="pn-op-icon" aria-hidden>
              <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6"><path d="M12 3l10 18H2z" /><path d="M12 10v4M12 17.5v.01" /></svg>
            </span>
            <h3>Stok Azalıyor</h3>
            <span className="pn-op-count">{stats.lowStock}</span>
          </div>
          <p>Önce tükenecek ürünler</p>
          <div className="pn-op-foot">
            <span className="pn-mono">{critical ? critical.product_name : 'Stoklar yerinde'}</span>
            <Link href="/admin/stok">Stoğu güncelle →</Link>
          </div>
        </article>
      </section>

      <section className="pn-pano-lower">
        <CartSummaryWidget
          data={cartSummary}
          orderSeries={series7}
          weekOrders={stats.last7.orders}
          avgBasket={avgBasket}
        />
        <article className="pn-feed-card">
          <div className="pn-chart-head">
            <div>
              <h3>Son Siparişler</h3>
              <p>Aktivite akışı</p>
            </div>
            <Link href="/admin/siparisler" className="pn-feed-more">Tümü →</Link>
          </div>
          {recent.orders.length === 0 ? (
            <p className="pn-empty-hint" style={{ padding: '20px' }}>Henüz sipariş yok.</p>
          ) : (
            <ul className="pn-olist">
              {recent.orders.map((order) => (
                <li key={order.id}>
                  <Link href={`/admin/siparisler/${order.order_number}`}>
                    <div className="pn-oid">#{order.order_number}</div>
                    <div className="pn-oc">
                      <b>{order.customer_name || 'Müşteri'}</b>
                      <small>{order.item_count} kalem</small>
                    </div>
                    <div className="pn-or">
                      <span className="pn-mono">{formatPrice(order.total_amount)}</span>
                      <em className={statusTone(order.status)}>{STATUS_TR[order.status] ?? order.status}</em>
                    </div>
                    <time>{formatTimeTR(order.created_at).slice(0, 5)}</time>
                  </Link>
                </li>
              ))}
            </ul>
          )}
        </article>
      </section>
    </div>
  )
}
