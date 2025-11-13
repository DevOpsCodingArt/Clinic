import "./globals.css"
import { AuthProvider } from '@/lib/AuthContext'
import { ToastProvider } from '@/shared/components/ui'
import QueryProvider from '@/lib/QueryProvider'

export const metadata = {
  title: "Clinical MS - Management System",
  description: "Modern clinical management system for healthcare facilities",
}

export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <body className="antialiased">
        <QueryProvider>
          <AuthProvider>
            <ToastProvider>
              {children}
            </ToastProvider>
          </AuthProvider>
        </QueryProvider>
      </body>
    </html>
  )
}
