import { notFound } from 'next/navigation'
import type { Metadata } from 'next'
import Navbar from '@/components/public/Navbar'
import Footer from '@/components/public/Footer'
import EventDetailLayout from '@/components/public/EventDetailLayout'
import type { Event } from '@/types'

const API = `${process.env.BACKEND_URL ?? 'http://localhost:8000'}/api/v1`

async function getEvent(slug: string): Promise<Event | null> {
  try {
    const res = await fetch(`${API}/events/${slug}`, { next: { revalidate: 60 } })
    if (!res.ok) return null
    return (await res.json()).data ?? null
  } catch { return null }
}

export async function generateMetadata(
  { params }: { params: Promise<{ slug: string }> }
): Promise<Metadata> {
  const { slug } = await params
  const event = await getEvent(slug)
  if (!event) return { title: 'Event Not Found — MentoPass' }
  return {
    title: `${event.title} — MentoPass`,
    description: event.description.replace(/<[^>]*>/g, '').slice(0, 160),
  }
}

export default async function EventDetailPage(
  { params }: { params: Promise<{ slug: string }> }
) {
  const { slug } = await params
  const event = await getEvent(slug)

  if (!event) notFound()

  return (
    <>
      <Navbar />
      <EventDetailLayout event={event} />
      <Footer />
    </>
  )
}
