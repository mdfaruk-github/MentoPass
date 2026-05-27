'use client'

import { useState } from 'react'
import { usePathname } from 'next/navigation'
import OrganizerSidebar from '@/components/organizer/layout/OrganizerSidebar'
import OrganizerHeader from '@/components/organizer/layout/OrganizerHeader'

const PAGE_TITLES: Record<string, string> = {
  '/organizer/dashboard':          'Dashboard',
  '/organizer/dashboard/events':   'My Events',
  '/organizer/dashboard/payouts':  'Payouts',
  '/organizer/dashboard/profile':  'Profile',
}

export default function OrganizerDashboardLayout({ children }: { children: React.ReactNode }) {
  const [sidebarOpen, setSidebarOpen] = useState(false)
  const pathname = usePathname()
  const title    = PAGE_TITLES[pathname] ?? 'Organizer Panel'

  return (
    <div className="flex h-screen overflow-hidden bg-(--color-surface)">
      <OrganizerSidebar
        isOpen={sidebarOpen}
        onClose={() => setSidebarOpen(false)}
      />

      <div className="flex flex-1 flex-col overflow-hidden">
        <OrganizerHeader
          title={title}
          onMenuClick={() => setSidebarOpen(true)}
        />

        <main className="flex-1 overflow-y-auto p-4 sm:p-6">
          {children}
        </main>
      </div>
    </div>
  )
}
