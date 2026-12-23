import { useFrame } from '@react-three/fiber'
import { useMemo, useRef } from 'react'
import { BackSide, CanvasTexture, MathUtils, SRGBColorSpace, type Group } from 'three'

const W = 1.8
const H = 1.2
export const RISE = 0.9 // seconds paper takes to come up out of the tray, folded
const UNFOLD = 1.3 // seconds to unfold
export const REVEAL_SECONDS = RISE + UNFOLD

const easeOut = (x: number) => 1 - Math.pow(1 - x, 3)

function halfTexture(canvas: HTMLCanvasElement, side: 'left' | 'right') {
  const tex = new CanvasTexture(canvas)
  tex.colorSpace = SRGBColorSpace
  tex.repeat.set(0.5, 1)
  tex.offset.set(side === 'left' ? 0 : 0.5, 0)
  return tex
}

/**
 * The back of the sheet: same torn outline and fibres, with the ink only faintly showing through,
 * as it does on thin handmade paper.
 */
function showThrough(front: HTMLCanvasElement, color: string) {
  const c = document.createElement('canvas')
  c.width = front.width
  c.height = front.height
  const ctx = c.getContext('2d')!
  ctx.drawImage(front, 0, 0)
  ctx.globalCompositeOperation = 'source-atop'
  ctx.globalAlpha = 0.86
  ctx.fillStyle = color
  ctx.fillRect(0, 0, c.width, c.height)
  return c
}

/** The answer paper: rises folded out of the tray, then unfolds along its centre crease. */
export function RevealPaper({ canvas, color }: { canvas: HTMLCanvasElement; color: string }) {
  const group = useRef<Group>(null)
  const flap = useRef<Group>(null)
  const start = useRef<number | null>(null)
  const [left, right, back] = useMemo(
    () => [
      halfTexture(canvas, 'left'),
      halfTexture(canvas, 'right'),
      halfTexture(showThrough(canvas, color), 'right'),
    ],
    [canvas, color],
  )

  useFrame(({ clock, viewport, camera }) => {
    if (start.current === null) start.current = clock.elapsedTime
    const t = clock.elapsedTime - start.current
    const fit = Math.min(1, (viewport.getCurrentViewport(camera, [0, 0, 1.2]).width * 0.84) / W)
    const rise = easeOut(MathUtils.clamp(t / RISE, 0, 1))
    const u = easeOut(MathUtils.clamp((t - RISE) / UNFOLD, 0, 1))
    const g = group.current
    const f = flap.current
    if (!g || !f) return
    // folded: only the left half is visible, so shift right to keep it centred; slide back as it opens
    g.position.set(
      (((1 - u) * W) / 4) * fit * (0.45 + 0.55 * u),
      MathUtils.lerp(-2, 1.15, rise),
      MathUtils.lerp(2, 1.2, rise),
    )
    g.scale.setScalar(fit * MathUtils.lerp(0.45, 1, u))
    g.rotation.z = Math.sin(t * 8) * 0.12 * (1 - rise)
    f.rotation.y = -(1 - u) * Math.PI * 0.97
  })

  return (
    <group ref={group}>
      <mesh position={[-W / 4, 0, 0]}>
        <planeGeometry args={[W / 2, H]} />
        <meshStandardMaterial
          map={left}
          roughness={0.9}
          emissive="#ffffff"
          emissiveMap={left}
          emissiveIntensity={0.6}
          alphaTest={0.5}
        />
      </mesh>
      {/* right half hinges on the centre crease; its back shows the ink faintly */}
      <group ref={flap}>
        <mesh position={[W / 4, 0, 0]}>
          <planeGeometry args={[W / 2, H]} />
          <meshStandardMaterial
            map={right}
            roughness={0.9}
            emissive="#ffffff"
            emissiveMap={right}
            emissiveIntensity={0.6}
            alphaTest={0.5}
          />
        </mesh>
        <mesh position={[W / 4, 0, -0.001]}>
          <planeGeometry args={[W / 2, H]} />
          <meshStandardMaterial
            map={back}
            roughness={0.9}
            emissive="#ffffff"
            emissiveMap={back}
            emissiveIntensity={0.6}
            alphaTest={0.5}
            side={BackSide}
          />
        </mesh>
      </group>
    </group>
  )
}
