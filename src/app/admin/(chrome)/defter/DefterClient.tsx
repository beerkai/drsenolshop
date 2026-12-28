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
import { ExcelPanel } from './ExcelPanel'
import LedgerEntryModal from './LedgerEntryModal'
import PlateHistoryDrawer from './PlateHistoryDrawer'
import { DateField } from '@/components/admin/ui/DateField'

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

const SEARCH_DEBOUNCE_MS = 400

function dateHuman(d: string): string {
  return new Date(d + 'T12:00:00').toLocaleDateString('tr-TR', {
    weekday: 'long',
    day: 'numeric',
    month: 'long',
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
  const [editingEntry, setEditingEntry] = useState<LedgerEntry | null>(null)
  const [entryPatches, setEntryPatches] = useState<Record<string, Partial<LedgerEntry>>>({})
  const searchDebounceRef = useRef<ReturnType<typeof setTimeout> | null>(null)
  const searchSyncedRef = useRef(search)

  const isToday = date === todayKeyTR()

  const displayEntries = useMemo(
    () => entries.map((e) => ({ ...e, ...entryPatches[e.id] })),
    [entries, entryPatches]
  )

  useEffect(() => {
    setEntryPatches({})
  }, [entries])

  useEffect(() => {
    searchSyncedRef.current = search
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

  const flushSearchToUrl = useCallback(
    (q: string) => {
      if (searchDebounceRef.current) {
        clearTimeout(searchDebounceRef.current)
        searchDebounceRef.current = null
      }
      const trimmed = q.trim()
      if (trimmed === (searchSyncedRef.current ?? '').trim()) return
      updateUrl({ q: trimmed })
    },
    [updateUrl]
  )

  useEffect(() => {
    if (searchInput.trim() === (search ?? '').trim()) return
    searchDebounceRef.current = setTimeout(() => flushSearchToUrl(searchInput), SEARCH_DEBOUNCE_MS)
    return () => {
      if (searchDebounceRef.current) clearTimeout(searchDebounceRef.current)
    }
  }, [searchInput, search, flushSearchToUrl])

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

  return (
    <div className="defter-view">
      <header className="defter-header">
        <p className="pn-eyebrow" style={{ marginBottom: '12px' }}>Defter</p>
        <h1 className="pn-display" style={{ fontWeight: 500, lineHeight: 1.1, color: 'var(--ad-fg)', margin: 0 }}>
          {isToday ? <span>Bugün</span> : <span style={{ color: 'var(--ad-fg-muted)' }}>Geçmiş gün</span>}
          <span style={{ color: 'var(--ad-gold-deep)', fontStyle: 'italic', fontWeight: 400, marginLeft: '8px' }}>
            · {dateHuman(date)}
          </span>
        </h1>
      </header>

      <section className="defter-toolbar">
        <div className="defter-toolbar__main">
          <div className="defter-date-strip">
            <button type="button" onClick={() => updateUrl({ date: shiftDateKey(date, -1) })} aria-label="Önceki gün" className="pn-icon-btn">‹</button>
            <DateField
              size="sm"
              value={date}
              onChange={(next) => updateUrl({ date: next })}
              aria-label="Görüntülenen gün"
            />
            <button type="button" onClick={() => updateUrl({ date: shiftDateKey(date, +1) })} aria-label="Sonraki gün" className="pn-icon-btn">›</button>
            {!isToday && (
              <button
                type="button"
                onClick={() => updateUrl({ date: todayKeyTR() })}
                className="defter-back-today pn-btn pn-btn-secondary pn-btn-sm"
              >
                Bugüne dön
              </button>
            )}
          </div>
          <div className="defter-actions">
            <div className="defter-actions__secondary">
              <Link href="/admin/defter/raporlar" className="pn-btn pn-btn-secondary pn-btn-sm">
                Raporlar
              </Link>
              <Link href={`/admin/defter/hafta?from=${date}`} className="pn-btn pn-btn-secondary pn-btn-sm">
                Haftalık
              </Link>
              <Link href="/admin/defter/arsiv" className="pn-btn pn-btn-secondary pn-btn-sm">
                Arşiv
              </Link>
              <a
                href={`/api/admin/defter/export?from=${date}&to=${date}`}
                className="pn-btn pn-btn-secondary pn-btn-sm"
                download
                title="Bugünün defterini CSV olarak indir"
              >
                CSV
              </a>
            </div>
            <button
              type="button"
              onClick={() => { setEditingEntry(null); setModalOpen(true) }}
              className="defter-actions__primary pn-btn pn-btn-primary"
            >
              + Kayıt Ekle <span className="pn-kbd">N</span>
            </button>
          </div>
        </div>
        <div className="defter-toolbar__seri">
          <Link href={`/admin/defter/seri?date=${date}`} className="pn-btn pn-btn-primary pn-btn-sm">
            Seri giriş · Klavye / Mobil
          </Link>
          <Link href="/admin/defter/seri?date=2026-01-01" className="pn-btn pn-btn-secondary pn-btn-sm">
            1 Ocak 2026’dan başla
          </Link>
        </div>
      </section>

      <details className="defter-excel-fold">
        <summary>Excel indir</summary>
        <ExcelPanel key={date} date={date} />
      </details>

      <p className="defter-summary-line">
        {crossDateSearch && (
          <>
            <span className="defter-cross-date-hint">Arama · bugüne kadar tüm günler</span>
            {' · '}
          </>
        )}
        {summary.entryCount} kayıt · tahsil {formatPrice(summary.totalSale - summary.receivable)}
        {' · '}
        alacak {formatPrice(summary.receivable)}
        {' · '}
        rehber borcu {formatPrice(summary.payable)}
        {isPending && <span className="defter-loading-hint"> · güncelleniyor…</span>}
      </p>

      <div className="defter-metrics defter-metrics--compact" style={{ marginBottom: '16px' }}>

        <Metric label="Kayıt" value={String(summary.entryCount)} />
        <Metric
          label="Toplam Ciro"
          gold
          value={
            summary.guideCommissionTotal > 0 ? (
              <span style={{ display: 'inline-flex', alignItems: 'baseline', gap: '8px', flexWrap: 'wrap' }}>
                <span>{formatPrice(summary.totalSale)}</span>
                <span style={{ fontSize: '14px', color: 'var(--ad-fg-faint)' }}>/</span>
                <span style={{ color: 'var(--ad-fg)', fontSize: '20px' }}>
                  {formatPrice(summary.totalSale - summary.guideCommissionTotal)}
                </span>
                <span className="pn-mono" style={{ fontSize: '9.5px', color: 'var(--ad-fg-faint)', letterSpacing: '0.18em', textTransform: 'uppercase', alignSelf: 'center' }}>
                  net
                </span>
              </span>
            ) : (
              formatPrice(summary.totalSale)
            )
          }
          hint={summary.guideCommissionTotal > 0 ? `−${formatPrice(summary.guideCommissionTotal)} rehber komisyonu` : undefined}
        />
        <Metric
          label="Kart / Nakit"
          value={
            <span style={{ display: 'inline-flex', alignItems: 'baseline', gap: '8px' }}>
              <span style={{ color: 'var(--ad-info)' }}>{formatPrice(summary.cardSale)}</span>
              <span style={{ color: 'var(--ad-fg-faint)', fontSize: '14px' }}>/</span>
              <span style={{ color: 'var(--ad-success)' }}>{formatPrice(summary.cashSale)}</span>
            </span>
          }
          small
        />
        <Metric
          label="Ödenmemiş"
          value={
            <span style={{ display: 'inline-flex', alignItems: 'baseline', gap: '12px', fontSize: '20px' }}>
              <span style={{ color: summary.unpaidCustomers > 0 ? 'var(--ad-warning)' : 'var(--ad-fg)' }}>
                {summary.unpaidCustomers} <span style={{ fontSize: '11px', color: 'var(--ad-fg-faint)', fontFamily: 'var(--font-jetbrains), monospace', letterSpacing: '0.1em' }}>müşteri</span>
              </span>
              <span style={{ color: summary.unpaidGuides > 0 ? 'var(--ad-warning)' : 'var(--ad-fg)' }}>
                {summary.unpaidGuides} <span style={{ fontSize: '11px', color: 'var(--ad-fg-faint)', fontFamily: 'var(--font-jetbrains), monospace', letterSpacing: '0.1em' }}>rehber</span>
              </span>
            </span>
          }
          small
        />
      </div>

      <div className="defter-filters">
        <FilterChip label="Tümü" active={filter === 'all'} onClick={() => updateUrl({ filter: 'all' })} />
        <FilterChip label="Ödenmemiş Müşteri" active={filter === 'unpaid-customer'} onClick={() => updateUrl({ filter: 'unpaid-customer' })} />
        <FilterChip label="Ödenmemiş Rehber" active={filter === 'unpaid-guide'} onClick={() => updateUrl({ filter: 'unpaid-guide' })} />
        <FilterChip label="Kart" active={filter === 'card'} onClick={() => updateUrl({ filter: 'card' })} />
        <FilterChip label="Nakit" active={filter === 'cash'} onClick={() => updateUrl({ filter: 'cash' })} />

        <form onSubmit={handleSearchSubmit} className="defter-filters__search">
          <input
            type="search"
            value={searchInput}
            onChange={(e) => setSearchInput(e.target.value)}
            placeholder="Plaka, çalışan veya not ara…"
            className="pn-input"
            style={{ flex: 1, fontSize: '12px', padding: '8px 12px', minHeight: '40px' }}
            aria-label="Plaka, çalışan veya not ara"
            autoComplete="off"
            enterKeyHint="search"
          />
          {(searchInput || search) && (
            <button type="button" onClick={clearSearch} className="pn-btn pn-btn-ghost pn-btn-sm" style={{ minHeight: '40px' }}>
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
                      className="pn-mono"
                      style={{
                        background: 'transparent',
                        border: '1px solid var(--ad-line)',
                        padding: '3px 8px',
                        color: 'var(--ad-fg)',
                        fontSize: '12px',
                        letterSpacing: '0.05em',
                        cursor: 'pointer',
                        fontWeight: 500,
                      }}
                      title="Bu plakanın geçmişi"
                    >
                      {formatPlateForDisplay(e.plate)}
                    </button>
                  </td>
                  <td data-label="Çalışan" style={{ color: 'var(--ad-fg)', fontSize: '13px' }}>
                    {e.employee_name ?? <span style={{ color: 'var(--ad-fg-faint)' }}>—</span>}
                  </td>
                  <td data-label="Ödeme">
                    <Badge tone={e.payment_method === 'card' ? 'info' : 'success'} bracketed>
                      {e.payment_method === 'card' ? 'Kart' : 'Nakit'}
                    </Badge>
                  </td>
                  <td className="is-right" data-label="Satış">
                    <span className="pn-display" style={{ fontSize: '16px', fontWeight: 500, color: 'var(--ad-fg)' }}>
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
                        style={{
                          display: 'inline-flex',
                          alignItems: 'center',
                          gap: '6px',
                          fontFamily: 'var(--font-jetbrains), monospace',
                          fontSize: '10px',
                          letterSpacing: '0.05em',
                          color: e.customer_paid ? 'var(--ad-success)' : 'var(--ad-warning)',
                          background: 'transparent',
                          border: 'none',
                          padding: 0,
                          cursor: 'pointer',
                          textAlign: 'left',
                        }}
                      >
                        {e.customer_paid ? '✓' : '○'} Müşteri
                      </button>
                      {e.has_guide && (
                        <button
                          type="button"
                          onClick={() => handleTogglePayment(e, 'guide_paid')}
                          title="Rehbere ödendi mi?"
                          style={{
                            display: 'inline-flex',
                            alignItems: 'center',
                            gap: '6px',
                            fontFamily: 'var(--font-jetbrains), monospace',
                            fontSize: '10px',
                            letterSpacing: '0.05em',
                            color: e.guide_paid ? 'var(--ad-success)' : 'var(--ad-warning)',
                            background: 'transparent',
                            border: 'none',
                            padding: 0,
                            cursor: 'pointer',
                            textAlign: 'left',
                          }}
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
      <p className="pn-mono" style={{ marginTop: '16px', fontSize: '10px', color: 'var(--ad-fg-faint)', letterSpacing: '0.08em' }}>
        {total} kayıt
        <span className="pn-shortcut-hint"> · <span className="pn-kbd">N</span> yeni kayıt</span>
        {' '}· plakaya tıklayınca geçmiş açılır
      </p>

      {/* Modal'lar */}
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
          REHBER <strong>{formatPrice(Number(entry.guide_commission))}</strong>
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

function Metric({ label, value, gold, small, hint }: { label: string; value: React.ReactNode; gold?: boolean; small?: boolean; hint?: string }) {
  return (
    <div className="pn-metric">
      <p className="pn-metric-label">{label}</p>
      <p
        className="pn-metric-value"
        style={{
          fontSize: small ? '22px' : undefined,
          color: gold ? 'var(--ad-gold-deep)' : undefined,
          lineHeight: 1.1,
        }}
      >
        {value}
      </p>
      {hint && (
        <p
          className="pn-mono"
          style={{
            margin: '8px 0 0',
            fontSize: '10px',
            letterSpacing: '0.05em',
            color: 'var(--ad-fg-faint)',
          }}
        >
          {hint}
        </p>
      )}
    </div>
  )
}

function FilterChip({ label, active, onClick }: { label: string; active: boolean; onClick: () => void }) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={['pn-btn', 'pn-btn-sm', active ? 'pn-btn-primary' : 'pn-btn-secondary'].join(' ')}
    >
      {label}
    </button>
  )
}
