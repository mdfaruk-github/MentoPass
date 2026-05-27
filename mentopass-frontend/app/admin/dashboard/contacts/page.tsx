'use client'

import { useCallback, useEffect, useRef, useState } from 'react'
import { Search, Inbox } from 'lucide-react'
import adminApi from '@/lib/admin-api'
import ContactMessageDrawer from '@/components/admin/contacts/ContactMessageDrawer'
import type { ContactMessage, ContactCounts } from '@/types'

const TABS: { label: string; value: string }[] = [
  { label: 'All',     value: 'all'     },
  { label: 'New',     value: 'new'     },
  { label: 'Read',    value: 'read'    },
  { label: 'Replied', value: 'replied' },
  { label: 'Closed',  value: 'closed'  },
]

const STATUS_COLORS: Record<string, string> = {
  new:     'bg-blue-100 text-blue-700',
  read:    'bg-gray-100 text-gray-600',
  replied: 'bg-green-100 text-green-700',
  closed:  'bg-yellow-100 text-yellow-700',
}

function StatusBadge({ status }: { status: string }) {
  const label = status.charAt(0).toUpperCase() + status.slice(1)
  return (
    <span className={`inline-flex items-center px-2 py-0.5 rounded-full text-xs font-semibold ${STATUS_COLORS[status] ?? 'bg-gray-100 text-gray-600'}`}>
      {label}
    </span>
  )
}

interface Meta { total: number; page: number; per_page: number; last_page: number }

export default function ContactsPage() {
  const [messages, setMessages]   = useState<ContactMessage[]>([])
  const [counts, setCounts]       = useState<ContactCounts>({ total: 0, new: 0, read: 0, replied: 0, closed: 0 })
  const [meta, setMeta]           = useState<Meta>({ total: 0, page: 1, per_page: 10, last_page: 1 })
  const [loading, setLoading]     = useState(true)
  const [activeTab, setActiveTab] = useState('all')
  const [searchInput, setSearchInput] = useState('')
  const [search, setSearch]       = useState('')
  const [sort, setSort]           = useState('newest')
  const [page, setPage]           = useState(1)
  const [selectedMsg, setSelectedMsg] = useState<ContactMessage | null>(null)
  const [drawerOpen, setDrawerOpen]   = useState(false)
  const [deleteId, setDeleteId]   = useState<number | null>(null)
  const [toast, setToast]         = useState('')
  const debounceRef = useRef<ReturnType<typeof setTimeout> | null>(null)

  const showToast = (msg: string) => {
    setToast(msg)
    setTimeout(() => setToast(''), 3000)
  }

  const fetchMessages = useCallback(async () => {
    setLoading(true)
    try {
      const params: Record<string, string | number> = { page, sort }
      if (activeTab !== 'all') params.status = activeTab
      if (search) params.search = search
      const res = await adminApi.get('/admin/contacts', { params })
      setMessages(res.data.data ?? [])
      setMeta(res.data.meta)
      setCounts(res.data.counts)
    } catch {
      /* silently keep stale data */
    } finally {
      setLoading(false)
    }
  }, [activeTab, search, sort, page])

  useEffect(() => { fetchMessages() }, [fetchMessages])

  const handleSearchInput = (val: string) => {
    setSearchInput(val)
    if (debounceRef.current) clearTimeout(debounceRef.current)
    debounceRef.current = setTimeout(() => {
      setPage(1)
      setSearch(val)
    }, 400)
  }

  const handleTabChange = (val: string) => {
    setActiveTab(val)
    setPage(1)
  }

  const openMessage = async (msg: ContactMessage) => {
    setSelectedMsg(msg)
    setDrawerOpen(true)
    if (msg.status === 'new') {
      try {
        await adminApi.patch(`/admin/contacts/${msg.id}/status`, { status: 'read' })
        setMessages(prev => prev.map(m => m.id === msg.id ? { ...m, status: 'read' } : m))
        setCounts(prev => ({ ...prev, new: Math.max(0, prev.new - 1), read: prev.read + 1 }))
        setSelectedMsg({ ...msg, status: 'read' })
      } catch { /* ignore */ }
    }
  }

  const handleStatusChange = async (id: number, status: string) => {
    const oldMsg = messages.find(m => m.id === id)
    if (!oldMsg || oldMsg.status === status) return
    try {
      const res = await adminApi.patch(`/admin/contacts/${id}/status`, { status })
      const updated: ContactMessage = res.data.data
      setMessages(prev => prev.map(m => m.id === id ? updated : m))
      if (selectedMsg?.id === id) setSelectedMsg(updated)
      setCounts(prev => ({
        ...prev,
        [oldMsg.status]: Math.max(0, (prev[oldMsg.status as keyof ContactCounts] as number) - 1),
        [status]: (prev[status as keyof ContactCounts] as number) + 1,
      }))
      showToast('Status updated.')
    } catch {
      showToast('Failed to update status.')
    }
  }

  const handleDeleteClick = (id: number) => setDeleteId(id)

  const confirmDelete = async () => {
    if (!deleteId) return
    try {
      await adminApi.delete(`/admin/contacts/${deleteId}`)
      if (selectedMsg?.id === deleteId) { setSelectedMsg(null); setDrawerOpen(false) }
      setMessages(prev => prev.filter(m => m.id !== deleteId))
      setMeta(prev => ({ ...prev, total: Math.max(0, prev.total - 1) }))
      showToast('Message deleted.')
    } catch {
      showToast('Failed to delete message.')
    } finally {
      setDeleteId(null)
    }
  }

  const statCards = [
    { label: 'Total',   value: counts.total,   color: 'text-(--color-text)' },
    { label: 'New',     value: counts.new,      color: 'text-blue-600' },
    { label: 'Read',    value: counts.read,     color: 'text-gray-500' },
    { label: 'Replied', value: counts.replied,  color: 'text-green-600' },
    { label: 'Closed',  value: counts.closed,   color: 'text-yellow-600' },
  ]

  return (
    <div className="p-6 max-w-6xl mx-auto space-y-6">

      {/* Header */}
      <div>
        <h1 className="text-2xl font-bold text-(--color-text)">Contact Messages</h1>
        <p className="text-sm text-(--color-text-muted) mt-0.5">Messages submitted via the public contact form.</p>
      </div>

      {/* Stat cards */}
      <div className="grid grid-cols-5 gap-4">
        {statCards.map(s => (
          <div key={s.label} className="bg-white rounded-xl border border-(--color-border) px-4 py-3 text-center">
            <p className={`text-2xl font-bold ${s.color}`}>{s.value}</p>
            <p className="text-xs text-(--color-text-muted) mt-0.5">{s.label}</p>
          </div>
        ))}
      </div>

      {/* Filters row */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center gap-3">
        {/* Status tabs */}
        <div className="flex gap-1 bg-(--color-surface) p-1 rounded-lg border border-(--color-border)">
          {TABS.map(t => (
            <button
              key={t.value}
              onClick={() => handleTabChange(t.value)}
              className={`px-3 py-1.5 rounded-md text-sm font-medium transition-colors ${
                activeTab === t.value
                  ? 'bg-white text-(--color-primary) shadow-sm border border-(--color-border)'
                  : 'text-(--color-text-muted) hover:text-(--color-text)'
              }`}
            >
              {t.label}
              {t.value !== 'all' && counts[t.value as keyof ContactCounts] > 0 && (
                <span className="ml-1.5 text-xs bg-primary/10 text-(--color-primary) px-1.5 py-0.5 rounded-full">
                  {counts[t.value as keyof ContactCounts]}
                </span>
              )}
            </button>
          ))}
        </div>

        <div className="flex gap-2 ml-auto w-full sm:w-auto">
          {/* Search */}
          <div className="relative flex-1 sm:w-56">
            <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-(--color-text-muted)" />
            <input
              value={searchInput}
              onChange={e => handleSearchInput(e.target.value)}
              placeholder="Search name, email, subject…"
              className="w-full pl-8 pr-3 py-2 rounded-lg border border-(--color-border) text-sm text-(--color-text) outline-none focus:border-(--color-primary) transition-colors bg-white"
            />
          </div>

          {/* Sort */}
          <select
            value={sort}
            onChange={e => { setSort(e.target.value); setPage(1) }}
            className="px-3 py-2 rounded-lg border border-(--color-border) text-sm text-(--color-text) bg-white outline-none focus:border-(--color-primary) transition-colors"
          >
            <option value="newest">Newest first</option>
            <option value="oldest">Oldest first</option>
          </select>
        </div>
      </div>

      {/* Table */}
      <div className="bg-white rounded-xl border border-(--color-border) overflow-hidden">
        {loading ? (
          <div className="flex justify-center py-20">
            <span className="w-8 h-8 border-2 border-primary/30 border-t-(--color-primary) rounded-full animate-spin" />
          </div>
        ) : messages.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-20 gap-3 text-(--color-text-muted)">
            <Inbox size={36} className="opacity-40" />
            <p className="text-sm">No messages found.</p>
          </div>
        ) : (
          <table className="w-full text-sm">
            <thead className="border-b border-(--color-border) bg-(--color-surface)">
              <tr>
                <th className="text-left px-4 py-3 text-xs font-semibold text-(--color-text-muted) uppercase tracking-wide">Sender</th>
                <th className="text-left px-4 py-3 text-xs font-semibold text-(--color-text-muted) uppercase tracking-wide">Subject</th>
                <th className="text-left px-4 py-3 text-xs font-semibold text-(--color-text-muted) uppercase tracking-wide">Status</th>
                <th className="text-left px-4 py-3 text-xs font-semibold text-(--color-text-muted) uppercase tracking-wide">Date</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-(--color-border)">
              {messages.map(msg => (
                <tr
                  key={msg.id}
                  onClick={() => openMessage(msg)}
                  className={`cursor-pointer transition-colors hover:bg-(--color-surface) ${msg.status === 'new' ? 'font-semibold' : ''}`}
                >
                  <td className="px-4 py-3">
                    <p className="text-(--color-text)">{msg.name}</p>
                    <p className="text-xs text-(--color-text-muted) font-normal">{msg.email}</p>
                  </td>
                  <td className="px-4 py-3 text-(--color-text) max-w-70 truncate">{msg.subject}</td>
                  <td className="px-4 py-3">
                    <StatusBadge status={msg.status} />
                  </td>
                  <td className="px-4 py-3 text-(--color-text-muted) whitespace-nowrap text-xs">
                    {new Date(msg.created_at).toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' })}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>

      {/* Pagination */}
      {meta.last_page > 1 && (
        <div className="flex items-center justify-between text-sm text-(--color-text-muted)">
          <p>Showing {messages.length} of {meta.total} messages</p>
          <div className="flex gap-1">
            {Array.from({ length: meta.last_page }, (_, i) => i + 1).map(p => (
              <button
                key={p}
                onClick={() => setPage(p)}
                className={`w-8 h-8 rounded-lg text-xs font-medium transition-colors ${
                  p === page
                    ? 'bg-(--color-primary) text-white'
                    : 'border border-(--color-border) text-(--color-text) hover:bg-(--color-surface)'
                }`}
              >
                {p}
              </button>
            ))}
          </div>
        </div>
      )}

      {/* Drawer */}
      <ContactMessageDrawer
        message={selectedMsg}
        isOpen={drawerOpen}
        onClose={() => setDrawerOpen(false)}
        onStatusChange={handleStatusChange}
        onDeleteClick={handleDeleteClick}
      />

      {/* Delete confirm dialog */}
      {deleteId && (
        <div className="fixed inset-0 bg-black/40 z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl p-6 w-full max-w-sm shadow-xl space-y-4">
            <h2 className="text-lg font-bold text-(--color-text)">Delete message?</h2>
            <p className="text-sm text-(--color-text-muted)">This cannot be undone.</p>
            <div className="flex gap-3 justify-end">
              <button
                onClick={() => setDeleteId(null)}
                className="px-4 py-2 rounded-lg border border-(--color-border) text-sm font-medium text-(--color-text) hover:bg-(--color-surface) transition-colors"
              >
                Cancel
              </button>
              <button
                onClick={confirmDelete}
                className="px-4 py-2 rounded-lg bg-red-600 text-white text-sm font-semibold hover:bg-red-700 transition-colors"
              >
                Delete
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Toast */}
      {toast && (
        <div className="fixed bottom-6 right-6 z-50 bg-(--color-dark) text-white text-sm font-medium px-4 py-3 rounded-xl shadow-lg animate-fade-in">
          {toast}
        </div>
      )}

    </div>
  )
}
