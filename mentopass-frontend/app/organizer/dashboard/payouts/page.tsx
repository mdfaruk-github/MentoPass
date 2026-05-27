'use client'

import { useState, useEffect, useCallback, useRef } from 'react'
import {
  DollarSign, ChevronDown, ChevronUp, CheckCircle2,
  Clock, AlertCircle, ExternalLink, RefreshCw,
} from 'lucide-react'
import organizerApi from '@/lib/organizer-api'
import { Button } from '@/components/ui/button'
import { Card, CardContent } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Skeleton } from '@/components/ui/skeleton'
import { Alert, AlertDescription } from '@/components/ui/alert'
import type { PayoutSummary, PayoutSubmission } from '@/types'

const METHOD_LABELS: Record<string, string> = {
  bkash: 'bKash', nagad: 'Nagad', rocket: 'Rocket', bank_transfer: 'Bank Transfer',
}

function fmt(n: number) {
  return '৳' + n.toLocaleString('en', { minimumFractionDigits: 0, maximumFractionDigits: 2 })
}

// ─── Pay Now Modal ──────────────────────────────────────────────────────────

interface PayModalProps {
  summary: PayoutSummary
  onClose: () => void
  onSuccess: () => void
}

function PayModal({ summary, onClose, onSuccess }: PayModalProps) {
  const [amount, setAmount]       = useState(String(summary.due > 0 ? summary.due : summary.total_payable))
  const [method, setMethod]       = useState('')
  const [txn, setTxn]             = useState('')
  const [sender, setSender]       = useState('')
  const [bankName, setBankName]   = useState('')
  const [payDate, setPayDate]     = useState(new Date().toISOString().split('T')[0])
  const [file, setFile]           = useState<File | null>(null)
  const [submitting, setSubmitting] = useState(false)
  const [error, setError]         = useState('')
  const fileRef = useRef<HTMLInputElement>(null)

  const handleSubmit = async () => {
    if (!method) { setError('Please select a payment method.'); return }
    if (!txn.trim()) { setError('Transaction number is required.'); return }

    setError('')
    setSubmitting(true)
    try {
      const form = new FormData()
      form.append('amount', amount)
      form.append('payment_method', method)
      form.append('transaction_number', txn.trim())
      if (sender.trim()) form.append('sender_number', sender.trim())
      if (bankName.trim()) form.append('bank_name', bankName.trim())
      form.append('payment_date', payDate)
      if (file) form.append('payment_screenshot', file)

      await organizerApi.post(`/organizer/events/${summary.event_id}/payouts`, form, {
        headers: { 'Content-Type': 'multipart/form-data' },
      })

      onSuccess()
      onClose()
    } catch (err: unknown) {
      const msg = (err as { response?: { data?: { message?: string } } })?.response?.data?.message
      setError(msg ?? 'Submission failed. Please try again.')
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/50"
      onMouseDown={(e) => { if (e.target === e.currentTarget) onClose() }}
    >
      <div className="bg-white rounded-2xl w-full max-w-md mx-4 max-h-[90vh] overflow-y-auto shadow-2xl flex flex-col">
        {/* Head */}
        <div className="px-6 pt-6 pb-4 border-b border-border">
          <h3 className="font-semibold text-foreground">Submit Commission Payment</h3>
          <p className="text-sm text-muted-foreground mt-0.5">{summary.event_title}</p>
        </div>

        <form onSubmit={(e) => { e.preventDefault(); void handleSubmit() }} className="flex flex-col flex-1">
          <div className="px-6 py-5 space-y-4 flex-1">

            {/* Summary box */}
            <div className="grid grid-cols-4 gap-2 bg-muted/50 rounded-xl p-4 border border-border">
              {[
                { label: 'Payable', value: fmt(summary.total_payable), color: '' },
                { label: 'Paid', value: fmt(summary.total_paid), color: 'text-green-600' },
                { label: 'In Review', value: fmt(summary.in_review), color: 'text-amber-600' },
                { label: 'Due', value: fmt(summary.due), color: summary.due > 0 ? 'text-red-600' : 'text-green-600' },
              ].map(({ label, value, color }) => (
                <div key={label} className="text-center">
                  <p className="text-[10px] text-muted-foreground mb-1">{label}</p>
                  <p className={['font-bold text-sm', color].join(' ')}>{value}</p>
                </div>
              ))}
            </div>

            {error && (
              <Alert variant="destructive">
                <AlertDescription>{error}</AlertDescription>
              </Alert>
            )}

            {/* Amount */}
            <div className="space-y-1.5">
              <label className="text-xs font-semibold text-foreground">Amount (৳) *</label>
              <input
                type="number"
                min="1"
                step="0.01"
                required
                value={amount}
                onChange={(e) => setAmount(e.target.value)}
                className="w-full border border-border rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-primary/30 focus:border-primary"
              />
              <p className="text-[11px] text-muted-foreground">You can pay any amount — partial payments are accepted.</p>
            </div>

            {/* Method + TXN */}
            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-1.5">
                <label className="text-xs font-semibold text-foreground">Payment Method *</label>
                <select
                  required
                  value={method}
                  onChange={(e) => setMethod(e.target.value)}
                  className="w-full border border-border rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-primary/30 focus:border-primary bg-white"
                >
                  <option value="">Select…</option>
                  <option value="bkash">bKash</option>
                  <option value="nagad">Nagad</option>
                  <option value="rocket">Rocket</option>
                  <option value="bank_transfer">Bank Transfer</option>
                </select>
              </div>
              <div className="space-y-1.5">
                <label className="text-xs font-semibold text-foreground">Transaction No. *</label>
                <input
                  type="text"
                  required
                  value={txn}
                  onChange={(e) => setTxn(e.target.value)}
                  placeholder="e.g. BK2024012345"
                  className="w-full border border-border rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-primary/30 focus:border-primary"
                />
              </div>
            </div>

            {/* Sender + Bank (conditional) */}
            {(method === 'bkash' || method === 'nagad' || method === 'rocket') && (
              <div className="space-y-1.5">
                <label className="text-xs font-semibold text-foreground">Sender Number</label>
                <input
                  type="text"
                  value={sender}
                  onChange={(e) => setSender(e.target.value)}
                  placeholder="+8801XXXXXXXXX"
                  className="w-full border border-border rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-primary/30 focus:border-primary"
                />
              </div>
            )}
            {method === 'bank_transfer' && (
              <div className="space-y-1.5">
                <label className="text-xs font-semibold text-foreground">Bank Name</label>
                <input
                  type="text"
                  value={bankName}
                  onChange={(e) => setBankName(e.target.value)}
                  placeholder="e.g. Dutch-Bangla Bank"
                  className="w-full border border-border rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-primary/30 focus:border-primary"
                />
              </div>
            )}

            {/* Date */}
            <div className="space-y-1.5">
              <label className="text-xs font-semibold text-foreground">Payment Date *</label>
              <input
                type="date"
                required
                value={payDate}
                onChange={(e) => setPayDate(e.target.value)}
                className="w-full border border-border rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-primary/30 focus:border-primary"
              />
            </div>

            {/* Screenshot upload */}
            <div className="space-y-1.5">
              <label className="text-xs font-semibold text-foreground">Payment Screenshot <span className="font-normal text-muted-foreground">(optional)</span></label>
              <div
                role="button"
                tabIndex={0}
                onClick={() => fileRef.current?.click()}
                onKeyDown={(e) => e.key === 'Enter' && fileRef.current?.click()}
                className={[
                  'border-2 border-dashed rounded-lg p-4 text-center cursor-pointer transition-colors',
                  file
                    ? 'border-green-400 bg-green-50'
                    : 'border-border hover:border-primary hover:bg-primary/5',
                ].join(' ')}
              >
                <input
                  ref={fileRef}
                  type="file"
                  accept="image/*"
                  className="hidden"
                  onChange={(e) => setFile(e.target.files?.[0] ?? null)}
                />
                {file ? (
                  <p className="text-xs text-green-700 font-medium">{file.name}</p>
                ) : (
                  <>
                    <p className="text-xs text-muted-foreground">Click to upload screenshot</p>
                    <p className="text-[11px] text-muted-foreground mt-1">JPG, PNG, WebP — max 5 MB</p>
                  </>
                )}
              </div>
            </div>

          </div>

          {/* Footer */}
          <div className="px-6 py-4 border-t border-border flex justify-end gap-2">
            <Button type="button" variant="outline" size="sm" onClick={onClose}>Cancel</Button>
            <Button type="submit" size="sm" isLoading={submitting}>
              <DollarSign size={14} /> Submit Payment
            </Button>
          </div>
        </form>
      </div>
    </div>
  )
}

// ─── Event Payout Card ──────────────────────────────────────────────────────

interface EventCardProps {
  summary: PayoutSummary
  onPayNow: (summary: PayoutSummary) => void
}

function EventPayoutCard({ summary, onPayNow }: EventCardProps) {
  const [showHistory, setShowHistory] = useState(false)
  const [submissions, setSubmissions] = useState<PayoutSubmission[]>([])
  const [loadingHistory, setLoadingHistory] = useState(false)

  const loadHistory = useCallback(async () => {
    if (submissions.length > 0) { setShowHistory(true); return }
    setLoadingHistory(true)
    try {
      const res = await organizerApi.get(`/organizer/events/${summary.event_id}/payouts`)
      setSubmissions(res.data.data.submissions)
      setShowHistory(true)
    } catch {
      setShowHistory(true)
    } finally {
      setLoadingHistory(false)
    }
  }, [summary.event_id, submissions.length])

  const toggleHistory = () => {
    if (showHistory) { setShowHistory(false) } else { loadHistory() }
  }

  const statusBadge = (s: PayoutSubmission['status']) => {
    if (s === 'approved') return <Badge className="bg-green-50 text-green-700 border-green-200">Approved</Badge>
    if (s === 'rejected') return <Badge className="bg-red-50 text-red-700 border-red-200">Rejected</Badge>
    return <Badge className="bg-amber-50 text-amber-700 border-amber-200">In Review</Badge>
  }

  return (
    <Card className="overflow-hidden">
      {/* Card top */}
      <div className="px-5 py-4 flex items-start justify-between gap-3 border-b border-border/50">
        <div>
          <p className="font-semibold text-sm text-foreground">{summary.event_title}</p>
          <p className="text-xs text-muted-foreground mt-0.5">
            {summary.event_date
              ? new Date(summary.event_date).toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' })
              : '—'}
          </p>
        </div>
        {summary.is_settled ? (
          <Badge className="bg-green-50 text-green-700 border-green-200 shrink-0">
            <CheckCircle2 size={11} /> Fully Settled
          </Badge>
        ) : summary.due > 0 ? (
          <Badge className="bg-red-50 text-red-700 border-red-200 shrink-0">
            <AlertCircle size={11} /> Due {fmt(summary.due)}
          </Badge>
        ) : (
          <Badge className="bg-amber-50 text-amber-700 border-amber-200 shrink-0">
            <Clock size={11} /> In Review
          </Badge>
        )}
      </div>

      {/* Stats row */}
      <div className="grid grid-cols-5 divide-x divide-border/50 border-b border-border/50">
        {[
          { label: 'Registered', value: String(summary.registered_count), color: '' },
          { label: 'Payable', value: fmt(summary.total_payable), color: '' },
          { label: 'Paid', value: fmt(summary.total_paid), color: 'text-green-600' },
          { label: 'In Review', value: fmt(summary.in_review), color: summary.in_review > 0 ? 'text-amber-600' : '' },
          { label: 'Due', value: fmt(summary.due), color: summary.due > 0 ? 'text-red-600' : 'text-green-600' },
        ].map(({ label, value, color }) => (
          <div key={label} className="py-3 text-center">
            <p className="text-[10px] text-muted-foreground mb-1">{label}</p>
            <p className={['font-bold text-sm', color].join(' ')}>{value}</p>
          </div>
        ))}
      </div>

      {/* Commission label */}
      {summary.commission_applied && (
        <div className="px-5 py-2 border-b border-border/50 flex items-center gap-2">
          <span className="text-[11px] text-muted-foreground">Commission:</span>
          <span className="text-[11px] font-medium text-foreground">
            {summary.commission_applied.type === 'fixed'
              ? `৳${summary.commission_applied.value} per registration`
              : `${summary.commission_applied.value}% of ticket revenue`}
          </span>
          <span className={[
            'text-[10px] font-medium px-1.5 py-0.5 rounded-full border',
            summary.commission_applied.source === 'event'
              ? 'bg-purple-50 text-purple-700 border-purple-200'
              : summary.commission_applied.source === 'organizer'
              ? 'bg-blue-50 text-blue-700 border-blue-200'
              : 'bg-gray-100 text-gray-500 border-gray-200',
          ].join(' ')}>
            {summary.commission_applied.source === 'event'
              ? 'Event rate'
              : summary.commission_applied.source === 'organizer'
              ? 'Agreement rate'
              : 'Standard rate'}
          </span>
        </div>
      )}

      {/* Actions */}
      <div className="px-5 py-3 flex items-center justify-between bg-muted/30">
        {!summary.is_settled ? (
          <Button
            size="sm"
            onClick={() => onPayNow(summary)}
            className="bg-primary hover:bg-primary/90"
          >
            <DollarSign size={13} /> Pay Now
          </Button>
        ) : (
          <span />
        )}
        <button
          type="button"
          onClick={toggleHistory}
          className="text-xs text-primary font-medium flex items-center gap-1 hover:underline"
        >
          {loadingHistory
            ? 'Loading…'
            : showHistory
            ? <><ChevronUp size={13} /> Hide History</>
            : <><ChevronDown size={13} /> View History</>}
        </button>
      </div>

      {/* Payment history */}
      {showHistory && (
        <div className="border-t border-border/50">
          <div className="px-5 py-2 bg-muted/20">
            <p className="text-[11px] font-semibold text-muted-foreground uppercase tracking-wide">Payment History</p>
          </div>
          {submissions.length === 0 ? (
            <p className="px-5 py-4 text-sm text-muted-foreground text-center">No payments submitted yet.</p>
          ) : (
            <div className="divide-y divide-border/50">
              {submissions.map((sub) => (
                <div key={sub.id} className="px-5 py-3 flex items-center gap-3">
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-medium text-foreground">
                      {METHOD_LABELS[sub.payment_method] ?? sub.payment_method} · TXN: {sub.transaction_number}
                    </p>
                    <p className="text-xs text-muted-foreground mt-0.5">
                      {new Date(sub.payment_date).toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' })}
                      {sub.reviewed_at ? ` · Reviewed ${new Date(sub.reviewed_at).toLocaleDateString('en-GB')}` : ''}
                      {sub.rejection_reason ? ` · Reason: ${sub.rejection_reason}` : ''}
                    </p>
                  </div>
                  <div className="flex items-center gap-3 shrink-0">
                    {statusBadge(sub.status)}
                    <span className="font-bold text-sm text-foreground">{fmt(Number(sub.amount))}</span>
                    {sub.payment_screenshot_url && (
                      <a
                        href={sub.payment_screenshot_url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="text-primary hover:underline"
                        title="View screenshot"
                      >
                        <ExternalLink size={13} />
                      </a>
                    )}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}
    </Card>
  )
}

// ─── Page ───────────────────────────────────────────────────────────────────

export default function OrganizerPayoutsPage() {
  const [summaries, setSummaries]   = useState<PayoutSummary[]>([])
  const [loading, setLoading]       = useState(true)
  const [loadError, setLoadError]   = useState('')
  const [payTarget, setPayTarget]   = useState<PayoutSummary | null>(null)

  const loadPayouts = useCallback(async () => {
    setLoading(true)
    setLoadError('')
    try {
      const res = await organizerApi.get('/organizer/payouts')
      setSummaries(res.data.data)
    } catch {
      setLoadError('Failed to load payout data. Please try again.')
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => { loadPayouts() }, [loadPayouts])

  const outstanding = summaries.filter((s) => !s.is_settled)
  const settled     = summaries.filter((s) => s.is_settled)

  if (loading) {
    return (
      <div className="max-w-3xl mx-auto space-y-5">
        <Skeleton className="h-7 w-40" />
        <Skeleton className="h-36 rounded-xl" />
        <Skeleton className="h-36 rounded-xl" />
      </div>
    )
  }

  return (
    <div className="max-w-3xl mx-auto space-y-6">

      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-xl font-semibold text-foreground">Payouts</h1>
          <p className="text-sm text-muted-foreground mt-0.5">Commission settlement per event — pay any amount, anytime</p>
        </div>
        <Button variant="outline" size="sm" onClick={loadPayouts}>
          <RefreshCw size={14} /> Refresh
        </Button>
      </div>

      {loadError && (
        <Alert variant="destructive"><AlertDescription>{loadError}</AlertDescription></Alert>
      )}

      {summaries.length === 0 && !loadError ? (
        <Card>
          <CardContent className="py-16 text-center text-sm text-muted-foreground">
            No approved events with commission data yet.
          </CardContent>
        </Card>
      ) : (
        <>
          {/* Outstanding */}
          {outstanding.length > 0 && (
            <section className="space-y-3">
              <p className="text-xs font-semibold text-muted-foreground uppercase tracking-wide">Outstanding</p>
              {outstanding.map((s) => (
                <EventPayoutCard key={s.event_id} summary={s} onPayNow={setPayTarget} />
              ))}
            </section>
          )}

          {/* Settled */}
          {settled.length > 0 && (
            <section className="space-y-3">
              <p className="text-xs font-semibold text-muted-foreground uppercase tracking-wide">Settled</p>
              {settled.map((s) => (
                <EventPayoutCard key={s.event_id} summary={s} onPayNow={setPayTarget} />
              ))}
            </section>
          )}
        </>
      )}

      {/* Pay Now Modal */}
      {payTarget && (
        <PayModal
          summary={payTarget}
          onClose={() => setPayTarget(null)}
          onSuccess={loadPayouts}
        />
      )}

    </div>
  )
}
