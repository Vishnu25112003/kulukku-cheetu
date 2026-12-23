import { useThree } from '@react-three/fiber'
import { useLayoutEffect } from 'react'

/**
 * Points the canvas camera at a spot on the character. react-three-fiber aims new cameras at the
 * origin, which is the character's feet, so without this the head ends up off the top of the view.
 */
export function AimCamera({ y }: { y: number }) {
  const camera = useThree((s) => s.camera)
  useLayoutEffect(() => {
    camera.lookAt(0, y, 0)
    camera.updateMatrixWorld()
  }, [camera, y])
  return null
}
