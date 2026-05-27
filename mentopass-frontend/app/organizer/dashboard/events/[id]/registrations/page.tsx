'use client'

import { useState, useEffect, useCallback } from 'react'
import { useRouter, useParams } from 'next/navigation'
import { ChevronLeft, CheckCircle2, XCircle, ExternalLink, RefreshCw } from 'lucide-react'
import organizerApi from '@/lib/organizer-api'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { Card, CardContent, CardHeader } from '@/components/ui/card'
import { Skeleton } from '@/components/ui/skeleton'
import { Alert, AlertDescription } from '@/components/ui/alert'
import type { Event, Registration } from '@/types'

const STATUS_BADGE: Record<Registration['status'], string> = {
  confirmed: 'bg-green-50 text-green-700 border-green-200',
  pending:   'bg-yellow-50 text-yellow-700 border-yellow-200',
  approved:  'bg-blue-50 text-blue-700 border-blue-200',
  rejected:  'bg-red-50 text-red-700 border-red-200',
}

const PAYMENT_LABELS: Record<string, string> = {
  bkash: 'bKash', nagad: 'Nagad', rocket: 'Rocket', bank_transfer: 'Bank Transfer',
}

type FilterStatus = 'all' | Registration['status']

export default function RegistrationsPage() {
  const router    = useRouter()
  const { id }    = useParams<{ id: string }>()

  const [event, setEvent]               = useState<Event | null>(null)
  const [registrations, setRegistrations] = useState<Registration[]>([])
  const [loading, setLoading]           = useState(true)
  const [loadError, setLoadError]       = useState('')
  const [filter, setFilter]             = useState<FilterStatus>('all')
  const [actionLoading, setActionLoading] = useState<number | null>(null)
  const [actionError, setActionError]   = useState('')

  const loadData = useCallback(() => {
    setLoading(true)
    setLoadError('')
    Promise.all([
      organizerApi.get(`/organizer/events/${id}`),
      organizerApi.get(`/organizer/events/${id}/registrations`),
    ])
      .then(([eventRes, regRes]) => {
        setEvent(eventRes.data.data)
        setRegistrations(regRes.data.data)
      })
      .catch(() => setLoadError('Failed to load registrations.'))
      .finally(() => setLoading(false))
  }, [id])

  useEffect(() => { loadData() }, [loadData])

  const handleApprove = async (regId: number) => {
    setActionLoading(regId)
    setActionError('')
    try {
      await organizerApi.post(`/organizer/events/${id}/registrations/${regId}/approve`)
      setRegistrations((prev) => prev.map((r) =>
        r.id === regId ? { ...r, status: 'approved' } : r
      ))
    } catch {
      setActionError('Failed to approve. Please try again.')
    } finally {
      setActionLoading(null)
    }
  }

  const handleReject = async (regId: number) => {
    if (!window.confirm('Reject this registration?')) return
    setActionLoading(regId)
    setActionError('')
    try {
      await organizerApi.post(`/organizer/events/${id}/registrations/${regId}/reject`)
      setRegistrations((prev) => prev.map((r) =>
        r.id === regId ? { ...r, status: 'rejected' } : r
      ))
    } catch {
      setActionError('Failed to reject. Please try again.')
    } finally {
      setActionLoading(null)
    }
  }

  const filtered = filter === 'all'
    ? registrations
    : registrations.filter((r) => r.status === filter)

  const counts = {
    all:       registrations.length,
    pending:   registrations.filter((r) => r.status === 'pending').length,
    approved:  registrations.filter((r) => r.status === 'approved').length,
    confirmed: registrations.filter((r) => r.status === 'confirmed').length,
    rejected:  registrations.filter((r) => r.status === 'rejected').length,
  }

  if (loading) {
    return (
      <div className="max-w-4xl mx-auto space-y-5">
        <Skeleton className="h-8 w-64" />
        <Skeleton className="h-10 w-full rounded-xl" />
        <Skeleton className="h-64 rounded-xl" />
      </div>
    )
  }

  if (loadError) {
    return (
      <div className="max-w-4xl mx-auto space-y-4">
        <Alert variant="destructive"><AlertDescription>{loadError}</AlertDescription></Alert>
        <Button variant="outline" size="sm" onClick={() => router.push('/organizer/dashboard/events')}>
          <ChevronLeft size={15} /> Back to My Events
        </Button>
      </div>
    )
  }

  return (
    <div className="max-w-4xl mx-auto space-y-5">

      {/* Header */}
      <div className="flex items-start gap-3">
        <Button
          variant="ghost"
          size="icon-sm"
          onClick={() => router.push(`/organizer/dashboard/events/${id}`)}
          className="mt-0.5 shrink-0"
        >
          <ChevronLeft size={17} />
        </Button>
        <div className="flex-1 min-w-0">
          <h1 className="text-xl font-semibold text-foreground">Registrations</h1>
          {event && (
            <p className="text-sm text-muted-foreground mt-0.5 truncate">{event.title}</p>
          )}
        </div>
        <Button variant="outline" size="sm" onClick={loadData}>
          <RefreshCw size={14} /> Refresh
        </Button>
      </div>

      {actionError && (
        <Alert variant="destructive"><AlertDescription>{actionError}</AlertDescription></Alert>
      )}

      {/* Filter tabs */}
      <div className="flex gap-1 border-b border-border overflow-x-auto">
        {([
          { key: 'all',       label: 'All' },
          { key: 'pending',   label: 'Pending' },
          { key: 'approved',  label: 'Approved' },
          { key: 'confirmed', label: 'Confirmed' },
          { key: 'rejected',  label: 'Rejected' },
        ] as { key: FilterStatus; label: string }[]).map(({ key, label }) => (
          <button
            key={key}
            type="button"
            onClick={() => setFilter(key)}
            className={[
              'px-4 py-2 text-sm font-medium border-b-2 whitespace-nowrap transition-colors',
              filter === key
                ? 'border-primary text-primary'
                : 'border-transparent text-muted-foreground hover:text-foreground',
            ].join(' ')}
          >
            {label}
            <span className="ml-1.5 text-xs text-muted-foreground">
              ({counts[key]})
            </span>
          </button>
        ))}
      </div>

      {/* List */}
      {filtered.length === 0 ? (
        <Card>
          <CardContent className="py-12 text-center text-sm text-muted-foreground">
            No registrations{filter !== 'all' ? ` with status "${filter}"` : ''} yet.
          </CardContent>
        </Card>
      ) : (
        <div className="space-y-3">
          {filtered.map((reg) => (
            <Card key={reg.id}>
              <CardContent className="p-4">
                <div className="flex flex-col sm:flex-row sm:items-start gap-3">

                  {/* Info */}
                  <div className="flex-1 min-w-0 space-y-1">
                    <div className="flex items-center gap-2 flex-wrap">
                      <p className="font-semibold text-foreground text-sm">{reg.name}</p>
                      <Badge className={STATUS_BADGE[reg.status]}>
                        {reg.status.charAt(0).toUpperCase() + reg.status.slice(1)}
                      </Badge>
                    </div>
                    <p className="text-xs text-muted-foreground">{reg.email} · {reg.phone}</p>
                    {(reg.organization || reg.designation) && (
                      <p className="text-xs text-muted-foreground">
                        {[reg.designation, reg.organization].filter(Boolean).join(', ')}
                      </p>
                    )}
                    {reg.ticket_tier_name && (
                      <p className="text-xs text-muted-foreground">
                        Tier: <span className="text-foreground font-medium">{reg.ticket_tier_name}</span>
                      </p>
                    )}
                    <p className="text-xs text-muted-foreground">
                      {new Date(reg.created_at).toLocaleString('en-GB', {
                        day: 'numeric', month: 'short', year: 'numeric',
                        hour: '2-digit', minute: '2-digit',
                      })}
                    </p>
                  </div>

                  {/* Payment proof */}
                  {reg.payment_method && (
                    <div className="text-xs space-y-0.5 text-muted-foreground shrink-0 bg-muted/40 rounded-lg px-3 py-2 min-w-[180px]">
                      <p className="font-semibold text-foreground mb-1">Payment Proof</p>
                      <p>Method: {PAYMENT_LABELS[reg.payment_method] ?? reg.payment_method}</p>
                      {reg.transaction_number && <p>TXN: {reg.transaction_number}</p>}
                      {reg.sender_number  && <p>From: {reg.sender_number}</p>}
                      {reg.bank_name      && <p>Bank: {reg.bank_name}</p>}
                      {reg.amount_paid    != null && <p>Amount: ৳{reg.amount_paid.toLocaleString()}</p>}
                      {reg.payment_date   && <p>Date: {new Date(reg.payment_date).toLocaleDateString('en-GB')}</p>}
                      {reg.payment_screenshot_url && (
                        <a
                          href={reg.payment_screenshot_url}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-1 text-primary hover:underline mt-1"
                        >
                          <ExternalLink size={11} /> View Screenshot
                        </a>
                      )}
                    </div>
                  )}

                  {/* Actions */}
                  {reg.status === 'pending' && (
                    <div className="flex sm:flex-col gap-2 shrink-0">
                      <Button
                        size="sm"
                        className="bg-green-600 hover:bg-green-700 text-white"
                        onClick={() => handleApprove(reg.id)}
                        isLoading={actionLoading === reg.id}
                      >
                        <CheckCircle2 size={14} /> Approve
                      </Button>
                      <Button
                        size="sm"
                        variant="destructive"
                        onClick={() => handleReject(reg.id)}
                        isLoading={actionLoading === reg.id}
                      >
                        <XCircle size={14} /> Reject
                      </Button>
                    </div>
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
