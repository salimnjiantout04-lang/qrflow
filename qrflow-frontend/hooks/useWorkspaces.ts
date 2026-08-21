'use client'
import { useState, useEffect } from 'react'
import { workspaceService } from '@/lib/api'
import type { Workspace, WorkspaceMember } from '@/types'
import toast from 'react-hot-toast'

export function useWorkspaces() {
  const [workspaces, setWorkspaces] = useState<Workspace[]>([])
  const [loading,    setLoading]    = useState(true)

  useEffect(() => {
    workspaceService.list()
      .then(({ data }) => setWorkspaces(data))
      .catch(() => toast.error('Erreur chargement workspaces'))
      .finally(() => setLoading(false))
  }, [])

  const create = async (name: string) => {
    const { data } = await workspaceService.create({ name })
    setWorkspaces((prev) => [...prev, data])
    toast.success(`Workspace "${name}" créé !`)
    return data
  }

  const remove = async (id: number) => {
    await workspaceService.delete(id)
    setWorkspaces((prev) => prev.filter((w) => w.id !== id))
    toast.success('Workspace supprimé')
  }

  return { workspaces, loading, create, remove }
}

// ─────────────────────────────────────────
// Hook membres d'un workspace
// ─────────────────────────────────────────
export function useWorkspaceMembers(workspaceId: number) {
  const [members, setMembers] = useState<WorkspaceMember[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    if (!workspaceId) return
    workspaceService.getMembers(workspaceId)
      .then(({ data }) => setMembers(data))
      .catch(() => toast.error('Erreur chargement membres'))
      .finally(() => setLoading(false))
  }, [workspaceId])

  const invite = async (email: string, role: string) => {
    await workspaceService.inviteMember(workspaceId, { email, role })
    toast.success(`Invitation envoyée à ${email}`)
  }

  const remove = async (memberId: number) => {
    await workspaceService.removeMember(workspaceId, memberId)
    setMembers((prev) => prev.filter((m) => m.id !== memberId))
    toast.success('Membre retiré')
  }

  return { members, loading, invite, remove }
}