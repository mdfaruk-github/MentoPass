'use client'

import { useEffect, useState } from 'react'
import { UserCheck } from 'lucide-react'

type SectionId = 'about' | 'tickets' | 'speakers' | 'sponsors' | 'volunteers' | 'organizers'

const SECTION_LABELS: Record<SectionId, string> = {
  about:      'About',
  tickets:    'Registration',
  speakers:   'Speakers',
  sponsors:   'Sponsors',
  volunteers: 'Volunteers',
  organizers: 'Organizers',
}

interface Props {
  dynamicSections?: SectionId[]
  previewMode?: boolean
}

export default function EventDetailSticky({ dynamicSections = [], previewMode = false }: Props) {
  const allSections: SectionId[] = ['about', 'tickets', ...dynamicSections]
  const [activeSection, setActiveSection] = useState<SectionId>('about')
  const [showSticky, setShowSticky]       = useState(false)

  useEffect(() => {
    const onScroll = () => setShowSticky(window.scrollY > 300)
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => window.removeEventListener('scroll', onScroll)
  }, [])

  useEffect(() => {
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            setActiveSection(entry.target.id as SectionId)
          }
        })
      },
      { rootMargin: '-40% 0px -55% 0px' }
    )
    allSections.forEach((id) => {
      const el = document.getElementById(id)
      if (el) observer.observe(el)
    })
    return () => observer.disconnect()
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  const scrollTo = (id: string) => {
    document.getElementById(id)?.scrollIntoView({ behavior: 'smooth', block: 'start' })
  }

  return (
    <>
      {/* Sticky anchor nav */}
      <div className="sticky top-16 z-30 bg-white border-b border-(--color-border) shadow-sm">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 flex items-center justify-between">
          <div className="flex overflow-x-auto">
            {allSections.map((id) => (
              <button
                key={id}
                onClick={() => scrollTo(id)}
                className={`px-4 py-2 text-sm font-medium border-b-2 transition-colors whitespace-nowrap ${
                  activeSection === id
                    ? 'border-(--color-primary) text-(--color-primary)'
                    : 'border-transparent text-(--color-text-muted) hover:text-(--color-text)'
                }`}
              >
                {SECTION_LABELS[id]}
              </button>
            ))}
          </div>
          {!previewMode && (
            <button
              onClick={() => scrollTo('tickets')}
              className="flex items-center gap-1.5 text-sm font-semibold bg-(--color-primary) text-white px-4 py-1.5 rounded-lg hover:bg-blue-700 transition-colors my-2 ml-4 shrink-0"
            >
              <UserCheck size={14} /> Register
            </button>
          )}
        </div>
      </div>

      {/* Floating buy button on mobile (shown on scroll, hidden in preview) */}
      {!previewMode && showSticky && (
        <div className="sm:hidden fixed bottom-4 left-1/2 -translate-x-1/2 z-50">
          <button
            onClick={() => scrollTo('tickets')}
            className="flex items-center gap-2 bg-(--color-primary) text-white px-6 py-3 rounded-full font-semibold shadow-lg hover:bg-blue-700 transition-colors"
          >
            <UserCheck size={16} /> Register
          </button>
        </div>
      )}
    </>
  )
}
