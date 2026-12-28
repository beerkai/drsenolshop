'use client'

import { useAdminProfile } from './AdminProfileContext'
import { ProfileAvatar } from './ProfileAvatar'

export function ProfileCard() {
  const { profile, role, openCustomizer } = useAdminProfile()
  return (
    <button type="button" className="pn-prof" onClick={openCustomizer} aria-label="Profili düzenle">
      <ProfileAvatar profile={profile} />
      <span className="pn-prof-copy">
        <b>{profile.displayName}</b>
        <small>{role === 'owner' ? 'Yönetici' : 'Personel'}</small>
      </span>
      <span className="pn-pdot" aria-hidden />
    </button>
  )
}
