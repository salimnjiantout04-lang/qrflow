'use client'
import { useState } from 'react'
import Link from 'next/link'
import { useAuth } from '@/hooks/useAuth'
import toast from 'react-hot-toast'
import type { Metadata } from 'next'

export default function LoginPage() {
  const { login, loading } = useAuth()

  const [email,    setEmail]    = useState('')
  const [password, setPassword] = useState('')
  const [showPass, setShowPass] = useState(false)

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    try {
      await login(email, password)
    } catch (err: any) {
      const msg = err?.response?.data?.message ?? 'Identifiants incorrects'
      toast.error(msg)
    }
  }

  return (
    <div className="bg-white rounded-2xl border border-gray-200 p-8 shadow-sm">

      {/* En-tête */}
      <h1 className="text-xl font-semibold text-gray-900 mb-1">
        Connexion
      </h1>
      <p className="text-sm text-gray-500 mb-6">
        Bon retour sur QRFlow 👋
      </p>

      {/* Formulaire */}
      <form onSubmit={handleSubmit} className="space-y-4">

        {/* Email */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">
            Email
          </label>
          <input
            type="email"
            required
            autoComplete="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="vous@exemple.com"
            className="w-full px-3 py-2.5 border border-gray-200 rounded-lg text-sm
                       focus:outline-none focus:ring-2 focus:ring-brand-500
                       focus:border-transparent placeholder:text-gray-400"
          />
        </div>

        {/* Mot de passe */}
        <div>
          <div className="flex items-center justify-between mb-1">
            <label className="block text-sm font-medium text-gray-700">
              Mot de passe
            </label>
            <button
              type="button"
              className="text-xs text-brand-500 hover:underline"
            >
              Mot de passe oublié ?
            </button>
          </div>
          <div className="relative">
            <input
              type={showPass ? 'text' : 'password'}
              required
              autoComplete="current-password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="••••••••"
              className="w-full px-3 py-2.5 border border-gray-200 rounded-lg text-sm
                         focus:outline-none focus:ring-2 focus:ring-brand-500
                         focus:border-transparent placeholder:text-gray-400 pr-10"
            />
            <button
              type="button"
              onClick={() => setShowPass(!showPass)}
              className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400
                         hover:text-gray-600 text-xs"
            >
              {showPass ? 'Masquer' : 'Voir'}
            </button>
          </div>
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
              Connexion...
            </span>
          ) : (
            'Se connecter'
          )}
        </button>

      </form>

      {/* Séparateur */}
      <div className="flex items-center gap-3 my-5">
        <div className="flex-1 h-px bg-gray-100" />
        <span className="text-xs text-gray-400">ou</span>
        <div className="flex-1 h-px bg-gray-100" />
      </div>

      {/* Lien inscription */}
      <p className="text-center text-sm text-gray-500">
        Pas encore de compte ?{' '}
        <Link
          href="/auth/register"
          className="text-brand-600 hover:underline font-medium"
        >
          S&apos;inscrire gratuitement
        </Link>
      </p>

    </div>
  )
}