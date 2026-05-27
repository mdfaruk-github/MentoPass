'use client'

import { Suspense, useState, useEffect } from 'react'
import { useRouter, useSearchParams } from 'next/navigation'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import * as z from 'zod'
import Link from 'next/link'
import { ArrowLeft } from 'lucide-react'
import AuthFormWrapper from '@/components/ui/AuthFormWrapper'
import PasswordInput from '@/components/ui/PasswordInput'
import { Button } from '@/components/ui/button'
import { Alert, AlertDescription } from '@/components/ui/alert'
import { Skeleton } from '@/components/ui/skeleton'
import api from '@/lib/api'
import { applyServerErrors } from '@/lib/form-errors'

const resetSchema = z.object({
  password:              z.string().min(8, 'Password must be at least 8 characters'),
  password_confirmation: z.string(),
}).refine((d) => d.password === d.password_confirmation, {
  error: 'Passwords do not match',
  path:  ['password_confirmation'],
})

type ResetFormValues = z.infer<typeof resetSchema>

function ResetPasswordForm() {
  const router       = useRouter()
  const searchParams = useSearchParams()
  const [formError, setFormError] = useState<string | null>(null)

  const token = searchParams.get('token') ?? ''
  const email = searchParams.get('email') ?? ''

  useEffect(() => {
    if (!token || !email) setFormError('Reset link is invalid or has expired.')
  }, [token, email])

  const {
    register,
    handleSubmit,
    setError,
    formState: { errors, isSubmitting },
  } = useForm<ResetFormValues>({ resolver: zodResolver(resetSchema) })

  const onSubmit = async (data: ResetFormValues) => {
    setFormError(null)
    try {
      await api.post('/organizer/reset-password', { ...data, token, email })
      router.push('/organizer/login?reset=1')
    } catch (error) {
      const status = (error as { response?: { status?: number } })?.response?.status
      if (status === 422) {
        setFormError('Reset link is invalid or has expired.')
      } else {
        const message = applyServerErrors(error, setError)
        if (message) setFormError(message)
      }
    }
  }

  return (
    <div className="flex flex-col gap-4">
      {formError && (
        <Alert variant="destructive">
          <AlertDescription>{formError}</AlertDescription>
        </Alert>
      )}

      <form onSubmit={handleSubmit(onSubmit)} noValidate className="flex flex-col gap-4">
        <PasswordInput
          label="New Password"
          id="password"
          autoComplete="new-password"
          error={errors.password?.message}
          registration={register('password')}
        />

        <PasswordInput
          label="Confirm Password"
          id="password_confirmation"
          autoComplete="new-password"
          error={errors.password_confirmation?.message}
          registration={register('password_confirmation')}
        />

        <Button
          type="submit"
          isLoading={isSubmitting}
          disabled={!token || !email}
          className="w-full"
        >
          Reset Password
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
  )
}

export default function OrganizerResetPasswordPage() {
  return (
    <AuthFormWrapper title="Set New Password">
      <Suspense fallback={
        <div className="flex flex-col gap-4">
          <Skeleton className="h-16 w-full" />
          <Skeleton className="h-16 w-full" />
          <Skeleton className="h-9 w-full" />
        </div>
      }>
        <ResetPasswordForm />
      </Suspense>
    </AuthFormWrapper>
  )
}
