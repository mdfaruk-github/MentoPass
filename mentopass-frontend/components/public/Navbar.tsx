import Link from 'next/link'

export default function Navbar() {
  return (
    <header className="sticky top-0 z-40 bg-white/95 backdrop-blur border-b border-(--color-border)">
      <nav className="max-w-6xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-4">
        <Link href="/" className="text-xl font-bold text-(--color-primary) shrink-0">
          MentoPass
        </Link>
        <div className="flex items-center gap-1 sm:gap-4">
          <Link href="/"
            className="text-sm font-medium text-(--color-text-muted) hover:text-(--color-text) px-3 py-1.5 rounded-lg transition-colors">
            Home
          </Link>
          <Link href="/events"
            className="text-sm font-medium text-(--color-text-muted) hover:text-(--color-text) px-3 py-1.5 rounded-lg transition-colors">
            Events
          </Link>
          <Link href="/contact"
            className="text-sm font-medium text-(--color-text-muted) hover:text-(--color-text) px-3 py-1.5 rounded-lg transition-colors">
            Contact
          </Link>
          <Link href="/organizer/login"
            className="text-sm font-medium bg-(--color-primary) text-white px-4 py-2 rounded-lg hover:bg-blue-700 transition-colors whitespace-nowrap">
            Organizer Login
          </Link>
        </div>
      </nav>
    </header>
  )
}
