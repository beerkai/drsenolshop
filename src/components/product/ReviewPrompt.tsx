'use client'

// Giriş durumu ürün sayfasını dinamik yapmasın diye oturum burada sorulur.
// Yorumlar onaylanmadan vitrine çıkmaz (POST /api/reviews).

import { useEffect, useState } from 'react'
import { Link } from '@/i18n/navigation'
import ReviewForm from './ReviewForm'

export default function ReviewPrompt({ productId, productPath }: { productId: string; productPath: string }) {
  const [state, setState] = useState<'loading' | 'guest' | 'ready'>('loading')

  useEffect(() => {
    let cancel = false
    fetch('/api/auth/customer/session')
      .then(async (res) => {
        const data = await res.json().catch(() => null)
        if (!cancel) setState(data?.ok === true ? 'ready' : 'guest')
      })
      .catch(() => {
        if (!cancel) setState('guest')
      })
    return () => {
      cancel = true
    }
  }, [])

  if (state === 'loading') {
    return (
      <p className="font-body-sm text-body-sm text-on-surface-variant">
        Değerlendirme formu hazırlanıyor…
      </p>
    )
  }

  if (state === 'guest') {
    const next = encodeURIComponent(productPath)
    return (
      <p className="font-body-sm text-body-sm text-on-surface-variant">
        Satın alan müşteriler{' '}
        <Link href={`/giris?next=${next}`} className="text-on-surface underline decoration-honey-amber underline-offset-4">
          giriş yaparak
        </Link>{' '}
        puan bırakabilir. Yorum, onaylandıktan sonra burada görünür.
      </p>
    )
  }

  return (
    <div className="border border-hairline-light bg-surface-container-lowest p-space-lg">
      <ReviewForm productId={productId} />
    </div>
  )
}
