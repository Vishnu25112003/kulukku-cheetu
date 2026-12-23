import { useAnimations, useGLTF } from '@react-three/drei'
import { useFrame } from '@react-three/fiber'
import { useEffect, useImperativeHandle, useRef, type Ref } from 'react'
import { MathUtils, type Bone, type Group, type Mesh } from 'three'
import type { AnimationName, CharacterHandle } from './types'

const MOUTH_MORPH = /mouth.?open|jaw.?open/i
const JAW_BONE = /jaw/i

/**
 * Whole-body motion layered on top of the clips. The model's clips cover arms and idle sway; this
 * adds the hop, lean, turn and spin that make the same clip read as excited, thinking or celebrating.
 */
interface BodyPose {
  /** hop height */
  bounce: number
  /** hops/sways per second (radians) */
  speed: number
  /** side-to-side lean */
  sway: number
  /** forward lean */
  lean: number
  /** turn towards the right of the screen */
  turn: number
  /** full spins per second */
  spin: number
}

const BODY_POSES: Record<AnimationName, BodyPose> = {
  idle: { bounce: 0, speed: 2, sway: 0.01, lean: 0, turn: 0, spin: 0 },
  wave: { bounce: 0.01, speed: 4, sway: 0.03, lean: 0, turn: 0, spin: 0 },
  talk: { bounce: 0.01, speed: 3, sway: 0.02, lean: 0.04, turn: 0, spin: 0 },
  point: { bounce: 0.015, speed: 2, sway: 0.03, lean: 0.03, turn: 0.45, spin: 0 },
  excited: { bounce: 0.12, speed: 8, sway: 0.06, lean: 0, turn: 0, spin: 0 },
  think: { bounce: 0.005, speed: 1.2, sway: 0.1, lean: -0.03, turn: -0.2, spin: 0 },
  celebrate: { bounce: 0.15, speed: 7, sway: 0.05, lean: 0, turn: 0, spin: 0.6 },
}

export function CharacterModel({ url, ref }: { url: string; ref?: Ref<CharacterHandle> }) {
  const group = useRef<Group>(null)
  const { scene, animations } = useGLTF(url)
  const { actions, names } = useAnimations(animations, group)
  const current = useRef<string | null>(null)
  const mouthMeshes = useRef<Mesh[]>([])
  const jaw = useRef<Bone | null>(null)
  const jawRestX = useRef(0)
  const body = useRef<Group>(null)
  const pose = useRef<AnimationName>('idle')
  const mouthOpen = useRef(0)
  const turnAngle = useRef(0)
  const spinAngle = useRef(0)

  useEffect(() => {
    const meshes: Mesh[] = []
    scene.traverse((o) => {
      const mesh = o as Mesh
      if (mesh.isMesh) {
        mesh.castShadow = true
        mesh.receiveShadow = true
      }
      if (
        mesh.morphTargetDictionary &&
        Object.keys(mesh.morphTargetDictionary).some((k) => MOUTH_MORPH.test(k))
      )
        meshes.push(mesh)
      if ((o as Bone).isBone && JAW_BONE.test(o.name)) {
        jaw.current = o as Bone
        jawRestX.current = o.rotation.x
      }
    })
    mouthMeshes.current = meshes
  }, [scene])

  const find = (name: AnimationName) =>
    names.find((n) => n.toLowerCase() === name) ?? names.find((n) => n.toLowerCase().includes(name))

  const play = (name: AnimationName) => {
    pose.current = name
    const clip = find(name) ?? find('idle')
    if (!clip || clip === current.current) return
    const next = actions[clip]
    if (!next) return
    actions[current.current ?? '']?.fadeOut(0.25)
    next.reset().fadeIn(0.25).play()
    current.current = clip
  }

  // start (or, once the clips are ready, restart) whatever the screen last asked for
  useEffect(() => {
    play(pose.current)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [names])

  useImperativeHandle(ref, () => ({
    play,
    setMouthOpen: (value) => {
      const v = MathUtils.clamp(value, 0, 1)
      mouthOpen.current = v
      for (const mesh of mouthMeshes.current) {
        const dict = mesh.morphTargetDictionary!
        const key = Object.keys(dict).find((k) => MOUTH_MORPH.test(k))!
        mesh.morphTargetInfluences![dict[key]] = v
      }
      if (jaw.current) jaw.current.rotation.x = jawRestX.current + v * 0.35
    },
  }))

  useFrame(({ clock }, dt) => {
    const b = body.current
    if (!b) return
    const t = clock.elapsedTime
    const p = BODY_POSES[pose.current]
    const k = 1 - Math.exp(-8 * dt)
    // without a jaw or mouth shape, talking shows as a small bob instead
    const speaking = mouthMeshes.current.length === 0 && !jaw.current ? mouthOpen.current * 0.03 : 0
    const y = Math.abs(Math.sin(t * p.speed)) * p.bounce + speaking
    b.position.y = MathUtils.lerp(b.position.y, y, k)
    b.rotation.z = MathUtils.lerp(b.rotation.z, Math.sin(t * p.speed * 0.5) * p.sway, k)
    b.rotation.x = MathUtils.lerp(b.rotation.x, p.lean, k)
    if (p.spin > 0) spinAngle.current += dt * p.spin * Math.PI * 2
    else {
      // finish the current turn back to facing forward
      const rest = Math.round(spinAngle.current / (Math.PI * 2)) * Math.PI * 2
      spinAngle.current = MathUtils.lerp(spinAngle.current, rest, k)
    }
    turnAngle.current = MathUtils.lerp(turnAngle.current, p.turn, k)
    b.rotation.y = turnAngle.current + spinAngle.current
  })

  return (
    <group ref={group}>
      <group ref={body}>
        <primitive object={scene} />
      </group>
    </group>
  )
}
