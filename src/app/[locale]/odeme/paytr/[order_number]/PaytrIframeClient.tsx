'use client'

import { useEffect, useRef, useState } from 'react'
import Script from 'next/script'

declare global {
  interface Window {
    iFrameResize?: (options: Record<string, unknown>, selector: string) => void
  }
}

export default function PaytrIframeClient({ orderNumber }: { orderNumber: string }) {
  const [iframeUrl, setIframeUrl] = useState<string | null>(null)
  const [error, setError] = useState<string | null>(null)
  const [resizerReady, setResizerReady] = useState(false)
  const fetched = useRef(false)

  useEffect(() => {
    if (fetched.current) return
    fetched.current = true

    fetch('/api/payments/paytr/init', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ order_number: orderNumber }),
    })
      .then(async (r) => {
        const data = await r.json()
        if (!r.ok || !data.ok) {
          setError(data.message ?? 'Ödeme oturumu başlatılamadı')
          return
        }
        setIframeUrl(data.iframe_url)
      })
      .catch(() => setError('Sunucuya bağlanılamadı'))
  }, [orderNumber])

  useEffect(() => {
    if (!iframeUrl || !resizerReady || !window.iFrameResize) return
    window.iFrameResize({}, '#paytriframe')
  }, [iframeUrl, resizerReady])

  if (error) {
    return (
      <div className="checkout-paytr-notice checkout-paytr-notice--error" role="alert">
        <p className="checkout-paytr-notice__eyebrow">Hata</p>
        <p style={{ margin: 0 }}>{error}</p>
      </div>
    )
  }

  if (!iframeUrl) {
    return <div className="checkout-paytr-loading">Ödeme sayfası hazırlanıyor…</div>
  }

  return (
    <div className="checkout-paytr-frame">
      <iframe
        id="paytriframe"
        src={iframeUrl}
        title="PayTR güvenli ödeme"
        style={{ width: '100%', minHeight: '720px', border: 'none', display: 'block', background: '#ffffff' }}
        allow="payment"
      />
      <Script
        src="https://www.paytr.com/js/iframeResizer.min.js"
        strategy="lazyOnload"
        onLoad={() => setResizerReady(true)}
      />
    </div>
  )
}