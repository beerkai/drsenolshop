'use client'

import { useRouter } from 'next/navigation'
import { useState } from 'react'
import { toast } from '@/components/admin/toast/toast'

export function AdminReminderQuickComplete({ noteId }: { noteId: string }) {
  const router = useRouter()
  const [busy, setBusy] = useState(false)

  async function complete() {
    if (busy) return
    setBusy(true)
    try {
      const res = await fetch(`/api/admin/admin-notes/${noteId}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ reminder_action: 'complete' }),
      })
      const data = await res.json()
      if (!res.ok || !data.ok) {
        toast.error(data.message ?? 'İşlem başarısız.')
        return
      }
      toast.success('Tamamlandı.')
      router.refresh()
    } catch {
      toast.error('Ağ hatası.')
    } finally {
      setBusy(false)
    }
  }

  return (
    <button
      type="button"
      className="pn-btn pn-btn-secondary pn-btn-sm"
      disabled={busy}
      onClick={() => void complete()}
      style={{ flexShrink: 0 }}
    >
      ✓ Tamamlandı
    </button>
  )
}