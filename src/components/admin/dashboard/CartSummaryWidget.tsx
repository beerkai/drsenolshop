import type { CartSummaryWidgetData } from '@/lib/cart-summary-widget'

const SURFACE = '#1C392D'
const GOLD = '#D5B17A'
const GOLD_MUTED = '#C9A46B'
const LABEL = 'rgba(255,255,255,0.65)'
const DIVIDER = 'rgba(255,255,255,0.1)'

function formatConversion(pct: number | null): string {
  if (pct === null) return '—'
  return `%${pct.toLocaleString('tr-TR', { maximumFractionDigits: 1 })}`
}

interface CartSummaryWidgetProps {
  data: CartSummaryWidgetData
}

export function CartSummaryWidget({ data }: CartSummaryWidgetProps) {
  const maxBar = Math.max(1, ...data.dayBars.map((d) => d.count))
  const topMax = Math.max(1, ...data.topProducts.map((p) => p.add_count))

  const miniStats = [
    { label: 'Ziyaretçi', value: data.todayVisitors },
    { label: 'Sepet', value: data.todayCarts },
    { label: 'Sipariş', value: data.todayOrders },
    { label: 'Dönüşüm', value: formatConversion(data.conversionPct), text: true },
  ] as const

  return (
    <section className="pn-cart-widget" aria-labelledby="pn-cart-widget-title">
      <style>{`
        .pn-cart-widget {
          background: ${SURFACE};
          border-radius: 22px;
          border: 1px solid rgba(255,255,255,0.08);
          box-shadow: 0 18px 40px rgba(28, 57, 45, 0.22);
          padding: clamp(18px, 3vw, 24px);
          margin-bottom: 20px;
          color: #fff;
        }
        .pn-cart-widget-head {
          display: flex;
          align-items: center;
          justify-content: space-between;
          gap: 12px;
          margin-bottom: 18px;
        }
        .pn-cart-widget-brand {
          display: flex;
          align-items: center;
          gap: 8px;
          min-width: 0;
        }
        .pn-cart-widget-dot {
          width: 7px;
          height: 7px;
          border-radius: 50%;
          background: ${GOLD};
          flex-shrink: 0;
          box-shadow: 0 0 0 3px rgba(213, 177, 122, 0.25);
        }
        .pn-cart-widget-title {
          margin: 0;
          font-family: var(--font-jetbrains), monospace;
          font-size: 11px;
          letter-spacing: 0.12em;
          text-transform: uppercase;
          color: ${LABEL};
          font-weight: 500;
        }
        .pn-cart-widget-range {
          font-family: var(--font-jetbrains), monospace;
          font-size: 10px;
          letter-spacing: 0.06em;
          color: ${LABEL};
          white-space: nowrap;
        }
        .pn-cart-widget-hero {
          margin-bottom: 14px;
        }
        .pn-cart-widget-hero-value {
          margin: 0;
          font-size: clamp(28px, 5vw, 36px);
          font-weight: 600;
          font-variant-numeric: tabular-nums;
          line-height: 1.1;
          color: #fff;
        }
        .pn-cart-widget-hero-sub {
          margin: 6px 0 0;
          font-size: 13px;
          color: ${LABEL};
        }
        .pn-cart-widget-mini {
          display: grid;
          grid-template-columns: repeat(4, minmax(0, 1fr));
          gap: 8px;
          margin-bottom: 20px;
        }
        .pn-cart-widget-mini-cell {
          text-align: center;
          padding: 8px 4px;
          border-radius: 12px;
          background: rgba(255,255,255,0.04);
        }
        .pn-cart-widget-mini-label {
          display: block;
          font-size: 9px;
          letter-spacing: 0.08em;
          text-transform: uppercase;
          color: ${LABEL};
          margin-bottom: 4px;
          font-family: var(--font-jetbrains), monospace;
        }
        .pn-cart-widget-mini-value {
          font-size: 15px;
          font-weight: 600;
          font-variant-numeric: tabular-nums;
          color: #fff;
        }
        .pn-cart-widget-chart-label {
          font-family: var(--font-jetbrains), monospace;
          font-size: 10px;
          letter-spacing: 0.1em;
          text-transform: uppercase;
          color: ${LABEL};
          margin: 0 0 10px;
        }
        .pn-cart-widget-bars {
          display: grid;
          grid-template-columns: repeat(7, minmax(0, 1fr));
          gap: 6px;
          align-items: end;
          min-height: 88px;
        }
        .pn-cart-widget-bar-col {
          display: flex;
          flex-direction: column;
          align-items: center;
          gap: 4px;
        }
        .pn-cart-widget-bar-count {
          font-size: 10px;
          font-variant-numeric: tabular-nums;
          color: rgba(255,255,255,0.85);
          min-height: 14px;
        }
        .pn-cart-widget-bar-track {
          width: 100%;
          max-width: 28px;
          height: 52px;
          display: flex;
          align-items: flex-end;
          justify-content: center;
        }
        .pn-cart-widget-bar-pill {
          width: 100%;
          min-height: 6px;
          border-radius: 999px;
          background: linear-gradient(180deg, ${GOLD} 0%, ${GOLD_MUTED} 100%);
          transition: height 0.2s ease;
        }
        .pn-cart-widget-bar-day {
          font-size: 9px;
          color: ${LABEL};
          font-family: var(--font-jetbrains), monospace;
        }
        .pn-cart-widget-top {
          margin-top: 20px;
          padding-top: 16px;
          border-top: 1px solid ${DIVIDER};
        }
        .pn-cart-widget-top h3 {
          margin: 0 0 12px;
          font-size: 11px;
          font-family: var(--font-jetbrains), monospace;
          letter-spacing: 0.1em;
          text-transform: uppercase;
          color: ${LABEL};
          font-weight: 500;
        }
        .pn-cart-widget-top-list {
          list-style: none;
          margin: 0;
          padding: 0;
          display: flex;
          flex-direction: column;
          gap: 12px;
        }
        .pn-cart-widget-top-row {
          display: grid;
          grid-template-columns: 1fr auto;
          gap: 8px;
          align-items: baseline;
        }
        .pn-cart-widget-top-name {
          font-size: 13px;
          line-height: 1.35;
          color: rgba(255,255,255,0.92);
          overflow: hidden;
          text-overflow: ellipsis;
          white-space: nowrap;
        }
        .pn-cart-widget-top-count {
          font-size: 13px;
          font-weight: 600;
          font-variant-numeric: tabular-nums;
          color: ${GOLD};
        }
        .pn-cart-widget-top-bar {
          grid-column: 1 / -1;
          height: 4px;
          border-radius: 999px;
          background: rgba(255,255,255,0.08);
          overflow: hidden;
        }
        .pn-cart-widget-top-bar-fill {
          height: 100%;
          border-radius: 999px;
          background: ${GOLD};
          opacity: 0.85;
        }
        .pn-cart-widget-empty {
          margin: 0;
          font-size: 13px;
          line-height: 1.5;
          color: ${LABEL};
        }
        @media (max-width: 520px) {
          .pn-cart-widget-mini {
            grid-template-columns: repeat(2, minmax(0, 1fr));
          }
          .pn-cart-widget-bars { gap: 4px; }
          .pn-cart-widget-bar-track { max-width: 22px; height: 44px; }
        }
      `}</style>

      <div className="pn-cart-widget-head">
        <div className="pn-cart-widget-brand">
          <span className="pn-cart-widget-dot" aria-hidden />
          <div>
            <h2 id="pn-cart-widget-title" className="pn-cart-widget-title">
              Sepet Özeti · <span lang="en">drsenol.shop</span>
            </h2>
          </div>
        </div>
        <span className="pn-cart-widget-range">Bugün · Son 7 gün</span>
      </div>

      <div className="pn-cart-widget-hero">
        <p className="pn-cart-widget-hero-value">
          {data.ready ? data.todayCarts : '—'}{' '}
          <span style={{ fontSize: '0.55em', fontWeight: 500, color: LABEL }}>sepet</span>
        </p>
        <p className="pn-cart-widget-hero-sub">
          {data.ready
            ? `Son 7 günde ${data.weekCarts} sepet`
            : 'Sepet istatistikleri yüklenemedi'}
        </p>
      </div>

      <div className="pn-cart-widget-mini">
        {miniStats.map((cell) => (
          <div key={cell.label} className="pn-cart-widget-mini-cell">
            <span className="pn-cart-widget-mini-label">{cell.label}</span>
            <span className="pn-cart-widget-mini-value">
              {'text' in cell && cell.text ? cell.value : (data.ready ? cell.value : '—')}
            </span>
          </div>
        ))}
      </div>

      <p className="pn-cart-widget-chart-label">Son 7 gün sepet</p>
      <div className="pn-cart-widget-bars" role="img" aria-label="Son yedi gün sepete ekleme sayıları">
        {data.dayBars.map((day) => {
          const h = day.count <= 0 ? 6 : 6 + Math.round((day.count / maxBar) * 46)
          return (
            <div key={day.dateKey} className="pn-cart-widget-bar-col">
              <span className="pn-cart-widget-bar-count">{data.ready ? day.count : ''}</span>
              <div className="pn-cart-widget-bar-track">
                <div
                  className="pn-cart-widget-bar-pill"
                  style={{ height: data.ready ? `${h}px` : '6px', opacity: day.count ? 1 : 0.35 }}
                />
              </div>
              <span className="pn-cart-widget-bar-day">{day.label}</span>
            </div>
          )
        })}
      </div>

      <div className="pn-cart-widget-top">
        <h3>En çok sepete eklenen ürünler</h3>
        {data.topProducts.length === 0 ? (
          <p className="pn-cart-widget-empty">
            Henüz ürün bazlı sepet kaydı yok — yeni eklemeler burada birikecek.
          </p>
        ) : (
          <ul className="pn-cart-widget-top-list">
            {data.topProducts.map((row) => (
              <li key={`${row.product_slug ?? ''}-${row.product_title}`}>
                <div className="pn-cart-widget-top-row">
                  <span className="pn-cart-widget-top-name" title={row.product_title}>
                    {row.product_title}
                  </span>
                  <span className="pn-cart-widget-top-count">{row.add_count}</span>
                  <div className="pn-cart-widget-top-bar" aria-hidden>
                    <div
                      className="pn-cart-widget-top-bar-fill"
                      style={{ width: `${Math.round((row.add_count / topMax) * 100)}%` }}
                    />
                  </div>
                </div>
              </li>
            ))}
          </ul>
        )}
      </div>
    </section>
  )
}