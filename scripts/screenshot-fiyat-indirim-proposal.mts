/**
 * npx tsx scripts/screenshot-fiyat-indirim-proposal.mts
 * Önce: npx next dev -p 3000
 */
import { chromium } from 'playwright-core'
import { mkdir } from 'node:fs/promises'
import path from 'node:path'

const BASE = process.env.PROPOSAL_BASE_URL ?? 'http://127.0.0.1:3000'
const OUT_DIR = process.env.PROPOSAL_SHOT_DIR ?? path.join(process.cwd(), 'docs/oneri-fiyat-indirim-screenshots')
const ARTIFACT_DIR = '/opt/cursor/artifacts'

const shots: { name: string; path: string; width: number; height: number }[] = [
  { name: 'oneri-urun-mobile-dark.png', path: '/admin/oneri/fiyat-indirim/urun', width: 390, height: 844 },
  { name: 'oneri-urun-desktop-dark.png', path: '/admin/oneri/fiyat-indirim/urun', width: 1440, height: 900 },
  { name: 'oneri-indirimler-mobile-dark.png', path: '/admin/oneri/fiyat-indirim/indirimler', width: 390, height: 844 },
  { name: 'oneri-indirimler-desktop-dark.png', path: '/admin/oneri/fiyat-indirim/indirimler', width: 1440, height: 900 },
  { name: 'oneri-indirimler-light-desktop.png', path: '/admin/oneri/fiyat-indirim/indirimler?theme=light', width: 1440, height: 900 },
  { name: 'oneri-indirim-form-mobile-dark.png', path: '/admin/oneri/fiyat-indirim/indirimler/yeni', width: 390, height: 844 },
  { name: 'oneri-indirim-form-desktop-dark.png', path: '/admin/oneri/fiyat-indirim/indirimler/yeni', width: 1440, height: 900 },
]

async function main() {
  await mkdir(OUT_DIR, { recursive: true })
  await mkdir(ARTIFACT_DIR, { recursive: true }).catch(() => {})

  const browser = await chromium.launch()
  for (const s of shots) {
    const context = await browser.newContext({
      viewport: { width: s.width, height: s.height },
      colorScheme: s.name.includes('light') ? 'light' : 'dark',
    })
    const page = await context.newPage()
    await page.goto(`${BASE}${s.path}`, { waitUntil: 'networkidle', timeout: 120_000 })
    await page.evaluate(() => {
      document.documentElement.setAttribute('data-admin-theme', 'dark')
      const shell = document.querySelector('.admin-shell')
      if (shell) shell.setAttribute('data-admin-theme', 'dark')
    })
    if (s.name.includes('light')) {
      await page.evaluate(() => {
        document.documentElement.setAttribute('data-admin-theme', 'light')
        const shell = document.querySelector('.admin-shell')
        if (shell) shell.setAttribute('data-admin-theme', 'light')
      })
    }
    await page.waitForTimeout(400)
    const docPath = path.join(OUT_DIR, s.name)
    const artPath = path.join(ARTIFACT_DIR, s.name)
    await page.screenshot({ path: docPath, fullPage: true })
    await page.screenshot({ path: artPath, fullPage: true })
    await context.close()
    console.log('wrote', docPath, 'and', artPath)
  }
  await browser.close()
}

main().catch((e) => {
  console.error(e)
  process.exit(1)
})