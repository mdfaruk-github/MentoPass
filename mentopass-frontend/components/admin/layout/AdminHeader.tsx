'use client'

import { Menu } from 'lucide-react'

interface AdminHeaderProps {
  onMenuClick: () => void
  title:       string
}

export default function AdminHeader({ onMenuClick, title }: AdminHeaderProps) {
  return (
    <header className="sticky top-0 z-10 flex items-center gap-4 h-16 px-4 sm:px-6 bg-white border-b border-(--color-border)">
      <button
        onClick={onMenuClick}
        className="lg:hidden p-2 rounded-lg hover:bg-(--color-surface) text-(--color-text-muted)"
        aria-label="Open menu"
      >
        <Menu size={20} />
      </button>

      <h1 className="text-lg font-semibold text-(--color-text)">{title}</h1>
    </header>
  )
}
