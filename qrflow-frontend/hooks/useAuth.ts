'use client'
import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { useAuthStore } from '@/store/auth.store'
import { authService, workspaceService } from '@/lib/api'
import toast from 'react-hot-toast'

export function useAuth() {
  const router = useRouter()
  const [loading, setLoading] = useState(false)

  const {
    user,
    token,
    currentWorkspace,
    setUser,
    setToken,
    setWorkspaces,
    setCurrentWorkspace,
    logout: clearStore,
  } = useAuthStore()

  // ─────────────────────────────────────────
  // INSCRIPTION
  // ─────────────────────────────────────────
  const register = async (
    name: string,
    email: string,
    password: string,
    passwordConfirmation: string
  ) => {
    setLoading(true)
    try {
      const { data } = await authService.register({
        name,
        email,
        password,
        password_confirmation: passwordConfirmation,
      })

      setToken(data.token)
      setUser(data.user)

      // Charge les workspaces après inscription
      await loadWorkspaces()

      toast.success('Compte créé avec succès !')
      router.push('/dashboard')
    } finally {
      setLoading(false)
    }
  }

  // ─────────────────────────────────────────
  // CONNEXION
  // ─────────────────────────────────────────
  const login = async (email: string, password: string) => {
  setLoading(true)
  try {
    const { data } = await authService.login({ email, password })

    // 1. Stocke le token ET l'user
    setToken(data.token)
    setUser(data.user)

    // 2. Charge les workspaces
    await loadWorkspaces()

    toast.success(`Bienvenue ${data.user.name} !`)

    // 3. Attend un tick avant de rediriger
    setTimeout(() => {
      router.push('/dashboard')
    }, 100)

  } catch (err: any) {
    throw err
  } finally {
    setLoading(false)
  }
}

  // ─────────────────────────────────────────
  // DÉCONNEXION
  // ─────────────────────────────────────────
  const logout = async () => {
    try {
      await authService.logout()
    } catch {
      // On déconnecte côté client même si le serveur échoue
    } finally {
      clearStore()
      router.push('/auth/login')
    }
  }

  // ─────────────────────────────────────────
  // CHARGER LES WORKSPACES
  // ─────────────────────────────────────────
  const loadWorkspaces = async () => {
    try {
      const { data } = await workspaceService.list()
      setWorkspaces(data)

      // Définit le premier workspace comme actif par défaut
      if (data.length > 0) {
        setCurrentWorkspace(data[0])
      }
    } catch {
      // Silencieux — l'utilisateur peut n'avoir aucun workspace encore
    }
  }

  // ─────────────────────────────────────────
  // CHANGER DE WORKSPACE
  // ─────────────────────────────────────────
  const switchWorkspace = (workspace: import('@/types').Workspace) => {
    setCurrentWorkspace(workspace)
    toast.success(`Workspace "${workspace.name}" actif`)
  }

  return {
    user,
    token,
    currentWorkspace,
    loading,
    isAuthenticated: !!token,
    login,
    register,
    logout,
    loadWorkspaces,
    switchWorkspace,
  }
}