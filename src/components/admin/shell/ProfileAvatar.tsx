import { avatarColorTokens, type AdminProfilePrefs } from '@/lib/admin-profile'

export function ProfileAvatar({
  profile,
  size = 28,
}: {
  profile: AdminProfilePrefs
  size?: number
}) {
  const color = avatarColorTokens(profile.avatarColor)
  const emoji = profile.avatarMode === 'emoji'
  return (
    <span
      className={['pn-av', emoji && 'is-emoji'].filter(Boolean).join(' ')}
      style={{
        width: size,
        height: size,
        background: color.bg,
        color: color.fg,
        borderColor: 'transparent',
        fontSize: emoji ? Math.round(size * 0.5) : Math.max(10, Math.round(size * 0.38)),
      }}
      aria-hidden
    >
      {emoji ? profile.avatarEmoji : profile.avatarInitials}
    </span>
  )
}
