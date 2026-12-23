import { useCallback, useRef } from 'react'
import type { AnimationName, CharacterHandle } from './types'

/**
 * Ref to a <Character> plus a stable callback to pass as its `ref`. The callback must be stable:
 * an inline one is re-run on every render and would restart `initial` each time.
 */
export function useCharacterRef(initial: AnimationName) {
  const character = useRef<CharacterHandle | null>(null)
  const attach = useCallback(
    (handle: CharacterHandle | null) => {
      character.current = handle
      handle?.play(initial)
    },
    [initial],
  )
  return [character, attach] as const
}
