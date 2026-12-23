import { useThree } from '@react-three/fiber'
import { useEffect, type RefObject } from 'react'
import { Box3, Vector3, type Object3D } from 'three'

export type CaptureFn = () => HTMLCanvasElement | null

/**
 * Lets the page grab a transparent cut-out picture of `target` as currently drawn.
 * The Canvas needs `gl={{ preserveDrawingBuffer: true }}`.
 */
export function CharacterSnapshot({
  target,
  captureRef,
}: {
  target: RefObject<Object3D | null>
  captureRef: RefObject<CaptureFn | null>
}) {
  const gl = useThree((s) => s.gl)
  const scene = useThree((s) => s.scene)
  const camera = useThree((s) => s.camera)

  useEffect(() => {
    captureRef.current = () => {
      const object = target.current
      if (!object) return null
      gl.render(scene, camera)
      const box = new Box3().setFromObject(object)
      const w = gl.domElement.width
      const h = gl.domElement.height
      const xs: number[] = []
      const ys: number[] = []
      for (const x of [box.min.x, box.max.x])
        for (const y of [box.min.y, box.max.y])
          for (const z of [box.min.z, box.max.z]) {
            const p = new Vector3(x, y, z).project(camera)
            xs.push((p.x * 0.5 + 0.5) * w)
            ys.push((1 - (p.y * 0.5 + 0.5)) * h)
          }
      const pad = 8
      const x0 = Math.max(0, Math.floor(Math.min(...xs) - pad))
      const y0 = Math.max(0, Math.floor(Math.min(...ys) - pad))
      const x1 = Math.min(w, Math.ceil(Math.max(...xs) + pad))
      const y1 = Math.min(h, Math.ceil(Math.max(...ys) + pad))
      const out = document.createElement('canvas')
      out.width = Math.max(1, x1 - x0)
      out.height = Math.max(1, y1 - y0)
      out
        .getContext('2d')!
        .drawImage(gl.domElement, x0, y0, x1 - x0, y1 - y0, 0, 0, out.width, out.height)
      return out
    }
    const ref = captureRef
    return () => {
      ref.current = null
    }
  }, [gl, scene, camera, target, captureRef])

  return null
}
