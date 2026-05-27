'use client'

import { useEffect, useState } from 'react'
import Link from 'next/link'
import { Plus, Calendar, MapPin, Tag, Pencil, BarChart2, CalendarDays, Eye } from 'lucide-react'
import organizerApi from '@/lib/organizer-api'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { Card, CardContent } from '@/components/ui/card'
import { Skeleton } from '@/components/ui/skeleton'
import { Alert, AlertDescription } from '@/components/ui/alert'
import type { Event } from '@/types'

const STATUS_CLASSES: Record<Event['status'], string> = {
  pending:    'bg-yellow-50 text-yellow-700 border-yellow-200',
  approved:   'bg-blue-50 text-blue-700 border-blue-200',
  live:       'bg-green-50 text-green-700 border-green-200',
  rejected:   'bg-red-50 text-red-700 border-red-200',
  ended:      'bg-gray-100 text-gray-500 border-gray-200',
  taken_down: 'bg-orange-50 text-orange-700 border-orange-200',
}

const STATUS_LABELS: Record<Event['status'], string> = {
  pending:    'Pending Review',
  approved:   'Approved',
  live:       'Live',
  rejected:   'Rejected',
  ended:      'Ended',
  taken_down: 'Taken Down',
}

export default function MyEventsPage() {
  const [events, setEvents]   = useState<Event[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError]     = useState('')

  useEffect(() => {
    organizerApi.get<{ data: Event[] }>('/organizer/events')
      .then((res) => setEvents(res.data.data))
      .catch(() => setError('Failed to load events.'))
      .finally(() => setLoading(false))
  }, [])

  return (
    <div className="space-y-5">
      {/* Page header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-xl font-semibold text-foreground">My Events</h1>
          <p className="mt-0.5 text-sm text-muted-foreground">All events you have created.</p>
        </div>
        <Link href="/organizer/dashboard/events/create">
          <Button size="sm">
            <Plus size={15} /> Create Event
          </Button>
        </Link>
      </div>

      {/* Loading skeletons */}
      {loading && (
        <div className="space-y-3">
          {[1, 2, 3].map((i) => (
            <Card key={i}>
              <CardContent className="p-4 flex gap-4">
                <Skeleton className="w-20 h-16 rounded-lg shrink-0" />
                <div className="flex-1 space-y-2">
                  <Skeleton className="h-4 w-48" />
                  <Skeleton className="h-3 w-64" />
                  <Skeleton className="h-3 w-32" />
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}

      {/* Error */}
      {!loading && error && (
        <Alert variant="destructive">
          <AlertDescription>{error}</AlertDescription>
        </Alert>
      )}

      {/* Empty state */}
      {!loading && !error && events.length === 0 && (
        <Card className="border-dashed">
          <CardContent className="py-20 flex flex-col items-center gap-4 text-center">
            <div className="rounded-full bg-muted p-4">
              <CalendarDays size={28} className="text-muted-foreground" />
            </div>
            <div>
              <p className="font-medium text-foreground">No events yet</p>
              <p className="text-sm text-muted-foreground mt-0.5">Create your first event to get started.</p>
            </div>
            <Link href="/organizer/dashboard/events/create">
              <Button size="sm">
                <Plus size={15} /> Create Event
              </Button>
            </Link>
          </CardContent>
        </Card>
      )}

      {/* Event list */}
      {!loading && !error && events.length > 0 && (
        <div className="space-y-3">
          {events.map((event) => (
            <Card key={event.id} className="hover:shadow-sm transition-shadow overflow-hidden">
              <CardContent className="p-0">
                {/* Top row — thumbnail + info */}
                <div className="p-4 flex gap-4">
                  <div className="shrink-0 w-20 h-16 rounded-lg overflow-hidden bg-muted flex items-center justify-center">
                    {event.banner_url ? (
                      <img src={event.banner_url} alt="" className="w-full h-full object-cover" />
                    ) : (
                      <Calendar size={20} className="text-muted-foreground" />
                    )}
                  </div>

                  <div className="flex-1 min-w-0">
                    <div className="flex items-start justify-between gap-2">
                      <p className="font-medium text-foreground truncate">{event.title}</p>
                      <Badge className={STATUS_CLASSES[event.status]}>
                        {STATUS_LABELS[event.status]}
                      </Badge>
                    </div>

                    <div className="mt-1.5 flex flex-wrap gap-x-4 gap-y-1 text-xs text-muted-foreground">
                      <span className="flex items-center gap-1">
                        <Calendar size={12} />
                        {new Date(event.event_date).toLocaleDateString('en-GB', {
                          day: 'numeric', month: 'short', year: 'numeric',
                        })}
                        {' · '}{event.start_time}{event.end_time ? ` – ${event.end_time}` : ''}
                      </span>
                      <span className="flex items-center gap-1">
                        <MapPin size={12} />{event.venue}
                      </span>
                      {event.category && (
                        <span className="flex items-center gap-1">
                          <Tag size={12} />{event.category.name}
                        </span>
                      )}
                    </div>

                    {event.status === 'rejected' && event.rejection_reason && (
                      <p className="mt-1.5 text-xs text-destructive">
                        Reason: {event.rejection_reason}
                      </p>
                    )}
                  </div>
                </div>

                {/* Action bar */}
                <div className="border-t border-slate-100 bg-slate-50/60 px-4 py-2.5 flex items-center gap-2">
                  <Link
                    href={`/organizer/dashboard/events/${event.id}`}
                    className="inline-flex items-center gap-1.5 text-xs font-medium px-3 py-1.5 rounded-full bg-slate-600 text-white hover:bg-slate-700 transition-colors"
                  >
                    <BarChart2 size={12} /> Stats
                  </Link>
                  <a
                    href={`/organizer/preview/${event.id}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1.5 text-xs font-medium px-3 py-1.5 rounded-full bg-violet-600 text-white hover:bg-violet-700 transition-colors"
                  >
                    <Eye size={12} /> Public Preview
                  </a>
                  {['pending', 'rejected'].includes(event.status) && (
                    <Link
                      href={`/organizer/dashboard/events/${event.id}/edit`}
                      className="inline-flex items-center gap-1.5 text-xs font-medium px-3 py-1.5 rounded-full bg-blue-600 text-white hover:bg-blue-700 transition-colors"
                    >
                      <Pencil size={12} /> Edit Event
                    </Link>
                  )}
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}
    </div>
  )
}
