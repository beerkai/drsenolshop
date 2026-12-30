'use client'

import { useState, useEffect, useTransition, useRef, useMemo, useCallback } from 'react'
import { useRouter, usePathname } from 'next/navigation'
import Link from 'next/link'
import { formatPrice } from '@/types'
import { toast } from '@/components/admin/toast/toast'
import { Badge } from '@/components/admin/ui/Badge'
import { AdminBottomSheet } from '@/components/admin/ui/AdminBottomSheet'
import { todayKeyTR, shiftDateKey } from '@/lib/datetime'
import type { Employee, LedgerEntry, LedgerSummary } from '@/lib/ledger'
import { formatPlateForDisplay, formatLedgerSummaryNetCommission, ledgerNetCommissionSubline } from '@/lib/ledger-input'
import { ExcelPanel } from './ExcelPanel'
import { fetchEntries, workbook } from '@/lib/ledger-excel'
import LedgerEntryModal from './LedgerEntryModal'
import PlateHistoryDrawer from './PlateHistoryDrawer'
import { DateField } from '@/components/admin/ui/DateField'

type Filter = 'all' | 'unpaid-customer' | 'unpaid-guide' | 'cash' | 'card'

const DEFTER_TABS = [
  { href: (d: string) => `/admin/defter?date=${d}`, label: 'Günlük', match: (p: string) => p === '/admin/defter' },
  { href: (d: string) => `/admin/defter/hafta?from=${d}`, label: 'Haftalık', match: (p: string) => p.startsWith('/admin/defter/hafta') },
  { href: () => '/admin/defter/raporlar', label: 'Raporlar', match: (p: string) => p.startsWith('/admin/defter/raporlar') },
  { href: () => '/admin/defter/arsiv', label: 'Arşiv', match: (p: string) => p.startsWith('/admin/defter/arsiv') },
  { href: (d: string) => `/admin/defter/seri?date=${d}`, label: 'Seri Giriş', match: (p: string) => p.startsWith('/admin/defter/seri') },
] as const

interface Props {
  date: string
  filter: Filter
  search: string
  crossDateSearch?: boolean
  summary: LedgerSummary
  entries: LedgerEntry[]
  page: number
  total: number
  employees: Employee[]
}

function dateHuman(d: string): string {
  return new Date(d + 'T12:00:00').toLocaleDateString('tr-TR', {
    weekday: 'long',
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  })
}

function dateCompact(d: string): string {
  return new Date(d + 'T12:00:00').toLocaleDateString('tr-TR', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  })
}

function formatEntryDateShort(d: string): string {
  return new Date(d + 'T12:00:00').toLocaleDateString('tr-TR', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  })
}

const FILTER_LABELS: Record<Filter, string> = {
  all: 'Tümü',
  'unpaid-customer': 'Ödenmemiş Müşteri',
  'unpaid-guide': 'Ödenmemiş Rehber',
  cash: 'Nakit',
  card: 'Kart',
}

export function DefterClient({
  date,
  filter,
  search,
  crossDateSearch = false,
  summary,
  entries,
  total,
  page,
  employees,
}: Props) {
  const router = useRouter()
  const pathname = usePathname()
  const [isPending, startTransition] = useTransition()
  const [modalOpen, setModalOpen] = useState(false)
  const [searchInput, setSearchInput] = useState(search)
  const [plateDrawer, setPlateDrawer] = useState<string | null>(null)
  const [editingEntry, setEditingEntry] = useState<LedgerEntry | null>(null)
  const [entryPatches, setEntryPatches] = useState<Record<string, Partial<LedgerEntry>>>({})
  const [sheetSearch, setSheetSearch] = useState(false)
  const [sheetTools, setSheetTools] = useState(false)
  const [exportOpen, setExportOpen] = useState(false)
  const [draftFilter, setDraftFilter] = useState<Filter>(filter)
  const [draftSearch, setDraftSearch] = useState(search)
  const exportRef = useRef<HTMLDivElement>(null)
  const searchSyncedRef = useRef(search)
  const searchFocusedRef = useRef(false)

  const isToday = date === todayKeyTR()
  const tahsil = summary.totalSale - summary.receivable
  const netToUs = summary.totalSale - summary.guideCommissionTotal
  const summaryNetCommission = formatLedgerSummaryNetCommission(netToUs, summary.guideCommissionTotal)

  const activeFilterCount = (filter !== 'all' ? 1 : 0) + (search.trim() ? 1 : 0)

  const displayEntries = useMemo(
    () => entries.map((e) => ({ ...e, ...entryPatches[e.id] })),
    [entries, entryPatches]
  )

  useEffect(() => {
    setEntryPatches({})
  }, [entries])

  useEffect(() => {
    searchSyncedRef.current = search
    if (searchFocusedRef.current) return
    setSearchInput(search)
  }, [search])

  useEffect(() => {
    if (!exportOpen) return
    const close = (e: MouseEvent) => {
      if (exportRef.current && !exportRef.current.contains(e.target as Node)) setExportOpen(false)
    }
    document.addEventListener('mousedown', close)
    return () => document.removeEventListener('mousedown', close)
  }, [exportOpen])

  const pushDefter = useCallback(
    (qs: string) => {
      startTransition(() => {
        router.push(`/admin/defter${qs ? `?${qs}` : ''}`)
      })
    },
    [router, startTransition]
  )

  useEffect(() => {
    function onKey(e: KeyboardEvent) {
      if (e.metaKey || e.ctrlKey || e.altKey) return
      if (e.target instanceof HTMLElement) {
        const tag = e.target.tagName
        if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT' || e.target.isContentEditable) return
      }
      if (e.key === 'n' || e.key === 'N') {
        e.preventDefault()
        setEditingEntry(null)
        setModalOpen(true)
      }
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [])

  const updateUrl = useCallback(
    (next: { date?: string; filter?: Filter; q?: string; page?: number }) => {
      const params = new URLSearchParams()
      const d = next.date ?? date
      const f = next.filter ?? filter
      const qRaw = next.q !== undefined ? next.q : searchInput
      const q = qRaw.trim()
      const filtersChanged = next.date !== undefined || next.filter !== undefined || next.q !== undefined
      const p = filtersChanged ? 1 : (next.page ?? page)

      if (d !== todayKeyTR()) params.set('date', d)
      if (f !== 'all') params.set('filter', f)
      if (p > 1) params.set('page', String(p))
      if (q) params.set('q', q)
      pushDefter(params.toString())
    },
    [date, filter, page, pushDefter, searchInput]
  )

  const flushSearchToUrl = useCallback(
    (q: string) => {
      const trimmed = q.trim()
      if (trimmed === (searchSyncedRef.current ?? '').trim()) return
      updateUrl({ q: trimmed })
    },
    [updateUrl]
  )

  function handleSearchSubmit(e: React.FormEvent) {
    e.preventDefault()
    flushSearchToUrl(searchInput)
  }

  function clearSearch() {
    setSearchInput('')
    flushSearchToUrl('')
  }

  function openSearchSheet() {
    setDraftFilter(filter)
    setDraftSearch(searchInput)
    setSheetSearch(true)
  }

  function applySearchSheet() {
    setSearchInput(draftSearch)
    setSheetSearch(false)
    const params = new URLSearchParams()
    if (date !== todayKeyTR()) params.set('date', date)
    if (draftFilter !== 'all') params.set('filter', draftFilter)
    const q = draftSearch.trim()
    if (q) params.set('q', q)
    pushDefter(params.toString())
  }

  function clearSearchSheet() {
    setDraftFilter('all')
    setDraftSearch('')
    setSearchInput('')
    setSheetSearch(false)
    updateUrl({ filter: 'all', q: '' })
  }

  async function handleTogglePayment(entry: LedgerEntry, field: 'customer_paid' | 'guide_paid') {
    const prev = entry[field]
    const next = !prev
    setEntryPatches((p) => ({ ...p, [entry.id]: { ...p[entry.id], [field]: next } }))
    try {
      const res = await fetch(`/api/admin/defter/${entry.id}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ [field]: next }),
      })
      const data = await res.json()
      if (!res.ok || !data.ok) {
        setEntryPatches((p) => {
          const patch = { ...p[entry.id] }
          delete (patch as Partial<LedgerEntry>)[field]
          const nextPatches = { ...p }
          if (Object.keys(patch).length) nextPatches[entry.id] = patch
          else delete nextPatches[entry.id]
          return nextPatches
        })
        toast.error(data.message ?? 'Güncelleme başarısız.')
        return
      }
      toast.success(field === 'customer_paid' ? (next ? 'Müşteri ödedi işaretlendi.' : 'Müşteri ödeme geri alındı.') : next ? 'Rehbere ödendi işaretlendi.' : 'Rehber ödeme geri alındı.')
      router.refresh()
    } catch {
      setEntryPatches((p) => {
        const patch = { ...p[entry.id] }
        delete (patch as Partial<LedgerEntry>)[field]
        const nextPatches = { ...p }
        if (Object.keys(patch).length) nextPatches[entry.id] = patch
        else delete nextPatches[entry.id]
        return nextPatches
      })
      toast.error('Ağ hatası.')
    }
  }

  async function handleDelete(entry: LedgerEntry) {
    if (!confirm(`${formatPlateForDisplay(entry.plate)} plakalı kayıt silinsin mi? Bu işlem geri alınamaz.`)) return
    try {
      const res = await fetch(`/api/admin/defter/${entry.id}`, { method: 'DELETE' })
      const data = await res.json()
      if (!res.ok || !data.ok) {
        toast.error(data.message ?? 'Silinemedi.')
        return
      }
      toast.success('Kayıt silindi.')
      router.refresh()
    } catch {
      toast.error('Ağ hatası.')
    }
  }

  async function downloadDayExcel() {
    setExportOpen(false)
    try {
      const rows = await fetchEntries(`&from=${date}&to=${date}`, () => {})
      const { default: write } = await import('write-excel-file/browser')
      const blob = await write(workbook(rows)).toBlob()
      const a = document.createElement('a')
      a.download = `defter-${date}.xlsx`
      a.href = URL.createObjectURL(blob)
      document.body.appendChild(a)
      a.click()
      a.remove()
      setTimeout(() => URL.revokeObjectURL(a.href), 60000)
    } catch {
      toast.error('Excel indirilemedi.')
    }
  }

  return (
    <div className="pn-page defter-view">
      {/* ── Mobil: ultra-kompakt üst şerit ── */}
      <div className="defter-mobile-strip">
        <div className="defter-mobile-strip__date">
          <button type="button" onClick={() => updateUrl({ date: shiftDateKey(date, -1) })} aria-label="Önceki gün" className="pn-icon-btn defter-mobile-strip__nav">‹</button>
          <button
            type="button"
            className="defter-mobile-strip__label"
            onClick={() => {
              const el = document.querySelector<HTMLInputElement>('.defter-mobile-date-input input')
              el?.showPicker?.()
              el?.focus()
            }}
          >
            {dateCompact(date)}
          </button>
          <button type="button" onClick={() => updateUrl({ date: shiftDateKey(date, +1) })} aria-label="Sonraki gün" className="pn-icon-btn defter-mobile-strip__nav">›</button>
          <span className="defter-mobile-date-input" aria-hidden>
            <DateField size="sm" value={date} onChange={(next) => updateUrl({ date: next })} aria-label="Görüntülenen gün" />
          </span>
        </div>
        <p className="defter-mobile-strip__summary defter-day-summary pn-mono">
          <span className="defter-day-summary__seg">
            <span className="defter-day-summary__ciro">{formatPrice(summary.totalSale)}</span>
            {' · '}
            <span className="defter-day-summary__split" title="Bize kalan / komisyon">{summaryNetCommission}</span>
            {' · '}
            <span>{summary.entryCount} kayıt</span>
          </span>
          {summary.receivable > 0 && (
            <>
              {' · '}
              <span className="defter-day-summary__warn">alacak {formatPrice(summary.receivable)}</span>
            </>
          )}
          {summary.payable > 0 && (
            <>
              {' · '}
              <span className="defter-day-summary__warn">rehber {formatPrice(summary.payable)}</span>
            </>
          )}
          {isPending && <span className="defter-loading-hint"> · …</span>}
        </p>
        {activeFilterCount > 0 && (
          <div className="defter-active-filters">
            {filter !== 'all' && (
              <span className="defter-filter-pill">
                {FILTER_LABELS[filter]}
                <button type="button" onClick={() => updateUrl({ filter: 'all' })} aria-label="Filtreyi kaldır">×</button>
              </span>
            )}
            {search.trim() && (
              <span className="defter-filter-pill">
                &ldquo;{search.trim()}&rdquo;
                <button type="button" onClick={clearSearch} aria-label="Aramayı temizle">×</button>
              </span>
            )}
          </div>
        )}
      </div>

      {/* ── Masaüstü: entegre sekmeli başlık ── */}
      <header className="defter-desktop-head">
        <div className="defter-desktop-head__left">
          <h1 className="pn-display pn-page-title defter-desktop-head__title">Defter</h1>
          <nav className="defter-tabs" aria-label="Defter görünümleri">
            {DEFTER_TABS.map((tab) => {
              const active = tab.match(pathname)
              const href = tab.href(date)
              return (
                <Link key={tab.label} href={href} className={['defter-tabs__item', active && 'is-active'].filter(Boolean).join(' ')}>
                  {tab.label}
                </Link>
              )
            })}
          </nav>
        </div>
        <div className="defter-desktop-head__acts pn-pano-acts">
          <div className="defter-date-strip">
            <button type="button" onClick={() => updateUrl({ date: shiftDateKey(date, -1) })} aria-label="Önceki gün" className="pn-icon-btn">‹</button>
            <span className="pn-mono defter-desktop-head__date-label">{dateCompact(date)}</span>
            <button type="button" onClick={() => updateUrl({ date: shiftDateKey(date, +1) })} aria-label="Sonraki gün" className="pn-icon-btn">›</button>
            {!isToday && (
              <button type="button" onClick={() => updateUrl({ date: todayKeyTR() })} className="pn-btn pn-btn-secondary pn-btn-sm defter-back-today">
                Bugüne dön
              </button>
            )}
          </div>
          <div className="defter-export-wrap" ref={exportRef}>
            <button type="button" className="pn-btn pn-btn-secondary" onClick={() => setExportOpen((v) => !v)} aria-expanded={exportOpen}>
              Dışa aktar ▾
            </button>
            {exportOpen && (
              <ButtonMenu className="defter-export-menu">
                <button type="button" className="defter-export-menu__item" onClick={() => void downloadDayExcel()}>
                  Excel indir
                </button>
                <a href={`/api/admin/defter/export?from=${date}&to=${date}`} className="defter-export-menu__item" download onClick={() => setExportOpen(false)}>
                  CSV
                </a>
              </ButtonMenu>
            )}
          </div>
          <button
            type="button"
            onClick={() => { setEditingEntry(null); setModalOpen(true) }}
            className="pn-btn pn-btn-primary"
          >
            + Kayıt Ekle
          </button>
        </div>
      </header>

      <p className="defter-summary-line defter-day-summary pn-mono" aria-label="Gün özeti">
        <span className="defter-day-summary__seg">
          <span className="defter-day-summary__ciro">{formatPrice(summary.totalSale)}</span>
          {' · '}
          <span className="defter-day-summary__split" title="Bize kalan / komisyon">{summaryNetCommission}</span>
          {' · '}
          <span>{summary.entryCount} kayıt</span>
        </span>
        {summary.receivable > 0 && (
          <>
            {' · '}
            <span className="defter-day-summary__warn">alacak {formatPrice(summary.receivable)}</span>
          </>
        )}
        {summary.payable > 0 && (
          <>
            {' · '}
            <span className="defter-day-summary__warn">rehber {formatPrice(summary.payable)}</span>
          </>
        )}
        {isPending && <span className="defter-loading-hint"> · …</span>}
      </p>

      <section className="defter-kpi-row pn-mono" aria-label="Özet">
        <article className="defter-kpi-row__cell">
          <span className="defter-kpi-row__label">Tahsil</span>
          <strong className="defter-kpi-row__val is-em">{formatPrice(tahsil)}</strong>
        </article>
        <article className="defter-kpi-row__cell">
          <span className="defter-kpi-row__label">Kayıt</span>
          <strong className="defter-kpi-row__val">{summary.entryCount}</strong>
        </article>
        <article className="defter-kpi-row__cell">
          <span className="defter-kpi-row__label">Alacak</span>
          <strong className="defter-kpi-row__val">{formatPrice(summary.receivable)}</strong>
        </article>
        <article className="defter-kpi-row__cell">
          <span className="defter-kpi-row__label">Rehber borcu</span>
          <strong className="defter-kpi-row__val">{formatPrice(summary.payable)}</strong>
        </article>
      </section>

      {crossDateSearch && (
        <p className="defter-cross-banner">
          <span className="defter-cross-date-hint">Arama · bugüne kadar tüm günler</span>
        </p>
      )}

      <div className="defter-desktop-bar">
        <form onSubmit={handleSearchSubmit} className="defter-filters__search" role="search">
          <input
            type="search"
            value={searchInput}
            onChange={(e) => setSearchInput(e.target.value)}
            onFocus={() => { searchFocusedRef.current = true }}
            onBlur={() => { searchFocusedRef.current = false }}
            placeholder="Plaka, çalışan veya not ara… (Enter)"
            className="pn-input defter-filters__search-input"
            aria-label="Plaka, çalışan veya not ara"
            autoComplete="off"
            enterKeyHint="search"
          />
          <button type="submit" className="pn-btn pn-btn-secondary">Ara</button>
          {(searchInput || search) && (
            <button type="button" onClick={clearSearch} className="pn-btn pn-btn-ghost pn-btn-sm">Temizle</button>
          )}
        </form>
        <div className="defter-filters__chips">
          <FilterChip label="Tümü" active={filter === 'all'} onClick={() => updateUrl({ filter: 'all' })} />
          <FilterChip label="Ödenmemiş Müşteri" active={filter === 'unpaid-customer'} onClick={() => updateUrl({ filter: 'unpaid-customer' })} />
          <FilterChip label="Ödenmemiş Rehber" active={filter === 'unpaid-guide'} onClick={() => updateUrl({ filter: 'unpaid-guide' })} />
          <FilterChip label="Nakit" active={filter === 'cash'} onClick={() => updateUrl({ filter: 'cash' })} />
          <FilterChip label="Kart" active={filter === 'card'} onClick={() => updateUrl({ filter: 'card' })} />
        </div>
      </div>

      <p className="defter-desktop-sub pn-pano-sub">
        {crossDateSearch ? 'Tümü · bugüne kadar tüm günler' : dateHuman(date)}
        {isPending && <span className="defter-loading-hint"> · güncelleniyor…</span>}
      </p>

      <div className={['defter-list-shell', 'defter-list-shell--thumb-pad', isPending ? 'is-pending' : ''].filter(Boolean).join(' ')} aria-busy={isPending}>
      {displayEntries.length === 0 ? (
        <div className="pn-empty">
          <p className="pn-empty-title">
            {search
              ? `"${search}" için eşleşen kayıt yok.`
              : isToday
                ? 'Bugün için kayıt yok.'
                : 'Bu gün için kayıt yok.'}
          </p>
          <p className="pn-empty-hint">
            {search
              ? 'Farklı bir plaka veya not deneyin; Tümü seçiliyken arama bugüne kadar tüm günlerde çalışır.'
              : (
                <>
                  + Ekle ile yeni satış girebilirsin
                  <span className="pn-shortcut-hint"> (kısayol: <span className="pn-kbd">N</span>)</span>.
                </>
              )}
          </p>
        </div>
      ) : (
      <>
        <div className="defter-mobile-list">
          {displayEntries.map((e, idx) => (
            <DefterMobileCard
              key={e.id}
              entry={e}
              index={idx}
              crossDateSearch={crossDateSearch}
              onPlateHistory={() => setPlateDrawer(e.plate)}
              onGoToDate={() => {
                setSearchInput('')
                updateUrl({ date: e.entry_date, q: '' })
              }}
              onTogglePayment={handleTogglePayment}
              onEdit={() => {
                setEditingEntry(e)
                setModalOpen(true)
              }}
              onDelete={() => handleDelete(e)}
            />
          ))}
        </div>

        <div className="pn-table-wrap defter-desktop-table">
          <table className="pn-table defter-table">
            <thead>
              <tr>
                <th style={{ width: '36px' }}>#</th>
                {crossDateSearch && <th>Tarih</th>}
                <th>Plaka</th>
                <th>Çalışan</th>
                <th>Ödeme</th>
                <th className="is-right">Satış</th>
                <th className="is-right">Rehber</th>
                <th>Durum</th>
                <th>Not</th>
                <th aria-label="actions" />
              </tr>
            </thead>
            <tbody>
              {displayEntries.map((e, idx) => (
                <tr key={e.id}>
                  <td className="pn-mono is-row-head" data-label="#"
                      style={{ fontSize: '11px', color: 'var(--ad-fg-faint)', textAlign: 'right', letterSpacing: '0.05em' }}>
                    {String(idx + 1).padStart(2, '0')}
                  </td>
                  {crossDateSearch && (
                    <td data-label="Tarih">
                      <button
                        type="button"
                        onClick={() => { setSearchInput(''); updateUrl({ date: e.entry_date, q: '' }) }}
                        className="pn-mono"
                        style={{
                          fontSize: '11px',
                          color: 'var(--ad-gold-deep)',
                          letterSpacing: '0.06em',
                          background: 'transparent',
                          border: 'none',
                          padding: 0,
                          cursor: 'pointer',
                          textDecoration: 'underline',
                        }}
                      >
                        {formatEntryDateShort(e.entry_date)}
                      </button>
                    </td>
                  )}
                  <td data-label="Plaka">
                    <button
                      type="button"
                      onClick={() => setPlateDrawer(e.plate)}
                      className="pn-mono defter-plate-chip"
                      title="Bu plakanın geçmişi"
                    >
                      <i className="defter-plate-tr">TR</i>
                      <b className="defter-plate-num">{formatPlateForDisplay(e.plate)}</b>
                    </button>
                  </td>
                  <td data-label="Çalışan" style={{ color: 'var(--ad-fg)', fontSize: '13px' }}>
                    {e.employee_name ?? <span style={{ color: 'var(--ad-fg-faint)' }}>—</span>}
                  </td>
                  <td data-label="Ödeme">
                    <Badge
                      tone={e.payment_method === 'card' ? 'info' : 'success'}
                      className="defter-ledger-pay-badge"
                    >
                      <LedgerPaymentMethodIcon method={e.payment_method} />
                      {e.payment_method === 'card' ? 'Kart' : 'Nakit'}
                    </Badge>
                  </td>
                  <td className="is-right" data-label="Satış">
                    <span className="pn-mono" style={{ fontSize: '16px', fontWeight: 500, color: 'var(--ad-fg)' }}>
                      {formatPrice(Number(e.sale_amount))}
                    </span>
                  </td>
                  <td className="is-right" data-label="Rehber">
                    {e.has_guide && e.guide_commission != null ? (
                      <span className="pn-mono" style={{ fontSize: '12px', color: 'var(--ad-gold-deep)' }}>
                        {formatPrice(Number(e.guide_commission))}
                      </span>
                    ) : (
                      <span style={{ color: 'var(--ad-fg-faint)', fontSize: '11px' }}>—</span>
                    )}
                  </td>
                  <td data-label="Durum">
                    <div style={{ display: 'flex', flexDirection: 'row', gap: '12px', flexWrap: 'wrap' }}>
                      <button
                        type="button"
                        onClick={() => handleTogglePayment(e, 'customer_paid')}
                        title="Müşteri ödedi mi?"
                        className="defter-pay-toggle"
                        style={{ color: e.customer_paid ? 'var(--ad-success)' : 'var(--ad-warning)' }}
                      >
                        {e.customer_paid ? '✓' : '○'} Müşteri
                      </button>
                      {e.has_guide && (
                        <button
                          type="button"
                          onClick={() => handleTogglePayment(e, 'guide_paid')}
                          title="Rehbere ödendi mi?"
                          className="defter-pay-toggle"
                          style={{ color: e.guide_paid ? 'var(--ad-success)' : 'var(--ad-warning)' }}
                        >
                          {e.guide_paid ? '✓' : '○'} Rehber
                        </button>
                      )}
                    </div>
                  </td>
                  <td data-label="Not" style={{ maxWidth: '180px', minWidth: '120px' }}>
                    {e.notes ? (
                      <span style={{ color: 'var(--ad-fg-muted)', fontSize: '12px', fontStyle: 'italic', display: 'block', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }} title={e.notes}>
                        {e.notes}
                      </span>
                    ) : (
                      <span style={{ color: 'var(--ad-fg-faint)', fontSize: '11px' }}>—</span>
                    )}
                  </td>
                  <td className="is-right" data-label="">
                    <div style={{ display: 'flex', gap: '4px', justifyContent: 'flex-end' }}>
                      <button
                        type="button"
                        onClick={() => { setEditingEntry(e); setModalOpen(true) }}
                        className="pn-btn pn-btn-ghost pn-btn-sm"
                        title="Düzenle"
                      >
                        Düzenle
                      </button>
                      <button
                        type="button"
                        onClick={() => handleDelete(e)}
                        className="pn-btn pn-btn-ghost pn-btn-sm"
                        title="Sil"
                        style={{ color: 'var(--ad-danger)' }}
                      >
                        ✕
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </>
      )}

      {(total > 200 || page > 1) && (
      <div style={{ display: 'flex', alignItems: 'center', gap: 12, marginTop: 12, flexWrap: 'wrap' }}>
        <button className="pn-btn pn-btn-secondary" disabled={isPending || page <= 1} onClick={() => updateUrl({ page: page - 1 })}>Önceki</button>
        {page} / {Math.ceil(total / 200)}
        <button className="pn-btn pn-btn-secondary" disabled={isPending || page * 200 >= total} onClick={() => updateUrl({ page: page + 1 })}>Sonraki</button>
      </div>
      )}
      </div>

      <p className="defter-desktop-foot pn-mono">
        {total} kayıt
        <span className="pn-shortcut-hint"> · <span className="pn-kbd">N</span> yeni kayıt</span>
        {' '}· plakaya tıklayınca geçmiş açılır
      </p>

      {/* Mobil thumb bar */}
      <div className="defter-thumb-bar" aria-label="Defter işlemleri">
        <button type="button" className="defter-thumb-bar__main pn-btn pn-btn-secondary" onClick={openSearchSheet}>
          <SearchIcon />
          <span className="defter-thumb-bar__main-label">Ara &amp; Filtrele</span>
          {activeFilterCount > 0 && <span className="defter-thumb-bar__badge">{activeFilterCount}</span>}
        </button>
        <button type="button" className="defter-thumb-bar__icon pn-icon-btn" aria-label="Araçlar" onClick={() => setSheetTools(true)}>
          ⋯
        </button>
        <button
          type="button"
          className="defter-thumb-bar__add pn-btn pn-btn-primary"
          onClick={() => { setEditingEntry(null); setModalOpen(true) }}
        >
          + Ekle
        </button>
      </div>

      {sheetSearch && (
        <AdminBottomSheet title="Ara & Filtrele" onClose={() => setSheetSearch(false)} maxHeight="min(88vh, 640px)">
          <form
            onSubmit={(e) => {
              e.preventDefault()
              applySearchSheet()
            }}
            className="defter-sheet-form"
          >
            <label className="pn-label" htmlFor="defter-sheet-q">Arama</label>
            <div className="defter-sheet-search-row">
              <input
                id="defter-sheet-q"
                type="search"
                value={draftSearch}
                onChange={(e) => setDraftSearch(e.target.value)}
                placeholder="Plaka, çalışan veya not…"
                className="pn-input"
                autoComplete="off"
                enterKeyHint="search"
              />
              <button type="submit" className="pn-btn pn-btn-secondary">Ara</button>
            </div>
            <p className="defter-sheet-hint">Enter veya Ara ile sorgula. Yazarken liste değişmez.</p>
            <p className="pn-label" style={{ marginTop: 14 }}>Hızlı filtre</p>
            <div className="defter-sheet-chips">
              {(Object.keys(FILTER_LABELS) as Filter[]).map((f) => (
                <button key={f} type="button" className={['defter-chip', draftFilter === f && 'is-on'].filter(Boolean).join(' ')} onClick={() => setDraftFilter(f)}>
                  {FILTER_LABELS[f]}
                </button>
              ))}
            </div>
            <div className="defter-sheet-actions">
              <button type="button" className="pn-btn pn-btn-ghost" onClick={clearSearchSheet}>Temizle</button>
              <button type="submit" className="pn-btn pn-btn-primary">Uygula</button>
            </div>
          </form>
        </AdminBottomSheet>
      )}

      {sheetTools && (
        <AdminBottomSheet title="Araçlar" onClose={() => setSheetTools(false)} maxHeight="min(92vh, 720px)">
          <div className="defter-tools-list">
            <Link href="/admin/defter/raporlar" className="defter-tools-list__link" onClick={() => setSheetTools(false)}>Raporlar</Link>
            <Link href={`/admin/defter/hafta?from=${date}`} className="defter-tools-list__link" onClick={() => setSheetTools(false)}>Haftalık</Link>
            <Link href="/admin/defter/arsiv" className="defter-tools-list__link" onClick={() => setSheetTools(false)}>Arşiv</Link>
            <Link href={`/admin/defter/seri?date=${date}`} className="defter-tools-list__link" onClick={() => setSheetTools(false)}>
              Seri giriş · Klavye / Mobil
            </Link>
            <Link href="/admin/defter/seri?date=2026-01-01" className="defter-tools-list__link" onClick={() => setSheetTools(false)}>
              1 Ocak 2026&apos;dan başla
            </Link>
            {!isToday && (
              <button type="button" className="defter-tools-list__link" onClick={() => { updateUrl({ date: todayKeyTR() }); setSheetTools(false) }}>
                Bugüne dön
              </button>
            )}
          </div>
          <p className="pn-label" style={{ marginTop: 18 }}>Dışa aktar</p>
          <ExcelPanel key={date} date={date} />
          <a href={`/api/admin/defter/export?from=${date}&to=${date}`} className="pn-btn pn-btn-secondary defter-tools-csv" download>
            CSV indir
          </a>
        </AdminBottomSheet>
      )}

      {modalOpen && (
        <LedgerEntryModal
          date={date}
          employees={employees}
          initial={editingEntry}
          onClose={() => { setModalOpen(false); setEditingEntry(null) }}
          onSaved={(opts) => {
            router.refresh()
            if (opts?.again) {
              setEditingEntry(null)
              return
            }
            setModalOpen(false)
            setEditingEntry(null)
          }}
        />
      )}

      {plateDrawer && (
        <PlateHistoryDrawer
          plate={plateDrawer}
          onClose={() => setPlateDrawer(null)}
        />
      )}
    </div>
  )
}

function ButtonMenu({ className, children }: { className?: string; children: React.ReactNode }) {
  return <div className={className}>{children}</div>
}

function SearchIcon() {
  return (
    <svg width={16} height={16} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.7} aria-hidden>
      <circle cx="11" cy="11" r="7" />
      <path d="M20 20l-3.5-3.5" />
    </svg>
  )
}

function ledgerGuideDue(entry: LedgerEntry): boolean {
  return entry.has_guide && Number(entry.guide_commission ?? 0) > 0
}

function isLedgerFullyPaid(entry: LedgerEntry): boolean {
  if (!entry.customer_paid) return false
  if (ledgerGuideDue(entry) && !entry.guide_paid) return false
  return true
}

function DefterMobileCard({
  entry,
  index,
  crossDateSearch,
  onPlateHistory,
  onGoToDate,
  onTogglePayment,
  onEdit,
  onDelete,
}: {
  entry: LedgerEntry
  index: number
  crossDateSearch: boolean
  onPlateHistory: () => void
  onGoToDate: () => void
  onTogglePayment: (entry: LedgerEntry, field: 'customer_paid' | 'guide_paid') => void
  onEdit: () => void
  onDelete: () => void
}) {
  const ok = isLedgerFullyPaid(entry)
  const showGuidePay = entry.has_guide && ledgerGuideDue(entry)
  const amountSplit = ledgerNetCommissionSubline(entry)

  return (
    <article className={['defter-card-c', ok ? 'is-ok' : 'is-warn'].join(' ')}>
      <div className="defter-card-c__head">
        <div className="defter-card-c__plate-block">
          <div className="defter-card-c__plate-line">
            <button type="button" className="defter-plate-chip defter-card-c__plate-chip" onClick={onPlateHistory} title="Plaka geçmişi">
              <i className="defter-plate-tr">TR</i>
              <b className="defter-plate-num">{formatPlateForDisplay(entry.plate)}</b>
            </button>
            <span className="defter-card-c__seq">#{String(index + 1).padStart(3, '0')}</span>
          </div>
          {crossDateSearch && (
            <button type="button" className="defter-card-c__date" onClick={onGoToDate}>
              {formatEntryDateShort(entry.entry_date)}
            </button>
          )}
        </div>
        <div className="defter-card-c__amount-col">
          <span className="defter-card-c__amount pn-mono">{formatPrice(Number(entry.sale_amount))}</span>
          {amountSplit ? (
            <span className="defter-card-c__amount-split pn-mono" title="Bize kalan / komisyon">
              {amountSplit}
            </span>
          ) : null}
        </div>
      </div>

      <p className="defter-card-c__employee">
        {entry.employee_name ? entry.employee_name : 'çalışan yok'}
        {entry.notes ? <span className="defter-card-c__note-inline"> · {entry.notes}</span> : null}
      </p>

      <div className="defter-card-c__tags-row">
        <span className={['defter-card-c__pay-method', entry.payment_method === 'card' ? 'is-card' : 'is-cash'].join(' ')}>
          <LedgerPaymentMethodIcon method={entry.payment_method} />
          {entry.payment_method === 'card' ? 'Kart' : 'Nakit'}
        </span>
        <button
          type="button"
          className={['defter-card-c__pay-pill', entry.customer_paid ? 'is-paid' : 'is-unpaid'].join(' ')}
          onClick={() => onTogglePayment(entry, 'customer_paid')}
        >
          {entry.customer_paid ? '✓ Müşteri' : '○ Müşteri'}
        </button>
        {showGuidePay && (
          <button
            type="button"
            className={['defter-card-c__pay-pill', entry.guide_paid ? 'is-paid' : 'is-unpaid'].join(' ')}
            onClick={() => onTogglePayment(entry, 'guide_paid')}
          >
            {entry.guide_paid ? '✓ Rehber' : '○ Rehber'}
          </button>
        )}
        <div className="defter-card-c__actions">
          <button type="button" className="defter-card-c__edit" onClick={onEdit}>Düzenle</button>
          <button type="button" className="defter-card-c__del" onClick={onDelete} aria-label="Sil">×</button>
        </div>
      </div>
    </article>
  )
}

function LedgerPaymentMethodIcon({ method }: { method: 'cash' | 'card' }) {
  const size = 14
  const common = {
    width: size,
    height: size,
    viewBox: '0 0 24 24',
    fill: 'none',
    stroke: 'currentColor',
    strokeWidth: 1.75,
    strokeLinecap: 'round' as const,
    strokeLinejoin: 'round' as const,
    'aria-hidden': true,
    style: { flexShrink: 0 },
  }
  if (method === 'card') {
    return (
      <svg {...common}>
        <rect x="2" y="5" width="20" height="14" rx="2" />
        <path d="M2 10h20" />
      </svg>
    )
  }
  return (
    <svg {...common}>
      <rect x="2" y="6" width="20" height="12" rx="2" />
      <circle cx="12" cy="12" r="2.25" />
      <path d="M6 10h.01M18 14h.01" />
    </svg>
  )
}

function FilterChip({ label, active, onClick }: { label: string; active: boolean; onClick: () => void }) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={['defter-chip', active && 'is-on'].filter(Boolean).join(' ')}
    >
      {label}
    </button>
  )
}