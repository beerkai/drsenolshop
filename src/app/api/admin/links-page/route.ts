// ═══════════════════════════════════════════════════════════════
// /api/admin/links-page — Instagram /links vitrin ayarları
// ═══════════════════════════════════════════════════════════════

import { NextResponse } from 'next/server'
import { getCurrentAdmin } from '@/lib/admin-auth'
import { getLinksPageConfig, setLinksPageConfig } from '@/lib/cms/links-page-config'
import type { LinksPageConfig } from '@/types/links-page'

export async function GET() {
  const admin = await getCurrentAdmin()
  if (!admin) return NextResponse.json({ ok: false, message: 'Yetkisiz' }, { status: 401 })

  const config = await getLinksPageConfig()
  return NextResponse.json({ ok: true, config })
}

export async function POST(request: Request) {
  const admin = await getCurrentAdmin()
  if (!admin) return NextResponse.json({ ok: false, message: 'Yetkisiz' }, { status: 401 })

  let body: LinksPageConfig
  try {
    body = (await request.json()) as LinksPageConfig
  } catch {
    return NextResponse.json({ ok: false, message: 'Geçersiz JSON' }, { status: 400 })
  }

  const ok = await setLinksPageConfig(body)
  if (!ok) {
    return NextResponse.json(
      {
        ok: false,
        message:
          'Kaydedilemedi. site_settings tablosunu kontrol edin veya EKSIK_MIGRATIONS.sql uygulayın.',
      },
      { status: 500 },
    )
  }

  return NextResponse.json({ ok: true })
}