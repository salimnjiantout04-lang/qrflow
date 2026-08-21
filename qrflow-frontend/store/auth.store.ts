import { create } from 'zustand'
import { persist } from 'zustand/middleware'
import type { User, Workspace } from '@/types'

// ─────────────────────────────────────────
// TYPES DU STORE
// ─────────────────────────────────────────
interface AuthState {
  // Données
  user:             User | null
  token:            string | null
  currentWorkspace: Workspace | null
  workspaces:       Workspace[]

  // Actions
  setUser:             (user: User | null) => void
  setToken:            (token: string | null) => void
  setCurrentWorkspace: (workspace: Workspace) => void
  setWorkspaces:       (workspaces: Workspace[]) => void
  logout:              () => void
}

// ─────────────────────────────────────────
// STORE
// ─────────────────────────────────────────
export const useAuthStore = create<AuthState>()(
  persist(
    (set) => ({
      // ── État initial ──
      user:             null,
      token:            null,
      currentWorkspace: null,
      workspaces:       [],

      // ── Setters ──
      setUser: (user) => set({ user }),

     setToken: (token) => {
  if (typeof window !== 'undefined') {
    if (token) localStorage.setItem('auth_token', token)
    else localStorage.removeItem('auth_token')
  }
  set({ token })
},

      setCurrentWorkspace: (workspace) =>
        set({ currentWorkspace: workspace }),

      setWorkspaces: (workspaces) =>
        set({ workspaces }),

      // ── Déconnexion : tout effacer ──
      logout: () => {
        localStorage.removeItem('auth_token')
        set({
          user:             null,
          token:            null,
          currentWorkspace: null,
          workspaces:       [],
        })
      },
    }),

    {
      name: 'qrflow-auth', // clé dans localStorage

      // On ne persiste que l'essentiel
      // (workspaces est rechargé depuis l'API à chaque connexion)
      partialize: (state) => ({
        user:             state.user,
        token:            state.token,
        currentWorkspace: state.currentWorkspace,
      }),
    }
  )
)