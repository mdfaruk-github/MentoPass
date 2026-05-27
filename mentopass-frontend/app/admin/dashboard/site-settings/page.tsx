'use client'

import { useState, useEffect } from 'react'
import adminApi from '@/lib/admin-api'
import Button from '@/components/ui/button'
import Input from '@/components/ui/FormInput'
import Spinner from '@/components/ui/Spinner'
import type { SiteSettings } from '@/types'

const EMPTY: SiteSettings = {
  contact_address:    '',
  contact_phone:      '',
  contact_email:      '',
  social_facebook:    '',
  social_instagram:   '',
  social_twitter:     '',
  social_linkedin:    '',
  social_youtube:     '',
  footer_tagline:     '',
  footer_description: '',
}

export default function SiteSettingsPage() {
  const [form, setForm]       = useState<SiteSettings>(EMPTY)
  const [loading, setLoading] = useState(true)
  const [saving, setSaving]   = useState(false)
  const [loadError, setLoadError] = useState('')
  const [saveError, setSaveError] = useState('')
  const [success, setSuccess] = useState(false)
  const [errors, setErrors]   = useState<Record<string, string>>({})

  useEffect(() => {
    adminApi.get('/admin/site-settings')
      .then((res) => {
        const data = res.data.data as Record<string, string | null>
        setForm({
          contact_address:    data.contact_address    ?? '',
          contact_phone:      data.contact_phone      ?? '',
          contact_email:      data.contact_email      ?? '',
          social_facebook:    data.social_facebook    ?? '',
          social_instagram:   data.social_instagram   ?? '',
          social_twitter:     data.social_twitter     ?? '',
          social_linkedin:    data.social_linkedin    ?? '',
          social_youtube:     data.social_youtube     ?? '',
          footer_tagline:     data.footer_tagline     ?? '',
          footer_description: data.footer_description ?? '',
        })
      })
      .catch(() => setLoadError('Failed to load settings.'))
      .finally(() => setLoading(false))
  }, [])

  const patch = (key: keyof SiteSettings, value: string) =>
    setForm((f) => ({ ...f, [key]: value }))

  const handleSave = async () => {
    setSaving(true)
    setSaveError('')
    setSuccess(false)
    setErrors({})
    try {
      // Send nulls for empty strings so backend stores null
      const payload: Record<string, string | null> = {}
      for (const [k, v] of Object.entries(form)) {
        payload[k] = (v as string).trim() || null
      }
      await adminApi.put('/admin/site-settings', payload)
      setSuccess(true)
    } catch (err: unknown) {
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      const data = (err as any)?.response?.data
      const fieldErrors = data?.errors ?? data?.error
      if (fieldErrors && typeof fieldErrors === 'object') {
        const mapped: Record<string, string> = {}
        for (const [k, v] of Object.entries(fieldErrors as Record<string, string[]>)) {
          mapped[k] = Array.isArray(v) ? v[0] : String(v)
        }
        setErrors(mapped)
      } else {
        setSaveError(data?.message ?? 'Something went wrong.')
      }
    } finally {
      setSaving(false)
    }
  }

  if (loading) return <div className="flex justify-center py-20"><Spinner /></div>

  if (loadError) {
    return (
      <div className="rounded-xl border border-(--color-border) bg-white p-8 text-center text-sm text-(--color-error)">
        {loadError}
      </div>
    )
  }

  return (
    <div className="max-w-2xl space-y-6">
      <div>
        <h1 className="text-xl font-semibold text-(--color-text)">Site Settings</h1>
        <p className="mt-0.5 text-sm text-(--color-text-muted)">Contact info, social links, and footer content.</p>
      </div>

      {/* Contact Info */}
      <Section title="Contact Information">
        <div className="flex flex-col gap-1">
          <label className="text-sm font-medium text-(--color-text)">Address</label>
          <textarea
            value={form.contact_address ?? ''}
            onChange={(e) => patch('contact_address', e.target.value)}
            rows={3}
            placeholder="e.g. House 12, Road 5, Banani, Dhaka 1213"
            className="w-full rounded-lg border border-(--color-border) px-3 py-2 text-sm bg-white outline-none focus:border-(--color-primary) focus:ring-1 focus:ring-(--color-primary) resize-none transition-colors"
          />
          {errors.contact_address && <p className="text-xs text-(--color-error)">{errors.contact_address}</p>}
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <Input label="Phone" value={form.contact_phone ?? ''} onChange={(e) => patch('contact_phone', e.target.value)}
            placeholder="+880 1X XX XX XXXX" error={errors.contact_phone} />
          <Input label="Email" type="email" value={form.contact_email ?? ''} onChange={(e) => patch('contact_email', e.target.value)}
            placeholder="hello@mentopass.com" error={errors.contact_email} />
        </div>
      </Section>

      {/* Social Links */}
      <Section title="Social Media Links">
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <Input label="Facebook" value={form.social_facebook ?? ''} onChange={(e) => patch('social_facebook', e.target.value)}
            placeholder="https://facebook.com/..." error={errors.social_facebook} />
          <Input label="Instagram" value={form.social_instagram ?? ''} onChange={(e) => patch('social_instagram', e.target.value)}
            placeholder="https://instagram.com/..." error={errors.social_instagram} />
          <Input label="Twitter / X" value={form.social_twitter ?? ''} onChange={(e) => patch('social_twitter', e.target.value)}
            placeholder="https://twitter.com/..." error={errors.social_twitter} />
          <Input label="LinkedIn" value={form.social_linkedin ?? ''} onChange={(e) => patch('social_linkedin', e.target.value)}
            placeholder="https://linkedin.com/..." error={errors.social_linkedin} />
          <Input label="YouTube" value={form.social_youtube ?? ''} onChange={(e) => patch('social_youtube', e.target.value)}
            placeholder="https://youtube.com/..." error={errors.social_youtube} />
        </div>
      </Section>

      {/* Footer */}
      <Section title="Footer Content">
        <Input label="Tagline" value={form.footer_tagline ?? ''} onChange={(e) => patch('footer_tagline', e.target.value)}
          placeholder="e.g. Discover. Register. Experience." error={errors.footer_tagline} />
        <div className="flex flex-col gap-1">
          <label className="text-sm font-medium text-(--color-text)">Description</label>
          <textarea
            value={form.footer_description ?? ''}
            onChange={(e) => patch('footer_description', e.target.value)}
            rows={3}
            placeholder="Short description shown in the footer…"
            className="w-full rounded-lg border border-(--color-border) px-3 py-2 text-sm bg-white outline-none focus:border-(--color-primary) focus:ring-1 focus:ring-(--color-primary) resize-none transition-colors"
          />
          {errors.footer_description && <p className="text-xs text-(--color-error)">{errors.footer_description}</p>}
        </div>
      </Section>

      {saveError && <p className="text-sm text-(--color-error)">{saveError}</p>}
      {success && <p className="text-sm text-green-600">Settings saved successfully.</p>}

      <div className="flex justify-end">
        <Button type="button" onClick={handleSave} isLoading={saving}>Save Settings</Button>
      </div>
    </div>
  )
}

function Section({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <div className="rounded-xl border border-(--color-border) bg-white p-6 space-y-4">
      <h2 className="text-sm font-semibold text-(--color-text) uppercase tracking-wide">{title}</h2>
      {children}
    </div>
  )
}
