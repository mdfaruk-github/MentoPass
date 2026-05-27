'use client'

import { Menu } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Separator } from '@/components/ui/separator'

interface OrganizerHeaderProps {
  onMenuClick: () => void
  title:       string
}

export default function OrganizerHeader({ onMenuClick, title }: OrganizerHeaderProps) {
  return (
    <header className="sticky top-0 z-10 bg-background border-b border-border">
      <div className="flex items-center gap-3 h-14 px-4 sm:px-6">
        <Button
          variant="ghost"
          size="icon"
          onClick={onMenuClick}
          className="lg:hidden shrink-0"
          aria-label="Open menu"
        >
          <Menu size={18} />
        </Button>
        <Separator orientation="vertical" className="lg:hidden h-5" />
        <h1 className="text-base font-semibold text-foreground">{title}</h1>
      </div>
    </header>
  )
}
