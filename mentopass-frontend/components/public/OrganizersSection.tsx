import { UserCircle2 } from 'lucide-react'
import type { EventOrganizerMember } from '@/types'

export default function OrganizersSection({ members }: { members: EventOrganizerMember[] }) {
  if (members.length === 0) return null

  return (
    <section id="organizers">
      <h2 className="text-xl font-bold text-(--color-text) mb-6">Organizers</h2>
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-4">
        {members.map((m) => (
          <div key={m.id}
            className="flex flex-col items-center gap-2 bg-(--color-surface) rounded-xl p-4 border border-(--color-border) text-center">
            {m.photo_url ? (
              <img src={m.photo_url} alt={m.name}
                className="w-14 h-14 rounded-full object-cover border-2 border-(--color-border)" />
            ) : (
              <div className="w-14 h-14 rounded-full bg-white border-2 border-(--color-border) flex items-center justify-center">
                <UserCircle2 className="w-7 h-7 text-(--color-text-muted)" />
              </div>
            )}
            <div>
              <p className="font-semibold text-(--color-text) text-sm">{m.name}</p>
              <p className="text-xs text-(--color-text-muted)">{m.role}</p>
            </div>
          </div>
        ))}
      </div>
    </section>
  )
}
