import { create } from 'zustand'
import type { Language, Paper, Phase, Quality, SpinStatus } from './types'
import i18next from '../i18n'
import { loadLanguage, saveLanguage } from '../i18n/languages'
import { detectQuality, loadQuality, saveQuality } from '../utils/quality'
import { newId } from '../utils/id'
import { loadSettings, saveSettings, type SoundSettings } from '../utils/settingsStorage'

interface AppState {
  /** False until saved papers have been read from the device. */
  hydrated: boolean
  language: Language | null
  papers: Paper[]
  phase: Phase
  settings: SoundSettings
  quality: Quality
  spin: SpinStatus
  resultId: string | null
  spinRequests: number
  setLanguage: (language: Language) => void
  addPaper: (paper: Omit<Paper, 'id' | 'createdAt' | 'inGlobe'>) => void
  updatePaper: (id: string, patch: Partial<Omit<Paper, 'id'>>) => void
  removePaper: (id: string) => void
  setInGlobe: (id: string, inGlobe: boolean) => void
  clearPapers: () => void
  setPhase: (phase: Phase) => void
  setSettings: (patch: Partial<AppState['settings']>) => void
  /** `remember` keeps the level on the device (used when the frame rate forced a step down). */
  setQuality: (quality: Quality, remember?: boolean) => void
  setSpin: (spin: SpinStatus) => void
  setResult: (id: string) => void
  resetSpin: () => void
  /** Asks the machine to run one automatic spin (tap on knob or phone shake). */
  requestSpin: () => void
}

const savedLanguage = loadLanguage()

export const useStore = create<AppState>((set) => ({
  hydrated: false,
  language: savedLanguage,
  papers: [],
  phase: savedLanguage ? 'landing' : 'language',
  settings: loadSettings(),
  quality: loadQuality() ?? detectQuality(),
  spin: 'idle',
  resultId: null,
  spinRequests: 0,
  setLanguage: (language) => {
    saveLanguage(language)
    void i18next.changeLanguage(language)
    set({ language })
  },
  addPaper: (paper) =>
    set((s) => ({
      papers: [
        ...s.papers,
        { ...paper, id: newId(), createdAt: Date.now(), inGlobe: false },
      ],
    })),
  updatePaper: (id, patch) =>
    set((s) => ({
      papers: s.papers.map((p) => (p.id === id ? { ...p, ...patch, inGlobe: false } : p)),
    })),
  removePaper: (id) => set((s) => ({ papers: s.papers.filter((p) => p.id !== id) })),
  setInGlobe: (id, inGlobe) =>
    set((s) => ({ papers: s.papers.map((p) => (p.id === id ? { ...p, inGlobe } : p)) })),
  clearPapers: () => set({ papers: [] }),
  setPhase: (phase) => set({ phase }),
  setSettings: (patch) =>
    set((s) => {
      const settings = { ...s.settings, ...patch }
      saveSettings(settings)
      return { settings }
    }),
  setQuality: (quality, remember) => {
    if (remember) saveQuality(quality)
    set({ quality })
  },
  setSpin: (spin) => set({ spin }),
  setResult: (id) => set({ resultId: id, spin: 'done' }),
  resetSpin: () => set({ spin: 'idle', resultId: null }),
  requestSpin: () => set((s) => ({ spinRequests: s.spinRequests + 1 })),
}))
