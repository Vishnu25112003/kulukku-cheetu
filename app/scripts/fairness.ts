// Fairness test for the spin: runs many headless spins with the same physics setup and stirring
// as the app and counts which paper drops first. Run with `npm run fairness`.
import RAPIER from '@dimforge/rapier3d-compat'
import {
  BASE_Y,
  HOLE_RADIUS,
  PAPER_SIZE,
  TURN,
  globeRadius,
} from '../src/three/machine/constants.ts'
import { buildGlobeMesh } from '../src/three/physics/globeMesh.ts'
import { stirVelocity } from '../src/three/physics/stir.ts'
import { QUALITY } from '../src/utils/quality.ts'

const SPINS = Number(process.env.SPINS ?? 400)
// QUALITY=low|medium|high runs the same physics settings the app uses at that level
const QUALITY_LEVEL = (process.env.QUALITY ?? 'high') as keyof typeof QUALITY
const SETTINGS = QUALITY[QUALITY_LEVEL]
const DT = SETTINGS.physicsStep
const AUTO_TURN_SPEED = 5.2
const BURST_EVERY = 3
const TIMEOUT = Number(process.env.TIMEOUT ?? 60) // seconds after the hole opens
// chi-square critical values at p = 0.001, by degrees of freedom
const CRITICAL: Record<number, number> = { 1: 10.83, 2: 13.82, 3: 16.27, 4: 18.47, 7: 24.32 }

await RAPIER.init()

function randomRotation() {
  // uniform random quaternion
  const [u1, u2, u3] = [Math.random(), Math.random(), Math.random()]
  const a = Math.sqrt(1 - u1)
  const b = Math.sqrt(u1)
  return {
    x: a * Math.sin(2 * Math.PI * u2),
    y: a * Math.cos(2 * Math.PI * u2),
    z: b * Math.sin(2 * Math.PI * u3),
    w: b * Math.cos(2 * Math.PI * u3),
  }
}

/** One spin. Returns the index of the first paper through the hole, or null on timeout. */
function runSpin(n: number): { winner: number | null; seconds: number; double: boolean } {
  const radius = globeRadius(n)
  const cy = BASE_Y + radius
  const rim = Math.sqrt(radius * radius - HOLE_RADIUS * HOLE_RADIUS)
  const world = new RAPIER.World({ x: 0, y: -9.81, z: 0 })
  world.timestep = DT

  const { vertices, indices } = buildGlobeMesh(radius, SETTINGS.shellSegments)
  const shell = world.createRigidBody(RAPIER.RigidBodyDesc.fixed().setTranslation(0, cy, 0))
  world.createCollider(RAPIER.ColliderDesc.trimesh(vertices, indices), shell)
  const gateBody = world.createRigidBody(
    RAPIER.RigidBodyDesc.fixed().setTranslation(0, cy - rim - 0.05, 0),
  )
  world.createCollider(RAPIER.ColliderDesc.cylinder(0.05, HOLE_RADIUS + 0.15), gateBody)

  const bodies = []
  for (let i = 0; i < n; i++) {
    // same start as a paper dropped into the globe by hand: inside the upper part of the glass
    const ang = Math.random() * Math.PI * 2
    const dist = Math.sqrt(Math.random()) * radius * 0.6
    const body = world.createRigidBody(
      RAPIER.RigidBodyDesc.dynamic()
        .setTranslation(
          Math.cos(ang) * dist,
          cy + Math.random() * radius * 0.5,
          Math.sin(ang) * dist,
        )
        .setRotation(randomRotation())
        .setCcdEnabled(true)
        .setLinearDamping(0.1)
        .setAngularDamping(0.2),
    )
    world.createCollider(
      RAPIER.ColliderDesc.cuboid(PAPER_SIZE[0] / 2, PAPER_SIZE[1] / 2, PAPER_SIZE[2] / 2)
        .setFriction(0.6)
        .setRestitution(0.2),
      body,
    )
    bodies.push(body)
  }
  // let them settle before the spin starts
  for (let i = 0; i < 2 / DT; i++) world.step()

  // random starting pushes
  for (const b of bodies) {
    const m = b.mass()
    b.applyImpulse(
      {
        x: (Math.random() - 0.5) * 3 * m,
        y: Math.random() * 2 * m,
        z: (Math.random() - 0.5) * 3 * m,
      },
      true,
    )
  }

  let power = 0
  let auto = TURN * 1.3
  let turns = 0
  let open = false
  let openedAt = 0
  let t = 0
  let nextBurst = 0

  /** After a winner: same as the app (others in the opening go back up, gate closes a frame later). */
  const secondDrop = (winner: number) => {
    if (!process.env.NO_FIX) {
      for (let i = 0; i < bodies.length; i++) {
        const b = bodies[i]
        if (i === winner || b.translation().y > cy - rim + 0.2) continue
        b.setTranslation(
          { x: (Math.random() - 0.5) * radius * 0.6, y: cy + radius * 0.2, z: 0 },
          true,
        )
        b.setLinvel({ x: 0, y: 0, z: 0 }, true)
        b.setAngvel({ x: 0, y: 0, z: 0 }, true)
      }
    }
    world.step() // React closes the gate on the next render
    const gate = world.createRigidBody(
      RAPIER.RigidBodyDesc.fixed().setTranslation(0, cy - rim - 0.05, 0),
    )
    world.createCollider(RAPIER.ColliderDesc.cylinder(0.05, HOLE_RADIUS + 0.15), gate)
    for (let k = 0; k < 3 / DT; k++) world.step()
    return bodies.some((b, i) => i !== winner && b.translation().y < BASE_Y - 0.3)
  }

  while (true) {
    if (auto > 0) {
      const step = Math.min(auto, AUTO_TURN_SPEED * DT)
      auto -= step
      turns += step
      power = Math.max(power, 0.8)
    }
    if (!open && turns >= TURN) {
      open = true
      openedAt = t
      nextBurst = t + BURST_EVERY
      world.removeCollider(gateBody.collider(0), true)
    }
    if (open && t >= nextBurst) {
      power = 1
      nextBurst += BURST_EVERY
    }
    if (power > 0.02) {
      for (const b of bodies) {
        const p = b.translation()
        const v = stirVelocity(p.x, p.z, power, DT * 60, Math.random)
        const m = b.mass()
        b.applyImpulse({ x: v[0] * m, y: v[1] * m, z: v[2] * m }, true)
      }
    }
    power *= Math.exp(-3 * DT)
    world.step()
    t += DT

    if (open) {
      // same line the app's sensor sits on, under the globe's opening
      const through = bodies.findIndex((b) => b.translation().y < BASE_Y - 0.3)
      if (through >= 0)
        return { winner: through, seconds: t - openedAt, double: secondDrop(through) }
      if (t - openedAt > TIMEOUT) return { winner: null, seconds: t - openedAt, double: false }
    }
  }
}

let failed = false
for (const n of (process.env.PAPERS ?? '2,3,5,8').split(',').map(Number)) {
  const counts = new Array<number>(n).fill(0)
  let timeouts = 0
  let doubles = 0
  let totalSeconds = 0
  for (let s = 0; s < SPINS; s++) {
    const r = runSpin(n)
    if (r.winner === null) timeouts++
    else counts[r.winner]++
    if (r.double) doubles++
    totalSeconds += r.seconds
  }
  const decided = SPINS - timeouts
  const expected = decided / n
  const chi = counts.reduce((sum, c) => sum + (c - expected) ** 2 / expected, 0)
  const critical = CRITICAL[n - 1]
  const fair = chi < critical
  if (!fair || timeouts > 0 || doubles > 0) failed = true
  console.log(
    `papers=${n} spins=${SPINS} counts=[${counts.join(', ')}] chi2=${chi.toFixed(2)} (limit ${critical}) ` +
      `${fair ? 'FAIR' : 'BIASED'} timeouts=${timeouts} doubles=${doubles} avg drop time=${(totalSeconds / SPINS).toFixed(1)}s`,
  )
}
process.exit(failed ? 1 : 0)
