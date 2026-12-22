'use client'

import { useEffect, useMemo, useState } from 'react'
import { useRouter } from '@/i18n/navigation'
import Image from 'next/image'
import { ChevronDown } from 'lucide-react'
import { Link } from '@/i18n/navigation'
import { useCart } from '@/lib/cart-context'
import { LinksCheckoutFunnel } from '@/components/links/LinksFunnelEffects'
import { sendInitiateCheckout } from '@/lib/meta/initiate-checkout'
import { readMarketingLandingFromSession } from '@/lib/meta/marketing-attribution-client'
import { summarizeCartAmounts } from '@/lib/cart-totals'
import { normalizeCouponCode } from '@/lib/coupon-code'
import { formatPrice, normalizeVariantLabelText } from '@/lib/format'

interface ValidatedLine {
  productId: string
  variantId: string | null
  name: string
  slug: string
  image: string | null
  variantLabel: string | null
  unitPrice: number
  listUnitPrice?: number
  campaignLabel?: string | null
  taxRate: number
  quantity: number
}
interface CampaignInfo {
  label: string
  percent: number
  endsAt: string
  savings: number
}
interface Totals {
  subtotal: number
  taxAmount: number
  shippingCost: number
  discountAmount: number
  total: number
}
interface ShippingInfo {
  flat_fee: number
  free_threshold: number
  cost: number
}

type FormState = {
  email: string
  customer_name: string
  phone: string
  full_name: string
  address_line1: string
  address_line2: string
  city: string
  district: string
  postal_code: string
  notes: string
}

export interface CheckoutPrefill {
  email: string
  customer_name: string
  phone: string
  address: {
    full_name: string
    phone: string
    address_line1: string
    address_line2: string
    city: string
    district: string
    postal_code: string
  }
  hasPriorOrder: boolean
}

const initialForm: FormState = {
  email: '',
  customer_name: '',
  phone: '',
  full_name: '',
  address_line1: '',
  address_line2: '',
  city: '',
  district: '',
  postal_code: '',
  notes: '',
}

function buildInitial(prefill: CheckoutPrefill | null | undefined): FormState {
  if (!prefill) return initialForm
  return {
    email: prefill.email,
    customer_name: prefill.customer_name,
    phone: prefill.phone || prefill.address.phone,
    full_name: prefill.address.full_name,
    address_line1: prefill.address.address_line1,
    address_line2: prefill.address.address_line2,
    city: prefill.address.city,
    district: prefill.address.district,
    postal_code: prefill.address.postal_code,
    notes: '',
  }
}

/** Tek varyant / varsayılan etiket özette gösterilmez */
function shouldShowVariantLabel(label: string | null): boolean {
  if (!label?.trim()) return false
  const normalized = label.trim().toLowerCase()
  return normalized !== 'standart' && normalized !== 'standard'
}

type PaymentChoice = 'bank_transfer' | 'paytr'

interface AppliedCoupon {
  code: string
  discount: number
  discount_type: 'percent' | 'fixed'
  discount_value: number
}

interface Props {
  prefill?: CheckoutPrefill | null
  paytrEnabled?: boolean
  bankTransferEnabled?: boolean
}

export default function CheckoutClient({
  prefill: prefillProp,
  paytrEnabled: paytrProp = false,
  bankTransferEnabled: bankProp = false,
}: Props) {
  const router = useRouter()
  const { items, dispatch } = useCart()
  const [prefill, setPrefill] = useState<CheckoutPrefill | null | undefined>(prefillProp)
  const [paytrEnabled, setPaytrEnabled] = useState(paytrProp)
  const [bankTransferEnabled, setBankTransferEnabled] = useState(bankProp)
  const [validated, setValidated] = useState<{
    lines: ValidatedLine[]
    totals: Totals
    shipping: ShippingInfo | null
    campaign: CampaignInfo | null
  } | null>(null)
  const [validating, setValidating] = useState(true)
  const [validationError, setValidationError] = useState<string | null>(null)
  const [form, setForm] = useState<FormState>(() => buildInitial(prefillProp))
  const [paymentMethod, setPaymentMethod] = useState<PaymentChoice>(paytrEnabled ? 'paytr' : 'bank_transfer')
  const [couponInput, setCouponInput] = useState('')
  const [couponLoading, setCouponLoading] = useState(false)
  const [couponError, setCouponError] = useState<string | null>(null)
  const [appliedCoupon, setAppliedCoupon] = useState<AppliedCoupon | null>(null)
  const [submitting, setSubmitting] = useState(false)
  const [submitError, setSubmitError] = useState<string | null>(null)
  const [mobileSummaryOpen, setMobileSummaryOpen] = useState(false)
  const [viewportIsMobile, setViewportIsMobile] = useState(false)

  useEffect(() => {
    const mq = window.matchMedia('(max-width: 768px)')
    const sync = () => setViewportIsMobile(mq.matches)
    sync()
    mq.addEventListener('change', sync)
    return () => mq.removeEventListener('change', sync)
  }, [])

  const checkoutTotal = useMemo(() => {
    if (!validated) return 0
    return Math.max(0, validated.totals.total - (appliedCoupon?.discount ?? 0))
  }, [validated, appliedCoupon])

  useEffect(() => {
    let cancelled = false
    fetch('/api/checkout/bootstrap')
      .then((r) => (r.ok ? r.json() : null))
      .then((data) => {
        if (cancelled || !data) return
        if (data.prefill) {
          setPrefill(data.prefill)
          setForm(buildInitial(data.prefill))
        }
        const paytr = Boolean(data.paytrEnabled)
        const bank = Boolean(data.bankTransferEnabled)
        setPaytrEnabled(paytr)
        setBankTransferEnabled(bank)
        setPaymentMethod(paytr ? 'paytr' : 'bank_transfer')
      })
      .catch(() => {})
    return () => {
      cancelled = true
    }
  }, [])

  // Sayfa yüklenince cart'ı doğrula
  useEffect(() => {
    if (items.length === 0) {
      setValidating(false)
      return
    }

    const cartItems = items.map((i) => ({
      productId: i.productId,
      variantId: i.variantId,
      quantity: i.quantity,
    }))

    fetch('/api/cart/validate', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ items: cartItems }),
    })
      .then((r) => r.json())
      .then((data) => {
        if (data.ok) {
          sendInitiateCheckout(data.lines)
          setValidated({
            lines: data.lines,
            totals: data.totals,
            shipping: data.shipping ?? null,
            campaign: data.campaign ?? null,
          })
        } else {
          setValidationError(data.message ?? 'Sepet doğrulanamadı')
        }
      })
      .catch(() => setValidationError('Sunucuya bağlanılamadı'))
      .finally(() => setValidating(false))
  }, [items])

  function updateField<K extends keyof FormState>(k: K, v: FormState[K]) {
    setForm((f) => ({ ...f, [k]: v }))
  }

  async function applyCoupon() {
    if (couponLoading || !couponInput.trim()) return
    setCouponError(null)
    setCouponLoading(true)
    try {
      const res = await fetch('/api/cart/apply-coupon', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          code: couponInput.trim(),
          items: items.map((i) => ({ productId: i.productId, variantId: i.variantId, quantity: i.quantity })),
        }),
      })
      const data = await res.json()
      if (!res.ok || !data.ok) {
        setCouponError(data.message ?? 'Kupon doğrulanamadı.')
        setCouponLoading(false)
        return
      }
      setAppliedCoupon({
        code: data.code,
        discount: data.discount,
        discount_type: data.discount_type,
        discount_value: data.discount_value,
      })
      setCouponInput('')
    } catch {
      setCouponError('Sunucuya bağlanılamadı.')
    } finally {
      setCouponLoading(false)
    }
  }

  function removeCoupon() {
    setAppliedCoupon(null)
    setCouponError(null)
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    if (submitting || !validated) return
    setSubmitting(true)
    setSubmitError(null)

    const payload = {
      customer_email: form.email,
      customer_name: form.customer_name,
      customer_phone: form.phone || undefined,
      shipping_address: {
        full_name: form.full_name || form.customer_name,
        phone: form.phone,
        address_line1: form.address_line1,
        address_line2: form.address_line2 || undefined,
        city: form.city,
        district: form.district,
        postal_code: form.postal_code,
        country: 'TR',
      },
      payment_method: paymentMethod,
      notes: form.notes || undefined,
      coupon_code: appliedCoupon?.code,
      items: items.map((i) => ({
        productId: i.productId,
        variantId: i.variantId,
        quantity: i.quantity,
      })),
      marketing_landing_url: readMarketingLandingFromSession(),
    }

    try {
      const res = await fetch('/api/orders', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      })
      const data = await res.json()
      if (!res.ok || !data.ok) {
        setSubmitError(data.message ?? 'Sipariş oluşturulamadı')
        setSubmitting(false)
        return
      }

      // Başarılı — sepeti temizle
      dispatch({ type: 'CLEAR' })
      // PayTR seçildiyse iframe sayfasına, değilse sipariş onay sayfasına yönlendir
      if (paymentMethod === 'paytr') {
        router.push(`/odeme/paytr/${data.order_number}`)
      } else {
        router.push(`/siparis/${data.order_number}`)
      }
    } catch {
      setSubmitError('Ağ hatası. Lütfen tekrar deneyin.')
      setSubmitting(false)
    }
  }

  // ─── Boş sepet
  if (!validating && items.length === 0) {
    return (
      <div className="brand-ui checkout-page px-margin" data-brand-preview="drsenol" style={{ maxWidth: '720px', margin: '0 auto', padding: '96px 0', textAlign: 'center' }}>
        <p className="ck-eyebrow">Ödeme</p>
        <h1 className="ck-title" style={{ marginBottom: '24px' }}>Sepetiniz boş.</h1>
        <p className="ck-empty-lead">
          Önce sepetinize ürün ekleyin.
        </p>
        <Link href="/koleksiyon" className="ck-btn-primary" style={{ display: 'inline-flex', width: 'auto', textDecoration: 'none', justifyContent: 'center' }}>
          Koleksiyona git
        </Link>
      </div>
    )
  }

  // ─── Yükleniyor
  if (validating) {
    return (
      <div className="brand-ui checkout-page px-margin" data-brand-preview="drsenol" style={{ maxWidth: '720px', margin: '0 auto', padding: '96px 0', textAlign: 'center' }}>
        <h1 style={{ color: 'var(--brand-color-on-surface-muted)', fontFamily: 'var(--font-body-md)', fontSize: '15px', fontWeight: 400, margin: 0 }}>
          Sepet doğrulanıyor…
        </h1>
      </div>
    )
  }

  // ─── Doğrulama hatası
  if (validationError || !validated) {
    return (
      <div className="brand-ui checkout-page px-margin" data-brand-preview="drsenol" style={{ maxWidth: '720px', margin: '0 auto', padding: '96px 0', textAlign: 'center' }}>
        <p className="ck-eyebrow" style={{ color: '#ba1a1a' }}>Hata</p>
        <h1 style={{ color: 'var(--brand-color-on-surface)', fontSize: '16px', fontWeight: 400, margin: '0 0 32px', fontFamily: 'var(--font-body-md)' }}>
          {validationError ?? 'Sepet doğrulanamadı.'}
        </h1>
        <Link href="/koleksiyon" className="ck-link">
          ← Alışverişe dön
        </Link>
      </div>
    )
  }

  return (
    <div
      className="brand-ui checkout-page px-margin"
      data-brand-preview="drsenol"
      style={{ maxWidth: '1200px', margin: '0 auto', paddingTop: '40px', paddingBottom: '80px' }}
    >
      <LinksCheckoutFunnel />
      {/* Header */}
      <div style={{ marginBottom: '44px' }}>
        <p className="ck-eyebrow">Adım 1 / 1 · Ödeme</p>
        <h1 className="ck-title">Sipariş bilgileri</h1>
      </div>

      {/* Hesap bilgilendirme */}
      {prefill ? (
        prefill.hasPriorOrder && (
          <div role="status" className="ck-login-card">
            <span>
              <strong style={{ color: 'var(--ck-honey-deep)' }}>Hesap · </strong>
              Önceki siparişinizdeki adres otomatik dolduruldu. Düzenleyebilirsiniz.
            </span>
          </div>
        )
      ) : (
        <div role="note" className="ck-login-card">
          <span>Hesabınız varsa giriş yapın — adresleriniz otomatik gelsin.</span>
          <Link href="/giris?next=/odeme" className="ck-link">
            Giriş yap
          </Link>
        </div>
      )}

      <div className="checkout-grid">
        {/* Mobilde formun üstünde — Sipariş özeti · X TL */}
        <div className="checkout-summary-mobile-wrap" aria-hidden={!viewportIsMobile}>
          <button
            type="button"
            className="checkout-mobile-toggle"
            aria-expanded={mobileSummaryOpen}
            onClick={() => setMobileSummaryOpen((open) => !open)}
          >
            <span className="checkout-mobile-toggle-label">
              Sipariş özeti ·{' '}
              <span className="checkout-mobile-toggle-total">{formatPrice(checkoutTotal)}</span>
            </span>
            <ChevronDown
              className={`checkout-mobile-toggle-chevron ${mobileSummaryOpen ? 'is-open' : ''}`}
              strokeWidth={1.75}
              aria-hidden
            />
          </button>
          {mobileSummaryOpen ? (
            <div className="checkout-summary-mobile-panel checkout-summary">
              <CheckoutOrderSummary
                validated={validated}
                appliedCoupon={appliedCoupon}
                couponInput={couponInput}
                couponLoading={couponLoading}
                couponError={couponError}
                onCouponInputChange={setCouponInput}
                onApplyCoupon={applyCoupon}
                onRemoveCoupon={removeCoupon}
                checkoutTotal={checkoutTotal}
                showHeading={false}
                showCouponInput={false}
              />
            </div>
          ) : null}
        </div>

        {viewportIsMobile ? (
          <section className="checkout-coupon-mobile" aria-label="Kupon kodu">
            <p className="ck-coupon-heading">Kupon kodunuz var mı?</p>
            <CheckoutCouponBlock
              appliedCoupon={appliedCoupon}
              couponInput={couponInput}
              couponLoading={couponLoading}
              couponError={couponError}
              onCouponInputChange={setCouponInput}
              onApplyCoupon={applyCoupon}
              onRemoveCoupon={removeCoupon}
              couponFieldId="coupon-code-mobile"
              showCouponError
            />
          </section>
        ) : null}

        {/* SOL — Form */}
        <form onSubmit={handleSubmit} noValidate style={{ minWidth: 0 }}>
          {/* İletişim */}
          <section className="ck-section">
            <h2 className="ck-section-title">İletişim</h2>
            <div style={{ marginBottom: '16px' }}>
              <label className="ck-label" htmlFor="email">E-posta</label>
              <input className="ck-field ck-input" id="email" type="email" required autoComplete="email" value={form.email} onChange={(e) => updateField('email', e.target.value)} placeholder="ornek@mail.com" />
            </div>
            <div className="form-row-2">
              <div>
                <label className="ck-label" htmlFor="customer_name">Ad / Soyad</label>
                <input className="ck-field ck-input" id="customer_name" type="text" required autoComplete="name" value={form.customer_name} onChange={(e) => updateField('customer_name', e.target.value)} />
              </div>
              <div>
                <label className="ck-label" htmlFor="phone">Telefon</label>
                <input className="ck-field ck-input" id="phone" type="tel" required autoComplete="tel" value={form.phone} onChange={(e) => updateField('phone', e.target.value)} placeholder="0(5xx) xxx xx xx" />
              </div>
            </div>
          </section>

          {/* Teslimat Adresi */}
          <section className="ck-section">
            <h2 className="ck-section-title">Teslimat adresi</h2>
            <div style={{ marginBottom: '16px' }}>
              <label className="ck-label" htmlFor="address1">Adres (cadde, sokak, no)</label>
              <input className="ck-field ck-input" id="address1" type="text" required autoComplete="street-address" value={form.address_line1} onChange={(e) => updateField('address_line1', e.target.value)} />
            </div>
            <div style={{ marginBottom: '16px' }}>
              <label className="ck-label" htmlFor="address2">Apartman / daire (opsiyonel)</label>
              <input className="ck-field ck-input" id="address2" type="text" autoComplete="address-line2" value={form.address_line2} onChange={(e) => updateField('address_line2', e.target.value)} />
            </div>
            <div className="form-row-2" style={{ marginBottom: '16px' }}>
              <div>
                <label className="ck-label" htmlFor="district">İlçe</label>
                <input className="ck-field ck-input" id="district" type="text" required value={form.district} onChange={(e) => updateField('district', e.target.value)} />
              </div>
              <div>
                <label className="ck-label" htmlFor="city">İl</label>
                <input className="ck-field ck-input" id="city" type="text" required autoComplete="address-level1" value={form.city} onChange={(e) => updateField('city', e.target.value)} />
              </div>
            </div>
            <div>
              <label className="ck-label" htmlFor="postal">Posta kodu</label>
              <input className="ck-field ck-input" id="postal" type="text" autoComplete="postal-code" value={form.postal_code} onChange={(e) => updateField('postal_code', e.target.value)} style={{ maxWidth: '200px' }} />
            </div>
          </section>

          {/* Notlar */}
          <section className="ck-section">
            <h2 className="ck-section-title">
              Sipariş notu{' '}
              <span className="ck-optional">(opsiyonel)</span>
            </h2>
            <textarea className="ck-field ck-input" rows={3} value={form.notes} onChange={(e) => updateField('notes', e.target.value)} style={{ resize: 'vertical', minHeight: '90px' }} placeholder="Teslimat tercihi, fatura bilgisi vb." />
          </section>

          {/* Ödeme yöntemi */}
          <section className="ck-section">
            <h2 className="ck-section-title">Ödeme yöntemi</h2>

            {paytrEnabled && (
              <PaymentOption
                selected={paymentMethod === 'paytr'}
                onSelect={() => setPaymentMethod('paytr')}
                title="Kredi / Banka Kartı"
                desc="Güvenli ödeme altyapısı (PayTR) üzerinden 3D Secure ile ödeme. Kart bilgileriniz tarafımızda saklanmaz."
              />
            )}

            {bankTransferEnabled && (
              <PaymentOption
                selected={paymentMethod === 'bank_transfer'}
                onSelect={() => setPaymentMethod('bank_transfer')}
                title="Havale / EFT"
                desc="Sipariş oluşturulduktan sonra banka bilgileri e-posta ile size iletilir. Ödemeniz onaylandıktan sonra kargoya verilir."
              />
            )}
          </section>

          {/* Mesafeli satış sözleşmesi onayı (tüketici hakkı bildirimi) */}
          <p className="ck-legal">
            Siparişi tamamlayarak{' '}
            <Link href="/on-bilgilendirme-formu" target="_blank" rel="noopener" className="ck-link">
              Ön Bilgilendirme Formu
            </Link>
            &apos;nu okuduğunuzu, ön bilgilerin tarafınıza iletildiğini ve{' '}
            <Link href="/mesafeli-satis-sozlesmesi" target="_blank" rel="noopener" className="ck-link">
              Mesafeli Satış Sözleşmesi
            </Link>
            &apos;ni elektronik ortamda kabul ettiğinizi beyan etmiş olursunuz.
          </p>

          {paytrEnabled ? (
            <div className="ck-trust" role="note">
              <span className="ck-trust-strong">Güvenli ödeme</span>
              <span aria-hidden>·</span>
              <span>PayTR 3D Secure</span>
              <span aria-hidden>·</span>
              <span>Kart bilgileriniz saklanmaz</span>
            </div>
          ) : null}

          {submitError ? <div className="ck-alert" role="alert">{submitError}</div> : null}

          <button type="submit" disabled={submitting} className="ck-btn-primary">
            {submitting ? 'Gönderiliyor…' : `Siparişi tamamla · ${formatPrice(checkoutTotal)}`}
          </button>
        </form>

        {/* SAĞ — Özet (masaüstü) */}
        <aside
          className="checkout-summary checkout-summary--desktop"
          aria-hidden={viewportIsMobile}
        >
          <CheckoutOrderSummary
            validated={validated}
            appliedCoupon={appliedCoupon}
            couponInput={couponInput}
            couponLoading={couponLoading}
            couponError={couponError}
            onCouponInputChange={setCouponInput}
            onApplyCoupon={applyCoupon}
            onRemoveCoupon={removeCoupon}
            checkoutTotal={checkoutTotal}
            couponFieldId="coupon-code"
          />
        </aside>
      </div>
    </div>
  )
}

function CheckoutCouponBlock({
  appliedCoupon,
  couponInput,
  couponLoading,
  couponError,
  onCouponInputChange,
  onApplyCoupon,
  onRemoveCoupon,
  couponFieldId = 'coupon-code',
  showCouponError = true,
  showLabel = true,
}: {
  appliedCoupon: AppliedCoupon | null
  couponInput: string
  couponLoading: boolean
  couponError: string | null
  onCouponInputChange: (v: string) => void
  onApplyCoupon: () => void
  onRemoveCoupon: () => void
  couponFieldId?: string
  showCouponError?: boolean
  showLabel?: boolean
}) {
  if (appliedCoupon) {
    return (
      <div className="ck-coupon-applied">
        <div style={{ fontFamily: 'var(--font-body-md)', fontSize: '13px', color: 'var(--brand-color-on-surface)', minWidth: 0 }}>
          <span style={{ color: 'var(--ck-forest)', marginRight: '6px' }} aria-hidden>
            ✓
          </span>
          Kupon: <strong>{appliedCoupon.code}</strong>
          <span style={{ color: 'var(--brand-color-on-surface-muted)', marginLeft: '6px' }}>
            −{formatPrice(appliedCoupon.discount)}
          </span>
        </div>
        <button type="button" onClick={onRemoveCoupon} className="ck-coupon-remove" aria-label="Kuponu kaldır">
          Kaldır
        </button>
      </div>
    )
  }

  return (
    <>
      {showLabel ? (
        <label className="ck-label" htmlFor={couponFieldId}>
          Kupon kodu <span className="ck-optional">(opsiyonel)</span>
        </label>
      ) : null}
      <div className="checkout-coupon-row">
        <input
          id={couponFieldId}
          className="ck-field ck-input"
          type="text"
          value={couponInput}
          onChange={(e) => onCouponInputChange(normalizeCouponCode(e.target.value))}
          placeholder="Örn. KUPON10"
          autoCapitalize="characters"
          autoComplete="off"
          enterKeyHint="done"
        />
        <button
          type="button"
          onClick={onApplyCoupon}
          disabled={couponLoading || !couponInput.trim()}
          className="ck-btn-coupon"
        >
          {couponLoading ? '…' : 'Uygula'}
        </button>
      </div>
      {couponError && showCouponError ? (
        <div className="ck-alert ck-alert--coupon" role="alert">
          {couponError}
        </div>
      ) : null}
    </>
  )
}

function CheckoutOrderSummary({
  validated,
  appliedCoupon,
  couponInput,
  couponLoading,
  couponError,
  onCouponInputChange,
  onApplyCoupon,
  onRemoveCoupon,
  checkoutTotal,
  couponFieldId = 'coupon-code',
  showHeading = true,
  showCouponInput = true,
}: {
  validated: {
    lines: ValidatedLine[]
    totals: Totals
    shipping: ShippingInfo | null
    campaign: CampaignInfo | null
  }
  appliedCoupon: AppliedCoupon | null
  couponInput: string
  couponLoading: boolean
  couponError: string | null
  onCouponInputChange: (v: string) => void
  onApplyCoupon: () => void
  onRemoveCoupon: () => void
  checkoutTotal: number
  couponFieldId?: string
  showHeading?: boolean
  /** Mobilde daraltılmış özet panelinde kupon alanı gösterme (üstte ayrı bölüm var) */
  showCouponInput?: boolean
}) {
  const amounts = useMemo(
    () => summarizeCartAmounts(validated.totals, validated.campaign),
    [validated.totals, validated.campaign],
  )

  return (
    <>
      {showHeading ? <p className="ck-summary-heading">Sipariş özeti</p> : null}

      <div style={{ marginBottom: '24px' }}>
        {validated.lines.map((line) => (
          <div
            key={`${line.productId}:${line.variantId ?? 'base'}`}
            className="checkout-line-row"
          >
            <div
              className="ck-thumb"
              style={{
                width: '56px',
                height: '70px',
                flexShrink: 0,
                backgroundColor: 'var(--brand-color-surface-muted)',
                position: 'relative',
              }}
            >
              {line.image ? (
                <Image src={line.image} alt={line.name} fill sizes="56px" style={{ objectFit: 'cover' }} />
              ) : (
                <div
                  style={{
                    position: 'absolute',
                    inset: 0,
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    color: 'var(--color-outline)',
                    fontSize: '10px',
                  }}
                >
                  —
                </div>
              )}
            </div>
            <div className="checkout-line-body">
              <p
                className="checkout-line-title"
                style={{
                  fontFamily: 'var(--font-headline-lg)',
                  color: 'var(--ck-forest)',
                  fontSize: '15px',
                  fontWeight: 500,
                  lineHeight: 1.3,
                  margin: '0 0 4px',
                }}
              >
                {line.name}
              </p>
              {shouldShowVariantLabel(line.variantLabel) ? (
                <p
                  style={{
                    fontFamily: 'var(--font-body-md)',
                    fontSize: '13px',
                    color: 'var(--brand-color-on-surface-muted)',
                    margin: '0 0 6px',
                  }}
                >
                  {normalizeVariantLabelText(line.variantLabel!)}
                </p>
              ) : null}
              <div
                style={{
                  fontFamily: 'var(--font-body-md)',
                  fontSize: '13px',
                  color: 'var(--brand-color-on-surface-muted)',
                  margin: 0,
                  display: 'flex',
                  flexDirection: 'column',
                  gap: '4px',
                }}
              >
                {line.listUnitPrice && line.listUnitPrice > line.unitPrice ? (
                  <span style={{ textDecoration: 'line-through', color: 'var(--brand-color-on-surface-faint)' }}>
                    {formatPrice(line.listUnitPrice)}
                  </span>
                ) : null}
                <span>
                  {line.quantity} × {formatPrice(line.unitPrice)}
                  {line.campaignLabel ? (
                    <span style={{ color: 'var(--ck-honey-deep)' }}> · {line.campaignLabel}</span>
                  ) : null}
                </span>
              </div>
            </div>
            <div style={{ flexShrink: 0 }}>
              <p
                style={{
                  fontFamily: 'var(--font-headline-sm)',
                  color: 'var(--color-on-surface)',
                  fontSize: '15px',
                  fontWeight: 600,
                  margin: 0,
                  whiteSpace: 'nowrap',
                }}
                className="tabular-nums"
              >
                {formatPrice(line.unitPrice * line.quantity)}
              </p>
            </div>
          </div>
        ))}
      </div>

      <div
        className="checkout-totals-block"
        style={{
          borderTop: '1px solid var(--ck-border)',
          paddingTop: '16px',
          display: 'flex',
          flexDirection: 'column',
          gap: '10px',
        }}
      >
        {amounts.discount > 0 && amounts.discountLabel ? (
          <>
            <div
              style={{
                display: 'flex',
                justifyContent: 'space-between',
                gap: '12px',
                fontFamily: 'var(--font-body-md)',
                fontSize: '13px',
                color: 'var(--color-on-surface-variant)',
              }}
            >
              <span className="min-w-0">Ürün tutarı</span>
              <span className="tabular-nums shrink-0">{formatPrice(amounts.productTotal)}</span>
            </div>
            <div
              style={{
                display: 'flex',
                justifyContent: 'space-between',
                gap: '12px',
                fontFamily: 'var(--font-body-md)',
                fontSize: '13px',
                color: 'var(--color-on-surface)',
              }}
            >
              <span className="min-w-0">{amounts.discountLabel}</span>
              <span className="text-discount tabular-nums shrink-0">-{formatPrice(amounts.discount)}</span>
            </div>
          </>
        ) : null}
        <div
          style={{
            display: 'flex',
            justifyContent: 'space-between',
            gap: '12px',
            fontFamily: 'var(--font-body-md)',
            fontSize: '13px',
            color: 'var(--color-on-surface-variant)',
          }}
        >
          <span>Ara Toplam</span>
          <span className="tabular-nums shrink-0">{formatPrice(validated.totals.subtotal)}</span>
        </div>
        <div className="ck-kdv-row" style={{ display: 'flex', justifyContent: 'space-between', gap: '12px' }}>
          <span>· İçerisinde KDV</span>
          <span className="tabular-nums shrink-0">{formatPrice(validated.totals.taxAmount)}</span>
        </div>
        <div
          style={{
            display: 'flex',
            justifyContent: 'space-between',
            gap: '12px',
            fontFamily: 'var(--font-body-md)',
            fontSize: '13px',
            color: 'var(--color-on-surface-variant)',
          }}
        >
          <span>Kargo</span>
          {validated.totals.shippingCost > 0 ? (
            <span className="tabular-nums shrink-0">{formatPrice(validated.totals.shippingCost)}</span>
          ) : (
            <span className="ck-shipping-free">Ücretsiz</span>
          )}
        </div>
        {validated.shipping &&
        validated.shipping.flat_fee > 0 &&
        validated.shipping.free_threshold > 0 &&
        validated.totals.shippingCost > 0 ? (
          <p
            style={{
              fontFamily: 'var(--font-body-sm)',
              fontSize: '12px',
              color: 'var(--color-on-surface-variant)',
              margin: 0,
            }}
          >
            · Ücretsiz kargoya{' '}
            {formatPrice(Math.max(0, validated.shipping.free_threshold - validated.totals.subtotal))}{' '}
            kaldı
          </p>
        ) : null}
        {appliedCoupon ? (
          <div
            style={{
              display: 'flex',
              justifyContent: 'space-between',
              gap: '12px',
              fontFamily: 'var(--font-body-md)',
              fontSize: '13px',
              color: 'var(--ck-honey-deep)',
            }}
          >
            <span className="min-w-0">
              İndirim · <span>{appliedCoupon.code}</span>
            </span>
            <span className="tabular-nums shrink-0">-{formatPrice(appliedCoupon.discount)}</span>
          </div>
        ) : null}
      </div>

      {showCouponInput ? (
        <div
          style={{
            borderTop: '1px solid var(--ck-border)',
            marginTop: '16px',
            paddingTop: '16px',
          }}
        >
          <CheckoutCouponBlock
            appliedCoupon={appliedCoupon}
            couponInput={couponInput}
            couponLoading={couponLoading}
            couponError={couponError}
            onCouponInputChange={onCouponInputChange}
            onApplyCoupon={onApplyCoupon}
            onRemoveCoupon={onRemoveCoupon}
            couponFieldId={couponFieldId}
            showCouponError
          />
        </div>
      ) : null}

      <div
        style={{
          borderTop: '1px solid var(--ck-border)',
          marginTop: '20px',
          paddingTop: '20px',
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'baseline',
          gap: '12px',
        }}
      >
        <span
          style={{
            fontFamily: 'var(--font-body-md)',
            fontSize: '15px',
            fontWeight: 600,
            color: 'var(--ck-forest)',
          }}
        >
          Toplam
        </span>
        <span
          style={{
            fontFamily: 'var(--font-headline-lg)',
            fontSize: 'clamp(22px, 5vw, 28px)',
            fontWeight: 600,
            color: 'var(--ck-forest)',
          }}
          className="tabular-nums"
        >
          {formatPrice(checkoutTotal)}
        </span>
      </div>
    </>
  )
}

function PaymentOption({
  selected,
  onSelect,
  title,
  desc,
}: {
  selected: boolean
  onSelect: () => void
  title: string
  desc: string
}) {
  return (
    <button
      type="button"
      onClick={onSelect}
      aria-pressed={selected}
      className="ck-payment-option"
    >
      <div style={{ display: 'flex', alignItems: 'center', gap: '14px', marginBottom: '10px' }}>
        <div
          className={`ck-payment-radio${selected ? ' is-selected' : ''}`}
          aria-hidden
        />
        <p className="ck-payment-title">{title}</p>
      </div>
      <p className="ck-payment-desc">{desc}</p>
    </button>
  )
}
