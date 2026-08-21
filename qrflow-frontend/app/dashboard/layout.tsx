'use client'
import { useState, useEffect } from 'react'
import Link from 'next/link'
import { usePathname, useRouter } from 'next/navigation'
import { useAuth } from '@/hooks/useAuth'
import { useAuthStore } from '@/store/auth.store'
import { cn } from '@/lib/utils'
import {
  LayoutDashboard,
  QrCode,
  BarChart2,
  FolderOpen,
  Users,
  KeyRound,
  Settings,
  LogOut,
  ChevronDown,
  Plus,
  Check,
} from 'lucide-react'

// ─────────────────────────────────────────
// NAVIGATION
// ─────────────────────────────────────────
const NAV_ITEMS = [
  {
    section: 'Principal',
    links: [
      { label: 'Dashboard',  href: '/dashboard',            icon: LayoutDashboard },
      { label: 'QR codes',   href: '/dashboard/qrcodes',    icon: QrCode },
      { label: 'Analytics',  href: '/dashboard/analytics',  icon: BarChart2 },
    ],
  },
  {
    section: 'Gestion',
    links: [
      { label: 'Workspaces', href: '/dashboard/workspaces', icon: FolderOpen },
      { label: 'Membres',    href: '/dashboard/members',    icon: Users },
      { label: 'Clés API',   href: '/dashboard/api-keys',   icon: KeyRound },
      { label: 'Paramètres', href: '/dashboard/settings',   icon: Settings },
    ],
  },
]

// ─────────────────────────────────────────
// COMPOSANT
// ─────────────────────────────────────────
export default function DashboardLayout({
  children,
}: {
  children: React.ReactNode
}) {
  const pathname  = usePathname()
  const router    = useRouter()
  const { logout, user }                              = useAuth()
  const { token, currentWorkspace, workspaces,
          setCurrentWorkspace }                       = useAuthStore()
  const [wsOpen,   setWsOpen]   = useState(false)
  const [mounted,  setMounted]  = useState(false)

  // ── Protection auth côté client ──
  useEffect(() => {
    setMounted(true)
  }, [])

  useEffect(() => {
    if (mounted && !token) {
      router.push('/auth/login')
    }
  }, [mounted, token, router])

  // ── Ne rien rendre tant que non monté ou non authentifié ──
  if (!mounted || !token) {
    return (
      <div className="flex items-center justify-center h-screen bg-gray-50">
        <div className="flex flex-col items-center gap-3">
          <div className="w-8 h-8 bg-brand-500 rounded-lg flex items-center justify-center">
            <svg width="16" height="16" viewBox="0 0 18 18" fill="none">
              <rect x="2"  y="2"  width="6" height="6" rx="1" fill="white"/>
              <rect x="10" y="2"  width="6" height="6" rx="1" fill="white"/>
              <rect x="2"  y="10" width="6" height="6" rx="1" fill="white"/>
              <rect x="10" y="10" width="3" height="3" rx="0.5" fill="white"/>
              <rect x="13" y="13" width="3" height="3" rx="0.5" fill="white"/>
            </svg>
          </div>
          <p className="text-sm text-gray-400">Chargement...</p>
        </div>
      </div>
    )
  }

  const isActive = (href: string) =>
    href === '/dashboard'
      ? pathname === '/dashboard'
      : pathname.startsWith(href)

  return (
    <div className="flex h-screen bg-gray-50 overflow-hidden">

      {/* ══════════════════ SIDEBAR ══════════════════ */}
      <aside className="w-56 shrink-0 flex flex-col bg-white border-r border-gray-100">

        {/* Logo */}
        <div className="flex items-center gap-2 px-4 py-5 border-b border-gray-100">
          <div className="w-8 h-8 bg-brand-500 rounded-lg flex items-center justify-center">
            <svg width="16" height="16" viewBox="0 0 18 18" fill="none">
              <rect x="2"  y="2"  width="6" height="6" rx="1" fill="white"/>
              <rect x="10" y="2"  width="6" height="6" rx="1" fill="white"/>
              <rect x="2"  y="10" width="6" height="6" rx="1" fill="white"/>
              <rect x="10" y="10" width="3" height="3" rx="0.5" fill="white"/>
              <rect x="13" y="13" width="3" height="3" rx="0.5" fill="white"/>
            </svg>
          </div>
          <span className="text-lg font-semibold text-gray-900">
            QR<span className="text-brand-500">Flow</span>
          </span>
        </div>

        {/* Workspace switcher */}
        <div className="px-3 py-3 border-b border-gray-100 relative">
          <button
            onClick={() => setWsOpen(!wsOpen)}
            className="w-full flex items-center gap-2 px-3 py-2 rounded-lg
                       hover:bg-gray-50 transition-colors text-left"
          >
            <div className="w-6 h-6 bg-brand-100 rounded-md flex items-center
                            justify-center text-xs font-semibold text-brand-700 shrink-0">
              {currentWorkspace?.name?.charAt(0).toUpperCase() ?? 'W'}
            </div>
            <div className="flex-1 min-w-0">
              <p className="text-sm font-medium text-gray-800 truncate">
                {currentWorkspace?.name ?? 'Workspace'}
              </p>
              <p className="text-xs text-gray-400 capitalize">
                Plan {currentWorkspace?.plan ?? 'free'}
              </p>
            </div>
            <ChevronDown
              size={14}
              className={cn(
                'text-gray-400 transition-transform shrink-0',
                wsOpen && 'rotate-180'
              )}
            />
          </button>

          {/* Dropdown workspaces */}
          {wsOpen && (
            <div className="absolute left-3 right-3 top-full mt-1 bg-white
                            border border-gray-100 rounded-xl shadow-lg z-50 py-1">
              {workspaces.map((ws) => (
                <button
                  key={ws.id}
                  onClick={() => {
                    setCurrentWorkspace(ws)
                    setWsOpen(false)
                  }}
                  className="w-full flex items-center gap-2 px-3 py-2
                             hover:bg-gray-50 transition-colors text-left"
                >
                  <div className="w-6 h-6 bg-brand-100 rounded-md flex items-center
                                  justify-center text-xs font-semibold text-brand-700">
                    {ws.name.charAt(0).toUpperCase()}
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-sm text-gray-800 truncate">{ws.name}</p>
                    <p className="text-xs text-gray-400 capitalize">Plan {ws.plan}</p>
                  </div>
                  {currentWorkspace?.id === ws.id && (
                    <Check size={13} className="text-brand-500 shrink-0" />
                  )}
                </button>
              ))}

              {/* Créer un workspace */}
              <div className="border-t border-gray-100 mt-1 pt-1">
                <Link
                  href="/dashboard/workspaces"
                  onClick={() => setWsOpen(false)}
                  className="flex items-center gap-2 px-3 py-2 text-sm
                             text-brand-600 hover:bg-brand-50 transition-colors"
                >
                  <Plus size={14} />
                  Nouveau workspace
                </Link>
              </div>
            </div>
          )}
        </div>

        {/* Navigation */}
        <nav className="flex-1 px-3 py-3 space-y-4 overflow-y-auto">
          {NAV_ITEMS.map(({ section, links }) => (
            <div key={section}>
              <p className="text-xs font-medium text-gray-400 px-3 mb-1 uppercase tracking-wide">
                {section}
              </p>
              <div className="space-y-0.5">
                {links.map(({ label, href, icon: Icon }) => (
                  <Link
                    key={href}
                    href={href}
                    className={cn(
                      'flex items-center gap-2.5 px-3 py-2 rounded-lg text-sm transition-colors',
                      isActive(href)
                        ? 'bg-brand-50 text-brand-700 font-medium'
                        : 'text-gray-500 hover:bg-gray-50 hover:text-gray-900'
                    )}
                  >
                    <Icon
                      size={16}
                      className={isActive(href) ? 'text-brand-600' : 'text-gray-400'}
                    />
                    {label}
                  </Link>
                ))}
              </div>
            </div>
          ))}
        </nav>

        {/* Utilisateur + déconnexion */}
        <div className="border-t border-gray-100 px-3 py-3">
          <div className="flex items-center gap-2 px-2 py-1.5">
            <div className="w-8 h-8 rounded-full bg-brand-100 flex items-center
                            justify-center text-sm font-semibold text-brand-700 shrink-0">
              {user?.name?.charAt(0).toUpperCase() ?? 'U'}
            </div>
            <div className="flex-1 min-w-0">
              <p className="text-sm font-medium text-gray-800 truncate">
                {user?.name}
              </p>
              <p className="text-xs text-gray-400 truncate">
                {user?.email}
              </p>
            </div>
            <button
              onClick={logout}
              title="Se déconnecter"
              className="text-gray-400 hover:text-red-500 transition-colors shrink-0"
            >
              <LogOut size={15} />
            </button>
          </div>
        </div>

      </aside>

      {/* ══════════════════ CONTENU ══════════════════ */}
      <main className="flex-1 overflow-auto">
        {children}
      </main>

    </div>
  )
}