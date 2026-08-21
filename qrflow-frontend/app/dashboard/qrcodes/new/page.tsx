'use client'
import { useState }       from 'react'
import { useRouter }      from 'next/navigation'
import Link               from 'next/link'
import { QRCodeCanvas }   from 'qrcode.react'
import { ArrowLeft, Download, Loader2 } from 'lucide-react'
import { qrService }      from '@/lib/api'
import { useAuthStore }   from '@/store/auth.store'
import { buildQrRedirectUrl, downloadBlob, generateShortCode } from '@/lib/utils'
import toast              from 'react-hot-toast'
import type { QrContentType, QrType } from '@/types'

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
// CONTENU PAR TYPE
// ─────────────────────────────────────────
const CONTENT_PLACEHOLDERS: Record<QrContentType, string> = {
  url:   'https://exemple.com',
  text:  'Entrez votre texte ici',
  email: 'contact@exemple.com',
  phone: '+237 6XX XXX XXX',
  wifi:  'SSID:MonWifi;T:WPA;P:motdepasse;;',
  vcard: 'BEGIN:VCARD\nFN:Jean Dupont\nEND:VCARD',
  sms:   '+237 6XX XXX XXX',
}

const CONTENT_LABELS: Record<QrContentType, string> = {
  url:   'URL de destination',
  text:  'Contenu texte',
  email: 'Adresse email',
  phone: 'Numéro de téléphone',
  wifi:  'Configuration WiFi',
  vcard: 'Carte de visite (vCard)',
  sms:   'Numéro SMS',
}

// ─────────────────────────────────────────
// COMPOSANT SECTION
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

// ─────────────────────────────────────────
// COMPOSANT CHAMP
// ─────────────────────────────────────────
function Field({
  label,
  children,
}: {
  label: string
  children: React.ReactNode
}) {
  return (
    <div>
      <label className="block text-sm text-gray-600 mb-1.5">
        {label}
      </label>
      {children}
    </div>
  )
}

// ─────────────────────────────────────────
// PAGE PRINCIPALE
// ─────────────────────────────────────────
export default function NewQrPage() {
  const router             = useRouter()
  const { currentWorkspace } = useAuthStore()
  const [loading, setLoading] = useState(false)

  const [form, setForm] = useState<QrForm>({
    name:             '',
    type:             'dynamic',
    content_type:     'url',
    target_url:       '',
    foreground_color: '#000000',
    background_color: '#ffffff',
    corner_style:     'square',
  })

  // Helper pour mettre à jour un champ
  const set = <K extends keyof QrForm>(key: K, value: QrForm[K]) =>
    setForm((f) => ({ ...f, [key]: value }))

  const onInput = (key: keyof QrForm) =>
    (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) =>
      set(key, e.target.value as any)

  // Contenu affiché dans le preview QR
  const previewContent =
    form.target_url.trim() ||
    buildQrRedirectUrl(generateShortCode())

  // ─────────────────────────────────────────
  // TÉLÉCHARGER LE PREVIEW
  // ─────────────────────────────────────────
  const downloadPreview = () => {
    const canvas = document.querySelector('#qr-preview canvas') as HTMLCanvasElement
    if (!canvas) return
    canvas.toBlob((blob) => {
      if (!blob) return
      downloadBlob(blob, `${form.name || 'qrcode'}.png`)
    }, 'image/png')
  }

  // ─────────────────────────────────────────
  // SOUMETTRE
  // ─────────────────────────────────────────
  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!currentWorkspace) {
      toast.error('Aucun workspace sélectionné')
      return
    }

    setLoading(true)
    try {
      await qrService.create(currentWorkspace.id, {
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
      toast.success('QR code créé avec succès !')
      router.push('/dashboard/qrcodes')
    } catch (err: any) {
      const errors = err?.response?.data?.errors
      if (errors) {
        Object.values(errors).flat().forEach((m: any) => toast.error(m))
      } else {
        toast.error(err?.response?.data?.message ?? 'Erreur lors de la création')
      }
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="flex flex-col h-full">

      {/* ── Topbar ── */}
      <div className="flex items-center gap-3 px-6 py-4
                      bg-white border-b border-gray-100 shrink-0">
        <Link
          href="/dashboard/qrcodes"
          className="text-gray-400 hover:text-gray-700 transition-colors"
        >
          <ArrowLeft size={18} />
        </Link>
        <div>
          <h1 className="text-base font-semibold text-gray-900">
            Nouveau QR code
          </h1>
          <p className="text-xs text-gray-400 mt-0.5">
            {currentWorkspace?.name}
          </p>
        </div>
      </div>

      {/* ── Contenu ── */}
      <div className="flex-1 overflow-auto p-6">
        <form onSubmit={handleSubmit}>
          <div className="grid grid-cols-3 gap-6 max-w-5xl">

            {/* ══ COLONNE GAUCHE (2/3) ══ */}
            <div className="col-span-2 space-y-5">

              {/* Informations de base */}
              <Section title="Informations">

                <Field label="Nom du QR code">
                  <input
                    type="text"
                    required
                    value={form.name}
                    onChange={onInput('name')}
                    placeholder="ex: Menu Restaurant, WiFi Client..."
                    className="w-full px-3 py-2.5 border border-gray-200 rounded-lg
                               text-sm focus:outline-none focus:ring-2
                               focus:ring-brand-500 placeholder:text-gray-400"
                  />
                </Field>

                <div className="grid grid-cols-2 gap-4">

                  <Field label="Type">
                    <select
                      value={form.type}
                      onChange={onInput('type')}
                      className="w-full px-3 py-2.5 border border-gray-200 rounded-lg
                                 text-sm focus:outline-none focus:ring-2
                                 focus:ring-brand-500 bg-white"
                    >
                      <option value="dynamic">Dynamique (modifiable)</option>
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

                {/* Champ contenu selon le type */}
                <Field label={CONTENT_LABELS[form.content_type]}>
                  {form.content_type === 'vcard' ? (
                    <textarea
                      required
                      rows={4}
                      value={form.target_url}
                      onChange={onInput('target_url')}
                      placeholder={CONTENT_PLACEHOLDERS[form.content_type]}
                      className="w-full px-3 py-2.5 border border-gray-200 rounded-lg
                                 text-sm focus:outline-none focus:ring-2
                                 focus:ring-brand-500 placeholder:text-gray-400
                                 font-mono resize-none"
                    />
                  ) : (
                    <input
                      type={form.content_type === 'url' ? 'url' : 'text'}
                      required
                      value={form.target_url}
                      onChange={onInput('target_url')}
                      placeholder={CONTENT_PLACEHOLDERS[form.content_type]}
                      className="w-full px-3 py-2.5 border border-gray-200 rounded-lg
                                 text-sm focus:outline-none focus:ring-2
                                 focus:ring-brand-500 placeholder:text-gray-400"
                    />
                  )}
                </Field>

                {/* Info QR dynamique */}
                {form.type === 'dynamic' && (
                  <div className="flex items-start gap-2.5 p-3 bg-brand-50
                                  rounded-lg border border-brand-100">
                    <span className="text-brand-500 mt-0.5 text-sm">✓</span>
                    <div>
                      <p className="text-xs font-medium text-brand-700">
                        QR dynamique activé
                      </p>
                      <p className="text-xs text-brand-600 mt-0.5">
                        Tu pourras modifier la destination à tout moment
                        sans réimprimer le QR code.
                      </p>
                    </div>
                  </div>
                )}

              </Section>

              {/* Personnalisation */}
              <Section title="Personnalisation">

                <div className="grid grid-cols-2 gap-4">

                  <Field label="Couleur principale">
                    <div className="flex items-center gap-2">
                      <input
                        type="color"
                        value={form.foreground_color}
                        onChange={onInput('foreground_color')}
                        className="w-10 h-10 border border-gray-200 rounded-lg
                                   cursor-pointer p-0.5 bg-white"
                      />
                      <input
                        type="text"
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
                      <input
                        type="color"
                        value={form.background_color}
                        onChange={onInput('background_color')}
                        className="w-10 h-10 border border-gray-200 rounded-lg
                                   cursor-pointer p-0.5 bg-white"
                      />
                      <input
                        type="text"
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
                      <button
                        key={style}
                        type="button"
                        onClick={() => set('corner_style', style)}
                        className={`py-2.5 px-3 border rounded-lg text-xs
                                    font-medium transition-colors capitalize ${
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

              {/* Boutons */}
              <div className="flex items-center gap-3">
                <button
                  type="submit"
                  disabled={loading}
                  className="flex-1 flex items-center justify-center gap-2
                             py-2.5 bg-brand-500 hover:bg-brand-600 text-white
                             rounded-lg text-sm font-medium transition-colors
                             disabled:opacity-60 disabled:cursor-not-allowed"
                >
                  {loading ? (
                    <>
                      <Loader2 size={15} className="animate-spin" />
                      Création en cours...
                    </>
                  ) : (
                    'Créer le QR code'
                  )}
                </button>

                <Link
                  href="/dashboard/qrcodes"
                  className="px-5 py-2.5 border border-gray-200 text-gray-600
                             hover:bg-gray-50 rounded-lg text-sm font-medium
                             transition-colors"
                >
                  Annuler
                </Link>
              </div>

            </div>

            {/* ══ COLONNE DROITE : PREVIEW (1/3) ══ */}
            <div className="col-span-1 space-y-4">
              <div className="bg-white border border-gray-100 rounded-xl p-5 sticky top-6">

                <h2 className="text-sm font-medium text-gray-900 mb-4">
                  Aperçu en temps réel
                </h2>

                {/* QR Code preview */}
                <div
                  id="qr-preview"
                  className="flex items-center justify-center p-5 rounded-xl
                             border border-gray-100"
                  style={{ backgroundColor: form.background_color }}
                >
                  <QRCodeCanvas
                    value={previewContent}
                    size={160}
                    fgColor={form.foreground_color}
                    bgColor={form.background_color}
                    level="M"
                    includeMargin={false}
                  />
                </div>

                {/* Info destination */}
                {form.target_url && (
                  <div className="mt-3 px-3 py-2 bg-gray-50 rounded-lg">
                    <p className="text-xs text-gray-400 mb-0.5">Destination</p>
                    <p className="text-xs text-gray-600 truncate font-mono">
                      {form.type === 'dynamic'
                        ? buildQrRedirectUrl('xxxxxxxx')
                        : form.target_url
                      }
                    </p>
                  </div>
                )}

                {/* Bouton télécharger preview */}
                <button
                  type="button"
                  onClick={downloadPreview}
                  className="w-full mt-3 flex items-center justify-center gap-2
                             py-2 border border-gray-200 text-gray-600
                             hover:bg-gray-50 rounded-lg text-sm transition-colors"
                >
                  <Download size={14} />
                  Télécharger l&apos;aperçu
                </button>

                {/* Infos techniques */}
                <div className="mt-4 space-y-2 border-t border-gray-100 pt-4">
                  <div className="flex justify-between text-xs">
                    <span className="text-gray-400">Type</span>
                    <span className={`font-medium ${
                      form.type === 'dynamic'
                        ? 'text-brand-600'
                        : 'text-gray-600'
                    }`}>
                      {form.type === 'dynamic' ? 'Dynamique' : 'Statique'}
                    </span>
                  </div>
                  <div className="flex justify-between text-xs">
                    <span className="text-gray-400">Format</span>
                    <span className="text-gray-600 font-medium">
                      {form.content_type.toUpperCase()}
                    </span>
                  </div>
                  <div className="flex justify-between text-xs">
                    <span className="text-gray-400">Coins</span>
                    <span className="text-gray-600 font-medium capitalize">
                      {form.corner_style}
                    </span>
                  </div>
                </div>

              </div>
            </div>

          </div>
        </form>
      </div>
    </div>
  )
}