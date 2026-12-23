import { useFrame } from '@react-three/fiber'
import { useRef } from 'react'
import { useStore } from '../store'
import { NEXT_LOWER } from '../utils/quality'

const WARM_UP = 2 // seconds ignored after load or after a change
const WINDOW = 3 // seconds per measurement
const LOW_FPS = 28
const BAD_WINDOWS = 2 // consecutive slow windows before stepping down

/** Steps the quality down one level when the frame rate stays low. Render inside a <Canvas>. */
export function QualityWatcher() {
  const s = useRef({ warm: WARM_UP, time: 0, frames: 0, bad: 0 })
  useFrame((_, dt) => {
    if (document.hidden || dt > 0.5) return // background tab or a one-off hitch
    const w = s.current
    if (w.warm > 0) {
      w.warm -= dt
      return
    }
    w.time += dt
    w.frames++
    if (w.time < WINDOW) return
    w.bad = w.frames / w.time < LOW_FPS ? w.bad + 1 : 0
    w.time = 0
    w.frames = 0
    if (w.bad >= BAD_WINDOWS) {
      w.bad = 0
      w.warm = WARM_UP
      const { quality, setQuality } = useStore.getState()
      const next = NEXT_LOWER[quality]
      if (next) setQuality(next, true)
    }
  })
  return null
}
