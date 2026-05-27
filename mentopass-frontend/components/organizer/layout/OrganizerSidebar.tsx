'use client'

import { useState } from 'react'
import Link from 'next/link'
import { usePathname } from 'next/navigation'
import {
  LayoutDashboard,
  CalendarDays,
  Wallet,
  UserCircle,
  LogOut,
  X,
} from 'lucide-react'
import { Button } from '@/components/ui/button'
import { ScrollArea } from '@/components/ui/scroll-area'
import { Separator } from '@/components/ui/separator'
import { Sheet, SheetContent } from '@/components/ui/sheet'
import { cn } from '@/lib/utils'
import organizerApi from '@/lib/organizer-api'

const NAV_ITEMS = [
  { label: 'Dashboard', href: '/organizer/dashboard',         icon: LayoutDashboard },
  { label: 'My Events', href: '/organizer/dashboard/events',  icon: CalendarDays },
  { label: 'Payouts',   href: '/organizer/dashboard/payouts', icon: Wallet },
  { label: 'Profile',   href: '/organizer/dashboard/profile', icon: UserCircle },
]

interface OrganizerSidebarProps {
  isOpen:  boolean
  onClose: () => void
}

function SidebarContent({ onClose }: { onClose: () => void }) {
  const pathname                    = usePathname()
  const [loggingOut, setLoggingOut] = useState(false)

  const handleLogout = async () => {
    setLoggingOut(true)
    try { await organizerApi.post('/organizer/logout') } catch { /* expired token */ }
    await fetch('/api/auth/clear-token', {
      method:  'POST',
      headers: { 'Content-Type': 'application/json' },
      body:    JSON.stringify({ guard: 'organizer' }),
    })
    window.location.href = '/organizer/login'
  }

  const isActive = (href: string) =>
    href === '/organizer/dashboard'
      ? pathname === '/organizer/dashboard'
      : pathname.startsWith(href)

  return (
    <div className="flex h-full flex-col bg-(--color-dark) text-white">
      {/* Logo */}
      <div className="flex items-center justify-between px-5 py-4">
        <span className="text-xl font-bold tracking-tight text-(--color-primary)">
          MentoPass
        </span>
        <Button
          variant="ghost"
          size="icon"
          onClick={onClose}
          className="lg:hidden h-8 w-8 text-white/60 hover:text-white hover:bg-white/10"
          aria-label="Close sidebar"
        >
          <X size={16} />
        </Button>
      </div>

      <Separator className="bg-white/10" />

      {/* Nav */}
      <ScrollArea className="flex-1 px-3 py-3">
        <nav className="space-y-0.5">
          {NAV_ITEMS.map(({ label, href, icon: Icon }) => (
            <Link
              key={href}
              href={href}
              onClick={onClose}
              className={cn(
                'flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-colors',
                isActive(href)
                  ? 'bg-(--color-primary) text-white shadow-sm'
                  : 'text-white/65 hover:bg-white/10 hover:text-white',
              )}
            >
              <Icon size={17} />
              <span>{label}</span>
            </Link>
          ))}
        </nav>
      </ScrollArea>

      <Separator className="bg-white/10" />

      {/* Logout */}
      <div className="px-3 py-3">
        <Button
          variant="ghost"
          onClick={handleLogout}
          disabled={loggingOut}
          className="w-full justify-start gap-3 px-3 text-sm text-white/65 hover:bg-white/10 hover:text-white disabled:opacity-50"
        >
          <LogOut size={17} />
          {loggingOut ? 'Signing out…' : 'Sign Out'}
        </Button>
      </div>
    </div>
  )
}

export default function OrganizerSidebar({ isOpen, onClose }: OrganizerSidebarProps) {
  return (
    <>
      {/* Mobile — Sheet */}
      <Sheet open={isOpen} onOpenChange={(open) => !open && onClose()}>
        <SheetContent side="left" className="w-64 p-0 border-0 [&>button]:hidden">
          <SidebarContent onClose={onClose} />
        </SheetContent>
      </Sheet>

      {/* Desktop — static aside */}
      <aside className="hidden lg:flex w-64 shrink-0 flex-col">
        <SidebarContent onClose={() => {}} />
      </aside>
    </>
  )
}
