import { useEffect } from 'react'
import { useStore } from '../store'
import { LanguageScreen } from '../screens/LanguageScreen'
import { LandingScreen } from '../screens/LandingScreen'
import { WriteScreen } from '../screens/WriteScreen'
import { MachineScreen } from '../screens/MachineScreen'
import { ResultScreen } from '../screens/ResultScreen'
import { LoadingOverlay } from '../ui/LoadingOverlay'
import { SettingsBar } from '../ui/SettingsBar'
import { CharacterDebug } from '../screens/CharacterDebug'

const SCREENS = {
  language: LanguageScreen,
  landing: LandingScreen,
  write: WriteScreen,
  machine: MachineScreen,
  result: ResultScreen,
}

export default function App() {
  const phase = useStore((s) => s.phase)
  const hydrated = useStore((s) => s.hydrated)
  const language = useStore((s) => s.language)
  const largeText = useStore((s) => s.settings.largeText)

  // screen readers pick their voice from the page language
  useEffect(() => {
    document.documentElement.lang = language ?? 'en'
  }, [language])
  useEffect(() => {
    document.documentElement.classList.toggle('large-text', largeText)
  }, [largeText])
  const Screen = SCREENS[phase]
  if (!hydrated) return null
  if (import.meta.env.DEV && location.search.includes('character')) return <CharacterDebug />
  return (
    <>
      <Screen />
      {phase !== 'language' && <SettingsBar />}
      <LoadingOverlay />
    </>
  )
}
