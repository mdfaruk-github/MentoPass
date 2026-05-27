'use client'

import { useState } from 'react'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
import { Send, CheckCircle } from 'lucide-react'
import api from '@/lib/api'

const schema = z.object({
  name:    z.string().min(2, 'Name must be at least 2 characters'),
  email:   z.string().email('Enter a valid email address'),
  phone:   z.string().max(20, 'Phone too long').optional().or(z.literal('')),
  subject: z.string().min(3, 'Subject is required').max(200, 'Subject too long'),
  message: z.string().min(10, 'Message must be at least 10 characters').max(2000, 'Message too long'),
})
type FormValues = z.infer<typeof schema>

const inputClass = (hasError: boolean) =>
  `w-full px-4 py-2.5 rounded-lg border text-sm outline-none transition-colors bg-white text-(--color-text) placeholder:text-(--color-text-muted) ${
    hasError
      ? 'border-(--color-error) focus:border-(--color-error)'
      : 'border-(--color-border) focus:border-(--color-primary)'
  }`

export default function ContactForm() {
  const [submitted, setSubmitted]     = useState(false)
  const [serverError, setServerError] = useState('')

  const { register, handleSubmit, formState: { errors, isSubmitting } } =
    useForm<FormValues>({ resolver: zodResolver(schema) })

  const onSubmit = async (values: FormValues) => {
    setServerError('')
    try {
      await api.post('/contact', values)
      setSubmitted(true)
    } catch (err: unknown) {
      const status = (err as { response?: { status?: number } })?.response?.status
      if (status === 429) {
        setServerError('Too many messages sent. Please wait a few minutes and try again.')
      } else {
        setServerError('Something went wrong. Please try again.')
      }
    }
  }

  if (submitted) {
    return (
      <div className="flex flex-col items-center justify-center gap-4 py-16 text-center">
        <CheckCircle size={48} className="text-(--color-primary)" />
        <p className="text-lg font-semibold text-(--color-text)">Message sent!</p>
        <p className="text-sm text-(--color-text-muted)">
          Thank you for reaching out. We will get back to you as soon as possible.
        </p>
        <button
          onClick={() => setSubmitted(false)}
          className="mt-2 text-sm font-medium text-(--color-primary) hover:underline"
        >
          Send another message
        </button>
      </div>
    )
  }

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-5">

      {/* Name */}
      <div>
        <label className="block text-sm font-medium text-(--color-text) mb-1.5">
          Full Name <span className="text-(--color-error)">*</span>
        </label>
        <input {...register('name')} placeholder="Your full name" className={inputClass(!!errors.name)} />
        {errors.name && <p className="mt-1 text-xs text-(--color-error)">{errors.name.message}</p>}
      </div>

      {/* Email + Phone row */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div>
          <label className="block text-sm font-medium text-(--color-text) mb-1.5">
            Email Address <span className="text-(--color-error)">*</span>
          </label>
          <input {...register('email')} type="email" placeholder="your@email.com" className={inputClass(!!errors.email)} />
          {errors.email && <p className="mt-1 text-xs text-(--color-error)">{errors.email.message}</p>}
        </div>
        <div>
          <label className="block text-sm font-medium text-(--color-text) mb-1.5">
            Phone <span className="text-xs text-(--color-text-muted) font-normal">(optional)</span>
          </label>
          <input {...register('phone')} type="tel" placeholder="01XXXXXXXXX" className={inputClass(!!errors.phone)} />
          {errors.phone && <p className="mt-1 text-xs text-(--color-error)">{errors.phone.message}</p>}
        </div>
      </div>

      {/* Subject */}
      <div>
        <label className="block text-sm font-medium text-(--color-text) mb-1.5">
          Subject <span className="text-(--color-error)">*</span>
        </label>
        <input {...register('subject')} placeholder="What is this about?" className={inputClass(!!errors.subject)} />
        {errors.subject && <p className="mt-1 text-xs text-(--color-error)">{errors.subject.message}</p>}
      </div>

      {/* Message */}
      <div>
        <label className="block text-sm font-medium text-(--color-text) mb-1.5">
          Message <span className="text-(--color-error)">*</span>
        </label>
        <textarea
          {...register('message')}
          rows={6}
          placeholder="Tell us what's on your mind…"
          className={`${inputClass(!!errors.message)} resize-none`}
        />
        {errors.message && <p className="mt-1 text-xs text-(--color-error)">{errors.message.message}</p>}
      </div>

      {serverError && (
        <p className="text-sm text-(--color-error) bg-red-50 border border-red-200 rounded-lg px-4 py-3">
          {serverError}
        </p>
      )}

      <button
        type="submit"
        disabled={isSubmitting}
        className="flex items-center gap-2 bg-(--color-primary) text-white px-6 py-2.5 rounded-lg text-sm font-semibold hover:bg-blue-700 disabled:opacity-60 disabled:cursor-not-allowed transition-colors"
      >
        {isSubmitting ? (
          <>
            <span className="w-4 h-4 border-2 border-white/40 border-t-white rounded-full animate-spin" />
            Sending…
          </>
        ) : (
          <><Send size={15} /> Send Message</>
        )}
      </button>

    </form>
  )
}
