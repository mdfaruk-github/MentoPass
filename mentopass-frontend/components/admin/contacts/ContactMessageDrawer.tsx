'use client'

import { useEffect, useRef } from 'react'
import { X, Mail, Trash2 } from 'lucide-react'
import type { ContactMessage } from '@/types'

const STATUS_LABELS: Record<string, string> = {
  new:     'New',
  read:    'Read',
  replied: 'Replied',
  closed:  'Closed',
}

const STATUS_COLORS: Record<string, string> = {
  new:     'bg-blue-100 text-blue-700',
  read:    'bg-gray-100 text-gray-600',
  replied: 'bg-green-100 text-green-700',
  closed:  'bg-yellow-100 text-yellow-700',
}

function StatusBadge({ status }: { status: string }) {
  return (
    <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-semibold ${STATUS_COLORS[status] ?? 'bg-gray-100 text-gray-600'}`}>
      {STATUS_LABELS[status] ?? status}
    </span>
  )
}

interface Props {
  message:        ContactMessage | null
  isOpen:         boolean
  onClose:        () => void
  onStatusChange: (id: number, status: string) => void
  onDeleteClick:  (id: number) => void
}

export default function ContactMessageDrawer({ message, isOpen, onClose, onStatusChange, onDeleteClick }: Props) {
  const overlayRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const handleKey = (e: KeyboardEvent) => { if (e.key === 'Escape') onClose() }
    if (isOpen) document.addEventListener('keydown', handleKey)
    return () => document.removeEventListener('keydown', handleKey)
  }, [isOpen, onClose])

  const formattedDate = message
    ? new Date(message.created_at).toLocaleString('en-GB', {
        day: '2-digit', month: 'short', year: 'numeric',
        hour: '2-digit', minute: '2-digit',
      })
    : ''

  return (
    <>
      {/* Overlay */}
      <div
        ref={overlayRef}
        onClick={onClose}
        className={`fixed inset-0 bg-black/30 z-40 transition-opacity duration-200 ${isOpen ? 'opacity-100' : 'opacity-0 pointer-events-none'}`}
      />

      {/* Drawer panel */}
      <div
        className={`fixed top-0 right-0 h-full w-full max-w-[480px] bg-white shadow-2xl z-50 flex flex-col transition-transform duration-300 ease-in-out ${isOpen ? 'translate-x-0' : 'translate-x-full'}`}
        role="dialog"
        aria-modal="true"
        aria-label="Contact message detail"
      >
        {message && (
          <>
            {/* Header */}
            <div className="flex items-start justify-between gap-3 px-6 py-4 border-b border-(--color-border)">
              <div className="flex-1 min-w-0">
                <p className="text-sm font-semibold text-(--color-text) truncate">{message.subject}</p>
                <div className="mt-1">
                  <StatusBadge status={message.status} />
                </div>
              </div>
              <button
                onClick={onClose}
                className="shrink-0 p-1 rounded hover:bg-gray-100 text-(--color-text-muted) transition-colors"
                aria-label="Close drawer"
              >
                <X size={18} />
              </button>
            </div>

            {/* Body */}
            <div className="flex-1 overflow-y-auto px-6 py-5 space-y-5">
              {/* Sender info grid */}
              <div className="grid grid-cols-2 gap-x-6 gap-y-3 text-sm bg-(--color-surface) rounded-lg px-4 py-3">
                <div>
                  <p className="text-xs text-(--color-text-muted) font-medium mb-0.5">Name</p>
                  <p className="text-(--color-text) font-medium">{message.name}</p>
                </div>
                <div>
                  <p className="text-xs text-(--color-text-muted) font-medium mb-0.5">Email</p>
                  <p className="text-(--color-text) break-all">{message.email}</p>
                </div>
                {message.phone && (
                  <div>
                    <p className="text-xs text-(--color-text-muted) font-medium mb-0.5">Phone</p>
                    <p className="text-(--color-text)">{message.phone}</p>
                  </div>
                )}
                <div>
                  <p className="text-xs text-(--color-text-muted) font-medium mb-0.5">Received</p>
                  <p className="text-(--color-text)">{formattedDate}</p>
                </div>
              </div>

              {/* Message */}
              <div>
                <p className="text-xs text-(--color-text-muted) font-medium mb-2">Message</p>
                <div className="text-sm text-(--color-text) leading-relaxed whitespace-pre-wrap bg-gray-50 border border-(--color-border) rounded-lg px-4 py-3">
                  {message.message}
                </div>
              </div>

              {/* Status change */}
              <div>
                <label className="block text-xs text-(--color-text-muted) font-medium mb-2">
                  Change Status
                </label>
                <select
                  value={message.status}
                  onChange={e => onStatusChange(message.id, e.target.value)}
                  className="w-full px-3 py-2 rounded-lg border border-(--color-border) text-sm text-(--color-text) bg-white outline-none focus:border-(--color-primary) transition-colors"
                >
                  <option value="new">New</option>
                  <option value="read">Read</option>
                  <option value="replied">Replied</option>
                  <option value="closed">Closed</option>
                </select>
              </div>
            </div>

            {/* Footer */}
            <div className="flex items-center justify-between gap-3 px-6 py-4 border-t border-(--color-border)">
              <a
                href={`mailto:${message.email}?subject=Re: ${encodeURIComponent(message.subject)}`}
                className="flex items-center gap-2 bg-(--color-primary) text-white px-4 py-2 rounded-lg text-sm font-semibold hover:bg-blue-700 transition-colors"
              >
                <Mail size={15} />
                Reply via Email
              </a>
              <button
                onClick={() => onDeleteClick(message.id)}
                className="flex items-center gap-2 text-red-600 border border-red-200 px-4 py-2 rounded-lg text-sm font-semibold hover:bg-red-50 transition-colors"
              >
                <Trash2 size={15} />
                Delete
              </button>
            </div>
          </>
        )}
      </div>
    </>
  )
}
