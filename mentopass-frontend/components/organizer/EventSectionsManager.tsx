'use client'

import { useState, useEffect, useRef } from 'react'
import { Plus, Pencil, Trash2, UserCircle2, Building2 } from 'lucide-react'
import organizerApi from '@/lib/organizer-api'
import { Button } from '@/components/ui/button'
import type { EventSpeaker, EventSponsor, EventVolunteer, EventOrganizerMember } from '@/types'

// ─── Types ───────────────────────────────────────────────────────────────────

type Tab = 'speakers' | 'sponsors' | 'volunteers' | 'organizers'

interface SpeakerForm       { name: string; speaker_type: string; title: string; organization: string; topic: string; linkedin_url: string; photo: File | null }
interface SponsorForm        { name: string; tier: string; website: string; logo: File | null }
interface VolunteerForm      { name: string; role: string; photo: File | null }
interface OrganizerMemberForm{ name: string; role: string; photo: File | null }

const SPEAKER_TYPES = ['Keynote Speaker', 'Guest Speaker', 'Panelist', 'Moderator']
const SPEAKER_DEFAULT:        SpeakerForm        = { name: '', speaker_type: '', title: '', organization: '', topic: '', linkedin_url: '', photo: null }
const SPONSOR_DEFAULT:        SponsorForm        = { name: '', tier: 'partner', website: '', logo: null }
const VOLUNTEER_DEFAULT:      VolunteerForm       = { name: '', role: '', photo: null }
const ORGANIZER_MEMBER_DEFAULT: OrganizerMemberForm = { name: '', role: '', photo: null }

const TIER_LABELS: Record<string, string> = { gold: 'Gold', silver: 'Silver', bronze: 'Bronze', partner: 'Partner' }
const TIER_COLORS: Record<string, string> = {
  gold:    'bg-yellow-50 text-yellow-700',
  silver:  'bg-gray-100 text-gray-600',
  bronze:  'bg-orange-50 text-orange-700',
  partner: 'bg-blue-50 text-blue-700',
}

// ─── Field component ─────────────────────────────────────────────────────────

function Field({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div className="flex flex-col gap-1">
      <label className="text-xs font-medium text-gray-600">{label}</label>
      {children}
    </div>
  )
}

const inputCls = 'w-full border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500'

// ─── Modal ───────────────────────────────────────────────────────────────────

function Modal({ title, onClose, children }: { title: string; onClose: () => void; children: React.ReactNode }) {
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4">
      <div className="bg-white rounded-2xl shadow-xl w-full max-w-md">
        <div className="flex items-center justify-between px-6 py-4 border-b border-gray-100">
          <h3 className="font-semibold text-(--color-text)">{title}</h3>
          <button onClick={onClose} className="text-gray-400 hover:text-gray-600 text-xl leading-none">×</button>
        </div>
        <div className="px-6 py-5 space-y-4">{children}</div>
      </div>
    </div>
  )
}

// ─── Photo preview ────────────────────────────────────────────────────────────

function PhotoField({ label, current, onChange }: { label: string; current: string | null; onChange: (f: File | null) => void }) {
  const ref = useRef<HTMLInputElement>(null)
  const [preview, setPreview] = useState<string | null>(current)

  function pick(e: React.ChangeEvent<HTMLInputElement>) {
    const f = e.target.files?.[0] ?? null
    onChange(f)
    setPreview(f ? URL.createObjectURL(f) : current)
  }

  return (
    <Field label={label}>
      <div className="flex items-center gap-3">
        {preview ? (
          <img src={preview} alt="" className="w-12 h-12 rounded-full object-cover border border-gray-200" />
        ) : (
          <div className="w-12 h-12 rounded-full bg-gray-100 border border-gray-200 flex items-center justify-center">
            <UserCircle2 className="w-6 h-6 text-gray-400" />
          </div>
        )}
        <button type="button" onClick={() => ref.current?.click()}
          className="text-xs text-(--color-primary) hover:underline">
          {preview ? 'Change photo' : 'Upload photo'}
        </button>
        <input ref={ref} type="file" accept="image/*" className="hidden" onChange={pick} />
      </div>
    </Field>
  )
}

function LogoField({ label, current, onChange }: { label: string; current: string | null; onChange: (f: File | null) => void }) {
  const ref = useRef<HTMLInputElement>(null)
  const [preview, setPreview] = useState<string | null>(current)

  function pick(e: React.ChangeEvent<HTMLInputElement>) {
    const f = e.target.files?.[0] ?? null
    onChange(f)
    setPreview(f ? URL.createObjectURL(f) : current)
  }

  return (
    <Field label={label}>
      <div className="flex items-center gap-3">
        {preview ? (
          <img src={preview} alt="" className="h-10 max-w-[80px] object-contain border border-gray-200 rounded p-1" />
        ) : (
          <div className="w-10 h-10 bg-gray-100 border border-gray-200 rounded flex items-center justify-center">
            <Building2 className="w-5 h-5 text-gray-400" />
          </div>
        )}
        <button type="button" onClick={() => ref.current?.click()}
          className="text-xs text-(--color-primary) hover:underline">
          {preview ? 'Change logo' : 'Upload logo'}
        </button>
        <input ref={ref} type="file" accept="image/*" className="hidden" onChange={pick} />
      </div>
    </Field>
  )
}

// ─── Speakers tab ─────────────────────────────────────────────────────────────

function SpeakersTab({ eventId }: { eventId: number }) {
  const [items, setItems]       = useState<EventSpeaker[]>([])
  const [loading, setLoading]   = useState(true)
  const [modal, setModal]       = useState<'add' | 'edit' | null>(null)
  const [editing, setEditing]   = useState<EventSpeaker | null>(null)
  const [form, setForm]         = useState<SpeakerForm>(SPEAKER_DEFAULT)
  const [saving, setSaving]     = useState(false)
  const [error, setError]       = useState('')

  useEffect(() => { load() }, [])

  async function load() {
    setLoading(true)
    try {
      const res = await organizerApi.get(`/organizer/events/${eventId}/speakers`)
      setItems(res.data.data)
    } finally { setLoading(false) }
  }

  function openAdd() { setForm(SPEAKER_DEFAULT); setEditing(null); setError(''); setModal('add') }
  function openEdit(s: EventSpeaker) {
    setForm({ name: s.name, speaker_type: s.speaker_type ?? '', title: s.title ?? '', organization: s.organization ?? '', topic: s.topic ?? '', linkedin_url: s.linkedin_url ?? '', photo: null })
    setEditing(s); setError(''); setModal('edit')
  }
  function closeModal() { setModal(null); setEditing(null) }

  async function save() {
    if (!form.name.trim()) { setError('Name is required.'); return }
    setSaving(true); setError('')
    try {
      const fd = new FormData()
      fd.append('name', form.name)
      if (form.speaker_type) fd.append('speaker_type', form.speaker_type)
      if (form.title)        fd.append('title', form.title)
      if (form.organization) fd.append('organization', form.organization)
      if (form.topic)        fd.append('topic', form.topic)
      if (form.linkedin_url) fd.append('linkedin_url', form.linkedin_url)
      if (form.photo)        fd.append('photo', form.photo)

      if (modal === 'add') {
        await organizerApi.post(`/organizer/events/${eventId}/speakers`, fd)
      } else {
        await organizerApi.post(`/organizer/events/${eventId}/speakers/${editing!.id}`, fd)
      }
      closeModal(); await load()
    } catch { setError('Failed to save. Please try again.')
    } finally { setSaving(false) }
  }

  async function remove(id: number) {
    if (!confirm('Delete this speaker?')) return
    await organizerApi.delete(`/organizer/events/${eventId}/speakers/${id}`)
    setItems((p) => p.filter((s) => s.id !== id))
  }

  if (loading) return <p className="text-sm text-gray-400 py-6 text-center">Loading…</p>

  return (
    <div>
      <div className="flex justify-end mb-4">
        <Button size="sm" onClick={openAdd}><Plus className="w-4 h-4 mr-1" /> Add Speaker</Button>
      </div>

      {items.length === 0 ? (
        <p className="text-sm text-gray-400 text-center py-10">No speakers added yet.</p>
      ) : (
        <div className="space-y-2">
          {items.map((s) => (
            <div key={s.id} className="flex items-center gap-3 bg-gray-50 rounded-xl px-4 py-3 border border-gray-100">
              {s.photo_url ? (
                <img src={s.photo_url} alt={s.name} className="w-10 h-10 rounded-full object-cover shrink-0" />
              ) : (
                <div className="w-10 h-10 rounded-full bg-gray-200 flex items-center justify-center shrink-0">
                  <UserCircle2 className="w-5 h-5 text-gray-400" />
                </div>
              )}
              <div className="flex-1 min-w-0">
                <p className="font-medium text-sm text-(--color-text)">{s.name}</p>
                <p className="text-xs text-gray-500 truncate">
                  {[s.title, s.organization].filter(Boolean).join(' · ')}
                </p>
              </div>
              <div className="flex gap-1 shrink-0">
                <button onClick={() => openEdit(s)} className="p-1.5 text-gray-400 hover:text-(--color-primary) rounded-lg hover:bg-blue-50 transition-colors">
                  <Pencil className="w-4 h-4" />
                </button>
                <button onClick={() => remove(s.id)} className="p-1.5 text-gray-400 hover:text-red-500 rounded-lg hover:bg-red-50 transition-colors">
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      {modal && (
        <Modal title={modal === 'add' ? 'Add Speaker' : 'Edit Speaker'} onClose={closeModal}>
          <PhotoField label="Photo (optional)" current={editing?.photo_url ?? null} onChange={(f) => setForm((p) => ({ ...p, photo: f }))} />
          <Field label="Name *"><input className={inputCls} value={form.name} onChange={(e) => setForm((p) => ({ ...p, name: e.target.value }))} /></Field>
          <Field label="Speaker Type">
            <select className={inputCls} value={form.speaker_type} onChange={(e) => setForm((p) => ({ ...p, speaker_type: e.target.value }))}>
              <option value="">— Select type —</option>
              {SPEAKER_TYPES.map((t) => <option key={t} value={t}>{t}</option>)}
            </select>
          </Field>
          <Field label="Title / Role"><input className={inputCls} placeholder="e.g. CEO" value={form.title} onChange={(e) => setForm((p) => ({ ...p, title: e.target.value }))} /></Field>
          <Field label="Organization"><input className={inputCls} value={form.organization} onChange={(e) => setForm((p) => ({ ...p, organization: e.target.value }))} /></Field>
          <Field label="Topic / Session"><input className={inputCls} value={form.topic} onChange={(e) => setForm((p) => ({ ...p, topic: e.target.value }))} /></Field>
          <Field label="LinkedIn URL"><input className={inputCls} placeholder="https://linkedin.com/in/..." value={form.linkedin_url} onChange={(e) => setForm((p) => ({ ...p, linkedin_url: e.target.value }))} /></Field>
          {error && <p className="text-xs text-red-500">{error}</p>}
          <div className="flex justify-end gap-2 pt-1">
            <Button variant="outline" size="sm" onClick={closeModal}>Cancel</Button>
            <Button size="sm" onClick={save} disabled={saving}>{saving ? 'Saving…' : 'Save'}</Button>
          </div>
        </Modal>
      )}
    </div>
  )
}

// ─── Sponsors tab ─────────────────────────────────────────────────────────────

function SponsorsTab({ eventId }: { eventId: number }) {
  const [items, setItems]     = useState<EventSponsor[]>([])
  const [loading, setLoading] = useState(true)
  const [modal, setModal]     = useState<'add' | 'edit' | null>(null)
  const [editing, setEditing] = useState<EventSponsor | null>(null)
  const [form, setForm]       = useState<SponsorForm>(SPONSOR_DEFAULT)
  const [saving, setSaving]   = useState(false)
  const [error, setError]     = useState('')

  useEffect(() => { load() }, [])

  async function load() {
    setLoading(true)
    try {
      const res = await organizerApi.get(`/organizer/events/${eventId}/sponsors`)
      setItems(res.data.data)
    } finally { setLoading(false) }
  }

  function openAdd() { setForm(SPONSOR_DEFAULT); setEditing(null); setError(''); setModal('add') }
  function openEdit(s: EventSponsor) {
    setForm({ name: s.name, tier: s.tier, website: s.website ?? '', logo: null })
    setEditing(s); setError(''); setModal('edit')
  }
  function closeModal() { setModal(null); setEditing(null) }

  async function save() {
    if (!form.name.trim()) { setError('Name is required.'); return }
    setSaving(true); setError('')
    try {
      const fd = new FormData()
      fd.append('name', form.name)
      fd.append('tier', form.tier)
      if (form.website) fd.append('website', form.website)
      if (form.logo)    fd.append('logo', form.logo)

      if (modal === 'add') {
        await organizerApi.post(`/organizer/events/${eventId}/sponsors`, fd)
      } else {
        await organizerApi.post(`/organizer/events/${eventId}/sponsors/${editing!.id}`, fd)
      }
      closeModal(); await load()
    } catch { setError('Failed to save. Please try again.')
    } finally { setSaving(false) }
  }

  async function remove(id: number) {
    if (!confirm('Delete this sponsor?')) return
    await organizerApi.delete(`/organizer/events/${eventId}/sponsors/${id}`)
    setItems((p) => p.filter((s) => s.id !== id))
  }

  if (loading) return <p className="text-sm text-gray-400 py-6 text-center">Loading…</p>

  return (
    <div>
      <div className="flex justify-end mb-4">
        <Button size="sm" onClick={openAdd}><Plus className="w-4 h-4 mr-1" /> Add Sponsor</Button>
      </div>

      {items.length === 0 ? (
        <p className="text-sm text-gray-400 text-center py-10">No sponsors added yet.</p>
      ) : (
        <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
          {items.map((s) => (
            <div key={s.id} className="relative bg-gray-50 rounded-xl border border-gray-100 p-3 flex flex-col items-center gap-2 text-center">
              <span className={`absolute top-2 right-2 text-xs px-1.5 py-0.5 rounded-full font-medium ${TIER_COLORS[s.tier]}`}>
                {TIER_LABELS[s.tier]}
              </span>
              {s.logo_url ? (
                <img src={s.logo_url} alt={s.name} className="h-10 max-w-full object-contain" />
              ) : (
                <div className="w-10 h-10 bg-gray-200 rounded-lg flex items-center justify-center">
                  <Building2 className="w-5 h-5 text-gray-400" />
                </div>
              )}
              <p className="text-xs font-medium text-(--color-text) leading-tight">{s.name}</p>
              <div className="flex gap-1">
                <button onClick={() => openEdit(s)} className="p-1 text-gray-400 hover:text-(--color-primary) rounded transition-colors">
                  <Pencil className="w-3.5 h-3.5" />
                </button>
                <button onClick={() => remove(s.id)} className="p-1 text-gray-400 hover:text-red-500 rounded transition-colors">
                  <Trash2 className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      {modal && (
        <Modal title={modal === 'add' ? 'Add Sponsor' : 'Edit Sponsor'} onClose={closeModal}>
          <LogoField label="Logo (optional)" current={editing?.logo_url ?? null} onChange={(f) => setForm((p) => ({ ...p, logo: f }))} />
          <Field label="Name *"><input className={inputCls} value={form.name} onChange={(e) => setForm((p) => ({ ...p, name: e.target.value }))} /></Field>
          <Field label="Tier">
            <select className={inputCls} value={form.tier} onChange={(e) => setForm((p) => ({ ...p, tier: e.target.value }))}>
              <option value="gold">Gold</option>
              <option value="silver">Silver</option>
              <option value="bronze">Bronze</option>
              <option value="partner">Partner</option>
            </select>
          </Field>
          <Field label="Website"><input className={inputCls} placeholder="https://" value={form.website} onChange={(e) => setForm((p) => ({ ...p, website: e.target.value }))} /></Field>
          {error && <p className="text-xs text-red-500">{error}</p>}
          <div className="flex justify-end gap-2 pt-1">
            <Button variant="outline" size="sm" onClick={closeModal}>Cancel</Button>
            <Button size="sm" onClick={save} disabled={saving}>{saving ? 'Saving…' : 'Save'}</Button>
          </div>
        </Modal>
      )}
    </div>
  )
}

// ─── Volunteers tab ───────────────────────────────────────────────────────────

function VolunteersTab({ eventId }: { eventId: number }) {
  const [items, setItems]     = useState<EventVolunteer[]>([])
  const [loading, setLoading] = useState(true)
  const [modal, setModal]     = useState<'add' | 'edit' | null>(null)
  const [editing, setEditing] = useState<EventVolunteer | null>(null)
  const [form, setForm]       = useState<VolunteerForm>(VOLUNTEER_DEFAULT)
  const [saving, setSaving]   = useState(false)
  const [error, setError]     = useState('')

  useEffect(() => { load() }, [])

  async function load() {
    setLoading(true)
    try {
      const res = await organizerApi.get(`/organizer/events/${eventId}/volunteers`)
      setItems(res.data.data)
    } finally { setLoading(false) }
  }

  function openAdd() { setForm(VOLUNTEER_DEFAULT); setEditing(null); setError(''); setModal('add') }
  function openEdit(v: EventVolunteer) {
    setForm({ name: v.name, role: v.role, photo: null })
    setEditing(v); setError(''); setModal('edit')
  }
  function closeModal() { setModal(null); setEditing(null) }

  async function save() {
    if (!form.name.trim()) { setError('Name is required.'); return }
    if (!form.role.trim()) { setError('Role is required.'); return }
    setSaving(true); setError('')
    try {
      const fd = new FormData()
      fd.append('name', form.name)
      fd.append('role', form.role)
      if (form.photo) fd.append('photo', form.photo)

      if (modal === 'add') {
        await organizerApi.post(`/organizer/events/${eventId}/volunteers`, fd)
      } else {
        await organizerApi.post(`/organizer/events/${eventId}/volunteers/${editing!.id}`, fd)
      }
      closeModal(); await load()
    } catch { setError('Failed to save. Please try again.')
    } finally { setSaving(false) }
  }

  async function remove(id: number) {
    if (!confirm('Delete this volunteer?')) return
    await organizerApi.delete(`/organizer/events/${eventId}/volunteers/${id}`)
    setItems((p) => p.filter((v) => v.id !== id))
  }

  if (loading) return <p className="text-sm text-gray-400 py-6 text-center">Loading…</p>

  return (
    <div>
      <div className="flex justify-end mb-4">
        <Button size="sm" onClick={openAdd}><Plus className="w-4 h-4 mr-1" /> Add Volunteer</Button>
      </div>

      {items.length === 0 ? (
        <p className="text-sm text-gray-400 text-center py-10">No volunteers added yet.</p>
      ) : (
        <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
          {items.map((v) => (
            <div key={v.id} className="bg-gray-50 rounded-xl border border-gray-100 p-3 flex flex-col items-center gap-2 text-center">
              {v.photo_url ? (
                <img src={v.photo_url} alt={v.name} className="w-12 h-12 rounded-full object-cover" />
              ) : (
                <div className="w-12 h-12 rounded-full bg-gray-200 flex items-center justify-center">
                  <UserCircle2 className="w-6 h-6 text-gray-400" />
                </div>
              )}
              <div>
                <p className="text-xs font-medium text-(--color-text)">{v.name}</p>
                <p className="text-xs text-gray-500">{v.role}</p>
              </div>
              <div className="flex gap-1">
                <button onClick={() => openEdit(v)} className="p-1 text-gray-400 hover:text-(--color-primary) rounded transition-colors">
                  <Pencil className="w-3.5 h-3.5" />
                </button>
                <button onClick={() => remove(v.id)} className="p-1 text-gray-400 hover:text-red-500 rounded transition-colors">
                  <Trash2 className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      {modal && (
        <Modal title={modal === 'add' ? 'Add Volunteer' : 'Edit Volunteer'} onClose={closeModal}>
          <PhotoField label="Photo (optional)" current={editing?.photo_url ?? null} onChange={(f) => setForm((p) => ({ ...p, photo: f }))} />
          <Field label="Name *"><input className={inputCls} value={form.name} onChange={(e) => setForm((p) => ({ ...p, name: e.target.value }))} /></Field>
          <Field label="Role *"><input className={inputCls} placeholder="e.g. Registration Desk" value={form.role} onChange={(e) => setForm((p) => ({ ...p, role: e.target.value }))} /></Field>
          {error && <p className="text-xs text-red-500">{error}</p>}
          <div className="flex justify-end gap-2 pt-1">
            <Button variant="outline" size="sm" onClick={closeModal}>Cancel</Button>
            <Button size="sm" onClick={save} disabled={saving}>{saving ? 'Saving…' : 'Save'}</Button>
          </div>
        </Modal>
      )}
    </div>
  )
}

// ─── Organizers tab ───────────────────────────────────────────────────────────

function OrganizersTab({ eventId }: { eventId: number }) {
  const [items, setItems]     = useState<EventOrganizerMember[]>([])
  const [loading, setLoading] = useState(true)
  const [modal, setModal]     = useState<'add' | 'edit' | null>(null)
  const [editing, setEditing] = useState<EventOrganizerMember | null>(null)
  const [form, setForm]       = useState<OrganizerMemberForm>(ORGANIZER_MEMBER_DEFAULT)
  const [saving, setSaving]   = useState(false)
  const [error, setError]     = useState('')

  useEffect(() => { load() }, [])

  async function load() {
    setLoading(true)
    try {
      const res = await organizerApi.get(`/organizer/events/${eventId}/organizer-members`)
      setItems(res.data.data)
    } finally { setLoading(false) }
  }

  function openAdd() { setForm(ORGANIZER_MEMBER_DEFAULT); setEditing(null); setError(''); setModal('add') }
  function openEdit(m: EventOrganizerMember) {
    setForm({ name: m.name, role: m.role, photo: null })
    setEditing(m); setError(''); setModal('edit')
  }
  function closeModal() { setModal(null); setEditing(null) }

  async function save() {
    if (!form.name.trim()) { setError('Name is required.'); return }
    if (!form.role.trim()) { setError('Role is required.'); return }
    setSaving(true); setError('')
    try {
      const fd = new FormData()
      fd.append('name', form.name)
      fd.append('role', form.role)
      if (form.photo) fd.append('photo', form.photo)

      if (modal === 'add') {
        await organizerApi.post(`/organizer/events/${eventId}/organizer-members`, fd)
      } else {
        await organizerApi.post(`/organizer/events/${eventId}/organizer-members/${editing!.id}`, fd)
      }
      closeModal(); await load()
    } catch { setError('Failed to save. Please try again.')
    } finally { setSaving(false) }
  }

  async function remove(id: number) {
    if (!confirm('Delete this organizer member?')) return
    await organizerApi.delete(`/organizer/events/${eventId}/organizer-members/${id}`)
    setItems((p) => p.filter((m) => m.id !== id))
  }

  if (loading) return <p className="text-sm text-gray-400 py-6 text-center">Loading…</p>

  return (
    <div>
      <div className="flex justify-end mb-4">
        <Button size="sm" onClick={openAdd}><Plus className="w-4 h-4 mr-1" /> Add Organizer</Button>
      </div>

      {items.length === 0 ? (
        <p className="text-sm text-gray-400 text-center py-10">No organizer members added yet.</p>
      ) : (
        <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
          {items.map((m) => (
            <div key={m.id} className="bg-gray-50 rounded-xl border border-gray-100 p-3 flex flex-col items-center gap-2 text-center">
              {m.photo_url ? (
                <img src={m.photo_url} alt={m.name} className="w-12 h-12 rounded-full object-cover" />
              ) : (
                <div className="w-12 h-12 rounded-full bg-gray-200 flex items-center justify-center">
                  <UserCircle2 className="w-6 h-6 text-gray-400" />
                </div>
              )}
              <div>
                <p className="text-xs font-medium text-(--color-text)">{m.name}</p>
                <p className="text-xs text-gray-500">{m.role}</p>
              </div>
              <div className="flex gap-1">
                <button onClick={() => openEdit(m)} className="p-1 text-gray-400 hover:text-(--color-primary) rounded transition-colors">
                  <Pencil className="w-3.5 h-3.5" />
                </button>
                <button onClick={() => remove(m.id)} className="p-1 text-gray-400 hover:text-red-500 rounded transition-colors">
                  <Trash2 className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      {modal && (
        <Modal title={modal === 'add' ? 'Add Organizer' : 'Edit Organizer'} onClose={closeModal}>
          <PhotoField label="Photo (optional)" current={editing?.photo_url ?? null} onChange={(f) => setForm((p) => ({ ...p, photo: f }))} />
          <Field label="Name *"><input className={inputCls} value={form.name} onChange={(e) => setForm((p) => ({ ...p, name: e.target.value }))} /></Field>
          <Field label="Role *"><input className={inputCls} placeholder="e.g. Event Director" value={form.role} onChange={(e) => setForm((p) => ({ ...p, role: e.target.value }))} /></Field>
          {error && <p className="text-xs text-red-500">{error}</p>}
          <div className="flex justify-end gap-2 pt-1">
            <Button variant="outline" size="sm" onClick={closeModal}>Cancel</Button>
            <Button size="sm" onClick={save} disabled={saving}>{saving ? 'Saving…' : 'Save'}</Button>
          </div>
        </Modal>
      )}
    </div>
  )
}

// ─── Main component ───────────────────────────────────────────────────────────

const TABS: { key: Tab; label: string }[] = [
  { key: 'speakers',   label: 'Speakers'   },
  { key: 'sponsors',   label: 'Sponsors'   },
  { key: 'volunteers', label: 'Volunteers' },
  { key: 'organizers', label: 'Organizers' },
]

export default function EventSectionsManager({ eventId }: { eventId: number }) {
  const [tab, setTab] = useState<Tab>('speakers')

  return (
    <div className="border border-(--color-border) rounded-2xl overflow-hidden">
      <div className="px-6 py-4 border-b border-(--color-border) bg-gray-50">
        <h3 className="font-semibold text-(--color-text)">Event Sections</h3>
        <p className="text-xs text-(--color-text-muted) mt-0.5">Add speakers, sponsors, volunteers, and organizers to your event page.</p>
      </div>

      {/* Tab bar */}
      <div className="flex border-b border-(--color-border)">
        {TABS.map((t) => (
          <button key={t.key} onClick={() => setTab(t.key)}
            className={[
              'flex-1 py-3 text-sm font-medium transition-colors',
              tab === t.key
                ? 'text-(--color-primary) border-b-2 border-(--color-primary) bg-white'
                : 'text-(--color-text-muted) hover:text-(--color-text) bg-gray-50',
            ].join(' ')}>
            {t.label}
          </button>
        ))}
      </div>

      {/* Tab content */}
      <div className="p-6">
        {tab === 'speakers'   && <SpeakersTab   eventId={eventId} />}
        {tab === 'sponsors'   && <SponsorsTab   eventId={eventId} />}
        {tab === 'volunteers' && <VolunteersTab  eventId={eventId} />}
        {tab === 'organizers' && <OrganizersTab  eventId={eventId} />}
      </div>
    </div>
  )
}
