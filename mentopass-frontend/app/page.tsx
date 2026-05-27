import Link from 'next/link'
import type { Metadata } from 'next'
import Navbar from '@/components/public/Navbar'
import Footer from '@/components/public/Footer'
import HeroSlider from '@/components/public/HeroSlider'
import EventCard from '@/components/public/EventCard'
import WhatWeOfferSection from '@/components/public/WhatWeOfferSection'
import type { Category, Event, HeroSlide } from '@/types'

const API = `${process.env.BACKEND_URL ?? 'http://localhost:8000'}/api/v1`

async function getHeroSlides(): Promise<HeroSlide[]> {
  try {
    const res = await fetch(`${API}/hero-slides`, { next: { revalidate: 60 } })
    return res.ok ? (await res.json()).data ?? [] : []
  } catch { return [] }
}

async function getEvents(): Promise<Event[]> {
  try {
    const res = await fetch(`${API}/events?upcoming=1`, { next: { revalidate: 60 } })
    return res.ok ? (await res.json()).data ?? [] : []
  } catch { return [] }
}

async function getCategories(): Promise<Category[]> {
  try {
    const res = await fetch(`${API}/categories`, { next: { revalidate: 300 } })
    const all: Category[] = res.ok ? (await res.json()).data ?? [] : []
    return all.filter((c) => c.is_active)
  } catch { return [] }
}

export const metadata: Metadata = {
  title: 'MentoPass — Discover. Register. Experience.',
  description: 'Find and book tickets for events in Bangladesh.',
}

export default async function HomePage() {
  const [slides, events, categories] = await Promise.all([
    getHeroSlides(),
    getEvents(),
    getCategories(),
  ])

  return (
    <>
      <Navbar />
      <main className="flex-1">

        {/* Hero Slider */}
        <HeroSlider slides={slides} />

        {/* Category pills */}
        {categories.length > 0 && (
          <section className="max-w-6xl mx-auto px-4 sm:px-6 pt-8">
            <div className="flex flex-wrap gap-2">
              <Link href="/events"
                className="px-4 py-2 rounded-full border border-(--color-border) bg-white text-sm font-medium text-(--color-text-muted) hover:border-(--color-primary) hover:text-(--color-primary) transition-colors">
                All Events
              </Link>
              {categories.map((cat) => (
                <Link key={cat.id} href={`/events?category=${cat.slug}`}
                  className="px-4 py-2 rounded-full border border-(--color-border) bg-white text-sm font-medium text-(--color-text-muted) hover:border-(--color-primary) hover:text-(--color-primary) transition-colors">
                  {cat.name}
                </Link>
              ))}
            </div>
          </section>
        )}

        {/* Upcoming events */}
        <section className="max-w-6xl mx-auto px-4 sm:px-6 py-10">
          <div className="flex items-center justify-between mb-6">
            <h2 className="text-2xl font-bold text-(--color-text)">Upcoming Events</h2>
            {events.length > 6 && (
              <Link href="/events" className="text-sm font-medium text-(--color-primary) hover:underline">
                View all →
              </Link>
            )}
          </div>

          {events.length === 0 ? (
            <div className="text-center py-20 text-sm text-(--color-text-muted)">
              No upcoming events yet. Check back soon.
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
              {events.slice(0, 6).map((event) => (
                <EventCard key={event.id} event={event} />
              ))}
            </div>
          )}
        </section>

        <WhatWeOfferSection />

      </main>
      <Footer />
    </>
  )
}
