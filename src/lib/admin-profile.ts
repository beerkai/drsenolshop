export const ADMIN_PROFILE_META_KEY = 'drs_admin_profile'
export const ADMIN_PROFILE_LOCAL_PREFIX = 'drs-admin-profile:'

export const ADMIN_AVATAR_EMOJIS = [
  '🍯', '🐝', '🧪', '🌿', '⚡', '🧭', '🦉', '🐻', '🔥', '✨', '🎯', '🛡️',
] as const

export const ADMIN_AVATAR_INITIAL_PRESETS = ['BA', 'DŞ', 'B', 'Ş', 'AY'] as const

export const ADMIN_AVATAR_COLORS = [
  { id: 'honey', label: 'Bal', bg: '#C4922A', fg: '#14100A' },
  { id: 'emerald', label: 'Zümrüt', bg: '#1F8A5B', fg: '#F4FFF9' },
  { id: 'carbon', label: 'Karbon', bg: '#232826', fg: '#F2F3F1' },
  { id: 'slate', label: 'Arduvaz', bg: '#4B5563', fg: '#F8FAFC' },
  { id: 'terracotta', label: 'Terrakota', bg: '#B85C38', fg: '#FFF7F2' },
  { id: 'indigo', label: 'Çivit', bg: '#3D4F8A', fg: '#F4F6FF' },
  { id: 'moss', label: 'Yosun', bg: '#4F6B45', fg: '#F4F8F1' },
] as const

export type AdminAvatarMode = 'emoji' | 'initials'
export type AdminAvatarColorId = (typeof ADMIN_AVATAR_COLORS)[number]['id']

export interface AdminProfilePrefs {
  displayName: string
  avatarMode: AdminAvatarMode
  avatarEmoji: string
  avatarInitials: string
  avatarColor: AdminAvatarColorId
}

export function defaultAdminProfile(fullName: string | null, email: string): AdminProfilePrefs {
  const source = (fullName ?? email.split('@')[0] ?? 'Yönetici').trim()
  const initials = source
    .split(/\s+/)
    .map((part) => part[0] ?? '')
    .join('')
    .slice(0, 2)
    .toLocaleUpperCase('tr-TR') || 'Y'
  return {
    displayName: fullName?.trim() || source,
    avatarMode: 'initials',
    avatarEmoji: '🍯',
    avatarInitials: initials,
    avatarColor: 'carbon',
  }
}

function isColorId(value: unknown): value is AdminAvatarColorId {
  return ADMIN_AVATAR_COLORS.some((c) => c.id === value)
}

export function parseAdminProfile(
  raw: unknown,
  fallback: AdminProfilePrefs,
): AdminProfilePrefs {
  if (!raw || typeof raw !== 'object') return fallback
  const data = raw as Record<string, unknown>
  const displayName = typeof data.displayName === 'string' && data.displayName.trim()
    ? data.displayName.trim().slice(0, 48)
    : fallback.displayName
  const avatarMode: AdminAvatarMode = data.avatarMode === 'emoji' ? 'emoji' : 'initials'
  const avatarEmoji = typeof data.avatarEmoji === 'string' && data.avatarEmoji.trim()
    ? [...data.avatarEmoji.trim()][0] ?? fallback.avatarEmoji
    : fallback.avatarEmoji
  const initialsRaw = typeof data.avatarInitials === 'string' ? data.avatarInitials.trim() : ''
  const avatarInitials = initialsRaw
    ? [...initialsRaw].slice(0, 3).join('').toLocaleUpperCase('tr-TR')
    : fallback.avatarInitials
  const avatarColor = isColorId(data.avatarColor) ? data.avatarColor : fallback.avatarColor
  return { displayName, avatarMode, avatarEmoji, avatarInitials, avatarColor }
}

export function avatarColorTokens(id: AdminAvatarColorId) {
  return ADMIN_AVATAR_COLORS.find((c) => c.id === id) ?? ADMIN_AVATAR_COLORS[2]
}

export function localProfileKey(email: string): string {
  return `${ADMIN_PROFILE_LOCAL_PREFIX}${email.toLowerCase()}`
}
