import i18next from 'i18next'
import { initReactI18next } from 'react-i18next'
import en from './locales/en.json'
import ta from './locales/ta.json'
import hi from './locales/hi.json'
import te from './locales/te.json'
import ml from './locales/ml.json'
import kn from './locales/kn.json'
import { loadLanguage } from './languages'

void i18next.use(initReactI18next).init({
  lng: loadLanguage() ?? 'en',
  fallbackLng: 'en',
  resources: {
    en: { translation: en },
    ta: { translation: ta },
    hi: { translation: hi },
    te: { translation: te },
    ml: { translation: ml },
    kn: { translation: kn },
  },
  interpolation: { escapeValue: false },
})

export default i18next
