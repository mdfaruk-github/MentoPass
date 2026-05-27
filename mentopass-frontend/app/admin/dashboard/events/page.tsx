'use client'

import { useState, useEffect } from 'react'
import { Calendar, MapPin, Tag, X, Check, XCircle, AlertTriangle, Building2, BarChart2 } from 'lucide-react'
import { useRouter } from 'next/navigation'
import adminApi from '@/lib/admin-api'
import Button from '@/components/ui/button'
import CommissionOverrideCard from '@/components/admin/shared/CommissionOverrideCard'
import Spinner from '@/components/ui/Spinner'
import type { Event } from '@/types'

// ─── Constants ────────────────────────────────────────────────────────────────

const STATUS_STYLES: Record<Event['status'], string> = {
  pending:    'bg-yellow-50 text-yellow-700 border-yellow-200',
  approved:   'bg-blue-50 text-blue-700 border-blue-200',
  live:       'bg-green-50 text-green-700 border-green-200',
  rejected:   'bg-red-50 text-red-700 border-red-200',
  ended:      'bg-gray-100 text-gray-500 border-gray-200',
  taken_down: 'bg-orange-50 text-orange-700 border-orange-200',
}

const STATUS_LABELS: Record<Event['status'], string> = {
  pending:    'Pending',
  approved:   'Approved',
  live:       'Live',
  rejected:   'Rejected',
  ended:      'Ended',
  taken_down: 'Taken Down',
}

type FilterStatus = 'all' | Event['status']

const FILTER_TABS: { value: FilterStatus; label: string }[] = [
  { value: 'all',       label: 'All' },
  { value: 'pending',   label: 'Pending' },
  { value: 'approved',  label: 'Approved' },
  { value: 'live',      label: 'Live' },
  { value: 'rejected',  label: 'Rejected' },
  { value: 'ended',     label: 'Ended' },
  { value: 'taken_down',label: 'Taken Down' },
]

// ─── Reject Modal ─────────────────────────────────────────────────────────────

interface RejectModalProps {
  event: Event
  onClose: () => void
  onRejected: (updated: Event) => void
}

function RejectModal({ event, onClose, onRejected }: RejectModalProps) {
  const [reason, setReason]   = useState('')
  const [saving, setSaving]   = useState(false)
  const [error, setError]     = useState('')

  useEffect(() => {
    const handler = (e: KeyboardEvent) => { if (e.key === 'Escape') onClose() }
    window.addEventListener('keydown', handler)
    return () => window.removeEventListener('keydown', handler)
  }, [onClose])

  const handleSubmit = async () => {
    if (!reason.trim()) { setError('Rejection reason is required.'); return }
    setSaving(true)
    setError('')
    try {
      const res = await adminApi.post(`/admin/events/${event.id}/reject`, { reason: reason.trim() })
      onRejected(res.data.data)
    } catch {
      setError('Failed to reject event.')
    } finally {
      setSaving(false)
    }
  }

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 px-4"
      onClick={(e) => { if (e.target === e.currentTarget) onClose() }}
      aria-modal="true"
      role="dialog"
    >
      <div className="w-full max-w-md rounded-xl bg-white shadow-xl overflow-hidden">
        <div className="flex items-center justify-between px-6 py-4 border-b border-(--color-border)">
          <h2 className="text-base font-semibold text-(--color-text)">Reject Event</h2>
          <button onClick={onClose} className="rounded p-1 text-(--color-text-muted) hover:bg-(--color-surface)" aria-label="Close">
            <X size={18} />
          </button>
        </div>
        <div className="px-6 py-5 space-y-4">
          <p className="text-sm text-(--color-text-muted)">
            Rejecting: <span className="font-medium text-(--color-text)">{event.title}</span>
          </p>
          <div className="flex flex-col gap-1">
            <label className="text-sm font-medium text-(--color-text)">Reason <span className="text-(--color-error)">*</span></label>
            <textarea
              value={reason}
              onChange={(e) => { setReason(e.target.value); setError('') }}
              rows={4}
              placeholder="Explain why this event is being rejected…"
              className="w-full rounded-lg border border-(--color-border) px-3 py-2 text-sm bg-white outline-none focus:border-(--color-primary) focus:ring-1 focus:ring-(--color-primary) resize-none transition-colors"
              autoFocus
            />
            {error && <p className="text-xs text-(--color-error)">{error}</p>}
          </div>
        </div>
        <div className="flex justify-end gap-3 px-6 py-4 border-t border-(--color-border)">
          <Button type="button" variant="ghost" onClick={onClose}>Cancel</Button>
          <Button type="button" onClick={handleSubmit} isLoading={saving}
            className="bg-red-600 hover:bg-red-700 border-red-600 hover:border-red-700 text-white">
            Reject Event
          </Button>
        </div>
      </div>
    </div>
  )
}

// ─── Event Detail Modal ───────────────────────────────────────────────────────

interface DetailModalProps {
  event: Event
  onClose: () => void
  onApprove: () => void
  onReject: () => void
  onTakeDown: () => void
  actioning: boolean
}

function DetailModal({ event, onClose, onApprove, onReject, onTakeDown, actioning }: DetailModalProps) {
  useEffect(() => {
    const handler = (e: KeyboardEvent) => { if (e.key === 'Escape') onClose() }
    window.addEventListener('keydown', handler)
    return () => window.removeEventListener('keydown', handler)
  }, [onClose])

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 px-4 py-6"
      onClick={(e) => { if (e.target === e.currentTarget) onClose() }}
      aria-modal="true"
      role="dialog"
    >
      <div className="w-full max-w-2xl rounded-xl bg-white shadow-xl overflow-hidden flex flex-col max-h-[90vh]">
        {/* Header */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-(--color-border) shrink-0">
          <h2 className="text-base font-semibold text-(--color-text) truncate pr-4">{event.title}</h2>
          <button onClick={onClose} className="shrink-0 rounded p-1 text-(--color-text-muted) hover:bg-(--color-surface)" aria-label="Close">
            <X size={18} />
          </button>
        </div>

        {/* Body */}
        <div className="overflow-y-auto flex-1 px-6 py-5 space-y-5">
          {/* Banner */}
          {event.banner_url && (
            <img src={event.banner_url} alt={event.title} className="w-full rounded-lg object-cover max-h-48" />
          )}

          {/* Meta */}
          <div className="flex flex-wrap gap-x-4 gap-y-1.5 text-sm text-(--color-text-muted)">
            <span className="flex items-center gap-1.5"><Calendar size={14} />
              {new Date(event.event_date).toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' })}
              {' · '}{event.start_time}{event.end_time ? ` – ${event.end_time}` : ''}
            </span>
            <span className="flex items-center gap-1.5"><MapPin size={14} />{event.venue}, {event.address}</span>
            {event.category && <span className="flex items-center gap-1.5"><Tag size={14} />{event.category.name}</span>}
            {event.organizer && (
              <span className="flex items-center gap-1.5">
                <Building2 size={14} />{event.organizer.organization_name}
              </span>
            )}
          </div>

          {/* Status */}
          <div className="flex items-center gap-2">
            <span className={`inline-flex items-center rounded-full border px-2.5 py-0.5 text-xs font-medium ${STATUS_STYLES[event.status]}`}>
              {STATUS_LABELS[event.status]}
            </span>
            {event.status === 'rejected' && event.rejection_reason && (
              <span className="text-xs text-(--color-error)">Reason: {event.rejection_reason}</span>
            )}
          </div>

          {/* Description */}
          <div>
            <p className="text-xs font-semibold text-(--color-text-muted) uppercase tracking-wide mb-2">Description</p>
            <div
              className="prose prose-sm max-w-none text-(--color-text)"
              dangerouslySetInnerHTML={{ __html: event.description }}
            />
          </div>

          {/* Ticket Tiers */}
          <div>
            <p className="text-xs font-semibold text-(--color-text-muted) uppercase tracking-wide mb-2">Ticket Tiers</p>
            <div className="rounded-lg border border-(--color-border) divide-y divide-(--color-border)">
              {event.ticket_tiers.map((tier) => (
                <div key={tier.id} className="px-4 py-3 flex items-center justify-between text-sm">
                  <div>
                    <p className="font-medium text-(--color-text)">{tier.name}</p>
                    <p className="text-xs text-(--color-text-muted)">{tier.total_quantity} tickets</p>
                  </div>
                  <p className="font-semibold text-(--color-text)">
                    {(event.payment_mode === 'free' || tier.price === 0) ? 'Free' : `৳${tier.price.toLocaleString()}`}
                  </p>
                </div>
              ))}
            </div>
          </div>

          {/* Refund Policy */}
          <div>
            <p className="text-xs font-semibold text-(--color-text-muted) uppercase tracking-wide mb-1">Refund Policy</p>
            <p className="text-sm text-(--color-text) whitespace-pre-wrap">{event.refund_policy}</p>
          </div>

          {/* Commission override */}
          <CommissionOverrideCard
            basePath={`/admin/events/${event.id}/commission`}
            level="event"
            showEffective
          />
        </div>

        {/* Footer actions */}
        <div className="shrink-0 flex items-center justify-end gap-3 px-6 py-4 border-t border-(--color-border) bg-(--color-surface)">
          {event.status === 'pending' && (
            <>
              <Button type="button" onClick={onReject} isLoading={actioning}
                className="bg-red-600 hover:bg-red-700 border-red-600 hover:border-red-700 text-white flex items-center gap-1.5">
                <XCircle size={15} /> Reject
              </Button>
              <Button type="button" onClick={onApprove} isLoading={actioning}
                className="bg-green-600 hover:bg-green-700 border-green-600 hover:border-green-700 text-white flex items-center gap-1.5">
                <Check size={15} /> Approve
              </Button>
            </>
          )}
          {(['approved', 'live'] as Event['status'][]).includes(event.status) && (
            <Button type="button" onClick={onTakeDown} isLoading={actioning}
              className="bg-orange-600 hover:bg-orange-700 border-orange-600 hover:border-orange-700 text-white flex items-center gap-1.5">
              <AlertTriangle size={15} /> Take Down
            </Button>
          )}
        </div>
      </div>
    </div>
  )
}

// ─── Page ─────────────────────────────────────────────────────────────────────

export default function AdminEventsPage() {
  const router = useRouter()
  const [events, setEvents]       = useState<Event[]>([])
  const [loading, setLoading]     = useState(true)
  const [fetchError, setFetchError] = useState('')
  const [filter, setFilter]       = useState<FilterStatus>('all')
  const [selected, setSelected]   = useState<Event | null>(null)
  const [rejectTarget, setRejectTarget] = useState<Event | null>(null)
  const [actioning, setActioning] = useState(false)

  useEffect(() => {
    adminApi.get('/admin/events')
      .then((res) => setEvents(res.data.data))
      .catch(() => setFetchError('Failed to load events.'))
      .finally(() => setLoading(false))
  }, [])

  const updateEvent = (updated: Event) => {
    setEvents((prev) => prev.map((e) => (e.id === updated.id ? updated : e)))
    setSelected((s) => (s?.id === updated.id ? updated : s))
  }

  const handleApprove = async () => {
    if (!selected) return
    setActioning(true)
    try {
      const res = await adminApi.post(`/admin/events/${selected.id}/approve`)
      updateEvent(res.data.data)
    } catch { /* ignore */ }
    finally { setActioning(false) }
  }

  const handleTakeDown = async () => {
    if (!selected) return
    if (!window.confirm(`Take down "${selected.title}"? It will no longer be publicly visible.`)) return
    setActioning(true)
    try {
      const res = await adminApi.post(`/admin/events/${selected.id}/take-down`)
      updateEvent(res.data.data)
    } catch { /* ignore */ }
    finally { setActioning(false) }
  }

  const handleRejected = (updated: Event) => {
    updateEvent(updated)
    setRejectTarget(null)
  }

  const visible = filter === 'all' ? events : events.filter((e) => e.status === filter)

  const countFor = (s: FilterStatus) =>
    s === 'all' ? events.length : events.filter((e) => e.status === s).length

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <h1 className="text-xl font-semibold text-(--color-text)">Event Moderation</h1>
        <p className="mt-0.5 text-sm text-(--color-text-muted)">Review, approve, reject and take down events.</p>
      </div>

      {/* Filter tabs */}
      <div className="flex flex-wrap gap-2">
        {FILTER_TABS.map((tab) => {
          const count = countFor(tab.value)
          return (
            <button
              key={tab.value}
              onClick={() => setFilter(tab.value)}
              className={[
                'px-3 py-1.5 rounded-full text-sm font-medium border transition-colors',
                filter === tab.value
                  ? 'bg-(--color-primary) text-white border-(--color-primary)'
                  : 'bg-white text-(--color-text-muted) border-(--color-border) hover:border-(--color-primary) hover:text-(--color-primary)',
              ].join(' ')}
            >
              {tab.label}
              {!loading && <span className="ml-1.5 text-xs opacity-70">{count}</span>}
            </button>
          )
        })}
      </div>

      {/* Content */}
      <div className="rounded-xl border border-(--color-border) bg-white overflow-hidden">
        {loading ? (
          <div className="flex justify-center py-16"><Spinner /></div>
        ) : fetchError ? (
          <div className="py-12 text-center text-sm text-(--color-error)">{fetchError}</div>
        ) : visible.length === 0 ? (
          <div className="py-16 text-center text-sm text-(--color-text-muted)">No events found.</div>
        ) : (
          <div className="divide-y divide-(--color-border)">
            {visible.map((event) => (
              <div
                key={event.id}
                onClick={() => setSelected(event)}
                className="flex gap-4 p-4 hover:bg-(--color-surface)/50 cursor-pointer transition-colors items-center"
              >
                {/* Banner thumbnail */}
                <div className="shrink-0 w-20 h-14 rounded-lg overflow-hidden bg-(--color-surface) flex items-center justify-center">
                  {event.banner_url ? (
                    <img src={event.banner_url} alt="" className="w-full h-full object-cover" />
                  ) : (
                    <Calendar size={18} className="text-(--color-text-muted)" />
                  )}
                </div>

                {/* Info */}
                <div className="flex-1 min-w-0">
                  <div className="flex items-start justify-between gap-2">
                    <p className="font-medium text-(--color-text) truncate">{event.title}</p>
                    <span className={`shrink-0 inline-flex items-center rounded-full border px-2.5 py-0.5 text-xs font-medium ${STATUS_STYLES[event.status]}`}>
                      {STATUS_LABELS[event.status]}
                    </span>
                  </div>
                  <div className="mt-1 flex flex-wrap gap-x-3 gap-y-0.5 text-xs text-(--color-text-muted)">
                    {event.organizer && <span>{event.organizer.organization_name}</span>}
                    <span>·</span>
                    <span className="flex items-center gap-1">
                      <Calendar size={11} />
                      {new Date(event.event_date).toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' })}
                    </span>
                    <span>·</span>
                    <span className="flex items-center gap-1"><MapPin size={11} />{event.venue}</span>
                    {event.category && <><span>·</span><span className="flex items-center gap-1"><Tag size={11} />{event.category.name}</span></>}
                  </div>
                  {event.status === 'rejected' && event.rejection_reason && (
                    <p className="mt-1 text-xs text-(--color-error)">Reason: {event.rejection_reason}</p>
                  )}
                </div>

                {/* View Stats button */}
                <button
                  onClick={(e) => { e.stopPropagation(); router.push(`/admin/dashboard/events/${event.id}/stats`) }}
                  className="shrink-0 flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-(--color-border) text-xs font-medium text-(--color-text-muted) hover:border-(--color-primary) hover:text-(--color-primary) hover:bg-(--color-surface) transition-colors"
                >
                  <BarChart2 size={13} />
                  View Stats
                </button>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Detail + action modal */}
      {selected && !rejectTarget && (
        <DetailModal
          event={selected}
          onClose={() => setSelected(null)}
          onApprove={handleApprove}
          onReject={() => setRejectTarget(selected)}
          onTakeDown={handleTakeDown}
          actioning={actioning}
        />
      )}

      {/* Reject reason modal */}
      {rejectTarget && (
        <RejectModal
          event={rejectTarget}
          onClose={() => setRejectTarget(null)}
          onRejected={handleRejected}
        />
      )}
    </div>
  )
}
