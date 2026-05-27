import { UserCircle2 } from 'lucide-react'
import type { EventSpeaker } from '@/types'

const TYPE_STYLES: Record<string, string> = {
  'Keynote Speaker': 'bg-blue-100 text-blue-700',
  'Guest Speaker':   'bg-emerald-100 text-emerald-700',
  'Panelist':        'bg-orange-100 text-orange-700',
  'Moderator':       'bg-purple-100 text-purple-700',
}

function LinkedInIcon() {
  return (
    <svg viewBox="0 0 24 24" className="w-4 h-4 fill-current" aria-hidden>
      <path d="M20.447 20.452h-3.554v-5.569c0-1.328-.027-3.037-1.852-3.037-1.853 0-2.136 1.445-2.136 2.939v5.667H9.351V9h3.414v1.561h.046c.477-.9 1.637-1.85 3.37-1.85 3.601 0 4.267 2.37 4.267 5.455v6.286zM5.337 7.433a2.062 2.062 0 0 1-2.063-2.065 2.064 2.064 0 1 1 2.063 2.065zm1.782 13.019H3.555V9h3.564v11.452zM22.225 0H1.771C.792 0 0 .774 0 1.729v20.542C0 23.227.792 24 1.771 24h20.451C23.2 24 24 23.227 24 22.271V1.729C24 .774 23.2 0 22.222 0h.003z"/>
    </svg>
  )
}

export default function SpeakersSection({ speakers }: { speakers: EventSpeaker[] }) {
  if (speakers.length === 0) return null

  return (
    <section id="speakers">
      <h2 className="text-xl font-bold text-(--color-text) mb-6">Speakers</h2>
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
        {speakers.map((s) => (
          <div key={s.id} className="flex flex-col bg-white rounded-2xl border border-(--color-border) overflow-hidden shadow-sm hover:shadow-md transition-shadow">

            {/* Type badge */}
            <div className="px-4 pt-4">
              {s.speaker_type ? (
                <span className={`inline-block text-xs font-semibold px-2.5 py-1 rounded-full ${TYPE_STYLES[s.speaker_type] ?? 'bg-gray-100 text-gray-600'}`}>
                  {s.speaker_type}
                </span>
              ) : (
                <span className="inline-block text-xs font-semibold px-2.5 py-1 rounded-full bg-gray-100 text-gray-500">
                  Speaker
                </span>
              )}
            </div>

            {/* Avatar */}
            <div className="flex justify-center pt-4 pb-3">
              {s.photo_url ? (
                <img
                  src={s.photo_url}
                  alt={s.name}
                  className="w-20 h-20 rounded-full object-cover border-4 border-(--color-surface)"
                />
              ) : (
                <div className="w-20 h-20 rounded-full bg-(--color-surface) border-4 border-(--color-border) flex items-center justify-center">
                  <UserCircle2 className="w-10 h-10 text-(--color-text-muted)" />
                </div>
              )}
            </div>

            {/* Identity */}
            <div className="px-4 text-center">
              <p className="font-bold text-(--color-text) text-sm leading-snug">{s.name}</p>
              {s.title && (
                <p className="text-xs text-(--color-primary) font-medium mt-0.5">{s.title}</p>
              )}
              {s.organization && (
                <p className="text-xs text-(--color-text-muted) mt-0.5">{s.organization}</p>
              )}
            </div>

            {/* Topic */}
            {s.topic && (
              <div className="mx-4 mt-3 px-3 py-2.5 bg-(--color-surface) rounded-xl border-l-2 border-(--color-primary)">
                <p className="text-xs text-(--color-text) leading-relaxed italic line-clamp-3">
                  &ldquo;{s.topic}&rdquo;
                </p>
              </div>
            )}

            {/* LinkedIn */}
            <div className="mt-auto px-4 py-3 pt-3">
              {s.linkedin_url ? (
                <a
                  href={s.linkedin_url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex items-center justify-center gap-1.5 text-xs font-semibold text-[#0A66C2] hover:underline"
                >
                  <LinkedInIcon /> View on LinkedIn
                </a>
              ) : (
                <div className="h-5" />
              )}
            </div>

          </div>
        ))}
      </div>
    </section>
  )
}
