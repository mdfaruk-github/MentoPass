import Link from 'next/link'
import { Calendar, MapPin, Flame, Clock } from 'lucide-react'
import type { Event } from '@/types'

function startingPrice(event: Event): string {
  if (!event.ticket_tiers.length) return 'Free'
  const min = Math.min(...event.ticket_tiers.map((t) => t.price))
  return min === 0 ? 'Free' : `From ৳${min.toLocaleString()}`
}

function getEventStatus(eventDate: string): 'live' | 'upcoming' | 'past' {
  const today = new Date(); today.setHours(0, 0, 0, 0)
  const day   = new Date(eventDate); day.setHours(0, 0, 0, 0)
  if (day.getTime() === today.getTime()) return 'live'
  if (day < today) return 'past'
  return 'upcoming'
}

export default function EventCard({ event }: { event: Event }) {
  const dateStatus = getEventStatus(event.event_date)
  return (
    <Link
      href={`/events/${event.slug}`}
      className="group flex flex-col rounded-xl border border-(--color-border) bg-white overflow-hidden hover:shadow-md transition-shadow"
    >
      {/* Banner */}
      <div className="relative aspect-video bg-(--color-surface) overflow-hidden shrink-0">
        {event.banner_url ? (
          <img
            src={event.banner_url}
            alt={event.title}
            className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
          />
        ) : (
          <div className="w-full h-full flex items-center justify-center">
            <Calendar size={32} className="text-(--color-text-muted)" />
          </div>
        )}
        {/* Category — top left */}
        {event.category && (
          <span className="absolute top-2 left-2 text-xs font-medium bg-white/90 text-gray-800 px-2.5 py-1 rounded-full shadow-sm">
            {event.category.name}
          </span>
        )}

        {/* Status — top right */}
        <span className="absolute top-2 right-2 flex items-center gap-1 bg-black/70 text-white text-xs font-semibold px-2.5 py-1 rounded-full">
          {dateStatus === 'live'    && <><Flame size={12} className="text-orange-400" /> Live</>}
          {dateStatus === 'upcoming'&& <><Clock size={12} className="text-blue-300" /> Upcoming</>}
          {dateStatus === 'past'    && <><Clock size={12} className="text-gray-400" /> Past</>}
        </span>
      </div>

      {/* Info */}
      <div className="p-3 space-y-1">
        {/* Line 1 — Title */}
        <h3 className="font-semibold text-(--color-text) line-clamp-1 leading-snug" title={event.title}>{event.title}</h3>

        {/* Line 2 — Organizer · Venue */}
        <p className="text-xs text-(--color-text-muted) flex items-center gap-1 truncate">
          {event.organizer && <span className="truncate">{event.organizer.organization_name}</span>}
          {event.organizer && <span className="shrink-0">·</span>}
          <MapPin size={11} className="shrink-0" />
          <span className="truncate">{event.venue}</span>
        </p>

        {/* Line 3 — Date/Time · Price */}
        <p className="text-xs flex items-center gap-1.5">
          <Calendar size={11} className="text-(--color-text-muted) shrink-0" />
          <span className="text-(--color-text-muted)">
            {new Date(event.event_date).toLocaleDateString('en-GB', {
              day: 'numeric', month: 'short', year: 'numeric',
            })}
            {' · '}{event.start_time.slice(0, 5)}
          </span>
          <span className="text-(--color-text-muted) shrink-0">·</span>
          <span className="font-bold text-(--color-primary) shrink-0">{startingPrice(event)}</span>
        </p>
      </div>
    </Link>
  )
}
