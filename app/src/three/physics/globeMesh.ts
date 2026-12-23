import { SphereGeometry } from 'three'
import { HOLE_RADIUS } from '../machine/constants.ts'

/** Sphere triangle mesh (for the physics shell) with the bottom opening cut out. */
export function buildGlobeMesh(radius: number, segments: [number, number] = [32, 24]) {
  const g = new SphereGeometry(radius, segments[0], segments[1])
  const pos = g.attributes.position.array as Float32Array
  const idx = g.index!.array
  const kept: number[] = []
  for (let i = 0; i < idx.length; i += 3) {
    const a = idx[i] * 3
    const b = idx[i + 1] * 3
    const c = idx[i + 2] * 3
    const cy = (pos[a + 1] + pos[b + 1] + pos[c + 1]) / 3
    const cx = (pos[a] + pos[b] + pos[c]) / 3
    const cz = (pos[a + 2] + pos[b + 2] + pos[c + 2]) / 3
    if (cy < 0 && Math.hypot(cx, cz) < HOLE_RADIUS) continue
    kept.push(idx[i], idx[i + 1], idx[i + 2])
  }
  return { vertices: new Float32Array(pos), indices: new Uint32Array(kept) }
}
