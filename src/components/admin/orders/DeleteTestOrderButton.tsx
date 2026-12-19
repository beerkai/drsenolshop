'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { toast } from '@/components/admin/toast/toast'
import { IconTrash } from '@/components/admin/ui/Icon'

const CONFIRM_MESSAGE = 'Bu test siparişini kalıcı olarak silmek istediğinize emin misiniz?'

type Props = {
  orderId: string
  orderNumber: string
  /** Silindikten sonra yönlendirme (detay sayfası) */
  redirectTo?: string
  /** İkon-only kompakt görünüm */
  iconOnly?: boolean
  className?: string
}

export default function DeleteTestOrderButton({
  orderId,
  orderNumber,
  redirectTo,
  iconOnly = true,
  className,
}: Props) {
  const router = useRouter()
  const [busy, setBusy] = useState(false)

  async function handleDelete(e: React.MouseEvent) {
    e.preventDefault()
    e.stopPropagation()
    if (busy) return
    if (!window.confirm(CONFIRM_MESSAGE)) return

    setBusy(true)
    try {
      const res = await fetch(`/api/admin/orders/${orderId}`, { method: 'DELETE' })
      const data = (await res.json()) as { ok?: boolean; message?: string }
      if (!res.ok || !data.ok) {
        toast.error(data.message ?? 'Sipariş silinemedi.')
        return
      }
      toast.success(`${orderNumber} silindi.`)
      if (redirectTo) {
        router.push(redirectTo)
        router.refresh()
      } else {
        router.refresh()
      }
    } catch {
      toast.error('Ağ hatası.')
    } finally {
      setBusy(false)
    }
  }

  const classes = [
    'pn-btn',
    iconOnly ? 'pn-btn-ghost pn-btn-sm' : 'pn-btn-danger pn-btn-sm',
    className,
  ]
    .filter(Boolean)
    .join(' ')

  return (
    <button
      type="button"
      className={classes}
      onClick={handleDelete}
      disabled={busy}
      aria-label="Test siparişini sil"
      title="Test siparişini sil"
      style={
        iconOnly
          ? {
              padding: '6px 8px',
              minHeight: 'auto',
              color: busy ? 'var(--ad-fg-faint)' : 'var(--ad-fg-muted)',
            }
          : { width: '100%', marginTop: '12px' }
      }
    >
      <IconTrash size={15} />
      {!iconOnly ? <span style={{ marginLeft: '8px' }}>{busy ? 'Siliniyor…' : 'Test Siparişini Sil'}</span> : null}
    </button>
  )
}