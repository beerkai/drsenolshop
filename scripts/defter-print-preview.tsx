/**
 * Defter yazdırma önizlemesi — fixture veri ile A4 PDF üretir (üretim DB'ye dokunmaz).
 * Kullanım: npx tsx scripts/defter-print-preview.ts
 */
import assert from 'node:assert/strict'
import { readFileSync, mkdirSync, writeFileSync } from 'node:fs'
import path from 'node:path'
import React from 'react'
import { renderToStaticMarkup } from 'react-dom/server'
import { DefterReportPrintView } from '../src/app/admin/(chrome)/defter/raporlar/DefterReportPrintView'
import type { LedgerReportSnapshot } from '../src/lib/ledger-report'
import type { LedgerEntry } from '../src/lib/ledger'

const OUT = path.join(process.cwd(), 'artifacts', 'defter-print-preview')

function baseSummary(entryCount: number, total: number): LedgerReportSnapshot['summary'] {
  const guideCommissionTotal = Math.round(total * 0.12)
  return {
    entryCount,
    totalSale: total,
    cashSale: Math.round(total * 0.55),
    cardSale: Math.round(total * 0.45),
    guideCommissionTotal,
    netToUs: total - guideCommissionTotal,
    receivable: Math.round(total * 0.04),
    payable: Math.round(guideCommissionTotal * 0.3),
    guidedSale: Math.round(total * 0.4),
    unguidedSale: Math.round(total * 0.6),
    guidedCount: Math.max(1, Math.floor(entryCount * 0.35)),
    unguidedCount: Math.max(0, entryCount - Math.floor(entryCount * 0.35)),
  }
}

function entry(i: number, day: string): LedgerEntry {
  return {
    id: `e-${i}`,
    entry_date: day,
    entry_time: `${String(9 + (i % 9)).padStart(2, '0')}:${String((i * 7) % 60).padStart(2, '0')}`,
    plate: `34 DR ${100 + (i % 40)}`,
    employee_name: ['Ayşe', 'Mehmet', 'Zeynep', 'Can'][i % 4]!,
    employee_id: null,
    payment_method: i % 3 === 0 ? 'card' : 'cash',
    sale_amount: 450 + (i % 7) * 125,
    has_guide: i % 4 === 0,
    guide_commission: i % 4 === 0 ? 80 + (i % 5) * 20 : null,
    customer_paid: i % 11 !== 0,
    guide_paid: i % 5 !== 0,
    notes: i % 6 === 0 ? 'Hediye paketi' : null,
    created_by_email: 'admin@example.com',
    created_at: `${day}T07:00:00Z`,
    updated_at: null,
  }
}

function dailyFixture(): LedgerReportSnapshot {
  const day = '2026-03-12'
  const entries = Array.from({ length: 22 }, (_, i) => entry(i, day))
  const plates = [
    { key: '1', label: '34 DR 101', count: 4, totalSale: 4200, guideCommission: 320, netToUs: 3880 },
    { key: '2', label: '34 DR 118', count: 3, totalSale: 3100, guideCommission: 240, netToUs: 2860 },
    { key: '3', label: '06 ANK 44', count: 2, totalSale: 2100, guideCommission: 0, netToUs: 2100 },
    { key: '4', label: '35 IZM 09', count: 2, totalSale: 1800, guideCommission: 160, netToUs: 1640 },
  ]
  const total = entries.reduce((a, e) => a + Number(e.sale_amount), 0)
  return {
    ok: true,
    mode: 'today',
    title: 'Günlük rapor · 12 Mart 2026 Perşembe',
    subtitle: 'Geçmiş tarih için günlük rapor — plaka ve e-ticaret detayı dahil',
    from: day,
    to: day,
    generatedAt: new Date().toISOString(),
    fingerprint: 'preview:daily',
    summary: baseSummary(entries.length, total),
    dailyTrend: [
      {
        date: day,
        entryCount: entries.length,
        totalSale: total,
        guideCommission: baseSummary(entries.length, total).guideCommissionTotal,
        netToUs: baseSummary(entries.length, total).netToUs,
      },
    ],
    paymentBreakdown: [
      { method: 'cash', label: 'Nakit', count: 14, totalSale: Math.round(total * 0.58) },
      { method: 'card', label: 'Kart', count: 8, totalSale: Math.round(total * 0.42) },
    ],
    guideCompare: [
      {
        kind: 'guided',
        label: 'Rehberli',
        count: 6,
        totalSale: Math.round(total * 0.38),
        guideCommission: 680,
        netToUs: Math.round(total * 0.38) - 680,
      },
      {
        kind: 'unguided',
        label: 'Rehbersiz',
        count: 16,
        totalSale: Math.round(total * 0.62),
        guideCommission: 0,
        netToUs: Math.round(total * 0.62),
      },
    ],
    byEmployee: [
      { key: 'a', label: 'Ayşe', count: 8, totalSale: 5200, guideCommission: 240, netToUs: 4960 },
      { key: 'm', label: 'Mehmet', count: 7, totalSale: 4800, guideCommission: 320, netToUs: 4480 },
      { key: 'z', label: 'Zeynep', count: 4, totalSale: 2900, guideCommission: 120, netToUs: 2780 },
      { key: 'c', label: 'Can', count: 3, totalSale: 2100, guideCommission: 80, netToUs: 2020 },
      { key: 'e', label: 'Elif', count: 2, totalSale: 1400, guideCommission: 0, netToUs: 1400 },
      { key: 'o', label: 'Onur', count: 2, totalSale: 1300, guideCommission: 60, netToUs: 1240 },
      { key: 's', label: 'Selin', count: 1, totalSale: 875, guideCommission: 0, netToUs: 875 },
    ],
    byPlateTop: plates,
    daily: {
      date: day,
      dateLabel: '12 Mart 2026 Perşembe',
      isHistoricalDailyReport: true,
      entries,
      plates,
      ecommerce: {
        orderCount: 2,
        totalRevenue: 1875,
        orders: [
          {
            order_number: 'DS-20260312-0042',
            created_at: '2026-03-12T14:22:00.000Z',
            customer_name: 'Elif K.',
            total_amount: 1125,
            payment_method: 'paytr',
            payment_label: 'Kart (PayTR)',
            status: 'paid',
            item_count: 3,
            items: [
              { product_name: 'Kestane Balı 460g', quantity: 1 },
              { product_name: 'Süzme Çiçek Balı 850g', quantity: 1 },
              { product_name: 'Propolis Damla', quantity: 1 },
            ],
          },
          {
            order_number: 'DS-20260312-0048',
            created_at: '2026-03-12T18:05:00.000Z',
            customer_name: 'Onur T.',
            total_amount: 750,
            payment_method: 'bank_transfer',
            payment_label: 'Havale',
            status: 'paid',
            item_count: 1,
            items: [{ product_name: 'Süper Blend 2×460g', quantity: 1 }],
          },
        ],
      },
    },
  }
}

function monthFixture(): LedgerReportSnapshot {
  const trend = Array.from({ length: 28 }, (_, i) => {
    const d = 1 + i
    const date = `2026-03-${String(d).padStart(2, '0')}`
    const totalSale = 3200 + (i % 9) * 410 + (i % 3) * 200
    const guideCommission = Math.round(totalSale * 0.11)
    return {
      date,
      entryCount: 6 + (i % 5),
      totalSale,
      guideCommission,
      netToUs: totalSale - guideCommission,
    }
  })
  const totalSale = trend.reduce((a, t) => a + t.totalSale, 0)
  return {
    ok: true,
    mode: 'month',
    title: 'Bu ay · Mart 2026',
    subtitle: 'Takvim ayı özeti — e-ticaret detayı yok',
    from: '2026-03-01',
    to: '2026-03-28',
    generatedAt: new Date().toISOString(),
    fingerprint: 'preview:month',
    summary: baseSummary(142, totalSale),
    dailyTrend: trend,
    paymentBreakdown: [
      { method: 'cash', label: 'Nakit', count: 86, totalSale: Math.round(totalSale * 0.52) },
      { method: 'card', label: 'Kart', count: 56, totalSale: Math.round(totalSale * 0.48) },
    ],
    guideCompare: [
      {
        kind: 'guided',
        label: 'Rehberli',
        count: 48,
        totalSale: Math.round(totalSale * 0.36),
        guideCommission: Math.round(totalSale * 0.05),
        netToUs: Math.round(totalSale * 0.31),
      },
      {
        kind: 'unguided',
        label: 'Rehbersiz',
        count: 94,
        totalSale: Math.round(totalSale * 0.64),
        guideCommission: 0,
        netToUs: Math.round(totalSale * 0.64),
      },
    ],
    byEmployee: [
      { key: 'a', label: 'Ayşe', count: 42, totalSale: 42000, guideCommission: 2100, netToUs: 39900 },
      { key: 'm', label: 'Mehmet', count: 38, totalSale: 38500, guideCommission: 1980, netToUs: 36520 },
      { key: 'z', label: 'Zeynep', count: 35, totalSale: 35200, guideCommission: 1640, netToUs: 33560 },
      { key: 'c', label: 'Can', count: 27, totalSale: 28100, guideCommission: 920, netToUs: 27180 },
    ],
    byPlateTop: Array.from({ length: 12 }, (_, i) => ({
      key: String(i),
      label: `34 DR ${200 + i}`,
      count: 4 + (i % 3),
      totalSale: 8200 - i * 420,
      guideCommission: i % 2 === 0 ? 340 : 0,
      netToUs: 8200 - i * 420 - (i % 2 === 0 ? 340 : 0),
    })),
    daily: null,
  }
}

function wrapHtml(body: string, extraScreenCss: string): string {
  const root = process.cwd()
  const adminCss = readFileSync(path.join(root, 'src/app/admin/admin.css'), 'utf8')
  const printCss = readFileSync(
    path.join(root, 'src/app/admin/(chrome)/defter/raporlar/defter-report-print.css'),
    'utf8',
  )
  const screenHelpers = readFileSync(path.join(root, 'scripts/defter-print-preview-screen.css'), 'utf8')

  return `<!DOCTYPE html>
<html lang="tr">
<head>
<meta charset="utf-8" />
<title>Defter print preview</title>
<link rel="preconnect" href="https://fonts.googleapis.com" />
<link href="https://fonts.googleapis.com/css2?family=Cormorant+Garamond:wght@500;600&family=Inter:wght@400;600;700&family=JetBrains+Mono:wght@400;500&display=swap" rel="stylesheet" />
<style>
:root {
  --font-inter: 'Inter', system-ui, sans-serif;
  --font-cormorant: 'Cormorant Garamond', Georgia, serif;
  --font-jetbrains: 'JetBrains Mono', monospace;
  --ad-fg: #111;
  --ad-fg-muted: #444;
  --ad-fg-faint: #666;
  --ad-line: #ccc;
  --ad-line-faint: #e8e8e8;
  --ad-gold-deep: #333;
}
${adminCss}
${printCss}
${screenHelpers}
${extraScreenCss}
</style>
</head>
<body class="admin-shell preview-sheet">
${body}
</body>
</html>`
}

async function pdfPageCount(pdfPath: string): Promise<number> {
  const buf = readFileSync(pdfPath)
  const text = buf.toString('latin1')
  const matches = text.match(/\/Type\s*\/Page[^s]/g)
  return matches?.length ?? 0
}

async function main() {
  mkdirSync(OUT, { recursive: true })

  const cases = [
    { name: 'daily', report: dailyFixture() },
    { name: 'daily-seven-employees', report: dailyFixture() },
    { name: 'monthly', report: monthFixture() },
  ] as const

  const { chromium } = await import('playwright')

  for (const { name, report } of cases) {
    const markup = renderToStaticMarkup(<DefterReportPrintView report={report} />)
    const htmlPath = path.join(OUT, `${name}-print.html`)
    writeFileSync(htmlPath, wrapHtml(markup, ''))

    const browser = await chromium.launch()
    const page = await browser.newPage()
    await page.goto(`file://${htmlPath}`)
    await page.emulateMedia({ media: 'print' })

    const pdfPath = path.join(OUT, `${name}-a4.pdf`)
    const pngPath = path.join(OUT, `${name}-a4-page1.png`)

    await page.pdf({
      path: pdfPath,
      format: 'A4',
      printBackground: true,
      margin: { top: '8mm', bottom: '8mm', left: '9mm', right: '9mm' },
    })

    const pages = await pdfPageCount(pdfPath)
    await page.screenshot({ path: pngPath, fullPage: true })
    if (pages > 1) {
      const page2 = await browser.newPage()
      await page2.goto(`file://${htmlPath}`)
      await page2.emulateMedia({ media: 'print' })
      await page2.evaluate(() => window.scrollTo(0, 1100))
      await page2.screenshot({
        path: path.join(OUT, `${name}-a4-page2.png`),
        fullPage: false,
      })
      await page2.close()
    }

    await browser.close()

    console.log(`${name}: ${pages} page(s) → ${pdfPath}`)
    console.log(`  preview image: ${pngPath}`)

    if (name === 'daily' || name === 'daily-seven-employees') {
      assert.equal(pages, 1, `${name}: günlük rapor tek A4 sayfası olmalı`)
      const empCount = report.byEmployee.length
      assert.ok(empCount > 5, `${name}: çalışan önizlemesi 5’ten fazla olmalı`)
    }
    if (name === 'monthly') {
      assert.ok(pages >= 1, 'Aylık rapor en az bir sayfa olmalı')
    }
  }

  console.log('Defter yazdırma önizlemeleri hazır.')
}

main().catch((e) => {
  console.error(e)
  process.exit(1)
})