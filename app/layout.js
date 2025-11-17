import "./globals.css";
import { AuthProvider } from "@/lib/AuthContext";
import { ToastProvider } from "@/shared/components/ui";
import { ErrorBoundary } from "@/shared/components/ErrorBoundary";
import { ClinicSettingsProvider } from "@/lib/ClinicSettingsContext";
import DynamicFavicon from "@/shared/components/DynamicFavicon";

export const metadata = {
  title: "Clinical MS - Management System",
  description: "Modern clinical management system for healthcare facilities",
};

export default function RootLayout({ children }) {
  return (
    <html lang="en" data-scroll-behavior="smooth">
      <body className="antialiased">
        <ErrorBoundary>
          <AuthProvider>
            <ToastProvider>
              <ClinicSettingsProvider>
                <DynamicFavicon />
                {children}
              </ClinicSettingsProvider>
            </ToastProvider>
          </AuthProvider>
        </ErrorBoundary>
      </body>
    </html>
  );
}
