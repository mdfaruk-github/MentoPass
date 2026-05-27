'use client'

import { Suspense, useState } from 'react'
import { useRouter, useSearchParams } from 'next/navigation'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import * as z from 'zod'
import Link from 'next/link'
import AuthFormWrapper from '@/components/ui/AuthFormWrapper'
import FormInput from '@/components/ui/FormInput'
import PasswordInput from '@/components/ui/PasswordInput'
import { Button } from '@/components/ui/button'
import { Alert, AlertDescription } from '@/components/ui/alert'
import api from '@/lib/api'
import { applyServerErrors } from '@/lib/form-errors'
import type { ApiResponse, AuthTokenResponse } from '@/types'

const loginSchema = z.object({
  email:    z.email({ error: 'Enter a valid email' }).trim().toLowerCase(),
  password: z.string().min(1, 'Password is required'),
})

type LoginFormValues = z.infer<typeof loginSchema>

function LoginForm() {
  const router       = useRouter()
  const searchParams = useSearchParams()
  const [formError, setFormError] = useState<string | null>(null)

  const isRegistered = searchParams.get('registered') === '1'
  const isReset      = searchParams.get('reset')      === '1'

  const {
    register,
    handleSubmit,
    setError,
    formState: { errors, isSubmitting },
  } = useForm<LoginFormValues>({ resolver: zodResolver(loginSchema) })

  const onSubmit = async (data: LoginFormValues) => {
    setFormError(null)
    try {
      const res = await api.post<ApiResponse<AuthTokenResponse>>('/organizer/login', data)
      await fetch('/api/auth/set-token', {
        method:  'POST',
        headers: { 'Content-Type': 'application/json' },
        body:    JSON.stringify({ token: res.data.data.token, guard: 'organizer' }),
      })
      router.push('/organizer/dashboard')
    } catch (error) {
      const message = applyServerErrors(error, setError)
      if (message) setFormError(message)
    }
  }

  return (
    <div className="flex flex-col gap-4">
      {isRegistered && (
        <Alert className="border-green-200 bg-green-50 text-green-800 [&>svg]:text-green-600">
          <AlertDescription>Account created successfully. Please sign in.</AlertDescription>
        </Alert>
      )}
      {isReset && (
        <Alert className="border-green-200 bg-green-50 text-green-800 [&>svg]:text-green-600">
          <AlertDescription>Password reset successfully. Please sign in.</AlertDescription>
        </Alert>
      )}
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

        <PasswordInput
          label="Password"
          id="password"
          autoComplete="current-password"
          error={errors.password?.message}
          registration={register('password')}
        />

        <div className="text-right -mt-1">
          <Link href="/organizer/forgot-password" className="text-sm text-primary hover:underline">
            Forgot password?
          </Link>
        </div>

        <Button type="submit" isLoading={isSubmitting} className="w-full">
          Sign In
        </Button>
      </form>

      <p className="text-center text-sm text-muted-foreground pt-2">
        Don&apos;t have an account?{' '}
        <Link href="/organizer/register" className="text-primary hover:underline font-medium">
          Create account
        </Link>
      </p>
    </div>
  )
}

export default function OrganizerLoginPage() {
  return (
    <AuthFormWrapper title="Organizer Sign In" subtitle="Welcome back">
      <Suspense>
        <LoginForm />
      </Suspense>
    </AuthFormWrapper>
  )
}
