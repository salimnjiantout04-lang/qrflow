'use client'
import { useState, useEffect, useCallback } from 'react'
import { qrService } from '@/lib/api'
import { downloadBlob } from '@/lib/utils'
import { useAuthStore } from '@/store/auth.store'
import type { QrCode, PaginatedResponse } from '@/types'
import toast from 'react-hot-toast'

interface UseQrCodesParams {
  type?:   string
  search?: string
}

export function useQrCodes(params?: UseQrCodesParams) {
  const { currentWorkspace } = useAuthStore()

  const [data,    setData]    = useState<PaginatedResponse<QrCode> | null>(null)
  const [loading, setLoading] = useState(true)
  const [page,    setPage]    = useState(1)

  // ─────────────────────────────────────────
  // CHARGER LES QR CODES
  // ─────────────────────────────────────────
  const fetch = useCallback(async () => {
    if (!currentWorkspace) return
    setLoading(true)
    try {
      const res = await qrService.list(currentWorkspace.id, {
        page,
        type:   params?.type,
        search: params?.search,
      })
      setData(res.data)
    } catch {
      toast.error('Erreur lors du chargement des QR codes')
    } finally {
      setLoading(false)
    }
  }, [currentWorkspace, page, params?.type, params?.search])

  useEffect(() => { fetch() }, [fetch])

  // ─────────────────────────────────────────
  // SUPPRIMER UN QR CODE
  // ─────────────────────────────────────────
  const deleteQr = async (id: number) => {
    try {
      await qrService.delete(id)
      toast.success('QR code supprimé')
      fetch()
    } catch {
      toast.error('Erreur lors de la suppression')
    }
  }

  // ─────────────────────────────────────────
  // ACTIVER / DÉSACTIVER
  // ─────────────────────────────────────────
  const toggleActive = async (id: number) => {
    try {
      await qrService.toggleActive(id)
      // Mise à jour optimiste dans la liste locale
      setData((prev) => {
        if (!prev) return prev
        return {
          ...prev,
          data: prev.data.map((qr) =>
            qr.id === id ? { ...qr, is_active: !qr.is_active } : qr
          ),
        }
      })
    } catch {
      toast.error('Erreur lors de la mise à jour')
    }
  }

  // ─────────────────────────────────────────
  // TÉLÉCHARGER L'IMAGE
  // ─────────────────────────────────────────
  const downloadQr = async (id: number, format: 'png' | 'svg' | 'pdf') => {
  try {
    const { data: blob } = await qrService.download(id, format)
    downloadBlob(blob, `qrcode-${id}.${format}`)
    toast.success(`Export ${format.toUpperCase()} téléchargé`)
  } catch {
    toast.error('Erreur lors du téléchargement')
  }
}

  return {
    qrcodes:  data?.data      ?? [],
    total:    data?.total     ?? 0,
    lastPage: data?.last_page ?? 1,
    page,
    setPage,
    loading,
    refetch:      fetch,
    deleteQr,
    toggleActive,
    downloadQr,
  }
}