import type { Metadata } from 'next'
import { MapPin, Phone, Mail } from 'lucide-react'
import Navbar from '@/components/public/Navbar'
import Footer from '@/components/public/Footer'
import ContactForm from '@/components/public/ContactForm'
import type { SiteSettings } from '@/types'

export const metadata: Metadata = {
  title: 'Contact Us — MentoPass',
  description: 'Get in touch with the MentoPass team for questions about events, ticketing, or our platform.',
}

const API = `${process.env.BACKEND_URL ?? 'http://localhost:8000'}/api/v1`

async function getSettings(): Promise<SiteSettings> {
  try {
    const res = await fetch(`${API}/site-settings`, { next: { revalidate: 300 } })
    return res.ok ? ((await res.json()).data ?? {}) as SiteSettings : {} as SiteSettings
  } catch { return {} as SiteSettings }
}

export default async function ContactPage() {
  const settings = await getSettings()

  const allSocials: { key: keyof SiteSettings; label: string }[] = [
    { key: 'social_facebook',  label: 'Facebook'   },
    { key: 'social_instagram', label: 'Instagram'  },
    { key: 'social_twitter',   label: 'Twitter / X' },
    { key: 'social_linkedin',  label: 'LinkedIn'   },
    { key: 'social_youtube',   label: 'YouTube'    },
  ]
  const socials = allSocials.filter((s) => settings[s.key])

  const hasInfo = settings.contact_address || settings.contact_phone || settings.contact_email || socials.length > 0

  return (
    <>
      <Navbar />
      <main className="flex-1">

        {/* Page header */}
        <section className="bg-(--color-surface) border-b border-(--color-border) py-12">
          <div className="max-w-4xl mx-auto px-4 sm:px-6 text-center">
            <h1 className="text-3xl sm:text-4xl font-bold text-(--color-text)">Contact Us</h1>
            <p className="mt-3 text-(--color-text-muted) max-w-xl mx-auto">
              Have a question about an event, ticketing, or our platform? We would love to hear from you.
            </p>
          </div>
        </section>

        <section className="max-w-4xl mx-auto px-4 sm:px-6 py-12">
          <div className={`grid grid-cols-1 gap-10 ${hasInfo ? 'lg:grid-cols-5' : ''}`}>

            {/* Contact form */}
            <div className={hasInfo ? 'lg:col-span-3' : ''}>
              <h2 className="text-xl font-bold text-(--color-text) mb-6">Send a Message</h2>
              <ContactForm />
            </div>

            {/* Contact info — only rendered when at least one field is set */}
            {hasInfo && (
              <div className="lg:col-span-2 space-y-6">
                <h2 className="text-xl font-bold text-(--color-text)">Get in Touch</h2>

                <div className="space-y-4">
                  {settings.contact_address && (
                    <div className="flex items-start gap-3">
                      <MapPin size={18} className="text-(--color-primary) mt-0.5 shrink-0" />
                      <p className="text-sm text-(--color-text) whitespace-pre-wrap">{settings.contact_address}</p>
                    </div>
                  )}
                  {settings.contact_phone && (
                    <div className="flex items-center gap-3">
                      <Phone size={18} className="text-(--color-primary) shrink-0" />
                      <a href={`tel:${settings.contact_phone}`}
                        className="text-sm text-(--color-text) hover:text-(--color-primary) transition-colors">
                        {settings.contact_phone}
                      </a>
                    </div>
                  )}
                  {settings.contact_email && (
                    <div className="flex items-center gap-3">
                      <Mail size={18} className="text-(--color-primary) shrink-0" />
                      <a href={`mailto:${settings.contact_email}`}
                        className="text-sm text-(--color-text) hover:text-(--color-primary) transition-colors">
                        {settings.contact_email}
                      </a>
                    </div>
                  )}
                </div>

                {socials.length > 0 && (
                  <div>
                    <p className="text-sm font-semibold text-(--color-text) mb-3">Follow Us</p>
                    <div className="flex flex-wrap gap-2">
                      {socials.map(({ key, label }) => (
                        <a
                          key={key}
                          href={settings[key] as string}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="px-3 py-1.5 rounded-full border border-(--color-border) text-xs font-medium text-(--color-text-muted) hover:border-(--color-primary) hover:text-(--color-primary) transition-colors"
                        >
                          {label}
                        </a>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            )}

          </div>
        </section>

      </main>
      <Footer />
    </>
  )
}
