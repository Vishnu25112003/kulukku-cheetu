import { useFrame } from '@react-three/fiber'
import { useImperativeHandle, useRef, type Ref } from 'react'
import { MathUtils, type Group, type Mesh } from 'three'
import type { AnimationName, CharacterHandle } from './types'

interface Pose {
  armR: number
  armL: number
  bounce: number
  speed: number
  tilt: number
  armWave: number
}

const POSES: Record<AnimationName, Pose> = {
  idle: { armR: 0.3, armL: -0.3, bounce: 0.03, speed: 2, tilt: 0.05, armWave: 0 },
  wave: { armR: 2.6, armL: -0.3, bounce: 0.03, speed: 2, tilt: 0.05, armWave: 0.4 },
  talk: { armR: 0.9, armL: -0.6, bounce: 0.04, speed: 4, tilt: 0.08, armWave: 0.25 },
  point: { armR: 1.5, armL: -0.3, bounce: 0.02, speed: 2, tilt: 0.1, armWave: 0 },
  excited: { armR: 2.8, armL: -2.8, bounce: 0.15, speed: 8, tilt: 0.1, armWave: 0.3 },
  think: { armR: 2.2, armL: -0.3, bounce: 0.01, speed: 1.5, tilt: 0.3, armWave: 0 },
  celebrate: { armR: 2.9, armL: -2.9, bounce: 0.2, speed: 6, tilt: 0.15, armWave: 0.4 },
}

export function CharacterPlaceholder({ ref }: { ref?: Ref<CharacterHandle> }) {
  const body = useRef<Group>(null)
  const head = useRef<Group>(null)
  const armR = useRef<Group>(null)
  const armL = useRef<Group>(null)
  const mouth = useRef<Mesh>(null)
  const current = useRef<AnimationName>('idle')
  const mouthOpen = useRef(0)

  useImperativeHandle(ref, () => ({
    play: (name) => {
      current.current = name
    },
    setMouthOpen: (value) => {
      mouthOpen.current = MathUtils.clamp(value, 0, 1)
    },
  }))

  useFrame(({ clock }, dt) => {
    const t = clock.elapsedTime
    const p = POSES[current.current]
    const k = 1 - Math.exp(-8 * dt)
    if (body.current)
      body.current.position.y = MathUtils.lerp(
        body.current.position.y,
        Math.abs(Math.sin(t * p.speed)) * p.bounce,
        k,
      )
    if (head.current)
      head.current.rotation.z = MathUtils.lerp(
        head.current.rotation.z,
        Math.sin(t * p.speed * 0.5) * p.tilt,
        k,
      )
    if (armR.current)
      armR.current.rotation.z = MathUtils.lerp(
        armR.current.rotation.z,
        p.armR + Math.sin(t * 10) * p.armWave,
        k,
      )
    if (armL.current)
      armL.current.rotation.z = MathUtils.lerp(
        armL.current.rotation.z,
        p.armL - Math.sin(t * 10) * p.armWave,
        k,
      )
    if (mouth.current) mouth.current.scale.y = 0.1 + mouthOpen.current * 0.9
  })

  return (
    <group ref={body}>
      <mesh position={[0, 0.9, 0]}>
        <capsuleGeometry args={[0.35, 0.6, 8, 16]} />
        <meshStandardMaterial color="#ff6b4a" />
      </mesh>
      {[-0.15, 0.15].map((x) => (
        <mesh key={x} position={[x, 0.2, 0]}>
          <capsuleGeometry args={[0.1, 0.4, 8, 12]} />
          <meshStandardMaterial color="#3a5bd9" />
        </mesh>
      ))}
      <group ref={armR} position={[0.4, 1.3, 0]}>
        <mesh position={[0, -0.3, 0]}>
          <capsuleGeometry args={[0.08, 0.4, 8, 12]} />
          <meshStandardMaterial color="#ffd8b0" />
        </mesh>
      </group>
      <group ref={armL} position={[-0.4, 1.3, 0]}>
        <mesh position={[0, -0.3, 0]}>
          <capsuleGeometry args={[0.08, 0.4, 8, 12]} />
          <meshStandardMaterial color="#ffd8b0" />
        </mesh>
      </group>
      <group ref={head} position={[0, 1.85, 0]}>
        <mesh>
          <sphereGeometry args={[0.38, 24, 24]} />
          <meshStandardMaterial color="#ffd8b0" />
        </mesh>
        {[-0.14, 0.14].map((x) => (
          <mesh key={x} position={[x, 0.08, 0.32]}>
            <sphereGeometry args={[0.05, 12, 12]} />
            <meshStandardMaterial color="#2b2118" />
          </mesh>
        ))}
        <mesh ref={mouth} position={[0, -0.14, 0.34]}>
          <sphereGeometry args={[0.09, 12, 12]} />
          <meshStandardMaterial color="#8a2a2a" />
        </mesh>
      </group>
    </group>
  )
}
