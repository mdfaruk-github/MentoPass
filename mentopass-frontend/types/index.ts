// ─── Auth ────────────────────────────────────────────────────────────────────

export interface OrganizerData {
  id: number
  name: string
  email: string
  organization_name: string
  phone: string | null
  website: string | null
  logo_url: string | null
  bio: string | null
  status: 'active' | 'banned'
  joined_at: string
}

export interface AdminData {
  id: number
  name: string
  email: string
}

export interface AuthTokenResponse {
  token: string
  admin?: AdminData
  organizer?: OrganizerData
}

// ─── Admin Panel ─────────────────────────────────────────────────────────────

export interface Category {
  id: number
  name: string
  slug: string
  is_active: boolean
  display_order: number
  created_at: string
}

export interface TicketTier {
  id: number
  name: string
  price: number
  total_quantity: number
  quantity_sold: number
  available: number
  description: string | null
  sale_start: string | null
  sale_end: string | null
  per_order_limit: number | null
  display_order: number
}

export interface EventSpeaker {
  id: number
  name: string
  speaker_type: string | null
  title: string | null
  organization: string | null
  topic: string | null
  photo_url: string | null
  linkedin_url: string | null
  display_order: number
}

export interface EventSponsor {
  id: number
  name: string
  tier: 'gold' | 'silver' | 'bronze' | 'partner'
  website: string | null
  logo_url: string | null
  display_order: number
}

export interface EventVolunteer {
  id: number
  name: string
  role: string
  photo_url: string | null
  display_order: number
}

export interface EventOrganizerMember {
  id: number
  name: string
  role: string
  photo_url: string | null
  display_order: number
}

export interface Event {
  id: number
  title: string
  slug: string
  event_type: string
  description: string
  banner_url: string | null
  venue: string
  address: string
  event_date: string
  start_time: string
  end_time: string | null
  refund_policy: string
  payment_mode: 'free' | 'manual' | 'gateway'
  payment_instructions: string | null
  status: 'pending' | 'approved' | 'rejected' | 'live' | 'ended' | 'taken_down'
  rejection_reason: string | null
  category: { id: number; name: string; slug: string } | null
  organizer: { id: number; name: string; organization_name: string; logo_url: string | null } | null
  ticket_tiers: TicketTier[]
  speakers: EventSpeaker[]
  sponsors: EventSponsor[]
  volunteers: EventVolunteer[]
  organizer_members: EventOrganizerMember[]
  created_at: string
}

export interface Registration {
  id: number
  event_id: number
  ticket_tier_id: number | null
  ticket_tier_name: string | null
  name: string
  email: string
  phone: string
  organization: string | null
  designation: string | null
  status: 'confirmed' | 'pending' | 'approved' | 'rejected'
  rejection_reason: string | null
  payment_method: 'bkash' | 'nagad' | 'rocket' | 'bank_transfer' | null
  transaction_number: string | null
  sender_number: string | null
  bank_name: string | null
  amount_paid: number | null
  payment_date: string | null
  payment_screenshot_url: string | null
  created_at: string
}

export const EVENT_TYPES = [
  'Concert', 'Workshop', 'Conference', 'Seminar',
  'Marathon', 'Festival', 'Symposium', 'Exhibition',
  'Networking', 'Hackathon', 'Other',
] as const

export interface HeroSlide {
  id: number
  image_url: string
  title: string | null
  subtitle: string | null
  button_text: string | null
  button_url: string | null
  display_order: number
  is_active: boolean
  created_at: string
}

export interface ContactMessage {
  id:         number
  name:       string
  email:      string
  phone:      string | null
  subject:    string
  message:    string
  status:     'new' | 'read' | 'replied' | 'closed'
  created_at: string
}

export interface ContactCounts {
  total:   number
  new:     number
  read:    number
  replied: number
  closed:  number
}

export interface SiteSettings {
  contact_address:    string | null
  contact_phone:      string | null
  contact_email:      string | null
  social_facebook:    string | null
  social_instagram:   string | null
  social_twitter:     string | null
  social_linkedin:    string | null
  social_youtube:     string | null
  footer_tagline:     string | null
  footer_description: string | null
}

export type CommissionType = 'percentage' | 'fixed'
export type CommissionSource = 'event' | 'organizer' | 'global'

export interface CommissionApplied {
  type: CommissionType
  value: number
  source: CommissionSource
}

export interface CommissionOverride {
  commission_type: CommissionType
  commission_value: number
  notes: string | null
  updated_at: string
}

export interface PayoutSubmission {
  id: number
  event_id: number
  event_title: string | null
  organizer_id: number
  organizer_name: string | null
  amount: number
  payment_method: 'bkash' | 'nagad' | 'rocket' | 'bank_transfer'
  transaction_number: string
  sender_number: string | null
  bank_name: string | null
  payment_date: string
  payment_screenshot_url: string | null
  status: 'in_review' | 'approved' | 'rejected'
  rejection_reason: string | null
  reviewed_at: string | null
  created_at: string
}

export interface PayoutSummary {
  event_id: number
  event_title: string
  event_slug: string
  event_date: string | null
  event_status: string
  registered_count: number
  total_payable: number
  total_paid: number
  in_review: number
  due: number
  is_settled: boolean
  commission_applied: CommissionApplied
}

// ─── API Envelope ────────────────────────────────────────────────────────────

export interface ApiResponse<T> {
  data: T
  message: string
  error: Record<string, string[]> | null
}

export interface ApiCollectionResponse<T> {
  data: T[]
  meta: {
    total: number
    page: number
    per_page: number
    last_page: number
  }
  message: string
  error: null
}
