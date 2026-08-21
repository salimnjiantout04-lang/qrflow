import { redirect } from 'next/navigation'

// La racine redirige toujours vers le dashboard.
// Si l'utilisateur n'est pas connecté, le middleware
// le renverra vers /auth/login.
export default function Home() {
  redirect('/dashboard')
}