'use client'

import { useEffect, useState } from 'react'
import {
  ADMIN_AVATAR_COLORS,
  ADMIN_AVATAR_EMOJIS,
  ADMIN_AVATAR_INITIAL_PRESETS,
  parseAdminProfile,
  type AdminProfilePrefs,
} from '@/lib/admin-profile'
import { useAdminProfile } from './AdminProfileContext'
import { ProfileAvatar } from './ProfileAvatar'

export function ProfileCustomizer({ embedded = false }: { embedded?: boolean }) {
  const { profile, saveProfile, closeCustomizer, customizerOpen, role } = useAdminProfile()
  const [draft, setDraft] = useState<AdminProfilePrefs>(profile)
  const [saving, setSaving] = useState(false)
  const [customEmoji, setCustomEmoji] = useState('')

  useEffect(() => {
    setDraft(profile)
  }, [profile, customizerOpen])

  if (!embedded && !customizerOpen) return null

  async function handleSave() {
    setSaving(true)
    await saveProfile(parseAdminProfile(draft, profile))
    setSaving(false)
    if (!embedded) closeCustomizer()
  }

  const body = (
    <div className={embedded ? 'pn-card' : 'pn-profile-modal'} role={embedded ? undefined : 'dialog'} aria-label="Profil">
      {!embedded && (
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 14 }}>
          <h2 className="pn-display" style={{ margin: 0, fontSize: 20 }}>Profil</h2>
          <button type="button" className="pn-icon-btn" onClick={closeCustomizer} aria-label="Kapat">✕</button>
        </div>
      )}
      {embedded && (
        <>
          <p className="pn-eyebrow-muted" style={{ marginBottom: 6 }}>Görünüm · Profil</p>
          <p style={{ color: 'var(--ad-fg-muted)', fontSize: 12, margin: '0 0 16px' }}>
            Görünen ad ve avatar. Fotoğraf yüklenmez.
          </p>
        </>
      )}

      <div className="pn-profile-preview">
        <ProfileAvatar profile={draft} size={44} />
        <div>
          <b style={{ display: 'block', fontSize: 14 }}>{draft.displayName || 'Yönetici'}</b>
          <small style={{ color: 'var(--ad-fg-muted)' }}>{role === 'owner' ? 'Yönetici' : 'Personel'}</small>
        </div>
      </div>

      <label className="pn-label" htmlFor="admin-display-name">Görünen ad</label>
      <input
        id="admin-display-name"
        className="pn-input"
        value={draft.displayName}
        maxLength={48}
        onChange={(e) => setDraft((d) => ({ ...d, displayName: e.target.value }))}
        style={{ marginBottom: 14 }}
      />

      <p className="pn-label">Avatar</p>
      <div className="pn-mode-seg" role="tablist">
        <button type="button" className={draft.avatarMode === 'emoji' ? 'is-on' : undefined} onClick={() => setDraft((d) => ({ ...d, avatarMode: 'emoji' }))}>Emoji</button>
        <button type="button" className={draft.avatarMode === 'initials' ? 'is-on' : undefined} onClick={() => setDraft((d) => ({ ...d, avatarMode: 'initials' }))}>Harf</button>
      </div>

      {draft.avatarMode === 'emoji' ? (
        <>
          <div className="pn-emoji-grid" style={{ marginBottom: 10 }}>
            {ADMIN_AVATAR_EMOJIS.map((emoji) => (
              <button
                key={emoji}
                type="button"
                className={draft.avatarEmoji === emoji ? 'is-on' : undefined}
                onClick={() => setDraft((d) => ({ ...d, avatarEmoji: emoji, avatarMode: 'emoji' }))}
              >
                {emoji}
              </button>
            ))}
          </div>
          <label className="pn-label" htmlFor="admin-custom-emoji">Özel emoji</label>
          <input
            id="admin-custom-emoji"
            className="pn-input"
            value={customEmoji}
            maxLength={4}
            placeholder="Tek emoji"
            onChange={(e) => {
              const value = e.target.value
              setCustomEmoji(value)
              const first = [...value.trim()][0]
              if (first) setDraft((d) => ({ ...d, avatarEmoji: first, avatarMode: 'emoji' }))
            }}
            style={{ marginBottom: 14 }}
          />
        </>
      ) : (
        <>
          <div className="pn-initial-presets" style={{ marginBottom: 10 }}>
            {ADMIN_AVATAR_INITIAL_PRESETS.map((preset) => (
              <button
                key={preset}
                type="button"
                className={draft.avatarInitials === preset ? 'is-on' : undefined}
                onClick={() => setDraft((d) => ({ ...d, avatarInitials: preset, avatarMode: 'initials' }))}
              >
                {preset}
              </button>
            ))}
          </div>
          <label className="pn-label" htmlFor="admin-initials">1–3 karakter</label>
          <input
            id="admin-initials"
            className="pn-input"
            value={draft.avatarInitials}
            maxLength={3}
            onChange={(e) => setDraft((d) => ({
              ...d,
              avatarInitials: [...e.target.value].slice(0, 3).join('').toLocaleUpperCase('tr-TR'),
              avatarMode: 'initials',
            }))}
            style={{ marginBottom: 14 }}
          />
        </>
      )}

      <p className="pn-label">Rozet rengi</p>
      <div className="pn-swatch-grid" style={{ marginBottom: 16 }}>
        {ADMIN_AVATAR_COLORS.map((color) => (
          <button
            key={color.id}
            type="button"
            className={['pn-swatch', draft.avatarColor === color.id && 'is-on'].filter(Boolean).join(' ')}
            style={{ background: color.bg }}
            title={color.label}
            aria-label={color.label}
            onClick={() => setDraft((d) => ({ ...d, avatarColor: color.id }))}
          />
        ))}
      </div>

      <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 8 }}>
        {!embedded && (
          <button type="button" className="pn-btn pn-btn-secondary" onClick={closeCustomizer}>Vazgeç</button>
        )}
        <button type="button" className="pn-btn pn-btn-primary" onClick={() => void handleSave()} disabled={saving}>
          {saving ? 'Kaydediliyor…' : 'Kaydet'}
        </button>
      </div>
    </div>
  )

  if (embedded) return body

  return (
    <div className="pn-profile-backdrop" onClick={closeCustomizer}>
      <div onClick={(e) => e.stopPropagation()}>{body}</div>
    </div>
  )
}
