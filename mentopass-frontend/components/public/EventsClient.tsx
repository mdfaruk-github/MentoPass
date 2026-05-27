'use client'

import { useEffect, useState, useRef } from 'react'
import { useSearchParams, useRouter, usePathname } from 'next/navigation'
import { Search, SlidersHorizontal } from 'lucide-react'
import api from '@/lib/api'
import EventCard from '@/components/public/EventCard'
import Spinner from '@/components/ui/Spinner'
import type { Category, Event } from '@/types'

interface Props {
  categories: Category[]
}

const DATE_OPTS = [
  { value: '',         label: 'All' },
  { value: 'upcoming', label: 'Upcoming' },
  { value: 'past',     label: 'Past' },
]

export default function EventsClient({ categories }: Props) {
  const router       = useRouter()
  const pathname     = usePathname()
  const searchParams = useSearchParams()
  const filterRef    = useRef<HTMLDivElement>(null)

  const activeCategory = searchParams.get('category') ?? ''
  const activeDate     = searchParams.get('date')     ?? ''
  const activeSearch   = searchParams.get('search')   ?? ''

  const [search, setSearch]           = useState(activeSearch)
  const [events, setEvents]           = useState<Event[]>([])
  const [allEvents, setAllEvents]     = useState<Event[]>([])
  const [loading, setLoading]         = useState(true)
  const [error, setError]             = useState('')
  const [showFilter, setShowFilter]   = useState(false)
  const [pendingCats, setPendingCats] = useState<string[]>(
    activeCategory ? [activeCategory] : []
  )

  // Load all events once for category counts
  useEffect(() => {
    api.get('/events').then((res) => setAllEvents(res.data.data ?? [])).catch(() => {})
  }, [])

  // Load filtered events whenever URL params change
  useEffect(() => {
    setLoading(true)
    setError('')
    const params = new URLSearchParams()
    if (activeCategory)            params.set('category', activeCategory)
    if (activeDate === 'upcoming') params.set('upcoming', '1')
    if (activeDate === 'past')     params.set('past',     '1')
    if (activeSearch)              params.set('search',   activeSearch)

    api.get(`/events?${params.toString()}`)
      .then((res) => setEvents(res.data.data ?? []))
      .catch(() => setError('Failed to load events.'))
      .finally(() => setLoading(false))
  }, [activeCategory, activeDate, activeSearch])

  // Close filter panel on outside click
  useEffect(() => {
    const handler = (e: MouseEvent) => {
      if (filterRef.current && !filterRef.current.contains(e.target as Node)) {
        setShowFilter(false)
      }
    }
    document.addEventListener('mousedown', handler)
    return () => document.removeEventListener('mousedown', handler)
  }, [])

  const push = (key: string, value: string) => {
    const p = new URLSearchParams(searchParams.toString())
    if (value) p.set(key, value); else p.delete(key)
    router.push(`${pathname}?${p.toString()}`)
  }

  const handleDate = (value: string) => push('date', value)


  const toggleCat = (slug: string) =>
    setPendingCats((prev) =>
      prev.includes(slug) ? prev.filter((s) => s !== slug) : [...prev, slug]
    )

  const applyFilter = () => {
    const p = new URLSearchParams(searchParams.toString())
    if (pendingCats.length === 1) p.set('category', pendingCats[0])
    else p.delete('category')
    router.push(`${pathname}?${p.toString()}`)
    setShowFilter(false)
  }

  const catCount = (slug: string) =>
    allEvents.filter((e) => e.category?.slug === slug).length

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 py-8 space-y-6">
      <div>
        <h1 className="text-3xl font-bold text-(--color-text)">Events</h1>
        <p className="mt-1 text-sm text-(--color-text-muted)">Browse and book tickets for upcoming events.</p>
      </div>

      {/* ── Filter bar ────────────────────────────────────────────── */}
      <div className="flex items-center gap-3 rounded-xl border border-(--color-border) bg-(--color-surface) px-4 py-3">

        {/* Date filter radio buttons */}
        <div className="flex items-center gap-5">
          {DATE_OPTS.map((opt) => (
            <label key={opt.value} className="flex items-center gap-1.5 cursor-pointer select-none">
              <input
                type="radio"
                name="date"
                value={opt.value}
                checked={activeDate === opt.value}
                onChange={() => handleDate(opt.value)}
                className="accent-(--color-primary) w-4 h-4"
              />
              <span className={`text-sm font-medium transition-colors ${
                activeDate === opt.value
                  ? 'text-(--color-primary)'
                  : 'text-(--color-text-muted)'
              }`}>
                {opt.label}
              </span>
            </label>
          ))}
        </div>

        <div className="flex-1" />

        {/* Filter icon + dropdown */}
        <div className="relative" ref={filterRef}>
          <button
            onClick={() => setShowFilter((v) => !v)}
            className={`p-2 rounded-lg border transition-colors ${
              showFilter || activeCategory
                ? 'border-(--color-primary) text-(--color-primary) bg-white'
                : 'border-(--color-border) text-(--color-text-muted) bg-white hover:border-(--color-primary) hover:text-(--color-primary)'
            }`}
            aria-label="Toggle category filter"
          >
            <SlidersHorizontal size={16} />
          </button>

          {showFilter && (
            <div className="absolute right-0 top-11 z-30 w-72 rounded-xl border border-(--color-border) bg-white shadow-xl p-4">
              <p className="text-sm font-semibold text-(--color-text) mb-3">Categories</p>
              <div className="space-y-2.5 max-h-80 overflow-y-auto pr-1">
                {categories.map((cat) => (
                  <label
                    key={cat.id}
                    className="flex items-center justify-between gap-2 cursor-pointer group"
                  >
                    <div className="flex items-center gap-2.5">
                      <input
                        type="checkbox"
                        checked={pendingCats.includes(cat.slug)}
                        onChange={() => toggleCat(cat.slug)}
                        className="accent-(--color-primary) w-4 h-4 shrink-0"
                      />
                      <span className="text-sm text-(--color-text) group-hover:text-(--color-primary) transition-colors">
                        {cat.name}
                      </span>
                    </div>
                    <span className="text-xs text-(--color-text-muted) shrink-0">
                      {catCount(cat.slug)}
                    </span>
                  </label>
                ))}
              </div>
              <button
                onClick={applyFilter}
                className="mt-4 w-full rounded-lg bg-(--color-text) text-white text-sm font-semibold py-2 hover:opacity-90 transition-opacity"
              >
                Filter
              </button>
            </div>
          )}
        </div>

        {/* Search */}
        <form
          onSubmit={(e) => { e.preventDefault(); push('search', search.trim()) }}
          className="flex items-center gap-2 rounded-lg border border-(--color-border) bg-white px-3 py-2 w-64"
        >
          <input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search Events.."
            className="flex-1 text-sm outline-none bg-transparent text-(--color-text) placeholder:text-(--color-text-muted)"
          />
          <button type="submit" aria-label="Search">
            <Search size={15} className="text-(--color-text-muted)" />
          </button>
        </form>
      </div>

      {/* Active category chip */}
      {activeCategory && (
        <div className="flex items-center gap-2">
          <span className="text-xs text-(--color-text-muted)">Filtered by:</span>
          <button
            onClick={() => { setPendingCats([]); push('category', '') }}
            className="inline-flex items-center gap-1.5 rounded-full bg-primary/10 text-(--color-primary) text-xs font-medium px-3 py-1 hover:bg-primary/20 transition-colors"
          >
            {categories.find((c) => c.slug === activeCategory)?.name ?? activeCategory}
            <span className="text-base leading-none">×</span>
          </button>
        </div>
      )}

      {/* Results */}
      {loading ? (
        <div className="flex justify-center py-20"><Spinner /></div>
      ) : error ? (
        <div className="text-center py-16 text-sm text-(--color-error)">{error}</div>
      ) : events.length === 0 ? (
        <div className="text-center py-16 text-sm text-(--color-text-muted)">
          No events found. Try adjusting your filters.
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
          {events.map((event) => (
            <EventCard key={event.id} event={event} />
          ))}
        </div>
      )}
    </div>
  )
}
