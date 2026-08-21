export default function AuthLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <div className="min-h-screen bg-gradient-to-br from-brand-50 to-white flex items-center justify-center p-4">
      <div className="w-full max-w-md">

        {/* Logo */}
        <div className="flex items-center gap-2 justify-center mb-8">
          <div className="w-10 h-10 bg-brand-500 rounded-xl flex items-center justify-center shadow-sm">
            <svg width="22" height="22" viewBox="0 0 18 18" fill="none">
              <rect x="2" y="2" width="6" height="6" rx="1" fill="white"/>
              <rect x="10" y="2" width="6" height="6" rx="1" fill="white"/>
              <rect x="2" y="10" width="6" height="6" rx="1" fill="white"/>
              <rect x="10" y="10" width="3" height="3" rx="0.5" fill="white"/>
              <rect x="13" y="13" width="3" height="3" rx="0.5" fill="white"/>
            </svg>
          </div>
          <span className="text-2xl font-semibold text-gray-900">
            QR<span className="text-brand-500">Flow</span>
          </span>
        </div>

        {/* Page auth (login ou register) */}
        {children}

        {/* Footer */}
        <p className="text-center text-xs text-gray-400 mt-6">
          © {new Date().getFullYear()} QRFlow. Tous droits réservés.
        </p>

      </div>
    </div>
  )
}