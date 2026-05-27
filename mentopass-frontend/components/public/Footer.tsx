import Link from 'next/link'
import type { SiteSettings } from '@/types'

async function getSettings(): Promise<Partial<SiteSettings>> {
  try {
    const res = await fetch(`${process.env.BACKEND_URL ?? 'http://localhost:8000'}/api/v1/site-settings`, {
      next: { revalidate: 300 },
    })
    if (!res.ok) return {}
    return (await res.json()).data ?? {}
  } catch {
    return {}
  }
}

export default async function Footer() {
  const s = await getSettings()

  const socials = [
    { href: s.social_facebook,  label: 'Facebook' },
    { href: s.social_instagram, label: 'Instagram' },
    { href: s.social_twitter,   label: 'Twitter / X' },
    { href: s.social_linkedin,  label: 'LinkedIn' },
    { href: s.social_youtube,   label: 'YouTube' },
  ].filter((l) => l.href)

  return (
    <footer className="bg-(--color-dark) text-white mt-auto">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 py-12">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-10">

          {/* Brand */}
          <div className="space-y-3">
            <p className="text-xl font-bold text-(--color-primary)">MentoPass</p>
            {s.footer_tagline && (
              <p className="text-sm text-white/70 font-medium">{s.footer_tagline}</p>
            )}
            {s.footer_description && (
              <p className="text-sm text-white/50 leading-relaxed">{s.footer_description}</p>
            )}
            {socials.length > 0 && (
              <div className="flex flex-wrap gap-2 pt-1">
                {socials.map(({ href, label }) => (
                  <a key={label} href={href!} target="_blank" rel="noopener noreferrer"
                    className="text-xs text-white/60 hover:text-white border border-white/20 hover:border-white/50 px-3 py-1 rounded-full transition-colors">
                    {label}
                  </a>
                ))}
              </div>
            )}
          </div>

          {/* Quick links */}
          <div>
            <p className="text-xs font-semibold text-white/40 uppercase tracking-widest mb-4">Navigation</p>
            <ul className="space-y-2.5">
              {[
                { href: '/',                 label: 'Home' },
                { href: '/events',           label: 'Browse Events' },
                { href: '/contact',          label: 'Contact Us' },
                { href: '/organizer/login',  label: 'Organizer Login' },
              ].map(({ href, label }) => (
                <li key={href}>
                  <Link href={href} className="text-sm text-white/70 hover:text-white transition-colors">
                    {label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Contact */}
          <div>
            <p className="text-xs font-semibold text-white/40 uppercase tracking-widest mb-4">Contact</p>
            <div className="space-y-2 text-sm text-white/70">
              {s.contact_address && (
                <p className="whitespace-pre-line leading-relaxed">{s.contact_address}</p>
              )}
              {s.contact_phone && <p>{s.contact_phone}</p>}
              {s.contact_email && (
                <a href={`mailto:${s.contact_email}`} className="hover:text-white transition-colors">
                  {s.contact_email}
                </a>
              )}
              {!s.contact_address && !s.contact_phone && !s.contact_email && (
                <p className="text-white/30 italic">Contact info not configured.</p>
              )}
            </div>
          </div>
        </div>

        <div className="mt-10 pt-6 border-t border-white/10 text-center text-xs text-white/30">
          © {new Date().getFullYear()} MentoPass. All rights reserved.
        </div>
      </div>
    </footer>
  )
}
