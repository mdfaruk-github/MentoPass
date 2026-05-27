import { Calendar, MapPin, Tag, Building2 } from 'lucide-react'
import EventDetailSticky from '@/components/public/EventDetailSticky'
import SpeakersSection from '@/components/public/SpeakersSection'
import SponsorsSection from '@/components/public/SponsorsSection'
import VolunteersSection from '@/components/public/VolunteersSection'
import OrganizersSection from '@/components/public/OrganizersSection'
import RegistrationSection from '@/components/public/RegistrationSection'
import type { Event } from '@/types'

interface Props {
  event: Event
  previewMode?: boolean
}

export default function EventDetailLayout({ event, previewMode = false }: Props) {
  const today    = new Date(); today.setHours(0, 0, 0, 0)
  const eventDay = new Date(event.event_date); eventDay.setHours(0, 0, 0, 0)
  const isPast   = eventDay < today
  const isToday  = eventDay.getTime() === today.getTime()
  const minPrice = event.ticket_tiers.length
    ? Math.min(...event.ticket_tiers.map((t) => t.price))
    : null

  return (
    <>
      {/* Hero Banner */}
      {event.banner_url && (
        <div className="w-full h-56 sm:h-80 bg-(--color-dark) overflow-hidden">
          <img src={event.banner_url} alt={event.title} className="w-full h-full object-cover" />
        </div>
      )}

      {/* Sticky anchor nav + register CTA */}
      <EventDetailSticky
        previewMode={previewMode}
        dynamicSections={[
          ...(event.speakers?.length          ? ['speakers']   as const : []),
          ...(event.sponsors?.length          ? ['sponsors']   as const : []),
          ...(event.volunteers?.length        ? ['volunteers'] as const : []),
          ...(event.organizer_members?.length ? ['organizers'] as const : []),
        ]}
      />

      <main className="max-w-4xl mx-auto px-4 sm:px-6 py-8 space-y-10">

        {/* Event identity */}
        <section>
          <div className="flex flex-wrap items-center gap-2 mb-3">
            <span className={`text-xs font-semibold px-3 py-1 rounded-full ${
              isPast  ? 'bg-gray-100 text-gray-500'    :
              isToday ? 'bg-green-100 text-green-700'  :
                        'bg-blue-100 text-blue-700'
            }`}>
              {isPast ? 'Past Event' : isToday ? 'Live' : 'Upcoming'}
            </span>
            {event.category && (
              <span className="text-xs font-medium bg-(--color-surface) text-(--color-text-muted) px-3 py-1 rounded-full flex items-center gap-1">
                <Tag size={11} /> {event.category.name}
              </span>
            )}
          </div>

          <h1 className="text-2xl sm:text-3xl font-bold text-(--color-text) leading-tight">{event.title}</h1>

          <div className="mt-4 flex flex-wrap gap-x-6 gap-y-2 text-sm text-(--color-text-muted)">
            <span className="flex items-center gap-1.5">
              <Calendar size={15} className="text-(--color-primary)" />
              {new Date(event.event_date).toLocaleDateString('en-GB', {
                weekday: 'long', day: 'numeric', month: 'long', year: 'numeric',
              })}
              {' · '}{event.start_time.slice(0, 5)}
              {event.end_time ? ` – ${event.end_time.slice(0, 5)}` : ''}
            </span>
            <span className="flex items-center gap-1.5">
              <MapPin size={15} className="text-(--color-primary)" />
              {event.venue}{event.address ? `, ${event.address}` : ''}
            </span>
          </div>

          {event.organizer && (
            <div className="mt-4 flex items-center gap-3">
              {event.organizer.logo_url ? (
                <img
                  src={event.organizer.logo_url}
                  alt={event.organizer.organization_name}
                  className="h-10 w-10 rounded-xl object-contain p-1 bg-white border border-(--color-border)"
                />
              ) : (
                <div className="h-10 w-10 rounded-xl bg-(--color-surface) flex items-center justify-center border border-(--color-border)">
                  <Building2 size={18} className="text-(--color-text-muted)" />
                </div>
              )}
              <div>
                <p className="text-xs text-(--color-text-muted)">Organized by</p>
                <p className="text-sm font-medium text-(--color-text)">{event.organizer.organization_name}</p>
              </div>
            </div>
          )}
        </section>

        {/* About */}
        <section id="about">
          <h2 className="text-xl font-bold text-(--color-text) mb-4">About This Event</h2>
          <div
            className="prose-output"
            dangerouslySetInnerHTML={{ __html: event.description }}
          />
        </section>

        {/* Registration / Tickets */}
        <RegistrationSection event={event} isPast={isPast} previewMode={previewMode} />

        <SpeakersSection   speakers={event.speakers         ?? []} />
        <SponsorsSection   sponsors={event.sponsors         ?? []} />
        <VolunteersSection volunteers={event.volunteers      ?? []} />
        <OrganizersSection members={event.organizer_members  ?? []} />

        {/* Pricing summary */}
        {minPrice !== null && event.payment_mode !== 'free' && (
          <div className="text-center pb-4">
            <p className="text-sm text-(--color-text-muted)">
              Starting from{' '}
              <span className="font-bold text-(--color-primary) text-lg">
                {minPrice === 0 ? 'Free' : `৳${minPrice.toLocaleString()}`}
              </span>
            </p>
          </div>
        )}

      </main>
    </>
  )
}
