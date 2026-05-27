'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import * as z from 'zod'
import AuthFormWrapper from '@/components/ui/AuthFormWrapper'
import Input from '@/components/ui/FormInput'
import PasswordInput from '@/components/ui/PasswordInput'
import Button from '@/components/ui/button'
import api from '@/lib/api'
import { applyServerErrors } from '@/lib/form-errors'
import type { ApiResponse, AuthTokenResponse } from '@/types'

const adminLoginSchema = z.object({
  email:    z.email({ error: 'Enter a valid email' }).trim().toLowerCase(),
  password: z.string().min(1, 'Password is required'),
})

type AdminLoginFormValues = z.infer<typeof adminLoginSchema>

export default function AdminLoginPage() {
  const router = useRouter()
  const [formError, setFormError] = useState<string | null>(null)

  const {
    register,
    handleSubmit,
    setError,
    formState: { errors, isSubmitting },
  } = useForm<AdminLoginFormValues>({ resolver: zodResolver(adminLoginSchema) })

  const onSubmit = async (data: AdminLoginFormValues) => {
    setFormError(null)
    try {
      const res = await api.post<ApiResponse<AuthTokenResponse>>(
        '/admin/login',
        data,
      )
      await fetch('/api/auth/set-token', {
        method:  'POST',
        headers: { 'Content-Type': 'application/json' },
        body:    JSON.stringify({ token: res.data.data.token, guard: 'admin' }),
      })
      router.push('/admin/dashboard')
    } catch (error) {
      const message = applyServerErrors(error, setError)
      if (message) setFormError(message)
    }
  }

  return (
    <AuthFormWrapper title="Admin Sign In" subtitle="Platform administration">
      <form onSubmit={handleSubmit(onSubmit)} noValidate className="flex flex-col gap-4">
        {formError && (
          <p className="rounded-lg bg-red-50 px-3 py-2 text-sm text-(--color-error)">
            {formError}
          </p>
        )}

        <Input
          label="Email"
          type="email"
          autoComplete="email"
          placeholder="admin@mentopass.com"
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

        <Button type="submit" isLoading={isSubmitting} className="w-full mt-1">
          Sign In
        </Button>
      </form>
    </AuthFormWrapper>
  )
}
