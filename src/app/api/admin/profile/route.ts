import { NextResponse } from 'next/server'
import { getCurrentAdmin } from '@/lib/admin-auth'
import { requireSupabaseServer } from '@/lib/supabase-server'
import {
  ADMIN_PROFILE_META_KEY,
  defaultAdminProfile,
  parseAdminProfile,
} from '@/lib/admin-profile'

export async function GET() {
  const ctx = await getCurrentAdmin()
  if (!ctx) return NextResponse.json({ ok: false, message: 'Yetkisiz' }, { status: 401 })

  const fallback = defaultAdminProfile(ctx.admin.full_name, ctx.admin.email)
  const profile = parseAdminProfile(ctx.user.user_metadata?.[ADMIN_PROFILE_META_KEY], fallback)
  return NextResponse.json({ ok: true, profile, persisted: 'metadata' })
}

export async function PATCH(request: Request) {
  const ctx = await getCurrentAdmin()
  if (!ctx) return NextResponse.json({ ok: false, message: 'Yetkisiz' }, { status: 401 })

  let body: unknown
  try {
    body = await request.json()
  } catch {
    return NextResponse.json({ ok: false, message: 'Geçersiz JSON' }, { status: 400 })
  }

  const fallback = defaultAdminProfile(ctx.admin.full_name, ctx.admin.email)
  const profile = parseAdminProfile(body, fallback)

  try {
    const supabase = await requireSupabaseServer()
    const { error } = await supabase.auth.updateUser({
      data: { [ADMIN_PROFILE_META_KEY]: profile },
    })
    if (error) {
      console.error('[admin/profile] metadata:', error.message)
      return NextResponse.json({
        ok: true,
        profile,
        persisted: 'local',
        message: 'Profil bu oturumda kaydedildi.',
      })
    }
    return NextResponse.json({ ok: true, profile, persisted: 'metadata' })
  } catch (err) {
    console.error('[admin/profile] hata:', err instanceof Error ? err.message : err)
    return NextResponse.json({
      ok: true,
      profile,
      persisted: 'local',
      message: 'Profil bu oturumda kaydedildi.',
    })
  }
}
