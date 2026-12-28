import type { CartSummaryWidgetData } from '@/lib/cart-summary-widget'
import type { DailySeries } from '@/lib/admin-data'
import { LiveVisitors } from '@/components/admin/shell/LiveVisitors'
import { formatPrice } from '@/types'

function formatConversion(pct: number | null): string {
  if (pct === null) return '—'
  return `%${pct.toLocaleString('tr-TR', { maximumFractionDigits: 1 })}`
}

interface CartSummaryWidgetProps {
  data: CartSummaryWidgetData
  orderSeries: DailySeries[]
  weekOrders: number
  avgBasket: number
}

export function CartSummaryWidget({ data, orderSeries, weekOrders, avgBasket }: CartSummaryWidgetProps) {
  const orderByDate = new Map(orderSeries.map((d) => [d.date, d.orders]))
  const maxBar = Math.max(
    1,
    ...data.dayBars.map((d) => d.count),
    ...orderSeries.map((d) => d.orders),
  )
  const todayKey = data.dayBars[data.dayBars.length - 1]?.dateKey
  const rangeLabel = data.dayBars.length >= 2
    ? `${data.dayBars[0].dateKey.slice(8)}–${data.dayBars[data.dayBars.length - 1].dateKey.slice(8)}`
    : ''

  return (
    <article className="pn-chart-card">
      <div className="pn-chart-head">
        <div>
          <h3>Son 7 Gün Sepet / Dönüşüm</h3>
          <p>drsenol.shop · {rangeLabel}</p>
        </div>
        <div className="pn-legend">
          <span><i className="is-cart" />Sepet</span>
          <span><i className="is-order" />Sipariş</span>
        </div>
      </div>
      <div className="pn-chart-body">
        <LiveVisitors variant="box" />
        <div className="pn-chart-main">
          <div className="pn-chart-stats">
            <div><small>Sepet</small><b>{data.weekCarts}</b></div>
            <div><small>Sipariş</small><b>{weekOrders}</b></div>
            <div><small>Dönüşüm</small><b>{formatConversion(data.weekCarts > 0 ? Math.round((weekOrders / data.weekCarts) * 1000) / 10 : data.conversionPct)}</b></div>
            <div><small>Ort. sepet</small><b>{avgBasket > 0 ? formatPrice(avgBasket) : '—'}</b></div>
          </div>
          <div className="pn-bars">
            {data.dayBars.map((day) => {
              const orders = orderByDate.get(day.dateKey) ?? 0
              const cartH = Math.max(4, Math.round((day.count / maxBar) * 100))
              const orderH = Math.max(orders > 0 ? 4 : 0, Math.round((orders / maxBar) * 100))
              const dayNum = day.dateKey.slice(8)
              return (
                <div key={day.dateKey} className={['pn-bcol', day.dateKey === todayKey && 'is-today'].filter(Boolean).join(' ')}>
                  <div className="pn-bval">{day.count}</div>
                  <div className="pn-bpair">
                    <span className="is-cart" style={{ height: `${cartH}%` }} />
                    <span className="is-order" style={{ height: `${orderH}%` }} />
                  </div>
                  <div className="pn-bday">{day.label} <span className="pn-mono">{dayNum}</span></div>
                </div>
              )
            })}
          </div>
        </div>
      </div>
    </article>
  )
}
