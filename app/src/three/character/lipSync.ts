import { useEffect, type RefObject } from 'react'
import { getMouthLevel } from '../../audio/voice'
import type { CharacterHandle } from './types'

/** Drives the character's mouth from the voice manager while a screen is shown. */
export function useLipSync(character: RefObject<CharacterHandle | null>) {
  useEffect(() => {
    let frame = 0
    let mouth = 0
    const tick = () => {
      // smooth so the mouth doesn't jitter
      mouth += (getMouthLevel() - mouth) * 0.35
      character.current?.setMouthOpen(mouth)
      frame = requestAnimationFrame(tick)
    }
    frame = requestAnimationFrame(tick)
    return () => cancelAnimationFrame(frame)
  }, [character])
}
