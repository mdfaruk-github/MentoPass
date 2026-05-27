'use client'

import { useEffect, useState } from 'react'
import { useRouter } from 'next/navigation'
import EventDetailLayout from '@/components/public/EventDetailLayout'
import organizerApi from '@/lib/organizer-api'
import type { Event } from '@/types'

export default function EventPreviewContent({ id }: { id: string }) {
  const router                = useRouter()
  const [event, setEvent]     = useState<Event | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError]     = useState('')

  useEffect(() => {
    organizerApi.get<{ data: Event }>(`/organizer/events/${id}`)
      .then((res) => setEvent(res.data.data))
      .catch((err) => {
        if (err?.response?.status === 401) {
          router.push('/organizer/login')
        } else {
          setError('Could not load event preview.')
        }
      })
      .finally(() => setLoading(false))
  }, [id, router])

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center space-y-2">
          <div className="w-8 h-8 border-2 border-(--color-primary) border-t-transparent rounded-full animate-spin mx-auto" />
          <p className="text-sm text-(--color-text-muted)">Loading preview…</p>
        </div>
      </div>
    )
  }

  if (error || !event) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <p className="text-sm text-(--color-text-muted)">{error || 'Event not found.'}</p>
      </div>
    )
  }

  return <EventDetailLayout event={event} previewMode={true} />
}
