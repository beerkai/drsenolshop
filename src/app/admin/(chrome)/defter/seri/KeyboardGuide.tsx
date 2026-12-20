'use client'

import { useEffect, useRef } from 'react'
import {
  SERI_SHORTCUTS,
  highlightedCodes,
  shortcutCaps,
  type KeyPlatform,
} from '@/lib/ledger-keys'

const ROWS: { keys: { code: string; label: string; wide?: number }[] }[] = [
  { keys: [
    { code: 'Escape', label: 'Esc', wide: 1.4 },
    { code: 'Digit1', label: '1' }, { code: 'Digit2', label: '2' }, { code: 'Digit3', label: '3' },
    { code: 'Digit4', label: '4' }, { code: 'Digit5', label: '5' }, { code: 'Digit6', label: '6' },
    { code: 'Digit7', label: '7' }, { code: 'Digit8', label: '8' }, { code: 'Digit9', label: '9' },
    { code: 'Digit0', label: '0' },
  ] },
  { keys: [
    { code: 'KeyQ', label: 'Q' }, { code: 'KeyW', label: 'W' }, { code: 'KeyE', label: 'E' },
    { code: 'KeyR', label: 'R' }, { code: 'KeyT', label: 'T' }, { code: 'KeyY', label: 'Y' },
    { code: 'KeyU', label: 'U' }, { code: 'KeyI', label: 'I' }, { code: 'KeyO', label: 'O' },
    { code: 'KeyP', label: 'P' },
  ] },
  { keys: [
    { code: 'KeyA', label: 'A' }, { code: 'KeyS', label: 'S' }, { code: 'KeyD', label: 'D' },
    { code: 'KeyF', label: 'F' }, { code: 'KeyG', label: 'G' }, { code: 'KeyH', label: 'H' },
    { code: 'KeyJ', label: 'J' }, { code: 'KeyK', label: 'K' }, { code: 'KeyL', label: 'L' },
    { code: 'Enter', label: '↵', wide: 1.6 },
  ] },
  { keys: [
    { code: 'ShiftLeft', label: '⇧', wide: 1.8 },
    { code: 'KeyZ', label: 'Z' }, { code: 'KeyX', label: 'X' }, { code: 'KeyC', label: 'C' },
    { code: 'KeyV', label: 'V' }, { code: 'KeyB', label: 'B' }, { code: 'KeyN', label: 'N' },
    { code: 'KeyM', label: 'M' },
    { code: 'ArrowUp', label: '↑' },
    { code: 'ShiftRight', label: '⇧', wide: 1.4 },
  ] },
  { keys: [
    { code: 'MetaLeft', label: '⌘', wide: 1.6 },
    { code: 'AltLeft', label: '⌥', wide: 1.3 },
    { code: 'Space', label: '', wide: 4.2 },
    { code: 'MetaRight', label: '⌘', wide: 1.6 },
    { code: 'PageUp', label: 'PgUp', wide: 1.4 },
    { code: 'PageDown', label: 'PgDn', wide: 1.4 },
  ] },
]

export function KeyboardGuide({
  open,
  platform,
  onClose,
}: {
  open: boolean
  platform: KeyPlatform
  onClose: () => void
}) {
  const closeRef = useRef<HTMLButtonElement>(null)
  const active = highlightedCodes()
  const groups = ['Akış', 'Satış', 'Gün', 'Kılavuz'] as const

  useEffect(() => {
    if (!open) return
    const prev = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    closeRef.current?.focus()
    return () => { document.body.style.overflow = prev }
  }, [open])

  if (!open) return null

  const rows = ROWS.map(row => ({
    keys: row.keys.map(key => {
      if (key.code === 'MetaLeft' || key.code === 'MetaRight') {
        return { ...key, label: platform === 'mac' ? '⌘' : 'Ctrl' }
      }
      if (key.code === 'AltLeft') {
        return { ...key, label: platform === 'mac' ? '⌥' : 'Alt' }
      }
      if (key.code === 'ShiftLeft' || key.code === 'ShiftRight') {
        return { ...key, label: platform === 'mac' ? '⇧' : 'Shift' }
      }
      if (key.code === 'Enter') {
        return { ...key, label: platform === 'mac' ? '↵' : 'Enter' }
      }
      return key
    }),
  }))

  return (
    <div className="ql-guide" role="presentation">
      <button type="button" className="ql-guide-backdrop" aria-label="Kılavuzu kapat" onClick={onClose} />
      <div
        className="ql-guide-panel pn-shortcut-surface"
        role="dialog"
        aria-modal="true"
        aria-labelledby="ql-guide-title"
      >
        <header className="ql-guide-head">
          <div>
            <p className="pn-eyebrow">Seri giriş</p>
            <h2 id="ql-guide-title">Klavye Kılavuzu</h2>
          </div>
          <button ref={closeRef} type="button" className="ql-guide-close" onClick={onClose}>
            Kapat · Esc
          </button>
        </header>
        <div className="ql-keyboard" aria-hidden="true">
          {rows.map((row, i) => (
            <div key={i} className="ql-keyboard-row">
              {row.keys.map(key => (
                <span
                  key={key.code}
                  className={'ql-key' + (active.has(key.code) ? ' is-on' : '')}
                  style={{ flexGrow: key.wide ?? 1 }}
                  lang="en"
                >
                  {key.label}
                </span>
              ))}
            </div>
          ))}
        </div>
        <div className="ql-guide-legend">
          {groups.map(group => (
            <section key={group}>
              <h3>{group}</h3>
              <ul>
                {SERI_SHORTCUTS.filter(item => item.group === group).map(item => (
                  <li key={item.id}>
                    <span className="ql-caps">
                      {shortcutCaps(item.id, platform).map(cap => (
                        <kbd key={cap} className="pn-kbd">{cap}</kbd>
                      ))}
                    </span>
                    <span>{item.action}</span>
                  </li>
                ))}
              </ul>
            </section>
          ))}
        </div>
        <p className="ql-guide-foot">
          Diğer yönetim sayfalarında {platform === 'mac' ? '⌘K' : 'Ctrl+K'} komut paletini açar.
          Bu ekranda aynı tuş kılavuzu açar.
        </p>
      </div>
    </div>
  )
}
