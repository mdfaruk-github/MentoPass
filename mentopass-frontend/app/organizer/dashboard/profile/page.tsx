'use client'

import { useState, useEffect, useRef } from 'react'
import { Camera } from 'lucide-react'
import organizerApi from '@/lib/organizer-api'
import { Button } from '@/components/ui/button'
import { Label } from '@/components/ui/label'
import { Textarea } from '@/components/ui/textarea'
import { Card, CardContent } from '@/components/ui/card'
import { Skeleton } from '@/components/ui/skeleton'
import { Alert, AlertDescription } from '@/components/ui/alert'
import { Separator } from '@/components/ui/separator'
import FormInput from '@/components/ui/FormInput'
import type { OrganizerData } from '@/types'

const MAX_LOGO_BYTES = 2 * 1024 * 1024

export default function ProfilePage() {
  const logoInputRef = useRef<HTMLInputElement>(null)

  const [loading, setLoading]       = useState(true)
  const [saving, setSaving]         = useState(false)
  const [loadError, setLoadError]   = useState('')
  const [saveError, setSaveError]   = useState('')
  const [success, setSuccess]       = useState(false)

  const [name, setName]                       = useState('')
  const [orgName, setOrgName]                 = useState('')
  const [phone, setPhone]                     = useState('')
  const [website, setWebsite]                 = useState('')
  const [bio, setBio]                         = useState('')
  const [existingLogoUrl, setExistingLogoUrl] = useState<string | null>(null)
  const [logoFile, setLogoFile]               = useState<File | null>(null)
  const [logoPreview, setLogoPreview]         = useState<string | null>(null)
  const [errors, setErrors]                   = useState<Record<string, string>>({})

  useEffect(() => {
    organizerApi.get('/organizer/me')
      .then((res) => {
        const o: OrganizerData = res.data.data
        setName(o.name)
        setOrgName(o.organization_name)
        setPhone(o.phone ?? '')
        setWebsite(o.website ?? '')
        setBio(o.bio ?? '')
        setExistingLogoUrl(o.logo_url)
      })
      .catch(() => setLoadError('Failed to load profile.'))
      .finally(() => setLoading(false))
  }, [])

  const handleLogoFile = (file: File | null) => {
    if (file && file.size > MAX_LOGO_BYTES) {
      setErrors((e) => ({ ...e, logo: 'Logo must not exceed 2MB.' }))
      return
    }
    setErrors((e) => { const n = { ...e }; delete n.logo; return n })
    setLogoFile(file)
    setLogoPreview(file ? URL.createObjectURL(file) : null)
  }

  const validate = (): boolean => {
    const e: Record<string, string> = {}
    if (!name.trim())    e.name     = 'Name is required.'
    if (!orgName.trim()) e.org_name = 'Organization name is required.'
    if (website.trim() && !/^https?:\/\/.+/.test(website.trim()))
      e.website = 'Enter a valid URL starting with http:// or https://'
    setErrors(e)
    return Object.keys(e).length === 0
  }

  const handleSave = async () => {
    if (!validate()) return
    setSaving(true)
    setSaveError('')
    setSuccess(false)
    try {
      if (logoFile) {
        const fd = new window.FormData()
        fd.append('name',              name)
        fd.append('organization_name', orgName)
        if (phone.trim())   fd.append('phone',   phone)
        if (website.trim()) fd.append('website', website)
        if (bio.trim())     fd.append('bio',     bio)
        fd.append('logo', logoFile)
        fd.append('_method', 'PUT')
        await organizerApi.post('/organizer/profile', fd)
      } else {
        await organizerApi.put('/organizer/profile', {
          name,
          organization_name: orgName,
          phone:   phone   || null,
          website: website || null,
          bio:     bio     || null,
        })
      }
      setSuccess(true)
      setLogoFile(null)
    } catch (err: unknown) {
      // reason: axios error shape requires any-cast
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      const axiosErr = err as any
      const data = axiosErr?.response?.data
      const fieldErrors = data?.errors ?? data?.error
      if (fieldErrors && typeof fieldErrors === 'object') {
        const mapped: Record<string, string> = {}
        for (const [k, v] of Object.entries(fieldErrors as Record<string, string[]>)) {
          mapped[k] = Array.isArray(v) ? v[0] : String(v)
        }
        setErrors(mapped)
      } else {
        setSaveError(data?.message ?? 'Something went wrong. Please try again.')
      }
    } finally {
      setSaving(false)
    }
  }

  if (loading) {
    return (
      <div className="max-w-xl space-y-5">
        <Skeleton className="h-7 w-32" />
        <Card>
          <CardContent className="p-6 space-y-5">
            <div className="flex items-center gap-4">
              <Skeleton className="w-20 h-20 rounded-xl shrink-0" />
              <div className="space-y-2">
                <Skeleton className="h-4 w-32" />
                <Skeleton className="h-3 w-44" />
              </div>
            </div>
            <Skeleton className="h-px w-full" />
            {[1, 2, 3, 4].map((i) => <Skeleton key={i} className="h-14 w-full" />)}
          </CardContent>
        </Card>
      </div>
    )
  }

  if (loadError) {
    return (
      <Alert variant="destructive" className="max-w-xl">
        <AlertDescription>{loadError}</AlertDescription>
      </Alert>
    )
  }

  const displayLogo = logoPreview ?? existingLogoUrl

  return (
    <div className="max-w-xl space-y-5">
      <div>
        <h1 className="text-xl font-semibold text-foreground">Profile</h1>
        <p className="mt-0.5 text-sm text-muted-foreground">Update your organizer information.</p>
      </div>

      <Card>
        <CardContent className="p-6 space-y-5">
          {/* Logo upload */}
          <div className="flex items-center gap-4">
            <button
              type="button"
              onClick={() => logoInputRef.current?.click()}
              className="relative w-20 h-20 rounded-xl overflow-hidden bg-white flex items-center justify-center border border-border hover:border-primary transition-colors shrink-0 group"
              aria-label="Upload logo"
            >
              {displayLogo ? (
                <img src={displayLogo} alt="Logo" className="w-full h-full object-contain p-1" />
              ) : (
                <Camera size={22} className="text-muted-foreground" />
              )}
              <div className="absolute inset-0 bg-black/25 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center">
                <Camera size={16} className="text-white" />
              </div>
            </button>
            <div>
              <p className="text-sm font-medium text-foreground">Organization Logo</p>
              <p className="text-xs text-muted-foreground">JPG, PNG or WebP. Max 2MB.</p>
              {errors.logo && <p className="text-xs text-destructive mt-0.5">{errors.logo}</p>}
            </div>
            <input
              ref={logoInputRef}
              type="file"
              accept="image/jpeg,image/png,image/webp"
              className="hidden"
              onChange={(e) => handleLogoFile(e.target.files?.[0] ?? null)}
            />
          </div>

          <Separator />

          <FormInput
            label="Your Name *"
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="e.g. Faruk Ahmed"
            error={errors.name}
          />

          <FormInput
            label="Organization Name *"
            value={orgName}
            onChange={(e) => setOrgName(e.target.value)}
            placeholder="e.g. TechBD Events"
            error={errors.org_name}
          />

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <FormInput
              label="Phone"
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
              placeholder="+880 1X XX XX XXXX"
              error={errors.phone}
            />
            <FormInput
              label="Website"
              value={website}
              onChange={(e) => setWebsite(e.target.value)}
              placeholder="https://yourwebsite.com"
              error={errors.website}
            />
          </div>

          <div className="flex flex-col gap-1.5">
            <Label htmlFor="bio">Bio</Label>
            <Textarea
              id="bio"
              value={bio}
              onChange={(e) => setBio(e.target.value)}
              rows={4}
              placeholder="Tell attendees a bit about your organization…"
              className="resize-none"
            />
          </div>
        </CardContent>
      </Card>

      {saveError && (
        <Alert variant="destructive">
          <AlertDescription>{saveError}</AlertDescription>
        </Alert>
      )}
      {success && (
        <Alert className="border-green-200 bg-green-50 text-green-800">
          <AlertDescription>Profile updated successfully.</AlertDescription>
        </Alert>
      )}

      <div className="flex justify-end">
        <Button onClick={handleSave} isLoading={saving}>
          Save Changes
        </Button>
      </div>
    </div>
  )
}
