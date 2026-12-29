/**
 * Referans sayımlı document.body scroll kilidi.
 * Üst üste açılan overlay'ler birbirinin overflow restore'unu bozmaz.
 */

let lockCount = 0
let savedOverflow: string | undefined

/** Kilitle; cleanup için dönen fonksiyonu useEffect return'ünde çağır. */
export function lockBodyScroll(): () => void {
  if (typeof document === 'undefined') {
    return () => {}
  }

  if (lockCount === 0) {
    savedOverflow = document.body.style.overflow
    document.body.style.overflow = 'hidden'
  }
  lockCount += 1

  let released = false
  return () => {
    if (released) return
    released = true
    unlockBodyScroll()
  }
}

export function unlockBodyScroll(): void {
  if (typeof document === 'undefined') return
  if (lockCount <= 0) return
  lockCount -= 1
  if (lockCount === 0) {
    document.body.style.overflow = savedOverflow ?? ''
    savedOverflow = undefined
  }
}