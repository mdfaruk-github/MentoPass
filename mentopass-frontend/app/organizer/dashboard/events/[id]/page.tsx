'use client'

import { useState, useEffect, useCallback } from 'react'
import { useRouter, useParams } from 'next/navigation'
import {
  ChevronLeft, Users, BadgeDollarSign, CreditCard,
  CheckCircle2, XCircle, ExternalLink, Download,
  CircleCheckBig, CircleAlert,
} from 'lucide-react'
import * as XLSX from 'xlsx'
import organizerApi from '@/lib/organizer-api'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { Card, CardContent, CardHeader } from '@/components/ui/card'
import { Skeleton } from '@/components/ui/skeleton'
import { Alert, AlertDescription } from '@/components/ui/alert'
import type { Event, Registration } from '@/types'

interface TierStat {
  id:             number
  name:           string
  price:          number
  quantity_total: number
  quantity_sold:  number
  available:      number
  revenue:        number
}

interface EventStats {
  total_registered:     number
  gross_revenue:        number
  payable_to_mentopass: number
  organizer_earnings:   number
  total_paid:           number
  due:                  number
  commission_type:      'percentage' | 'fixed'
  commission_value:     number
  tier_stats:           TierStat[]
}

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

const REG_BADGE: Record<Registration['status'], string> = {
  confirmed: 'bg-green-50 text-green-700 border-green-200',
  pending:   'bg-yellow-50 text-yellow-700 border-yellow-200',
  approved:  'bg-blue-50 text-blue-700 border-blue-200',
  rejected:  'bg-red-50 text-red-700 border-red-200',
}

const PAYMENT_LABELS: Record<string, string> = {
  bkash: 'bKash', nagad: 'Nagad', rocket: 'Rocket', bank_transfer: 'Bank Transfer',
}

type FilterStatus = 'all' | 'pending' | 'approved' | 'rejected'

export default function EventStatsPage() {
  const router  = useRouter()
  const { id }  = useParams<{ id: string }>()

  const [event, setEvent]               = useState<Event | null>(null)
  const [stats, setStats]               = useState<EventStats | null>(null)
  const [registrations, setRegistrations] = useState<Registration[]>([])
  const [loading, setLoading]           = useState(true)
  const [error, setError]               = useState('')
  const [filter, setFilter]               = useState<FilterStatus>('all')
  const [actionLoading, setActionLoading]   = useState<number | null>(null)
  const [actionError, setActionError]       = useState('')
  const [rejectTarget, setRejectTarget]     = useState<number | null>(null)
  const [rejectReason, setRejectReason]     = useState('')
  const [approveAllLoading, setApproveAllLoading] = useState(false)
  const [approveAllConfirm, setApproveAllConfirm] = useState(false)

  const loadData = useCallback(() => {
    setLoading(true)
    setError('')
    Promise.all([
      organizerApi.get(`/organizer/events/${id}`),
      organizerApi.get(`/organizer/events/${id}/stats`),
      organizerApi.get(`/organizer/events/${id}/registrations`),
    ])
      .then(([eventRes, statsRes, regRes]) => {
        setEvent(eventRes.data.data)
        setStats(statsRes.data.data)
        setRegistrations(regRes.data.data)
      })
      .catch(() => setError('Failed to load event.'))
      .finally(() => setLoading(false))
  }, [id])

  useEffect(() => { loadData() }, [loadData])

  const refreshStats = async () => {
    const res = await organizerApi.get(`/organizer/events/${id}/stats`)
    setStats(res.data.data)
  }

  const handleApprove = async (regId: number) => {
    setActionLoading(regId)
    setActionError('')
    try {
      await organizerApi.post(`/organizer/events/${id}/registrations/${regId}/approve`)
      setRegistrations((prev) => prev.map((r) =>
        r.id === regId ? { ...r, status: 'approved' as const } : r
      ))
      await refreshStats()
    } catch {
      setActionError('Failed to approve. Please try again.')
    } finally {
      setActionLoading(null)
    }
  }

  const handleApproveAll = () => {
    setApproveAllConfirm(true)
    setActionError('')
  }

  const confirmApproveAll = async () => {
    setApproveAllConfirm(false)
    setApproveAllLoading(true)
    setActionError('')
    try {
      await organizerApi.post(`/organizer/events/${id}/registrations/approve-all`)
      setRegistrations((prev) => prev.map((r) =>
        r.status === 'pending' ? { ...r, status: 'approved' as const } : r
      ))
      await refreshStats()
    } catch {
      setActionError('Failed to approve all. Please try again.')
    } finally {
      setApproveAllLoading(false)
    }
  }

  const handleReject = (regId: number) => {
    setRejectTarget(regId)
    setRejectReason('')
    setActionError('')
  }

  const confirmReject = async () => {
    if (!rejectTarget) return
    setActionLoading(rejectTarget)
    setActionError('')
    try {
      await organizerApi.post(
        `/organizer/events/${id}/registrations/${rejectTarget}/reject`,
        { rejection_reason: rejectReason.trim() || null }
      )
      const reason = rejectReason.trim() || null
      setRegistrations((prev) => prev.map((r) =>
        r.id === rejectTarget ? { ...r, status: 'rejected' as const, rejection_reason: reason } : r
      ))
      setRejectTarget(null)
      setRejectReason('')
      await refreshStats()
    } catch {
      setActionError('Failed to reject. Please try again.')
    } finally {
      setActionLoading(null)
    }
  }

  const filtered = filter === 'all'
    ? registrations
    : filter === 'approved'
      ? registrations.filter((r) => r.status === 'approved' || r.status === 'confirmed')
      : registrations.filter((r) => r.status === filter)

  const counts = {
    all:      registrations.length,
    pending:  registrations.filter((r) => r.status === 'pending').length,
    approved: registrations.filter((r) => r.status === 'approved' || r.status === 'confirmed').length,
    rejected: registrations.filter((r) => r.status === 'rejected').length,
  }

  if (loading) {
    return (
      <div className="max-w-3xl mx-auto space-y-5">
        <Skeleton className="h-8 w-64" />
        <div className="grid grid-cols-3 gap-4">
          {[1, 2, 3].map((i) => <Skeleton key={i} className="h-24 rounded-xl" />)}
        </div>
        <Skeleton className="h-48 rounded-xl" />
        <Skeleton className="h-64 rounded-xl" />
      </div>
    )
  }

  if (error || !event || !stats) {
    return (
      <div className="max-w-3xl mx-auto space-y-4">
        <Alert variant="destructive">
          <AlertDescription>{error || 'Event not found.'}</AlertDescription>
        </Alert>
        <Button variant="outline" size="sm" onClick={() => router.push('/organizer/dashboard/events')}>
          <ChevronLeft size={15} /> Back to My Events
        </Button>
      </div>
    )
  }

  const commissionLabel = stats.commission_type === 'percentage'
    ? `${stats.commission_value}% commission`
    : `৳${stats.commission_value} per registration`

  const filterLabel = filter.charAt(0).toUpperCase() + filter.slice(1)

  const exportExcel = () => {
    const today = new Date().toISOString().slice(0, 10)
    const rows = filtered.map((r) => ({
      'Name':             r.name,
      'Email':            r.email,
      'Phone':            r.phone,
      'Designation':      r.designation ?? '',
      'Organization':     r.organization ?? '',
      'Ticket Tier':      r.ticket_tier_name ?? '',
      'Status':           r.status.charAt(0).toUpperCase() + r.status.slice(1),
      'Payment Method':   r.payment_method ? (PAYMENT_LABELS[r.payment_method] ?? r.payment_method) : '',
      'Transaction No.':  r.transaction_number ?? '',
      'Sender Number':    r.sender_number ?? '',
      'Bank Name':        r.bank_name ?? '',
      'Amount Paid (৳)':  r.amount_paid ?? '',
      'Payment Date':     r.payment_date ? new Date(r.payment_date).toLocaleDateString('en-GB') : '',
      'Registered At':    new Date(r.created_at).toLocaleString('en-GB', {
        day: 'numeric', month: 'short', year: 'numeric',
        hour: '2-digit', minute: '2-digit',
      }),
    }))
    const ws = XLSX.utils.json_to_sheet(rows)
    const wb = XLSX.utils.book_new()
    XLSX.utils.book_append_sheet(wb, ws, 'Registrations')
    XLSX.writeFile(wb, `${event.title} - Registrations - ${filterLabel} - ${today}.xlsx`)
  }

  return (
    <div className="max-w-3xl mx-auto space-y-5">

      {/* Header */}
      <div className="flex items-start gap-3">
        <Button
          variant="ghost"
          size="icon-sm"
          onClick={() => router.push('/organizer/dashboard/events')}
          className="mt-0.5 shrink-0"
        >
          <ChevronLeft size={17} />
        </Button>
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-2 flex-wrap">
            <h1 className="text-xl font-semibold text-foreground truncate">{event.title}</h1>
            <Badge className={STATUS_CLASSES[event.status]}>{STATUS_LABELS[event.status]}</Badge>
          </div>
          <p className="mt-0.5 text-sm text-muted-foreground">
            {new Date(event.event_date).toLocaleDateString('en-GB', {
              day: 'numeric', month: 'long', year: 'numeric',
            })}{' · '}{event.venue}
          </p>
        </div>
      </div>

      {/* Approve All confirmation modal */}
      {approveAllConfirm && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40">
          <div className="bg-white rounded-xl shadow-xl w-full max-w-sm mx-4 p-5 space-y-4">
            <h2 className="text-sm font-semibold text-foreground">Approve All Pending</h2>
            <p className="text-sm text-muted-foreground">
              This will approve all <span className="font-semibold text-foreground">{counts.pending}</span> pending registration(s). This action cannot be undone.
            </p>
            <div className="flex justify-end gap-2">
              <Button
                variant="outline"
                size="sm"
                onClick={() => setApproveAllConfirm(false)}
              >
                Cancel
              </Button>
              <Button
                size="sm"
                className="bg-blue-600 hover:bg-blue-700 text-white"
                onClick={confirmApproveAll}
              >
                <CheckCircle2 size={14} /> Approve All
              </Button>
            </div>
          </div>
        </div>
      )}

      {/* Reject modal */}
      {rejectTarget !== null && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40">
          <div className="bg-white rounded-xl shadow-xl w-full max-w-sm mx-4 p-5 space-y-4">
            <h2 className="text-sm font-semibold text-foreground">Reject Registration</h2>
            <div className="space-y-1.5">
              <label className="text-xs font-medium text-muted-foreground">
                Reason <span className="text-muted-foreground font-normal">(optional)</span>
              </label>
              <textarea
                className="w-full rounded-lg border border-border text-sm px-3 py-2 resize-none focus:outline-none focus:ring-2 focus:ring-primary/30"
                rows={3}
                placeholder="e.g. Payment proof unclear, invalid transaction number…"
                value={rejectReason}
                onChange={(e) => setRejectReason(e.target.value)}
                maxLength={500}
                autoFocus
              />
              <p className="text-xs text-muted-foreground text-right">{rejectReason.length}/500</p>
            </div>
            <div className="flex justify-end gap-2">
              <Button
                variant="outline"
                size="sm"
                onClick={() => setRejectTarget(null)}
                disabled={actionLoading !== null}
              >
                Cancel
              </Button>
              <Button
                size="sm"
                variant="destructive"
                onClick={confirmReject}
                isLoading={actionLoading === rejectTarget}
              >
                Confirm Reject
              </Button>
            </div>
          </div>
        </div>
      )}

      {/* Rejection reason */}
      {event.status === 'rejected' && event.rejection_reason && (
        <Alert variant="destructive">
          <AlertDescription>
            <span className="font-medium">Rejection reason: </span>{event.rejection_reason}
          </AlertDescription>
        </Alert>
      )}

      {/* Stat cards */}
      <div className="grid grid-cols-1 sm:grid-cols-3 lg:grid-cols-5 gap-4">
        <StatCard
          icon={<Users size={19} />}
          iconClass="bg-blue-50 text-blue-600"
          label="Total Registered"
          value={String(stats.total_registered)}
          sub="approved + confirmed"
        />
        <StatCard
          icon={<BadgeDollarSign size={19} />}
          iconClass="bg-green-50 text-green-600"
          label="Gross Revenue"
          value={`৳${stats.gross_revenue.toLocaleString()}`}
          sub="total payments received"
        />
        <StatCard
          icon={<CreditCard size={19} />}
          iconClass="bg-orange-50 text-orange-600"
          label="Payable to MentoPass"
          value={`৳${stats.payable_to_mentopass.toLocaleString()}`}
          sub={commissionLabel}
        />
        <StatCard
          icon={<CircleCheckBig size={19} />}
          iconClass="bg-teal-50 text-teal-600"
          label="Total Paid"
          value={`৳${stats.total_paid.toLocaleString()}`}
          sub="paid to organizer"
        />
        <StatCard
          icon={<CircleAlert size={19} />}
          iconClass="bg-red-50 text-red-500"
          label="Due"
          value={`৳${stats.due.toLocaleString()}`}
          sub="pending payout"
        />
      </div>

      {/* Ticket tiers */}
      <Card>
        <CardHeader className="border-b px-4 py-3">
          <p className="font-semibold text-sm text-foreground">Ticket Tiers</p>
        </CardHeader>
        <div className="divide-y divide-border">
          {stats.tier_stats.map((tier) => (
            <div key={tier.id} className="px-4 py-3 flex items-start justify-between text-sm">
              <div>
                <p className="font-medium text-foreground">{tier.name}</p>
                <p className="text-xs text-muted-foreground mt-0.5">
                  {tier.quantity_sold} sold · {tier.available} remaining
                </p>
              </div>
              <div className="text-right">
                <p className="font-semibold text-foreground">
                  {(event.payment_mode === 'free' || tier.price === 0) ? 'Free' : `৳${tier.price.toLocaleString()}`}
                </p>
                {tier.revenue > 0 && (
                  <p className="text-xs font-medium text-green-600 mt-0.5">
                    ৳{tier.revenue.toLocaleString()} received
                  </p>
                )}
              </div>
            </div>
          ))}
        </div>
      </Card>

      {/* Registrations — inline */}
      <Card>
        <CardHeader className="border-b px-4 py-3">
          <div className="flex items-center justify-between gap-2">
            <p className="font-semibold text-sm text-foreground">Registrations</p>
            <div className="flex items-center gap-2">
              {counts.pending > 0 && (
                <Button
                  size="xs"
                  className="bg-blue-600 hover:bg-blue-700 text-white"
                  onClick={handleApproveAll}
                  isLoading={approveAllLoading}
                >
                  <CheckCircle2 size={13} /> Approve All ({counts.pending})
                </Button>
              )}
              {filtered.length > 0 && (
                <Button size="xs" className="bg-green-600 hover:bg-green-700 text-white" onClick={exportExcel}>
                  <Download size={13} /> Export Excel
                </Button>
              )}
            </div>
          </div>
        </CardHeader>

        {/* Filter tabs */}
        <div className="flex gap-0 border-b border-border overflow-x-auto px-2">
          {([
            { key: 'all',      label: 'All' },
            { key: 'pending',  label: 'Pending' },
            { key: 'approved', label: 'Approved' },
            { key: 'rejected', label: 'Rejected' },
          ] as { key: FilterStatus; label: string }[]).map(({ key, label }) => (
            <button
              key={key}
              type="button"
              onClick={() => setFilter(key)}
              className={[
                'px-4 py-2.5 text-sm font-medium border-b-2 whitespace-nowrap transition-colors',
                filter === key
                  ? 'border-primary text-primary'
                  : 'border-transparent text-muted-foreground hover:text-foreground',
              ].join(' ')}
            >
              {label}
              <span className="ml-1.5 text-xs text-muted-foreground">({counts[key]})</span>
            </button>
          ))}
        </div>

        {actionError && (
          <div className="px-4 pt-3">
            <Alert variant="destructive">
              <AlertDescription>{actionError}</AlertDescription>
            </Alert>
          </div>
        )}

        {/* List */}
        {filtered.length === 0 ? (
          <CardContent className="py-12 text-center text-sm text-muted-foreground">
            No registrations{filter !== 'all' ? ` with status "${filter}"` : ''} yet.
          </CardContent>
        ) : (
          <div className="p-4 space-y-3">
            {filtered.map((reg) => (
              <div key={reg.id} className="border border-border rounded-lg p-4">
                <div className="flex flex-col sm:flex-row sm:items-start gap-3">

                  {/* Info */}
                  <div className="flex-1 min-w-0 space-y-1">
                    <div className="flex items-center gap-2 flex-wrap">
                      <p className="font-semibold text-foreground text-sm">{reg.name}</p>
                      <Badge className={REG_BADGE[reg.status]}>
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
                        Tier: <span className="font-medium text-foreground">{reg.ticket_tier_name}</span>
                      </p>
                    )}
                    {reg.status === 'rejected' && reg.rejection_reason && (
                      <p className="text-xs text-destructive">
                        Reason: {reg.rejection_reason}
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
                    <div className="text-xs space-y-0.5 text-muted-foreground shrink-0 bg-muted/40 rounded-lg px-3 py-2 min-w-45">
                      <p className="font-semibold text-foreground mb-1">Payment Proof</p>
                      <p>Method: {PAYMENT_LABELS[reg.payment_method] ?? reg.payment_method}</p>
                      {reg.transaction_number && <p>TXN: {reg.transaction_number}</p>}
                      {reg.sender_number    && <p>From: {reg.sender_number}</p>}
                      {reg.bank_name        && <p>Bank: {reg.bank_name}</p>}
                      {reg.amount_paid != null && <p>Amount: ৳{reg.amount_paid.toLocaleString()}</p>}
                      {reg.payment_date     && <p>Date: {new Date(reg.payment_date).toLocaleDateString('en-GB')}</p>}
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

                  {/* Actions — pending only */}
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
              </div>
            ))}
          </div>
        )}
      </Card>

    </div>
  )
}

function StatCard({
  icon, iconClass, label, value, sub,
}: {
  icon: React.ReactNode
  iconClass: string
  label: string
  value: string
  sub: string
}) {
  return (
    <Card>
      <CardContent className="p-4 flex items-center gap-3">
        <div className={`rounded-lg p-2.5 shrink-0 ${iconClass}`}>
          {icon}
        </div>
        <div>
          <p className="text-xs text-muted-foreground">{label}</p>
          <p className="text-lg font-bold text-foreground">{value}</p>
          <p className="text-xs text-muted-foreground mt-0.5">{sub}</p>
        </div>
      </CardContent>
    </Card>
  )
}
