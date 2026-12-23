import { useFrame, type ThreeEvent } from '@react-three/fiber'
import { useRef } from 'react'
import { Plane, Vector3, type Group } from 'three'
import { PaperMesh } from './PaperMesh'

// Waiting papers float in front of the counter's edge (the counter hides anything behind it that
// is lower than its top), and are dragged on this plane.
const SHELF_Z = 2.3
const DRAG_PLANE = new Plane(new Vector3(0, 0, 1), -SHELF_Z)
const hit = new Vector3()
const SCALE = 1.4

/**
 * Factor that maps a point on the z = 0 plane to the shelf plane along the camera ray (and back
 * with its inverse), so the layout and drop test can keep working in the machine's own plane.
 */
const shelfFactor = (cameraZ: number) => Math.max(0.1, (cameraZ - SHELF_Z) / cameraZ)

/** A folded paper waiting on the shelf. Drag it; `onDrop` decides whether it went into the globe. */
export function WaitingPaper({
  color,
  homeX,
  homeY,
  onDrop,
}: {
  color: string
  /** Shelf slot, given in the machine's plane (z = 0). */
  homeX: number
  homeY: number
  /** Gets the release point projected back onto the machine's plane. */
  onDrop: (position: Vector3) => boolean
}) {
  const group = useRef<Group>(null)
  const dragging = useRef(false)
  const target = useRef(new Vector3())
  const placed = useRef(false)

  useFrame(({ camera }, dt) => {
    const g = group.current
    if (!g) return
    const k = shelfFactor(camera.position.z)
    if (!dragging.current) {
      target.current.set(
        camera.position.x + (homeX - camera.position.x) * k,
        camera.position.y + (homeY - camera.position.y) * k,
        SHELF_Z,
      )
    }
    g.scale.setScalar(SCALE * k)
    if (!placed.current) {
      g.position.copy(target.current)
      placed.current = true
    }
    g.position.lerp(target.current, 1 - Math.exp(-(dragging.current ? 30 : 10) * dt))
  })

  const down = (e: ThreeEvent<PointerEvent>) => {
    e.stopPropagation()
    ;(e.target as Element).setPointerCapture(e.pointerId)
    dragging.current = true
  }
  const move = (e: ThreeEvent<PointerEvent>) => {
    if (dragging.current && e.ray.intersectPlane(DRAG_PLANE, hit)) target.current.copy(hit)
  }
  const up = (e: ThreeEvent<PointerEvent>) => {
    if (!dragging.current) return
    dragging.current = false
    ;(e.target as Element).releasePointerCapture(e.pointerId)
    // same spot on screen, pushed back to the globe's plane
    const cam = e.camera.position
    const k = shelfFactor(cam.z)
    const onMachinePlane = new Vector3(
      cam.x + (target.current.x - cam.x) / k,
      cam.y + (target.current.y - cam.y) / k,
      0,
    )
    // if it went into the globe this paper unmounts; otherwise useFrame sends it back to the shelf
    onDrop(onMachinePlane)
  }

  return (
    <group
      ref={group}
      onPointerDown={down}
      onPointerMove={move}
      onPointerUp={up}
      onPointerCancel={up}
    >
      <PaperMesh color={color} />
    </group>
  )
}
