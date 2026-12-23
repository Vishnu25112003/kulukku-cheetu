import { CuboidCollider, RigidBody, type RapierRigidBody } from '@react-three/rapier'
import { useState, type RefObject } from 'react'
import { PAPER_SIZE } from '../machine/constants'
import { PaperMesh } from './PaperMesh'

type Vec3 = [number, number, number]

/** A paper inside the globe, simulated by physics. Registers its body so the machine can stir it. */
export function PhysicsPaper({
  id,
  color,
  start,
  centerY,
  radius,
  bodiesRef,
  simple = false,
}: {
  id: string
  color: string
  start?: [number, number]
  centerY: number
  radius: number
  bodiesRef: RefObject<Map<string, RapierRigidBody>>
  /** Cheaper visuals, used when the globe is crowded. Collisions stay continuous so papers can't tunnel out. */
  simple?: boolean
}) {
  const [pos] = useState<Vec3>(() =>
    start
      ? [start[0], start[1], (Math.random() - 0.5) * 0.3]
      : [(Math.random() - 0.5) * radius * 0.6, centerY + radius * 0.3, (Math.random() - 0.5) * 0.4],
  )
  const [rot] = useState<Vec3>(() => [Math.random() * 3, Math.random() * 3, Math.random() * 3])
  return (
    <RigidBody
      ref={(body) => {
        if (body) bodiesRef.current.set(id, body)
        else bodiesRef.current.delete(id)
      }}
      userData={{ paperId: id }}
      position={pos}
      rotation={rot}
      colliders={false}
      ccd
      linearDamping={0.1}
      angularDamping={0.2}
    >
      <CuboidCollider
        args={[PAPER_SIZE[0] / 2, PAPER_SIZE[1] / 2, PAPER_SIZE[2] / 2]}
        friction={0.6}
        restitution={0.2}
      />
      <PaperMesh color={color} simple={simple} />
    </RigidBody>
  )
}
