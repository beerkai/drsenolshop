import { notFound } from 'next/navigation'

/** Eşleşmeyen vitrin adresleri locale not-found'a düşer (header + footer). */
export default function UnmatchedStorefrontPage() {
  notFound()
}
