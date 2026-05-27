import { UserCircle2 } from 'lucide-react'
import type { EventVolunteer } from '@/types'

export default function VolunteersSection({ volunteers }: { volunteers: EventVolunteer[] }) {
  if (volunteers.length === 0) return null

  return (
    <section id="volunteers">
      <h2 className="text-xl font-bold text-(--color-text) mb-6">Volunteers</h2>
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-4">
        {volunteers.map((v) => (
          <div key={v.id}
            className="flex flex-col items-center gap-2 bg-(--color-surface) rounded-xl p-4 border border-(--color-border) text-center">
            {v.photo_url ? (
              <img src={v.photo_url} alt={v.name}
                className="w-14 h-14 rounded-full object-cover border-2 border-(--color-border)" />
            ) : (
              <div className="w-14 h-14 rounded-full bg-white border-2 border-(--color-border) flex items-center justify-center">
                <UserCircle2 className="w-7 h-7 text-(--color-text-muted)" />
              </div>
            )}
            <div>
              <p className="font-semibold text-(--color-text) text-sm">{v.name}</p>
              <p className="text-xs text-(--color-text-muted)">{v.role}</p>
            </div>
          </div>
        ))}
      </div>
    </section>
  )
}
