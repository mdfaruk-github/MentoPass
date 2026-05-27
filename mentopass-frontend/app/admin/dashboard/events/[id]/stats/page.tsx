'use client'

import { useEffect, useState } from 'react'
import { useParams, useRouter } from 'next/navigation'
import { ArrowLeft, Calendar, MapPin, Tag, Building2, BarChart2, Users, Download } from 'lucide-react'
import adminApi from '@/lib/admin-api'
import Spinner from '@/components/ui/Spinner'
import type { Event } from '@/types'

// ─── Types ────────────────────────────────────────────────────────────────────

interface TierStat {
  id: number
  name: string
  price: number
  quantity_total: number
  quantity_sold: number
  available: number
  revenue: number
}

interface EventStats {
  total_registrations: number
  pending: number
  approved: number
  rejected: number
  gross_revenue: number
  commission_type: 'percentage' | 'fixed'
  commission_value: number
  commission_source: string
  total_commission_due: number
  commission_received: number
  commission_owed: number
  tier_stats: TierStat[]
}

// ─── Helpers ──────────────────────────────────────────────────────────────────

const STATUS_STYLES: Record<Event['status'], string> = {
  pending:    'bg-yellow-50 text-yellow-700 border-yellow-200',
  approved:   'bg-blue-50 text-blue-700 border-blue-200',
  live:       'bg-green-50 text-green-700 border-green-200',
  rejected:   'bg-red-50 text-red-700 border-red-200',
  ended:      'bg-gray-100 text-gray-500 border-gray-200',
  taken_down: 'bg-orange-50 text-orange-700 border-orange-200',
}

const STATUS_LABELS: Record<Event['status'], string> = {
  pending: 'Pending', approved: 'Approved', live: 'Live',
  rejected: 'Rejected', ended: 'Ended', taken_down: 'Taken Down',
}

function fmt(n: number) {
  return '৳' + n.toLocaleString('en-IN')
}

function StatCard({ label, value, color = 'text-(--color-text)' }: { label: string; value: string | number; color?: string }) {
  return (
    <div className="bg-white rounded-xl border border-(--color-border) px-5 py-4 text-center">
      <p className={`text-2xl font-bold ${color}`}>{value}</p>
      <p className="text-xs text-(--color-text-muted) mt-1 font-medium">{label}</p>
    </div>
  )
}

// ─── Page ─────────────────────────────────────────────────────────────────────

export default function AdminEventStatsPage() {
  const { id } = useParams<{ id: string }>()
  const router = useRouter()

  const [event, setEvent]     = useState<Event | null>(null)
  const [stats, setStats]     = useState<EventStats | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError]     = useState('')
  const [exporting, setExporting] = useState(false)

  useEffect(() => {
    Promise.all([
      adminApi.get(`/admin/events`),
      adminApi.get(`/admin/events/${id}/stats`),
    ])
      .then(([eventsRes, statsRes]) => {
        const found = (eventsRes.data.data as Event[]).find((e) => String(e.id) === String(id))
        if (!found) { setError('Event not found.'); return }
        setEvent(found)
        setStats(statsRes.data.data)
      })
      .catch(() => setError('Failed to load stats.'))
      .finally(() => setLoading(false))
  }, [id])

  const exportCSV = async () => {
    if (!event) return
    setExporting(true)
    try {
      const res = await adminApi.get(`/admin/events/${id}/registrations`)
      const rows: Record<string, unknown>[] = res.data.data

      const cols = [
        'id', 'name', 'email', 'phone', 'organization', 'designation',
        'ticket_tier_name', 'status', 'payment_method', 'transaction_number',
        'sender_number', 'bank_name', 'amount_paid', 'payment_date', 'created_at',
      ]

      const escape = (v: unknown) => {
        const s = v == null ? '' : String(v)
        return s.includes(',') || s.includes('"') || s.includes('\n')
          ? `"${s.replace(/"/g, '""')}"` : s
      }

      const csv = [
        cols.join(','),
        ...rows.map(r => cols.map(c => escape(r[c])).join(',')),
      ].join('\n')

      const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' })
      const url  = URL.createObjectURL(blob)
      const a    = document.createElement('a')
      a.href     = url
      a.download = `${event.slug}-registrations.csv`
      a.click()
      URL.revokeObjectURL(url)
    } catch {
      alert('Failed to export. Please try again.')
    } finally {
      setExporting(false)
    }
  }

  if (loading) return (
    <div className="flex justify-center py-24"><Spinner /></div>
  )

  if (error || !event || !stats) return (
    <div className="py-16 text-center text-sm text-(--color-error)">{error || 'Something went wrong.'}</div>
  )

  const commissionLabel = stats.commission_type === 'percentage'
    ? `${stats.commission_value}% (${stats.commission_source})`
    : `${fmt(stats.commission_value)} flat (${stats.commission_source})`

  return (
    <div className="space-y-6">

      {/* Header */}
      <div className="flex items-start justify-between gap-4">
        <div>
          <button
            onClick={() => router.back()}
            className="flex items-center gap-1.5 text-sm text-(--color-text-muted) hover:text-(--color-primary) mb-3 transition-colors"
          >
            <ArrowLeft size={14} /> Back to Events
          </button>
          <h1 className="text-xl font-bold text-(--color-text)">{event.title}</h1>
          <div className="mt-2 flex flex-wrap items-center gap-3">
            {event.organizer && (
              <span className="flex items-center gap-1.5 text-xs text-(--color-text-muted)">
                <Building2 size={12} />{event.organizer.organization_name}
              </span>
            )}
            <span className="flex items-center gap-1.5 text-xs text-(--color-text-muted)">
              <Calendar size={12} />
              {new Date(event.event_date).toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' })}
            </span>
            <span className="flex items-center gap-1.5 text-xs text-(--color-text-muted)">
              <MapPin size={12} />{event.venue}
            </span>
            {event.category && (
              <span className="flex items-center gap-1.5 text-xs text-(--color-text-muted)">
                <Tag size={12} />{event.category.name}
              </span>
            )}
            <span className={`inline-flex items-center rounded-full border px-2.5 py-0.5 text-xs font-medium ${STATUS_STYLES[event.status]}`}>
              {STATUS_LABELS[event.status]}
            </span>
          </div>
        </div>
        <button
          onClick={exportCSV}
          disabled={exporting}
          className="shrink-0 flex items-center gap-2 px-4 py-2 rounded-lg border border-(--color-border) bg-white text-sm font-medium text-(--color-text) hover:border-(--color-primary) hover:text-(--color-primary) transition-colors disabled:opacity-60 disabled:cursor-not-allowed"
        >
          {exporting ? 'Exporting…' : <><Download size={14} /> Export CSV</>}
        </button>
      </div>

      {/* Registration overview */}
      <div>
        <h2 className="text-sm font-semibold text-(--color-text-muted) uppercase tracking-wide mb-3 flex items-center gap-2">
          <Users size={14} /> Registration Overview
        </h2>
        <div className="grid grid-cols-4 gap-4">
          <StatCard label="Total Registrations" value={stats.total_registrations} />
          <StatCard label="Pending"  value={stats.pending}  color="text-yellow-600" />
          <StatCard label="Approved" value={stats.approved} color="text-green-600" />
          <StatCard label="Rejected" value={stats.rejected} color="text-red-600" />
        </div>
      </div>

      {/* Ticket tiers */}
      <div>
        <h2 className="text-sm font-semibold text-(--color-text-muted) uppercase tracking-wide mb-3 flex items-center gap-2">
          <BarChart2 size={14} /> Ticket Tiers — Capacity & Revenue
        </h2>
        <div className="bg-white rounded-xl border border-(--color-border) overflow-hidden">
          <table className="w-full text-sm">
            <thead className="bg-(--color-surface) border-b border-(--color-border)">
              <tr>
                {['Tier', 'Price', 'Sold / Capacity', 'Fill Rate', 'Remaining', 'Revenue'].map(h => (
                  <th key={h} className="text-left px-4 py-3 text-xs font-semibold text-(--color-text-muted) uppercase tracking-wide">{h}</th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-(--color-border)">
              {stats.tier_stats.map((tier) => {
                const pct = tier.quantity_total > 0 ? Math.round((tier.quantity_sold / tier.quantity_total) * 100) : 0
                const barColor = pct === 100 ? 'bg-red-500' : pct >= 80 ? 'bg-yellow-400' : 'bg-(--color-primary)'
                return (
                  <tr key={tier.id} className="hover:bg-(--color-surface)/40">
                    <td className="px-4 py-3">
                      <p className="font-semibold text-(--color-text)">{tier.name}</p>
                      <p className="text-xs text-(--color-text-muted) mt-0.5">
                        {tier.price === 0 ? 'Free' : fmt(tier.price)}
                      </p>
                    </td>
                    <td className="px-4 py-3 text-(--color-text)">{tier.price === 0 ? 'Free' : fmt(tier.price)}</td>
                    <td className="px-4 py-3 text-(--color-text)">{tier.quantity_sold} / {tier.quantity_total}</td>
                    <td className="px-4 py-3">
                      <div className="flex items-center gap-2">
                        <div className="flex-1 h-1.5 bg-(--color-surface) rounded-full overflow-hidden">
                          <div className={`h-full rounded-full ${barColor}`} style={{ width: `${pct}%` }} />
                        </div>
                        <span className="text-xs text-(--color-text-muted) w-8 text-right">{pct}%</span>
                      </div>
                    </td>
                    <td className="px-4 py-3">
                      {tier.available === 0
                        ? <span className="text-xs font-semibold text-red-600">Sold Out</span>
                        : <span className="text-(--color-text)">{tier.available}</span>
                      }
                    </td>
                    <td className="px-4 py-3 font-semibold text-(--color-text)">{fmt(tier.revenue)}</td>
                  </tr>
                )
              })}
            </tbody>
            <tfoot className="bg-(--color-surface) border-t border-(--color-border)">
              <tr>
                <td colSpan={5} className="px-4 py-3 text-right text-sm font-semibold text-(--color-text-muted)">
                  Total Event Revenue
                </td>
                <td className="px-4 py-3 font-bold text-(--color-text)">{fmt(stats.gross_revenue)}</td>
              </tr>
            </tfoot>
          </table>
        </div>
      </div>

      {/* Commission */}
      <div>
        <h2 className="text-sm font-semibold text-(--color-text-muted) uppercase tracking-wide mb-3">
          Commission from Organizer
          <span className="ml-2 normal-case text-xs font-semibold bg-blue-50 text-blue-700 border border-blue-200 px-2 py-0.5 rounded-full">
            {commissionLabel}
          </span>
        </h2>
        <div className="grid grid-cols-4 gap-4">
          <div className="bg-white rounded-xl border border-(--color-border) px-5 py-4">
            <p className="text-xs text-(--color-text-muted) font-medium mb-1.5">Total Event Revenue</p>
            <p className="text-xl font-bold text-(--color-text)">{fmt(stats.gross_revenue)}</p>
            <p className="text-xs text-(--color-text-muted) mt-1">Approved registrations only</p>
          </div>
          <div className="bg-white rounded-xl border border-(--color-border) px-5 py-4">
            <p className="text-xs text-(--color-text-muted) font-medium mb-1.5">Total Commission Due</p>
            <p className="text-xl font-bold text-(--color-text)">{fmt(stats.total_commission_due)}</p>
            <p className="text-xs text-(--color-text-muted) mt-1">{commissionLabel}</p>
          </div>
          <div className="bg-white rounded-xl border border-(--color-border) px-5 py-4">
            <p className="text-xs text-(--color-text-muted) font-medium mb-1.5">Commission Received</p>
            <p className="text-xl font-bold text-green-600">{fmt(stats.commission_received)}</p>
            <span className="inline-flex items-center gap-1 text-xs font-semibold bg-green-50 text-green-700 border border-green-200 px-2 py-0.5 rounded-full mt-1.5">
              ✓ {stats.commission_received >= stats.total_commission_due ? 'Fully settled' : 'Settled partially'}
            </span>
          </div>
          <div className="bg-amber-50 rounded-xl border border-amber-200 px-5 py-4">
            <p className="text-xs text-amber-700 font-medium mb-1.5">Commission Still Owed</p>
            <p className="text-xl font-bold text-amber-700">{fmt(stats.commission_owed)}</p>
            <span className="inline-flex items-center gap-1 text-xs font-semibold bg-amber-100 text-amber-700 border border-amber-300 px-2 py-0.5 rounded-full mt-1.5">
              ⚠ Pending collection
            </span>
          </div>
        </div>
      </div>

    </div>
  )
}
