import type { Metadata } from 'next'
import { Inter } from 'next/font/google'
import { Toaster } from 'react-hot-toast'
import './globals.css'

const inter = Inter({ subsets: ['latin'] })

export const metadata: Metadata = {
  title: {
    default:  'QRFlow — Gérez vos QR codes',
    template: '%s | QRFlow',
  },
  description:
    'Plateforme SaaS de génération et gestion de QR codes dynamiques avec analytics.',
  icons: {
    icon: '/favicon.ico',
  },
}

export default function RootLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <html lang="fr">
      <body className={inter.className}>

        {children}

        {/* Notifications toast globales */}
        <Toaster
          position="top-right"
          gutter={8}
          toastOptions={{
            duration: 4000,
            style: {
              borderRadius: '10px',
              fontSize:     '14px',
              padding:      '10px 16px',
            },
            success: {
              iconTheme: {
                primary: '#1D9E75',
                secondary: '#fff',
              },
            },
            error: {
              iconTheme: {
                primary: '#ef4444',
                secondary: '#fff',
              },
            },
          }}
        />

      </body>
    </html>
  )
}