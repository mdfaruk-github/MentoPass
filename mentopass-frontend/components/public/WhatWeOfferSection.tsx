import { ClipboardList, Mail, ShieldCheck, QrCode, BarChart2, Wallet, type LucideIcon } from 'lucide-react'

interface CardDef {
  icon: LucideIcon
  title: string
  description: string
  iconColor: string
  iconBg: string
  accentBorder: string
}

const CARDS: CardDef[] = [
  {
    icon: ClipboardList,
    title: 'Instant Registration',
    description: 'Register for any event in minutes. Simple form, no hassle, no account required for basic purchases.',
    iconColor: 'text-blue-600',
    iconBg: 'bg-gradient-to-br from-blue-50 to-blue-100',
    accentBorder: 'border-t-blue-500',
  },
  {
    icon: Mail,
    title: 'Ticket Delivered to Your Inbox',
    description: 'Your ticket arrives instantly via email right after payment — no waiting, no printing needed.',
    iconColor: 'text-violet-600',
    iconBg: 'bg-gradient-to-br from-violet-50 to-violet-100',
    accentBorder: 'border-t-violet-500',
  },
  {
    icon: ShieldCheck,
    title: 'Secure Payment Gateway',
    description: 'Pay safely using bKash, Nagad, or card. Every transaction is encrypted and protected.',
    iconColor: 'text-emerald-600',
    iconBg: 'bg-gradient-to-br from-emerald-50 to-emerald-100',
    accentBorder: 'border-t-emerald-500',
  },
  {
    icon: QrCode,
    title: 'MentoPass QR Ticket',
    description: 'Your unique QR code is your entry pass. Show it at the venue — fast, paperless, fraud-proof.',
    iconColor: 'text-orange-500',
    iconBg: 'bg-gradient-to-br from-orange-50 to-orange-100',
    accentBorder: 'border-t-orange-500',
  },
  {
    icon: BarChart2,
    title: 'Organizer Dashboard',
    description: 'Real-time sales tracking, attendee lists, revenue insights — everything organizers need to run a successful event.',
    iconColor: 'text-indigo-600',
    iconBg: 'bg-gradient-to-br from-indigo-50 to-indigo-100',
    accentBorder: 'border-t-indigo-500',
  },
  {
    icon: Wallet,
    title: 'Guaranteed Payouts',
    description: 'Organizers receive their earnings directly to their account. Transparent, on-time, zero risk.',
    iconColor: 'text-teal-600',
    iconBg: 'bg-gradient-to-br from-teal-50 to-teal-100',
    accentBorder: 'border-t-teal-500',
  },
]

function OfferCard({ icon: Icon, title, description, iconColor, iconBg, accentBorder }: CardDef) {
  return (
    <div
      className={[
        'flex flex-col items-center text-center',
        'bg-white rounded-2xl p-8',
        'border border-(--color-border) border-t-4', accentBorder,
        'shadow-sm hover:-translate-y-2 hover:shadow-xl',
        'transition-all duration-300 cursor-default',
      ].join(' ')}
    >
      <div className={`flex items-center justify-center w-16 h-16 rounded-2xl ${iconBg} mb-5`}>
        <Icon className={`w-8 h-8 ${iconColor}`} strokeWidth={1.5} />
      </div>
      <h3 className="font-bold text-(--color-text) text-base mb-3 leading-snug">{title}</h3>
      <p className="text-sm text-(--color-text-muted) leading-relaxed">{description}</p>
    </div>
  )
}

export default function WhatWeOfferSection() {
  return (
    <section className="py-20 bg-(--color-surface)">
      <div className="max-w-6xl mx-auto px-4 sm:px-6">

        <div className="text-center mb-14">
          <h2 className="text-3xl sm:text-4xl font-bold text-(--color-text) tracking-tight">
            Why MentoPass?
          </h2>
          <p className="mt-4 text-(--color-text-muted) max-w-lg mx-auto leading-relaxed">
            Everything you need to discover events, buy tickets, and manage them — all in one place.
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {CARDS.map((card) => (
            <OfferCard key={card.title} {...card} />
          ))}
        </div>

      </div>
    </section>
  )
}
