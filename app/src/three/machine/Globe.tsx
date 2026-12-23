import { CylinderCollider, RigidBody, TrimeshCollider } from '@react-three/rapier'
import { useMemo } from 'react'
import { AddEquation, BackSide, CustomBlending, DoubleSide, OneFactor, ZeroFactor } from 'three'

/** Adds light to whatever is behind without touching alpha, so it also works on a see-through canvas. */
const ADD_LIGHT = {
  blending: CustomBlending,
  blendEquation: AddEquation,
  blendSrc: OneFactor,
  blendDst: OneFactor,
  blendSrcAlpha: ZeroFactor,
  blendDstAlpha: OneFactor,
}
import { buildGlobeMesh } from '../physics/globeMesh'
import { useQuality } from '../useQuality'
import { HOLE_RADIUS, globeCenterY } from './constants'

/**
 * Clear glass without a transmission pass (on a transparent canvas three.js clears that pass to
 * half-white, which turns the globe milky). A black, additive shell adds only the reflections,
 * brightest at the rim like real glass; a faint tint layer gives the glass some body.
 */
function Glass({ radius, kind }: { radius: number; kind: 'physical' | 'standard' | 'basic' }) {
  const { glassSegments } = useQuality()
  const geometry = <sphereGeometry args={[radius, glassSegments[0], glassSegments[1]]} />
  if (kind === 'basic')
    return (
      <mesh renderOrder={2}>
        {geometry}
        <meshBasicMaterial
          color="#e6f4ff"
          transparent
          opacity={0.14}
          side={DoubleSide}
          depthWrite={false}
        />
      </mesh>
    )
  return (
    <>
      <mesh renderOrder={2}>
        {geometry}
        <meshBasicMaterial color="#cfe6de" transparent opacity={0.07} depthWrite={false} />
      </mesh>
      {kind === 'physical' && (
        // reflections on the inside of the back wall
        <mesh renderOrder={1}>
          {geometry}
          <meshStandardMaterial
            color="#000000"
            roughness={0.05}
            envMapIntensity={0.25}
            side={BackSide}
            transparent
            depthWrite={false}
            {...ADD_LIGHT}
          />
        </mesh>
      )}
      <mesh renderOrder={3}>
        {geometry}
        <meshPhysicalMaterial
          color="#000000"
          roughness={0.03}
          clearcoat={1}
          clearcoatRoughness={0.02}
          envMapIntensity={1.8}
          transparent
          depthWrite={false}
          {...ADD_LIGHT}
        />
      </mesh>
    </>
  )
}

/** Glass globe with a physics shell. The bottom opening is blocked by a gate unless `holeOpen`. */
export function Globe({ radius, holeOpen = false }: { radius: number; holeOpen?: boolean }) {
  const { shellSegments, glass } = useQuality()
  const { vertices, indices } = useMemo(
    () => buildGlobeMesh(radius, shellSegments),
    [radius, shellSegments],
  )
  const cy = globeCenterY(radius)
  // local height of the opening's rim below the globe centre
  const rim = Math.sqrt(radius * radius - HOLE_RADIUS * HOLE_RADIUS)

  return (
    <>
      <RigidBody
        key={`${radius}-${shellSegments}`}
        type="fixed"
        colliders={false}
        position={[0, cy, 0]}
      >
        <TrimeshCollider args={[vertices, indices]} />
      </RigidBody>
      {!holeOpen && (
        <RigidBody
          key={`gate-${radius}`}
          type="fixed"
          colliders={false}
          position={[0, cy - rim - 0.05, 0]}
        >
          <CylinderCollider args={[0.05, HOLE_RADIUS + 0.15]} />
        </RigidBody>
      )}
      <group position={[0, cy, 0]}>
        <Glass radius={radius} kind={glass} />
      </group>
      {/* chrome lid on top of the globe */}
      <group position={[0, cy + radius, 0]}>
        <mesh position={[0, -0.02, 0]} castShadow>
          <cylinderGeometry args={[0.34, 0.4, 0.1, 48]} />
          <meshStandardMaterial color="#eef0f3" metalness={1} roughness={0.12} />
        </mesh>
        <mesh position={[0, 0.03, 0]} scale={[1, 0.45, 1]} castShadow>
          <sphereGeometry args={[0.34, 40, 16, 0, Math.PI * 2, 0, Math.PI / 2]} />
          <meshStandardMaterial color="#eef0f3" metalness={1} roughness={0.12} />
        </mesh>
        <mesh position={[0, 0.2, 0]} castShadow>
          <sphereGeometry args={[0.07, 24, 12]} />
          <meshPhysicalMaterial color="#b0122c" roughness={0.3} clearcoat={1} />
        </mesh>
      </group>
    </>
  )
}
