// ═══════════════════════════════════════════════════════════════
// GET /meta-products.csv — herkese açık Meta ürün kataloğu
// ─ Fiyat/stok: vitrin ile aynı sunucu yardımcıları (kampanya dahil)
// ═══════════════════════════════════════════════════════════════

import { NextResponse } from 'next/server'
import { buildMetaCatalogCsv, metaCatalogRevalidateSeconds } from '@/lib/meta/catalog-feed'
import { isSupabaseConfigured } from '@/lib/supabase'

export const dynamic = 'force-dynamic'

export async function GET() {
  if (!isSupabaseConfigured()) {
    return new NextResponse('Katalog yapılandırılmadı', { status: 503 })
  }
  try {
    const { csv, variantCount } = await buildMetaCatalogCsv()
    const revalidate = metaCatalogRevalidateSeconds()
    return new NextResponse(csv, {
      status: 200,
      headers: {
        'Content-Type': 'text/csv; charset=utf-8',
        'Cache-Control': `public, max-age=${revalidate}, s-maxage=${revalidate}`,
        'X-Meta-Variant-Count': String(variantCount),
      },
    })
  } catch (err) {
    console.error('[meta-products.csv] hata:', (err as Error).message)
    return new NextResponse('Katalog üretilemedi', { status: 500 })
  }
}