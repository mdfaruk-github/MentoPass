'use client'

import { useState, useEffect, useRef } from 'react'
import { Plus, Pencil, Trash2, ToggleLeft, ToggleRight, X, Image as ImageIcon } from 'lucide-react'
import adminApi from '@/lib/admin-api'
import Button from '@/components/ui/button'
import Input from '@/components/ui/FormInput'
import Spinner from '@/components/ui/Spinner'
import type { HeroSlide } from '@/types'

const MAX_IMAGE_BYTES = 3 * 1024 * 1024 // 3 MB

// ─── Modal ────────────────────────────────────────────────────────────────────

interface SlideModalProps {
  slide: HeroSlide | null   // null = add mode
  onClose: () => void
  onSaved: (slide: HeroSlide) => void
}

function SlideModal({ slide, onClose, onSaved }: SlideModalProps) {
  const imageInputRef               = useRef<HTMLInputElement>(null)
  const [imageFile, setImageFile]   = useState<File | null>(null)
  const [imagePreview, setImagePreview] = useState<string | null>(slide?.image_url ?? null)
  const [title, setTitle]           = useState(slide?.title ?? '')
  const [subtitle, setSubtitle]     = useState(slide?.subtitle ?? '')
  const [buttonText, setButtonText] = useState(slide?.button_text ?? '')
  const [buttonUrl, setButtonUrl]   = useState(slide?.button_url ?? '')
  const [order, setOrder]           = useState(String(slide?.display_order ?? 0))
  const [errors, setErrors]         = useState<Record<string, string>>({})
  const [saving, setSaving]         = useState(false)

  useEffect(() => {
    const handler = (e: KeyboardEvent) => { if (e.key === 'Escape') onClose() }
    window.addEventListener('keydown', handler)
    return () => window.removeEventListener('keydown', handler)
  }, [onClose])

  const handleImageFile = (file: File | null) => {
    if (file && file.size > MAX_IMAGE_BYTES) {
      setErrors((e) => ({ ...e, image: 'Image must not exceed 3MB.' }))
      return
    }
    setErrors((e) => { const n = { ...e }; delete n.image; return n })
    setImageFile(file)
    setImagePreview(file ? URL.createObjectURL(file) : (slide?.image_url ?? null))
  }

  const handleSave = async () => {
    const e: Record<string, string> = {}
    if (!slide && !imageFile) e.image = 'Image is required.'
    if (buttonUrl.trim() && !/^https?:\/\/.+/.test(buttonUrl.trim()))
      e.button_url = 'Enter a valid URL starting with http:// or https://'
    if (Object.keys(e).length) { setErrors(e); return }

    setSaving(true)
    try {
      const fd = new window.FormData()
      if (imageFile) fd.append('image', imageFile)
      if (title.trim())      fd.append('title',         title.trim())
      if (subtitle.trim())   fd.append('subtitle',      subtitle.trim())
      if (buttonText.trim()) fd.append('button_text',   buttonText.trim())
      if (buttonUrl.trim())  fd.append('button_url',    buttonUrl.trim())
      fd.append('display_order', order || '0')

      let res
      if (slide) {
        res = await adminApi.post(`/admin/hero-slides/${slide.id}`, fd)
      } else {
        res = await adminApi.post('/admin/hero-slides', fd)
      }
      onSaved(res.data.data)
    } catch (err: unknown) {
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      const data = (err as any)?.response?.data
      const fieldErrors = data?.errors ?? data?.error
      if (fieldErrors && typeof fieldErrors === 'object') {
        const mapped: Record<string, string> = {}
        for (const [k, v] of Object.entries(fieldErrors as Record<string, string[]>)) {
          mapped[k] = Array.isArray(v) ? v[0] : String(v)
        }
        setErrors(mapped)
      }
    } finally {
      setSaving(false)
    }
  }

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 px-4 py-6"
      onClick={(e) => { if (e.target === e.currentTarget) onClose() }}
      aria-modal="true"
      role="dialog"
    >
      <div className="w-full max-w-lg rounded-xl bg-white shadow-xl overflow-hidden">
        {/* Header */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-(--color-border)">
          <h2 className="text-base font-semibold text-(--color-text)">{slide ? 'Edit Slide' : 'Add Slide'}</h2>
          <button onClick={onClose} className="rounded p-1 text-(--color-text-muted) hover:bg-(--color-surface)" aria-label="Close">
            <X size={18} />
          </button>
        </div>

        {/* Body */}
        <div className="px-6 py-5 space-y-4 max-h-[70vh] overflow-y-auto">
          {/* Image upload */}
          <div>
            <label className="text-sm font-medium text-(--color-text)">
              Banner Image {!slide && <span className="text-(--color-error)">*</span>}
            </label>
            <div
              onClick={() => imageInputRef.current?.click()}
              className="mt-1.5 cursor-pointer rounded-lg border-2 border-dashed border-(--color-border) hover:border-(--color-primary) transition-colors overflow-hidden"
            >
              {imagePreview ? (
                <img src={imagePreview} alt="Preview" className="w-full h-36 object-cover" />
              ) : (
                <div className="h-36 flex flex-col items-center justify-center gap-2 text-(--color-text-muted)">
                  <ImageIcon size={28} />
                  <span className="text-sm">Click to upload image</span>
                </div>
              )}
            </div>
            <p className="mt-1 text-xs text-(--color-text-muted)">
              Recommended: 1920 × 600px. Max 3MB. JPG, PNG or WebP.
            </p>
            {errors.image && <p className="text-xs text-(--color-error) mt-0.5">{errors.image}</p>}
            <input
              ref={imageInputRef}
              type="file"
              accept="image/jpeg,image/png,image/webp"
              className="hidden"
              onChange={(e) => handleImageFile(e.target.files?.[0] ?? null)}
            />
          </div>

          <Input label="Title" value={title} onChange={(e) => setTitle(e.target.value)}
            placeholder="e.g. Discover Amazing Events" error={errors.title} />

          <Input label="Subtitle" value={subtitle} onChange={(e) => setSubtitle(e.target.value)}
            placeholder="e.g. Find and book tickets for events near you" error={errors.subtitle} />

          <div className="grid grid-cols-2 gap-3">
            <Input label="Button Text" value={buttonText} onChange={(e) => setButtonText(e.target.value)}
              placeholder="e.g. Browse Events" error={errors.button_text} />
            <Input label="Button URL" value={buttonUrl} onChange={(e) => setButtonUrl(e.target.value)}
              placeholder="https://..." error={errors.button_url} />
          </div>

          <Input label="Display Order" type="number" value={order} onChange={(e) => setOrder(e.target.value)}
            placeholder="0" error={errors.display_order} />
        </div>

        {/* Footer */}
        <div className="flex justify-end gap-3 px-6 py-4 border-t border-(--color-border)">
          <Button type="button" variant="ghost" onClick={onClose}>Cancel</Button>
          <Button type="button" onClick={handleSave} isLoading={saving}>
            {slide ? 'Save Changes' : 'Add Slide'}
          </Button>
        </div>
      </div>
    </div>
  )
}

// ─── Page ─────────────────────────────────────────────────────────────────────

export default function HeroSlidesPage() {
  const [slides, setSlides]       = useState<HeroSlide[]>([])
  const [loading, setLoading]     = useState(true)
  const [fetchError, setFetchError] = useState('')
  const [modalSlide, setModalSlide] = useState<HeroSlide | null | undefined>(undefined)
  // undefined = closed, null = add mode, HeroSlide = edit mode

  useEffect(() => {
    adminApi.get('/admin/hero-slides')
      .then((res) => setSlides(res.data.data))
      .catch(() => setFetchError('Failed to load hero slides.'))
      .finally(() => setLoading(false))
  }, [])

  const handleSaved = (saved: HeroSlide) => {
    setSlides((prev) => {
      const exists = prev.find((s) => s.id === saved.id)
      return exists ? prev.map((s) => (s.id === saved.id ? saved : s)) : [...prev, saved]
    })
    setModalSlide(undefined)
  }

  const handleToggle = async (slide: HeroSlide) => {
    try {
      const res = await adminApi.post(`/admin/hero-slides/${slide.id}/toggle-status`)
      setSlides((prev) => prev.map((s) => (s.id === slide.id ? res.data.data : s)))
    } catch { /* ignore */ }
  }

  const handleDelete = async (slide: HeroSlide) => {
    if (!window.confirm(`Delete slide "${slide.title || 'this slide'}"? This cannot be undone.`)) return
    try {
      await adminApi.delete(`/admin/hero-slides/${slide.id}`)
      setSlides((prev) => prev.filter((s) => s.id !== slide.id))
    } catch { /* ignore */ }
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-xl font-semibold text-(--color-text)">Hero Slides</h1>
          <p className="mt-0.5 text-sm text-(--color-text-muted)">Manage the homepage hero banner slides.</p>
        </div>
        <Button type="button" onClick={() => setModalSlide(null)} className="flex items-center gap-2">
          <Plus size={16} /> Add Slide
        </Button>
      </div>

      {/* List */}
      <div className="rounded-xl border border-(--color-border) bg-white overflow-hidden">
        {loading ? (
          <div className="flex justify-center py-16"><Spinner /></div>
        ) : fetchError ? (
          <div className="py-12 text-center text-sm text-(--color-error)">{fetchError}</div>
        ) : slides.length === 0 ? (
          <div className="py-16 text-center text-sm text-(--color-text-muted)">
            No slides yet. Add your first hero slide.
          </div>
        ) : (
          <div className="divide-y divide-(--color-border)">
            {slides.map((slide) => (
              <div key={slide.id} className="flex items-center gap-4 p-4">
                {/* Preview */}
                <div className="shrink-0 w-28 h-16 rounded-lg overflow-hidden bg-(--color-surface)">
                  <img src={slide.image_url} alt={slide.title ?? ''} className="w-full h-full object-cover" />
                </div>

                {/* Info */}
                <div className="flex-1 min-w-0">
                  <p className="font-medium text-(--color-text) truncate">{slide.title || <span className="text-(--color-text-muted) italic">No title</span>}</p>
                  {slide.subtitle && <p className="text-sm text-(--color-text-muted) truncate">{slide.subtitle}</p>}
                  <p className="text-xs text-(--color-text-muted) mt-0.5">Order: {slide.display_order}</p>
                </div>

                {/* Status badge */}
                <span className={`shrink-0 text-xs font-medium px-2.5 py-0.5 rounded-full border ${
                  slide.is_active
                    ? 'bg-green-50 text-green-700 border-green-200'
                    : 'bg-gray-100 text-gray-500 border-gray-200'
                }`}>
                  {slide.is_active ? 'Active' : 'Inactive'}
                </span>

                {/* Actions */}
                <div className="shrink-0 flex items-center gap-1">
                  <button
                    onClick={() => handleToggle(slide)}
                    className="p-2 rounded-lg text-(--color-text-muted) hover:bg-(--color-surface) hover:text-(--color-primary) transition-colors"
                    title={slide.is_active ? 'Disable' : 'Enable'}
                  >
                    {slide.is_active ? <ToggleRight size={18} className="text-green-600" /> : <ToggleLeft size={18} />}
                  </button>
                  <button
                    onClick={() => setModalSlide(slide)}
                    className="p-2 rounded-lg text-(--color-text-muted) hover:bg-(--color-surface) hover:text-(--color-primary) transition-colors"
                    title="Edit"
                  >
                    <Pencil size={16} />
                  </button>
                  <button
                    onClick={() => handleDelete(slide)}
                    className="p-2 rounded-lg text-(--color-text-muted) hover:bg-red-50 hover:text-red-600 transition-colors"
                    title="Delete"
                  >
                    <Trash2 size={16} />
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Modal */}
      {modalSlide !== undefined && (
        <SlideModal
          slide={modalSlide}
          onClose={() => setModalSlide(undefined)}
          onSaved={handleSaved}
        />
      )}
    </div>
  )
}
