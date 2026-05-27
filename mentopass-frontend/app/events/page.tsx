import { Suspense } from 'react'
import type { Metadata } from 'next'
import Navbar from '@/components/public/Navbar'
import Footer from '@/components/public/Footer'
import EventsClient from '@/components/public/EventsClient'
import Spinner from '@/components/ui/Spinner'
import type { Category } from '@/types'

export const metadata: Metadata = {
  title: 'Events — MentoPass',
  description: 'Browse and book tickets for events in Bangladesh.',
}

async function getCategories(): Promise<Category[]> {
  try {
    const res = await fetch(`${process.env.BACKEND_URL ?? 'http://localhost:8000'}/api/v1/categories`, {
      next: { revalidate: 300 },
    })
    const all: Category[] = res.ok ? (await res.json()).data ?? [] : []
    return all.filter((c) => c.is_active)
  } catch { return [] }
}

export default async function EventsPage() {
  const categories = await getCategories()

  return (
    <>
      <Navbar />
      <main className="flex-1">
        <Suspense fallback={<div className="flex justify-center py-20"><Spinner /></div>}>
          <EventsClient categories={categories} />
        </Suspense>
      </main>
      <Footer />
    </>
  )
}
