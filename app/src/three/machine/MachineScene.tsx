import { useFrame } from '@react-three/fiber'
import { Physics, type RapierRigidBody } from '@react-three/rapier'
import { Suspense, useEffect, useRef, useState, type RefObject } from 'react'
import { MathUtils, type PerspectiveCamera, type Vector3 } from 'three'
import { useStore } from '../../store'
import { PAPER_COLORS } from '../../utils/paperColors'
import { sfx } from '../../audio/sound'
import { stirVelocity } from '../physics/stir'
import { PhysicsPaper } from '../papers/PhysicsPaper'
import { QualityWatcher } from '../QualityWatcher'
import { useQuality } from '../useQuality'
import { WaitingPaper } from '../papers/WaitingPaper'
import { Counter, StageLights } from '../stage/Stage'
import { Base } from './Base'
import { Chute } from './Chute'
import { BASE_Y, HOLE_RADIUS, TURN, globeCenterY, globeRadius } from './constants'
import { Globe } from './Globe'
import { Knob, type KnobState } from './Knob'

const COLS = 5
const COL_GAP = 0.7
const ROW_GAP = 0.55
const SHELF_Y = -0.7
const AUTO_TURN_SPEED = 5.2 // rad/s
const BURST_EVERY_MS = 3000
const TICK_EVERY = 0.45 // radians of knob turn per click
const RESULT_DELAY_MS = 1800

type KnobRef = RefObject<KnobState>
type BodiesRef = RefObject<Map<string, RapierRigidBody>>

/** Starts a spin if allowed, giving every paper a small random push. */
function beginSpin(knobRef: KnobRef, bodiesRef: BodiesRef): boolean {
  const st = useStore.getState()
  if (st.spin !== 'idle' || st.papers.filter((p) => p.inGlobe).length < 2) return false
  knobRef.current.turns = 0
  knobRef.current.lastTick = knobRef.current.angle
  sfx.spin()
  st.setSpin('mixing')
  for (const body of bodiesRef.current.values()) {
    const m = body.mass()
    body.applyImpulse(
      {
        x: (Math.random() - 0.5) * 3 * m,
        y: Math.random() * 2 * m,
        z: (Math.random() - 0.5) * 3 * m,
      },
      true,
    )
  }
  return true
}

/**
 * Only one paper may come out. The gate closes on the next render, which is too late if a second
 * paper is right behind the first, so any other paper already in the opening goes back up inside.
 */
function keepOthersInside(bodiesRef: BodiesRef, chosen: string, cy: number, radius: number) {
  const rim = cy - Math.sqrt(radius * radius - HOLE_RADIUS * HOLE_RADIUS)
  for (const [id, body] of bodiesRef.current) {
    if (id === chosen || body.translation().y > rim + 0.2) continue
    body.setTranslation(
      {
        x: (Math.random() - 0.5) * radius * 0.6,
        y: cy + radius * 0.2,
        z: (Math.random() - 0.5) * 0.4,
      },
      true,
    )
    body.setLinvel({ x: 0, y: 0, z: 0 }, true)
    body.setAngvel({ x: 0, y: 0, z: 0 }, true)
  }
}

/** One automatic spin: used for knob taps and phone shakes. */
function autoSpin(knobRef: KnobRef, bodiesRef: BodiesRef) {
  if (beginSpin(knobRef, bodiesRef)) knobRef.current.auto = TURN * 1.3
}

/** Turns the knob, stirs the papers while it moves, and opens the hole after one full turn. */
function SpinDriver({ knobRef, bodiesRef }: { knobRef: KnobRef; bodiesRef: BodiesRef }) {
  useFrame((_, dt) => {
    const k = knobRef.current
    const st = useStore.getState()
    if (Math.abs(k.angle - k.lastTick) >= TICK_EVERY) {
      k.lastTick = k.angle
      sfx.tick()
    }
    if (k.auto > 0) {
      const step = Math.min(k.auto, AUTO_TURN_SPEED * dt)
      k.auto -= step
      k.angle += step
      k.turns += step
      k.power = Math.max(k.power, 0.8)
    }
    if (st.spin === 'mixing' && k.turns >= TURN) st.setSpin('dropping')
    if (k.power > 0.02 && (st.spin === 'mixing' || st.spin === 'dropping')) {
      for (const body of bodiesRef.current.values()) {
        const p = body.translation()
        const v = stirVelocity(p.x, p.z, k.power, dt * 60, Math.random)
        const m = body.mass()
        body.applyImpulse({ x: v[0] * m, y: v[1] * m, z: v[2] * m }, true)
      }
    }
    k.power *= Math.exp(-3 * dt)
  })
  return null
}

/** Keeps the whole machine and shelf on screen, easing as the globe grows. */
function CameraRig({ top, bottom, width }: { top: number; bottom: number; width: number }) {
  useFrame(({ camera: cam, size }, dt) => {
    const camera = cam as PerspectiveCamera
    camera.rotation.set(0, 0, 0) // R3F aims the default camera at the origin; keep it level
    const tan = Math.tan(MathUtils.degToRad(camera.fov / 2))
    const dist = Math.max(
      (top - bottom) / (2 * tan),
      width / (2 * tan * (size.width / size.height)),
    )
    const k = 1 - Math.exp(-4 * dt)
    camera.position.z = MathUtils.lerp(camera.position.z, dist, k)
    camera.position.y = MathUtils.lerp(camera.position.y, (top + bottom) / 2, k)
  })
  return null
}

export function MachineScene() {
  const papers = useStore((s) => s.papers)
  const spin = useStore((s) => s.spin)
  const setInGlobe = useStore((s) => s.setInGlobe)
  const [spawn, setSpawn] = useState<Record<string, [number, number]>>({})
  const knobRef = useRef<KnobState>({ angle: 0, auto: 0, power: 0, turns: 0, lastTick: 0 })
  const bodiesRef = useRef(new Map<string, RapierRigidBody>())

  const inGlobe = papers.filter((p) => p.inGlobe)
  const waiting = papers.filter((p) => !p.inGlobe)
  const { physicsStep, simplePapersAbove } = useQuality()
  const radius = globeRadius(inGlobe.length)
  const cy = globeCenterY(radius)
  const colorOf = (id: string) =>
    PAPER_COLORS[papers.findIndex((p) => p.id === id) % PAPER_COLORS.length]

  // The camera frames the shelf rows. It grows at once when rows are added, but shrinks only after
  // a pause, so the view doesn't shift under the finger while papers are dragged off the shelf.
  const neededRows = Math.max(1, Math.ceil(waiting.length / COLS))
  const [rows, setRows] = useState(neededRows)
  useEffect(() => {
    if (neededRows === rows) return
    const id = setTimeout(() => setRows(neededRows), neededRows > rows ? 0 : 1500)
    return () => clearTimeout(id)
  }, [neededRows, rows])
  // the front of the globe is nearer the camera than the plane being framed, so leave a margin
  const top = BASE_Y + 2 * radius * 1.15 + 0.1
  const bottom = SHELF_Y - (rows - 1) * ROW_GAP - 0.4
  const width = Math.max(2 * radius * 1.15 + 0.8, Math.min(COLS, papers.length) * COL_GAP + 0.8)

  // phone shake / knob tap ask for an automatic spin through the store
  useEffect(
    () =>
      useStore.subscribe((s, prev) => {
        if (s.spinRequests !== prev.spinRequests) autoSpin(knobRef, bodiesRef)
      }),
    [],
  )

  useEffect(() => {
    if (spin === 'dropping') {
      // safety: if nothing has dropped, give the papers another stir
      const id = setInterval(() => {
        knobRef.current.power = 1
      }, BURST_EVERY_MS)
      return () => clearInterval(id)
    }
    if (spin === 'done') {
      const id = setTimeout(() => useStore.getState().setPhase('result'), RESULT_DELAY_MS)
      return () => clearTimeout(id)
    }
  }, [spin])

  const drop = (id: string, p: Vector3) => {
    if (useStore.getState().spin !== 'idle') return false
    // released over the globe -> goes in, starting from where it was let go (kept inside the glass)
    if (Math.hypot(p.x, p.y - cy) > radius * 1.05) return false
    const inside = Math.min(1, (radius * 0.6) / Math.max(0.001, Math.hypot(p.x, p.y - cy)))
    setSpawn((s) => ({
      ...s,
      [id]: [p.x * inside, cy + Math.min((p.y - cy) * inside, radius * 0.5)],
    }))
    setInGlobe(id, true)
    sfx.dropIn()
    return true
  }

  return (
    <>
      <StageLights />
      <Suspense fallback={null}>
        <Counter />
      </Suspense>
      <QualityWatcher />
      <CameraRig top={top} bottom={bottom} width={width} />
      <SpinDriver knobRef={knobRef} bodiesRef={bodiesRef} />
      <Suspense fallback={null}>
        <Base>
          <Knob
            knobRef={knobRef}
            onBegin={() => beginSpin(knobRef, bodiesRef)}
            onTap={() => autoSpin(knobRef, bodiesRef)}
            onRelease={() => {
              const st = useStore.getState()
              if (st.spin !== 'mixing' || knobRef.current.auto > 0) return
              // let go after half a turn still counts; less than that cancels
              st.setSpin(knobRef.current.turns >= TURN / 2 ? 'dropping' : 'idle')
            }}
          />
        </Base>
      </Suspense>
      <Suspense fallback={null}>
        <Physics gravity={[0, -9.81, 0]} timeStep={physicsStep}>
          <Globe radius={radius} holeOpen={spin === 'dropping'} />
          <Chute
            onPaper={(id) => {
              const st = useStore.getState()
              if (st.spin !== 'dropping') return
              st.setResult(id)
              keepOthersInside(bodiesRef, id, cy, radius)
              sfx.drop()
            }}
          />
          {inGlobe.map((p) => (
            <PhysicsPaper
              key={p.id}
              id={p.id}
              color={colorOf(p.id)}
              start={spawn[p.id]}
              centerY={cy}
              radius={radius}
              bodiesRef={bodiesRef}
              simple={inGlobe.length > simplePapersAbove}
            />
          ))}
        </Physics>
      </Suspense>
      {waiting.map((p, i) => {
        const row = Math.floor(i / COLS)
        const inRow = Math.min(COLS, waiting.length - row * COLS)
        const x = ((i % COLS) - (inRow - 1) / 2) * COL_GAP
        return (
          <WaitingPaper
            key={p.id}
            color={colorOf(p.id)}
            homeX={x}
            homeY={SHELF_Y - row * ROW_GAP}
            onDrop={(pos) => drop(p.id, pos)}
          />
        )
      })}
    </>
  )
}
