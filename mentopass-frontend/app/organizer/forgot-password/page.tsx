'use client'

import { useState } from 'react'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import * as z from 'zod'
import Link from 'next/link'
import { CheckCircle, ArrowLeft } from 'lucide-react'
import AuthFormWrapper from '@/components/ui/AuthFormWrapper'
import FormInput from '@/components/ui/FormInput'
import { Button } from '@/components/ui/button'
import { Alert, AlertDescription } from '@/components/ui/alert'
import api from '@/lib/api'
import { applyServerErrors } from '@/lib/form-errors'

const forgotSchema = z.object({
  email: z.email({ error: 'Enter a valid email' }).trim().toLowerCase(),
})

type ForgotFormValues = z.infer<typeof forgotSchema>

export default function OrganizerForgotPasswordPage() {
  const [formError, setFormError] = useState<string | null>(null)
  const [submitted, setSubmitted] = useState(false)

  const {
    register,
    handleSubmit,
    setError,
    formState: { errors, isSubmitting },
  } = useForm<ForgotFormValues>({ resolver: zodResolver(forgotSchema) })

  const onSubmit = async (data: ForgotFormValues) => {
    setFormError(null)
    try {
      await api.post('/organizer/forgot-password', data)
      setSubmitted(true)
    } catch (error) {
      const message = applyServerErrors(error, setError)
      if (message) setFormError(message)
    }
  }

  if (submitted) {
    return (
      <AuthFormWrapper title="Check your email">
        <div className="flex flex-col items-center gap-4 py-2 text-center">
          <div className="flex h-12 w-12 items-center justify-center rounded-full bg-green-100">
            <CheckCircle className="h-6 w-6 text-green-600" />
          </div>
          <p className="text-sm text-muted-foreground">
            If that email is registered, a password reset link has been sent. Check your inbox.
          </p>
          <Link
            href="/organizer/login"
            className="inline-flex items-center gap-1.5 text-sm text-primary hover:underline font-medium"
          >
            <ArrowLeft size={14} /> Back to login
          </Link>
        </div>
      </AuthFormWrapper>
    )
  }

  return (
    <AuthFormWrapper
      title="Forgot Password"
      subtitle="Enter your email and we'll send a reset link"
    >
      <div className="flex flex-col gap-4">
        {formError && (
          <Alert variant="destructive">
            <AlertDescription>{formError}</AlertDescription>
          </Alert>
        )}

        <form onSubmit={handleSubmit(onSubmit)} noValidate className="flex flex-col gap-4">
          <FormInput
            label="Email"
            type="email"
            autoComplete="email"
            placeholder="you@example.com"
            error={errors.email?.message}
            {...register('email')}
          />

          <Button type="submit" isLoading={isSubmitting} className="w-full">
            Send Reset Link
          </Button>
        </form>

        <p className="text-center text-sm text-muted-foreground">
          <Link
            href="/organizer/login"
            className="inline-flex items-center gap-1.5 text-primary hover:underline"
          >
            <ArrowLeft size={14} /> Back to login
          </Link>
        </p>
      </div>
    </AuthFormWrapper>
  )
}
