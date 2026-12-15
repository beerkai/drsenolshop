/**
 * Parfüm ana görsel köşe rengi — Goldylium --gl-photo-bg
 * npx tsx scripts/measure-goldylium-photo-bg.ts
 */
import fs from 'node:fs'
import path from 'node:path'
import sharp from 'sharp'
import { GOLDYLIUM_PERFUME_PRODUCT_SLUGS } from '../src/lib/goldylium-storefront-exit'

function rgbHex(r: number, g: number, b: number): string {
  return `#${[r, g, b].map((x) => x.toString(16).padStart(2, '0')).join('')}`
}

async function cornerColors(file: string): Promise<string[]> {
  const { data, info } = await sharp(file).raw().toBuffer({ resolveWithObject: true })
  const w = info.width
  const h = info.height
  const c = info.channels
  const pts: [number, number][] = [
    [0, 0],
    [w - 1, 0],
    [0, h - 1],
    [w - 1, h - 1],
  ]
  return pts.map(([x, y]) => {
    const i = (y * w + x) * c
    return rgbHex(data[i], data[i + 1], data[i + 2])
  })
}

async function main() {
  const counts: Record<string, number> = {}
  for (const slug of GOLDYLIUM_PERFUME_PRODUCT_SLUGS) {
    const file = path.join('public/thumbs', slug, '0.webp')
    if (!fs.existsSync(file)) {
      console.log('skip (no local thumb):', slug)
      continue
    }
    const corners = await cornerColors(file)
    console.log(slug, corners.join(', '))
    for (const hex of corners) counts[hex] = (counts[hex] ?? 0) + 1
  }
  const top = Object.entries(counts).sort((a, b) => b[1] - a[1])[0]
  console.log('en yaygın köşe rengi:', top?.[0] ?? '—')
}

main().catch((e) => {
  console.error(e)
  process.exit(1)
})