// Şema DDL: Vercel `npm run build` → scripts/apply-order-schema (pg).
// Workers/OpenNext worker paketine pg eklenmemesi için bu uç yalnızca durum döner.

import { NextResponse } from 'next/server'

export const runtime = 'nodejs'
export const dynamic = 'force-dynamic'

export async function GET() {
  return NextResponse.json({
    ok: true,
    runtime_check: false,
    message:
      'Şema doğrulama/DDL Vercel build sırasında veya Supabase SQL Editor ile uygulanır. Worker pg kullanmaz.',
  })
}