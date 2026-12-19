// ═══════════════════════════════════════════════════════════════
// Panoya kopyala — tarayıcı (clipboard API + textarea yedek)
// ═══════════════════════════════════════════════════════════════

/** Boş veya yalnızca boşluk ise false döner. */
export async function copyTextToClipboard(text: string): Promise<boolean> {
  const value = text.trim()
  if (!value) return false

  if (typeof navigator !== 'undefined' && navigator.clipboard?.writeText) {
    try {
      await navigator.clipboard.writeText(value)
      return true
    } catch {
      // textarea yedeğine düş
    }
  }

  if (typeof document === 'undefined') return false

  try {
    const ta = document.createElement('textarea')
    ta.value = value
    ta.setAttribute('readonly', '')
    ta.style.position = 'fixed'
    ta.style.left = '-9999px'
    ta.style.top = '0'
    document.body.appendChild(ta)
    ta.focus()
    ta.select()
    const ok = document.execCommand('copy')
    document.body.removeChild(ta)
    return ok
  } catch {
    return false
  }
}