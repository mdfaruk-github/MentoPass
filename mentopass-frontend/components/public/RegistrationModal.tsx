'use client'

import { useState } from 'react'
import { X, CheckCircle2 } from 'lucide-react'
import type { Event, TicketTier } from '@/types'

interface Props {
  event: Event
  initialTier: TicketTier | null
  onClose: () => void
}

interface FormState {
  ticket_tier_id: string
  name: string
  email: string
  phone: string
  organization: string
  designation: string
  // manual payment proof
  payment_method: string
  transaction_number: string
  sender_number: string
  bank_name: string
  amount_paid: string
  payment_date: string
  payment_screenshot: File | null
}

const EMPTY: FormState = {
  ticket_tier_id: '',
  name: '', email: '', phone: '',
  organization: '', designation: '',
  payment_method: '', transaction_number: '',
  sender_number: '', bank_name: '',
  amount_paid: '', payment_date: '',
  payment_screenshot: null,
}

const PAYMENT_LABELS: Record<string, string> = {
  bkash: 'bKash', nagad: 'Nagad', rocket: 'Rocket', bank_transfer: 'Bank Transfer',
}

export default function RegistrationModal({ event, initialTier, onClose }: Props) {
  const [form, setForm]       = useState<FormState>({
    ...EMPTY,
    ticket_tier_id: initialTier ? String(initialTier.id) : '',
    payment_method: event.payment_mode === 'manual' ? 'bkash' : '',
  })
  const [errors, setErrors]   = useState<Record<string, string>>({})
  const [loading, setLoading] = useState(false)
  const [success, setSuccess] = useState<string | null>(null)

  const isManual   = event.payment_mode === 'manual'
  const isMobile   = ['bkash', 'nagad', 'rocket'].includes(form.payment_method)
  const isBank     = form.payment_method === 'bank_transfer'

  const patch = (p: Partial<FormState>) => setForm((f) => ({ ...f, ...p }))

  const validate = (): boolean => {
    const e: Record<string, string> = {}
    if (event.ticket_tiers.length > 0 && !form.ticket_tier_id)
      e.ticket_tier_id = 'Please select a tier.'
    if (!form.name.trim())  e.name  = 'Full name is required.'
    if (!form.email.trim()) e.email = 'Email is required.'
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email)) e.email = 'Enter a valid email.'
    if (!form.phone.trim()) e.phone = 'Phone number is required.'
    if (isManual) {
      if (!form.payment_method)         e.payment_method = 'Select a payment method.'
      if (!form.transaction_number.trim()) e.transaction_number = 'Transaction / reference number is required.'
      if (!form.amount_paid)            e.amount_paid = 'Amount paid is required.'
      if (!form.payment_date)           e.payment_date = 'Payment date is required.'
      if (isMobile && !form.sender_number.trim()) e.sender_number = 'Sender mobile number is required.'
      if (isBank && !form.bank_name.trim())       e.bank_name = 'Bank name is required.'
    }
    setErrors(e)
    return Object.keys(e).length === 0
  }

  const handleSubmit = async () => {
    if (!validate()) return
    setLoading(true)
    try {
      const fd = new window.FormData()
      if (form.ticket_tier_id) fd.append('ticket_tier_id', form.ticket_tier_id)
      fd.append('name',         form.name.trim())
      fd.append('email',        form.email.trim())
      fd.append('phone',        form.phone.trim())
      if (form.organization.trim()) fd.append('organization', form.organization.trim())
      if (form.designation.trim())  fd.append('designation',  form.designation.trim())
      if (isManual) {
        fd.append('payment_method',     form.payment_method)
        fd.append('transaction_number', form.transaction_number.trim())
        fd.append('amount_paid',        form.amount_paid)
        fd.append('payment_date',       form.payment_date)
        if (isMobile && form.sender_number.trim())
          fd.append('sender_number', form.sender_number.trim())
        if (isBank && form.bank_name.trim())
          fd.append('bank_name', form.bank_name.trim())
        if (form.payment_screenshot)
          fd.append('payment_screenshot', form.payment_screenshot)
      }

      const API = process.env.NEXT_PUBLIC_API_URL ?? 'http://localhost:8000/api/v1'
      const res = await fetch(`${API}/events/${event.slug}/register`, {
        method: 'POST',
        body: fd,
      })
      const json = await res.json()
      if (!res.ok) {
        const first = json.errors
          ? (Object.values(json.errors as Record<string, string[]>)[0]?.[0] ?? json.message)
          : json.message
        setErrors({ _global: first ?? 'Something went wrong.' })
        return
      }
      setSuccess(json.message)
    } catch {
      setErrors({ _global: 'Network error. Please try again.' })
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-black/50 px-0 sm:px-4">
      <div className="w-full sm:max-w-lg bg-white sm:rounded-2xl rounded-t-2xl shadow-2xl flex flex-col max-h-[92dvh]">

        {/* Header */}
        <div className="flex items-center justify-between px-5 py-4 border-b border-(--color-border) shrink-0">
          <div>
            <h2 className="text-base font-semibold text-(--color-text)">Register for Event</h2>
            <p className="text-xs text-(--color-text-muted) mt-0.5 line-clamp-1">{event.title}</p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-1.5 rounded-lg text-(--color-text-muted) hover:bg-(--color-surface) transition-colors"
            aria-label="Close"
          >
            <X size={18} />
          </button>
        </div>

        {/* Success state */}
        {success ? (
          <div className="flex flex-col items-center justify-center gap-4 py-12 px-6 text-center">
            <CheckCircle2 size={52} className="text-green-500" />
            <p className="text-base font-semibold text-(--color-text)">{success}</p>
            <button
              type="button"
              onClick={onClose}
              className="mt-2 px-6 py-2.5 bg-(--color-primary) text-white rounded-lg text-sm font-semibold hover:bg-blue-700 transition-colors"
            >
              Close
            </button>
          </div>
        ) : (
          <>
            {/* Scrollable body */}
            <div className="overflow-y-auto px-5 py-4 space-y-4 flex-1">

              {/* Tier selector */}
              {event.ticket_tiers.length > 0 && (
                <Field label="Registration Tier *" error={errors.ticket_tier_id}>
                  <select
                    value={form.ticket_tier_id}
                    onChange={(e) => patch({ ticket_tier_id: e.target.value })}
                    className={inputCls(!!errors.ticket_tier_id)}
                  >
                    <option value="">Select a tier…</option>
                    {event.ticket_tiers.map((t) => (
                      <option key={t.id} value={t.id} disabled={t.available <= 0}>
                        {t.name}
                        {event.payment_mode !== 'free' && t.price > 0 ? ` — ৳${t.price.toLocaleString()}` : ' — Free'}
                        {t.available <= 0 ? ' (Sold Out)' : ` (${t.available} left)`}
                      </option>
                    ))}
                  </select>
                </Field>
              )}

              {/* Standard fields */}
              <p className="text-xs font-semibold text-(--color-text-muted) uppercase tracking-wide pt-1">
                Your Details
              </p>

              <Field label="Full Name *" error={errors.name}>
                <input
                  type="text"
                  value={form.name}
                  onChange={(e) => patch({ name: e.target.value })}
                  placeholder="Your full name"
                  className={inputCls(!!errors.name)}
                />
              </Field>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <Field label="Email *" error={errors.email}>
                  <input
                    type="email"
                    value={form.email}
                    onChange={(e) => patch({ email: e.target.value })}
                    placeholder="you@example.com"
                    className={inputCls(!!errors.email)}
                  />
                </Field>
                <Field label="Phone *" error={errors.phone}>
                  <input
                    type="tel"
                    value={form.phone}
                    onChange={(e) => patch({ phone: e.target.value })}
                    placeholder="01XXXXXXXXX"
                    className={inputCls(!!errors.phone)}
                  />
                </Field>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <Field label="Organization">
                  <input
                    type="text"
                    value={form.organization}
                    onChange={(e) => patch({ organization: e.target.value })}
                    placeholder="Company / institution"
                    className={inputCls(false)}
                  />
                </Field>
                <Field label="Designation">
                  <input
                    type="text"
                    value={form.designation}
                    onChange={(e) => patch({ designation: e.target.value })}
                    placeholder="Your role / title"
                    className={inputCls(false)}
                  />
                </Field>
              </div>

              {/* Payment Proof — manual only */}
              {isManual && (
                <>
                  <p className="text-xs font-semibold text-(--color-text-muted) uppercase tracking-wide pt-1">
                    Payment Details
                  </p>

                  <Field label="Payment Method *" error={errors.payment_method}>
                    <select
                      value={form.payment_method}
                      onChange={(e) => patch({ payment_method: e.target.value, sender_number: '', bank_name: '' })}
                      className={inputCls(!!errors.payment_method)}
                    >
                      <option value="">Select method…</option>
                      {Object.entries(PAYMENT_LABELS).map(([v, l]) => (
                        <option key={v} value={v}>{l}</option>
                      ))}
                    </select>
                  </Field>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <Field label="Transaction / Reference No. *" error={errors.transaction_number}>
                      <input
                        type="text"
                        value={form.transaction_number}
                        onChange={(e) => patch({ transaction_number: e.target.value })}
                        placeholder="TXN ID or reference"
                        className={inputCls(!!errors.transaction_number)}
                      />
                    </Field>
                    <Field label="Amount Paid (৳) *" error={errors.amount_paid}>
                      <input
                        type="number"
                        min={0}
                        value={form.amount_paid}
                        onChange={(e) => patch({ amount_paid: e.target.value })}
                        placeholder="0"
                        className={inputCls(!!errors.amount_paid)}
                      />
                    </Field>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    {isMobile && (
                      <Field label="Sender Mobile Number *" error={errors.sender_number}>
                        <input
                          type="tel"
                          value={form.sender_number}
                          onChange={(e) => patch({ sender_number: e.target.value })}
                          placeholder="01XXXXXXXXX"
                          className={inputCls(!!errors.sender_number)}
                        />
                      </Field>
                    )}
                    {isBank && (
                      <Field label="Bank Name *" error={errors.bank_name}>
                        <input
                          type="text"
                          value={form.bank_name}
                          onChange={(e) => patch({ bank_name: e.target.value })}
                          placeholder="e.g. Dutch-Bangla Bank"
                          className={inputCls(!!errors.bank_name)}
                        />
                      </Field>
                    )}
                    <Field label="Payment Date *" error={errors.payment_date}>
                      <input
                        type="date"
                        value={form.payment_date}
                        onChange={(e) => patch({ payment_date: e.target.value })}
                        className={inputCls(!!errors.payment_date)}
                      />
                    </Field>
                  </div>

                  <Field label="Screenshot / Document (optional)">
                    <input
                      type="file"
                      accept="image/jpeg,image/png,image/webp,application/pdf"
                      onChange={(e) => patch({ payment_screenshot: e.target.files?.[0] ?? null })}
                      className="text-sm text-(--color-text-muted) file:mr-3 file:rounded file:border-0 file:bg-(--color-surface) file:px-3 file:py-1.5 file:text-sm file:font-medium file:text-(--color-text) hover:file:bg-blue-50"
                    />
                  </Field>
                </>
              )}

              {errors._global && (
                <p className="text-sm text-red-600 bg-red-50 rounded-lg px-3 py-2">{errors._global}</p>
              )}
            </div>

            {/* Footer */}
            <div className="px-5 py-4 border-t border-(--color-border) shrink-0">
              <button
                type="button"
                onClick={handleSubmit}
                disabled={loading}
                className="w-full py-3 rounded-xl bg-(--color-primary) text-white text-sm font-semibold hover:bg-blue-700 transition-colors disabled:opacity-60 disabled:cursor-not-allowed"
              >
                {loading
                  ? 'Submitting…'
                  : event.payment_mode === 'free'
                  ? 'Confirm Registration'
                  : 'Submit Registration'}
              </button>
            </div>
          </>
        )}
      </div>
    </div>
  )
}

// ── Helpers ───────────────────────────────────────────────────────────────────

function inputCls(hasError: boolean) {
  return [
    'w-full h-9 rounded-lg border bg-transparent px-3 text-sm outline-none transition-colors',
    'focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20',
    hasError ? 'border-red-400 ring-2 ring-red-400/20' : 'border-(--color-border)',
  ].join(' ')
}

function Field({
  label, error, children,
}: {
  label: string
  error?: string
  children: React.ReactNode
}) {
  return (
    <div className="flex flex-col gap-1">
      <label className="text-xs font-medium text-(--color-text)">{label}</label>
      {children}
      {error && <p className="text-xs text-red-500">{error}</p>}
    </div>
  )
}
