'use client'

import { useEffect, useRef, useState } from 'react'
import { createPortal } from 'react-dom'
import { ExcelPanel } from './ExcelPanel'

export function DefterExportMenu({ date }: { date: string }) {
  const [open, setOpen] = useState(false)
  const [excelOpen, setExcelOpen] = useState(false)
  const wrapRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    if (!open) return
    const close = (e: MouseEvent) => {
      if (!wrapRef.current?.contains(e.target as Node)) setOpen(false)
    }
    document.addEventListener('mousedown', close)
    return () => document.removeEventListener('mousedown', close)
  }, [open])

  return (
    <>
      <div className="defter-export-menu" ref={wrapRef}>
        <button
          type="button"
          className="pn-btn pn-btn-secondary defter-toolbar-btn"
          aria-expanded={open}
          onClick={() => setOpen((v) => !v)}
        >
          Dışa aktar ▾
        </button>
        {open && (
          <div className="defter-export-menu__drop" role="menu">
            <button
              type="button"
              role="menuitem"
              className="defter-export-menu__item"
              onClick={() => {
                setExcelOpen(true)
                setOpen(false)
              }}
            >
              Excel indir
            </button>
            <a
              role="menuitem"
              className="defter-export-menu__item"
              href={`/api/admin/defter/export?from=${date}&to=${date}`}
              download
              onClick={() => setOpen(false)}
            >
              CSV
            </a>
          </div>
        )}
      </div>
      {excelOpen &&
        createPortal(
          <>
            <div className="ad-sheet-backdrop" onClick={() => setExcelOpen(false)} aria-hidden style={{ zIndex: 88 }} />
            <div className="defter-export-excel-panel" role="dialog" aria-label="Excel indir">
              <header className="defter-export-excel-panel__head">
                <h2 className="pn-display" style={{ fontSize: '17px', margin: 0 }}>
                  Excel indir
                </h2>
                <button type="button" onClick={() => setExcelOpen(false)} aria-label="Kapat" className="pn-icon-btn">
                  ✕
                </button>
              </header>
              <ExcelPanel key={date} date={date} />
            </div>
          </>,
          document.body,
        )}
    </>
  )
}