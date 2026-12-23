import { idbDelete, idbGet, idbSet } from '../utils/storage'
import { useStore } from './index'
import type { Paper } from './types'

const KEY = 'session'

interface Saved {
  papers: Paper[]
  /** Screen to resume on. */
  phase: 'write' | 'machine'
}

/** Restores saved papers (if any) and marks the store ready to show. */
export async function hydrate() {
  try {
    const saved = await idbGet<Saved>(KEY)
    if (saved && saved.papers.length > 0 && useStore.getState().language) {
      const inGlobe = saved.papers.filter((p) => p.inGlobe).length
      useStore.setState({
        papers: saved.papers,
        phase: saved.phase === 'machine' && inGlobe >= 2 ? 'machine' : 'write',
      })
    }
  } catch {
    // unreadable storage: start empty
  } finally {
    useStore.setState({ hydrated: true })
  }
}

/** Saves papers and the current screen whenever they change. */
export function startPersisting() {
  let resume: Saved['phase'] = 'write'
  let timer: ReturnType<typeof setTimeout> | undefined

  const save = () => {
    clearTimeout(timer)
    const { papers } = useStore.getState()
    void (
      papers.length === 0 ? idbDelete(KEY) : idbSet(KEY, { papers, phase: resume } satisfies Saved)
    ).catch(() => {})
  }

  useStore.subscribe((s, prev) => {
    if (!s.hydrated) return
    if (s.phase === 'machine' || s.phase === 'write') resume = s.phase // result resumes on the machine
    if (s.papers === prev.papers && s.phase === prev.phase) return
    clearTimeout(timer)
    timer = setTimeout(save, 300)
  })
  // don't lose the last change if the tab is closed right away
  addEventListener('pagehide', save)
  document.addEventListener('visibilitychange', () => {
    if (document.hidden) save()
  })
}
