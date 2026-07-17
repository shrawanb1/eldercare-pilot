'use client'

import React, { createContext, useContext, useState, useEffect, ReactNode } from 'react'
import en from './en.json'
import ne from './ne.json'

const dictionaries = {
  en,
  ne,
}

export type Language = 'en' | 'ne'

interface LanguageContextType {
  language: Language
  setLanguage: (lang: Language) => void
  t: (key: keyof typeof en) => string
}

const LanguageContext = createContext<LanguageContextType | undefined>(undefined)

export function LanguageProvider({ children, defaultLang = 'ne' }: { children: ReactNode, defaultLang?: Language }) {
  const [language, setLanguageState] = useState<Language>(defaultLang)

  useEffect(() => {
    // Initialize from local storage if available
    const saved = localStorage.getItem('eldercare_lang') as Language
    if (saved && (saved === 'en' || saved === 'ne')) {
      setLanguageState(saved)
    }
  }, [])

  const setLanguage = (lang: Language) => {
    setLanguageState(lang)
    localStorage.setItem('eldercare_lang', lang)
  }

  const t = (key: keyof typeof en) => {
    const dict = dictionaries[language]
    return dict[key] || en[key] || key
  }

  return (
    <LanguageContext.Provider value={{ language, setLanguage, t }}>
      {children}
    </LanguageContext.Provider>
  )
}

export function useLanguage() {
  const context = useContext(LanguageContext)
  if (context === undefined) {
    throw new Error('useLanguage must be used within a LanguageProvider')
  }
  return context
}
