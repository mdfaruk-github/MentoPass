'use client'

import { useState } from 'react'
import { usePathname } from 'next/navigation'
import AdminSidebar from '@/components/admin/layout/AdminSidebar'
import AdminHeader from '@/components/admin/layout/AdminHeader'

const PAGE_TITLES: Record<string, string> = {
  '/admin/dashboard':             'Dashboard',
  '/admin/dashboard/organizers':  'Organizers',
  '/admin/dashboard/events':      'Events',
  '/admin/dashboard/categories':  'Categories',
  '/admin/dashboard/commission':  'Commission',
  '/admin/dashboard/payouts':     'Payouts',
  '/admin/dashboard/contacts':    'Contacts',
}

export default function AdminDashboardLayout({ children }: { children: React.ReactNode }) {
  const [sidebarOpen, setSidebarOpen] = useState(false)
  const pathname = usePathname()
  const title    = PAGE_TITLES[pathname] ?? 'Admin'

  return (
    <div className="flex h-screen overflow-hidden bg-(--color-surface)">
      <AdminSidebar
        isOpen={sidebarOpen}
        onClose={() => setSidebarOpen(false)}
      />

      <div className="flex flex-1 flex-col overflow-hidden">
        <AdminHeader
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
