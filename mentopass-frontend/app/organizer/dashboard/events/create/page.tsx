'use client'

import { useState, useEffect } from 'react'
import { useRouter } from 'next/navigation'
import { ChevronLeft, ChevronRight, Check } from 'lucide-react'
import organizerApi from '@/lib/organizer-api'
import { Button } from '@/components/ui/button'
import { Skeleton } from '@/components/ui/skeleton'
import { Card, CardContent } from '@/components/ui/card'
import { Alert, AlertDescription } from '@/components/ui/alert'
import {
  MAX_BANNER_BYTES,
  STEPS,
  EMPTY_TIER,
  StepBasicInfo,
  StepDescription,
  StepBanner,
  StepTicketTiers,
  StepRefundPolicy,
  StepReview,
  type EventFormData,
} from '@/components/organizer/EventFormSteps'
import type { Category } from '@/types'

const INITIAL: EventFormData = {
  title: '', category_id: '', event_date: '',
  start_time: '', end_time: '', venue: '', address: '',
  payment_mode: 'free', payment_instructions: '',
  description: '', banner: null, existingBannerUrl: null,
  ticket_tiers: [{ ...EMPTY_TIER }],
  refund_policy: '',
}

export default function CreateEventPage() {
  const router = useRouter()
  const [step, setStep]             = useState(0)
  const [form, setForm]             = useState<EventFormData>(INITIAL)
  const [errors, setErrors]         = useState<Record<string, string>>({})
  const [categories, setCategories] = useState<Category[]>([])
  const [catLoading, setCatLoading] = useState(true)
  const [submitting, setSubmitting] = useState(false)
  const [submitError, setSubmitError] = useState('')

  const patch = (p: Partial<EventFormData>) => setForm((f) => ({ ...f, ...p }))

  useEffect(() => {
    organizerApi.get('/categories')
      .then((res) => setCategories(res.data.data.filter((c: Category) => c.is_active)))
      .catch(() => {})
      .finally(() => setCatLoading(false))
  }, [])

  const validate = (): boolean => {
    const e: Record<string, string> = {}

    if (step === 0) {
      if (!form.title.trim())   e.title       = 'Title is required.'
      if (!form.category_id)    e.category_id = 'Please select a category.'
      if (!form.event_date)     e.event_date  = 'Event date is required.'
      if (!form.start_time)     e.start_time  = 'Start time is required.'
      if (!form.venue.trim())   e.venue       = 'Venue is required.'
      if (!form.address.trim()) e.address     = 'Address is required.'
      if (form.payment_mode === 'manual' && !form.payment_instructions.trim())
        e.payment_instructions = 'Payment instructions are required for manual payment mode.'
    }
    if (step === 1) {
      const text = form.description.replace(/<[^>]*>/g, '').trim()
      if (!text) e.description = 'Description is required.'
    }
    if (step === 2) {
      if (form.banner && form.banner.size > MAX_BANNER_BYTES)
        e.banner = 'Banner image must not exceed 5MB.'
    }
    if (step === 3) {
      if (form.ticket_tiers.length === 0) {
        e.ticket_tiers = 'Add at least one ticket tier.'
      } else {
        form.ticket_tiers.forEach((t, i) => {
          if (!t.name.trim())        e[`tier_${i}_name`] = 'Required'
          if (t.total_quantity === '') e[`tier_${i}_qty`] = 'Required'
        })
      }
    }
    if (step === 4) {
      if (!form.refund_policy.trim()) e.refund_policy = 'Refund policy is required.'
    }

    setErrors(e)
    return Object.keys(e).length === 0
  }

  const handleNext = () => { if (validate()) setStep((s) => s + 1) }
  const handleBack = () => { setErrors({}); setStep((s) => s - 1) }

  const handleSubmit = async () => {
    setSubmitting(true)
    setSubmitError('')
    try {
      const tiers = form.ticket_tiers.map((t) => ({
        name:            t.name,
        price:           parseFloat(t.price) || 0,
        total_quantity:  parseInt(t.total_quantity) || 0,
        description:     t.description || null,
        sale_start:      t.sale_start || null,
        sale_end:        t.sale_end   || null,
        per_order_limit: t.per_order_limit ? parseInt(t.per_order_limit) : null,
      }))

      if (form.banner) {
        const fd = new window.FormData()
        fd.append('title',                form.title)
        fd.append('category_id',          form.category_id)
        fd.append('event_date',           form.event_date)
        fd.append('start_time',           form.start_time)
        if (form.end_time) fd.append('end_time', form.end_time)
        fd.append('venue',                form.venue)
        fd.append('address',              form.address)
        fd.append('description',          form.description)
        fd.append('banner',               form.banner)
        fd.append('ticket_tiers',         JSON.stringify(tiers))
        fd.append('refund_policy',        form.refund_policy)
        fd.append('payment_mode',         form.payment_mode)
        if (form.payment_instructions) fd.append('payment_instructions', form.payment_instructions)
        await organizerApi.post('/organizer/events', fd)
      } else {
        await organizerApi.post('/organizer/events', {
          title:                form.title,
          category_id:          form.category_id,
          event_date:           form.event_date,
          start_time:           form.start_time,
          end_time:             form.end_time || null,
          venue:                form.venue,
          address:              form.address,
          description:          form.description,
          ticket_tiers:         JSON.stringify(tiers),
          refund_policy:        form.refund_policy,
          payment_mode:         form.payment_mode,
          payment_instructions: form.payment_instructions || null,
        })
      }

      router.push('/organizer/dashboard/events')
    } catch (err: unknown) {
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      const axiosErr = err as any
      const data = axiosErr?.response?.data
      const fieldErrors = data?.errors
      const first = fieldErrors && typeof fieldErrors === 'object'
        ? (Object.values(fieldErrors as Record<string, string[]>)[0]?.[0] ?? null)
        : null
      setSubmitError(first ?? data?.message ?? 'Something went wrong. Please try again.')
    } finally {
      setSubmitting(false)
    }
  }

  if (catLoading) {
    return (
      <div className="max-w-2xl mx-auto space-y-6">
        <Skeleton className="h-7 w-48" />
        <div className="flex gap-1">
          {STEPS.map((_, i) => <Skeleton key={i} className="h-1.5 flex-1 rounded-full" />)}
        </div>
        <Skeleton className="h-80 rounded-xl" />
      </div>
    )
  }

  return (
    <div className="max-w-2xl mx-auto space-y-5">
      <div>
        <h1 className="text-xl font-semibold text-foreground">Create New Event</h1>
        <p className="mt-0.5 text-sm text-muted-foreground">
          Step {step + 1} of {STEPS.length} — {STEPS[step]}
        </p>
      </div>

      {/* Step progress */}
      <div className="flex gap-1">
        {STEPS.map((_, i) => (
          <div
            key={i}
            className={[
              'h-1.5 flex-1 rounded-full transition-colors',
              i <= step ? 'bg-primary' : 'bg-border',
            ].join(' ')}
          />
        ))}
      </div>

      {/* Step content */}
      <Card>
        <CardContent className="p-6">
          <h2 className="text-base font-semibold text-foreground mb-5">{STEPS[step]}</h2>

          {step === 0 && <StepBasicInfo    data={form} onChange={patch} errors={errors} categories={categories} />}
          {step === 1 && <StepDescription  data={form} onChange={patch} errors={errors} />}
          {step === 2 && <StepBanner       data={form} onChange={patch} errors={errors} />}
          {step === 3 && <StepTicketTiers  data={form} onChange={patch} errors={errors} />}
          {step === 4 && <StepRefundPolicy data={form} onChange={patch} errors={errors} />}
          {step === 5 && <StepReview       data={form} categories={categories} />}
        </CardContent>
      </Card>

      {submitError && (
        <Alert variant="destructive">
          <AlertDescription>{submitError}</AlertDescription>
        </Alert>
      )}

      {/* Navigation */}
      <div className="flex items-center justify-between">
        <Button
          type="button"
          variant="ghost"
          onClick={step === 0 ? () => router.push('/organizer/dashboard/events') : handleBack}
        >
          <ChevronLeft size={16} />
          {step === 0 ? 'Cancel' : 'Back'}
        </Button>

        {step < STEPS.length - 1 ? (
          <Button type="button" onClick={handleNext}>
            Next <ChevronRight size={16} />
          </Button>
        ) : (
          <Button type="button" onClick={handleSubmit} isLoading={submitting}>
            <Check size={16} /> Submit Event
          </Button>
        )}
      </div>
    </div>
  )
}
