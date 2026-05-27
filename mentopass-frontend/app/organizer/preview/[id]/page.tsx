import { Eye } from 'lucide-react'
import Navbar from '@/components/public/Navbar'
import Footer from '@/components/public/Footer'
import EventPreviewContent from '@/components/organizer/EventPreviewContent'

export default async function EventPreviewPage({
  params,
}: {
  params: Promise<{ id: string }>
}) {
  const { id } = await params

  return (
    <>
      <div className="bg-amber-500 text-white text-center py-2 px-4 text-sm font-semibold flex items-center justify-center gap-2">
        <Eye size={15} />
        Preview Mode — This is how your event page will look to the public once approved.
      </div>
      <Navbar />
      <EventPreviewContent id={id} />
      <Footer />
    </>
  )
}
