'use client'

import { useState, useEffect, useRef } from 'react'
import { Plus, Pencil, Trash2, ToggleLeft, ToggleRight, X } from 'lucide-react'
import adminApi from '@/lib/admin-api'
import Button from '@/components/ui/button'
import Input from '@/components/ui/FormInput'
import Spinner from '@/components/ui/Spinner'
import type { Category } from '@/types'

// ─── Modal ────────────────────────────────────────────────────────────────────

interface CategoryModalProps {
  category: Category | null   // null = add mode
  onClose: () => void
  onSaved: (category: Category) => void
}

function CategoryModal({ category, onClose, onSaved }: CategoryModalProps) {
  const [name, setName]       = useState(category?.name ?? '')
  const [order, setOrder]     = useState(String(category?.display_order ?? 0))
  const [error, setError]     = useState('')
  const [saving, setSaving]   = useState(false)
  const inputRef              = useRef<HTMLInputElement>(null)

  useEffect(() => { inputRef.current?.focus() }, [])

  // close on Escape
  useEffect(() => {
    const handler = (e: KeyboardEvent) => { if (e.key === 'Escape') onClose() }
    window.addEventListener('keydown', handler)
    return () => window.removeEventListener('keydown', handler)
  }, [onClose])

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!name.trim()) { setError('Name is required.'); return }
    setSaving(true)
    setError('')
    try {
      const payload = { name: name.trim(), display_order: Number(order) || 0 }
      const res = category
        ? await adminApi.put(`/admin/categories/${category.id}`, payload)
        : await adminApi.post('/admin/categories', payload)
      onSaved(res.data.data)
    } catch (err: unknown) {
      const msg = (err as { response?: { data?: { error?: Record<string, string[]> } } })
        ?.response?.data?.error?.name?.[0] ?? 'Something went wrong.'
      setError(msg)
    } finally {
      setSaving(false)
    }
  }

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 px-4"
      onClick={(e) => { if (e.target === e.currentTarget) onClose() }}
      aria-modal="true"
      role="dialog"
    >
      <div className="w-full max-w-md rounded-xl bg-white p-6 shadow-xl">
        <div className="mb-5 flex items-center justify-between">
          <h2 className="text-lg font-semibold text-(--color-text)">
            {category ? 'Edit Category' : 'Add Category'}
          </h2>
          <button
            onClick={onClose}
            className="rounded p-1 text-(--color-text-muted) hover:bg-(--color-surface)"
            aria-label="Close"
          >
            <X size={18} />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <Input
            ref={inputRef}
            label="Name"
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="e.g. Workshop"
            error={error}
          />
          <Input
            label="Display Order"
            type="number"
            min={0}
            value={order}
            onChange={(e) => setOrder(e.target.value)}
          />
          <div className="flex justify-end gap-3 pt-1">
            <Button type="button" variant="ghost" onClick={onClose}>
              Cancel
            </Button>
            <Button type="submit" isLoading={saving}>
              {category ? 'Save Changes' : 'Add Category'}
            </Button>
          </div>
        </form>
      </div>
    </div>
  )
}

// ─── Confirm Delete Dialog ────────────────────────────────────────────────────

interface ConfirmDeleteProps {
  name: string
  onCancel: () => void
  onConfirm: () => void
  deleting: boolean
}

function ConfirmDelete({ name, onCancel, onConfirm, deleting }: ConfirmDeleteProps) {
  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 px-4"
      aria-modal="true"
      role="dialog"
    >
      <div className="w-full max-w-sm rounded-xl bg-white p-6 shadow-xl">
        <h2 className="mb-2 text-lg font-semibold text-(--color-text)">Delete Category</h2>
        <p className="mb-6 text-sm text-(--color-text-muted)">
          Are you sure you want to delete <span className="font-medium text-(--color-text)">{name}</span>?
          This cannot be undone.
        </p>
        <div className="flex justify-end gap-3">
          <Button variant="ghost" onClick={onCancel} disabled={deleting}>
            Cancel
          </Button>
          <Button
            onClick={onConfirm}
            isLoading={deleting}
            className="bg-red-600 hover:bg-red-700 focus:ring-red-600"
          >
            Delete
          </Button>
        </div>
      </div>
    </div>
  )
}

// ─── Page ─────────────────────────────────────────────────────────────────────

export default function CategoriesPage() {
  const [categories, setCategories] = useState<Category[]>([])
  const [loading, setLoading]       = useState(true)
  const [fetchError, setFetchError] = useState('')

  const [modalOpen, setModalOpen]         = useState(false)
  const [editing, setEditing]             = useState<Category | null>(null)
  const [deleteTarget, setDeleteTarget]   = useState<Category | null>(null)
  const [deleting, setDeleting]           = useState(false)
  const [togglingId, setTogglingId]       = useState<number | null>(null)

  const load = async () => {
    setLoading(true)
    setFetchError('')
    try {
      const res = await adminApi.get('/admin/categories')
      setCategories(res.data.data)
    } catch {
      setFetchError('Failed to load categories.')
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => { load() }, [])

  const handleSaved = (saved: Category) => {
    setCategories((prev) => {
      const exists = prev.find((c) => c.id === saved.id)
      return exists
        ? prev.map((c) => (c.id === saved.id ? saved : c))
        : [...prev, saved]
    })
    setModalOpen(false)
    setEditing(null)
  }

  const handleToggle = async (category: Category) => {
    setTogglingId(category.id)
    try {
      const res = await adminApi.post(`/admin/categories/${category.id}/toggle-status`)
      setCategories((prev) => prev.map((c) => (c.id === category.id ? res.data.data : c)))
    } catch {
      // silently ignore — state unchanged
    } finally {
      setTogglingId(null)
    }
  }

  const handleDelete = async () => {
    if (!deleteTarget) return
    setDeleting(true)
    try {
      await adminApi.delete(`/admin/categories/${deleteTarget.id}`)
      setCategories((prev) => prev.filter((c) => c.id !== deleteTarget.id))
      setDeleteTarget(null)
    } catch {
      setDeleting(false)
    }
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-xl font-semibold text-(--color-text)">Categories</h1>
          <p className="mt-0.5 text-sm text-(--color-text-muted)">
            Manage event categories used across the platform.
          </p>
        </div>
        <Button
          onClick={() => { setEditing(null); setModalOpen(true) }}
          className="flex items-center gap-2"
        >
          <Plus size={16} />
          Add Category
        </Button>
      </div>

      {/* Table */}
      <div className="rounded-xl border border-(--color-border) bg-white overflow-hidden">
        {loading ? (
          <div className="flex justify-center py-16">
            <Spinner />
          </div>
        ) : fetchError ? (
          <div className="py-12 text-center text-sm text-(--color-error)">{fetchError}</div>
        ) : categories.length === 0 ? (
          <div className="py-16 text-center text-sm text-(--color-text-muted)">
            No categories yet. Add your first one.
          </div>
        ) : (
          <table className="w-full text-sm">
            <thead className="border-b border-(--color-border) bg-(--color-surface)">
              <tr>
                <th className="px-4 py-3 text-left font-medium text-(--color-text-muted)">#</th>
                <th className="px-4 py-3 text-left font-medium text-(--color-text-muted)">Name</th>
                <th className="px-4 py-3 text-left font-medium text-(--color-text-muted)">Slug</th>
                <th className="px-4 py-3 text-left font-medium text-(--color-text-muted)">Order</th>
                <th className="px-4 py-3 text-left font-medium text-(--color-text-muted)">Status</th>
                <th className="px-4 py-3 text-right font-medium text-(--color-text-muted)">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-(--color-border)">
              {categories.map((cat, i) => (
                <tr key={cat.id} className="hover:bg-(--color-surface)/50 transition-colors">
                  <td className="px-4 py-3 text-(--color-text-muted)">{i + 1}</td>
                  <td className="px-4 py-3 font-medium text-(--color-text)">{cat.name}</td>
                  <td className="px-4 py-3 font-mono text-xs text-(--color-text-muted)">{cat.slug}</td>
                  <td className="px-4 py-3 text-(--color-text-muted)">{cat.display_order}</td>
                  <td className="px-4 py-3">
                    <span
                      className={[
                        'inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-medium',
                        cat.is_active
                          ? 'bg-green-100 text-green-700'
                          : 'bg-gray-100 text-gray-500',
                      ].join(' ')}
                    >
                      {cat.is_active ? 'Active' : 'Disabled'}
                    </span>
                  </td>
                  <td className="px-4 py-3">
                    <div className="flex items-center justify-end gap-2">
                      {/* Toggle */}
                      <button
                        onClick={() => handleToggle(cat)}
                        disabled={togglingId === cat.id}
                        title={cat.is_active ? 'Disable' : 'Enable'}
                        className="rounded p-1.5 text-(--color-text-muted) hover:bg-(--color-surface) disabled:opacity-40 transition-colors"
                      >
                        {togglingId === cat.id
                          ? <span className="inline-block h-4 w-4 animate-spin rounded-full border-2 border-current border-t-transparent" />
                          : cat.is_active
                            ? <ToggleRight size={18} className="text-green-600" />
                            : <ToggleLeft size={18} />
                        }
                      </button>
                      {/* Edit */}
                      <button
                        onClick={() => { setEditing(cat); setModalOpen(true) }}
                        title="Edit"
                        className="rounded p-1.5 text-(--color-text-muted) hover:bg-(--color-surface) transition-colors"
                      >
                        <Pencil size={16} />
                      </button>
                      {/* Delete */}
                      <button
                        onClick={() => setDeleteTarget(cat)}
                        title="Delete"
                        className="rounded p-1.5 text-(--color-text-muted) hover:bg-red-50 hover:text-red-600 transition-colors"
                      >
                        <Trash2 size={16} />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>

      {/* Add / Edit Modal */}
      {modalOpen && (
        <CategoryModal
          category={editing}
          onClose={() => { setModalOpen(false); setEditing(null) }}
          onSaved={handleSaved}
        />
      )}

      {/* Delete Confirm */}
      {deleteTarget && (
        <ConfirmDelete
          name={deleteTarget.name}
          onCancel={() => setDeleteTarget(null)}
          onConfirm={handleDelete}
          deleting={deleting}
        />
      )}
    </div>
  )
}
