// ═══════════════════════════════════════════════════════════════
// Admin / Navlungo — sipariş müşteri & teslimat kopya metinleri
// ═══════════════════════════════════════════════════════════════

export type OrderShippingCopyFields = {
  name: string
  phone: string
  email: string
  /** Tek satır, yapıştırmaya hazır tam adres */
  address: string
  district: string
  city: string
}

function trimField(value: unknown): string {
  if (typeof value !== 'string') return ''
  return value.replace(/\s+/g, ' ').trim()
}

/** Telefon — gereksiz boşluklar temizlenir */
export function normalizePhoneForCopy(phone: unknown): string {
  return trimField(phone)
}

/** Navlungo vb. için virgülle birleştirilmiş, boş parçasız adres */
export function formatShippingAddressForCopy(addr: Record<string, unknown>): string {
  const line1 = trimField(addr.address_line1)
  const line2 = trimField(addr.address_line2)
  const district = trimField(addr.district)
  const city = trimField(addr.city)
  const postal = trimField(addr.postal_code)

  const street = [line1, line2].filter(Boolean).join(', ')
  const locality = [district, city].filter(Boolean).join(' / ')
  const tail = [locality, postal].filter(Boolean).join(' ')

  return [street, tail].filter(Boolean).join(', ')
}

export function buildOrderShippingCopyFields(order: {
  customer_name: string
  customer_email: string
  customer_phone: string | null
  shipping_address: unknown
}): OrderShippingCopyFields {
  const ship =
    order.shipping_address && typeof order.shipping_address === 'object' && !Array.isArray(order.shipping_address)
      ? (order.shipping_address as Record<string, unknown>)
      : null

  const name = trimField(ship?.full_name) || trimField(order.customer_name)
  const phone = normalizePhoneForCopy(ship?.phone ?? order.customer_phone)
  const email = trimField(order.customer_email)
  const address = ship ? formatShippingAddressForCopy(ship) : ''
  const district = ship ? trimField(ship.district) : ''
  const city = ship ? trimField(ship.city) : ''

  return { name, phone, email, address, district, city }
}