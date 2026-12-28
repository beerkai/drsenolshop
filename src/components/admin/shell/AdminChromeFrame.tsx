'use client'

import { CommandProvider } from '@/components/admin/command/CommandProvider'
import { Toaster } from '@/components/admin/toast/Toaster'
import { Sidebar } from '@/components/admin/shell/Sidebar'
import { AdminPwa } from '@/components/admin/shell/AdminPwa'
import { MobileBottomNav } from '@/components/admin/shell/MobileBottomNav'
import { MobileHeader } from '@/components/admin/shell/MobileHeader'
import { AdminProfileProvider } from '@/components/admin/shell/AdminProfileContext'
import { ProfileCustomizer } from '@/components/admin/shell/ProfileCustomizer'
import type { AdminProfilePrefs } from '@/lib/admin-profile'

interface AdminChromeFrameProps {
  children: React.ReactNode
  email: string
  fullName: string | null
  role: 'owner' | 'staff'
  pendingOrders: number
  initialProfile: AdminProfilePrefs
}

export function AdminChromeFrame({
  children,
  email,
  fullName,
  role,
  pendingOrders,
  initialProfile,
}: AdminChromeFrameProps) {
  return (
    <AdminProfileProvider
      email={email}
      fullName={fullName}
      role={role}
      initialProfile={initialProfile}
    >
      <Toaster />
      <div className="pn-shell-col">
        <CommandProvider>
          <MobileHeader pendingOrders={pendingOrders} />
          <div className="pn-shell-row">
            <Sidebar pendingOrders={pendingOrders} />
            <main className="pn-shell-main">{children}</main>
          </div>
        </CommandProvider>
        <AdminPwa />
        <MobileBottomNav pendingOrders={pendingOrders} />
        <ProfileCustomizer />
      </div>
    </AdminProfileProvider>
  )
}
