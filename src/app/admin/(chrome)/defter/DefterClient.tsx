'use client'

import { useState, useEffect, useTransition, useRef, useMemo, useCallback } from 'react'
import { useRouter } from 'next/navigation'
import Link from 'next/link'
import { formatPrice } from '@/types'
import { toast } from '@/components/admin/toast/toast'
import { Badge } from '@/components/admin/ui/Badge'
import { todayKeyTR, shiftDateKey } from '@/lib/datetime'
import type { Employee, LedgerEntry, LedgerSummary } from '@/lib/ledger'
import { formatPlateForDisplay } from '@/lib/ledger-input'
import LedgerEntryModal from './LedgerEntryModal'
import { ExcelPanel } from './ExcelPanel'
import PlateHistoryDrawer from './PlateHistoryDrawer'
import { DateField } from '@/components/admin/ui/DateField'
import { AdminBottomSheet } from '@/components/admin/ui/AdminBottomSheet'
import { DefterExportMenu } from './DefterExportMenu'

type Filter = 'all' | 'unpaid-customer' | 'unpaid-guide' | 'cash' | 'card'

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

function formatEntryDateShort(d: string): string {
  return new Date(d + 'T12:00:00').toLocaleDateString('tr-TR', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  })
}

function dateHumanShort(d: string): string {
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
  const [isPending, startTransition] = useTransition()
  const [modalOpen, setModalOpen] = useState(false)
  const [searchInput, setSearchInput] = useState(search)
  const [plateDrawer, setPlateDrawer] = useState<string | null>(null)
  const [searchSheetOpen, setSearchSheetOpen] = useState(false)
  const [toolsSheetOpen, setToolsSheetOpen] = useState(false)
  const [sheetFilter, setSheetFilter] = useState<Filter>(filter)
  const [sheetSearch, setSheetSearch] = useState(search)
  const [editingEntry, setEditingEntry] = useState<LedgerEntry | null>(null)
  const [entryPatches, setEntryPatches] = useState<Record<string, Partial<LedgerEntry>>>({})
  const searchSyncedRef = useRef(search)
  const searchFocusedRef = useRef(false)

  const isToday = date === todayKeyTR()
  const tahsil = summary.totalSale - summary.receivable
  const activeFilterCount = (filter !== 'all' ? 1 : 0) + (search.trim() ? 1 : 0)

  useEffect(() => {
    if (!searchSheetOpen) return
    setSheetFilter(filter)
    setSheetSearch(searchInput)
  }, [searchSheetOpen, filter, searchInput])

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

  const pushDefter = useCallback(
    (qs: string) => {
      startTransition(() => {
        router.push(`/admin/defter${qs ? `?${qs}` : ''}`)
      })
    },
    [router, startTransition]
  )

  // ─── Klavye: N → yeni kayıt
  useEffect(() => {
    function onKey(e: KeyboardEvent) {
      if (e.metaKey || e.ctrlKey || e.altKey) return
      if (e.target instanceof HTMLElement) {
        const tag = e.target.tagName
        if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT' || e.target.isContentEditable) return
      }
      if (e.key === 'n' || e.key === 'N') {
        e.preventDefault()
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

  // Arama yalnızca Enter / Ara — yazarken otomatik veya debounce DB sorgusu yok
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

  function openAddSheet() {
    setEditingEntry(null)
    setModalOpen(true)
  }

  function applySearchSheet() {
    setSearchInput(sheetSearch)
    updateUrl({ filter: sheetFilter, q: sheetSearch })
    setSearchSheetOpen(false)
  }

  function clearSearchSheet() {
    setSheetFilter('all')
    setSheetSearch('')
    setSearchInput('')
    updateUrl({ filter: 'all', q: '' })
    setSearchSheetOpen(false)
  }

  return (
    <div className="pn-page defter-view">
      {/* Mobil — ultra kompakt üst şerit */}
      <section className="defter-mobile-top" aria-label="Gün ve özet">
        <div className="defter-mobile-date-row">
          <button type="button" onClick={() => updateUrl({ date: shiftDateKey(date, -1) })} aria-label="Önceki gün" className="pn-icon-btn defter-mobile-nav-btn">‹</button>
          <DateField
            size="sm"
            value={date}
            onChange={(next) => updateUrl({ date: next })}
            aria-label="Görüntülenen gün"
            className="defter-mobile-date-field"
          />
          <button type="button" onClick={() => updateUrl({ date: shiftDateKey(date, +1) })} aria-label="Sonraki gün" className="pn-icon-btn defter-mobile-nav-btn">›</button>
        </div>
        <p className="defter-mobile-summary pn-mono">
          <span className="defter-mobile-summary__tahsil">{formatPrice(tahsil)}</span>
          <span className="defter-mobile-summary__sep">·</span>
          <span>{summary.entryCount} kayıt</span>
          {summary.receivable > 0 && (
            <>
              <span className="defter-mobile-summary__sep">·</span>
              <span>alacak {formatPrice(summary.receivable)}</span>
            </>
          )}
          {summary.payable > 0 && (
            <>
              <span className="defter-mobile-summary__sep">·</span>
              <span>rehber {formatPrice(summary.payable)}</span>
            </>
          )}
          {isPending && <span className="defter-loading-hint"> · güncelleniyor…</span>}
        </p>
        {activeFilterCount > 0 && (
          <button
            type="button"
            className="defter-active-filter-pill"
            onClick={() => {
              setSheetFilter('all')
              setSheetSearch('')
              setSearchInput('')
              updateUrl({ filter: 'all', q: '' })
            }}
          >
            {[filter !== 'all' ? FILTER_LABELS[filter] : null, search.trim() ? `"${search.trim()}"` : null].filter(Boolean).join(' · ')}
            <span aria-hidden> ×</span>
          </button>
        )}
      </section>

      {/* Masaüstü — V3 entegre sekmeler + araç çubuğu */}
      <header className="defter-desktop-head">
        <div className="defter-desktop-head__left">
          <h1 className="pn-display defter-desktop-title">Defter</h1>
          <nav className="defter-tabs" aria-label="Defter görünümleri">
            <span className="defter-tabs__item is-active">Günlük</span>
            <Link href={`/admin/defter/hafta?from=${date}`} className="defter-tabs__item">Haftalık</Link>
            <Link href="/admin/defter/raporlar" className="defter-tabs__item">Raporlar</Link>
            <Link href="/admin/defter/arsiv" className="defter-tabs__item">Arşiv</Link>
            <Link href={`/admin/defter/seri?date=${date}`} className="defter-tabs__item">Seri Giriş</Link>
          </nav>
        </div>
        <div className="defter-desktop-head__right">
          <div className="defter-date-strip defter-date-strip--desktop">
            <button type="button" onClick={() => updateUrl({ date: shiftDateKey(date, -1) })} aria-label="Önceki gün" className="pn-icon-btn defter-toolbar-icon">‹</button>
            <span className="defter-desktop-date-label pn-display">{dateHumanShort(date)}</span>
            <button type="button" onClick={() => updateUrl({ date: shiftDateKey(date, +1) })} aria-label="Sonraki gün" className="pn-icon-btn defter-toolbar-icon">›</button>
            {!isToday && (
              <button type="button" onClick={() => updateUrl({ date: todayKeyTR() })} className="pn-btn pn-btn-secondary pn-btn-sm defter-toolbar-btn">
                Bugüne dön
              </button>
            )}
          </div>
          <DefterExportMenu date={date} />
          <button type="button" onClick={openAddSheet} className="pn-btn pn-btn-primary defter-toolbar-btn">
            + Kayıt Ekle <span className="pn-kbd">N</span>
          </button>
        </div>
      </header>

      <div className="defter-kpi-row defter-desktop-only" aria-label="Gün özeti">
        <div className="defter-kpi">
          <span className="defter-kpi__label">Tahsil</span>
          <span className="defter-kpi__value pn-mono is-em">{formatPrice(tahsil)}</span>
        </div>
        <div className="defter-kpi">
          <span className="defter-kpi__label">Kayıt</span>
          <span className="defter-kpi__value pn-mono">{summary.entryCount}</span>
        </div>
        <div className="defter-kpi">
          <span className="defter-kpi__label">Alacak</span>
          <span className="defter-kpi__value pn-mono">{formatPrice(summary.receivable)}</span>
        </div>
        <div className="defter-kpi">
          <span className="defter-kpi__label">Rehber borcu</span>
          <span className="defter-kpi__value pn-mono">{formatPrice(summary.payable)}</span>
        </div>
      </div>

      {crossDateSearch && (
        <p className="defter-cross-hint defter-desktop-only">
          <span className="defter-cross-date-hint">Arama · bugüne kadar tüm günler</span>
        </p>
      )}

      <div className="defter-filters defter-desktop-only defter-filters--row">
        <FilterChip label="Tümü" active={filter === 'all'} onClick={() => updateUrl({ filter: 'all' })} />
        <FilterChip label="Ödenmemiş Müşteri" active={filter === 'unpaid-customer'} onClick={() => updateUrl({ filter: 'unpaid-customer' })} />
        <FilterChip label="Ödenmemiş Rehber" active={filter === 'unpaid-guide'} onClick={() => updateUrl({ filter: 'unpaid-guide' })} />
        <FilterChip label="Nakit" active={filter === 'cash'} onClick={() => updateUrl({ filter: 'cash' })} />
        <FilterChip label="Kart" active={filter === 'card'} onClick={() => updateUrl({ filter: 'card' })} />

        <form onSubmit={handleSearchSubmit} className="defter-filters__search" role="search">
          <input
            type="search"
            value={searchInput}
            onChange={(e) => setSearchInput(e.target.value)}
            onFocus={() => {
              searchFocusedRef.current = true
            }}
            onBlur={() => {
              searchFocusedRef.current = false
            }}
            placeholder="Plaka, çalışan veya not ara… (Enter)"
            className="pn-input defter-filters__search-input defter-toolbar-input"
            aria-label="Plaka, çalışan veya not ara"
            autoComplete="off"
            enterKeyHint="search"
          />
          <button type="submit" className="pn-btn pn-btn-secondary defter-toolbar-btn">
            Ara
          </button>
          <span className="defter-search-hint"><span className="pn-kbd">Enter</span> ile ara</span>
          {(searchInput || search) && (
            <button type="button" onClick={clearSearch} className="pn-btn pn-btn-ghost defter-toolbar-btn">
              Temizle
            </button>
          )}
        </form>
      </div>

      {/* Liste */}
      <div className={['defter-list-shell', isPending ? 'is-pending' : ''].filter(Boolean).join(' ')} aria-busy={isPending}>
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
                  + Kayıt Ekle ile yeni satış girebilirsin
                  <span className="pn-shortcut-hint"> (kısayol: <span className="pn-kbd">N</span>)</span>.
                </>
              )}
          </p>
        </div>
      ) : (
      <>
        {/* MOBILE — Seçenek C kartlar (767px altı) */}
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

        {/* DESKTOP — orijinal tablo (640px üstü görünür) */}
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
                    <Badge tone={e.payment_method === 'card' ? 'info' : 'success'}>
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
      {/* Alt bilgi */}
      <p className="pn-mono defter-footnote defter-desktop-only" style={{ marginTop: '16px', fontSize: '12px', color: 'var(--ad-fg-faint)' }}>
        {total} kayıt
        <span className="pn-shortcut-hint"> · <span className="pn-kbd">N</span> yeni kayıt</span>
        {' '}· plakaya tıklayınca geçmiş açılır
      </p>

      <div className="defter-mobile-action-bar" aria-label="Defter eylemleri">
        <button type="button" className="pn-btn pn-btn-secondary defter-mobile-action-bar__search" onClick={() => setSearchSheetOpen(true)}>
          <span aria-hidden>🔍</span>
          Ara &amp; Filtrele
          {activeFilterCount > 0 && <span className="defter-filter-badge">{activeFilterCount}</span>}
        </button>
        <button type="button" className="pn-btn pn-btn-secondary defter-mobile-action-bar__menu" aria-label="Araçlar" onClick={() => setToolsSheetOpen(true)}>
          ⋯
        </button>
        <button type="button" className="pn-btn pn-btn-primary defter-mobile-action-bar__add" onClick={openAddSheet}>
          + Ekle
        </button>
      </div>

      <AdminBottomSheet
        open={searchSheetOpen}
        onClose={() => setSearchSheetOpen(false)}
        title="Ara & Filtrele"
        footer={
          <div className="defter-sheet-actions">
            <button type="button" className="pn-btn pn-btn-secondary" onClick={clearSearchSheet}>
              Temizle
            </button>
            <button type="button" className="pn-btn pn-btn-primary" onClick={applySearchSheet}>
              Uygula
            </button>
          </div>
        }
      >
        <form
          className="defter-sheet-search"
          onSubmit={(e) => {
            e.preventDefault()
            applySearchSheet()
          }}
        >
          <input
            type="search"
            value={sheetSearch}
            onChange={(e) => setSheetSearch(e.target.value)}
            placeholder="Plaka, çalışan veya not ara…"
            className="pn-input"
            autoComplete="off"
            enterKeyHint="search"
          />
          <button type="submit" className="pn-btn pn-btn-secondary">
            Ara
          </button>
        </form>
        <p className="pn-label" style={{ marginTop: '14px' }}>Hızlı filtre</p>
        <div className="defter-sheet-chips">
          {(Object.keys(FILTER_LABELS) as Filter[]).map((f) => (
            <button
              key={f}
              type="button"
              className={['defter-sheet-chip', sheetFilter === f ? 'is-on' : ''].filter(Boolean).join(' ')}
              onClick={() => setSheetFilter(f)}
            >
              {FILTER_LABELS[f]}
            </button>
          ))}
        </div>
      </AdminBottomSheet>

      <AdminBottomSheet open={toolsSheetOpen} onClose={() => setToolsSheetOpen(false)} title="Araçlar">
        <div className="defter-tools-list">
          <Link href="/admin/defter/raporlar" className="defter-tools-link" onClick={() => setToolsSheetOpen(false)}>Raporlar</Link>
          <Link href={`/admin/defter/hafta?from=${date}`} className="defter-tools-link" onClick={() => setToolsSheetOpen(false)}>Haftalık</Link>
          <Link href="/admin/defter/arsiv" className="defter-tools-link" onClick={() => setToolsSheetOpen(false)}>Arşiv</Link>
          <Link href={`/admin/defter/seri?date=${date}`} className="defter-tools-link" onClick={() => setToolsSheetOpen(false)}>Seri giriş · Klavye / Mobil</Link>
          <Link href="/admin/defter/seri?date=2026-01-01" className="defter-tools-link" onClick={() => setToolsSheetOpen(false)}>1 Ocak 2026&apos;dan başla</Link>
          <details className="defter-tools-excel">
            <summary>Excel indir</summary>
            <ExcelPanel key={date} date={date} />
          </details>
          <a
            href={`/api/admin/defter/export?from=${date}&to=${date}`}
            className="defter-tools-link"
            download
            onClick={() => setToolsSheetOpen(false)}
          >
            CSV indir
          </a>
        </div>
      </AdminBottomSheet>

      {/* Modal'lar */}
      {modalOpen && (
        <LedgerEntryModal
          date={date}
          employees={employees}
          initial={editingEntry}
          presentation="sheet"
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

function ledgerGuideDue(entry: LedgerEntry): boolean {
  return entry.has_guide && Number(entry.guide_commission ?? 0) > 0
}

function isLedgerFullyPaid(entry: LedgerEntry): boolean {
  if (!entry.customer_paid) return false
  if (ledgerGuideDue(entry) && !entry.guide_paid) return false
  return true
}

function ledgerStatusLabel(entry: LedgerEntry): string {
  if (isLedgerFullyPaid(entry)) return 'Tamamı ödendi'
  if (!entry.customer_paid) return 'Müşteri ödemesi eksik'
  return 'Rehber ödemesi eksik'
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

  return (
    <article className={['defter-card-c', ok ? 'is-ok' : 'is-warn'].join(' ')}>
      <div className="defter-card-c__head">
        <div className="defter-card-c__plate-block">
          <div className="defter-card-c__plate-line">
            <button type="button" className="defter-card-c__plate" onClick={onPlateHistory} title="Plaka geçmişi">
              {formatPlateForDisplay(entry.plate)}
            </button>
            <span className="defter-card-c__seq">#{String(index + 1).padStart(2, '0')}</span>
          </div>
          {crossDateSearch && (
            <button type="button" className="defter-card-c__date" onClick={onGoToDate}>
              {formatEntryDateShort(entry.entry_date)}
            </button>
          )}
        </div>
        <span className="defter-card-c__status-pill">{ledgerStatusLabel(entry)}</span>
      </div>

      <div className="defter-card-c__amount-row">
        <span className="defter-card-c__amount">{formatPrice(Number(entry.sale_amount))}</span>
        <span
          className={[
            'defter-card-c__pay-method',
            entry.payment_method === 'card' ? 'is-card' : 'is-cash',
          ].join(' ')}
        >
          {entry.payment_method === 'card' ? 'Kart' : 'Nakit'}
        </span>
      </div>

      <p className="defter-card-c__employee">
        {entry.employee_name ? `Çalışan: ${entry.employee_name}` : 'çalışan yok'}
      </p>

      {entry.has_guide && entry.guide_commission != null && (
        <p className="defter-card-c__guide">
          Rehber <strong>{formatPrice(Number(entry.guide_commission))}</strong>
        </p>
      )}

      {entry.notes && (
        <p className="defter-card-c__note" title={entry.notes}>
          &ldquo;{entry.notes}&rdquo;
        </p>
      )}

      <div className={['defter-card-c__pay-row', showGuidePay ? '' : 'is-single'].filter(Boolean).join(' ')}>
        <button
          type="button"
          className={['defter-card-c__pay-btn', entry.customer_paid ? 'is-paid' : 'is-unpaid'].join(' ')}
          onClick={() => onTogglePayment(entry, 'customer_paid')}
        >
          {entry.customer_paid ? '✓ Müşteri ödedi' : '○ Müşteri ödenmedi'}
        </button>
        {showGuidePay && (
          <button
            type="button"
            className={['defter-card-c__pay-btn', entry.guide_paid ? 'is-paid' : 'is-unpaid'].join(' ')}
            onClick={() => onTogglePayment(entry, 'guide_paid')}
          >
            {entry.guide_paid ? '✓ Rehber ödedi' : '○ Rehber ödenmedi'}
          </button>
        )}
      </div>

      <div className="defter-card-c__foot">
        <button type="button" className="defter-card-c__history" onClick={onPlateHistory}>
          Plaka geçmişi ›
        </button>
        <div className="defter-card-c__actions">
          <button type="button" className="defter-card-c__edit" onClick={onEdit}>
            Düzenle
          </button>
          <button type="button" className="defter-card-c__del" onClick={onDelete} aria-label="Sil" title="Sil">
            ×
          </button>
        </div>
      </div>
    </article>
  )
}

function FilterChip({ label, active, onClick }: { label: string; active: boolean; onClick: () => void }) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={['defter-chip', 'defter-toolbar-btn', active && 'is-on'].filter(Boolean).join(' ')}
    >
      {label}
    </button>
  )
}
