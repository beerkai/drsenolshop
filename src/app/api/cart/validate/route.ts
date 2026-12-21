// ═══════════════════════════════════════════════════════════════
// POST /api/cart/validate — sepet doğrulama + zenginleştirme
// ─ Client localStorage'daki cart'taki fiyatlara güvenmiyoruz.
// ─ Bu endpoint product_id'lerden taze fiyat/KDV/stok döner.
// ═══════════════════════════════════════════════════════════════

import { NextResponse } from 'next/server'
import { validateCartItems, type ClientCartItem } from '@/lib/orders'
import { calculateTotals } from '@/lib/cart-totals'
import { getShippingConfigCached } from '@/lib/site-settings'
import { standardShippingCost } from '@/lib/standard-shipping'
import { getCampaignConfig, isCampaignActive, roundMoney } from '@/lib/campaign'

export async function POST(request: Request) {
  let body: unknown
  try {
    body = await request.json()
  } catch {
    return NextResponse.json({ ok: false, message: 'Geçersiz JSON' }, { status: 400 })
  }

  const items = (body as { items?: ClientCartItem[] })?.items
  if (!Array.isArray(items)) {
    return NextResponse.json({ ok: false, message: 'items dizisi gerekli' }, { status: 400 })
  }

  const validated = await validateCartItems(items)
  if (!validated.ok) {
    return NextResponse.json(
      { ok: false, code: validated.code, message: validated.message },
      { status: validated.code === 'OUT_OF_STOCK' ? 409 : 404 }
    )
  }

  // Subtotal'ı önce çıplak hesapla (kargo dahil değil), sonra kargo ücreti uygula
  const draft = calculateTotals(validated.lines, { shippingCost: 0 })
  const shippingConfig = await getShippingConfigCached()
  const shippingCost = standardShippingCost(
    validated.lines.map((line) => ({
      slug: line.slug,
      quantity: line.quantity,
      unitPrice: line.unitPrice,
      listUnitPrice: line.listUnitPrice,
    })),
    draft.subtotal,
    shippingConfig,
  )
  const totals = calculateTotals(validated.lines, { shippingCost })
  const campaign = isCampaignActive() ? getCampaignConfig() : null
  const listSubtotal = roundMoney(
    validated.lines.reduce((sum, line) => sum + line.listUnitPrice * line.quantity, 0),
  )
  const campaignSavings = campaign ? roundMoney(Math.max(0, listSubtotal - totals.subtotal)) : 0
  // Sepetteki gerçek indirim oranı: ürünün kendi indirimi kampanya oranından
  // derinse (ör. %40) etiket kampanya taban oranını (%30) göstermesin.
  const savingsPercent =
    campaign && listSubtotal > 0 ? Math.round((campaignSavings / listSubtotal) * 100) : (campaign?.percent ?? 0)

  return NextResponse.json({
    ok: true,
    lines: validated.lines,
    totals,
    campaign: campaign
      ? {
          label: campaign.label,
          percent: savingsPercent,
          endsAt: campaign.endsAt,
          savings: campaignSavings,
        }
      : null,
    shipping: {
      flat_fee: shippingConfig.flat_fee,
      free_threshold: shippingConfig.free_threshold,
      cost: shippingCost,
    },
  })
}
