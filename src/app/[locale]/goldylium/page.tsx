import { redirect } from 'next/navigation'
import { isGoldyliumStorefront } from '@/lib/brand/storefront'

/** goldylium.com vitrininde koleksiyon; drsenol.shop'ta next.config 301 */
export default function GoldyliumLegacyPath() {
  if (isGoldyliumStorefront()) {
    redirect('/koleksiyon')
  }
  redirect('/kategori/signature')
}