// ═══════════════════════════════════════════════════════════════
// Admin yetki kontrolleri — Server Component / Route Handler
// ─ requireAdmin: oturum + admin_users whitelist; eksikse redirect
// ─ getCurrentAdmin: throw etmeden döner (UI'da koşullu render için)
// ═══════════════════════════════════════════════════════════════

import { redirect } from 'next/navigation'
import { findAdminByEmailFallback, isActiveAdmin } from './admin-whitelist'
import { getSupabaseServer } from './supabase-server'
import type { User } from '@supabase/supabase-js'
import { ADMIN_PROFILE_META_KEY, defaultAdminProfile, parseAdminProfile, type AdminProfilePrefs } from './admin-profile'

export interface AdminContext {
  user: User
  admin: {
    id: string
    email: string
    full_name: string | null
    role: 'owner' | 'staff'
  }
  profile: AdminProfilePrefs
}

export async function getCurrentAdmin(): Promise<AdminContext | null> {
  const supabase = await getSupabaseServer()
  if (!supabase) return null
  const { data: { user } } = await supabase.auth.getUser()
  if (!user || !user.email) return null

  const admin = await findAdminByEmailFallback(user.email, supabase)
  if (!isActiveAdmin(admin)) return null

  return {
    user,
    admin: {
      id: admin.id,
      email: admin.email,
      full_name: admin.full_name,
      role: admin.role === 'owner' ? 'owner' : 'staff',
    },
    profile: parseAdminProfile(
      user.user_metadata?.[ADMIN_PROFILE_META_KEY],
      defaultAdminProfile(admin.full_name, admin.email),
    ),
  }
}

/** Admin yoksa /admin/giris'e redirect — Server Component'te kullan */
export async function requireAdmin(): Promise<AdminContext> {
  const ctx = await getCurrentAdmin()
  if (!ctx) redirect('/admin/giris')
  return ctx
}
