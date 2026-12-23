import { useGLTF } from '@react-three/drei'
import { useMemo } from 'react'
import type { Mesh, Object3D } from 'three'

/** Built in Blender by machine-pipeline/build_machine.py. */
export const MACHINE_URL = '/models/machine.glb'

function prepared(node: Object3D | undefined, atOrigin: boolean) {
  if (!node) return null
  const copy = node.clone(true)
  if (atOrigin) copy.position.set(0, 0, 0)
  copy.traverse((o) => {
    const mesh = o as Mesh
    if (mesh.isMesh) {
      mesh.castShadow = true
      mesh.receiveShadow = true
    }
  })
  return copy
}

/** One copy of a named node from the machine model ("Base" or "Knob"), set up for shadows. */
export function useMachinePart(name: 'Base' | 'Knob') {
  const { scene } = useGLTF(MACHINE_URL)
  // the knob is drawn inside its own turning group, so its node goes to the group's origin
  return useMemo(() => prepared(scene.getObjectByName(name), name === 'Knob'), [scene, name])
}

useGLTF.preload(MACHINE_URL)
