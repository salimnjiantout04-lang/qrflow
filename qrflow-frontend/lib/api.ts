import api from './axios'
import type {
  User,
  Workspace,
  WorkspaceMember,
  QrCode,
  QrAnalytics,
  WorkspaceAnalytics,
  ApiKey,
  PaginatedResponse,
} from '@/types'

// ─────────────────────────────────────────
// AUTH
// ─────────────────────────────────────────
export const authService = {

  register: (data: {
    name: string
    email: string
    password: string
    password_confirmation: string
  }) =>
    api.post<{ user: User; token: string }>('/api/auth/register', data),

  login: (data: { email: string; password: string }) =>
    api.post<{ user: User; token: string }>('/api/auth/login', data),

  logout: () =>
    api.post('/api/auth/logout'),

  me: () =>
    api.get<User>('/api/auth/me'),
}

// ─────────────────────────────────────────
// WORKSPACES
// ─────────────────────────────────────────
export const workspaceService = {

  list: () =>
    api.get<Workspace[]>('/api/workspaces'),

  create: (data: { name: string }) =>
    api.post<Workspace>('/api/workspaces', data),

  get: (id: number) =>
    api.get<Workspace>(`/api/workspaces/${id}`),

  update: (id: number, data: Partial<Workspace>) =>
    api.put<Workspace>(`/api/workspaces/${id}`, data),

  delete: (id: number) =>
    api.delete(`/api/workspaces/${id}`),

  // ── Membres ──
  getMembers: (id: number) =>
    api.get<WorkspaceMember[]>(`/api/workspaces/${id}/members`),

  inviteMember: (id: number, data: { email: string; role: string }) =>
    api.post(`/api/workspaces/${id}/members`, data),

  updateMemberRole: (workspaceId: number, memberId: number, role: string) =>
    api.patch(`/api/workspaces/${workspaceId}/members/${memberId}`, { role }),

  removeMember: (workspaceId: number, memberId: number) =>
    api.delete(`/api/workspaces/${workspaceId}/members/${memberId}`),
}

// ─────────────────────────────────────────
// QR CODES
// ─────────────────────────────────────────
export const qrService = {

  list: (
    workspaceId: number,
    params?: { page?: number; type?: string; search?: string }
  ) =>
    api.get<PaginatedResponse<QrCode>>(
      `/api/workspaces/${workspaceId}/qrcodes`,
      { params }
    ),

  create: (workspaceId: number, data: Partial<QrCode>) =>
    api.post<QrCode>(`/api/workspaces/${workspaceId}/qrcodes`, data),

  get: (id: number) =>
    api.get<QrCode>(`/api/qrcodes/${id}`),

  update: (id: number, data: Partial<QrCode>) =>
    api.put<QrCode>(`/api/qrcodes/${id}`, data),

  delete: (id: number) =>
    api.delete(`/api/qrcodes/${id}`),

  toggleActive: (id: number) =>
    api.patch<QrCode>(`/api/qrcodes/${id}/toggle`),

  // Téléchargement image (PNG, SVG ou PDF)
  download: (id: number, format: 'png' | 'svg' | 'pdf') =>
    api.get(`/api/qrcodes/${id}/download`, {
      params: { format },
      responseType: 'blob',
    }),
}

// ─────────────────────────────────────────
// ANALYTICS
// ─────────────────────────────────────────
export type Period = '7d' | '30d' | '90d'

export const analyticsService = {

  // Stats d'un QR code spécifique
  getQrStats: (qrId: number, period: Period = '7d') =>
    api.get<QrAnalytics>(
      `/api/qrcodes/${qrId}/analytics`,
      { params: { period } }
    ),

  // Stats globales du workspace
  getWorkspaceStats: (workspaceId: number, period: Period = '7d') =>
    api.get<WorkspaceAnalytics>(
      `/api/workspaces/${workspaceId}/analytics`,
      { params: { period } }
    ),
}

// ─────────────────────────────────────────
// API KEYS
// ─────────────────────────────────────────
export const apiKeyService = {

  list: () =>
    api.get<ApiKey[]>('/api/keys'),

  // La clé brute n'est retournée qu'une seule fois à la création
  create: (data: { name: string }) =>
    api.post<ApiKey & { key: string }>('/api/keys', data),

  delete: (id: number) =>
    api.delete(`/api/keys/${id}`),
}