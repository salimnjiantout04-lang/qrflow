'use client'
import { useState, useEffect }  from 'react'
import { useParams, useRouter } from 'next/navigation'
import Link                     from 'next/link'
import { QRCodeCanvas }         from 'qrcode.react'
import {
  ArrowLeft, Loader2, Eye,
  Download, ToggleLeft, ToggleRight,
  Trash2, BarChart2,
} from 'lucide-react'
import {
  BarChart, Bar, XAxis, YAxis,
  Tooltip, ResponsiveContainer, Cell,
} from 'recharts'
import { qrService, analyticsService } from '@/lib/api'
import { buildQrRedirectUrl, downloadBlob, formatNumber, timeAgo } from '@/lib/utils'
import toast from 'react-hot-toast'
import type { QrCode, QrAnalytics, QrContentType, QrType } from '@/types'

// ─────────────────────────────────────────
// TYPES
// ─────────────────────────────────────────
interface QrForm {
  name:             string
  type:             QrType
  content_type:     QrContentType
  target_url:       string
  foreground_color: string
  background_color: string
  corner_style:     'square' | 'rounded' | 'dots'
}

// ─────────────────────────────────────────
// HELPERS
// ─────────────────────────────────────────
function Section({
  title,
  children,
}: {
  title: string
  children: React.ReactNode
}) {
  return (
    <div className="bg-white border border-gray-100 rounded-xl p-5 space-y-4">
      <h2 className="text-sm font-medium text-gray-900">{title}</h2>
      {children}
    </div>
  )
}

function Field({
  label,
  children,
}: {
  label: string
  children: React.ReactNode
}) {
  return (
    <div>
      <label className="block text-sm text-gray-600 mb-1.5">{label}</label>
      {children}
    </div>
  )
}

function StatMini({
  label,
  value,
  icon: Icon,
}: {
  label: string
  value: number
  icon:  React.ElementType
}) {
  return (
    <div className="bg-gray-50 rounded-lg p-3">
      <div className="flex items-center gap-1.5 text-gray-400 mb-1">
        <Icon size={13} />
        <span className="text-xs">{label}</span>
      </div>
      <p className="text-lg font-semibold text-gray-900">
        {formatNumber(value)}
      </p>
    </div>
  )
}

// ─────────────────────────────────────────
// PAGE PRINCIPALE
// ─────────────────────────────────────────
export default function EditQrPage() {
  const params = useParams()
  const router = useRouter()
  const id     = Number(params.id)

  const [qr,        setQr]        = useState<QrCode | null>(null)
  const [analytics, setAnalytics] = useState<QrAnalytics | null>(null)
  const [loading,   setLoading]   = useState(true)
  const [saving,    setSaving]    = useState(false)
  const [deleting,  setDeleting]  = useState(false)
  const [period,    setPeriod]    = useState<'7d' | '30d' | '90d'>('7d')

  const [form, setForm] = useState<QrForm>({
    name:             '',
    type:             'dynamic',
    content_type:     'url',
    target_url:       '',
    foreground_color: '#000000',
    background_color: '#ffffff',
    corner_style:     'square',
  })

  // ─────────────────────────────────────────
  // CHARGEMENT DU QR + ANALYTICS
  // ─────────────────────────────────────────
  useEffect(() => {
    Promise.all([
      qrService.get(id),
      analyticsService.getQrStats(id, period),
    ])
      .then(([{ data: qrData }, { data: analyticsData }]) => {
        setQr(qrData)
        setAnalytics(analyticsData)
        // Pré-remplir le formulaire
        setForm({
          name:             qrData.name,
          type:             qrData.type,
          content_type:     qrData.content_type,
          target_url:       qrData.target_url,
          foreground_color: qrData.style.foreground_color,
          background_color: qrData.style.background_color,
          corner_style:     qrData.style.corner_style,
        })
      })
      .catch(() => toast.error('Erreur lors du chargement'))
      .finally(() => setLoading(false))
  }, [id])

  // Recharge les analytics si la période change
  useEffect(() => {
    if (!qr) return
    analyticsService
      .getQrStats(id, period)
      .then(({ data }) => setAnalytics(data))
      .catch(() => {})
  }, [period])

  // ─────────────────────────────────────────
  // HELPERS FORM
  // ─────────────────────────────────────────
  const set = <K extends keyof QrForm>(key: K, value: QrForm[K]) =>
    setForm((f) => ({ ...f, [key]: value }))

  const onInput = (key: keyof QrForm) =>
    (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) =>
      set(key, e.target.value as any)

  // ─────────────────────────────────────────
  // SAUVEGARDER
  // ─────────────────────────────────────────
  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault()
    setSaving(true)
    try {
      const { data } = await qrService.update(id, {
        name:         form.name,
        type:         form.type,
        content_type: form.content_type,
        target_url:   form.target_url,
        style: {
          foreground_color: form.foreground_color,
          background_color: form.background_color,
          corner_style:     form.corner_style,
          pattern:          'square',
        },
      })
      setQr(data)
      toast.success('QR code mis à jour !')
    } catch (err: any) {
      toast.error(err?.response?.data?.message ?? 'Erreur lors de la sauvegarde')
    } finally {
      setSaving(false)
    }
  }

  // ─────────────────────────────────────────
  // TOGGLE ACTIF / INACTIF
  // ─────────────────────────────────────────
  const handleToggle = async () => {
    try {
      const { data } = await qrService.toggleActive(id)
      setQr(data)
      toast.success(data.is_active ? 'QR code activé' : 'QR code désactivé')
    } catch {
      toast.error('Erreur lors de la mise à jour')
    }
  }

  // ─────────────────────────────────────────
  // SUPPRIMER
  // ─────────────────────────────────────────
  const handleDelete = async () => {
    if (!confirm('Supprimer ce QR code ? Cette action est irréversible.')) return
    setDeleting(true)
    try {
      await qrService.delete(id)
      toast.success('QR code supprimé')
      router.push('/dashboard/qrcodes')
    } catch {
      toast.error('Erreur lors de la suppression')
      setDeleting(false)
    }
  }

  // ─────────────────────────────────────────
  // TÉLÉCHARGER PREVIEW
  // ─────────────────────────────────────────
  const downloadPreview = (format: 'png' | 'svg' | 'pdf') => {
    if (format === 'png') {
      const canvas = document.querySelector('#qr-preview canvas') as HTMLCanvasElement
      if (!canvas) return
      canvas.toBlob((blob) => {
        if (!blob) return
        downloadBlob(blob, `${form.name}.png`)
      }, 'image/png')
    } else {
      qrService.download(id, format).then(({ data: blob }) => {
        downloadBlob(blob, `${form.name}.${format}`)
      })
    }
  }

  // ─────────────────────────────────────────
  // DONNÉES GRAPHIQUE
  // ─────────────────────────────────────────
  const scansByDay = analytics?.scans_by_day ?? []
  const maxScans   = Math.max(...scansByDay.map((d) => d.count), 1)

  // ─────────────────────────────────────────
  // LOADING STATE
  // ─────────────────────────────────────────
  if (loading) {
    return (
      <div className="flex items-center justify-center h-full">
        <Loader2 size={24} className="animate-spin text-brand-500" />
      </div>
    )
  }

  if (!qr) {
    return (
      <div className="flex flex-col items-center justify-center h-full text-gray-400">
        <p className="text-sm">QR code introuvable</p>
        <Link href="/dashboard/qrcodes"
          className="text-brand-500 text-sm hover:underline mt-2">
          Retour à la liste
        </Link>
      </div>
    )
  }

  // ─────────────────────────────────────────
  // RENDU
  // ─────────────────────────────────────────
  return (
    <div className="flex flex-col h-full">

      {/* ── Topbar ── */}
      <div className="flex items-center justify-between px-6 py-4
                      bg-white border-b border-gray-100 shrink-0">
        <div className="flex items-center gap-3">
          <Link href="/dashboard/qrcodes"
            className="text-gray-400 hover:text-gray-700 transition-colors">
            <ArrowLeft size={18} />
          </Link>
          <div>
            <h1 className="text-base font-semibold text-gray-900">
              {qr.name}
            </h1>
            <div className="flex items-center gap-2 mt-0.5">
              <span className={`text-xs px-2 py-0.5 rounded-full font-medium ${
                qr.type === 'dynamic'
                  ? 'bg-brand-50 text-brand-700'
                  : 'bg-gray-100 text-gray-500'
              }`}>
                {qr.type === 'dynamic' ? 'dynamique' : 'statique'}
              </span>
              <span className={`text-xs px-2 py-0.5 rounded-full font-medium ${
                qr.is_active
                  ? 'bg-green-50 text-green-700'
                  : 'bg-red-50 text-red-500'
              }`}>
                {qr.is_active ? 'actif' : 'inactif'}
              </span>
              <span className="text-xs text-gray-400">
                Créé {timeAgo(qr.created_at)}
              </span>
            </div>
          </div>
        </div>

        {/* Actions topbar */}
        <div className="flex items-center gap-2">
          <button
            onClick={handleToggle}
            className={`flex items-center gap-1.5 px-3 py-2 border rounded-lg
                       text-sm transition-colors ${
              qr.is_active
                ? 'border-gray-200 text-gray-600 hover:bg-gray-50'
                : 'border-brand-200 text-brand-600 hover:bg-brand-50'
            }`}
          >
            {qr.is_active
              ? <><ToggleRight size={15} /> Désactiver</>
              : <><ToggleLeft  size={15} /> Activer</>
            }
          </button>

          <button
            onClick={handleDelete}
            disabled={deleting}
            className="flex items-center gap-1.5 px-3 py-2 border border-red-200
                       text-red-500 hover:bg-red-50 rounded-lg text-sm transition-colors
                       disabled:opacity-60"
          >
            {deleting
              ? <Loader2 size={15} className="animate-spin" />
              : <Trash2 size={15} />
            }
            Supprimer
          </button>
        </div>
      </div>

      {/* ── Contenu ── */}
      <div className="flex-1 overflow-auto p-6">
        <form onSubmit={handleSave}>
          <div className="grid grid-cols-3 gap-6 max-w-5xl">

            {/* ══ COLONNE GAUCHE (2/3) ══ */}
            <div className="col-span-2 space-y-5">

              {/* Informations */}
              <Section title="Informations">

                <Field label="Nom du QR code">
                  <input
                    type="text"
                    required
                    value={form.name}
                    onChange={onInput('name')}
                    className="w-full px-3 py-2.5 border border-gray-200 rounded-lg
                               text-sm focus:outline-none focus:ring-2
                               focus:ring-brand-500"
                  />
                </Field>

                <div className="grid grid-cols-2 gap-4">
                  <Field label="Type">
                    <select
                      value={form.type}
                      onChange={onInput('type')}
                      disabled={qr.type === 'static'}
                      className="w-full px-3 py-2.5 border border-gray-200 rounded-lg
                                 text-sm focus:outline-none focus:ring-2
                                 focus:ring-brand-500 bg-white
                                 disabled:bg-gray-50 disabled:text-gray-400"
                    >
                      <option value="dynamic">Dynamique</option>
                      <option value="static">Statique</option>
                    </select>
                  </Field>

                  <Field label="Contenu">
                    <select
                      value={form.content_type}
                      onChange={onInput('content_type')}
                      className="w-full px-3 py-2.5 border border-gray-200 rounded-lg
                                 text-sm focus:outline-none focus:ring-2
                                 focus:ring-brand-500 bg-white"
                    >
                      <option value="url">URL</option>
                      <option value="text">Texte</option>
                      <option value="email">Email</option>
                      <option value="phone">Téléphone</option>
                      <option value="wifi">WiFi</option>
                      <option value="vcard">Carte de visite</option>
                      <option value="sms">SMS</option>
                    </select>
                  </Field>
                </div>

                <Field label="Destination / Contenu">
                  {form.content_type === 'vcard' ? (
                    <textarea
                      required
                      rows={4}
                      value={form.target_url}
                      onChange={onInput('target_url')}
                      className="w-full px-3 py-2.5 border border-gray-200 rounded-lg
                                 text-sm focus:outline-none focus:ring-2
                                 focus:ring-brand-500 font-mono resize-none"
                    />
                  ) : (
                    <input
                      type={form.content_type === 'url' ? 'url' : 'text'}
                      required
                      value={form.target_url}
                      onChange={onInput('target_url')}
                      className="w-full px-3 py-2.5 border border-gray-200 rounded-lg
                                 text-sm focus:outline-none focus:ring-2
                                 focus:ring-brand-500"
                    />
                  )}
                </Field>

              </Section>

              {/* Personnalisation */}
              <Section title="Personnalisation">
                <div className="grid grid-cols-2 gap-4">
                  <Field label="Couleur principale">
                    <div className="flex items-center gap-2">
                      <input type="color"
                        value={form.foreground_color}
                        onChange={onInput('foreground_color')}
                        className="w-10 h-10 border border-gray-200 rounded-lg
                                   cursor-pointer p-0.5 bg-white"
                      />
                      <input type="text"
                        value={form.foreground_color}
                        onChange={onInput('foreground_color')}
                        maxLength={7}
                        className="flex-1 px-3 py-2.5 border border-gray-200
                                   rounded-lg text-sm font-mono focus:outline-none
                                   focus:ring-2 focus:ring-brand-500"
                      />
                    </div>
                  </Field>

                  <Field label="Couleur de fond">
                    <div className="flex items-center gap-2">
                      <input type="color"
                        value={form.background_color}
                        onChange={onInput('background_color')}
                        className="w-10 h-10 border border-gray-200 rounded-lg
                                   cursor-pointer p-0.5 bg-white"
                      />
                      <input type="text"
                        value={form.background_color}
                        onChange={onInput('background_color')}
                        maxLength={7}
                        className="flex-1 px-3 py-2.5 border border-gray-200
                                   rounded-lg text-sm font-mono focus:outline-none
                                   focus:ring-2 focus:ring-brand-500"
                      />
                    </div>
                  </Field>
                </div>

                <Field label="Style des coins">
                  <div className="grid grid-cols-3 gap-3">
                    {(['square', 'rounded', 'dots'] as const).map((style) => (
                      <button key={style} type="button"
                        onClick={() => set('corner_style', style)}
                        className={`py-2.5 px-3 border rounded-lg text-xs
                                    font-medium transition-colors ${
                          form.corner_style === style
                            ? 'border-brand-500 bg-brand-50 text-brand-700'
                            : 'border-gray-200 text-gray-500 hover:bg-gray-50'
                        }`}
                      >
                        {style === 'square'  && '⬛ Carré'}
                        {style === 'rounded' && '🟦 Arrondi'}
                        {style === 'dots'    && '🔵 Points'}
                      </button>
                    ))}
                  </div>
                </Field>
              </Section>

              {/* Analytics */}
              <Section title="Analytics">
                <div className="flex items-center justify-between mb-2">
                  <div className="grid grid-cols-3 gap-3 flex-1">
                    <StatMini
                      label="Total scans"
                      value={analytics?.total_scans ?? 0}
                      icon={Eye}
                    />
                    <StatMini
                      label="Aujourd'hui"
                      value={analytics?.scans_today ?? 0}
                      icon={BarChart2}
                    />
                    <StatMini
                      label="Cette semaine"
                      value={analytics?.scans_this_week ?? 0}
                      icon={BarChart2}
                    />
                  </div>
                </div>

                {/* Sélecteur période */}
                <div className="flex items-center justify-between">
                  <p className="text-xs text-gray-500">Scans par jour</p>
                  <select
                    value={period}
                    onChange={(e) => setPeriod(e.target.value as typeof period)}
                    className="px-2 py-1 text-xs border border-gray-200 rounded-lg
                               bg-white focus:outline-none focus:ring-2
                               focus:ring-brand-500"
                  >
                    <option value="7d">7 jours</option>
                    <option value="30d">30 jours</option>
                    <option value="90d">90 jours</option>
                  </select>
                </div>

                {scansByDay.length > 0 ? (
                  <ResponsiveContainer width="100%" height={140}>
                    <BarChart
                      data={scansByDay}
                      barSize={20}
                      margin={{ top: 0, right: 0, left: -20, bottom: 0 }}
                    >
                      <XAxis dataKey="date"
                        tick={{ fontSize: 11, fill: '#9ca3af' }}
                        axisLine={false} tickLine={false}
                      />
                      <YAxis
                        tick={{ fontSize: 10, fill: '#9ca3af' }}
                        axisLine={false} tickLine={false}
                      />
                      <Tooltip
                        contentStyle={{
                          fontSize: 12, borderRadius: 8,
                          border: '1px solid #f3f4f6',
                        }}
                        cursor={{ fill: '#f9fafb' }}
                      />
                      <Bar dataKey="count" name="Scans" radius={[4, 4, 0, 0]}>
                        {scansByDay.map((entry, i) => (
                          <Cell key={i}
                            fill={entry.count === maxScans ? '#1D9E75' : '#9FE1CB'}
                          />
                        ))}
                      </Bar>
                    </BarChart>
                  </ResponsiveContainer>
                ) : (
                  <div className="h-24 flex items-center justify-center
                                  text-xs text-gray-400 bg-gray-50 rounded-lg">
                    Aucun scan enregistré sur cette période
                  </div>
                )}
              </Section>

              {/* Bouton save */}
              <div className="flex items-center gap-3">
                <button
                  type="submit"
                  disabled={saving}
                  className="flex-1 flex items-center justify-center gap-2
                             py-2.5 bg-brand-500 hover:bg-brand-600 text-white
                             rounded-lg text-sm font-medium transition-colors
                             disabled:opacity-60"
                >
                  {saving
                    ? <><Loader2 size={15} className="animate-spin" /> Sauvegarde...</>
                    : 'Sauvegarder les modifications'
                  }
                </button>
                <Link href="/dashboard/qrcodes"
                  className="px-5 py-2.5 border border-gray-200 text-gray-600
                             hover:bg-gray-50 rounded-lg text-sm transition-colors">
                  Annuler
                </Link>
              </div>

            </div>

            {/* ══ COLONNE DROITE : PREVIEW (1/3) ══ */}
            <div className="col-span-1 space-y-4">
              <div className="bg-white border border-gray-100 rounded-xl p-5 sticky top-6">

                <h2 className="text-sm font-medium text-gray-900 mb-4">
                  Aperçu
                </h2>

                {/* QR preview */}
                <div id="qr-preview"
                  className="flex items-center justify-center p-5 rounded-xl
                             border border-gray-100"
                  style={{ backgroundColor: form.background_color }}
                >
                  <QRCodeCanvas
                    value={
                      form.target_url ||
                      buildQrRedirectUrl(qr.short_code)
                    }
                    size={160}
                    fgColor={form.foreground_color}
                    bgColor={form.background_color}
                    level="M"
                    includeMargin={false}
                  />
                </div>

                {/* Short code */}
                <div className="mt-3 px-3 py-2 bg-gray-50 rounded-lg">
                  <p className="text-xs text-gray-400 mb-0.5">Short code</p>
                  <p className="text-xs font-mono text-gray-700">
                    {qr.short_code}
                  </p>
                </div>

                {/* URL de redirection */}
                <div className="mt-2 px-3 py-2 bg-gray-50 rounded-lg">
                  <p className="text-xs text-gray-400 mb-0.5">URL publique</p>
                  <p className="text-xs font-mono text-gray-700 truncate">
                    {buildQrRedirectUrl(qr.short_code)}
                  </p>
                </div>

                {/* Téléchargements */}
                <div className="mt-4">
                  <p className="text-xs text-gray-500 mb-2">Télécharger</p>
                  <div className="grid grid-cols-3 gap-2">
                    {(['png', 'svg', 'pdf'] as const).map((fmt) => (
                      <button
                        key={fmt}
                        type="button"
                        onClick={() => downloadPreview(fmt)}
                        className="flex items-center justify-center gap-1
                                   py-2 border border-gray-200 text-gray-600
                                   hover:bg-gray-50 rounded-lg text-xs
                                   font-medium transition-colors uppercase"
                      >
                        <Download size={11} />
                        {fmt}
                      </button>
                    ))}
                  </div>
                </div>

                {/* Infos */}
                <div className="mt-4 space-y-2 border-t border-gray-100 pt-4">
                  {[
                    { label: 'Scans totaux', value: formatNumber(qr.scan_count) },
                    { label: 'Dernière mise à jour', value: timeAgo(qr.updated_at) },
                    { label: 'Créé le', value: new Date(qr.created_at).toLocaleDateString('fr-FR') },
                  ].map(({ label, value }) => (
                    <div key={label} className="flex justify-between text-xs">
                      <span className="text-gray-400">{label}</span>
                      <span className="text-gray-700 font-medium">{value}</span>
                    </div>
                  ))}
                </div>

              </div>
            </div>

          </div>
        </form>
      </div>
    </div>
  )
}