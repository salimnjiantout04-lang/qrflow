import axios from 'axios'

const api = axios.create({
  baseURL: process.env.NEXT_PUBLIC_API_URL, // http://localhost:8000
  withCredentials: true,  // indispensable pour Laravel Sanctum (cookies CSRF)
  headers: {
    'Content-Type': 'application/json',
    'Accept':       'application/json',
  },
})

// ── Intercepteur requête ──────────────────────────────────
// Ajoute le token Bearer si présent dans localStorage
api.interceptors.request.use((config) => {
  if (typeof window !== 'undefined') {
    const token = localStorage.getItem('auth_token')
    if (token) {
      config.headers.Authorization = `Bearer ${token}`
    }
  }
  return config
})

// ── Intercepteur réponse ──────────────────────────────────
// Redirige vers /auth/login si le serveur retourne 401
api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      if (typeof window !== 'undefined') {
        localStorage.removeItem('auth_token')
        window.location.href = '/auth/login'
      }
    }
    return Promise.reject(error)
  }
)

export default api