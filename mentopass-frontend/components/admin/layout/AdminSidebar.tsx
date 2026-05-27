'use client'

import { useState } from 'react'
import Link from 'next/link'
import { usePathname } from 'next/navigation'
import {
  LayoutDashboard,
  Users,
  CalendarDays,
  Tag,
  Percent,
  Wallet,
  MessageSquare,
  ImagePlay,
  Settings,
  LogOut,
  X,
  ChevronRight,
} from 'lucide-react'
import adminApi from '@/lib/admin-api'

const NAV_ITEMS = [
  { label: 'Dashboard',   href: '/admin/dashboard',             icon: LayoutDashboard },
  { label: 'Organizers',  href: '/admin/dashboard/organizers',  icon: Users },
  { label: 'Events',      href: '/admin/dashboard/events',      icon: CalendarDays },
  { label: 'Categories',  href: '/admin/dashboard/categories',  icon: Tag },
  { label: 'Commission',  href: '/admin/dashboard/commission',  icon: Percent },
  { label: 'Payouts',       href: '/admin/dashboard/payouts',        icon: Wallet },
  { label: 'Contacts',    href: '/admin/dashboard/contacts',       icon: MessageSquare },
  { label: 'Hero Slides', href: '/admin/dashboard/hero-slides',    icon: ImagePlay },
  { label: 'Settings',    href: '/admin/dashboard/site-settings',  icon: Settings },
]

interface AdminSidebarProps {
  isOpen:    boolean
  onClose:   () => void
}

export default function AdminSidebar({ isOpen, onClose }: AdminSidebarProps) {
  const pathname             = usePathname()
  const [loggingOut, setLoggingOut] = useState(false)

  const handleLogout = async () => {
    setLoggingOut(true)
    try {
      await adminApi.post('/admin/logout')
    } catch {
      // token already expired — proceed anyway
    }
    await fetch('/api/auth/clear-token', {
      method:  'POST',
      headers: { 'Content-Type': 'application/json' },
      body:    JSON.stringify({ guard: 'admin' }),
    })
    window.location.href = '/admin/login'
  }

  const isActive = (href: string) =>
    href === '/admin/dashboard'
      ? pathname === '/admin/dashboard'
      : pathname.startsWith(href)

  return (
    <>
      {/* Mobile overlay */}
      {isOpen && (
        <div
          className="fixed inset-0 z-20 bg-black/40 lg:hidden"
          onClick={onClose}
        />
      )}

      {/* Sidebar panel */}
      <aside
        className={[
          'fixed inset-y-0 left-0 z-30 flex w-64 flex-col bg-(--color-dark) text-white',
          'transition-transform duration-200',
          isOpen ? 'translate-x-0' : '-translate-x-full',
          'lg:translate-x-0 lg:static lg:z-auto',
        ].join(' ')}
      >
        {/* Logo area */}
        <div className="flex items-center justify-between px-6 py-5 border-b border-white/10">
          <span className="text-xl font-bold tracking-tight text-(--color-primary)">
            MentoPass
          </span>
          <button
            onClick={onClose}
            className="lg:hidden p-1 rounded hover:bg-white/10"
            aria-label="Close sidebar"
          >
            <X size={18} />
          </button>
        </div>

        {/* Nav */}
        <nav className="flex-1 overflow-y-auto px-3 py-4 space-y-1">
          {NAV_ITEMS.map(({ label, href, icon: Icon }) => (
            <Link
              key={href}
              href={href}
              onClick={onClose}
              className={[
                'flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-colors',
                isActive(href)
                  ? 'bg-(--color-primary) text-white'
                  : 'text-white/70 hover:bg-white/10 hover:text-white',
              ].join(' ')}
            >
              <Icon size={18} />
              <span className="flex-1">{label}</span>
              {isActive(href) && <ChevronRight size={14} />}
            </Link>
          ))}
        </nav>

        {/* Logout */}
        <div className="px-3 py-4 border-t border-white/10">
          <button
            onClick={handleLogout}
            disabled={loggingOut}
            className="flex w-full items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium text-white/70 hover:bg-white/10 hover:text-white transition-colors disabled:opacity-50"
          >
            <LogOut size={18} />
            <span>{loggingOut ? 'Signing out…' : 'Sign Out'}</span>
          </button>
        </div>
      </aside>
    </>
  )
}
