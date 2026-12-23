import { useTranslation } from 'react-i18next'
import { LANGUAGES } from '../i18n/languages'
import { useStore } from '../store'

export function LanguageScreen() {
  const { t } = useTranslation()
  const setLanguage = useStore((s) => s.setLanguage)
  const setPhase = useStore((s) => s.setPhase)
  return (
    <main className="screen">
      <h1>{t('language.title')}</h1>
      <div className="lang-grid">
        {LANGUAGES.map(({ code, label }) => (
          <button
            key={code}
            lang={code}
            onClick={() => {
              setLanguage(code)
              setPhase('landing')
            }}
          >
            {label}
          </button>
        ))}
      </div>
    </main>
  )
}
