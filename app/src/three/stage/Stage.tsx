import { ContactShadows, Environment, Lightformer, useTexture } from '@react-three/drei'
import { RepeatWrapping, SRGBColorSpace } from 'three'
import { useQuality } from '../useQuality'

const WOOD_URL = '/textures/counter-wood.jpg'

/**
 * Shared photo-style lighting: a studio environment made of soft light panels (no HDRI download,
 * so it works offline), a warm key light that casts shadows and a cool rim light from behind.
 * The page behind the transparent canvas is the shop wall (CSS), so only lights and surfaces live here.
 */
export function StageLights({ shadowSize = 6 }: { shadowSize?: number }) {
  const { quality } = useQuality()
  const shadows = quality !== 'low'
  return (
    <>
      <Environment
        resolution={quality === 'high' ? 256 : 128}
        frames={1}
        environmentIntensity={0.9}
      >
        {/* big warm softbox overhead, like the shop lamp */}
        <Lightformer
          form="rect"
          intensity={2.2}
          color="#fff1dc"
          position={[0, 6, 2]}
          rotation-x={Math.PI / 2}
          scale={[8, 4, 1]}
        />
        {/* tall strips left and right: these draw the long highlights on chrome and glass */}
        <Lightformer
          form="rect"
          intensity={3}
          color="#ffffff"
          position={[-5, 2, 2]}
          rotation-y={Math.PI / 2}
          scale={[1.2, 6, 1]}
        />
        <Lightformer
          form="rect"
          intensity={1.6}
          color="#dbe9ff"
          position={[5, 2, 1]}
          rotation-y={-Math.PI / 2}
          scale={[1.2, 6, 1]}
        />
        {/* the bottle-green wall bouncing a little colour back */}
        <Lightformer
          form="rect"
          intensity={0.35}
          color="#2f6a5c"
          position={[0, 2, -6]}
          scale={[14, 6, 1]}
        />
      </Environment>
      <hemisphereLight args={['#fff4e2', '#3b2418', 0.35]} />
      <directionalLight
        position={[3.5, 7, 5]}
        intensity={2.2}
        color="#fff0da"
        castShadow={shadows}
        shadow-mapSize={quality === 'high' ? [2048, 2048] : [1024, 1024]}
        shadow-bias={-0.0004}
        shadow-normalBias={0.02}
        shadow-camera-left={-shadowSize}
        shadow-camera-right={shadowSize}
        shadow-camera-top={shadowSize}
        shadow-camera-bottom={-shadowSize}
        shadow-camera-near={1}
        shadow-camera-far={25}
      />
      {/* cool rim from behind, separates the subject from the dark wall */}
      <directionalLight position={[-4, 4, -6]} intensity={1.4} color="#bcd6ff" />
    </>
  )
}

/** Varnished wooden counter: top surface at y = `y`, front edge at z = `front`. */
export function Counter({ y = 0, front = 1.85 }: { y?: number; front?: number }) {
  const wood = useTexture(WOOD_URL, (t) => {
    t.colorSpace = SRGBColorSpace
    t.wrapS = t.wrapT = RepeatWrapping
    t.repeat.set(3, 1.5)
    t.anisotropy = 8
  })
  const depth = 9
  return (
    <group position={[0, y, 0]}>
      <mesh position={[0, -1.5, front - depth / 2]} receiveShadow>
        <boxGeometry args={[30, 3, depth]} />
        <meshPhysicalMaterial
          map={wood}
          roughness={0.6}
          clearcoat={0.2}
          clearcoatRoughness={0.45}
        />
      </mesh>
      {/* darker edge strip along the front lip */}
      <mesh position={[0, -0.03, front + 0.005]}>
        <boxGeometry args={[30, 0.06, 0.01]} />
        <meshStandardMaterial color="#2a160b" roughness={0.6} />
      </mesh>
    </group>
  )
}

/** Soft contact shadow on the surface under a standing subject. */
export function GroundShadow({
  y = 0,
  scale = 4,
  opacity = 0.55,
}: {
  y?: number
  scale?: number
  opacity?: number
}) {
  const { quality } = useQuality()
  if (quality === 'low') return null
  return (
    <ContactShadows
      position={[0, y + 0.002, 0]}
      scale={scale}
      opacity={opacity}
      blur={2.4}
      far={2.5}
      resolution={quality === 'high' ? 512 : 256}
      color="#1a0d05"
    />
  )
}

useTexture.preload(WOOD_URL)
