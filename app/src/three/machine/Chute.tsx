import { CuboidCollider, RigidBody } from '@react-three/rapier'
import { BASE_Y } from './constants'

/**
 * Inside the base: a sensor under the globe's opening that reports which paper fell through,
 * a slope that carries it to the front, and the tray that catches it.
 */
export function Chute({ onPaper }: { onPaper: (paperId: string) => void }) {
  return (
    <>
      <RigidBody type="fixed" colliders={false}>
        <CuboidCollider
          sensor
          args={[0.6, 0.12, 0.6]}
          position={[0, BASE_Y - 0.4, 0]}
          onIntersectionEnter={({ other }) => {
            const id = other.rigidBodyObject?.userData?.paperId as string | undefined
            if (id) onPaper(id)
          }}
        />
        {/* tray floor and lips */}
        <CuboidCollider args={[0.45, 0.04, 0.25]} position={[0, 0.16, 1.35]} />
        <CuboidCollider args={[0.45, 0.12, 0.03]} position={[0, 0.3, 1.62]} />
        <CuboidCollider args={[0.03, 0.12, 0.25]} position={[-0.48, 0.3, 1.35]} />
        <CuboidCollider args={[0.03, 0.12, 0.25]} position={[0.48, 0.3, 1.35]} />
      </RigidBody>
      {/* slope, tilted so the front end is lower */}
      <RigidBody type="fixed" colliders={false} position={[0, 0.65, 0.35]} rotation={[0.5, 0, 0]}>
        <CuboidCollider args={[0.5, 0.03, 0.95]} friction={0.05} />
        <CuboidCollider args={[0.03, 0.2, 0.95]} position={[-0.52, 0.17, 0]} friction={0.05} />
        <CuboidCollider args={[0.03, 0.2, 0.95]} position={[0.52, 0.17, 0]} friction={0.05} />
      </RigidBody>
    </>
  )
}
