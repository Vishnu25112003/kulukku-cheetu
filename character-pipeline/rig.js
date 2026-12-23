// Rigs the static T-pose character: skeleton, skin weights, a mouthOpen morph and animation clips.
import * as THREE from 'three'
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js'
import { GLTFExporter } from 'three/addons/exporters/GLTFExporter.js'

const smooth = (a, b, v) => { const t = THREE.MathUtils.clamp((v - a) / (b - a), 0, 1); return t * t * (3 - 2 * t) }

// ---------- skeleton (rest = T-pose, world positions) ----------
const J = {
  hips: [0, 1.0, 0], spine: [0, 1.25, 0], chest: [0, 1.5, 0], neck: [0, 1.76, 0], head: [0, 1.82, 0.02],
}
const ARM = { shoulder: [0.06, 1.68, 0], upperArm: [0.15, 1.69, 0], foreArm: [0.4, 1.615, 0], hand: [0.62, 1.555, 0], sleeve: [0.3, 1.65, 0] }
const PARENT = { hips: 'root', spine: 'hips', chest: 'spine', neck: 'chest', head: 'neck' }

function buildSkeleton() {
  const bones = {}
  const make = (name, world, parent) => {
    const b = new THREE.Bone(); b.name = name; b.userData.world = world
    const pw = parent ? parent.userData.world : [0, 0, 0]
    b.position.set(world[0] - pw[0], world[1] - pw[1], world[2] - pw[2])
    if (parent) parent.add(b)
    bones[name] = b
    return b
  }
  make('root', [0, 0, 0], null)
  for (const k of Object.keys(J)) make(k, J[k], bones[PARENT[k]])
  for (const [side, sx] of [['L', 1], ['R', -1]]) {
    const w = (p) => [p[0] * sx, p[1], p[2]]
    make('shoulder_' + side, w(ARM.shoulder), bones.chest)
    make('upperArm_' + side, w(ARM.upperArm), bones['shoulder_' + side])
    make('foreArm_' + side, w(ARM.foreArm), bones['upperArm_' + side])
    make('hand_' + side, w(ARM.hand), bones['foreArm_' + side])
    make('sleeve_' + side, w(ARM.sleeve), bones['upperArm_' + side])
  }
  return bones
}

// ---------- skin weights ----------
const armY = (s) => 1.69 - (s - 0.15) * 0.287 // centre line of the T-pose arm
const drapeInner = (y) => 0.3 + (1.5 - y) * 0.2 // inner edge of the hanging sleeve

function weightsFor(x, y, z) {
  const s = Math.abs(x), side = x >= 0 ? 'L' : 'R'
  const out = []
  const add = (b, w) => { if (w > 1e-4) out.push([b, w]) }
  // hanging sleeve: follows its own bone (kept hanging downwards by the animations)
  if (y < armY(s) - 0.03 && y > 0.7 && s > drapeInner(y)) {
    const t = smooth(armY(s) - 0.12, armY(s) - 0.03, y) // near the arm it blends into the arm
    add('sleeve_' + side, 1 - t); add((s > 0.42 ? 'foreArm_' : 'upperArm_') + side, t)
    return out
  }
  // arm (by distance along the T-pose arm)
  if (s > 0.12 && Math.abs(y - armY(s)) < 0.08) {
    const chain = [['chest', 0.12], ['upperArm_' + side, 0.22], ['upperArm_' + side, 0.36], ['foreArm_' + side, 0.44], ['foreArm_' + side, 0.58], ['hand_' + side, 0.64]]
    if (s >= 0.64) { add('hand_' + side, 1); return out }
    for (let i = 0; i < chain.length - 1; i++) {
      const [b0, s0] = chain[i], [b1, s1] = chain[i + 1]
      if (s >= s0 && s < s1) { const t = smooth(s0, s1, s); if (b0 === b1) add(b0, 1); else { add(b0, 1 - t); add(b1, t) } return out }
    }
  }
  // body, by height
  const chain = [['hips', 1.0], ['spine', 1.25], ['chest', 1.5], ['chest', 1.72], ['neck', 1.785], ['head', 1.83]]
  if (y <= 1.0) { add('hips', 1); return out }
  if (y >= 1.83) { add('head', 1); return out }
  for (let i = 0; i < chain.length - 1; i++) {
    const [b0, y0] = chain[i], [b1, y1] = chain[i + 1]
    if (y >= y0 && y < y1) { const t = smooth(y0, y1, y); if (b0 === b1) add(b0, 1); else { add(b0, 1 - t); add(b1, t) } return out }
  }
  add('chest', 1); return out
}

// ---------- mouth morph ----------
function mouthDelta(x, y, z) {
  if (z < 0.075 || y > 1.849 || y < 1.785) return 0
  const wx = 1 - smooth(0.022, 0.05, Math.abs(x)) // fades out past the lip corners
  const wy = smooth(1.785, 1.805, y) // fades into the neck below the chin
  return wx * wy
}

export async function buildRig(url) {
  const gltf = await new GLTFLoader().loadAsync(url)
  const src = gltf.scene.getObjectByProperty('isMesh', true)
  src.updateWorldMatrix(true, false)
  const geo = src.geometry.clone(); geo.applyMatrix4(src.matrixWorld)
  const pos = geo.attributes.position, n = pos.count

  const bones = buildSkeleton()
  const order = Object.keys(bones)
  const index = Object.fromEntries(order.map((k, i) => [k, i]))
  const skinIndex = new Uint16Array(n * 4), skinWeight = new Float32Array(n * 4)
  const morph = new Float32Array(n * 3)
  let mouthVerts = 0
  for (let i = 0; i < n; i++) {
    const x = pos.getX(i), y = pos.getY(i), z = pos.getZ(i)
    const w = weightsFor(x, y, z).sort((a, b) => b[1] - a[1]).slice(0, 4)
    const sum = w.reduce((a, [, v]) => a + v, 0)
    w.forEach(([b, v], k) => { skinIndex[i * 4 + k] = index[b]; skinWeight[i * 4 + k] = v / sum })
    const m = mouthDelta(x, y, z)
    if (m > 0) { mouthVerts++; morph[i * 3 + 1] = -0.014 * m; morph[i * 3 + 2] = -0.002 * m }
  }
  geo.setAttribute('skinIndex', new THREE.Uint16BufferAttribute(skinIndex, 4))
  geo.setAttribute('skinWeight', new THREE.Float32BufferAttribute(skinWeight, 4))
  geo.morphAttributes.position = [new THREE.Float32BufferAttribute(morph, 3)]
  geo.morphTargetsRelative = true

  const mesh = new THREE.SkinnedMesh(geo, src.material)
  mesh.name = 'WhiteWeddingDressGirl'
  mesh.morphTargetDictionary = { mouthOpen: 0 }; mesh.morphTargetInfluences = [0]
  const root = new THREE.Group(); root.name = 'Character'
  root.add(bones.root); root.add(mesh)
  root.updateMatrixWorld(true)
  mesh.bind(new THREE.Skeleton(order.map((k) => bones[k])))
  return { root, mesh, bones, clips: makeClips(bones), mouthVerts }
}

// ---------- animation ----------
// A pose maps bone name -> [rx, ry, rz] (radians, relative to the T-pose) plus optional hipsY offset.
const ARMS_DOWN = 1.0 // how far the arms drop from the T-pose at rest
const SLEEVE_HANG = 0.85 // share of the arm's drop the sleeve undoes, so it keeps hanging

function base(extra = {}) {
  return {
    upperArm_L: [0, 0, -ARMS_DOWN], upperArm_R: [0, 0, ARMS_DOWN],
    foreArm_L: [0, -0.25, -0.1], foreArm_R: [0, 0.25, 0.1],
    ...extra,
  }
}
/** keeps each hanging sleeve pointing down whatever its arm does */
function withSleeves(p) {
  const out = { ...p }
  for (const side of ['L', 'R']) {
    const z = (p['upperArm_' + side] ?? [0, 0, 0])[2]
    const y = (p['upperArm_' + side] ?? [0, 0, 0])[1]
    out['sleeve_' + side] = [0, -y * 0.5, -z * SLEEVE_HANG]
  }
  return out
}

function clip(name, duration, keys /* [time, pose][] */) {
  const names = new Set(); keys.forEach(([, p]) => Object.keys(p).forEach((k) => names.add(k)))
  const tracks = []
  const q = new THREE.Quaternion(), e = new THREE.Euler()
  for (const bone of names) {
    if (bone === 'hipsY') continue
    const times = [], values = []
    for (const [t, p] of keys) { const r = p[bone] ?? [0, 0, 0]; q.setFromEuler(e.set(r[0], r[1], r[2], 'XYZ')); times.push(t); values.push(q.x, q.y, q.z, q.w) }
    tracks.push(new THREE.QuaternionKeyframeTrack(bone + '.quaternion', times, values))
  }
  if (keys.some(([, p]) => p.hipsY)) {
    const times = [], values = []
    for (const [t, p] of keys) { times.push(t); values.push(J.hips[0], J.hips[1] + (p.hipsY ?? 0), J.hips[2]) }
    tracks.push(new THREE.VectorKeyframeTrack('hips.position', times, values))
  }
  return new THREE.AnimationClip(name, duration, tracks)
}
/** samples f(t) at n steps over the loop so it repeats cleanly */
const loop = (duration, steps, f) => Array.from({ length: steps + 1 }, (_, i) => { const t = (i / steps) * duration; return [t, withSleeves(f((i / steps) * Math.PI * 2))] })

function makeClips() {
  return [
    clip('idle', 4, loop(4, 16, (a) => base({
      chest: [Math.sin(a) * 0.015, 0, 0], head: [Math.sin(a) * 0.02, Math.sin(a) * 0.05, Math.sin(a + 1) * 0.03],
      upperArm_L: [0, 0, -ARMS_DOWN + Math.sin(a) * 0.03], upperArm_R: [0, 0, ARMS_DOWN - Math.sin(a) * 0.03],
      spine: [0, 0, Math.sin(a) * 0.015], hipsY: Math.sin(a * 2) * 0.004,
    }))),
    clip('talk', 2, loop(2, 16, (a) => base({
      head: [Math.sin(a * 2) * 0.05, Math.sin(a) * 0.08, Math.sin(a) * 0.04], chest: [0, Math.sin(a) * 0.05, 0],
      upperArm_R: [0, 0.5 + Math.sin(a) * 0.1, 0.75], foreArm_R: [0, 0.9 + Math.sin(a * 2) * 0.25, 0],
      hand_R: [0, 0, Math.sin(a * 2) * 0.2], hipsY: Math.abs(Math.sin(a)) * 0.005,
    }))),
    clip('wave', 1.6, loop(1.6, 16, (a) => base({
      upperArm_R: [0, 0.2, -0.75], foreArm_R: [0, 0, -1.0 + Math.sin(a * 2) * 0.4], hand_R: [0, 0, Math.sin(a * 2) * 0.3],
      head: [0, 0, Math.sin(a) * 0.08], chest: [0, 0, Math.sin(a) * 0.03],
    }))),
    clip('point', 2, loop(2, 16, (a) => base({
      upperArm_L: [0, -0.7, -0.15], foreArm_L: [0, -0.1, 0], hand_L: [0, 0, 0],
      head: [0, 0.35 + Math.sin(a) * 0.03, 0.05], chest: [0, 0.12, 0], hipsY: Math.sin(a * 2) * 0.003,
    }))),
    clip('excited', 0.8, loop(0.8, 16, (a) => base({
      upperArm_L: [0, 0, 0.7 + Math.sin(a) * 0.2], upperArm_R: [0, 0, -0.7 - Math.sin(a) * 0.2],
      foreArm_L: [0, 0, 0.6], foreArm_R: [0, 0, -0.6], head: [Math.sin(a) * 0.06, 0, 0], hipsY: Math.abs(Math.sin(a / 2 * 2)) * 0.07,
    }))),
    clip('think', 3, loop(3, 12, (a) => base({
      upperArm_R: [0, 0.7, 0.9], foreArm_R: [0, 2.45, -0.25], hand_R: [0, 0, 0.3],
      head: [-0.08, -0.1, 0.12 + Math.sin(a) * 0.03], chest: [0, -0.05, 0.02],
    }))),
    clip('celebrate', 1.2, loop(1.2, 24, (a) => base({
      upperArm_L: [0, 0, 1.4 + Math.sin(a * 2) * 0.15], upperArm_R: [0, 0, -1.4 - Math.sin(a * 2) * 0.15],
      foreArm_L: [0, 0, 0.2 + Math.sin(a * 2) * 0.2], foreArm_R: [0, 0, -0.2 - Math.sin(a * 2) * 0.2],
      hand_L: [0, 0, Math.sin(a * 4) * 0.3], hand_R: [0, 0, -Math.sin(a * 4) * 0.3],
      head: [0, 0, Math.sin(a) * 0.1], chest: [0, 0, Math.sin(a) * 0.05], hipsY: Math.abs(Math.sin(a)) * 0.1,
    }))),
  ]
}

export async function exportRig(url, save) {
  const { root, clips } = await buildRig(url)
  const glb = await new GLTFExporter().parseAsync(root, { binary: true, animations: clips })
  await fetch('/save/' + save, { method: 'POST', body: glb })
  return glb.byteLength
}
