'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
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
import type { ApiResponse } from '@/types'

const registerSchema = z.object({
  name:              z.string().min(1, 'Name is required').max(255),
  email:             z.email({ error: 'Enter a valid email' }).trim().toLowerCase(),
  organization_name: z.string().min(1, 'Organization name is required').max(255),
  password:          z.string().min(8, 'Password must be at least 8 characters'),
  password_confirmation: z.string(),
}).refine((d) => d.password === d.password_confirmation, {
  error: 'Passwords do not match',
  path:  ['password_confirmation'],
})

type RegisterFormValues = z.infer<typeof registerSchema>

export default function OrganizerRegisterPage() {
  const router = useRouter()
  const [formError, setFormError] = useState<string | null>(null)

  const {
    register,
    handleSubmit,
    setError,
    formState: { errors, isSubmitting },
  } = useForm<RegisterFormValues>({ resolver: zodResolver(registerSchema) })

  const onSubmit = async (data: RegisterFormValues) => {
    setFormError(null)
    try {
      await api.post<ApiResponse<null>>('/organizer/register', data)
      router.push('/organizer/login?registered=1')
    } catch (error) {
      const message = applyServerErrors(error, setError)
      if (message) setFormError(message)
    }
  }

  return (
    <AuthFormWrapper title="Create Organizer Account" subtitle="Start listing your events today">
      <div className="flex flex-col gap-4">
        {formError && (
          <Alert variant="destructive">
            <AlertDescription>{formError}</AlertDescription>
          </Alert>
        )}

        <form onSubmit={handleSubmit(onSubmit)} noValidate className="flex flex-col gap-4">
          <FormInput
            label="Full Name"
            type="text"
            autoComplete="name"
            placeholder="Jane Doe"
            error={errors.name?.message}
            {...register('name')}
          />

          <FormInput
            label="Email"
            type="email"
            autoComplete="email"
            placeholder="you@example.com"
            error={errors.email?.message}
            {...register('email')}
          />

          <FormInput
            label="Organization Name"
            type="text"
            autoComplete="organization"
            placeholder="Acme Events Ltd."
            error={errors.organization_name?.message}
            {...register('organization_name')}
          />

          <PasswordInput
            label="Password"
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

          <Button type="submit" isLoading={isSubmitting} className="w-full mt-1">
            Create Account
          </Button>
        </form>

        <p className="text-center text-sm text-muted-foreground pt-2">
          Already have an account?{' '}
          <Link href="/organizer/login" className="text-primary hover:underline font-medium">
            Sign in
          </Link>
        </p>
      </div>
    </AuthFormWrapper>
  )
}
