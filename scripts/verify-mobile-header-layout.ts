/**
 * Mobil header çakışma kontrolü — puppeteer ile bounding box.
 * Kullanım: BASE_URL=http://127.0.0.1:3000 npx tsx scripts/verify-mobile-header-layout.ts
 */

import puppeteer from 'puppeteer'

const BASE_URL = process.env.BASE_URL?.trim() || 'http://127.0.0.1:3000'
const WIDTHS = [320, 360, 375, 390, 414, 430] as const

type Rect = { left: number; right: number; top: number; bottom: number; label: string }

function overlaps(a: Rect, b: Rect, gap = 0): boolean {
  return !(
    a.right <= b.left + gap ||
    a.left >= b.right - gap ||
    a.bottom <= b.top + gap ||
    a.top >= b.bottom - gap
  )
}

async function main() {
  const browser = await puppeteer.launch({
    headless: true,
    args: ['--no-sandbox', '--disable-setuid-sandbox'],
  })
  const page = await browser.newPage()
  await page.goto(`${BASE_URL}/tr`, { waitUntil: 'networkidle2', timeout: 120_000 })
  await page.waitForSelector('[data-storefront-toolbar]')

  const failures: string[] = []

  for (const width of WIDTHS) {
    await page.setViewport({ width, height: 844, deviceScaleFactor: 1 })
    await new Promise((r) => setTimeout(r, 400))

    const rects: Rect[] = await page.evaluate(() => {
      const toolbar = document.querySelector('[data-storefront-toolbar]')
      if (!toolbar) return []

      const nodes = Array.from(
        toolbar.querySelectorAll<HTMLElement>(
          '[data-header-zone="menu"], [data-header-zone="logo"], [data-header-control="search"], #storefront-cart-trigger',
        ),
      )

      const visible = nodes.filter((el) => {
        const r = el.getBoundingClientRect()
        if (r.width < 1 || r.height < 1) return false
        const style = window.getComputedStyle(el)
        return style.display !== 'none' && style.visibility !== 'hidden' && style.opacity !== '0'
      })

      return visible.map((el) => {
        const r = el.getBoundingClientRect()
        const label =
          el.getAttribute('data-header-zone') ||
          el.getAttribute('data-header-control') ||
          el.id ||
          el.tagName
        return { left: r.left, right: r.right, top: r.top, bottom: r.bottom, label }
      })
    })

    for (let i = 0; i < rects.length; i++) {
      for (let j = i + 1; j < rects.length; j++) {
        if (overlaps(rects[i], rects[j])) {
          failures.push(
            `${width}px: "${rects[i].label}" [${rects[i].left.toFixed(0)}–${rects[i].right.toFixed(0)}] ∩ "${rects[j].label}" [${rects[j].left.toFixed(0)}–${rects[j].right.toFixed(0)}]`,
          )
        }
      }
    }

    console.log(`${width}px OK — ${rects.length} controls`, rects.map((r) => `${r.label}:${r.left.toFixed(0)}-${r.right.toFixed(0)}`).join(' '))
  }

  await browser.close()

  if (failures.length > 0) {
    console.error('\nOVERLAP FAILURES:\n', failures.join('\n'))
    process.exit(1)
  }

  console.log('\nAll viewport widths passed — no header control overlap.')
}

main().catch((err) => {
  console.error(err)
  process.exit(1)
})