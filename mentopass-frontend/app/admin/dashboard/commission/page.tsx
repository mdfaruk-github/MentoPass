'use client'

import { useState, useEffect } from 'react'
import { Percent, Hash } from 'lucide-react'
import adminApi from '@/lib/admin-api'
import Button from '@/components/ui/button'
import Input from '@/components/ui/FormInput'
import Spinner from '@/components/ui/Spinner'

interface CommissionConfig {
  commission_type: 'percentage' | 'fixed'
  commission_value: number
  allow_free_events: boolean
}

export default function CommissionPage() {
  const [config, setConfig]       = useState<CommissionConfig | null>(null)
  const [loading, setLoading]     = useState(true)
  const [saving, setSaving]       = useState(false)
  const [fetchError, setFetchError] = useState('')
  const [saveError, setSaveError] = useState('')
  const [saved, setSaved]         = useState(false)

  // local form state
  const [type, setType]           = useState<'percentage' | 'fixed'>('percentage')
  const [value, setValue]         = useState('5')
  const [freeEvents, setFreeEvents] = useState(true)

  useEffect(() => {
    const load = async () => {
      try {
        const res = await adminApi.get('/admin/commission')
        const data: CommissionConfig = res.data.data
        setConfig(data)
        setType(data.commission_type)
        setValue(String(data.commission_value))
        setFreeEvents(data.allow_free_events)
      } catch {
        setFetchError('Failed to load commission settings.')
      } finally {
        setLoading(false)
      }
    }
    load()
  }, [])

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault()
    setSaving(true)
    setSaveError('')
    setSaved(false)
    try {
      const res = await adminApi.put('/admin/commission', {
        commission_type:   type,
        commission_value:  parseFloat(value) || 0,
        allow_free_events: freeEvents,
      })
      setConfig(res.data.data)
      setSaved(true)
      setTimeout(() => setSaved(false), 3000)
    } catch {
      setSaveError('Failed to save settings. Please try again.')
    } finally {
      setSaving(false)
    }
  }

  if (loading) {
    return (
      <div className="flex justify-center py-20">
        <Spinner />
      </div>
    )
  }

  if (fetchError) {
    return (
      <div className="py-12 text-center text-sm text-(--color-error)">{fetchError}</div>
    )
  }

  return (
    <div className="space-y-6 max-w-2xl">
      {/* Header */}
      <div>
        <h1 className="text-xl font-semibold text-(--color-text)">Commission Configuration</h1>
        <p className="mt-0.5 text-sm text-(--color-text-muted)">
          Set the global default commission applied to all ticket sales.
        </p>
      </div>

      <form onSubmit={handleSave} className="space-y-6">

        {/* Commission Type */}
        <div className="rounded-xl border border-(--color-border) bg-white p-6 space-y-4">
          <h2 className="font-medium text-(--color-text)">Commission Type</h2>
          <div className="grid grid-cols-2 gap-3">
            <button
              type="button"
              onClick={() => setType('percentage')}
              className={[
                'flex items-center gap-3 rounded-lg border-2 px-4 py-3 text-left transition-colors',
                type === 'percentage'
                  ? 'border-(--color-primary) bg-blue-50'
                  : 'border-(--color-border) hover:border-gray-300',
              ].join(' ')}
            >
              <Percent size={20} className={type === 'percentage' ? 'text-(--color-primary)' : 'text-(--color-text-muted)'} />
              <div>
                <p className={`font-medium text-sm ${type === 'percentage' ? 'text-(--color-primary)' : 'text-(--color-text)'}`}>
                  Percentage
                </p>
                <p className="text-xs text-(--color-text-muted)">e.g. 5% per ticket</p>
              </div>
            </button>

            <button
              type="button"
              onClick={() => setType('fixed')}
              className={[
                'flex items-center gap-3 rounded-lg border-2 px-4 py-3 text-left transition-colors',
                type === 'fixed'
                  ? 'border-(--color-primary) bg-blue-50'
                  : 'border-(--color-border) hover:border-gray-300',
              ].join(' ')}
            >
              <Hash size={20} className={type === 'fixed' ? 'text-(--color-primary)' : 'text-(--color-text-muted)'} />
              <div>
                <p className={`font-medium text-sm ${type === 'fixed' ? 'text-(--color-primary)' : 'text-(--color-text)'}`}>
                  Fixed Amount
                </p>
                <p className="text-xs text-(--color-text-muted)">e.g. ৳50 per ticket</p>
              </div>
            </button>
          </div>

          {/* Value */}
          <div className="flex items-end gap-3">
            <div className="flex-1">
              <Input
                label={type === 'percentage' ? 'Commission Rate (%)' : 'Commission Amount (৳)'}
                type="number"
                min={0}
                step={type === 'percentage' ? '0.01' : '1'}
                max={type === 'percentage' ? '100' : undefined}
                value={value}
                onChange={(e) => setValue(e.target.value)}
              />
            </div>
            <div className="pb-1 text-2xl font-semibold text-(--color-text-muted)">
              {type === 'percentage' ? '%' : '৳'}
            </div>
          </div>

          {/* Current saved value reminder */}
          {config && (
            <p className="text-xs text-(--color-text-muted)">
              Current saved:{' '}
              <span className="font-medium text-(--color-text)">
                {config.commission_type === 'percentage'
                  ? `${config.commission_value}%`
                  : `৳${config.commission_value}`}
              </span>{' '}
              per ticket
            </p>
          )}
        </div>

        {/* Free Events Toggle */}
        <div className="rounded-xl border border-(--color-border) bg-white p-6">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="font-medium text-(--color-text)">Allow Free Events</h2>
              <p className="mt-0.5 text-sm text-(--color-text-muted)">
                When enabled, organizers can create events with ৳0 ticket price.
              </p>
            </div>
            <button
              type="button"
              onClick={() => setFreeEvents((v) => !v)}
              className={[
                'relative inline-flex h-6 w-11 flex-shrink-0 rounded-full border-2 border-transparent',
                'transition-colors duration-200 focus:outline-none focus:ring-2 focus:ring-(--color-primary) focus:ring-offset-2',
                freeEvents ? 'bg-(--color-primary)' : 'bg-gray-200',
              ].join(' ')}
              role="switch"
              aria-checked={freeEvents}
            >
              <span
                className={[
                  'inline-block h-5 w-5 rounded-full bg-white shadow transform transition-transform duration-200',
                  freeEvents ? 'translate-x-5' : 'translate-x-0',
                ].join(' ')}
              />
            </button>
          </div>
        </div>

        {/* Save */}
        {saveError && (
          <p className="text-sm text-(--color-error)">{saveError}</p>
        )}
        <div className="flex items-center gap-4">
          <Button type="submit" isLoading={saving}>
            Save Settings
          </Button>
          {saved && (
            <p className="text-sm font-medium text-green-600">Settings saved successfully.</p>
          )}
        </div>
      </form>
    </div>
  )
}
