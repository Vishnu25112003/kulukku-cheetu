import { useGLTF } from '@react-three/drei'
import { Suspense, type Ref } from 'react'
import { useStore } from '../../store'
import { CharacterModel } from './CharacterModel'
import { CharacterPlaceholder } from './CharacterPlaceholder'
import { CHARACTER_MODELS, type CharacterHandle } from './types'

/** Starts downloading the character model for the current quality level (shows the loading bar). */
export function preloadCharacter() {
  if (!CHARACTER_MODELS) return
  useGLTF.preload(
    useStore.getState().quality === 'low' ? CHARACTER_MODELS.low : CHARACTER_MODELS.high,
  )
}

/** The character. Must be rendered inside an R3F <Canvas>. */
export function Character({ ref }: { ref?: Ref<CharacterHandle> }) {
  const quality = useStore((s) => s.quality)
  if (!CHARACTER_MODELS) return <CharacterPlaceholder ref={ref} />
  const url = quality === 'low' ? CHARACTER_MODELS.low : CHARACTER_MODELS.high
  return (
    <Suspense fallback={null}>
      <CharacterModel key={url} url={url} ref={ref} />
    </Suspense>
  )
}
