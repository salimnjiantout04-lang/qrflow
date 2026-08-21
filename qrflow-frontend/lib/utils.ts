import { clsx, type ClassValue } from 'clsx'
import { twMerge } from 'tailwind-merge'
import type { Plan } from '@/types'

// ── Classes Tailwind sans conflits ────────────────────────
export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs))
}

// ── Formatage nombre (1 000 → "1 000") ───────────────────
export function formatNumber(n: number): string {
  return new Intl.NumberFormat('fr-FR').format(n)
}

// ── Date relative ─────────────────────────────────────────
export function timeAgo(date: string): string {
  const diff = Math.floor(
    (Date.now() - new Date(date).getTime()) / 1000
  )
  if (diff < 60)     return `il y a ${diff}s`
  if (diff < 3600)   return `il y a ${Math.floor(diff / 60)}m`
  if (diff < 86400)  return `il y a ${Math.floor(diff / 3600)}h`
  if (diff < 604800) return `il y a ${Math.floor(diff / 86400)}j`
  return new Date(date).toLocaleDateString('fr-FR')
}

// ── URL publique de redirection d'un QR code ─────────────
export function buildQrRedirectUrl(shortCode: string): string {
  return `${process.env.NEXT_PUBLIC_API_URL}/r/${shortCode}`
}

// ── Téléchargement d'un blob (export PNG/SVG/PDF) ─────────
// L'ancre doit être attachée au DOM et l'URL révoquée en différé,
// sinon certains navigateurs annulent le téléchargement.
export function downloadBlob(blob: Blob, filename: string) {
  const url = URL.createObjectURL(blob)
  const a   = document.createElement('a')
  a.href     = url
  a.download = filename
  a.style.display = 'none'
  document.body.appendChild(a)
  a.click()
  document.body.removeChild(a)
  setTimeout(() => URL.revokeObjectURL(url), 1000)
}

// ── Couleur du badge selon le plan ───────────────────────
export const PLAN_BADGE: Record<Plan, string> = {
  free:     'bg-gray-100 text-gray-600',
  pro:      'bg-blue-100 text-blue-700',
  business: 'bg-brand-50 text-brand-600',
}

// ── Tronquer un texte ─────────────────────────────────────
export function truncate(str: string, max = 40): string {
  return str.length > max ? str.slice(0, max) + '…' : str
}

// ── Génère un short code aléatoire
export function generateShortCode(length = 8): string {
  const chars = 'abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789'
  return Array.from(
    { length },
    () => chars[Math.floor(Math.random() * chars.length)]
  ).join('')
}