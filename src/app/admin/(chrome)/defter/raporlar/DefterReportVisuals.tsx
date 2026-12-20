'use client'

import { formatPrice } from '@/types'
import type { DailyTrendRow, GuideCompareRow, PaymentBreakdownRow } from '@/lib/ledger-report'

const HATCH_IDS = {
  solid: 'dr-solid',
  diag: 'dr-diag',
  cross: 'dr-cross',
} as const

export function PrintPatternDefs() {
  return (
    <svg width={0} height={0} aria-hidden style={{ position: 'absolute' }}>
      <defs>
        <pattern id={HATCH_IDS.diag} patternUnits="userSpaceOnUse" width={6} height={6} patternTransform="rotate(45)">
          <line x1={0} y1={0} x2={0} y2={6} stroke="#000" strokeWidth={2} />
        </pattern>
        <pattern id={HATCH_IDS.cross} patternUnits="userSpaceOnUse" width={8} height={8}>
          <path d="M0,8 L8,0 M-2,2 L2,-2 M6,10 L10,6" stroke="#000" strokeWidth={1.2} />
        </pattern>
      </defs>
    </svg>
  )
}

export function TrendChart({
  rows,
  compact,
  printLayout,
  labels,
}: {
  rows: DailyTrendRow[]
  compact?: boolean
  /** Yazdırma özeti — sabit yükseklik ve yatay bar şeridi */
  printLayout?: boolean
  labels?: string[]
}) {
  if (rows.length === 0) {
    return <p style={{ color: 'var(--ad-fg-faint)', fontSize: 13, margin: 0 }}>Bu dönemde kayıt yok.</p>
  }

  const max = Math.max(...rows.map((r) => r.totalSale), 1)
  const h = printLayout ? 150 : compact ? 120 : 160
  const stackPx = printLayout ? h - 18 : 0
  const gap = rows.length > 31 ? 2 : rows.length > 14 ? 3 : 5
  const showEvery = rows.length > 20 ? Math.ceil(rows.length / 10) : rows.length > 14 ? 2 : 1

  return (
    <div className={printLayout ? 'dr-trend-wrap dr-trend-wrap--print' : 'dr-trend-wrap'}>
      <div className={printLayout ? 'dr-trend-scroll-print' : 'pn-chart-scroll'}>
        <div className="dr-trend-bars" style={{ height: h, gap }}>
          {rows.map((d, i) => {
            const totalH = (d.totalSale / max) * 100
            const netH = (d.netToUs / max) * 100
            const commH = Math.max(0, totalH - netH)
            const label = labels?.[i] ?? d.date.slice(8)
            const commPx = printLayout ? Math.max(0, (commH / 100) * stackPx) : 0
            const netPx = printLayout ? Math.max(d.netToUs > 0 ? 2 : 0, (netH / 100) * stackPx) : 0
            return (
              <div key={d.date} className="dr-trend-col" title={`${d.date} · ${d.entryCount} kayıt · ${formatPrice(d.totalSale)}`}>
                <div
                  className="dr-trend-stack"
                  style={printLayout ? { height: stackPx } : { height: '100%' }}
                >
                  {commH > 0 ? (
                    <span
                      className="dr-bar dr-bar-commission"
                      style={
                        printLayout
                          ? { height: commPx, minHeight: commPx > 0 ? 2 : 0 }
                          : { height: `${commH}%` }
                      }
                      aria-hidden
                    />
                  ) : null}
                  <span
                    className="dr-bar dr-bar-net"
                    style={
                      printLayout
                        ? { height: netPx, minHeight: d.netToUs > 0 ? 2 : 0 }
                        : { height: `${netH}%`, minHeight: d.netToUs > 0 ? 2 : 0 }
                    }
                    aria-hidden
                  />
                </div>
                {i % showEvery === 0 ? (
                  <span className="dr-trend-label pn-mono">{label}</span>
                ) : (
                  <span className="dr-trend-label pn-mono" aria-hidden>&nbsp;</span>
                )}
              </div>
            )
          })}
        </div>
      </div>
      <div className="dr-legend" aria-label="Grafik açıklaması">
        <span><i className="dr-swatch dr-swatch-net" /> Bize kalan (net)</span>
        <span><i className="dr-swatch dr-swatch-comm" /> Rehber komisyonu</span>
      </div>
    </div>
  )
}

export function PaymentChart({ rows }: { rows: PaymentBreakdownRow[] }) {
  const total = rows.reduce((a, r) => a + r.totalSale, 0) || 1
  return (
    <div className="dr-hbars">
      {rows.map((r) => {
        const pct = Math.round((r.totalSale / total) * 100)
        const isCard = r.method === 'card'
        return (
          <div key={r.method} className="dr-hbar-row">
            <div className="dr-hbar-meta">
              <span className="dr-hbar-label">
                <i className={`dr-swatch ${isCard ? 'dr-swatch-card' : 'dr-swatch-cash'}`} />
                {r.label}
              </span>
              <span className="pn-mono dr-hbar-stats" style={{ fontSize: 11, color: 'var(--ad-fg-muted)' }}>
                <span className="dr-hbar-count">{r.count} kayıt</span>
                <span aria-hidden> · </span>
                {formatPrice(r.totalSale)} ({pct}%)
              </span>
            </div>
            <div className="dr-hbar-track" role="presentation">
              <span className={`dr-hbar-fill ${isCard ? 'dr-hbar-fill-card' : 'dr-hbar-fill-cash'}`} style={{ width: `${pct}%` }} />
            </div>
          </div>
        )
      })}
    </div>
  )
}

export function GuideCompareChart({ rows }: { rows: GuideCompareRow[] }) {
  const max = Math.max(...rows.map((r) => r.totalSale), 1)
  return (
    <div className="dr-guide-grid">
      {rows.map((r) => {
        const w = Math.round((r.totalSale / max) * 100)
        const guided = r.kind === 'guided'
        return (
          <div key={r.kind} className="dr-guide-card">
            <p className="pn-eyebrow-muted" style={{ margin: '0 0 8px' }}>
              {r.label}
            </p>
            <p className="pn-display" style={{ fontSize: 22, margin: '0 0 4px', color: 'var(--ad-fg)' }}>
              {formatPrice(r.totalSale)}
            </p>
            <p className="dr-guide-stats" style={{ margin: '0 0 12px', fontSize: 12, color: 'var(--ad-fg-muted)' }}>
              <span className="dr-hbar-count">{r.count} kayıt</span>
              <span aria-hidden> · </span>
              net {formatPrice(r.netToUs)}
              {guided && r.guideCommission > 0 ? ` · komisyon ${formatPrice(r.guideCommission)}` : ''}
            </p>
            <div className="dr-hbar-track">
              <span
                className={`dr-hbar-fill ${guided ? 'dr-hbar-fill-guided' : 'dr-hbar-fill-unguided'}`}
                style={{ width: `${w}%` }}
              />
            </div>
          </div>
        )
      })}
    </div>
  )
}

export function DualSparkline({
  netSeries,
  totalSeries,
  width = 280,
  height = 56,
}: {
  netSeries: number[]
  totalSeries: number[]
  width?: number
  height?: number
}) {
  const data = netSeries.length ? netSeries : [0]
  const data2 = totalSeries.length ? totalSeries : [0]
  const max = Math.max(...data, ...data2, 1)
  const min = 0
  const range = max - min || 1
  const step = data.length > 1 ? width / (data.length - 1) : width

  const line = (arr: number[], dash?: string) => {
    const pts = arr.map((v, i) => {
      const x = i * step
      const y = height - ((v - min) / range) * (height - 4) - 2
      return `${i === 0 ? 'M' : 'L'} ${x} ${y}`
    })
    return (
      <path
        d={pts.join(' ')}
        fill="none"
        stroke="#000"
        strokeWidth={1.5}
        strokeDasharray={dash}
        className={dash ? 'dr-spark-total' : 'dr-spark-net'}
      />
    )
  }

  return (
    <svg width="100%" height={height} viewBox={`0 0 ${width} ${height}`} className="dr-dual-spark" role="img" aria-label="Zaman içinde net ve toplam satış">
      {line(data2, '4 3')}
      {line(data)}
      <text x={4} y={12} fontSize={9} fill="currentColor" className="dr-spark-tag">— net · · · toplam</text>
    </svg>
  )
}