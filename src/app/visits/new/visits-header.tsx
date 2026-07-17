'use client'

import { useLanguage } from '@/lib/i18n/LanguageContext'
import LanguageToggle from '@/components/LanguageToggle'

import { logout } from '@/app/actions/auth'

export default function VisitsHeader() {
  const { t } = useLanguage()

  return (
    <header className="bg-card shadow-sm border-b border-border mb-4">
      <div className="max-w-md mx-auto px-4 py-4 flex flex-col gap-3 sm:flex-row sm:justify-between sm:items-center">
        <h1 className="text-lg font-bold text-primary">{t('header.logVisit')}</h1>
        <div className="flex flex-wrap items-center justify-between sm:justify-end gap-4">
          <LanguageToggle />
          <form action={logout} className="inline m-0 p-0">
            <button
              type="submit"
              className="text-sm font-medium text-muted-foreground hover:text-foreground"
            >
              {t('header.logout')}
            </button>
          </form>
        </div>
      </div>
    </header>
  )
}
