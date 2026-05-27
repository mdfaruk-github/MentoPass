'use client'

import { useState } from 'react'
import { Info } from 'lucide-react'
import type { Event, TicketTier } from '@/types'
import RegistrationModal from '@/components/public/RegistrationModal'

interface Props {
  event: Event
  isPast: boolean
  previewMode?: boolean
}

export default function RegistrationSection({ event, isPast, previewMode = false }: Props) {
  const [modalTier, setModalTier] = useState<TicketTier | null | undefined>(undefined)
  // undefined = closed, null = open with no specific tier, TicketTier = open with tier

  const isManual = event.payment_mode === 'manual'
  const sectionTitle = event.payment_mode === 'free'
    ? 'Registration'
    : event.payment_mode === 'manual'
    ? 'Registration & Payment'
    : 'Tickets'

  const openModal = (tier: TicketTier) => setModalTier(tier)
  const closeModal = () => setModalTier(undefined)

  return (
    <>
      <section id="tickets">
        <h2 className="text-xl font-bold text-(--color-text) mb-4">{sectionTitle}</h2>

        {/* Payment instructions — manual mode */}
        {isManual && event.payment_instructions && (
          <div className="mb-5 flex gap-3 rounded-xl border border-amber-200 bg-amber-50 px-4 py-3">
            <Info size={16} className="text-amber-600 mt-0.5 shrink-0" />
            <div>
              <p className="text-xs font-semibold text-amber-800 mb-1">How to Pay</p>
              <p className="text-sm text-amber-700 whitespace-pre-wrap leading-relaxed">
                {event.payment_instructions}
              </p>
            </div>
          </div>
        )}

        {event.ticket_tiers.length === 0 ? (
          <p className="text-sm text-(--color-text-muted)">No tiers configured yet.</p>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {event.ticket_tiers.map((tier) => {
              const soldOut = tier.available === 0
              return (
                <div
                  key={tier.id}
                  className={`rounded-xl border p-5 flex flex-col gap-3 ${
                    soldOut ? 'border-(--color-border) opacity-60' : 'border-primary/30 bg-(--color-surface)'
                  }`}
                >
                  <div>
                    <p className="font-semibold text-(--color-text)">{tier.name}</p>
                    {tier.description && (
                      <p className="text-xs text-(--color-text-muted) mt-1 leading-relaxed">{tier.description}</p>
                    )}
                  </div>

                  <p className="text-2xl font-bold text-(--color-primary)">
                    {event.payment_mode === 'free' || tier.price === 0
                      ? 'Free'
                      : `৳${tier.price.toLocaleString()}`}
                  </p>

                  <div className="text-xs text-(--color-text-muted) space-y-0.5">
                    <p>{tier.available} spots remaining</p>
                    {tier.per_order_limit && <p>Max {tier.per_order_limit} per registration</p>}
                    {tier.sale_end && (
                      <p>Closes: {new Date(tier.sale_end).toLocaleDateString('en-GB', {
                        day: 'numeric', month: 'short',
                      })}</p>
                    )}
                  </div>

                  <button
                    type="button"
                    disabled={soldOut || isPast || previewMode}
                    onClick={!previewMode && !soldOut && !isPast ? () => openModal(tier) : undefined}
                    className={`mt-auto w-full py-2.5 rounded-lg text-sm font-semibold transition-colors ${
                      soldOut || isPast || previewMode
                        ? 'bg-gray-200 text-gray-400 cursor-not-allowed'
                        : 'bg-(--color-primary) text-white hover:bg-blue-700'
                    }`}
                  >
                    {soldOut ? 'Sold Out' : isPast ? 'Event Ended' : 'Register'}
                  </button>
                </div>
              )
            })}
          </div>
        )}

        {/* Refund policy */}
        {event.refund_policy && (
          <div className="mt-6 rounded-lg bg-(--color-surface) border border-(--color-border) px-4 py-3">
            <p className="text-xs font-semibold text-(--color-text-muted) uppercase tracking-wide mb-1">Refund Policy</p>
            <p className="text-sm text-(--color-text) whitespace-pre-wrap">{event.refund_policy}</p>
          </div>
        )}
      </section>

      {/* Registration Modal — never shown in preview */}
      {!previewMode && modalTier !== undefined && (
        <RegistrationModal
          event={event}
          initialTier={modalTier ?? null}
          onClose={closeModal}
        />
      )}
    </>
  )
}
