import { Building2 } from 'lucide-react'
import type { EventSponsor } from '@/types'

const TIER_LABEL: Record<EventSponsor['tier'], string> = {
  gold:    'Gold',
  silver:  'Silver',
  bronze:  'Bronze',
  partner: 'Partner',
}

const TIER_COLOR: Record<EventSponsor['tier'], string> = {
  gold:    'bg-yellow-50 text-yellow-700 border-yellow-200',
  silver:  'bg-gray-100 text-gray-600 border-gray-200',
  bronze:  'bg-orange-50 text-orange-700 border-orange-200',
  partner: 'bg-blue-50 text-(--color-primary) border-blue-200',
}

export default function SponsorsSection({ sponsors }: { sponsors: EventSponsor[] }) {
  if (sponsors.length === 0) return null

  return (
    <section id="sponsors">
      <h2 className="text-xl font-bold text-(--color-text) mb-6">Sponsors</h2>
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-4">
        {sponsors.map((s) => (
          <div key={s.id}
            className="flex flex-col items-center gap-3 bg-(--color-surface) rounded-xl p-4 border border-(--color-border) text-center">
            {s.logo_url ? (
              <img src={s.logo_url} alt={s.name}
                className="h-12 max-w-full object-contain" />
            ) : (
              <div className="w-12 h-12 rounded-xl bg-white border border-(--color-border) flex items-center justify-center">
                <Building2 className="w-6 h-6 text-(--color-text-muted)" />
              </div>
            )}
            <div>
              <p className="font-semibold text-(--color-text) text-sm">{s.name}</p>
              <span className={`mt-1 inline-block text-xs font-medium px-2 py-0.5 rounded-full border ${TIER_COLOR[s.tier]}`}>
                {TIER_LABEL[s.tier]}
              </span>
            </div>
            {s.website && (
              <a href={s.website} target="_blank" rel="noopener noreferrer"
                className="text-xs text-(--color-primary) hover:underline truncate max-w-full">
                Visit →
              </a>
            )}
          </div>
        ))}
      </div>
    </section>
  )
}
