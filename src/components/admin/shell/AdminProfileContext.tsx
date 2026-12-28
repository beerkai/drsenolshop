'use client'

import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react'
import {
  defaultAdminProfile,
  localProfileKey,
  parseAdminProfile,
  type AdminProfilePrefs,
} from '@/lib/admin-profile'

interface ProfileContextValue {
  email: string
  role: 'owner' | 'staff'
  profile: AdminProfilePrefs
  saveProfile: (next: AdminProfilePrefs) => Promise<void>
  openCustomizer: () => void
  closeCustomizer: () => void
  customizerOpen: boolean
}

const Ctx = createContext<ProfileContextValue | null>(null)

export function useAdminProfile() {
  const ctx = useContext(Ctx)
  if (!ctx) throw new Error('useAdminProfile must be inside AdminProfileProvider')
  return ctx
}

export function AdminProfileProvider({
  email,
  fullName,
  role,
  initialProfile,
  children,
}: {
  email: string
  fullName: string | null
  role: 'owner' | 'staff'
  initialProfile: AdminProfilePrefs
  children: React.ReactNode
}) {
  const fallback = useMemo(() => defaultAdminProfile(fullName, email), [fullName, email])
  const [profile, setProfile] = useState<AdminProfilePrefs>(initialProfile)
  const [customizerOpen, setCustomizerOpen] = useState(false)

  useEffect(() => {
    try {
      const raw = window.localStorage.getItem(localProfileKey(email))
      if (raw) setProfile(parseAdminProfile(JSON.parse(raw), fallback))
    } catch {
      /* ignore */
    }
    void fetch('/api/admin/profile', { credentials: 'include', cache: 'no-store' })
      .then((res) => res.json())
      .then((json: { ok?: boolean; profile?: unknown }) => {
        if (json?.ok && json.profile) {
          setProfile(parseAdminProfile(json.profile, fallback))
        }
      })
      .catch(() => {
        /* yerel kopya yeterli */
      })
  }, [email, fallback])

  const saveProfile = useCallback(async (next: AdminProfilePrefs) => {
    const parsed = parseAdminProfile(next, fallback)
    setProfile(parsed)
    try {
      window.localStorage.setItem(localProfileKey(email), JSON.stringify(parsed))
    } catch {
      /* ignore */
    }
    window.dispatchEvent(new CustomEvent('drs-admin-profile', { detail: parsed }))
    try {
      await fetch('/api/admin/profile', {
        method: 'PATCH',
        credentials: 'include',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(parsed),
      })
    } catch {
      /* yerel kayıt duruyor */
    }
  }, [email, fallback])

  const value = useMemo<ProfileContextValue>(() => ({
    email,
    role,
    profile,
    saveProfile,
    openCustomizer: () => setCustomizerOpen(true),
    closeCustomizer: () => setCustomizerOpen(false),
    customizerOpen,
  }), [email, role, profile, saveProfile, customizerOpen])

  return <Ctx.Provider value={value}>{children}</Ctx.Provider>
}
