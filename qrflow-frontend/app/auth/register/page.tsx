'use client'
import { useState } from 'react'
import Link from 'next/link'
import { useAuth } from '@/hooks/useAuth'
import toast from 'react-hot-toast'

interface FormData {
  name:                  string
  email:                 string
  password:              string
  password_confirmation: string
}

export default function RegisterPage() {
  const { register, loading } = useAuth()

  const [form, setForm] = useState<FormData>({
    name:                  '',
    email:                 '',
    password:              '',
    password_confirmation: '',
  })

  const [showPass, setShowPass] = useState(false)

  const set = (key: keyof FormData) =>
    (e: React.ChangeEvent<HTMLInputElement>) =>
      setForm((f) => ({ ...f, [key]: e.target.value }))

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()

    if (form.password !== form.password_confirmation) {
      toast.error('Les mots de passe ne correspondent pas')
      return
    }

    if (form.password.length < 8) {
      toast.error('Le mot de passe doit contenir au moins 8 caractères')
      return
    }

    try {
      await register(
        form.name,
        form.email,
        form.password,
        form.password_confirmation
      )
    } catch (err: any) {
      const errors = err?.response?.data?.errors
      if (errors) {
        // Affiche chaque erreur de validation Laravel
        Object.values(errors)
          .flat()
          .forEach((msg: any) => toast.error(msg))
      } else {
        toast.error(
          err?.response?.data?.message ?? "Erreur lors de l'inscription"
        )
      }
    }
  }

  const fields = [
    {
      key:         'name' as keyof FormData,
      label:       'Nom complet',
      type:        'text',
      placeholder: 'Jean Dupont',
      autoComplete:'name',
    },
    {
      key:         'email' as keyof FormData,
      label:       'Email',
      type:        'email',
      placeholder: 'vous@exemple.com',
      autoComplete:'email',
    },
  ]

  return (
    <div className="bg-white rounded-2xl border border-gray-200 p-8 shadow-sm">

      {/* En-tête */}
      <h1 className="text-xl font-semibold text-gray-900 mb-1">
        Créer un compte
      </h1>
      <p className="text-sm text-gray-500 mb-6">
        Commencez gratuitement — pas de carte bancaire requise.
      </p>

      <form onSubmit={handleSubmit} className="space-y-4">

        {/* Champs texte / email */}
        {fields.map(({ key, label, type, placeholder, autoComplete }) => (
          <div key={key}>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              {label}
            </label>
            <input
              type={type}
              required
              autoComplete={autoComplete}
              value={form[key]}
              onChange={set(key)}
              placeholder={placeholder}
              className="w-full px-3 py-2.5 border border-gray-200 rounded-lg text-sm
                         focus:outline-none focus:ring-2 focus:ring-brand-500
                         focus:border-transparent placeholder:text-gray-400"
            />
          </div>
        ))}

        {/* Mot de passe */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">
            Mot de passe
          </label>
          <div className="relative">
            <input
              type={showPass ? 'text' : 'password'}
              required
              autoComplete="new-password"
              value={form.password}
              onChange={set('password')}
              placeholder="8 caractères minimum"
              className="w-full px-3 py-2.5 border border-gray-200 rounded-lg text-sm
                         focus:outline-none focus:ring-2 focus:ring-brand-500
                         focus:border-transparent placeholder:text-gray-400 pr-10"
            />
            <button
              type="button"
              onClick={() => setShowPass(!showPass)}
              className="absolute right-3 top-1/2 -translate-y-1/2
                         text-gray-400 hover:text-gray-600 text-xs"
            >
              {showPass ? 'Masquer' : 'Voir'}
            </button>
          </div>
        </div>

        {/* Confirmation mot de passe */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">
            Confirmer le mot de passe
          </label>
          <input
            type={showPass ? 'text' : 'password'}
            required
            autoComplete="new-password"
            value={form.password_confirmation}
            onChange={set('password_confirmation')}
            placeholder="••••••••"
            className="w-full px-3 py-2.5 border border-gray-200 rounded-lg text-sm
                       focus:outline-none focus:ring-2 focus:ring-brand-500
                       focus:border-transparent placeholder:text-gray-400"
          />
        </div>

        {/* Bouton submit */}
        <button
          type="submit"
          disabled={loading}
          className="w-full py-2.5 bg-brand-500 hover:bg-brand-600 text-white
                     rounded-lg text-sm font-medium transition-colors
                     disabled:opacity-60 disabled:cursor-not-allowed"
        >
          {loading ? (
            <span className="flex items-center justify-center gap-2">
              <svg className="animate-spin h-4 w-4" viewBox="0 0 24 24" fill="none">
                <circle className="opacity-25" cx="12" cy="12" r="10"
                  stroke="currentColor" strokeWidth="4"/>
                <path className="opacity-75" fill="currentColor"
                  d="M4 12a8 8 0 018-8v8H4z"/>
              </svg>
              Création du compte...
            </span>
          ) : (
            'Créer mon compte'
          )}
        </button>

        {/* CGU */}
        <p className="text-xs text-gray-400 text-center">
          En créant un compte, vous acceptez nos{' '}
          <span className="text-brand-500 cursor-pointer hover:underline">
            conditions d&apos;utilisation
          </span>
          .
        </p>

      </form>

      {/* Lien connexion */}
      <div className="flex items-center gap-3 my-5">
        <div className="flex-1 h-px bg-gray-100" />
        <span className="text-xs text-gray-400">déjà inscrit ?</span>
        <div className="flex-1 h-px bg-gray-100" />
      </div>

      <p className="text-center text-sm text-gray-500">
        <Link
          href="/auth/login"
          className="text-brand-600 hover:underline font-medium"
        >
          Se connecter
        </Link>
      </p>

    </div>
  )
}