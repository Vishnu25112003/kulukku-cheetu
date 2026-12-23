const KEY = 'chitpick.settings'

export interface SoundSettings {
  music: boolean
  sfx: boolean
  /** Bigger text across the app (accessibility). */
  largeText: boolean
}

export function loadSettings(): SoundSettings {
  try {
    const raw = JSON.parse(localStorage.getItem(KEY) ?? '{}') as Partial<SoundSettings>
    return { music: raw.music ?? true, sfx: raw.sfx ?? true, largeText: raw.largeText ?? false }
  } catch {
    return { music: true, sfx: true, largeText: false }
  }
}

export function saveSettings(settings: SoundSettings) {
  try {
    localStorage.setItem(KEY, JSON.stringify(settings))
  } catch {
    // storage unavailable; settings just won't persist
  }
}
