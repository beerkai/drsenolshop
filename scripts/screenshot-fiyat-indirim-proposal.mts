/**
 * npx tsx scripts/screenshot-fiyat-indirim-proposal.mts
 * Önce: npx next dev -p 3000  (veya PROPOSAL_BASE_URL)
 */
import { chromium, type Page } from 'playwright-core'
import { mkdir, readFile, stat } from 'node:fs/promises'
import path from 'node:path'

const BASE = process.env.PROPOSAL_BASE_URL ?? 'http://127.0.0.1:3000'
const OUT_DIR = process.env.PROPOSAL_SHOT_DIR ?? path.join(process.cwd(), 'docs/oneri-fiyat-indirim-screenshots')
const ARTIFACT_DIR = '/opt/cursor/artifacts'

type Shot = {
  name: string
  path: string
  width: number
  height: number
  deviceScaleFactor: number
  theme: 'dark' | 'light'
}

const shots: Shot[] = [
  {
    name: 'oneri-urun-mobile-dark.png',
    path: '/admin/oneri/fiyat-indirim/urun',
    width: 390,
    height: 844,
    deviceScaleFactor: 3,
    theme: 'dark',
  },
  {
    name: 'oneri-urun-desktop-dark.png',
    path: '/admin/oneri/fiyat-indirim/urun',
    width: 1440,
    height: 900,
    deviceScaleFactor: 2,
    theme: 'dark',
  },
  {
    name: 'oneri-urun-desktop-light.png',
    path: '/admin/oneri/fiyat-indirim/urun?theme=light',
    width: 1440,
    height: 900,
    deviceScaleFactor: 2,
    theme: 'light',
  },
  {
    name: 'oneri-indirimler-mobile-dark.png',
    path: '/admin/oneri/fiyat-indirim/indirimler',
    width: 390,
    height: 844,
    deviceScaleFactor: 3,
    theme: 'dark',
  },
  {
    name: 'oneri-indirimler-desktop-dark.png',
    path: '/admin/oneri/fiyat-indirim/indirimler',
    width: 1440,
    height: 900,
    deviceScaleFactor: 2,
    theme: 'dark',
  },
  {
    name: 'oneri-indirimler-light-desktop.png',
    path: '/admin/oneri/fiyat-indirim/indirimler?theme=light',
    width: 1440,
    height: 900,
    deviceScaleFactor: 2,
    theme: 'light',
  },
  {
    name: 'oneri-indirim-form-mobile-dark.png',
    path: '/admin/oneri/fiyat-indirim/indirimler/yeni',
    width: 390,
    height: 844,
    deviceScaleFactor: 3,
    theme: 'dark',
  },
  {
    name: 'oneri-indirim-form-desktop-dark.png',
    path: '/admin/oneri/fiyat-indirim/indirimler/yeni',
    width: 1440,
    height: 900,
    deviceScaleFactor: 2,
    theme: 'dark',
  },
]

async function applyTheme(page: Page, theme: 'dark' | 'light') {
  await page.evaluate((t) => {
    document.documentElement.setAttribute('data-admin-theme', t)
    const shell = document.querySelector('.admin-shell')
    if (shell) shell.setAttribute('data-admin-theme', t)
  }, theme)
}

async function assertPngNotBlank(filePath: string, minBytes = 40_000) {
  const st = await stat(filePath)
  if (st.size < minBytes) {
    throw new Error(`Screenshot too small (${st.size} B): ${filePath}`)
  }
  const buf = await readFile(filePath)
  // PNG signature
  if (buf[0] !== 0x89 || buf[1] !== 0x50) {
    throw new Error(`Not a PNG: ${filePath}`)
  }
}

async function capture(page: Page, outPath: string) {
  await page.screenshot({ path: outPath, fullPage: false, type: 'png' })
  await assertPngNotBlank(outPath)
}

async function main() {
  await mkdir(OUT_DIR, { recursive: true })
  await mkdir(ARTIFACT_DIR, { recursive: true }).catch(() => {})

  const browser = await chromium.launch()

  for (const s of shots) {
    const context = await browser.newContext({
      viewport: { width: s.width, height: s.height },
      deviceScaleFactor: s.deviceScaleFactor,
      colorScheme: s.theme,
      isMobile: s.width < 500,
      hasTouch: s.width < 500,
    })

    await context.addInitScript((theme: 'dark' | 'light') => {
      document.documentElement.setAttribute('data-admin-theme', theme)
    }, s.theme)

    const page = await context.newPage()
    const url = `${BASE}${s.path}`
    const res = await page.goto(url, { waitUntil: 'load', timeout: 120_000 })
    if (!res || !res.ok()) {
      throw new Error(`HTTP ${res?.status() ?? 'fail'} for ${url}`)
    }

    await page.waitForSelector('[data-proposal-ready="true"]', { timeout: 60_000 })
    if (s.path.includes('/yeni')) {
      await page.getByRole('dialog').first().waitFor({ state: 'visible', timeout: 60_000 })
    } else {
      await page.locator('.pn-page-title').first().waitFor({ state: 'visible', timeout: 60_000 })
    }
    await page.evaluate(() => document.fonts.ready)
    await applyTheme(page, s.theme)
    await page.waitForTimeout(600)

    const docPath = path.join(OUT_DIR, s.name)
    const artPath = path.join(ARTIFACT_DIR, s.name)
    await capture(page, docPath)
    await capture(page, artPath)

    const title = s.path.includes('/yeni')
      ? await page.getByRole('dialog').first().locator('h2').textContent()
      : await page.locator('.pn-page-title').first().textContent()
    console.log(`OK ${s.name} (${s.width}×${s.height} @${s.deviceScaleFactor}x) — “${title?.trim()}”`)

    await context.close()
  }

  await browser.close()
}

main().catch((e) => {
  console.error(e)
  process.exit(1)
})