export const ADMIN_THEME_KEY = 'drs-admin-theme'
export type AdminTheme = 'dark' | 'light'

export function readAdminTheme(): AdminTheme {
  if (typeof window === 'undefined') return 'dark'
  try {
    const raw = window.localStorage.getItem(ADMIN_THEME_KEY)
    return raw === 'light' ? 'light' : 'dark'
  } catch {
    return 'dark'
  }
}

export function applyAdminTheme(theme: AdminTheme): void {
  if (typeof document === 'undefined') return
  document.documentElement.setAttribute('data-admin-theme', theme)
  const shell = document.querySelector('.admin-shell')
  if (shell) shell.setAttribute('data-admin-theme', theme)
}

export function persistAdminTheme(theme: AdminTheme): void {
  try {
    window.localStorage.setItem(ADMIN_THEME_KEY, theme)
  } catch {
    /* private mode */
  }
  applyAdminTheme(theme)
  window.dispatchEvent(new CustomEvent('drs-admin-theme', { detail: theme }))
}
