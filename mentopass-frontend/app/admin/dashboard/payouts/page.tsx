'use client'

import { useState, useEffect, useCallback } from 'react'
import {
  CheckCircle2, XCircle, Clock, ChevronLeft, ChevronRight,
  ExternalLink, RefreshCw, AlertCircle,
} from 'lucide-react'
import adminApi from '@/lib/admin-api'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { Card, CardContent } from '@/components/ui/card'
import { Skeleton } from '@/components/ui/skeleton'
import { Alert, AlertDescription } from '@/components/ui/alert'
import type { PayoutSubmission } from '@/types'

const METHOD_LABELS: Record<string, string> = {
  bkash: 'bKash', nagad: 'Nagad', rocket: 'Rocket', bank_transfer: 'Bank Transfer',
}

function fmt(n: number | string) {
  return '৳' + Number(n).toLocaleString('en', { minimumFractionDigits: 0, maximumFractionDigits: 2 })
}

interface EventCommission {
  registered_count: number
  total_payable: number
  total_paid: number
  in_review: number
  current_due: number
  remaining_due_if_approved: number
  fully_settled_if_approved: boolean
  commission_applied: { type: string; value: number; source: string } | null
}

interface PendingSubmission extends PayoutSubmission {
  event_commission: EventCommission
}

// ─── Reject Modal ────────────────────────────────────────────────────────────

interface RejectModalProps {
  submission: PendingSubmission
  onClose: () => void
  onRejected: (id: number) => void
}

function RejectModal({ submission, onClose, onRejected }: RejectModalProps) {
  const [reason, setReason]     = useState('')
  const [submitting, setSubmitting] = useState(false)
  const [error, setError]       = useState('')

  useEffect(() => {
    const handler = (e: KeyboardEvent) => { if (e.key === 'Escape') onClose() }
    window.addEventListener('keydown', handler)
    return () => window.removeEventListener('keydown', handler)
  }, [onClose])

  const handleSubmit = async () => {
    if (!reason.trim()) { setError('Rejection reason is required.'); return }

    setError('')
    setSubmitting(true)
    try {
      await adminApi.post(`/admin/payouts/${submission.id}/reject`, { rejection_reason: reason.trim() })
      onRejected(submission.id)
      onClose()
    } catch (err: unknown) {
      const msg = (err as { response?: { data?: { message?: string } } })?.response?.data?.message
      setError(msg ?? 'Failed to reject. Please try again.')
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/50"
      onMouseDown={(e) => { if (e.target === e.currentTarget) onClose() }}
    >
      <div className="bg-white rounded-2xl w-full max-w-sm mx-4 shadow-2xl flex flex-col">
        <div className="px-6 pt-6 pb-4 border-b border-border">
          <h3 className="font-semibold text-foreground">Reject Payment Submission</h3>
          <p className="text-sm text-muted-foreground mt-0.5">
            Rejecting {fmt(submission.amount)} from {submission.organizer_name ?? 'Organizer'}
          </p>
        </div>
        <form onSubmit={(e) => { e.preventDefault(); void handleSubmit() }} className="flex flex-col">
          <div className="px-6 py-5 space-y-3">
            {error && (
              <Alert variant="destructive"><AlertDescription>{error}</AlertDescription></Alert>
            )}
            <div className="space-y-1.5">
              <label className="text-xs font-semibold text-foreground">Reason for rejection *</label>
              <textarea
                rows={3}
                maxLength={300}
                required
                value={reason}
                onChange={(e) => setReason(e.target.value)}
                placeholder="e.g. Transaction number not found, screenshot unclear, amount mismatch…"
                className="w-full border border-border rounded-lg px-3 py-2 text-sm resize-none focus:outline-none focus:ring-2 focus:ring-primary/30 focus:border-primary"
              />
              <p className="text-[11px] text-muted-foreground text-right">{reason.length}/300</p>
            </div>
          </div>
          <div className="px-6 py-4 border-t border-border flex justify-end gap-2">
            <Button type="button" variant="outline" size="sm" onClick={onClose}>Cancel</Button>
            <Button type="submit" variant="destructive" size="sm" isLoading={submitting}>
              Confirm Reject
            </Button>
          </div>
        </form>
      </div>
    </div>
  )
}

// ─── Pending Submission Card ─────────────────────────────────────────────────

interface PendingCardProps {
  submission: PendingSubmission
  onApproved: (id: number) => void
  onRejectClick: (submission: PendingSubmission) => void
}

function PendingCard({ submission, onApproved, onRejectClick }: PendingCardProps) {
  const [approving, setApproving] = useState(false)
  const [error, setError]         = useState('')

  const handleApprove = async () => {
    setApproving(true)
    setError('')
    try {
      await adminApi.post(`/admin/payouts/${submission.id}/approve`)
      onApproved(submission.id)
    } catch (err: unknown) {
      const msg = (err as { response?: { data?: { message?: string } } })?.response?.data?.message
      setError(msg ?? 'Approval failed. Please try again.')
    } finally {
      setApproving(false)
    }
  }

  const ec = submission.event_commission

  return (
    <Card className="overflow-hidden border-l-4 border-l-amber-400">
      {/* Head */}
      <div className="px-5 py-3 border-b border-border/50 flex items-center justify-between gap-3 bg-muted/20">
        <div className="flex items-center gap-3 min-w-0">
          <div className="w-9 h-9 rounded-full bg-blue-100 text-blue-700 flex items-center justify-center text-xs font-bold shrink-0">
            {(submission.organizer_name ?? 'O').charAt(0).toUpperCase()}
          </div>
          <div className="min-w-0">
            <p className="text-sm font-semibold text-foreground">{submission.organizer_name ?? 'Unknown Organizer'}</p>
            <p className="text-xs text-muted-foreground truncate">
              {submission.event_title} · {submission.payment_date
                ? new Date(submission.payment_date).toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' })
                : '—'}
            </p>
          </div>
        </div>
        <div className="flex items-center gap-2 shrink-0">
          <span className="text-xs text-muted-foreground">
            {new Date(submission.created_at).toLocaleDateString('en-GB', { day: 'numeric', month: 'short' })}
          </span>
          <Badge className="bg-amber-50 text-amber-700 border-amber-200">
            <Clock size={10} /> In Review
          </Badge>
        </div>
      </div>

      {/* Body: two columns */}
      <div className="grid grid-cols-1 sm:grid-cols-2 divide-y sm:divide-y-0 sm:divide-x divide-border/50">

        {/* Left: Payment Proof */}
        <div className="px-5 py-4 space-y-2">
          <p className="text-xs font-semibold text-muted-foreground uppercase tracking-wide mb-3">Payment Proof</p>
          <div className="flex justify-between text-sm">
            <span className="text-muted-foreground text-xs">Amount</span>
            <span className="font-bold text-foreground">{fmt(submission.amount)}</span>
          </div>
          <div className="flex justify-between text-sm">
            <span className="text-muted-foreground text-xs">Method</span>
            <span className="text-foreground text-xs">{METHOD_LABELS[submission.payment_method] ?? submission.payment_method}</span>
          </div>
          <div className="flex justify-between text-sm">
            <span className="text-muted-foreground text-xs">Transaction No.</span>
            <span className="text-foreground text-xs font-mono">{submission.transaction_number}</span>
          </div>
          {submission.sender_number && (
            <div className="flex justify-between text-sm">
              <span className="text-muted-foreground text-xs">Sender</span>
              <span className="text-foreground text-xs">{submission.sender_number}</span>
            </div>
          )}
          {submission.bank_name && (
            <div className="flex justify-between text-sm">
              <span className="text-muted-foreground text-xs">Bank</span>
              <span className="text-foreground text-xs">{submission.bank_name}</span>
            </div>
          )}
          <div className="flex justify-between text-sm">
            <span className="text-muted-foreground text-xs">Payment Date</span>
            <span className="text-foreground text-xs">
              {new Date(submission.payment_date).toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' })}
            </span>
          </div>
          {submission.payment_screenshot_url ? (
            <a
              href={submission.payment_screenshot_url}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 text-xs text-primary hover:underline mt-1"
            >
              <ExternalLink size={12} /> View Payment Screenshot
            </a>
          ) : (
            <p className="text-xs text-muted-foreground mt-1 italic">No screenshot uploaded</p>
          )}
        </div>

        {/* Right: Event Commission Balance */}
        <div className="px-5 py-4 space-y-2">
          <p className="text-xs font-semibold text-muted-foreground uppercase tracking-wide mb-3">Event Commission Balance</p>
          <div className="flex justify-between">
            <span className="text-muted-foreground text-xs">Total Payable</span>
            <span className="text-foreground text-xs font-medium">{fmt(ec.total_payable)}</span>
          </div>
          <div className="flex justify-between">
            <span className="text-muted-foreground text-xs">Already Paid</span>
            <span className="text-green-600 text-xs font-medium">{fmt(ec.total_paid)}</span>
          </div>
          <div className="flex justify-between">
            <span className="text-muted-foreground text-xs">This Submission</span>
            <span className="text-amber-600 text-xs font-medium">{fmt(submission.amount)}</span>
          </div>
          {ec.commission_applied && (
            <div className="flex justify-between">
              <span className="text-muted-foreground text-xs">Commission rate</span>
              <span className="flex items-center gap-1.5">
                <span className="text-foreground text-xs">
                  {ec.commission_applied.type === 'fixed'
                    ? `৳${ec.commission_applied.value}/reg`
                    : `${ec.commission_applied.value}%`}
                </span>
                <span className={[
                  'text-[10px] font-medium px-1.5 py-0.5 rounded-full border',
                  ec.commission_applied.source === 'event'     ? 'bg-purple-50 text-purple-700 border-purple-200' :
                  ec.commission_applied.source === 'organizer' ? 'bg-blue-50 text-blue-700 border-blue-200' :
                  'bg-gray-100 text-gray-500 border-gray-200',
                ].join(' ')}>
                  {ec.commission_applied.source === 'event' ? 'Event' :
                   ec.commission_applied.source === 'organizer' ? 'Org MOU' : 'Global'}
                </span>
              </span>
            </div>
          )}
          <div className="flex justify-between pt-2 mt-1 border-t border-border/50">
            <span className="text-xs font-semibold text-foreground">Remaining Due if Approved</span>
            <span className={['text-xs font-bold', ec.remaining_due_if_approved <= 0 ? 'text-green-600' : 'text-red-600'].join(' ')}>
              {fmt(ec.remaining_due_if_approved)}
              {ec.fully_settled_if_approved && ' ✓ Settled'}
            </span>
          </div>
        </div>
      </div>

      {/* Footer */}
      {error && (
        <div className="px-5 py-2 border-t border-border/50">
          <Alert variant="destructive"><AlertDescription>{error}</AlertDescription></Alert>
        </div>
      )}
      <div className="px-5 py-3 border-t border-border/50 flex items-center justify-between bg-muted/20">
        <p className="text-xs text-muted-foreground">Verify the transaction number and amount before approving.</p>
        <div className="flex gap-2">
          <Button
            size="sm"
            variant="outline"
            className="text-red-600 border-red-200 hover:bg-red-50"
            onClick={() => onRejectClick(submission)}
          >
            <XCircle size={13} /> Reject
          </Button>
          <Button
            size="sm"
            className="bg-green-600 hover:bg-green-700 text-white"
            isLoading={approving}
            onClick={handleApprove}
          >
            <CheckCircle2 size={13} /> Approve
          </Button>
        </div>
      </div>
    </Card>
  )
}

// ─── History Table ───────────────────────────────────────────────────────────

interface HistoryMeta {
  total: number
  page: number
  per_page: number
  last_page: number
}

function HistoryTable() {
  const [submissions, setSubmissions] = useState<PayoutSubmission[]>([])
  const [meta, setMeta]               = useState<HistoryMeta | null>(null)
  const [page, setPage]               = useState(1)
  const [loading, setLoading]         = useState(false)

  const loadHistory = useCallback(async (p: number) => {
    setLoading(true)
    try {
      const res = await adminApi.get(`/admin/payouts/history?page=${p}`)
      setSubmissions(res.data.data)
      setMeta(res.data.meta)
    } catch {
      // silent — history table failure shouldn't block the page
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => { loadHistory(page) }, [loadHistory, page])

  const statusBadge = (s: PayoutSubmission['status']) => {
    if (s === 'approved') return <Badge className="bg-green-50 text-green-700 border-green-200">Approved</Badge>
    return <Badge className="bg-red-50 text-red-700 border-red-200">Rejected</Badge>
  }

  if (loading && submissions.length === 0) {
    return (
      <div className="space-y-2">
        <Skeleton className="h-10 rounded" />
        <Skeleton className="h-10 rounded" />
        <Skeleton className="h-10 rounded" />
      </div>
    )
  }

  if (submissions.length === 0) {
    return (
      <Card>
        <CardContent className="py-10 text-center text-sm text-muted-foreground">
          No processed submissions yet.
        </CardContent>
      </Card>
    )
  }

  const start = meta ? (meta.page - 1) * meta.per_page + 1 : 1
  const end   = meta ? Math.min(meta.page * meta.per_page, meta.total) : submissions.length

  return (
    <Card className="overflow-hidden">
      <div className="overflow-x-auto">
        <table className="w-full text-sm">
          <thead className="bg-muted/40 border-b border-border">
            <tr>
              {['Organizer / Event', 'Method & TXN', 'Date', 'Amount', 'Status', 'Reviewed'].map((h) => (
                <th key={h} className="px-4 py-3 text-left text-xs font-semibold text-muted-foreground whitespace-nowrap">
                  {h}
                </th>
              ))}
            </tr>
          </thead>
          <tbody className="divide-y divide-border/50">
            {submissions.map((sub) => (
              <tr key={sub.id} className="hover:bg-muted/20 transition-colors">
                <td className="px-4 py-3">
                  <p className="font-medium text-foreground text-xs">{sub.organizer_name}</p>
                  <p className="text-muted-foreground text-xs truncate max-w-45">{sub.event_title}</p>
                </td>
                <td className="px-4 py-3">
                  <p className="text-xs text-foreground">{METHOD_LABELS[sub.payment_method] ?? sub.payment_method}</p>
                  <p className="text-xs text-muted-foreground font-mono">{sub.transaction_number}</p>
                </td>
                <td className="px-4 py-3 text-xs text-muted-foreground whitespace-nowrap">
                  {new Date(sub.payment_date).toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' })}
                </td>
                <td className="px-4 py-3 font-bold text-xs text-foreground whitespace-nowrap">
                  {fmt(sub.amount)}
                </td>
                <td className="px-4 py-3">
                  {statusBadge(sub.status)}
                  {sub.rejection_reason && (
                    <p className="text-[10px] text-red-500 mt-0.5 max-w-35 truncate" title={sub.rejection_reason}>
                      {sub.rejection_reason}
                    </p>
                  )}
                </td>
                <td className="px-4 py-3 text-xs text-muted-foreground whitespace-nowrap">
                  {sub.reviewed_at
                    ? new Date(sub.reviewed_at).toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' })
                    : '—'}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* Pagination */}
      {meta && meta.last_page > 1 && (
        <div className="px-4 py-3 border-t border-border flex items-center justify-between gap-3">
          <span className="text-xs text-muted-foreground">
            Showing {start}–{end} of {meta.total}
          </span>
          <div className="flex items-center gap-1">
            <button
              onClick={() => setPage((p) => Math.max(1, p - 1))}
              disabled={page <= 1}
              className="p-1.5 rounded hover:bg-muted/60 disabled:opacity-40 disabled:cursor-not-allowed transition-colors"
            >
              <ChevronLeft size={14} />
            </button>
            {Array.from({ length: meta.last_page }, (_, i) => i + 1).map((p) => (
              <button
                key={p}
                onClick={() => setPage(p)}
                className={[
                  'w-7 h-7 rounded text-xs font-medium transition-colors',
                  p === page
                    ? 'bg-primary text-white'
                    : 'hover:bg-muted/60 text-muted-foreground',
                ].join(' ')}
              >
                {p}
              </button>
            ))}
            <button
              onClick={() => setPage((p) => Math.min(meta.last_page, p + 1))}
              disabled={page >= meta.last_page}
              className="p-1.5 rounded hover:bg-muted/60 disabled:opacity-40 disabled:cursor-not-allowed transition-colors"
            >
              <ChevronRight size={14} />
            </button>
          </div>
        </div>
      )}
    </Card>
  )
}

// ─── Page ────────────────────────────────────────────────────────────────────

export default function AdminPayoutsPage() {
  const [pending, setPending]     = useState<PendingSubmission[]>([])
  const [loading, setLoading]     = useState(true)
  const [loadError, setLoadError] = useState('')
  const [rejectTarget, setRejectTarget] = useState<PendingSubmission | null>(null)
  const [historyKey, setHistoryKey] = useState(0)

  const loadPending = useCallback(async () => {
    setLoading(true)
    setLoadError('')
    try {
      const res = await adminApi.get('/admin/payouts/pending')
      setPending(res.data.data)
    } catch {
      setLoadError('Failed to load pending submissions.')
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => { loadPending() }, [loadPending])

  const handleApproved = (id: number) => {
    setPending((prev) => prev.filter((s) => s.id !== id))
    setHistoryKey((k) => k + 1)
  }

  const handleRejected = (id: number) => {
    setPending((prev) => prev.filter((s) => s.id !== id))
    setHistoryKey((k) => k + 1)
  }

  return (
    <div className="max-w-4xl mx-auto space-y-6">

      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-xl font-semibold text-foreground">Payout Approvals</h1>
          <p className="text-sm text-muted-foreground mt-0.5">Review and approve organizer commission payments</p>
        </div>
        <Button variant="outline" size="sm" onClick={loadPending}>
          <RefreshCw size={14} /> Refresh
        </Button>
      </div>

      {loadError && (
        <Alert variant="destructive"><AlertDescription>{loadError}</AlertDescription></Alert>
      )}

      {/* Pending Submissions */}
      <section className="space-y-3">
        <div className="flex items-center gap-2">
          <p className="text-xs font-semibold text-muted-foreground uppercase tracking-wide">Pending Approval</p>
          {!loading && (
            <span className={[
              'text-xs font-bold px-2 py-0.5 rounded-full',
              pending.length > 0
                ? 'bg-amber-100 text-amber-700'
                : 'bg-muted text-muted-foreground',
            ].join(' ')}>
              {pending.length}
            </span>
          )}
        </div>

        {loading ? (
          <div className="space-y-3">
            <Skeleton className="h-48 rounded-xl" />
            <Skeleton className="h-48 rounded-xl" />
          </div>
        ) : pending.length === 0 ? (
          <Card>
            <CardContent className="py-12 text-center">
              <AlertCircle size={32} className="mx-auto text-muted-foreground/40 mb-3" />
              <p className="text-sm text-muted-foreground">No pending submissions — all caught up.</p>
            </CardContent>
          </Card>
        ) : (
          pending.map((sub) => (
            <PendingCard
              key={sub.id}
              submission={sub}
              onApproved={handleApproved}
              onRejectClick={setRejectTarget}
            />
          ))
        )}
      </section>

      {/* Recently Processed */}
      <section className="space-y-3">
        <p className="text-xs font-semibold text-muted-foreground uppercase tracking-wide">Recently Processed</p>
        <HistoryTable key={historyKey} />
      </section>

      {/* Reject Modal */}
      {rejectTarget && (
        <RejectModal
          submission={rejectTarget}
          onClose={() => setRejectTarget(null)}
          onRejected={(id) => { handleRejected(id); setRejectTarget(null) }}
        />
      )}

    </div>
  )
}
