#!/usr/bin/env tsx
// ═══════════════════════════════════════════════════════════════
// supabase/email-templates/*.html ← src/lib/supabase-auth-email-html.ts
// ═══════════════════════════════════════════════════════════════

import { writeFile } from 'fs/promises'
import path from 'path'
import {
  getSupabaseAuthEmailHtml,
  listSupabaseAuthEmailFiles,
} from '../src/lib/supabase-auth-email-html'

async function main() {
  const root = path.join(process.cwd(), 'supabase', 'email-templates')
  for (const file of listSupabaseAuthEmailFiles()) {
    const html = getSupabaseAuthEmailHtml(file)
    const out = path.join(root, file)
    await writeFile(out, `${html.trim()}\n`, 'utf8')
    console.log(`wrote ${out}`)
  }
  console.log('sync-supabase-email-templates: OK')
}

main().catch((err) => {
  console.error(err)
  process.exit(1)
})