import { useTranslation } from 'react-i18next'
import { useStore } from '../store'

const stroke = {
  fill: 'none',
  stroke: 'currentColor',
  strokeWidth: 1.8,
  strokeLinecap: 'round',
  strokeLinejoin: 'round',
} as const

/** Diagonal line drawn over an icon when its setting is off. */
const Slash = ({ on }: { on: boolean }) => (on ? null : <path d="M4 4l16 16" />)

const MusicIcon = ({ on }: { on: boolean }) => (
  <svg viewBox="0 0 24 24" aria-hidden {...stroke}>
    <path d="M9 18V6l10-2v12" />
    <circle cx="6.5" cy="18" r="2.5" />
    <circle cx="16.5" cy="16" r="2.5" />
    <Slash on={on} />
  </svg>
)

const SoundIcon = ({ on }: { on: boolean }) => (
  <svg viewBox="0 0 24 24" aria-hidden {...stroke}>
    <path d="M4 9.5h3.5L12 5.5v13l-4.5-4H4z" />
    {on ? <path d="M15.5 9a4 4 0 0 1 0 6M18 6.5a7.5 7.5 0 0 1 0 11" /> : <Slash on={false} />}
  </svg>
)

const TextIcon = () => (
  <svg viewBox="0 0 24 24" aria-hidden {...stroke}>
    <path d="M3 19l5-13 5 13M4.8 14.5h6.4M17.5 8v7M14 11.5h7" />
  </svg>
)

const GlobeIcon = () => (
  <svg viewBox="0 0 24 24" aria-hidden {...stroke}>
    <circle cx="12" cy="12" r="8.5" />
    <path d="M3.5 12h17M12 3.5c2.5 2.6 3.5 5.4 3.5 8.5s-1 5.9-3.5 8.5c-2.5-2.6-3.5-5.4-3.5-8.5s1-5.9 3.5-8.5z" />
  </svg>
)

export function SettingsBar() {
  const { t } = useTranslation()
  const settings = useStore((s) => s.settings)
  const setSettings = useStore((s) => s.setSettings)
  const setPhase = useStore((s) => s.setPhase)
  return (
    <div className="settings-bar">
      <button
        className={settings.music ? '' : 'off'}
        aria-label={t('settings.music')}
        aria-pressed={settings.music}
        onClick={() => setSettings({ music: !settings.music })}
      >
        <MusicIcon on={settings.music} />
      </button>
      <button
        className={settings.sfx ? '' : 'off'}
        aria-label={t('settings.sfx')}
        aria-pressed={settings.sfx}
        onClick={() => setSettings({ sfx: !settings.sfx })}
      >
        <SoundIcon on={settings.sfx} />
      </button>
      <button
        className={settings.largeText ? '' : 'off'}
        aria-label={t('settings.largeText')}
        aria-pressed={settings.largeText}
        onClick={() => setSettings({ largeText: !settings.largeText })}
      >
        <TextIcon />
      </button>
      <button aria-label={t('settings.language')} onClick={() => setPhase('language')}>
        <GlobeIcon />
      </button>
    </div>
  )
}
