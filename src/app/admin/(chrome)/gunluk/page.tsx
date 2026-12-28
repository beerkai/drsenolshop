import { redirect } from 'next/navigation'

/** Eski rota — Notlarım'a yönlendir */
export default function GunlukRedirectPage() {
  redirect('/admin/notlarim')
}