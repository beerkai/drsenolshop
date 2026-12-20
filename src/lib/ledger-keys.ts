/** Seri defter kısayolları — Mac ve Windows/Linux. F tuşu yok. */

export type KeyPlatform = 'mac' | 'pc'

export type ShortcutId =
  | 'guide'
  | 'save'
  | 'card'
  | 'rehber'
  | 'worker'
  | 'date'
  | 'note'
  | 'paid'
  | 'guidePaid'
  | 'editLast'
  | 'discard'
  | 'next'
  | 'commission'
  | 'prevDay'
  | 'nextDay'

export interface ShortcutDef {
  id: ShortcutId
  group: 'Akış' | 'Satış' | 'Gün' | 'Kılavuz'
  action: string
  /** Fiziksel tuş kodları (klavye görseli). */
  codes: string[]
  mac: string[]
  pc: string[]
}

export const SERI_SHORTCUTS: ShortcutDef[] = [
  { id: 'next', group: 'Akış', action: 'Plakadan tutara geç. Tutarda satırı taslağa ekle', codes: ['Enter'], mac: ['↵'], pc: ['Enter'] },
  { id: 'commission', group: 'Akış', action: 'Rehberli satışta tutardan komisyon alanına geç', codes: ['ShiftLeft', 'Enter'], mac: ['⇧', '↵'], pc: ['Shift', 'Enter'] },
  { id: 'save', group: 'Akış', action: 'Taslağı deftere kaydet', codes: ['MetaLeft', 'Enter'], mac: ['⌘', '↵'], pc: ['Ctrl', 'Enter'] },
  { id: 'editLast', group: 'Akış', action: 'Son taslak satırını düzelt', codes: ['MetaLeft', 'ArrowUp'], mac: ['⌘', '↑'], pc: ['Ctrl', '↑'] },
  { id: 'discard', group: 'Akış', action: 'Açık satırı bırak. Kılavuz açıksa kapat', codes: ['Escape'], mac: ['Esc'], pc: ['Esc'] },
  { id: 'card', group: 'Satış', action: 'Kart ve nakit arasında geçiş', codes: ['MetaLeft', 'ShiftLeft', 'KeyK'], mac: ['⌘', '⇧', 'K'], pc: ['Ctrl', 'Shift', 'K'] },
  { id: 'rehber', group: 'Satış', action: 'Rehber seçimini değiştir', codes: ['MetaLeft', 'KeyY'], mac: ['⌘', 'Y'], pc: ['Ctrl', 'Y'] },
  { id: 'worker', group: 'Satış', action: 'Çalışan listesine odaklan. Enter ile plakaya dön', codes: ['MetaLeft', 'ShiftLeft', 'KeyE'], mac: ['⌘', '⇧', 'E'], pc: ['Ctrl', 'Shift', 'E'] },
  { id: 'note', group: 'Satış', action: 'Not alanına odaklan', codes: ['MetaLeft', 'ShiftLeft', 'KeyU'], mac: ['⌘', '⇧', 'U'], pc: ['Ctrl', 'Shift', 'U'] },
  { id: 'paid', group: 'Satış', action: 'Müşteri ödedi durumunu değiştir', codes: ['MetaLeft', 'ShiftLeft', 'KeyM'], mac: ['⌘', '⇧', 'M'], pc: ['Ctrl', 'Shift', 'M'] },
  { id: 'guidePaid', group: 'Satış', action: 'Rehbere ödendi durumunu değiştir', codes: ['MetaLeft', 'ShiftLeft', 'KeyO'], mac: ['⌘', '⇧', 'O'], pc: ['Ctrl', 'Shift', 'O'] },
  { id: 'date', group: 'Gün', action: 'Tarih alanına odaklan', codes: ['MetaLeft', 'ShiftLeft', 'KeyD'], mac: ['⌘', '⇧', 'D'], pc: ['Ctrl', 'Shift', 'D'] },
  { id: 'prevDay', group: 'Gün', action: 'Önceki gün. Kaydedilmemiş satır varken tarih değişmez', codes: ['PageUp'], mac: ['PgUp'], pc: ['Page Up'] },
  { id: 'nextDay', group: 'Gün', action: 'Sonraki gün. Kaydedilmemiş satır varken tarih değişmez', codes: ['PageDown'], mac: ['PgDn'], pc: ['Page Down'] },
  { id: 'guide', group: 'Kılavuz', action: 'Klavye kılavuzunu aç veya kapat', codes: ['MetaLeft', 'KeyK'], mac: ['⌘', 'K'], pc: ['Ctrl', 'K'] },
]

export function detectKeyPlatform(): KeyPlatform {
  if (typeof navigator === 'undefined') return 'pc'
  const data = (navigator as Navigator & { userAgentData?: { platform?: string } }).userAgentData?.platform
  const hint = data || navigator.platform || navigator.userAgent
  return /Mac|iPhone|iPad|iPod/i.test(hint) ? 'mac' : 'pc'
}

export function shortcutById(id: ShortcutId): ShortcutDef {
  const found = SERI_SHORTCUTS.find(item => item.id === id)
  if (!found) throw Error('Kısayol tanımı yok: ' + id)
  return found
}

export function shortcutCaps(id: ShortcutId, platform: KeyPlatform): string[] {
  const def = shortcutById(id)
  return platform === 'mac' ? def.mac : def.pc
}

export function shortcutHint(id: ShortcutId, platform: KeyPlatform): string {
  return shortcutCaps(id, platform).join(platform === 'mac' ? '' : '+')
}

export function highlightedCodes(): Set<string> {
  const codes = new Set<string>()
  for (const item of SERI_SHORTCUTS) {
    for (const code of item.codes) codes.add(code)
  }
  codes.add('MetaRight')
  codes.add('ShiftRight')
  return codes
}

type KeyLike = Pick<KeyboardEvent, 'key' | 'code' | 'metaKey' | 'ctrlKey' | 'shiftKey' | 'altKey'>

function letter(e: KeyLike): string {
  if (e.key.length === 1 && /[a-zA-Z]/.test(e.key)) return e.key.toLowerCase()
  if (e.code.startsWith('Key') && e.code.length === 4) return e.code.slice(3).toLowerCase()
  return ''
}

function mod(e: KeyLike): boolean {
  return e.metaKey || e.ctrlKey
}

/** Seri sayfasındaki kısayolu eşle. Option/Alt basılıysa yok sayılır. */
export function matchSeriShortcut(e: KeyLike): ShortcutId | null {
  if (e.altKey) return null
  const key = e.key
  const ch = letter(e)

  if (mod(e) && !e.shiftKey && (ch === 'k' || key === 'k' || key === 'K')) return 'guide'
  if (mod(e) && !e.shiftKey && (ch === 'y' || key === 'y' || key === 'Y')) return 'rehber'
  if (mod(e) && !e.shiftKey && (key === 'Enter' || e.code === 'Enter' || e.code === 'NumpadEnter')) return 'save'
  if (mod(e) && !e.shiftKey && (key === 'ArrowUp' || e.code === 'ArrowUp')) return 'editLast'

  if (mod(e) && e.shiftKey) {
    if (ch === 'k') return 'card'
    if (ch === 'e') return 'worker'
    if (ch === 'd') return 'date'
    if (ch === 'u') return 'note'
    if (ch === 'm') return 'paid'
    if (ch === 'o') return 'guidePaid'
  }

  if (!mod(e) && (key === 'PageDown' || e.code === 'PageDown')) return 'nextDay'
  if (!mod(e) && (key === 'PageUp' || e.code === 'PageUp')) return 'prevDay'
  if (!mod(e) && (key === 'Escape' || e.code === 'Escape')) return 'discard'
  return null
}

export function isSeriGuidePath(pathname: string | null | undefined): boolean {
  return pathname === '/admin/defter/seri' || !!pathname?.startsWith('/admin/defter/seri/')
}
