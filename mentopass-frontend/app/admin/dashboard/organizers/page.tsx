'use client'

import { useState, useEffect } from 'react'
import { X, ExternalLink, Building2 } from 'lucide-react'
import adminApi from '@/lib/admin-api'
import Spinner from '@/components/ui/Spinner'
import CommissionOverrideCard from '@/components/admin/shared/CommissionOverrideCard'
import type { OrganizerData } from '@/types'

// ─── Detail Modal ─────────────────────────────────────────────────────────────

interface DetailModalProps {
  organizer: OrganizerData
  onClose: () => void
}

function DetailModal({ organizer, onClose }: DetailModalProps) {
  useEffect(() => {
    const handler = (e: KeyboardEvent) => { if (e.key === 'Escape') onClose() }
    window.addEventListener('keydown', handler)
    return () => window.removeEventListener('keydown', handler)
  }, [onClose])

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 px-4"
      onClick={(e) => { if (e.target === e.currentTarget) onClose() }}
      aria-modal="true"
      role="dialog"
    >
      <div className="w-full max-w-lg rounded-xl bg-white shadow-xl overflow-hidden flex flex-col max-h-[90vh]">
        {/* Header */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-(--color-border) shrink-0">
          <h2 className="text-lg font-semibold text-(--color-text)">Organizer Profile</h2>
          <button
            onClick={onClose}
            className="rounded p-1 text-(--color-text-muted) hover:bg-(--color-surface)"
            aria-label="Close"
          >
            <X size={18} />
          </button>
        </div>

        {/* Body — scrollable */}
        <div className="px-6 py-5 space-y-5 overflow-y-auto">
          {/* Logo + Name */}
          <div className="flex items-center gap-4">
            {organizer.logo_url ? (
              <img
                src={organizer.logo_url}
                alt={organizer.organization_name}
                className="h-16 w-16 rounded-lg object-contain p-1 bg-white border border-(--color-border)"
              />
            ) : (
              <div className="h-16 w-16 rounded-lg bg-(--color-surface) flex items-center justify-center border border-(--color-border)">
                <Building2 size={24} className="text-(--color-text-muted)" />
              </div>
            )}
            <div>
              <p className="text-lg font-semibold text-(--color-text)">{organizer.organization_name}</p>
              <p className="text-sm text-(--color-text-muted)">{organizer.name}</p>
            </div>
          </div>

          {/* Fields */}
          <div className="grid grid-cols-2 gap-4 text-sm">
            <Field label="Email"   value={organizer.email} />
            <Field label="Phone"   value={organizer.phone ?? '—'} />
            <Field label="Status"  value={organizer.status} capitalize />
            <Field label="Joined"  value={formatDate(organizer.joined_at)} />
            {organizer.website && (
              <div className="col-span-2">
                <p className="text-xs font-medium text-(--color-text-muted) mb-0.5">Website</p>
                <a
                  href={organizer.website}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1 text-(--color-primary) hover:underline"
                >
                  {organizer.website}
                  <ExternalLink size={12} />
                </a>
              </div>
            )}
            {organizer.bio && (
              <div className="col-span-2">
                <p className="text-xs font-medium text-(--color-text-muted) mb-0.5">Bio</p>
                <p className="text-(--color-text) leading-relaxed whitespace-pre-wrap">{organizer.bio}</p>
              </div>
            )}
          </div>

          {/* Commission override */}
          <CommissionOverrideCard
            basePath={`/admin/organizers/${organizer.id}/commission`}
            level="organizer"
          />
        </div>
      </div>
    </div>
  )
}

function Field({ label, value, capitalize }: { label: string; value: string; capitalize?: boolean }) {
  return (
    <div>
      <p className="text-xs font-medium text-(--color-text-muted) mb-0.5">{label}</p>
      <p className={`text-(--color-text) ${capitalize ? 'capitalize' : ''}`}>{value}</p>
    </div>
  )
}

function formatDate(iso: string) {
  return new Date(iso).toLocaleDateString('en-GB', {
    day: '2-digit', month: 'short', year: 'numeric',
  })
}

// ─── Page ─────────────────────────────────────────────────────────────────────

export default function OrganizersPage() {
  const [organizers, setOrganizers] = useState<OrganizerData[]>([])
  const [loading, setLoading]       = useState(true)
  const [fetchError, setFetchError] = useState('')
  const [selected, setSelected]     = useState<OrganizerData | null>(null)

  useEffect(() => {
    const load = async () => {
      try {
        const res = await adminApi.get('/admin/organizers')
        setOrganizers(res.data.data)
      } catch {
        setFetchError('Failed to load organizers.')
      } finally {
        setLoading(false)
      }
    }
    load()
  }, [])

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <h1 className="text-xl font-semibold text-(--color-text)">Organizers</h1>
        <p className="mt-0.5 text-sm text-(--color-text-muted)">
          All registered organizers on the platform.
        </p>
      </div>

      {/* Table */}
      <div className="rounded-xl border border-(--color-border) bg-white overflow-hidden">
        {loading ? (
          <div className="flex justify-center py-16">
            <Spinner />
          </div>
        ) : fetchError ? (
          <div className="py-12 text-center text-sm text-(--color-error)">{fetchError}</div>
        ) : organizers.length === 0 ? (
          <div className="py-16 text-center text-sm text-(--color-text-muted)">
            No organizers registered yet.
          </div>
        ) : (
          <table className="w-full text-sm">
            <thead className="border-b border-(--color-border) bg-(--color-surface)">
              <tr>
                <th className="px-4 py-3 text-left font-medium text-(--color-text-muted)">#</th>
                <th className="px-4 py-3 text-left font-medium text-(--color-text-muted)">Organization</th>
                <th className="px-4 py-3 text-left font-medium text-(--color-text-muted)">Contact Person</th>
                <th className="px-4 py-3 text-left font-medium text-(--color-text-muted)">Email</th>
                <th className="px-4 py-3 text-left font-medium text-(--color-text-muted)">Phone</th>
                <th className="px-4 py-3 text-left font-medium text-(--color-text-muted)">Joined</th>
                <th className="px-4 py-3 text-left font-medium text-(--color-text-muted)">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-(--color-border)">
              {organizers.map((org, i) => (
                <tr
                  key={org.id}
                  onClick={() => setSelected(org)}
                  className="hover:bg-(--color-surface)/50 cursor-pointer transition-colors"
                >
                  <td className="px-4 py-3 text-(--color-text-muted)">{i + 1}</td>
                  <td className="px-4 py-3 font-medium text-(--color-text)">{org.organization_name}</td>
                  <td className="px-4 py-3 text-(--color-text-muted)">{org.name}</td>
                  <td className="px-4 py-3 text-(--color-text-muted)">{org.email}</td>
                  <td className="px-4 py-3 text-(--color-text-muted)">{org.phone ?? '—'}</td>
                  <td className="px-4 py-3 text-(--color-text-muted)">{formatDate(org.joined_at)}</td>
                  <td className="px-4 py-3">
                    <span className="inline-flex items-center rounded-full bg-green-100 px-2.5 py-0.5 text-xs font-medium text-green-700 capitalize">
                      {org.status}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>

      {/* Detail Modal */}
      {selected && (
        <DetailModal
          organizer={selected}
          onClose={() => setSelected(null)}
        />
      )}
    </div>
  )
}
