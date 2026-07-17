import { LanguageProvider } from '@/lib/i18n/LanguageContext'

export default function VisitsLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <LanguageProvider defaultLang="ne">
      {children}
    </LanguageProvider>
  )
}
