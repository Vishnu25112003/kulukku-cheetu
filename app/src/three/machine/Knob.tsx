import { useFrame, type ThreeEvent } from '@react-three/fiber'
import { useRef, type RefObject } from 'react'
import { Plane, Vector3, type Group } from 'three'
import { useMachinePart } from './machineModel'

export interface KnobState {
  /** Current rotation in radians. */
  angle: number
  /** Radians still to turn automatically (tap / shake). */
  auto: number
  /** Stirring strength 0..1, decays every frame. */
  power: number
  /** Radians turned since this spin began. */
  turns: number
  /** Angle at the last click sound. */
  lastTick: number
}

const KNOB_X = 0
const KNOB_Y = 0.78
const KNOB_Z = 1.1
const KNOB_PLANE = new Plane(new Vector3(0, 0, 1), -KNOB_Z)
const hit = new Vector3()
const TAP_MAX_MOVE = 0.15 // radians
const TAP_MAX_MS = 500

const wrap = (a: number) => Math.atan2(Math.sin(a), Math.cos(a))

/** Knob on the front of the base: drag it round, or tap it for one automatic turn. */
export function Knob({
  knobRef,
  onBegin,
  onTap,
  onRelease,
}: {
  knobRef: RefObject<KnobState>
  /** Called when a drag becomes a real turn. Returns false if a spin can't start. */
  onBegin: () => boolean
  onTap: () => void
  onRelease: () => void
}) {
  const group = useRef<Group>(null)
  const knob = useMachinePart('Knob')
  const drag = useRef({ active: false, begun: false, last: 0, moved: 0, t0: 0, tLast: 0 })

  useFrame(() => {
    if (group.current) group.current.rotation.z = knobRef.current.angle
  })

  const angleAt = (e: ThreeEvent<PointerEvent>) =>
    e.ray.intersectPlane(KNOB_PLANE, hit) ? Math.atan2(hit.y - KNOB_Y, hit.x - KNOB_X) : null

  const down = (e: ThreeEvent<PointerEvent>) => {
    e.stopPropagation()
    ;(e.target as Element).setPointerCapture(e.pointerId)
    const a = angleAt(e)
    if (a === null) return
    drag.current = {
      active: true,
      begun: false,
      last: a,
      moved: 0,
      t0: e.timeStamp,
      tLast: e.timeStamp,
    }
  }

  const move = (e: ThreeEvent<PointerEvent>) => {
    const d = drag.current
    if (!d.active) return
    const a = angleAt(e)
    if (a === null) return
    const delta = wrap(a - d.last)
    const dt = Math.max(0.008, (e.timeStamp - d.tLast) / 1000)
    d.last = a
    d.tLast = e.timeStamp
    d.moved += Math.abs(delta)
    if (!d.begun) {
      if (d.moved < TAP_MAX_MOVE) return
      d.begun = onBegin()
      if (!d.begun) return
    }
    const k = knobRef.current
    k.angle += delta
    k.turns += Math.abs(delta)
    k.power = Math.max(k.power, Math.min(1, Math.abs(delta) / dt / 10))
  }

  const up = (e: ThreeEvent<PointerEvent>) => {
    const d = drag.current
    if (!d.active) return
    d.active = false
    ;(e.target as Element).releasePointerCapture(e.pointerId)
    if (d.moved < TAP_MAX_MOVE && e.timeStamp - d.t0 < TAP_MAX_MS) onTap()
    else if (d.begun) onRelease()
  }

  return (
    <group position={[KNOB_X, KNOB_Y, KNOB_Z]}>
      <group ref={group}>{knob && <primitive object={knob} />}</group>
      {/* larger invisible touch target */}
      <mesh
        position={[0, 0, 0.12]}
        rotation={[Math.PI / 2, 0, 0]}
        onPointerDown={down}
        onPointerMove={move}
        onPointerUp={up}
        onPointerCancel={up}
      >
        <cylinderGeometry args={[0.55, 0.55, 0.1, 24]} />
        <meshBasicMaterial transparent opacity={0} depthWrite={false} />
      </mesh>
    </group>
  )
}
