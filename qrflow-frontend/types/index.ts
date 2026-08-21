// ─────────────────────────────────────────
// AUTH
// ─────────────────────────────────────────
export interface User {
  id: number
  name: string
  email: string
  avatar?: string
  created_at: string
}

// ─────────────────────────────────────────
// WORKSPACE
// ─────────────────────────────────────────
export type Plan = 'free' | 'pro' | 'business'

export interface Workspace {
  id: number
  name: string
  owner_id: number
  plan: Plan
  members_count: number
  qrcodes_count: number
  created_at: string
}

export interface WorkspaceMember {
  id: number
  user: User
  role: 'owner' | 'editor' | 'viewer'
  joined_at: string
}

// ─────────────────────────────────────────
// QR CODE
// ─────────────────────────────────────────
export type QrType = 'static' | 'dynamic'

export type QrContentType =
  | 'url'
  | 'text'
  | 'email'
  | 'phone'
  | 'wifi'
  | 'vcard'
  | 'sms'

export interface QrStyle {
  foreground_color: string
  background_color: string
  logo_url?: string
  corner_style: 'square' | 'rounded' | 'dots'
  pattern:       'square' | 'dots'   | 'classy'
}

export interface QrCode {
  id: number
  workspace_id: number
  name: string
  type: QrType
  content_type: QrContentType
  target_url: string
  short_code: string
  style: QrStyle
  image_url: string
  scan_count: number
  is_active: boolean
  created_at: string
  updated_at: string
}

// ─────────────────────────────────────────
// ANALYTICS
// ─────────────────────────────────────────
export interface ScanStat {
  date: string
  count: number
}

export interface DeviceStat {
  device: string
  count: number
  percentage: number
}

export interface CountryStat {
  country: string
  country_code: string
  count: number
}

export interface QrAnalytics {
  qr_id: number
  total_scans: number
  scans_today: number
  scans_this_week: number
  scans_by_day: ScanStat[]
  devices: DeviceStat[]
  countries: CountryStat[]
}

export interface WorkspaceAnalytics {
  total_scans: number
  scans_today: number
  scans_by_day: ScanStat[]
  top_qrcodes: { qr: QrCode; scans: number }[]
  devices: DeviceStat[]
  countries: CountryStat[]
}

// ─────────────────────────────────────────
// API KEY
// ─────────────────────────────────────────
export interface ApiKey {
  id: number
  name: string
  key_preview: string    // ex: "sk_live_xxxx...xxxx"
  last_used_at?: string
  created_at: string
}

// ─────────────────────────────────────────
// RÉPONSES API GÉNÉRIQUES
// ─────────────────────────────────────────
export interface PaginatedResponse<T> {
  data: T[]
  current_page: number
  last_page: number
  total: number
  per_page: number
}

export interface ApiError {
  message: string
  errors?: Record<string, string[]>
}

// ─────────────────────────────────────────
// CONSTANTES
// ─────────────────────────────────────────
export const PLAN_LIMITS: Record<Plan, {
  qrcodes: number
  members: number
  analytics: boolean
  api: boolean
}> = {
  free:     { qrcodes: 5,   members: 1,  analytics: false, api: false },
  pro:      { qrcodes: 50,  members: 3,  analytics: true,  api: false },
  business: { qrcodes: 999, members: 10, analytics: true,  api: true  },
}

export const PLAN_LABELS: Record<Plan, string> = {
  free:     'Gratuit',
  pro:      'Pro',
  business: 'Business',
}

export const QR_CONTENT_LABELS: Record<QrContentType, string> = {
  url:   'URL',
  text:  'Texte',
  email: 'Email',
  phone: 'Téléphone',
  wifi:  'WiFi',
  vcard: 'Carte de visite',
  sms:   'SMS',
}