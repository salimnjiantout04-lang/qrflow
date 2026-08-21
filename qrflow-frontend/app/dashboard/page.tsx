'use client'
import { useState, useEffect } from 'react'
import Link from 'next/link'
import {
  BarChart, Bar, XAxis, YAxis,
  Tooltip, ResponsiveContainer, Cell,
} from 'recharts'
import {
  QrCode, Eye, RefreshCw,
  Users, Plus, ArrowUpRight,
} from 'lucide-react'
import { useAuthStore }        from '@/store/auth.store'
import { analyticsService }    from '@/lib/api'
import { formatNumber, timeAgo } from '@/lib/utils'
import type { WorkspaceAnalytics } from '@/types'

// ─────────────────────────────────────────
// TYPES LOCAUX
// ─────────────────────────────────────────
interface StatCard {
  label: string
  value: number
  sub:   string
  icon:  React.ElementType
  color: string
}

// ─────────────────────────────────────────
// COMPOSANT STAT CARD
// ─────────────────────────────────────────
function StatCard({ label, value, sub, icon: Icon, color }: StatCard) {
  return (
    <div className="bg-white border border-gray-100 rounded-xl p-5">
      <div className="flex items-center justify-between mb-3">
        <span className="text-sm text-gray-500">{label}</span>
        <div className={`w-8 h-8 rounded-lg flex items-center justify-center ${color}`}>
          <Icon size={16} />
        </div>
      </div>
      <p className="text-2xl font-semibold text-gray-900">
        {formatNumber(value)}
      </p>
      <p className="text-xs text-brand-500 mt-1">{sub}</p>
    </div>
  )
}

// ─────────────────────────────────────────
// TOOLTIP PERSONNALISÉ DU GRAPHIQUE
// ─────────────────────────────────────────
function CustomTooltip({ active, payload, label }: any) {
  if (!active || !payload?.length) return null
  return (
    <div className="bg-white border border-gray-100 rounded-lg px-3 py-2 shadow-sm text-sm">
      <p className="text-gray-500 mb-0.5">{label}</p>
      <p className="font-semibold text-gray-900">
        {formatNumber(payload[0].value)} scans
      </p>
    </div>
  )
}

// ─────────────────────────────────────────
// PAGE PRINCIPALE
// ─────────────────────────────────────────
export default function DashboardPage() {
  const { currentWorkspace } = useAuthStore()
  const [analytics, setAnalytics] = useState<WorkspaceAnalytics | null>(null)
  const [loading,   setLoading]   = useState(true)
  const [period,    setPeriod]    = useState<'7d' | '30d' | '90d'>('7d')

  // Charge les analytics au montage et quand le workspace / période change
  useEffect(() => {
    if (!currentWorkspace) return
    setLoading(true)
    analyticsService
      .getWorkspaceStats(currentWorkspace.id, period)
      .then(({ data }) => setAnalytics(data))
      .catch(() => {})
      .finally(() => setLoading(false))
  }, [currentWorkspace, period])

  // ── Données mock pendant le chargement ou si pas encore d'API ──
  const scansByDay = analytics?.scans_by_day ?? [
    { date: 'Lun', count: 820  },
    { date: 'Mar', count: 1050 },
    { date: 'Mer', count: 740  },
    { date: 'Jeu', count: 1200 },
    { date: 'Ven', count: 980  },
    { date: 'Sam', count: 1540 },
    { date: 'Dim', count: 1010 },
  ]

  const topQrcodes = analytics?.top_qrcodes ?? []

  const maxScans = Math.max(...scansByDay.map((d) => d.count), 1)

  const stats: StatCard[] = [
    {
      label: 'QR codes',
      value: currentWorkspace?.qrcodes_count ?? 0,
      sub:   '↑ 4 ce mois',
      icon:  QrCode,
      color: 'bg-brand-50 text-brand-600',
    },
    {
      label: 'Scans totaux',
      value: analytics?.total_scans ?? 0,
      sub:   '↑ 12% vs mois dernier',
      icon:  Eye,
      color: 'bg-blue-50 text-blue-600',
    },
    {
      label: 'Scans aujourd\'hui',
      value: analytics?.scans_today ?? 0,
      sub:   'Mis à jour en temps réel',
      icon:  RefreshCw,
      color: 'bg-amber-50 text-amber-600',
    },
    {
      label: 'Membres',
      value: currentWorkspace?.members_count ?? 0,
      sub:   `Plan ${currentWorkspace?.plan ?? 'free'}`,
      icon:  Users,
      color: 'bg-purple-50 text-purple-600',
    },
  ]

  return (
    <div className="flex flex-col h-full">

      {/* ── Topbar ── */}
      <div className="flex items-center justify-between px-6 py-4
                      bg-white border-b border-gray-100 shrink-0">
        <div>
          <h1 className="text-base font-semibold text-gray-900">Dashboard</h1>
          <p className="text-xs text-gray-400 mt-0.5">
            {currentWorkspace?.name ?? 'Chargement...'}
          </p>
        </div>
        <div className="flex items-center gap-3">
          {/* Sélecteur de période */}
          <select
            value={period}
            onChange={(e) => setPeriod(e.target.value as typeof period)}
            className="px-3 py-1.5 text-sm border border-gray-200 rounded-lg
                       bg-white focus:outline-none focus:ring-2 focus:ring-brand-500"
          >
            <option value="7d">7 derniers jours</option>
            <option value="30d">30 derniers jours</option>
            <option value="90d">90 derniers jours</option>
          </select>

          {/* Bouton nouveau QR */}
          <Link
            href="/dashboard/qrcodes/new"
            className="flex items-center gap-1.5 px-4 py-2 bg-brand-500
                       hover:bg-brand-600 text-white rounded-lg text-sm
                       font-medium transition-colors"
          >
            <Plus size={15} />
            Nouveau QR
          </Link>
        </div>
      </div>

      {/* ── Contenu scrollable ── */}
      <div className="flex-1 overflow-auto p-6 space-y-5">

        {/* ── Stats ── */}
        <div className="grid grid-cols-4 gap-4">
          {stats.map((s) => (
            <StatCard key={s.label} {...s} />
          ))}
        </div>

        {/* ── Graphique + top QR ── */}
        <div className="grid grid-cols-3 gap-5">

          {/* Graphique scans */}
          <div className="col-span-2 bg-white border border-gray-100 rounded-xl p-5">
            <div className="flex items-center justify-between mb-5">
              <h2 className="text-sm font-medium text-gray-900">
                Scans par jour
              </h2>
              <Link
                href="/dashboard/analytics"
                className="flex items-center gap-1 text-xs text-brand-500
                           hover:underline"
              >
                Voir tout <ArrowUpRight size={12} />
              </Link>
            </div>

            {loading ? (
              <div className="h-48 flex items-center justify-center text-sm text-gray-400">
                Chargement...
              </div>
            ) : (
              <ResponsiveContainer width="100%" height={192}>
                <BarChart
                  data={scansByDay}
                  barSize={28}
                  margin={{ top: 0, right: 0, left: -20, bottom: 0 }}
                >
                  <XAxis
                    dataKey="date"
                    tick={{ fontSize: 12, fill: '#9ca3af' }}
                    axisLine={false}
                    tickLine={false}
                  />
                  <YAxis
                    tick={{ fontSize: 11, fill: '#9ca3af' }}
                    axisLine={false}
                    tickLine={false}
                  />
                  <Tooltip
                    content={<CustomTooltip />}
                    cursor={{ fill: '#f9fafb' }}
                  />
                  <Bar dataKey="count" radius={[4, 4, 0, 0]}>
                    {scansByDay.map((entry, i) => (
                      <Cell
                        key={i}
                        fill={
                          entry.count === maxScans
                            ? '#1D9E75'
                            : '#9FE1CB'
                        }
                      />
                    ))}
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            )}
          </div>

          {/* Top QR codes */}
          <div className="col-span-1 bg-white border border-gray-100 rounded-xl p-5">
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-sm font-medium text-gray-900">Top QR codes</h2>
              <Link
                href="/dashboard/qrcodes"
                className="text-xs text-brand-500 hover:underline"
              >
                Tous →
              </Link>
            </div>

            {topQrcodes.length === 0 ? (
              // État vide
              <div className="flex flex-col items-center justify-center
                              py-8 text-center text-gray-400">
                <QrCode size={28} className="mb-2 opacity-30" />
                <p className="text-xs">Aucun scan enregistré</p>
                <Link
                  href="/dashboard/qrcodes/new"
                  className="text-xs text-brand-500 hover:underline mt-2"
                >
                  Créer un QR code →
                </Link>
              </div>
            ) : (
              <div className="space-y-3">
                {topQrcodes.slice(0, 5).map(({ qr, scans }, i) => (
                  <div key={qr.id} className="flex items-center gap-3">
                    {/* Rang */}
                    <span className="text-xs text-gray-400 w-4 shrink-0">
                      {i + 1}
                    </span>

                    {/* Barre de progression */}
                    <div className="flex-1 min-w-0">
                      <p className="text-xs font-medium text-gray-800 truncate mb-1">
                        {qr.name}
                      </p>
                      <div className="h-1.5 bg-gray-100 rounded-full overflow-hidden">
                        <div
                          className="h-full bg-brand-500 rounded-full transition-all"
                          style={{
                            width: `${(scans / topQrcodes[0].scans) * 100}%`,
                          }}
                        />
                      </div>
                    </div>

                    {/* Compteur */}
                    <span className="text-xs text-gray-500 shrink-0">
                      {formatNumber(scans)}
                    </span>
                  </div>
                ))}
              </div>
            )}
          </div>

        </div>

        {/* ── Activité récente ── */}
        <div className="bg-white border border-gray-100 rounded-xl">
          <div className="flex items-center justify-between px-5 py-4
                          border-b border-gray-100">
            <h2 className="text-sm font-medium text-gray-900">
              Activité récente
            </h2>
          </div>

          <div className="divide-y divide-gray-50">
            {[
              {
                icon: '👁',
                bg:   'bg-brand-50',
                text: <><strong className="font-medium text-gray-900">Menu Restaurant</strong> scanné 47 fois aujourd&apos;hui</>,
                time: 'il y a 2m',
              },
              {
                icon: '➕',
                bg:   'bg-blue-50',
                text: <>QR <strong className="font-medium text-gray-900">Promo Juillet</strong> créé par Marie</>,
                time: 'il y a 1h',
              },
              {
                icon: '✏️',
                bg:   'bg-amber-50',
                text: <><strong className="font-medium text-gray-900">Menu Restaurant</strong> mis à jour vers v2</>,
                time: 'il y a 3h',
              },
              {
                icon: '👤',
                bg:   'bg-purple-50',
                text: <><strong className="font-medium text-gray-900">Jean</strong> a rejoint le workspace</>,
                time: 'hier',
              },
            ].map((item, i) => (
              <div key={i} className="flex items-center gap-3 px-5 py-3.5">
                <div className={`w-8 h-8 rounded-full ${item.bg} flex
                                items-center justify-center text-sm shrink-0`}>
                  {item.icon}
                </div>
                <p className="flex-1 text-sm text-gray-500 leading-snug">
                  {item.text}
                </p>
                <span className="text-xs text-gray-400 shrink-0">
                  {item.time}
                </span>
              </div>
            ))}
          </div>
        </div>

      </div>
    </div>
  )
}