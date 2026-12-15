import { NextResponse } from 'next/server'
import { getCurrentCustomer } from '@/lib/customer-auth'
import { getSupabaseServer } from '@/lib/supabase-server'
import { getBrand } from '@/lib/brand'
import { isGoldyliumStorefront } from '@/lib/brand/storefront'
import { isPaytrConfigured } from '@/lib/paytr'
import { getBankInfoCached } from '@/lib/site-settings'
import type { Order } from '@/types'
import type { CheckoutPrefill } from '@/app/[locale]/odeme/CheckoutClient'

export const dynamic = 'force-dynamic'

function str(v: unknown): string {
  return typeof v === 'string' ? v.trim() : ''
}

async function getCustomerPrefill(): Promise<CheckoutPrefill | null> {
  const me = await getCurrentCustomer()
  if (!me) return null

  const supabase = await getSupabaseServer()
  if (!supabase) return null

  const { data: orders } = await supabase
    .from('orders')
    .select('customer_name, customer_phone, shipping_address')
    .order('created_at', { ascending: false })
    .limit(1)

  const last = (orders ?? [])[0] as Pick<Order, 'customer_name' | 'customer_phone' | 'shipping_address'> | undefined
  const addr = (last?.shipping_address ?? {}) as Record<string, unknown>
  const meta = (me.user.user_metadata ?? {}) as Record<string, unknown>
  const pick = (orderVal: unknown, metaKey: string) => str(orderVal) || str(meta[metaKey])
  const customerName = pick(last?.customer_name, 'full_name')
  const phone = pick(last?.customer_phone, 'phone')

  return {
    email: me.email,
    customer_name: customerName,
    phone,
    address: {
      full_name: pick(addr.full_name, 'full_name') || customerName,
      phone: pick(addr.phone, 'phone') || phone,
      address_line1: pick(addr.address_line1, 'address_line1'),
      address_line2: pick(addr.address_line2, 'address_line2'),
      city: pick(addr.city, 'city'),
      district: pick(addr.district, 'district'),
      postal_code: pick(addr.postal_code, 'postal_code'),
    },
    hasPriorOrder: Boolean(last) || Boolean(str(meta.address_line1)),
  }
}

export async function GET() {
  const [prefill, bankInfo] = await Promise.all([getCustomerPrefill(), getBankInfoCached()])
  return NextResponse.json({
    prefill,
    paytrEnabled: isPaytrConfigured(getBrand()),
    bankTransferEnabled: isGoldyliumStorefront() ? false : bankInfo.enabled,
  })
}