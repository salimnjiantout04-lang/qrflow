'use client'
import { useState } from 'react'
import Link from 'next/link'
import {
  Plus, Search, Eye, Trash2,
  Edit, ToggleLeft, ToggleRight,
  Filter, QrCode,
} from 'lucide-react'
import { useQrCodes }              from '@/hooks/useQrCodes'
import { formatNumber, timeAgo }   from '@/lib/utils'
import type { QrCode as QrCodeType } from '@/types'

// ─────────────────────────────────────────
// BADGE TYPE
// ─────────────────────────────────────────
function TypeBadge({ type }: { type: QrCodeType['type'] }) {
  return (
    <span className={`text-xs px-2 py-0.5 rounded-full font-medium ${
      type === 'dynamic'
        ? 'bg-brand-50 text-brand-700'
        : 'bg-gray-100 text-gray-500'
    }`}>
      {type === 'dynamic' ? 'dynamique' : 'statique'}
    </span>
  )
}

// ─────────────────────────────────────────
// BADGE STATUT
// ─────────────────────────────────────────
function StatusBadge({ active }: { active: boolean }) {
  return (
    <span className={`text-xs px-2 py-0.5 rounded-full font-medium ${
      active
        ? 'bg-green-50 text-green-700'
        : 'bg-red-50 text-red-500'
    }`}>
      {active ? 'actif' : 'inactif'}
    </span>
  )
}

// ─────────────────────────────────────────
// LIGNE DE TABLEAU
// ─────────────────────────────────────────
function QrRow({
  qr,
  onDelete,
  onToggle,
  onDownload,
}: {
  qr:         QrCodeType
  onDelete:   (id: number) => void
  onToggle:   (id: number) => void
  onDownload: (id: number, format: 'png' | 'svg' | 'pdf') => void
}) {
  return (
    <tr className="hover:bg-gray-50 transition-colors group">

      {/* Nom */}
      <td className="px-5 py-3.5">
        <div className="flex items-center gap-3">
          <div className="w-8 h-8 bg-gray-100 rounded-lg flex items-center
                          justify-center shrink-0">
            <QrCode size={15} className="text-gray-400" />
          </div>
          <div className="min-w-0">
            <p className="text-sm font-medium text-gray-900 truncate max-w-[160px]">
              {qr.name}
            </p>
            <p className="text-xs text-gray-400 truncate max-w-[160px]">
              {qr.short_code}
            </p>
          </div>
        </div>
      </td>

      {/* Type */}
      <td className="px-3 py-3.5">
        <TypeBadge type={qr.type} />
      </td>

      {/* Destination */}
      <td className="px-3 py-3.5">
        <p className="text-sm text-gray-500 truncate max-w-[180px]">
          {qr.target_url}
        </p>
      </td>

      {/* Statut */}
      <td className="px-3 py-3.5">
        <StatusBadge active={qr.is_active} />
      </td>

      {/* Scans */}
      <td className="px-3 py-3.5 text-right">
        <div className="flex items-center gap-1 justify-end text-sm text-gray-600">
          <Eye size={13} className="text-gray-400" />
          {formatNumber(qr.scan_count)}
        </div>
      </td>

      {/* Date */}
      <td className="px-3 py-3.5 text-right">
        <span className="text-xs text-gray-400">{timeAgo(qr.created_at)}</span>
      </td>

      {/* Actions */}
      <td className="px-5 py-3.5">
        <div className="flex items-center gap-2 justify-end
                        opacity-0 group-hover:opacity-100 transition-opacity">

          {/* Toggle actif */}
          <button
            onClick={() => onToggle(qr.id)}
            title={qr.is_active ? 'Désactiver' : 'Activer'}
            className="text-gray-400 hover:text-brand-500 transition-colors"
          >
            {qr.is_active
              ? <ToggleRight size={18} />
              : <ToggleLeft  size={18} />
            }
          </button>

          {/* Modifier */}
          <Link
            href={`/dashboard/qrcodes/${qr.id}`}
            title="Modifier"
            className="text-gray-400 hover:text-blue-500 transition-colors"
          >
            <Edit size={15} />
          </Link>

          {/* Télécharger — 3 boutons directs */}
          <div className="flex items-center gap-1 border-l border-gray-200 pl-2">
            {(['png', 'svg', 'pdf'] as const).map((fmt) => (
              <button
                key={fmt}
                onClick={() => onDownload(qr.id, fmt)}
                title={`Télécharger ${fmt.toUpperCase()}`}
                className="text-gray-400 hover:text-brand-500 transition-colors
                           text-xs font-medium uppercase px-1 py-0.5
                           hover:bg-brand-50 rounded"
              >
                {fmt}
              </button>
            ))}
          </div>

          {/* Supprimer */}
          <button
            onClick={() => onDelete(qr.id)}
            title="Supprimer"
            className="text-gray-400 hover:text-red-500 transition-colors"
          >
            <Trash2 size={15} />
          </button>

        </div>
      </td>
    </tr>
  )
}

// ─────────────────────────────────────────
// PAGE PRINCIPALE
// ─────────────────────────────────────────
export default function QrCodesPage() {
  const [search,     setSearch]     = useState('')
  const [typeFilter, setTypeFilter] = useState('')

  const {
    qrcodes,
    total,
    page,
    lastPage,
    loading,
    setPage,
    deleteQr,
    toggleActive,
    downloadQr,
  } = useQrCodes({ search, type: typeFilter })

  return (
    <div className="flex flex-col h-full">

      {/* ── Topbar ── */}
      <div className="flex items-center justify-between px-6 py-4
                      bg-white border-b border-gray-100 shrink-0">
        <div>
          <h1 className="text-base font-semibold text-gray-900">QR codes</h1>
          <p className="text-xs text-gray-400 mt-0.5">
            {total} QR code{total > 1 ? 's' : ''} au total
          </p>
        </div>
        <Link
          href="/dashboard/qrcodes/new"
          className="flex items-center gap-1.5 px-4 py-2 bg-brand-500
                     hover:bg-brand-600 text-white rounded-lg text-sm
                     font-medium transition-colors"
        >
          <Plus size={15} /> Nouveau QR
        </Link>
      </div>

      <div className="flex-1 overflow-auto p-6 space-y-4">

        {/* ── Filtres ── */}
        <div className="flex items-center gap-3">

          {/* Recherche */}
          <div className="relative flex-1 max-w-xs">
            <Search
              size={15}
              className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400"
            />
            <input
              type="text"
              placeholder="Rechercher un QR code..."
              value={search}
              onChange={(e) => {
                setSearch(e.target.value)
                setPage(1)
              }}
              className="w-full pl-9 pr-3 py-2 text-sm border border-gray-200
                         rounded-lg focus:outline-none focus:ring-2
                         focus:ring-brand-500 bg-white"
            />
          </div>

          {/* Filtre type */}
          <div className="flex items-center gap-2">
            <Filter size={14} className="text-gray-400" />
            <select
              value={typeFilter}
              onChange={(e) => {
                setTypeFilter(e.target.value)
                setPage(1)
              }}
              className="px-3 py-2 text-sm border border-gray-200 rounded-lg
                         focus:outline-none focus:ring-2 focus:ring-brand-500
                         bg-white"
            >
              <option value="">Tous les types</option>
              <option value="dynamic">Dynamiques</option>
              <option value="static">Statiques</option>
            </select>
          </div>

        </div>

        {/* ── Tableau ── */}
        <div className="bg-white border border-gray-100 rounded-xl overflow-hidden">
          {loading ? (

            // Skeleton loader
            <div className="divide-y divide-gray-50">
              {[...Array(5)].map((_, i) => (
                <div key={i} className="flex items-center gap-4 px-5 py-4">
                  <div className="w-8 h-8 bg-gray-100 rounded-lg animate-pulse" />
                  <div className="flex-1 space-y-1.5">
                    <div className="h-3 bg-gray-100 rounded animate-pulse w-32" />
                    <div className="h-2.5 bg-gray-100 rounded animate-pulse w-20" />
                  </div>
                  <div className="h-3 bg-gray-100 rounded animate-pulse w-16" />
                  <div className="h-3 bg-gray-100 rounded animate-pulse w-10" />
                </div>
              ))}
            </div>

          ) : qrcodes.length === 0 ? (

            // État vide
            <div className="flex flex-col items-center justify-center py-16 text-gray-400">
              <QrCode size={32} className="mb-3 opacity-30" />
              <p className="text-sm font-medium text-gray-500 mb-1">
                {search || typeFilter
                  ? 'Aucun résultat pour cette recherche'
                  : 'Aucun QR code créé'
                }
              </p>
              <p className="text-xs mb-4">
                {search || typeFilter
                  ? "Essayez avec d'autres critères"
                  : 'Créez votre premier QR code pour commencer'
                }
              </p>
              {!search && !typeFilter && (
                <Link
                  href="/dashboard/qrcodes/new"
                  className="flex items-center gap-1.5 px-4 py-2 bg-brand-500
                             hover:bg-brand-600 text-white rounded-lg text-sm
                             font-medium transition-colors"
                >
                  <Plus size={14} /> Créer un QR code
                </Link>
              )}
            </div>

          ) : (

            // Tableau
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-gray-100 text-xs text-gray-400">
                  <th className="text-left px-5 py-3 font-medium">Nom</th>
                  <th className="text-left px-3 py-3 font-medium">Type</th>
                  <th className="text-left px-3 py-3 font-medium">Destination</th>
                  <th className="text-left px-3 py-3 font-medium">Statut</th>
                  <th className="text-right px-3 py-3 font-medium">Scans</th>
                  <th className="text-right px-3 py-3 font-medium">Créé</th>
                  <th className="text-right px-5 py-3 font-medium">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-50">
                {qrcodes.map((qr) => (
                  <QrRow
                    key={qr.id}
                    qr={qr}
                    onDelete={deleteQr}
                    onToggle={toggleActive}
                    onDownload={downloadQr}
                  />
                ))}
              </tbody>
            </table>

          )}
        </div>

        {/* ── Pagination ── */}
        {lastPage > 1 && (
          <div className="flex items-center justify-between">
            <p className="text-xs text-gray-400">
              Page {page} sur {lastPage} — {total} résultats
            </p>
            <div className="flex items-center gap-1">
              <button
                onClick={() => setPage(page - 1)}
                disabled={page === 1}
                className="px-3 py-1.5 text-sm border border-gray-200 rounded-lg
                           hover:bg-gray-50 disabled:opacity-40
                           disabled:cursor-not-allowed transition-colors"
              >
                ←
              </button>

              {[...Array(lastPage)].map((_, i) => {
                const p = i + 1
                if (p !== 1 && p !== lastPage && Math.abs(p - page) > 1) {
                  if (p === 2 || p === lastPage - 1) {
                    return (
                      <span key={p} className="text-xs text-gray-400 px-1">
                        …
                      </span>
                    )
                  }
                  return null
                }
                return (
                  <button
                    key={p}
                    onClick={() => setPage(p)}
                    className={`w-8 h-8 text-sm rounded-lg transition-colors ${
                      p === page
                        ? 'bg-brand-500 text-white'
                        : 'border border-gray-200 hover:bg-gray-50 text-gray-600'
                    }`}
                  >
                    {p}
                  </button>
                )
              })}

              <button
                onClick={() => setPage(page + 1)}
                disabled={page === lastPage}
                className="px-3 py-1.5 text-sm border border-gray-200 rounded-lg
                           hover:bg-gray-50 disabled:opacity-40
                           disabled:cursor-not-allowed transition-colors"
              >
                →
              </button>
            </div>
          </div>
        )}

      </div>
    </div>
  )
}