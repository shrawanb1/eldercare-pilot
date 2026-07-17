'use client'

import { useLanguage } from '@/lib/i18n/LanguageContext'

export default function LanguageToggle() {
  const { language, setLanguage } = useLanguage()

  return (
    <div className="flex bg-muted rounded-md p-1 border border-border shrink-0">
      <button
        onClick={() => setLanguage('ne')}
        className={`px-4 py-2 text-sm font-medium rounded-sm transition-colors ${
          language === 'ne'
            ? 'bg-background text-foreground shadow-sm'
            : 'text-muted-foreground hover:text-foreground'
        }`}
      >
        नेपाली
      </button>
      <button
        onClick={() => setLanguage('en')}
        className={`px-4 py-2 text-sm font-medium rounded-sm transition-colors ${
          language === 'en'
            ? 'bg-background text-foreground shadow-sm'
            : 'text-muted-foreground hover:text-foreground'
        }`}
      >
        English
      </button>
    </div>
  )
}
