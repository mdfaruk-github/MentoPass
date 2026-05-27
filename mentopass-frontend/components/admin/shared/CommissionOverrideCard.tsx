'use client'

import { useState, useEffect, useCallback } from 'react'
import { Pencil, Trash2, Check, X as XIcon } from 'lucide-react'
import adminApi from '@/lib/admin-api'
import type { CommissionApplied, CommissionOverride, CommissionType } from '@/types'

const SOURCE_LABELS: Record<string, string> = {
  event:      'Event override',
  organizer:  'Organizer agreement',
  global:     'Global default',
}

const SOURCE_COLORS: Record<string, string> = {
  event:      'bg-purple-50 text-purple-700 border-purple-200',
  organizer:  'bg-blue-50 text-blue-700 border-blue-200',
  global:     'bg-gray-100 text-gray-600 border-gray-200',
}

function formatRate(type: string, value: number) {
  return type === 'fixed' ? `৳${value} per registration` : `${value}% of ticket revenue`
}

interface CommissionOverrideCardProps {
  /** e.g. '/admin/organizers/5/commission' */
  basePath: string
  /** 'organizer' | 'event' — used to label what level this card manages */
  level: 'organizer' | 'event'
  /** If true, show the resolved effective rate (event card gets this from the API) */
  showEffective?: boolean
}

export default function CommissionOverrideCard({
  basePath,
  level,
  showEffective = false,
}: CommissionOverrideCardProps) {
  const [override, setOverride]     = useState<CommissionOverride | null>(null)
  const [effective, setEffective]   = useState<CommissionApplied | null>(null)
  const [loading, setLoading]       = useState(true)
  const [editing, setEditing]       = useState(false)
  const [saving, setSaving]         = useState(false)
  const [deleting, setDeleting]     = useState(false)
  const [error, setError]           = useState('')
  const [confirmDelete, setConfirmDelete] = useState(false)

  // Form state
  const [formType, setFormType]   = useState<CommissionType>('percentage')
  const [formValue, setFormValue] = useState('')
  const [formNotes, setFormNotes] = useState('')

  const load = useCallback(async () => {
    setLoading(true)
    try {
      const res = await adminApi.get(basePath)
      if (showEffective) {
        // event shape: { override, effective }
        setOverride(res.data.data.override)
        setEffective(res.data.data.effective)
      } else {
        // organizer shape: override | null directly
        setOverride(res.data.data)
      }
    } catch {
      // silently ignore — non-critical section
    } finally {
      setLoading(false)
    }
  }, [basePath, showEffective])

  useEffect(() => { load() }, [load])

  const startEdit = () => {
    setFormType(override?.commission_type ?? 'percentage')
    setFormValue(String(override?.commission_value ?? ''))
    setFormNotes(override?.notes ?? '')
    setError('')
    setEditing(true)
  }

  const handleSave = async () => {
    if (!formValue || isNaN(Number(formValue)) || Number(formValue) < 0) {
      setError('Enter a valid commission value.')
      return
    }
    setSaving(true)
    setError('')
    try {
      const res = await adminApi.put(basePath, {
        commission_type:  formType,
        commission_value: Number(formValue),
        notes: formNotes.trim() || null,
      })
      setOverride(res.data.data)
      if (showEffective) await load() // refresh effective rate
      setEditing(false)
    } catch (err: unknown) {
      const msg = (err as { response?: { data?: { message?: string } } })?.response?.data?.message
      setError(msg ?? 'Failed to save.')
    } finally {
      setSaving(false)
    }
  }

  const handleDelete = async () => {
    setDeleting(true)
    try {
      await adminApi.delete(basePath)
      setOverride(null)
      if (showEffective) await load()
      setConfirmDelete(false)
    } catch {
      setError('Failed to remove override.')
    } finally {
      setDeleting(false)
    }
  }

  if (loading) {
    return (
      <div className="rounded-lg border border-(--color-border) p-4">
        <div className="h-4 w-32 bg-gray-100 rounded animate-pulse mb-2" />
        <div className="h-3 w-48 bg-gray-100 rounded animate-pulse" />
      </div>
    )
  }

  return (
    <div className="rounded-lg border border-(--color-border) overflow-hidden">
      {/* Header */}
      <div className="flex items-center justify-between px-4 py-3 bg-(--color-surface) border-b border-(--color-border)">
        <p className="text-xs font-semibold text-(--color-text-muted) uppercase tracking-wide">
          Commission — {level === 'event' ? 'Event Override' : 'Organizer Agreement'}
        </p>
        <div className="flex items-center gap-1.5">
          {!editing && (
            <button
              type="button"
              onClick={startEdit}
              title={override ? 'Edit override' : 'Set override'}
              className="p-1.5 rounded text-(--color-text-muted) hover:bg-(--color-border) transition-colors"
            >
              <Pencil size={13} />
            </button>
          )}
          {!editing && override && (
            <button
              type="button"
              onClick={() => setConfirmDelete(true)}
              title="Remove override"
              className="p-1.5 rounded text-red-400 hover:bg-red-50 transition-colors"
            >
              <Trash2 size={13} />
            </button>
          )}
        </div>
      </div>

      <div className="px-4 py-4 space-y-3">

        {/* Effective rate (event card only) */}
        {showEffective && effective && (
          <div className="flex items-center justify-between text-sm">
            <span className="text-(--color-text-muted) text-xs">Effective rate</span>
            <div className="flex items-center gap-2">
              <span className="font-semibold text-(--color-text) text-xs">{formatRate(effective.type, effective.value)}</span>
              <span className={`text-[10px] font-medium px-2 py-0.5 rounded-full border ${SOURCE_COLORS[effective.source]}`}>
                {SOURCE_LABELS[effective.source]}
              </span>
            </div>
          </div>
        )}

        {/* Current override display */}
        {!editing && (
          override ? (
            <div className="space-y-2 text-sm">
              <div className="flex items-center justify-between">
                <span className="text-(--color-text-muted) text-xs">Override rate</span>
                <span className="font-semibold text-(--color-text) text-xs">{formatRate(override.commission_type, override.commission_value)}</span>
              </div>
              {override.notes && (
                <div className="flex items-start gap-2">
                  <span className="text-(--color-text-muted) text-xs shrink-0">Notes</span>
                  <span className="text-(--color-text) text-xs leading-relaxed">{override.notes}</span>
                </div>
              )}
              <p className="text-[10px] text-(--color-text-muted)">
                Last updated {new Date(override.updated_at).toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' })}
              </p>
            </div>
          ) : (
            <p className="text-xs text-(--color-text-muted)">
              No {level}-level override. {showEffective ? 'Rate falls through to organizer or global default.' : 'Global rate applies.'}
            </p>
          )
        )}

        {/* Edit form */}
        {editing && (
          <div className="space-y-3">
            {error && <p className="text-xs text-(--color-error)">{error}</p>}

            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-1">
                <label className="text-xs font-medium text-(--color-text)">Type</label>
                <select
                  value={formType}
                  onChange={(e) => setFormType(e.target.value as CommissionType)}
                  className="w-full border border-(--color-border) rounded-lg px-3 py-1.5 text-sm focus:outline-none focus:ring-1 focus:ring-(--color-primary) bg-white"
                >
                  <option value="percentage">Percentage (%)</option>
                  <option value="fixed">Fixed (৳ per registration)</option>
                </select>
              </div>
              <div className="space-y-1">
                <label className="text-xs font-medium text-(--color-text)">
                  Value {formType === 'percentage' ? '(%)' : '(৳)'}
                </label>
                <input
                  type="number"
                  min="0"
                  step="0.01"
                  value={formValue}
                  onChange={(e) => setFormValue(e.target.value)}
                  placeholder={formType === 'percentage' ? 'e.g. 3' : 'e.g. 50'}
                  className="w-full border border-(--color-border) rounded-lg px-3 py-1.5 text-sm focus:outline-none focus:ring-1 focus:ring-(--color-primary)"
                />
              </div>
            </div>

            <div className="space-y-1">
              <label className="text-xs font-medium text-(--color-text)">Notes <span className="text-(--color-text-muted) font-normal">(optional — MOU ref, reason)</span></label>
              <textarea
                rows={2}
                maxLength={500}
                value={formNotes}
                onChange={(e) => setFormNotes(e.target.value)}
                placeholder="e.g. MOU signed 12 Jan 2026 — 3% rate agreed for 1 year"
                className="w-full border border-(--color-border) rounded-lg px-3 py-1.5 text-sm resize-none focus:outline-none focus:ring-1 focus:ring-(--color-primary)"
              />
            </div>

            <div className="flex justify-end gap-2">
              <button
                type="button"
                onClick={() => { setEditing(false); setError('') }}
                className="flex items-center gap-1 px-3 py-1.5 rounded-lg border border-(--color-border) text-xs text-(--color-text-muted) hover:bg-(--color-surface) transition-colors"
              >
                <XIcon size={12} /> Cancel
              </button>
              <button
                type="button"
                onClick={handleSave}
                disabled={saving}
                className="flex items-center gap-1 px-3 py-1.5 rounded-lg bg-(--color-primary) text-white text-xs font-medium hover:opacity-90 disabled:opacity-50 transition-opacity"
              >
                {saving ? 'Saving…' : <><Check size={12} /> Save</>}
              </button>
            </div>
          </div>
        )}

        {/* Delete confirm */}
        {confirmDelete && (
          <div className="rounded-lg bg-red-50 border border-red-200 p-3 space-y-2">
            <p className="text-xs text-red-700 font-medium">Remove this override? The {level === 'event' ? 'organizer or global' : 'global'} rate will apply instead.</p>
            <div className="flex gap-2 justify-end">
              <button
                type="button"
                onClick={() => setConfirmDelete(false)}
                className="px-2.5 py-1 rounded text-xs border border-(--color-border) text-(--color-text-muted) hover:bg-white transition-colors"
              >
                Keep
              </button>
              <button
                type="button"
                onClick={handleDelete}
                disabled={deleting}
                className="px-2.5 py-1 rounded text-xs bg-red-600 text-white hover:bg-red-700 disabled:opacity-50 transition-colors"
              >
                {deleting ? 'Removing…' : 'Remove'}
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  )
}
