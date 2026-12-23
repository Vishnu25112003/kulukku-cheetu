import { Canvas } from '@react-three/fiber'
import { useRef, useState } from 'react'
import { Character } from '../three/character/Character'
import { ANIMATIONS, type CharacterHandle } from '../three/character/types'

// Dev-only preview for the Phase 02 acceptance checks (open with ?character).
export function CharacterDebug() {
  const ref = useRef<CharacterHandle>(null)
  const [mouth, setMouth] = useState(0)
  return (
    <main className="screen" style={{ justifyContent: 'flex-start' }}>
      <Canvas style={{ width: '100%', flex: 1 }} camera={{ position: [0, 1.2, 4.5], fov: 40 }}>
        <ambientLight intensity={0.9} />
        <directionalLight position={[2, 3, 4]} />
        <Character ref={ref} />
      </Canvas>
      <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8, justifyContent: 'center' }}>
        {ANIMATIONS.map((a) => (
          <button key={a} onClick={() => ref.current?.play(a)}>
            {a}
          </button>
        ))}
      </div>
      <label>
        mouth {mouth.toFixed(2)}{' '}
        <input
          type="range"
          min={0}
          max={1}
          step={0.01}
          value={mouth}
          onChange={(e) => {
            setMouth(+e.target.value)
            ref.current?.setMouthOpen(+e.target.value)
          }}
        />
      </label>
    </main>
  )
}
