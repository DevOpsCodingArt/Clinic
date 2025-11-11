import "./globals.css"
import { AuthProvider } from '@/lib/AuthContext'
import { ToastProvider } from '@/shared/components/ui'

export const metadata = {
  title: "Clinical MS - Management System",
  description: "Modern clinical management system for healthcare facilities",
}

export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <body className="antialiased">
        <AuthProvider>
          <ToastProvider>
            {children}
          </ToastProvider>
        </AuthProvider>
      </body>
    </html>
  )
}
