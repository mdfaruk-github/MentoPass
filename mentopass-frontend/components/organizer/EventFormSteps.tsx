'use client'

import { useState, useRef, useEffect } from 'react'
import { Plus, Trash2, ImageIcon } from 'lucide-react'
import { cn } from '@/lib/utils'
import { Button } from '@/components/ui/button'
import FormInput from '@/components/ui/FormInput'
import { Label } from '@/components/ui/label'
import { Textarea } from '@/components/ui/textarea'
import { Card, CardContent } from '@/components/ui/card'
import { Separator } from '@/components/ui/separator'
import RichTextEditor from '@/components/ui/RichTextEditor'
import type { Category } from '@/types'

// ─── Constants & Types ────────────────────────────────────────────────────────

export const MAX_BANNER_BYTES = 5 * 1024 * 1024

export const STEPS = [
  'Basic Info',
  'Description',
  'Banner',
  'Ticket Tiers',
  'Refund Policy',
  'Review & Submit',
]

export const EMPTY_TIER: TierForm = {
  name: '', price: '0', total_quantity: '',
  description: '', sale_start: '', sale_end: '', per_order_limit: '',
}

export interface TierForm {
  name: string
  price: string
  total_quantity: string
  description: string
  sale_start: string
  sale_end: string
  per_order_limit: string
}

export interface EventFormData {
  title: string
  category_id: string
  event_date: string
  start_time: string
  end_time: string
  venue: string
  address: string
  payment_mode: 'free' | 'manual' | 'gateway'
  payment_instructions: string
  description: string
  banner: File | null
  existingBannerUrl: string | null
  ticket_tiers: TierForm[]
  refund_policy: string
}

// ─── Shared: styled native select ────────────────────────────────────────────

function SelectField({
  label, value, onChange, error, children,
}: {
  label: string
  value: string
  onChange: (v: string) => void
  error?: string
  children: React.ReactNode
}) {
  return (
    <div className="flex flex-col gap-1.5">
      <Label>{label}</Label>
      <select
        value={value}
        onChange={(e) => onChange(e.target.value)}
        aria-invalid={!!error}
        className={cn(
          'h-9 w-full rounded-lg border border-input bg-transparent px-2.5 text-sm outline-none transition-colors',
          'focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50',
          error && 'border-destructive ring-3 ring-destructive/20',
        )}
      >
        {children}
      </select>
      {error && <p className="text-xs text-destructive">{error}</p>}
    </div>
  )
}

// ─── Step 1 — Basic Info ──────────────────────────────────────────────────────

export function StepBasicInfo({
  data, onChange, errors, categories,
}: {
  data: EventFormData
  onChange: (patch: Partial<EventFormData>) => void
  errors: Record<string, string>
  categories: Category[]
}) {
  return (
    <div className="space-y-4">
      <FormInput
        label="Event Title *"
        value={data.title}
        onChange={(e) => onChange({ title: e.target.value })}
        placeholder="e.g. DhakaConf 2026"
        error={errors.title}
      />

      <SelectField
        label="Category *"
        value={data.category_id}
        onChange={(v) => onChange({ category_id: v })}
        error={errors.category_id}
      >
        <option value="">Select a category</option>
        {categories.map((c) => (
          <option key={c.id} value={c.id}>{c.name}</option>
        ))}
      </SelectField>

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <FormInput
          label="Event Date *"
          type="date"
          value={data.event_date}
          onChange={(e) => onChange({ event_date: e.target.value })}
          error={errors.event_date}
        />
        <FormInput
          label="Start Time *"
          type="time"
          value={data.start_time}
          onChange={(e) => onChange({ start_time: e.target.value })}
          error={errors.start_time}
        />
        <FormInput
          label="End Time"
          type="time"
          value={data.end_time}
          onChange={(e) => onChange({ end_time: e.target.value })}
        />
      </div>

      <FormInput
        label="Venue *"
        value={data.venue}
        onChange={(e) => onChange({ venue: e.target.value })}
        placeholder="e.g. Bashundhara Convention City"
        error={errors.venue}
      />

      <div className="flex flex-col gap-1.5">
        <Label htmlFor="address">Address *</Label>
        <Textarea
          id="address"
          value={data.address}
          onChange={(e) => onChange({ address: e.target.value })}
          rows={2}
          placeholder="Full address including area and city"
          aria-invalid={!!errors.address}
          className={cn('resize-none', errors.address && 'border-destructive')}
        />
        {errors.address && <p className="text-xs text-destructive">{errors.address}</p>}
      </div>

      {/* Payment Mode */}
      <div className="flex flex-col gap-2 pt-1">
        <Label>Registration / Payment Mode *</Label>
        <div className="flex flex-col sm:flex-row gap-2">
          {(['free', 'manual', 'gateway'] as const).map((mode) => {
            const labels = { free: 'Free', manual: 'Manual Payment', gateway: 'Payment Gateway' }
            const descs  = {
              free:    'No payment required — confirm automatically.',
              manual:  'Attendees pay offline (bKash, bank, etc.) and submit proof.',
              gateway: 'Coming soon — online payment integration.',
            }
            const isDisabled = mode === 'gateway'
            return (
              <button
                key={mode}
                type="button"
                disabled={isDisabled}
                onClick={() => !isDisabled && onChange({ payment_mode: mode, payment_instructions: '' })}
                className={cn(
                  'flex-1 rounded-lg border px-3 py-2.5 text-left text-sm transition-colors',
                  data.payment_mode === mode
                    ? 'border-primary bg-primary/5 text-primary'
                    : 'border-border text-muted-foreground hover:border-primary/50',
                  isDisabled && 'opacity-40 cursor-not-allowed',
                )}
              >
                <p className="font-semibold">{labels[mode]}</p>
                <p className="text-xs mt-0.5 leading-snug">{descs[mode]}</p>
              </button>
            )
          })}
        </div>
        {errors.payment_mode && <p className="text-xs text-destructive">{errors.payment_mode}</p>}
      </div>

      {data.payment_mode === 'manual' && (
        <div className="flex flex-col gap-1.5">
          <Label htmlFor="payment_instructions">Payment Instructions *</Label>
          <p className="text-xs text-muted-foreground">
            Tell attendees how and where to pay (account number, bKash personal number, etc.).
          </p>
          <Textarea
            id="payment_instructions"
            value={data.payment_instructions}
            onChange={(e) => onChange({ payment_instructions: e.target.value })}
            rows={3}
            placeholder="e.g. Send payment to bKash: 01XXXXXXXXX (Personal). Use your name as reference."
            aria-invalid={!!errors.payment_instructions}
            className={cn('resize-none', errors.payment_instructions && 'border-destructive')}
          />
          {errors.payment_instructions && (
            <p className="text-xs text-destructive">{errors.payment_instructions}</p>
          )}
        </div>
      )}
    </div>
  )
}

// ─── Step 2 — Description ─────────────────────────────────────────────────────

export function StepDescription({
  data, onChange, errors,
}: {
  data: EventFormData
  onChange: (patch: Partial<EventFormData>) => void
  errors: Record<string, string>
}) {
  return (
    <div className="space-y-2">
      <Label>Event Description *</Label>
      <p className="text-xs text-muted-foreground">
        Supports headings, bold, lists, and blockquotes.
      </p>
      <RichTextEditor
        value={data.description}
        onChange={(html) => onChange({ description: html })}
        error={errors.description}
      />
    </div>
  )
}

// ─── Step 3 — Banner ──────────────────────────────────────────────────────────

export function StepBanner({
  data, onChange, errors,
}: {
  data: EventFormData
  onChange: (patch: Partial<EventFormData>) => void
  errors: Record<string, string>
}) {
  const inputRef = useRef<HTMLInputElement>(null)
  const [preview, setPreview] = useState<string | null>(null)

  const handleFile = (file: File | null) => {
    if (file && file.size > MAX_BANNER_BYTES) {
      onChange({ banner: null })
      setPreview(null)
      if (inputRef.current) inputRef.current.value = ''
      return
    }
    onChange({ banner: file })
    setPreview(file ? URL.createObjectURL(file) : null)
  }

  const displayPreview = preview ?? data.existingBannerUrl

  return (
    <div className="space-y-4">
      <div>
        <Label>Event Banner Image</Label>
        <p className="mt-0.5 text-xs text-muted-foreground">
          JPG, PNG or WebP. Max 5MB. Recommended: 1920×600px.
        </p>
      </div>

      <button
        type="button"
        onClick={() => inputRef.current?.click()}
        className={cn(
          'w-full rounded-xl border-2 border-dashed transition-colors overflow-hidden',
          errors.banner ? 'border-destructive' : 'border-border hover:border-primary',
        )}
      >
        {displayPreview ? (
          <img src={displayPreview} alt="Banner preview" className="w-full h-48 object-cover" />
        ) : (
          <div className="flex flex-col items-center justify-center h-48 gap-2 text-muted-foreground">
            <div className="rounded-full bg-muted p-3">
              <ImageIcon size={20} />
            </div>
            <p className="text-sm">Click to upload banner image</p>
          </div>
        )}
      </button>

      <input
        ref={inputRef}
        type="file"
        accept="image/jpeg,image/png,image/webp"
        className="hidden"
        onChange={(e) => handleFile(e.target.files?.[0] ?? null)}
      />

      {errors.banner && <p className="text-xs text-destructive">{errors.banner}</p>}

      {(data.banner || data.existingBannerUrl) && (
        <div className="flex items-center justify-between rounded-lg bg-muted px-3 py-2 text-sm">
          <span className="text-muted-foreground truncate">
            {data.banner ? data.banner.name : 'Current banner'}
          </span>
          <button
            type="button"
            onClick={() => {
              handleFile(null)
              onChange({ existingBannerUrl: null })
            }}
            className="ml-2 text-destructive hover:opacity-80 text-xs font-medium"
          >
            Remove
          </button>
        </div>
      )}
    </div>
  )
}

// ─── Step 4 — Ticket Tiers ───────────────────────────────────────────────────

export function StepTicketTiers({
  data, onChange, errors,
}: {
  data: EventFormData
  onChange: (patch: Partial<EventFormData>) => void
  errors: Record<string, string>
}) {
  const mode = data.payment_mode
  const isFree   = mode === 'free'
  const isManual = mode === 'manual'

  const stepTitle   = isFree ? 'Capacity' : isManual ? 'Registration Tiers' : 'Ticket Tiers'
  const addLabel    = isFree ? 'Add Tier' : isManual ? 'Add Tier' : 'Add Tier'
  const emptyHint   = `No tiers yet. Click "${addLabel}" to start.`

  const updateTier = (index: number, patch: Partial<TierForm>) => {
    const updated = data.ticket_tiers.map((t, i) => i === index ? { ...t, ...patch } : t)
    onChange({ ticket_tiers: updated })
  }

  const addTier = () => onChange({ ticket_tiers: [...data.ticket_tiers, { ...EMPTY_TIER }] })

  const removeTier = (index: number) =>
    onChange({ ticket_tiers: data.ticket_tiers.filter((_, i) => i !== index) })

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <div>
          <p className="text-sm font-medium text-foreground">{stepTitle} *</p>
          <p className="text-xs text-muted-foreground">
            {isFree
              ? 'Define capacity slots. Price is always free.'
              : isManual
              ? 'Set tier names, prices, and quantities. Attendees pay offline.'
              : 'Add at least one ticket tier.'}
          </p>
        </div>
        <Button type="button" variant="outline" size="sm" onClick={addTier}>
          <Plus size={14} /> {addLabel}
        </Button>
      </div>

      {errors.ticket_tiers && (
        <p className="text-xs text-destructive">{errors.ticket_tiers}</p>
      )}

      {data.ticket_tiers.length === 0 && (
        <div className="rounded-xl border border-dashed border-border py-10 text-center text-sm text-muted-foreground">
          {emptyHint}
        </div>
      )}

      {data.ticket_tiers.map((tier, i) => (
        <Card key={i}>
          <CardContent className="p-4 space-y-3">
            <div className="flex items-center justify-between">
              <p className="text-sm font-semibold text-foreground">
                {isFree ? `Slot ${i + 1}` : `Tier ${i + 1}`}
              </p>
              <button
                type="button"
                onClick={() => removeTier(i)}
                className="text-muted-foreground hover:text-destructive transition-colors"
                aria-label="Remove tier"
              >
                <Trash2 size={15} />
              </button>
            </div>

            {/* Name + Price + Quantity — price hidden for free */}
            <div className={cn(
              'grid gap-3',
              isFree ? 'grid-cols-1 sm:grid-cols-2' : 'grid-cols-1 sm:grid-cols-3',
            )}>
              <FormInput
                label="Tier Name *"
                value={tier.name}
                onChange={(e) => updateTier(i, { name: e.target.value })}
                placeholder={isFree ? 'e.g. General Admission' : 'e.g. Early Bird'}
              />
              {!isFree && (
                <FormInput
                  label="Price (৳) *"
                  type="number"
                  min={0}
                  value={tier.price}
                  onChange={(e) => updateTier(i, { price: e.target.value })}
                />
              )}
              <FormInput
                label="Total Quantity *"
                type="number"
                min={1}
                value={tier.total_quantity}
                onChange={(e) => updateTier(i, { total_quantity: e.target.value })}
              />
            </div>

            <div className="flex flex-col gap-1.5">
              <Label htmlFor={`tier-${i}-desc`}>Description (optional)</Label>
              <Textarea
                id={`tier-${i}-desc`}
                value={tier.description}
                onChange={(e) => updateTier(i, { description: e.target.value })}
                rows={2}
                placeholder="What's included in this tier?"
                className="resize-none"
              />
            </div>

            {/* Sale dates — only for gateway mode */}
            {!isFree && !isManual && (
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <FormInput
                  label="Sale Start (optional)"
                  type="datetime-local"
                  value={tier.sale_start}
                  onChange={(e) => updateTier(i, { sale_start: e.target.value })}
                />
                <FormInput
                  label="Sale End (optional)"
                  type="datetime-local"
                  value={tier.sale_end}
                  onChange={(e) => updateTier(i, { sale_end: e.target.value })}
                />
                <FormInput
                  label="Per Order Limit (optional)"
                  type="number"
                  min={1}
                  value={tier.per_order_limit}
                  onChange={(e) => updateTier(i, { per_order_limit: e.target.value })}
                  placeholder="e.g. 4"
                />
              </div>
            )}

            {/* Per order limit for manual */}
            {isManual && (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <FormInput
                  label="Per Registration Limit (optional)"
                  type="number"
                  min={1}
                  value={tier.per_order_limit}
                  onChange={(e) => updateTier(i, { per_order_limit: e.target.value })}
                  placeholder="e.g. 1"
                />
              </div>
            )}
          </CardContent>
        </Card>
      ))}
    </div>
  )
}

// ─── Step 5 — Refund Policy ──────────────────────────────────────────────────

export function StepRefundPolicy({
  data, onChange, errors,
}: {
  data: EventFormData
  onChange: (patch: Partial<EventFormData>) => void
  errors: Record<string, string>
}) {
  return (
    <div className="space-y-2">
      <Label htmlFor="refund_policy">Refund Policy *</Label>
      <p className="text-xs text-muted-foreground">
        Describe your refund and cancellation terms for attendees.
      </p>
      <Textarea
        id="refund_policy"
        value={data.refund_policy}
        onChange={(e) => onChange({ refund_policy: e.target.value })}
        rows={6}
        placeholder="e.g. No refunds after 7 days before the event."
        aria-invalid={!!errors.refund_policy}
        className={cn('resize-none', errors.refund_policy && 'border-destructive')}
      />
      {errors.refund_policy && (
        <p className="text-xs text-destructive">{errors.refund_policy}</p>
      )}
    </div>
  )
}

// ─── Step 6 — Review & Submit ────────────────────────────────────────────────

function ReviewSection({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <Card>
      <div className="px-4 py-2.5 border-b border-border bg-muted/40">
        <p className="text-sm font-semibold text-foreground">{title}</p>
      </div>
      <CardContent className="px-4 py-3 text-sm">{children}</CardContent>
    </Card>
  )
}

function ReviewRow({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex gap-3 py-0.5">
      <span className="w-20 text-muted-foreground shrink-0 text-xs pt-0.5">{label}</span>
      <span className="text-foreground">{value || '—'}</span>
    </div>
  )
}

export function StepReview({ data, categories }: { data: EventFormData; categories: Category[] }) {
  const category = categories.find((c) => String(c.id) === data.category_id)

  const [bannerPreview, setBannerPreview] = useState<string | null>(null)
  useEffect(() => {
    if (!data.banner) { setBannerPreview(null); return }
    const url = URL.createObjectURL(data.banner)
    setBannerPreview(url)
    return () => URL.revokeObjectURL(url)
  }, [data.banner])

  const displayBanner = bannerPreview ?? data.existingBannerUrl

  return (
    <div className="space-y-3">
      <p className="text-sm text-muted-foreground">
        Review your event details before submitting. After submission, the platform admin will review and approve your event.
      </p>

      <Separator />

      <ReviewSection title="Basic Info">
        <ReviewRow label="Title"    value={data.title} />
        <ReviewRow label="Category" value={category?.name ?? '—'} />
        <ReviewRow label="Date"     value={data.event_date} />
        <ReviewRow label="Time"     value={`${data.start_time}${data.end_time ? ` – ${data.end_time}` : ''}`} />
        <ReviewRow label="Venue"    value={data.venue} />
        <ReviewRow label="Address"  value={data.address} />
        <ReviewRow label="Payment"  value={{ free: 'Free', manual: 'Manual Payment', gateway: 'Payment Gateway' }[data.payment_mode]} />
        {data.payment_mode === 'manual' && data.payment_instructions && (
          <ReviewRow label="Instructions" value={data.payment_instructions} />
        )}
      </ReviewSection>

      <ReviewSection title="Description">
        <div
          className="prose-output text-sm"
          dangerouslySetInnerHTML={{ __html: data.description }}
        />
      </ReviewSection>

      <ReviewSection title="Banner">
        {displayBanner ? (
          <div className="space-y-1.5">
            <img
              src={displayBanner}
              alt="Banner preview"
              className="w-full h-36 object-cover rounded-lg"
            />
            {data.banner && (
              <p className="text-xs text-muted-foreground">{data.banner.name}</p>
            )}
          </div>
        ) : (
          <p className="text-muted-foreground italic text-sm">No banner uploaded</p>
        )}
      </ReviewSection>

      <ReviewSection title={`${{ free: 'Capacity', manual: 'Registration Tiers', gateway: 'Ticket Tiers' }[data.payment_mode]} (${data.ticket_tiers.length})`}>
        {data.ticket_tiers.map((t, i) => (
          <div key={i} className="flex items-center justify-between py-1.5 border-b border-border last:border-0">
            <span className="font-medium text-foreground">{t.name}</span>
            <span className="text-muted-foreground text-xs">
              {data.payment_mode === 'free' ? 'Free' : Number(t.price) === 0 ? 'Free' : `৳${t.price}`}
              {' · '}{t.total_quantity} slots
            </span>
          </div>
        ))}
      </ReviewSection>

      <ReviewSection title="Refund Policy">
        <p className="text-muted-foreground whitespace-pre-wrap text-sm">{data.refund_policy}</p>
      </ReviewSection>
    </div>
  )
}
