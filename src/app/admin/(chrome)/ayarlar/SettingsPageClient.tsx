'use client'

import { useEffect, useState } from 'react'
import Link from 'next/link'
import type { AyarlarPagePayload } from '@/lib/admin-ayarlar-data'
import { Badge } from '@/components/admin/ui/Badge'
import BankInfoForm from './BankInfoForm'
import ShippingForm from './ShippingForm'
import TelegramTestPanel from './TelegramTestPanel'
import BroadcastPanel from './BroadcastPanel'
import AdminsPanel from './AdminsPanel'
import ComparePriceBackfillButton from './ComparePriceBackfillButton'
import { ThemeSwitcher } from '@/components/admin/shell/ThemeSwitcher'
import { ProfileCustomizer } from '@/components/admin/shell/ProfileCustomizer'

function KV({ label, value }: { label: string; value: React.ReactNode }) {
  return (
    <div className="pn-kv">
      <span className="pn-mono pn-kv-label">{label}</span>
      <span className="pn-kv-value">{value}</span>
    </div>
  )
}

export default function SettingsPageClient() {
  const [data, setData] = useState<AyarlarPagePayload | null>(null)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    let cancelled = false
    async function load() {
      try {
        const res = await fetch('/api/admin/ayarlar/bootstrap', { credentials: 'include', cache: 'no-store' })
        const json = (await res.json()) as { ok?: boolean; message?: string; data?: AyarlarPagePayload }
        if (cancelled) return
        if (!res.ok || !json.ok || !json.data) {
          setError(json.message ?? 'Ayarlar yüklenemedi.')
          return
        }
        setData(json.data)
      } catch {
        if (!cancelled) setError('Sunucuya bağlanılamadı.')
      }
    }
    void load()
    return () => {
      cancelled = true
    }
  }, [])

  if (error) {
    return (
      <div className="pn-card" style={{ padding: 20 }}>
        <p style={{ margin: '0 0 12px', color: 'var(--ad-danger)' }}>{error}</p>
        <button type="button" className="pn-btn pn-btn-primary" onClick={() => window.location.reload()}>
          Yeniden dene
        </button>
      </div>
    )
  }

  if (!data) {
    return (
      <div className="pn-page">
        <header className="pn-page-head">
          <div className="pn-page-head__main">
            <p className="pn-eyebrow">Sistem</p>
            <h1 className="pn-display pn-page-title">Ayarlar</h1>
            <p className="pn-page-lead">Banka bilgileri, telegram bağlantısı, admin yönetimi.</p>
          </div>
        </header>
        <div className="pn-card" style={{ padding: 24, color: 'var(--ad-fg-muted)' }}>
          Yükleniyor…
        </div>
      </div>
    )
  }

  const {
    admin,
    bankInfo,
    shippingConfig,
    telegramConfigured,
    emailConfigured,
    paytrConfigured,
    paytrTestMode,
    adminHostsRaw,
    broadcastRecipientCount,
    resendFromEmail,
    admins,
  } = data

  return (
    <div className="pn-page">
      <header className="pn-page-head">
        <div className="pn-page-head__main">
          <p className="pn-eyebrow">Sistem</p>
          <h1 className="pn-display pn-page-title">Ayarlar</h1>
          <p className="pn-page-lead">Banka bilgileri, telegram bağlantısı, admin yönetimi.</p>
        </div>
      </header>

      <div className="pn-card">
        <p className="pn-eyebrow-muted" style={{ marginBottom: '16px' }}>Aktif Hesap</p>
        <KV label="E-mail" value={admin.email} />
        <KV label="Ad" value={admin.full_name ?? '—'} />
        <KV label="Rol" value={<Badge tone="gold">{admin.role}</Badge>} />
      </div>

      <div className="pn-card">
        <p className="pn-eyebrow-muted" style={{ marginBottom: '6px' }}>Görünüm / Tema</p>
        <p style={{ color: 'var(--ad-fg-muted)', fontSize: '12px', margin: '0 0 16px' }}>
          Obsidian Lab — koyu varsayılan, açık isteğe bağlı. Tercih bu tarayıcıda saklanır.
        </p>
        <ThemeSwitcher />
      </div>

      <ProfileCustomizer embedded />

      <div className="pn-card">
        <p className="pn-eyebrow-muted" style={{ marginBottom: '6px' }}>Banka Bilgileri</p>
        <p style={{ color: 'var(--ad-fg-muted)', fontSize: '12px', margin: '0 0 16px' }}>
          Havale ödemeli sipariş onay sayfasında gösterilir.
        </p>
        <BankInfoForm initial={bankInfo} />
      </div>

      <div className="pn-card">
        <p className="pn-eyebrow-muted" style={{ marginBottom: '6px' }}>Kargo Ücreti</p>
        <p style={{ color: 'var(--ad-fg-muted)', fontSize: '12px', margin: '0 0 16px' }}>
          Sepet tutarına göre uygulanan sabit kargo + ücretsiz kargo eşiği. Checkout&apos;ta görünür.
        </p>
        <ShippingForm initial={shippingConfig} />
      </div>

      <div className="pn-card">
        <p className="pn-eyebrow-muted" style={{ marginBottom: '6px' }}>Katalog · Liste Fiyatı</p>
        <p style={{ color: 'var(--ad-fg-muted)', fontSize: '12px', margin: '0 0 16px' }}>
          Yalnızca <strong>indirimli varyantlarda</strong> liste fiyatını (<code>compare_price</code> = satış
          fiyatı) günceller. Yapay %12 referans fiyat artık uygulanmaz.
        </p>
        <ComparePriceBackfillButton />
      </div>

      <div className="pn-card">
        <p className="pn-eyebrow-muted" style={{ marginBottom: '6px' }}>PayTR · Kart ile Ödeme</p>
        <p style={{ color: 'var(--ad-fg-muted)', fontSize: '12px', margin: '0 0 16px' }}>
          PayTR iframe API entegrasyonu. Yapılandırılınca checkout&apos;ta &quot;Kredi / Banka Kartı&quot; seçeneği görünür.
        </p>
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '10px 0', borderBottom: '1px solid var(--ad-line-faint)' }}>
          <span style={{ fontSize: '12px', fontWeight: 600, color: 'var(--ad-fg-muted)' }}>Durum</span>
          {paytrConfigured ? (
            paytrTestMode
              ? <Badge tone="gold">Aktif · TEST MODE</Badge>
              : <Badge tone="success">Aktif · CANLI</Badge>
          ) : (
            <Badge tone="neutral">Env eksik</Badge>
          )}
        </div>
        {!paytrConfigured && (
          <p style={{ fontSize: '12px', color: 'var(--ad-fg-faint)', marginTop: '12px', lineHeight: 1.8 }}>
            Aktive etmek için Vercel env&apos;e ekle:<br />
            <code style={{ background: 'var(--ad-surface-2)', padding: '1px 5px', borderRadius: 'var(--ad-radius-sm)' }}>PAYTR_MERCHANT_ID</code>,{' '}
            <code style={{ background: 'var(--ad-surface-2)', padding: '1px 5px', borderRadius: 'var(--ad-radius-sm)' }}>PAYTR_MERCHANT_KEY</code>,{' '}
            <code style={{ background: 'var(--ad-surface-2)', padding: '1px 5px', borderRadius: 'var(--ad-radius-sm)' }}>PAYTR_MERCHANT_SALT</code>
          </p>
        )}
      </div>

      <div className="pn-card">
        <p className="pn-eyebrow-muted" style={{ marginBottom: '6px' }}>Telegram Bot</p>
        <p style={{ color: 'var(--ad-fg-muted)', fontSize: '12px', margin: '0 0 16px' }}>
          Yeni sipariş, ödeme ve stok geçişi bildirir.
        </p>
        <TelegramTestPanel configured={telegramConfigured} />
      </div>

      <div className="pn-card">
        <p className="pn-eyebrow-muted" style={{ marginBottom: '6px' }}>E-posta Bildirimleri</p>
        <p style={{ color: 'var(--ad-fg-muted)', fontSize: '12px', margin: '0 0 16px' }}>
          Sipariş durum mailleri için Resend.{' '}
          <Link href="/admin/epostalar" style={{ color: 'var(--ad-gold-deep)' }}>
            E-posta şablon galerisi →
          </Link>
        </p>
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '10px 0', borderBottom: '1px solid var(--ad-line-faint)' }}>
          <span style={{ fontSize: '12px', fontWeight: 600, color: 'var(--ad-fg-muted)' }}>Durum</span>
          {emailConfigured ? (
            <Badge tone="success">Aktif</Badge>
          ) : (
            <Badge tone="neutral">RESEND_API_KEY eksik</Badge>
          )}
        </div>
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '10px 0', borderBottom: '1px solid var(--ad-line-faint)' }}>
          <span style={{ fontSize: '12px', fontWeight: 600, color: 'var(--ad-fg-muted)' }}>Gönderen</span>
          <span className="pn-mono" style={{ fontSize: '12px', color: 'var(--ad-fg)' }}>{resendFromEmail}</span>
        </div>
      </div>

      {telegramConfigured && (
        <div className="pn-card">
          <p className="pn-eyebrow-muted" style={{ marginBottom: '6px' }}>Duyuru Gönder</p>
          <p style={{ color: 'var(--ad-fg-muted)', fontSize: '12px', margin: '0 0 16px' }}>
            {broadcastRecipientCount} alıcı
          </p>
          <BroadcastPanel recipientCount={broadcastRecipientCount} />
        </div>
      )}

      {admin.role === 'owner' && (
        <div className="pn-card">
          <p className="pn-eyebrow-muted" style={{ marginBottom: '6px' }}>Admin Yönetimi</p>
          <AdminsPanel currentAdminId={admin.id} initialAdmins={admins} />
        </div>
      )}

      <div className="pn-card">
        <p className="pn-eyebrow-muted" style={{ marginBottom: '16px' }}>Güvenlik</p>
        <KV
          label="Admin Host Kısıtı"
          value={<span className="pn-mono" style={{ fontSize: '12px', color: 'var(--ad-fg)' }}>{adminHostsRaw}</span>}
        />
        <KV label="RLS · admin_users" value={<Badge tone="success">Aktif</Badge>} />
        <KV label="RLS · ledger / daily_logs / site_settings" value={<Badge tone="success">Aktif</Badge>} />
      </div>
    </div>
  )
}
