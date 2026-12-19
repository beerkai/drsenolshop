// ═══════════════════════════════════════════════════════════════
// Test siparişi kalıcı silme — yalnızca is_test = true
// ═══════════════════════════════════════════════════════════════

import { ORDER_INVOICE_BUCKET } from '@/lib/order-invoices'
import { getSupabaseAdmin } from '@/lib/supabase'

export type DeleteTestOrderResult =
  | { ok: true }
  | { ok: false; message: string; status: number }

export async function deleteTestOrder(orderId: string): Promise<DeleteTestOrderResult> {
  const supabase = getSupabaseAdmin()

  const { data: order, error: readErr } = await supabase
    .from('orders')
    .select('id, is_test, invoice_storage_path')
    .eq('id', orderId)
    .maybeSingle()

  if (readErr) {
    console.error('[deleteTestOrder] okuma hatası:', readErr.message)
    return { ok: false, message: 'Sipariş okunamadı.', status: 500 }
  }
  if (!order) {
    return { ok: false, message: 'Sipariş bulunamadı.', status: 404 }
  }
  if (order.is_test !== true) {
    return { ok: false, message: 'Yalnızca test siparişleri silinebilir.', status: 403 }
  }

  const invoicePath = typeof order.invoice_storage_path === 'string' ? order.invoice_storage_path.trim() : ''
  if (invoicePath) {
    const { error: rmErr } = await supabase.storage.from(ORDER_INVOICE_BUCKET).remove([invoicePath])
    if (rmErr) {
      console.warn('[deleteTestOrder] fatura dosyası silinemedi:', rmErr.message)
    }
  }

  const { data: deleted, error: delErr } = await supabase
    .from('orders')
    .delete()
    .eq('id', orderId)
    .eq('is_test', true)
    .select('id')
    .maybeSingle()

  if (delErr) {
    console.error('[deleteTestOrder] silme hatası:', delErr.message)
    return { ok: false, message: 'Sipariş silinemedi.', status: 500 }
  }
  if (!deleted) {
    return { ok: false, message: 'Yalnızca test siparişleri silinebilir.', status: 403 }
  }

  return { ok: true }
}