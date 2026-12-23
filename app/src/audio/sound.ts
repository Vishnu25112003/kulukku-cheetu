import { useStore } from '../store'

/**
 * Music and sound effects, all generated with Web Audio (no audio files, so nothing to license
 * and nothing to download). Music and effects have separate buses that follow the user's toggles.
 * Browsers only allow sound after a tap, so everything is silent until `initAudio`'s first tap.
 */

const MUSIC_LEVEL = 1
const MUSIC_DUCKED = 0.3
const SFX_LEVEL = 1

let ctx: AudioContext | null = null
let musicBus: GainNode
let sfxBus: GainNode
let noiseBuffer: AudioBuffer
let ducked = false
let musicTimer: ReturnType<typeof setInterval> | null = null

export function getAudioContext() {
  return ctx
}

function ensureContext() {
  if (ctx) return ctx
  ctx = new AudioContext()
  musicBus = ctx.createGain()
  sfxBus = ctx.createGain()
  musicBus.connect(ctx.destination)
  sfxBus.connect(ctx.destination)
  noiseBuffer = ctx.createBuffer(1, ctx.sampleRate, ctx.sampleRate)
  const data = noiseBuffer.getChannelData(0)
  for (let i = 0; i < data.length; i++) data[i] = Math.random() * 2 - 1
  applyGains()
  return ctx
}

function applyGains() {
  if (!ctx) return
  const { music, sfx } = useStore.getState().settings
  musicBus.gain.setTargetAtTime(
    music ? (ducked ? MUSIC_DUCKED : MUSIC_LEVEL) : 0,
    ctx.currentTime,
    0.15,
  )
  sfxBus.gain.setTargetAtTime(sfx ? SFX_LEVEL : 0, ctx.currentTime, 0.05)
  if (music) startMusic()
  else stopMusic()
}

/** Lowers the music while the character talks. */
export function setDucked(value: boolean) {
  ducked = value
  applyGains()
}

/** Call once at start-up: audio begins at the user's first tap. */
export function initAudio() {
  const unlock = () => {
    const c = ensureContext()
    void c.resume()
  }
  document.addEventListener('pointerdown', unlock, { once: true, capture: true })
  useStore.subscribe((s, prev) => {
    if (s.settings !== prev.settings) applyGains()
  })
  document.addEventListener('visibilitychange', () => {
    if (!ctx) return
    if (document.hidden) void ctx.suspend()
    else void ctx.resume()
  })
  // soft tap sound on every button
  document.addEventListener(
    'pointerdown',
    (e) => {
      if ((e.target as Element | null)?.closest?.('button:not(:disabled)')) sfx.tap()
    },
    true,
  )
}

// ---------- building blocks ----------

function running() {
  return ctx !== null && ctx.state === 'running'
}

function tone(
  freq: number,
  start: number,
  dur: number,
  opts: { type?: OscillatorType; gain?: number; to?: number; bus?: GainNode } = {},
) {
  const c = ctx!
  const osc = c.createOscillator()
  const g = c.createGain()
  osc.type = opts.type ?? 'sine'
  osc.frequency.setValueAtTime(freq, start)
  if (opts.to) osc.frequency.exponentialRampToValueAtTime(opts.to, start + dur)
  const peak = opts.gain ?? 0.3
  g.gain.setValueAtTime(0.0001, start)
  g.gain.linearRampToValueAtTime(peak, start + 0.01)
  g.gain.exponentialRampToValueAtTime(0.0001, start + dur)
  osc.connect(g).connect(opts.bus ?? sfxBus)
  osc.start(start)
  osc.stop(start + dur + 0.05)
}

function noise(start: number, dur: number, from: number, to: number, gain: number) {
  const c = ctx!
  const src = c.createBufferSource()
  src.buffer = noiseBuffer
  src.loop = true
  const filter = c.createBiquadFilter()
  filter.type = 'bandpass'
  filter.Q.value = 1.2
  filter.frequency.setValueAtTime(from, start)
  filter.frequency.exponentialRampToValueAtTime(to, start + dur)
  const g = c.createGain()
  g.gain.setValueAtTime(0.0001, start)
  g.gain.linearRampToValueAtTime(gain, start + dur * 0.2)
  g.gain.exponentialRampToValueAtTime(0.0001, start + dur)
  src.connect(filter).connect(g).connect(sfxBus)
  src.start(start)
  src.stop(start + dur + 0.05)
}

/** Plays `fn` with the current time, but only once audio is unlocked. */
const play = (fn: (t: number) => void) => () => {
  if (running()) fn(ctx!.currentTime)
}

// ---------- sound effects ----------

export const sfx = {
  /** Paper saved and folded. */
  fold: play((t) => {
    noise(t, 0.12, 3200, 1600, 0.35)
    noise(t + 0.14, 0.09, 2600, 1400, 0.25)
  }),
  /** Paper dropped into the globe. */
  dropIn: play((t) => {
    tone(520, t, 0.2, { to: 200, gain: 0.35 })
    noise(t, 0.08, 2000, 900, 0.12)
  }),
  /** One click of the knob. */
  tick: play((t) => tone(900, t, 0.035, { type: 'square', gain: 0.08 })),
  /** Machine starts spinning. */
  spin: play((t) => noise(t, 1.4, 300, 1400, 0.22)),
  /** Paper comes out of the hole. */
  drop: play((t) => {
    tone(150, t, 0.3, { to: 55, gain: 0.55 })
    noise(t, 0.35, 1200, 300, 0.2)
  }),
  /** Answer paper unfolds. */
  unfold: play((t) => {
    noise(t, 0.55, 700, 3600, 0.28)
    tone(880, t + 0.5, 0.5, { type: 'triangle', gain: 0.16 })
    tone(1320, t + 0.58, 0.5, { type: 'triangle', gain: 0.12 })
  }),
  /** Final answer in elimination. */
  celebrate: play((t) => {
    ;[523.25, 659.25, 783.99, 1046.5, 1318.5].forEach((f, i) =>
      tone(f, t + i * 0.11, 0.55, { type: 'triangle', gain: 0.22 }),
    )
    noise(t + 0.4, 0.8, 5000, 9000, 0.1)
  }),
  /** Any button. */
  tap: play((t) => tone(660, t, 0.06, { gain: 0.1 })),
}

// ---------- background music ----------

const BEAT = 60 / 100 // 100 bpm
const EIGHTH = BEAT / 2
const CHORDS = [
  [261.63, 329.63, 392.0, 523.25], // C
  [220.0, 261.63, 329.63, 440.0], // Am
  [174.61, 220.0, 261.63, 349.23], // F
  [196.0, 246.94, 293.66, 392.0], // G
]
const BASS = [130.81, 110.0, 87.31, 98.0]
const PATTERN = [0, 1, 2, 3, 2, 1, 2, 1]
let step = 0
let nextTime = 0

function scheduleMusic() {
  if (!running()) return
  const c = ctx!
  if (nextTime < c.currentTime) nextTime = c.currentTime + 0.05
  while (nextTime < c.currentTime + 0.4) {
    const bar = Math.floor(step / 8) % CHORDS.length
    const i = step % 8
    tone(CHORDS[bar][PATTERN[i]], nextTime, 0.55, {
      type: 'triangle',
      gain: i % 2 ? 0.07 : 0.1,
      bus: musicBus,
    })
    if (i === 0) tone(BASS[bar], nextTime, 1.1, { gain: 0.16, bus: musicBus })
    step++
    nextTime += EIGHTH
  }
}

function startMusic() {
  if (musicTimer || !ctx) return
  musicTimer = setInterval(scheduleMusic, 120)
}

function stopMusic() {
  if (musicTimer) clearInterval(musicTimer)
  musicTimer = null
}
